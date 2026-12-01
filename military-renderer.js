/* One equipment language for the battlefield and all nine armory models. */
(()=>{
const initDetail=BastionRenderer.prototype.createDetailResources;
BastionRenderer.prototype.createDetailResources=function(){
 initDetail.call(this);const T=this.THREE,get=(name,color)=>this.materials.get(name,{triplanar:true,color});
 this.m.armour=get('paint_grey',0x3a4650);this.m.titanium=get('steel_bare',0x9baab5);this.m.copper=get('brass',0xa36f48);this.m.carbon=get('carbon',0x353c43);this.m.hazard=get('hazard_stripes',0xcbb46b);
 this.m.power=new T.MeshStandardMaterial({color:0xb2eaf0,emissive:0x4abacf,emissiveIntensity:1.5,roughness:.32,metalness:.15});this.m.warning=new T.MeshStandardMaterial({color:0xdb9c4e,emissive:0xca752c,emissiveIntensity:.65,roughness:.6});
 this.m.gold.color.set(0x48636c);this.m.enemy.color.set(0x78525a);this.m.heavy.color.set(0x563e48);this.scene.environmentIntensity=.85;this.qualityDetail.armory='field-equipment-v2';
};
BastionRenderer.prototype.frontLabel=function(parent,text,w,h,x,y,z){const m=new this.THREE.Mesh(new this.THREE.PlaneGeometry(w,h),this.stencil(text));m.position.set(x,y,z);parent.add(m);return m};
BastionRenderer.prototype.buildArtifact=function(id){
 const T=this.THREE,g=new T.Group(),item=new T.Group();item.position.y=.08;g.add(item);g.userData={item,equipment:id,version:'field-equipment-v2'};
 this.box(g,1.12,.11,.85,this.m.dark,0,-.55,0,.045);this.box(g,.96,.025,.72,this.m.carbon,0,-.48,0,.025);
 for(const side of [-1,1]){this.box(g,.045,.045,.68,this.m.titanium,side*.43,-.455,0,.005);this.box(g,.075,.23,.08,this.m.dark,side*.27,-.34,0,.008);this.box(g,.13,.025,.13,this.m.armour,side*.46,-.473,.3,.012);this.cyl(g,.025,.012,this.m.titanium,side*.46,-.45,.3,8)}
 this.box(g,.62,.04,.06,this.m.hazard,0,-.477,.36,.005);this.frontLabel(g,'IRON / 07',.32,.07,0,-.55,.432);
 const body=(w,h,d,mat,x=0,y=0,z=0,b=.025)=>this.box(item,w,h,d,mat,x,y,z,b),cyl=(r,h,mat,x=0,y=0,z=0,n=24)=>this.cyl(item,r,h,mat,x,y,z,n);
 const bolts=(x,y,z)=>cyl(.018,.018,this.m.titanium,x,y,z,8);
 // Standardized locking connector and exposed service contacts.
 body(.44,.1,.16,this.m.dark,0,-.29,.24,.014);for(let i=0;i<5;i++)body(.035,.025,.12,this.m.copper,-.14+i*.07,-.22,.31,.003);
 let core=null,rotor=null;
 if(id==='fire'){
  for(const y of [-.23,.31]){cyl(.285,.09,this.m.armour,0,y,0,6);cyl(.23,.022,this.m.titanium,0,y+.055,0,24)}
  const plasma=new T.MeshStandardMaterial({color:0x8fe7f1,emissive:0x56c9ec,emissiveIntensity:2,roughness:.2});core=cyl(.15,.48,plasma,0,.025,0);cyl(.205,.48,this.m.glass,0,.025,0);
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;body(.065,.48,.065,this.m.titanium,Math.cos(a)*.23,.025,Math.sin(a)*.23,.01)}
  body(.28,.16,.055,this.m.armour,0,.07,.255,.01);this.frontLabel(item,'PY-01',.21,.065,0,.085,.286);body(.22,.022,.06,this.m.hazard,0,.165,.25,.003);
 }else if(id==='arc'){
  body(.67,.12,.48,this.m.armour,0,-.22,0);for(const x of [-.24,.24]){cyl(.08,.44,this.m.ceramic,x,.03,0,16);for(let i=0;i<7;i++)this.ring(item,.105,.019,this.m.copper,x,-.15+i*.055,0);cyl(.09,.075,this.m.titanium,x,.31,0,16);core=cyl(.042,.05,this.m.power,x,.37,0)}
  body(.56,.065,.09,this.m.dark,0,.355,-.13,.01);body(.3,.11,.1,this.m.armour,0,-.095,.21,.012);this.frontLabel(item,'HV / 02',.23,.052,0,-.08,.267);
  for(const x of [-.31,.31]){body(.045,.5,.07,this.m.dark,x,.03,-.1,.007);bolts(x,.3,-.1)}
 }else if(id==='bounce'){
  body(.66,.6,.14,this.m.armour,0,.035,-.13,.04);const mirror=new T.MeshPhysicalMaterial({color:0xc3d8dd,metalness:1,roughness:.13,clearcoat:.5});
  for(let i=0;i<3;i++){const fin=body(.13,.4,.35,mirror,-.21+i*.21,.04,.06,.008);fin.rotation.y=-.55+i*.55;body(.1,.035,.045,this.m.power,-.21+i*.21,-.185,.255,.003)}
  body(.7,.075,.41,this.m.dark,0,.36,.015);body(.7,.075,.41,this.m.dark,0,-.26,.015);this.frontLabel(item,'RC-02',.25,.06,0,.355,.227);
 }else if(id==='pierce'){
  for(const x of [-.25,.25])body(.09,.68,.23,this.m.armour,x,.035,0,.015);
  cyl(.055,.79,this.m.titanium,0,.025,0,16);const tip=new T.Mesh(new T.ConeGeometry(.058,.21,16),this.m.titanium);tip.position.set(0,.525,0);item.add(tip);
  for(const y of [-.15,.15]){this.ring(item,.12,.027,this.m.copper,0,y,0);body(.49,.07,.08,this.m.dark,0,y,-.08,.009)}
  body(.32,.12,.055,this.m.armour,0,-.275,.16,.012);this.frontLabel(item,'W / 04',.23,.055,0,-.26,.192);
 }else if(id==='engine'){
  body(.62,.58,.48,this.m.armour,0,.035,0,.045);const fan=new T.Group();fan.position.set(0,.1,.27);item.add(fan);rotor=fan;
  const rim=this.ring(item,.245,.033,this.m.titanium,0,.1,.29);rim.rotation.set(0,0,0);cyl(.11,.6,this.m.dark,0,.035,0);
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2,b=this.box(fan,.23,.055,.025,this.m.titanium,Math.cos(a)*.1,Math.sin(a)*.1,0,.004);b.rotation.z=a+.55}
  for(const x of [-.33,.33])for(let i=0;i<6;i++)body(.045,.025,.43,this.m.titanium,x,-.18+i*.08,0,.003);
  body(.35,.025,.1,this.m.hazard,0,.343,0,.003);core=body(.2,.04,.02,this.m.warning,0,-.19,.27,.003);
 }else if(id==='mine'){
  cyl(.36,.18,this.m.armour,0,-.09,0,6);cyl(.28,.07,this.m.titanium,0,.045,0,6);cyl(.21,.055,this.m.dark,0,.11,0,6);core=cyl(.055,.035,this.m.warning,0,.16,0,12);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;bolts(Math.cos(a)*.28,.1,Math.sin(a)*.28)}
  const lever=body(.08,.035,.39,this.m.dark,.22,.13,.02,.008);lever.rotation.y=.4;body(.25,.012,.075,this.m.hazard,-.05,.148,-.08,.003);
 }else if(id==='recycle'){
  body(.51,.22,.43,this.m.armour,0,-.13,0);for(const side of [-1,1]){const arm=body(.08,.42,.11,this.m.titanium,side*.25,.15,0,.01);arm.rotation.z=side*.28;cyl(.045,.06,this.m.copper,side*.2,.34,0,12);body(.17,.065,.11,this.m.dark,side*.16,.36,0,.009)}
  core=cyl(.1,.21,this.m.power,0,.16,0,16);body(.27,.015,.24,this.m.ceramic,0,-.009,0,.008);this.frontLabel(item,'REC / 07',.3,.065,0,-.1,.224);
 }else if(id==='fortress'){
  const shape=[[-.34,-.2],[-.2,-.3],[.2,-.3],[.34,-.2],[.34,.2],[.2,.3],[-.2,.3],[-.34,.2]];
  this.profileMesh(item,shape,.12,this.m.dark,0,-.1,0,.012);this.profileMesh(item,shape.map(([x,z])=>[x*.87,z*.87]),.085,this.m.armour,0,.04,0,.014);
  for(const x of [-.21,.21])for(const z of [-.18,.18])bolts(x,.105,z);for(let i=0;i<4;i++)body(.045,.023,.34,this.m.titanium,-.15+i*.1,.105,0,.004);
  core=body(.33,.02,.045,this.m.power,0,.132,0,.003);this.frontLabel(item,'AEGIS',.28,.06,0,-.08,.312);
 }else{
  body(.54,.34,.42,this.m.armour,0,-.05,0);body(.41,.035,.31,this.m.dark,0,.14,0,.01);
  for(const x of [-.22,.22]){cyl(.024,.44,this.m.titanium,x,.37,0,12);cyl(.055,.09,this.m.ceramic,x,.26,0,12);core=cyl(.045,.04,this.m.power,x,.61,0,12)}
  for(let i=0;i<5;i++)body(.3,.012,.015,this.m.copper,0,.163,-.11+i*.05,.002);this.frontLabel(item,'LINK / 09',.3,.065,0,-.03,.221);
 }
 // Corner fasteners and an actual powered core are shared across the equipment family.
 g.userData.tick=t=>{if(core&&core.material.emissive)core.material.emissiveIntensity=1.35+Math.sin(t*2.1)*.12;if(rotor)rotor.rotation.z=t*.7};
 return g;
};
const decorate=BastionRenderer.prototype.decorateMap;
BastionRenderer.prototype.decorateMap=function(grid,level){
 decorate.call(this,grid,level);const T=this.THREE;if(this.militaryProps){this.world.remove(this.militaryProps);this.militaryProps.traverse(o=>o.geometry?.dispose())}const g=new T.Group();
 // Gate structures sit entirely on the already blocked northern perimeter.
 for(const [i,xx]of [[1,-12.5],[2,-.5],[3,12.5]]){
  for(const side of [-1,1])this.box(g,.16,1.25,.35,this.m.armour,xx+side*.91,.63,-10,.018);
  this.box(g,2.03,.23,.36,this.m.dark,xx,1.31,-10,.025);this.box(g,1.75,.035,.15,this.m.hazard,xx,1.448,-10,.004);
  this.frontLabel(g,'GATE / 0'+i,.77,.11,xx,1.31,-9.812);this.box(g,.42,.025,.03,this.m.warning,xx,1.16,-9.8,.004);
 }
 this.militaryProps=Saltline.batchStatic(g);this.world.add(this.militaryProps);
};
const makeDecals=BastionRenderer.prototype.makeGroundDecals;
BastionRenderer.prototype.makeGroundDecals=function(){
 makeDecals.call(this);const c=this.markings.material.map.image,g=c.getContext('2d');g.save();g.scale(c.width/960,c.height/672);
 const hazard=(x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#d0ac582b';g.fillRect(x,y,w,h);g.strokeStyle='#101b28aa';g.lineWidth=6;for(let xx=x-h;xx<x+w+h;xx+=14){g.beginPath();g.moveTo(xx,y);g.lineTo(xx+h,y+h);g.stroke()}g.restore()};
 for(const x of [80,464,880]){hazard(x-35,68,70,8);g.fillStyle='#e0c27a6b';g.font='bold 8px monospace';g.textAlign='center';g.fillText('RESTRICTED',x,91)}
 hazard(351,575,48,5);g.fillStyle='#a5c6cf70';g.font='9px monospace';g.textAlign='center';g.fillText('K-02 / DOCK',375,603);
 g.strokeStyle='#7c999d40';g.lineWidth=1;for(const x of [44,916]){g.beginPath();g.moveTo(x,95);g.lineTo(x,573);g.stroke()}
 g.fillStyle='#d1b6763f';g.font='bold 17px monospace';g.save();g.translate(151,500);g.rotate(-Math.PI/2);g.fillText('LOCKDOWN // 07',0,0);g.restore();g.restore();this.markings.material.map.needsUpdate=true;
};
})();
(()=>{
 const original=BastionRenderer.prototype.buildCardScene;
 BastionRenderer.prototype.buildCardScene=function(){
  original.call(this);const T=this.THREE;this.cardScene.background=new T.Color(0x17222a);this.cardScene.environmentIntensity=1;
  const floor=new T.Mesh(this.shape(2.8,.08,2.1,.02),new T.MeshStandardMaterial({color:0x28353c,roughness:.72,metalness:.25,normalMap:this.surfaceMaps.normal}));floor.position.y=-.655;floor.receiveShadow=true;this.cardScene.add(floor);
  for(const light of this.cardScene.children)if(light.isDirectionalLight&&light.position.x<0){light.castShadow=true;light.shadow.mapSize.set(512,512);Object.assign(light.shadow.camera,{left:-1.4,right:1.4,top:1.4,bottom:-1.4,near:1,far:12});light.shadow.bias=-.001;light.shadow.normalBias=.015}
 };
})();
