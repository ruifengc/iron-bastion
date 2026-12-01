/* Fine geometry, authored surface maps and orthographic contact occlusion.
   All resources are generated once; articulated running gear uses bounded instances. */
BastionRenderer.prototype.createDetailResources=function(){
 const T=this.THREE,N=512,albedo=new Uint8Array(N*N*4),normal=new Uint8Array(N*N*4),orm=new Uint8Array(N*N*4),height=new Float32Array(N*N);let seed=0x719ba;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x,j=i*4,grain=random(),joint=Math.min(x,y,N-1-x,N-1-y),seam=joint<2?1:joint<4?.25:0;
  const wear=(Math.sin(x*.017+Math.sin(y*.011))*Math.sin(y*.013))*.8,grit=(grain-.5)*8,shade=seam*15;
  albedo[j]=clampDetail(58+grit+wear-shade);albedo[j+1]=clampDetail(66+grit+wear-shade);albedo[j+2]=clampDetail(73+grit+wear-shade);albedo[j+3]=255;height[i]=(grain-.5)*.085-seam*.75;
  orm[j]=255-seam*35;orm[j+1]=Math.round(190+grain*25);orm[j+2]=0;orm[j+3]=255;
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x,j=i*4,dx=(height[y*N+(x+1)%N]-height[y*N+(x+N-1)%N])*.6,dy=(height[((y+1)%N)*N+x]-height[((y+N-1)%N)*N+x])*.6,len=Math.hypot(dx,dy,1);
  normal[j]=Math.round((-dx/len*.5+.5)*255);normal[j+1]=Math.round((-dy/len*.5+.5)*255);normal[j+2]=Math.round((1/len*.5+.5)*255);normal[j+3]=255;
 }
 const tex=(data,srgb)=>{const t=new T.DataTexture(data,N,N);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.25,.25);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t};
 this.surfaceMaps={albedo:tex(albedo,true),normal:tex(normal,false),orm:tex(orm,false)};
 this.m.floor=new T.MeshStandardMaterial({map:this.surfaceMaps.albedo,normalMap:this.surfaceMaps.normal,roughnessMap:this.surfaceMaps.orm,aoMap:this.surfaceMaps.orm,roughness:1,metalness:0});this.m.floor.name='cast-service-pavement';
 const stone=albedo.slice();for(let i=0;i<N*N;i++){stone[i*4]=Math.min(255,stone[i*4]+63);stone[i*4+1]=Math.min(255,stone[i*4+1]+58);stone[i*4+2]=Math.min(255,stone[i*4+2]+50)}this.surfaceMaps.stone=tex(stone,true);this.surfaceMaps.stone.offset.set(.5,.5);this.surfaceMaps.stoneNormal=this.surfaceMaps.normal.clone();this.surfaceMaps.stoneNormal.offset.set(.5,.5);this.surfaceMaps.stoneNormal.needsUpdate=true;this.m.brick=new T.MeshStandardMaterial({map:this.surfaceMaps.stone,color:0xb7bab5,normalMap:this.surfaceMaps.stoneNormal,roughness:.96,metalness:0});this.m.border=new T.MeshStandardMaterial({color:0x303b44,normalMap:this.surfaceMaps.normal,roughness:.9,metalness:.05});
 this.m.belt=this.materials.get('gunmetal',{triplanar:true,color:0x3c4347});this.m.belt.roughness=1.1;this.m.stamp=new Map();
 this.qualityDetail={surfaceMaps:5,articulatedTracks:true,contactAO:true};
};
function clampDetail(x){return Math.max(0,Math.min(255,Math.round(x)))}
BastionRenderer.prototype.hullGeometry=function(profile,height,bevel=.018){
 const key='profile:'+profile.flat().join(',')+':'+height+':'+bevel;if(this.geo.has(key))return this.geo.get(key);
 const T=this.THREE,shape=new T.Shape();profile.forEach(([x,z],i)=>i?shape.lineTo(x,z):shape.moveTo(x,z));shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,steps:1,curveSegments:1});g.rotateX(Math.PI/2);g.translate(0,height/2,0);this.geo.set(key,g);return g;
};
BastionRenderer.prototype.profileMesh=function(parent,points,h,mat,x,y,z,bevel=.018){const m=new this.THREE.Mesh(this.hullGeometry(points,h,bevel),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m};
BastionRenderer.prototype.stencil=function(text){
 if(this.m.stamp.has(text))return this.m.stamp.get(text);const T=this.THREE,c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='#d8e3dd';g.font='bold '+Math.min(46,210/(Math.max(1,text.length)*.62))+'px monospace';g.textAlign='center';g.fillText(text,128,56);g.fillStyle='#c7dad2';for(let i=0;i<26;i++)g.fillRect(28+i*8,70,i%3?2:4,8);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const mat=new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2});this.m.stamp.set(text,mat);return mat;
};
BastionRenderer.prototype.label=function(parent,text,w,h,x,y,z,angle=0){const T=this.THREE,m=new T.Mesh(new T.PlaneGeometry(w,h),this.stencil(text));m.rotation.x=-Math.PI/2;m.rotation.z=angle;m.position.set(x,y,z);parent.add(m);return m};
BastionRenderer.prototype.buildTank=function(type){
 const T=this.THREE,g=new T.Group(),hull=new T.Group(),turret=new T.Group(),friendly=type==='player'||type==='drone',paint=type==='drone'?this.m.drone:type==='player'?this.m.gold:type==='heavy'?this.m.heavy:this.m.enemy;
 const profile=[[-.43,-.23],[-.31,-.29],[.24,-.29],[.43,-.16],[.43,.16],[.24,.29],[-.31,.29],[-.43,.23]];
 this.profileMesh(hull,profile,.17,this.m.dark,0,.25,0,.014);this.profileMesh(hull,profile.map(([x,z])=>[x*.95,z*.94]),.14,paint,0,.36,0,.014);
 const glacis=this.box(hull,.25,.075,.43,paint,.29,.32,0,.015);glacis.rotation.z=-.22;
 for(const side of [-1,1]){
  this.box(hull,.91,.065,.18,paint,-.015,.34,side*.32,.018);
  for(let i=0;i<3;i++){const plate=this.box(hull,.26,.08,.035,paint,-.28+i*.28,.24,side*.408,.01);plate.rotation.x=side*.12;for(const xx of [-.08,.08])this.cyl(hull,.012,.013,this.m.silver,-.28+i*.28+xx,.286,side*.405,8)}
  // Roadwheels are real, separated wheels rather than a painted track silhouette.
  for(let i=0;i<5;i++){const x=-.33+i*.165,w=this.cyl(hull,.092,.095,this.m.rubber,x,.16,side*.32,16);w.rotation.x=Math.PI/2;const hub=this.cyl(hull,.044,.012,this.m.dark,x,.16,side*.374,12);hub.rotation.x=Math.PI/2}
  this.box(hull,.055,.04,.055,this.m.lamp,.38,.38,side*.213,.008);
 }
 // Recessed radiator, exhaust and rear mechanical fittings.
 this.box(hull,.22,.016,.32,this.m.dark,-.27,.448,0,.004);for(let i=0;i<6;i++)this.box(hull,.014,.012,.28,this.m.steel,-.355+i*.034,.461,0,.002);
 for(const z of [-.13,.13]){const pipe=this.cyl(hull,.027,.13,this.m.dark,-.4,.37,z,12);pipe.rotation.z=Math.PI/2;this.ring(hull,.028,.006,this.m.silver,-.465,.37,z).rotation.set(0,Math.PI/2,0)}
 const turretProfile=[[-.22,-.16],[-.12,-.215],[.17,-.17],[.27,-.075],[.27,.075],[.17,.17],[-.12,.215],[-.22,.16]];
 this.cyl(turret,.235,.06,this.m.dark,0,.49,0,24);this.profileMesh(turret,turretProfile,.14,paint,0,.59,0,.012);
 this.cyl(turret,.083,.025,this.m.dark,-.09,.687,.025,24);this.ring(turret,.08,.008,this.m.steel,-.09,.702,.025);this.box(turret,.065,.025,.016,this.m.silver,-.09,.715,.025,.003);
 this.box(turret,.085,.055,.11,this.m.dark,.09,.694,-.11,.009);this.box(turret,.045,.016,.065,this.m.mint,.1,.728,-.11,.003);
 const gun=new T.Group();
 const barrel=this.cyl(gun,.036,.45,this.m.dark,.43,.607,0,16);barrel.rotation.z=Math.PI/2;
 const sleeve=this.cyl(gun,.054,.16,this.m.steel,.28,.607,0,16);sleeve.rotation.z=Math.PI/2;
 this.box(gun,.115,.09,.105,this.m.dark,.7,.607,0,.009);for(const z of [-.054,.054])for(const x of [.677,.715])this.box(gun,.013,.025,.004,this.m.rubber,x,.615,z,.001);
 const bore=this.cyl(gun,.027,.007,this.m.rubber,.762,.607,0,16);bore.rotation.z=Math.PI/2;
 for(const side of [-1,1])for(let i=0;i<3;i++)this.cyl(turret,.011,.01,this.m.silver,-.11+i*.1,.675,side*.15,8);
 this.label(turret,type==='drone'?'K02':friendly?'07':type==='heavy'?'B6':'R3',.14,.054,.08,.674,.075);
 if(type==='heavy'){this.box(hull,.63,.065,.5,this.m.dark,0,.29,0,.016);for(const z of [-.22,.22])this.box(turret,.3,.065,.065,this.m.steel,-.005,.6,z,.012);g.scale.setScalar(1.06)}
 if(type==='drone')g.scale.setScalar(.68);
 const bh=Saltline.batchStatic(hull),bt=Saltline.batchStatic(turret);g.add(bh,bt);
 const belt=new T.InstancedMesh(this.shape(.067,.026,.19,.005),this.m.belt,48);belt.castShadow=true;belt.receiveShadow=true;belt.frustumCulled=false;bh.add(belt);
 const recoilGun=Saltline.batchStatic(gun);bt.add(recoilGun);g.userData={hull:bh,turret:bt,gun:recoilGun,treads:[],belt,trackPhase:0};return g;
};
BastionRenderer.prototype.animateRunningGear=function(node,t){
 const T=this.THREE,belt=node.userData.belt;if(!belt)return;const m=new T.Matrix4(),pos=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(1,1,1),e=new T.Euler();const phase=t.tread/32;
 for(let side=0;side<2;side++)for(let i=0;i<24;i++){
  const u=(i/24+phase/2.2)%1;let x,y,a;
  if(u<.36){x=-.36+u/.36*.72;y=.304;a=0}
  else if(u<.5){a=(u-.36)/.14*Math.PI;x=.36+Math.sin(a)*.11;y=.174+Math.cos(a)*.13;a=-a}
  else if(u<.86){x=.36-(u-.5)/.36*.72;y=.044;a=Math.PI}
  else{const z=(u-.86)/.14*Math.PI;x=-.36-Math.sin(z)*.11;y=.174-Math.cos(z)*.13;a=-Math.PI-z}
  pos.set(x,y,side?-.32:.32);q.setFromEuler(e.set(0,0,a));m.compose(pos,q,scale);belt.setMatrixAt(side*24+i,m);
 }belt.instanceMatrix.needsUpdate=true;
};
BastionRenderer.prototype.buildBase=function(){
 const T=this.THREE,g=new T.Group();g.position.set(0,0,9);this.world.add(g);this.baseNode=g;
 this.baseBarrier=this.ring(this.world,1.03,.012,this.m.mint,0,.11,9);this.baseBarrier.visible=false;
 this.box(g,1.34,.12,1.28,this.m.dark,0,.05,0,.02);this.box(g,1.18,.44,1.06,this.m.border,0,.32,0,.025);
 this.box(g,1.06,.08,.98,this.m.gold,0,.59,0,.02);this.box(g,.69,.08,.67,this.m.dark,0,.67,0,.018);
 for(const x of [-.24,.24]){this.cyl(g,.145,.055,this.m.dark,x,.745,-.1,24);this.ring(g,.13,.015,this.m.silver,x,.78,-.1);for(let i=0;i<5;i++){const blade=this.box(g,.23,.012,.035,this.m.steel,x,.778,-.1,.003);blade.rotation.y=i*Math.PI/5}}
 this.box(g,.44,.085,.19,this.m.ceramic,0,.79,.29,.01);this.label(g,'HQ 07',.36,.11,0,.837,.29);
 for(const side of [-1,1]){this.box(g,.12,.36,.7,this.m.dark,side*.61,.35,0,.01);for(let i=0;i<6;i++)this.box(g,.125,.018,.05,this.m.steel,side*.61,.55,-.27+i*.1,.003);this.box(g,.04,.045,.45,this.m.mint,side*.61,.58,0,.006)}
 this.cyl(g,.018,1.02,this.m.silver,.44,1.12,.38,12);this.cyl(g,.055,.035,this.m.mint,.44,1.64,.38,16);this.cyl(g,.09,.018,this.m.dark,.44,1.37,.38,20);
 const dish=new T.Mesh(new T.SphereGeometry(.16,20,12,0,Math.PI*2,0,Math.PI*.45),this.m.steel);dish.position.set(.44,1.46,.38);dish.rotation.z=.4;g.add(dish);
 this.world.remove(g);this.baseNode=Saltline.batchStatic(g);this.world.add(this.baseNode);this.baseLight=new T.PointLight(0x9ddae5,8,5,2);this.baseLight.position.set(0,1.2,9);this.scene.add(this.baseLight);
};
BastionRenderer.prototype.decorateMap=function(grid){
 const T=this.THREE;if(this.detailProps){this.world.remove(this.detailProps);this.detailProps.traverse(o=>o.geometry?.dispose())}const group=new T.Group();
 for(let y=2;y<18;y++)for(let x=1;x<29;x++){
  const t=grid[y][x];if(!t)continue;const xx=x-14.5,zz=y-10;
  if(t.type==='water'){this.box(group,.96,.035,.96,this.m.dark,xx,-.035,zz,.01);for(const dx of [-.46,.46])this.box(group,.035,.07,.97,this.m.steel,xx+dx,.015,zz,.006);for(let i=0;i<6;i++)this.box(group,.88,.025,.025,this.m.steel,xx,.025,zz-.37+i*.148,.003)}
  if(t.type==='steel'&&(x+y)%7===0)this.label(group,'HV',.25,.09,xx,.755,zz-.15);
  if(t.type==='steel'&&(x+y)%3===1){for(let i=0;i<5;i++)this.box(group,.58,.025,.024,this.m.silver,xx,.758,zz-.18+i*.085,.003);for(const dx of [-.37,.37])this.box(group,.035,.11,.3,this.m.dark,xx+dx,.69,zz,.006)}

 }
 this.detailProps=Saltline.batchStatic(group);this.world.add(this.detailProps);
};
BastionRenderer.prototype.buildContactAO=function(){
 const T=this.THREE;this.mainRT.depthTexture=new T.DepthTexture(960,672,T.UnsignedIntType);this.aoRT=new T.WebGLRenderTarget(480,336,{depthBuffer:false});
 this.aoMat=new T.ShaderMaterial({uniforms:{depthMap:{value:this.mainRT.depthTexture},pixel:{value:new T.Vector2(1/960,1/672)},viewSize:{value:new T.Vector2(31.2,21.84)},nearFar:{value:new T.Vector2(.1,100)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D depthMap;uniform vec2 pixel,viewSize,nearFar;varying vec2 vUv;
 vec3 pointAt(vec2 uv){float d=texture2D(depthMap,uv).x;return vec3((uv-.5)*viewSize,-mix(nearFar.x,nearFar.y,d));}
 void main(){vec3 p=pointAt(vUv);vec3 dx=pointAt(vUv+vec2(pixel.x,0.))-p,dy=pointAt(vUv+vec2(0.,pixel.y))-p;vec3 n=normalize(cross(dx,dy));if(n.z<0.)n=-n;float sum=0.;for(int i=0;i<12;i++){float a=float(i)*2.399963;float radius=i<6?.23:.55;vec2 offset=vec2(cos(a),sin(a))*radius/viewSize;vec3 v=pointAt(vUv+offset)-p;float len=length(v);sum+=max(dot(n,v)/max(len,.001)-.08,0.)*(1.-smoothstep(.12,.85,len));}float ao=clamp(1.-sum*.24,.52,1.);gl_FragColor=vec4(vec3(ao),1.);}`});
 this.compose.uniforms.contactAO={value:this.aoRT.texture};this.compose.uniforms.aoWeight={value:1};this.compose.fragmentShader=this.compose.fragmentShader.replace('uniform sampler2D tex,bloom;','uniform sampler2D tex,bloom,contactAO;uniform float aoWeight;').replace('vec3 c=(texture2D(tex,vUv).rgb+','vec3 c=(texture2D(tex,vUv).rgb*mix(1.,texture2D(contactAO,vUv).r,aoWeight)+');this.compose.needsUpdate=true;
};
BastionRenderer.prototype.initInspectionView=function(){
 this.zoomTarget=1;this.currentZoom=1;this.focusCenter={x:0,z:0};this.highQuality=true;this.renderScale=1;document.getElementById('detail-quality').dataset.mode='精细';
 this.canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoomTarget=Math.max(1,Math.min(2,this.zoomTarget*Math.exp(-e.deltaY*.0015)))},{passive:false});
 document.getElementById('camera-view').onclick=()=>{this.zoomTarget=this.zoomTarget>1.1?1:1.5};
 document.getElementById('detail-quality').onclick=()=>{this.highQuality=!this.highQuality;this.renderScale=1;this.resize();document.getElementById('detail-quality').textContent=this.highQuality?'精细画质':'流畅画质';document.getElementById('detail-quality').dataset.mode=this.highQuality?'精细':'流畅'};
};
BastionRenderer.prototype.updateInspectionCamera=function(data){
 const z=this.currentZoom+=(this.zoomTarget-this.currentZoom)*.16,halfX=15.6/z,halfZ=10.92/z/(36/Math.hypot(36,20));
 const rangeX=Math.max(0,15-halfX),rangeZ=Math.max(0,10.5-halfZ),targetX=Math.max(-rangeX,Math.min(rangeX,(data.player.x-480)/32)),targetZ=Math.max(-rangeZ,Math.min(rangeZ,(data.player.y-336)/32));
 this.focusCenter.x+=(targetX-this.focusCenter.x)*.15;this.focusCenter.z+=(targetZ-this.focusCenter.z)*.15;
 const f=this.focusCenter;this.camera.zoom=z;this.camera.position.set(f.x,36,f.z+20);this.camera.lookAt(f.x,0,f.z);this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();
 this.refCamera.zoom=z;this.refCamera.position.set(f.x,-36,f.z+20);this.refCamera.lookAt(f.x,0,f.z);this.refCamera.updateProjectionMatrix();this.refCamera.updateMatrixWorld();
 this.aoMat.uniforms.viewSize.value.set(31.2/z,21.84/z);document.getElementById('camera-view').textContent=z>1.05?'近景 '+z.toFixed(1)+'×':'全局视野';
};
BastionRenderer.prototype.viewBounds=function(){const z=this.currentZoom,f=this.focusCenter,hx=15.6/z,hz=10.92/z/(36/Math.hypot(36,20));return{x:(f.x-hx)*32+480,y:(f.z-hz)*32+336,w:hx*64,h:hz*64}};

BastionRenderer.prototype.refreshMask=function(grid,level){
 const g=this.maskCanvas.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,480,336);g.save();g.scale(.5,.5);
 // Pooling is confined to the actual drains and a handful of service-route runoff patches.
 for(let y=1;y<20;y++)for(let x=1;x<29;x++)if(grid[y][x]?.type==='water'){g.fillStyle='#eee';g.fillRect(x*32,y*32,32,32)}
 for(const [cx,cy,rad]of [[3,7,37],[26,14,43],[14,6,34],[3,16,27],[26,5,33]]){if(grid[cy]?.[cx])continue;const x=cx*32+16,y=cy*32+16;g.save();g.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,r=rad*(1+.12*Math.sin(a*5+level)+.08*Math.cos(a*7));const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.55;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();g.clip();const gradient=g.createRadialGradient(x,y,0,x,y,rad);gradient.addColorStop(0,'#626262');gradient.addColorStop(1,'#000');g.fillStyle=gradient;g.fillRect(x-rad*1.3,y-rad,rad*2.6,rad*2);g.restore()}
 g.restore();this.maskTex.needsUpdate=true;
};
BastionRenderer.prototype.readDetailSample=function(){const a=new Uint8Array(this.aoRT.width*this.aoRT.height*4);this.renderer.readRenderTargetPixels(this.aoRT,0,0,this.aoRT.width,this.aoRT.height,a);let min=255,max=0,total=0,count=0;for(let i=0;i<a.length;i+=16){min=Math.min(min,a[i]);max=Math.max(max,a[i]);total+=a[i];count++}return{ao:{min,max,mean:total/count},trackInstances:this.tankNodes.size*48,stencilTextures:this.m.stamp.size,surfaceMaps:Object.keys(this.surfaceMaps).length}};

BastionRenderer.prototype.buildPerimeter=function(){const T=this.THREE,g=new T.Group();
 for(const side of [-1,1]){
  for(const h of [.26,.42]){const pipe=this.cyl(g,.045,18.6,this.m.dark,side*14.55,h,0,12);pipe.rotation.x=Math.PI/2;for(let z=-9;z<=9;z+=3){const collar=this.cyl(g,.063,.045,this.m.steel,side*14.55,h,z,12);collar.rotation.x=Math.PI/2}}
  for(const z of [-6,4]){const fixture=new T.Group();fixture.position.set(side*14.5,0,z);g.add(fixture);this.box(fixture,.13,.82,.15,this.m.dark,0,.41,0,.012);this.box(fixture,.3,.12,.42,this.m.steel,-side*.08,.87,0,.02);this.box(fixture,.018,.065,.29,this.m.lamp,-side*.238,.86,0,.004);this.box(fixture,.26,.025,.47,this.m.dark,-side*.06,.95,0,.008);this.box(fixture,.21,.25,.25,this.m.dark,0,.27,.27,.015);this.label(fixture,'07',.15,.055,0,.408,.27)}
 }
 this.world.add(Saltline.batchStatic(g));
};
