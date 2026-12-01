/* One world, three playable cameras. All world positions remain in the simulation grid. */
(()=>{
 const P=BastionRenderer.prototype;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const names={tactical:'战术俯视',chase:'第三人称',gunner:'炮塔视角'};
 const init=P.initInspectionView;
 P.initInspectionView=function(){
  init.call(this);const T=this.THREE;
  this.viewMode='tactical';this.camera=new T.PerspectiveCamera(34,10/7,.06,180);this.refCamera=this.camera.clone();
  this.viewPosition=new T.Vector3(0,33,27);this.viewLook=new T.Vector3();this.viewFov=34;this.viewDistance=3.6;this.cameraReady=false;this.viewTransition=0;this.installCoverCutaway();
  this.camera.position.copy(this.viewPosition);this.camera.lookAt(this.viewLook);this.camera.updateMatrixWorld();this.makeIndustrialWorld();
  this.aoMat.uniforms.invProjection={value:new T.Matrix4()};
  this.aoMat.fragmentShader=`uniform sampler2D depthMap;uniform vec2 pixel,viewSize,nearFar;uniform mat4 invProjection;varying vec2 vUv;
   vec3 pointAt(vec2 uv){float d=texture2D(depthMap,uv).r;vec4 p=invProjection*vec4(uv*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
   void main(){float depth=texture2D(depthMap,vUv).r;if(depth>.99999){gl_FragColor=vec4(1.);return;}vec3 p=pointAt(vUv);vec3 dx=pointAt(vUv+vec2(pixel.x,0.))-p,dy=pointAt(vUv+vec2(0.,pixel.y))-p;vec3 n=normalize(cross(dx,dy));if(n.z<0.)n=-n;float sum=0.;float radius=clamp(.55/max(-p.z,.3),.001,.045);for(int i=0;i<12;i++){float a=float(i)*2.399963;vec2 off=vec2(cos(a),sin(a))*radius*(i<6?.45:1.);vec3 v=pointAt(vUv+off)-p;float len=length(v);sum+=max(dot(n,v)/max(len,.001)-.09,0.)*(1.-smoothstep(.08,.65,len));}gl_FragColor=vec4(vec3(clamp(1.-sum*.27,.5,1.)),1.);}`;this.aoMat.needsUpdate=true;
  document.getElementById('camera-view').onclick=()=>this.onRequestView?.();
  this.canvas.addEventListener('wheel',e=>{if(this.viewMode==='chase')this.viewDistance=clamp(this.viewDistance+e.deltaY*.003,1.7,5)},{passive:true});
  this.scene.fog=new T.FogExp2(0x172630,.019);this.scene.background=new T.Color(0x172630);this.qualityDetail.views=['tactical','chase','gunner'];
 };
 P.setView=function(mode,instant=false){
  if(!names[mode])return false;this.viewMode=mode;this.viewTransition=instant?0:1;this.cameraReady=instant?false:this.cameraReady;
  const viewport=document.getElementById('viewport');viewport.dataset.view=mode;
  document.getElementById('camera-view').textContent=names[mode]+' · V';
  document.getElementById('camera-home').classList.toggle('hidden',mode==='tactical');
  document.getElementById('mouse-lock').classList.toggle('hidden',mode==='tactical'||matchMedia('(pointer:coarse)').matches);
  document.getElementById('view-name').textContent=names[mode];
  document.getElementById('view-help').textContent=mode==='tactical'?'WASD 移动 · 鼠标瞄准 · V 切换':mode==='chase'?'WASD 随视线移动 · 鼠标瞄准 · 空格 / 左键开火':'WASD 随视线移动 · 鼠标瞄准 · 空格 / 左键开火';
  for(const b of document.querySelectorAll('[data-view-mode]'))b.setAttribute('aria-pressed',String(b.dataset.viewMode===mode));return true;
 };
 P.cameraObstacle=function(x,y,z,grid){
  // Visual blockers use exactly the same cell centers and dimensions as the solid map.
  const cx=Math.floor(x+15),cy=Math.floor(z+10.5),t=grid[cy]?.[cx];
  if(t&&t.type!=='water'){const h=t.type==='steel'?1.08:t.type==='border'?1.02:.84;if(y<h+.13)return true;}
  if(Math.abs(x)<.8&&Math.abs(z-9)<.75&&y<1.1)return true;return false;
 };
 P.installCoverCutaway=function(){
  const T=this.THREE,u=this.cutawayUniforms={ironFocus:{value:new T.Vector3()},ironEye:{value:new T.Vector3()},ironCutaway:{value:0}};
  for(const mat of new Set(Object.values(this.m).filter(m=>m?.isMaterial&&!m.isShaderMaterial))){
   const previous=mat.onBeforeCompile;mat.onBeforeCompile=function(shader,renderer){previous?.call(this,shader,renderer);Object.assign(shader.uniforms,u);
    shader.vertexShader='varying vec3 ironWorld;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`vec4 ironP=vec4(transformed,1.);
#ifdef USE_INSTANCING
 ironP=instanceMatrix*ironP;
#endif
 ironWorld=(modelMatrix*ironP).xyz;
 #include <project_vertex>`);
    shader.fragmentShader='varying vec3 ironWorld;uniform vec3 ironFocus,ironEye;uniform float ironCutaway;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 if(ironCutaway>.5){vec2 axis=ironEye.xz-ironFocus.xz;float len=length(axis);axis/=max(len,.001);vec2 delta=ironWorld.xz-ironFocus.xz;float along=dot(delta,axis),side=abs(delta.x*axis.y-delta.y*axis.x);float rayH=mix(ironFocus.y,ironEye.y,along/max(len,.001));if(along>.54&&along<len-.1&&side<.78&&ironWorld.y>.06&&ironWorld.y<rayH+.22){float dither=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);if(dither<.94)discard;}}`);
   };const oldKey=mat.customProgramCacheKey?.bind(mat);mat.customProgramCacheKey=()=>String(oldKey?.()||'')+'-iron-cover-v1';mat.needsUpdate=true;
  }
 };
 P.clearPlayerView=function(position,center,grid){
  const start=center.clone();start.y=.27;
  const clear=()=>{for(let i=2;i<44;i++){const q=start.clone().lerp(position,i/44);if(this.cameraObstacle(q.x,q.y,q.z,grid))return false;}return true;};
  let lifted=false;for(let i=0;i<15&&!clear();i++){position.y+=.24;lifted=true;}return lifted;
 };
 P.updateInspectionCamera=function(data){
  const T=this.THREE,p=data.player,dt=clamp(data.time-(this.lastViewTime??data.time-.016),.001,.05);this.lastViewTime=data.time;this.cameraGrid=data.grid;this.viewPlayer=p;
  this.currentZoom+=(this.zoomTarget-this.currentZoom)*Math.min(1,dt*9);
  const mode=this.viewMode,z=this.currentZoom,position=new T.Vector3(),look=new T.Vector3(),forward=new T.Vector3(Math.cos(p.turret),0,Math.sin(p.turret)),center=this.worldPoint(p.x,p.y,0);
  let fov=34;this.cameraShortened=false;
  if(mode==='tactical'){
   const aspect=(this.w||960)/(this.h||672);fov=2*Math.atan(Math.tan(17*Math.PI/180)*Math.max(1,(10/7)/aspect))*180/Math.PI;
   const rangeX=Math.max(0,15-16/z),rangeZ=Math.max(0,10.5-13/z);this.focusCenter.x+=(clamp(center.x,-rangeX,rangeX)-this.focusCenter.x)*Math.min(1,dt*8);this.focusCenter.z+=(clamp(center.z,-rangeZ,rangeZ)-this.focusCenter.z)*Math.min(1,dt*8);
   look.set(this.focusCenter.x,0,this.focusCenter.z);position.copy(look).add(new T.Vector3(0,33/z,27/z));
  }else if(mode==='chase'){
   fov=57;look.copy(center).addScaledVector(forward,1.8);look.y=.55;
   const anchor=center.clone();anchor.y=.82;const desired=center.clone().addScaledVector(forward,-this.viewDistance);desired.y=1.55+this.viewDistance*.18;
   position.copy(desired);this.cameraShortened=false;
   for(let i=1;i<=48;i++){const q=anchor.clone().lerp(desired,i/48);if(this.cameraObstacle(q.x,q.y,q.z,data.grid)){position.copy(anchor).lerp(desired,Math.max(.06,(i-2)/48));this.cameraShortened=true;break;}}
   this.cameraRaised=this.clearPlayerView(position,center,data.grid);
  }else{
   fov=65;position.copy(center).addScaledVector(forward,.08);position.y=.82;
   look.copy(center).addScaledVector(forward,15);look.y=.65;
  }
  const follow=1-Math.exp(-dt*(mode==='gunner'?22:mode==='chase'?12:7));
  if(!this.cameraReady){this.viewPosition.copy(position);this.viewLook.copy(look);this.viewFov=fov;this.cameraReady=true;}
  else{this.viewPosition.lerp(position,follow);this.viewLook.lerp(look,follow);this.viewFov+=(fov-this.viewFov)*follow;}
  // The final smoothed camera also respects cover, including abrupt turret rotations.
  if(mode==='chase'&&this.cameraObstacle(this.viewPosition.x,this.viewPosition.y,this.viewPosition.z,data.grid))this.viewPosition.copy(position);
  if(mode==='chase')this.clearPlayerView(this.viewPosition,center,data.grid);
  this.viewTransition=Math.max(0,this.viewTransition-dt*2.5);
  this.camera.position.copy(this.viewPosition);this.camera.fov=this.viewFov;this.camera.aspect=(this.w||960)/(this.h||672);this.camera.lookAt(this.viewLook);this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();
  this.aoMat.uniforms.invProjection.value.copy(this.camera.projectionMatrixInverse);
  this.refCamera.copy(this.camera);this.refCamera.position.y=-this.camera.position.y+.034;this.refCamera.up.set(0,-1,0);this.refCamera.lookAt(this.viewLook.x,-this.viewLook.y+.034,this.viewLook.z);this.refCamera.updateMatrixWorld();
  this.cutawayUniforms.ironFocus.value.copy(center).y=.2;this.cutawayUniforms.ironEye.value.copy(this.camera.position);this.cutawayUniforms.ironCutaway.value=mode==='chase'?1:0;
  this.updateIndustrialWorld(data,dt);
 };
 const project=P.project;
 P.project=function(x,y,height=.4){const p=project.call(this,x,y,height),v=this.worldPoint(x,y,height).applyMatrix4(this.camera.matrixWorldInverse);if(v.z>-.05){p.x=-9999;p.y=-9999;}return p;};
 P.viewBounds=function(){const T=this.THREE,pts=[];for(const [x,y]of [[-1,-1],[1,-1],[-1,1],[1,1]]){this.ray.setFromCamera(new T.Vector2(x,y),this.camera);const v=new T.Vector3();if(this.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),v))pts.push(v);}if(!pts.length)return{x:0,y:0,w:960,h:672};const xs=pts.map(p=>p.x*32+480),ys=pts.map(p=>p.z*32+336);return{x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};};
 P.annotationVisible=function(x,y,height=.6){
  if(this.viewMode==='tactical')return true;
  const a=this.camera.position,b=this.worldPoint(x,y,height),v=b.clone().sub(a),distance=v.length();
  if(b.clone().applyMatrix4(this.camera.matrixWorldInverse).z>=-.06)return false;
  const steps=Math.min(180,Math.ceil(distance/.12));for(let i=1;i<steps-2;i++){const q=a.clone().addScaledVector(v,i/steps);if(this.cameraObstacle(q.x,q.y,q.z,this.cameraGrid))return false;}return true;
 };
 const pointer=P.pointer;
 P.pointer=function(x,y){if(this.viewMode!=='tactical'&&this.viewPlayer){const p=this.viewPlayer;return{x:p.x+Math.cos(p.turret)*450,y:p.y+Math.sin(p.turret)*450};}return pointer.call(this,x,y);};
 const cards=P.renderCards;P.renderCards=function(time){const u=this.cutawayUniforms?.ironCutaway,saved=u?.value;if(u)u.value=0;try{return cards.call(this,time)}finally{if(u)u.value=saved}};
 const stats=P.stats;
 P.stats=function(){return{...stats.call(this),renderer:'WebGL2 / perspective PBR',view:this.viewMode,camera:{position:this.camera.position.toArray(),fov:this.camera.fov,transition:this.viewTransition,shortened:!!this.cameraShortened,raised:!!this.cameraRaised},industrialWorld:true};};
})();

/* Procedural industrial district: readable cover inside, large structures outside the arena. */
(()=>{
 const P=BastionRenderer.prototype;
 P.makeIndustrialWorld=function(){
  const T=this.THREE,g=new T.Group();this.industrial=new T.Group();this.scene.add(this.industrial);
  for(const t of [this.surfaceMaps.albedo,this.surfaceMaps.normal,this.surfaceMaps.orm]){t.repeat.set(7.5,5.25);t.needsUpdate=true;}
  this.surfaceMaps.stone.repeat.set(1,1);this.surfaceMaps.stoneNormal.repeat.set(1,1);
  this.m.floor.roughness=.88;this.m.gold.color.set(0x467e7c);this.m.gold.roughness=.65;
  this.scene.environmentIntensity=.65;this.sun.intensity=2.5;this.sun.color.set(0xf0c799);this.sun.position.set(-18,19,-24);
  this.scene.children.find(o=>o.isHemisphereLight).intensity=.65;
  const concrete=this.m.brick,metal=this.m.armour,dark=this.m.dark,edge=this.m.titanium;
  // Ground continues into the district; no floating board edges in close views.
  this.box(this.floorGroup,90,.3,90,concrete,0,-.42,0,.03);
  for(const side of [-1,1]){
   const x=side*19.2;this.box(g,4.5,4.2,21,metal,x,2.05,-4,.07);this.box(g,4.65,.22,21.2,dark,x,4.25,-4,.025);
   for(let z=-13;z<7;z+=3){this.box(g,.22,4.6,.22,dark,x-side*2.28,2.3,z,.02);this.box(g,.025,.65,1.9,this.m.carbon,x-side*2.26,2.5,z,.01);for(let j=0;j<5;j++)this.box(g,.035,.045,1.7,edge,x-side*2.3,2.27+j*.11,z,.004);}
   for(const y of [1.3,3.5]){const pipe=this.cyl(g,.14,23,dark,side*16.5,y,-4,16);pipe.rotation.x=Math.PI/2;for(let z=-14;z<8;z+=2){const joint=this.cyl(g,.19,.13,edge,side*16.5,y,z,16);joint.rotation.x=Math.PI/2;}}
   for(let i=0;i<3;i++){const z=-10+i*6;this.box(g,.08,.09,1.6,i%2?this.m.warning:this.m.power,side*16.85,3.95,z,.006);}
   this.box(g,1.1,6.2,1.1,dark,side*16.6,3.1,-11.8,.04);this.box(g,1.6,.3,1.8,metal,side*16.6,6.3,-11.8,.03);
   this.frontLabel(g,side<0?'SECTOR 07':'IRON / HQ',3.2,.65,x,3.25,6.52);
  }
  // Northern turbine station, radial ribs, service bridges and three genuine entry corridors.
  this.box(g,34,4.8,4,metal,0,2.4,-16.5,.06);
  for(const x of [-12.5,-.5,12.5]){
   this.box(g,2.9,1.4,4.8,dark,x,.7,-12.6,.025);this.box(g,2.1,1.2,5,this.m.border,x,.6,-12.5,.02);
   this.box(g,2.7,.22,.4,this.m.hazard,x,1.5,-10.5,.012);this.frontLabel(g,'ENTRY / '+(x<0?'01':x>1?'03':'02'),1.5,.22,x,1.26,-10.27);
  }
  for(let x=-15;x<=15;x+=3){this.box(g,.28,5.2,.35,dark,x,2.6,-14.4,.02);this.box(g,2.3,.09,.08,this.m.power,x,3.8,-14.4,.006);}
  const reactor=new T.Group();reactor.position.set(4,0,-20.5);g.add(reactor);
  this.cyl(reactor,2.3,6,metal,0,3,0,32);for(const y of [.5,2.5,5.6,6.3]){this.cyl(reactor,2.5,.18,dark,0,y,0,32);this.ring(reactor,2.37,.045,this.m.copper,0,y+.13,0);}
  this.cyl(reactor,1.85,1.2,this.m.carbon,0,6.4,0,32);this.cyl(reactor,1.6,.09,this.m.power,0,7.05,0,32);
  for(let i=0;i<16;i++){const a=i*Math.PI/8;this.box(reactor,.11,4.8,.22,edge,Math.cos(a)*2.33,3,Math.sin(a)*2.33,.01);}
  for(let i=0;i<3;i++){const x=-10+i*3.1;this.cyl(g,.82,7+i*.8,metal,x,3.5+i*.4,-22,20);for(const y of [1,3.4,5.8])this.ring(g,.85,.07,dark,x,y,-22);this.cyl(g,.97,.18,dark,x,7+i*.8,-22,20);}
  // Crane outside the collision boundary supplies a distinct skyline silhouette.
  for(const x of [-13.5,13.5]){this.box(g,.6,9,.7,dark,x,4.5,-24,.025);for(let y=1;y<9;y+=1.6)this.box(g,.64,.1,.78,edge,x,y,-24,.01);}
  this.box(g,28,.65,.8,metal,0,9.1,-24,.035);this.box(g,25,.12,.9,this.m.hazard,0,9.5,-24,.01);
  for(let x=-12;x<=12;x+=2){const b=this.box(g,2.4,.09,.09,edge,x,9.1,-23.5,.005);b.rotation.z=x%4===0?.22:-.22;}
  this.box(g,2.1,.65,1.6,this.m.carbon,1.5,8.55,-24,.025);for(const x of [1,2])this.cyl(g,.018,3,edge,x,6.7,-24,8);
  this.frontLabel(g,'NORTH / 07',5.2,1.1,-8,3.4,-14.46);
  // Distant utility buildings use deterministic silhouettes and emissive windows.
  for(let i=0;i<12;i++){const x=-36+i*6.3,h=5+(i*7%9);this.box(g,4.9,h,4,metal,x,h/2,-36-(i%3)*3,.04);for(let y=2;y<h-1;y+=2)for(let k=-1;k<=1;k++)this.box(g,.68,.18,.035,(i+k)%4===0?this.m.warning:this.m.power,x+k*1.15,y,-33.98-(i%3)*3,.003);}
  const batch=Saltline.batchStatic(g);this.industrial.add(batch);
  // Separate animated machinery and steam; nothing here enters the simulation collision map.
  this.turbine=new T.Group();this.turbine.position.set(4,7.15,-20.5);this.industrial.add(this.turbine);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,b=this.box(this.turbine,1.4,.04,.24,edge,Math.cos(a)*.85,0,Math.sin(a)*.85,.01);b.rotation.y=-a+.4;}
  this.industrialSteam=[];for(let i=0;i<16;i++){const s=new T.Sprite(new T.SpriteMaterial({map:this.smokes[i%4].material.map,color:0x94a5ac,transparent:true,opacity:0,depthWrite:false}));this.scene.add(s);this.industrialSteam.push(s);}
  this.searchlights=[];
  for(const side of [-1,1]){const light=new T.SpotLight(side<0?0x9cdcf3:0xe7c392,65,35,.28,.65,1.5);light.position.set(side*16.6,6.15,-11.8);this.scene.add(light,light.target);this.searchlights.push(light);}
  const sky=new T.Mesh(new T.SphereGeometry(100,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{time:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float time;
   float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
   void main(){vec3 d=normalize(p);float h=max(d.y,0.);vec3 c=mix(vec3(.14,.21,.26),vec3(.027,.055,.09),pow(h,.45));vec2 uv=d.xz/max(.12,d.y+.23)*2.+vec2(time*.003,0.);float n=noise(uv)*.55+noise(uv*2.)*.28+noise(uv*4.)*.17;c=mix(c,vec3(.12,.17,.2),smoothstep(.48,.78,n)*smoothstep(.65,.05,h)*.8);float dawn=pow(max(0.,dot(d,normalize(vec3(-.5,.13,-1.)))),14.);c+=vec3(.24,.13,.065)*dawn;gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-2;sky.frustumCulled=false;this.sky=sky;this.scene.add(sky);
 };
 P.updateIndustrialWorld=function(data,dt){
  if(!this.industrial)return;this.turbine.rotation.y=data.time*.24;this.sky.material.uniforms.time.value=data.time;
  for(let i=0;i<this.industrialSteam.length;i++){const s=this.industrialSteam[i],phase=(data.time*.07+i/16)%1,stack=i%3;s.position.set(-10+stack*3.1+Math.sin(i*2)*phase,7+stack*.8+phase*5,-22+phase*.8);s.scale.setScalar(.6+phase*3.4);s.material.opacity=Math.sin(phase*Math.PI)*.18;}
  for(let i=0;i<2;i++){const l=this.searchlights[i];l.target.position.set((i?1:-1)*(5+Math.sin(data.time*.15+i)*5),0,-1+Math.cos(data.time*.13+i)*4);l.target.updateMatrixWorld();}
 };
 const buildTank=P.buildTank;
 P.buildTank=function(type){const n=buildTank.call(this,type),h=new this.THREE.Group(),t=new this.THREE.Group();
  // Service panels, tow shackles, reactive tiles and optical equipment retain physical scale.
  for(const side of [-1,1]){
   for(let i=0;i<3;i++){this.box(h,.19,.055,.12,this.m.armour,-.25+i*.22,.407,side*.29,.008);this.box(h,.07,.02,.03,this.m.hazard,-.25+i*.22,.438,side*.29,.002);}
   const tow=this.ring(h,.032,.009,this.m.titanium,-.435,.25,side*.22);tow.rotation.set(0,Math.PI/2,0);
   this.box(t,.16,.07,.06,this.m.armour,-.18,.61,side*.21,.008);for(let i=0;i<3;i++){const tube=this.cyl(t,.018,.07,this.m.dark,-.16+i*.04,.65,side*.22,10);tube.rotation.z=-.5;}
  }
  this.box(h,.12,.07,.25,this.m.carbon,-.27,.48,0,.01);this.label(h,'M07',.09,.05,-.27,.518,0);
  this.cyl(t,.007,.38,this.m.titanium,-.17,.86,-.13,8);this.cyl(t,.013,.045,this.m.dark,-.17,.69,-.13,8);
  n.userData.hull.add(Saltline.batchStatic(h));n.userData.turret.add(Saltline.batchStatic(t));return n;
 };
 const decorate=P.decorateMap;
 P.decorateMap=function(grid,level){decorate.call(this,grid,level);if(this.closeProps){this.world.remove(this.closeProps);this.closeProps.traverse(o=>o.geometry?.dispose());}
  const g=new this.THREE.Group();
  for(let y=3;y<17;y++)for(let x=1;x<29;x++)if(grid[y][x]?.type==='steel'){
   const xx=x-14.5,z=y-10;for(const side of [-1,1]){this.box(g,.68,.17,.018,this.m.carbon,xx,.42,z+side*.453,.004);for(let i=0;i<5;i++)this.box(g,.52,.016,.025,this.m.titanium,xx,.36+i*.03,z+side*.466,.002);}
   if((x+y)%3===0){this.box(g,.58,.21,.49,this.m.armour,xx,.87,z,.02);this.box(g,.42,.025,.36,this.m.hazard,xx,.987,z,.003);}
  }
  this.closeProps=Saltline.batchStatic(g);this.world.add(this.closeProps);
 };
})();
