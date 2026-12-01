/* Sector-specific installations use occupied cells; decorative machinery never hides a new collision. */
(()=>{
 const P=BastionRenderer.prototype,decorate=P.decorateMap;
 P.decorateMap=function(grid,level){
  decorate.call(this,grid,level);const T=this.THREE;
  if(this.sectorProps){this.world.remove(this.sectorProps);this.sectorProps.traverse(o=>o.geometry?.dispose());}if(this.sectorMoving){this.world.remove(this.sectorMoving);this.sectorMoving.traverse(o=>o.geometry?.dispose());}
  const g=new T.Group(),moving=new T.Group();this.sectorRotors=[];this.sectorVents=[];
  const addRotor=(x,y,z,r=.25)=>{const rotor=new T.Group(),blades=new T.Group();rotor.position.set(x,y,z);moving.add(rotor);for(let i=0;i<6;i++){const a=i*Math.PI/3,b=this.box(blades,r*1.4,.025,r*.18,this.m.titanium,Math.cos(a)*r*.45,0,Math.sin(a)*r*.45,.003);b.rotation.y=-a+.4;}rotor.add(Saltline.batchStatic(blades));this.sectorRotors.push(rotor);return rotor;};
  for(let y=4;y<16;y++)for(let x=2;x<28;x++)if(grid[y][x]?.type==='steel'&&(x+y)%3===0){const xx=x-14.5,z=y-10;
   if(level===1||level===5){this.cyl(g,.27,.24,this.m.dark,xx,.95,z,20);addRotor(xx,1.085,z,.22);this.box(g,.07,.11,.19,this.m.armour,xx+.3,1.02,z,.009);}
   if(level===2){const pipe=this.cyl(g,.17,.8,this.m.armour,xx,.96,z,16);pipe.rotation.x=Math.PI/2;for(const zz of [-.31,.31]){const r=this.ring(g,.19,.035,this.m.copper,xx,.96,z+zz);r.rotation.x=Math.PI/2;}this.cyl(g,.045,.23,this.m.titanium,xx,1.12,z,12);addRotor(xx,1.28,z,.18);this.sectorVents.push({x:xx,y:1.1,z});}
   if(level===3){this.box(g,.74,.42,.75,this.m.carbon,xx,1.12,z,.025);for(const side of [-1,1])this.box(g,.055,.46,.78,this.m.titanium,xx+side*.28,1.13,z,.008);this.box(g,.5,.015,.09,this.m.hazard,xx,1.34,z,.003);this.frontLabel(g,'AMMO / 07',.42,.11,xx,1.13,z+.38);}
   if(level===4){this.cyl(g,.28,.38,this.m.dark,xx,1,z,12);this.cyl(g,.21,.016,this.m.hot,xx,1.2,z,16);for(let i=0;i<5;i++)this.box(g,.45,.025,.02,this.m.titanium,xx,1.23,z-.16+i*.08,.003);this.sectorVents.push({x:xx,y:1.2,z});}
  }
  // A real overhead service structure gives the arena a middle-distance layer.
  this.sectorCrane=null;
  if(level<5){const z=-7.1,h=level===3?3.7:3.1;
   for(const side of [-1,1]){this.box(g,.2,h,.24,this.m.armour,side*14.5,h/2,z,.012);this.box(g,.38,.16,.48,this.m.hazard,side*14.5,.95,z,.008);}
   if(level===2||level===4){for(const dz of [-.2,.2]){const pipe=this.cyl(g,.11,28.6,this.m.armour,0,h,z+dz,16);pipe.rotation.z=Math.PI/2;for(let x=-12;x<=12;x+=3){const collar=this.cyl(g,.14,.09,this.m.copper,x,h,z+dz,16);collar.rotation.z=Math.PI/2;}}}
   else{this.box(g,28.8,.17,.35,this.m.dark,0,h,z,.018);this.box(g,28.7,.045,.38,this.m.hazard,0,h+.11,z,.005);}
   for(const x of [-10,0,10])this.box(g,.5,.055,.16,this.m.power,x,h-.11,z,.004);
   if(level===3){const car=new T.Group();car.position.set(0,h-.1,z);moving.add(car);this.box(car,.75,.28,.6,this.m.armour,0,-.2,0,.02);for(const dx of [-.2,.2])this.cyl(car,.013,.95,this.m.titanium,dx,-.82,0,8);this.box(car,.75,.12,.66,this.m.dark,0,-1.3,0,.02);this.box(car,.45,.018,.12,this.m.warning,0,-1.22,0,.003);this.sectorCrane=car;}
  }
  // Large silhouettes sit outside the play boundary, visible from the gunner's observation window.
  const landmark=new T.Group();landmark.position.set(-8,0,-13);g.add(landmark);
  const frame=(w,h,d,x,y,z,mat=this.m.armour)=>this.box(landmark,w,h,d,mat,x,y,z,.025);
  if(level===1){
   frame(3,3.2,1.7,0,1.6,-1);frame(3.3,.2,2,0,3.3,-1,this.m.dark);for(let i=0;i<4;i++)frame(.48,.4,.03,-.95+i*.63,2.55,-.13,this.m.power);
   for(const side of [-1,1]){frame(.12,1,.12,side*1.3,3.9,-1);frame(.12,.1,1.4,side*1.3,4.35,-1,this.m.titanium);}this.frontLabel(landmark,'CONTROL / 07',1.7,.25,0,1.7,-.13);
  }else if(level===2){
   for(const x of [-1.3,1.3]){this.cyl(landmark,.95,4.7,this.m.armour,x,2.35,-1,24);for(const h of [.4,2.1,4.4])this.ring(landmark,1,.08,this.m.titanium,x,h,-1);this.cyl(landmark,.68,.13,this.m.power,x,4.8,-1,24);}const pipe=this.cyl(landmark,.26,3.2,this.m.copper,0,1.6,0,16);pipe.rotation.z=Math.PI/2;
  }else if(level===3){
   for(let row=0;row<3;row++)for(let col=0;col<2;col++){const xx=-1.25+col*2.55,yy=.7+row*1.4;frame(2.4,1.3,1.8,xx,yy,-1,row%2?this.m.armour:this.m.carbon);for(let j=0;j<6;j++)frame(.045,1.18,.035,xx-.95+j*.38,yy,-.08,this.m.titanium);}this.frontLabel(landmark,'LOGISTICS / 03',3.5,.35,0,2.1,-.065);
  }else if(level===4){
   frame(4.7,4,2.4,0,2,-1,this.m.dark);frame(2.8,1.3,.06,0,1.6,.23,this.m.hot);for(let i=0;i<7;i++)frame(.13,1.5,.14,-1.4+i*.46,1.6,.3,this.m.titanium);for(const x of [-1.4,1.4]){this.cyl(landmark,.4,6,this.m.armour,x,3,-1,16);this.ring(landmark,.43,.065,this.m.copper,x,5.4,-1);}this.sectorVents.push({x:-9.4,y:6,z:-14},{x:-6.6,y:6,z:-14});
  }else{
   frame(2.6,2.2,2.2,0,1.1,-1);frame(.25,2.3,.25,0,3.1,-1,this.m.titanium);const dish=new T.Group();dish.position.set(-8,4.3,-14);const bowl=new T.Mesh(new T.SphereGeometry(1.5,24,12,0,Math.PI*2,0,Math.PI*.43),this.m.armour);bowl.rotation.z=.6;dish.add(bowl);this.cyl(dish,.025,2,this.m.titanium,0,1,0,8);moving.add(dish);this.sectorRotors.push(dish);
  }
  this.sectorProps=Saltline.batchStatic(g);this.sectorMoving=moving;this.world.add(this.sectorProps,moving);this.qualityDetail.sector=['','checkpoint','pump-station','cargo-yard','furnace','relay-array'][level];
  // Reusable bounded steam sprites. Releases cycle through installations rather than filling the arena.
  if(!this.processSteam){this.processSteam=Array.from({length:18},(_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:this.smokes[i%4].material.map,color:0x9db4b9,transparent:true,opacity:0,depthWrite:false}));this.world.add(s);return s;});}
  const sign=['','CHECKPOINT // 01','PUMP ARRAY // 02','FREIGHT // 03','THERMAL // 04','RELAY // 05'][level];
  if(this.sectorSign){this.world.remove(this.sectorSign);this.sectorSign.traverse(o=>o.geometry?.dispose());}const signage=new T.Group();this.label(signage,sign,5,.6,6.8,.025,7.8);this.sectorSign=signage;this.world.add(signage);
  this.sun.color.set(level===4?0xe7ae76:level===5?0xf0d5b0:0xf0c799);this.scene.fog.density=level===4?.026:.019;
 };
 const animate=P.updateIndustrialWorld;
 P.updateIndustrialWorld=function(data,dt){animate.call(this,data,dt);
  if(this.sectorCrane)this.sectorCrane.position.x=Math.sin(data.time*.16)*8;
  for(let i=0;i<(this.sectorRotors?.length||0);i++)this.sectorRotors[i].rotation.y=data.time*(data.level===5?.16:1.4)*(i%2?1:-1);
  for(let i=0;i<(this.processSteam?.length||0);i++){const s=this.processSteam[i],v=this.sectorVents?.[i%Math.max(1,this.sectorVents.length)],phase=(data.time*.28+i*.17)%1;s.visible=!!v;if(!v)continue;s.position.set(v.x+phase*.14,v.y+phase*1.2,v.z+Math.sin(i*3)*phase*.12);s.scale.setScalar(.18+phase*.75);s.material.opacity=Math.sin(phase*Math.PI)*.26;}
 };
})();
