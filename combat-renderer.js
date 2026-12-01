/* Bounded 3D projectile, directional muzzle and ballistic spark pools. */
(()=>{
 const P=BastionRenderer.prototype,build=P.buildFX;
 P.buildFX=function(){
  build.call(this);const T=this.THREE;
  const pool=(geometry,material,count)=>{const m=new T.InstancedMesh(geometry,material,count);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;this.fx.add(m);return m;};
  const luminous=()=>new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  this.shellPool=pool(new T.CylinderGeometry(.023,.023,.32,6),luminous(),80);
  this.muzzlePool=pool(new T.ConeGeometry(.075,.32,8,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 muzzleUV;void main(){muzzleUV=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 muzzleUV;void main(){float v=muzzleUV.y;float edge=smoothstep(0.,.18,v)*(1.-smoothstep(.55,1.,v));float tongues=.55+.45*sin(muzzleUV.x*44.+sin(v*11.)*2.);vec3 c=mix(vec3(3.,2.1,.85),vec3(1.8,.55,.06),v);gl_FragColor=vec4(c,edge*tongues*.7);}'}),16);
  this.sparkPool=pool(new T.CylinderGeometry(.009,.003,1,4),luminous(),850);
  const geo=new T.PlaneGeometry(1,1);this.flameData=new Float32Array(480*4);geo.setAttribute('flameData',new T.InstancedBufferAttribute(this.flameData,4).setUsage(T.DynamicDrawUsage));
  this.flameMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:{value:0}},vertexShader:`attribute vec4 flameData;varying vec2 uvF;varying vec4 fData;void main(){uvF=uv;fData=flameData;vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vec2 scale=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));center.xy+=position.xy*scale;gl_Position=projectionMatrix*center;}`,fragmentShader:`uniform float time;varying vec2 uvF;varying vec4 fData;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+3.)*.3+noise(p*4.3)*.15;}
 void main(){float seed=fData.x,heat=fData.y,kind=fData.z;vec2 uv=uvF;float n=fbm(vec2(uv.x*4.+seed*13.,uv.y*4.-time*(kind>1.5?.6:2.8)+seed));float width=mix(.42,.055,uv.y);float bend=(n-.5)*(.1+uv.y*.48);float tongue=1.-smoothstep(width*.35,width,abs(uv.x-.5+bend));float edge=smoothstep(0.,.1,uv.y)*(1.-smoothstep(.55,1.,uv.y));float alpha=tongue*edge*mix(.45,1.,n)*heat;
 vec3 col=mix(vec3(4.2,2.5,.8),vec3(1.9,.38,.04),smoothstep(.05,.7,uv.y+n*.3));col=mix(col,vec3(.25,.07,.025),smoothstep(.65,1.,uv.y));if(kind<.5)col=mix(vec3(.15,1.3,2.7),col,smoothstep(.02,.27,uv.y));if(kind>1.5){alpha=(1.-smoothstep(.1,.55,length((uv-.5)*vec2(1.,.85))))*n*heat;col=vec3(.14,.16,.17);}gl_FragColor=vec4(col,alpha);if(alpha<.012)discard;}`});
  this.flamePool=pool(geo,this.flameMat,480);
  this.fireballs.geometry.dispose();this.fireballs.geometry=new T.IcosahedronGeometry(.065,2);this.plasmaTail.material.opacity=.2;
  this.plasmaMaterial.fragmentShader=`uniform float time;varying vec3 vP,vN,vV;void main(){float bands=.5+.5*sin(vP.x*125.-time*18.+sin(vP.y*77.+time*5.)*1.6);float edge=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);vec3 c=mix(vec3(.05,.5,1.15),vec3(.8,2.2,3.),bands*.7);c+=vec3(.08,.5,.7)*edge;gl_FragColor=vec4(c,1.);}`;this.plasmaMaterial.needsUpdate=true;
  this.motionEnabled=true;this.kick=0;this.hurt=0;this.lastKickRecoil=0;
  const button=document.getElementById('impact-motion');button.onclick=()=>{this.motionEnabled=!this.motionEnabled;button.textContent=this.motionEnabled?'震动 开':'震动 关';button.setAttribute('aria-pressed',String(this.motionEnabled));};
  this.qualityDetail.combatFX={ballisticSparks:true,layeredFlame:true,projectileMeshes:true,muzzleFlash:true};
 };
 const gear=P.animateRunningGear;
 P.animateRunningGear=function(n,t){gear.call(this,n,t);if(n.userData.gun){n.userData.turret.position.x=n.userData.turret.position.z=0;n.userData.gun.position.x=-(t.recoil||0)*.13;}};
 const camera=P.updateInspectionCamera;
 P.updateInspectionCamera=function(data){
  camera.call(this,data);const p=data.player,dt=Math.min(.05,Math.max(.001,data.time-(this.lastCombatTime??data.time-.016)));this.lastCombatTime=data.time;
  if(p.recoil>this.lastKickRecoil+.4&&!data.dim)this.kick=Math.min(.9,this.kick+(this.viewMode==='tactical'?.13:.4));this.lastKickRecoil=p.recoil;
  if(p.hit>(this.lastHit||0)+.07&&!data.dim){this.hurt=.8;this.kick=Math.max(this.kick,.65);}this.lastHit=p.hit||0;
  this.kick*=Math.exp(-dt*15);this.hurt*=Math.exp(-dt*5);document.getElementById('damage-vignette').style.opacity=String(data.dim?0:this.hurt*.65);
  if(this.motionEnabled&&this.kick>.003){const k=this.kick,s=data.time*75;this.camera.position.y+=Math.sin(s)*k*.045;this.camera.position.x+=Math.sin(s*1.37)*k*.022;this.camera.rotateZ(Math.sin(s*.7)*k*.007);this.camera.updateMatrixWorld();}
 };
 const update=P.updateFX;
 P.updateFX=function(data){
  update.call(this,data);const T=this.THREE,mat=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),sc=new T.Vector3(),up=new T.Vector3(0,1,0),dir=new T.Vector3(),color=new T.Color();let shells=0,muzzles=0,sparks=0,flames=0;
  const put=(mesh,index,point,direction,sx,sy,sz)=>{q.setFromUnitVectors(up,direction);sc.set(sx,sy,sz);mat.compose(point,q,sc);mesh.setMatrixAt(index,mat);};
  for(const b of data.bullets){if(b.kind==='fire'||shells>=80)continue;p.copy(this.worldPoint(b.x,b.y,.65));dir.set(b.vx,0,b.vy).normalize();put(this.shellPool,shells,p,dir,1,b.enemy?1.25:1,1);color.set(b.enemy?0xff9c49:b.drone?0x75dce7:0xe1f4ec).multiplyScalar(b.enemy?3.2:2.4);this.shellPool.setColorAt(shells++,color);}
  for(const t of [data.player,...data.enemies,...(data.drone?[data.drone]:[])])if(!t.dead&&t.flash>0&&muzzles<16){const a=t.turret,f=Math.min(1,t.flash/.07);p.copy(this.worldPoint(t.x+Math.cos(a)*26,t.y+Math.sin(a)*26,.61));dir.set(Math.cos(a),0,Math.sin(a));p.addScaledVector(dir,.08);put(this.muzzlePool,muzzles++,p,dir,f,f,f);}
  const random=n=>{const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a);};
  const flame=(x,y,h,w,height,seed,heat,kind=1)=>{if(flames>=480)return;p.copy(this.worldPoint(x,y,h));q.identity();sc.set(w,height,1);mat.compose(p,q,sc);this.flamePool.setMatrixAt(flames,mat);this.flameData.set([seed,heat,kind,0],flames*4);flames++;};
  for(const e of data.effects){
   if(e.kind==='impact'||e.kind==='blast'){
    const age=Math.max(0,e.max-e.life),big=e.kind==='blast',count=big?22:e.material==='stone'?12:18;
    for(let j=0;j<count&&sparks<850;j++){const seed=e.x*.13+e.y*.71+j*3.4,r=random(seed),a=big?r*6.283:e.a+(r-.5)*2.6,speed=(big?90:60)+random(seed+2)*120,t=age,life=.18+random(seed+5)*.26;if(t>life)continue;const vx=Math.cos(a)*speed,vy=Math.sin(a)*speed,h=Math.max(.035,.62+(1.2+random(seed+3)*2.2)*t-5*t*t);p.copy(this.worldPoint(e.x+vx*t,e.y+vy*t,h));dir.set(vx/32,1.2+random(seed+3)*2.2-10*t,vy/32).normalize();const energy=1-t/life;put(this.sparkPool,sparks,p,dir,energy,.06+energy*.25,energy);color.set(e.material==='stone'?0xe9b779:0xffd695).multiplyScalar(1+energy*3);this.sparkPool.setColorAt(sparks++,color);}
    if(big){const k=e.life/e.max;for(let j=0;j<6;j++)flame(e.x+Math.cos(j*2.4)*e.r*.24,e.y+Math.sin(j*2.4)*e.r*.24,.35+age*.9,e.r/32*(.65+age),e.r/32*(.7+age*1.6),j+e.x*.1,k*1.2,e.plasma?0:1);}
   }
  }
  for(let i=0;i<data.fires.length;i++){const f=data.fires[i],heat=Math.min(1,f.life/.7);for(let j=0;j<12;j++){const seed=i*13.7+j*3.1+f.x*.027,a=random(seed)*6.283,r=Math.sqrt(random(seed+1))*f.r*.8,phase=(data.time*(.6+random(seed+7)*.4)+random(seed+4))%1;flame(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,.1+phase*.48,.38+random(seed+8)*.36,.65+random(seed+9)*.8,seed,heat*Math.sin(phase*3.14159),j%3===0?0:1);}
   for(let j=0;j<3;j++){const phase=(data.time*.32+j/3+i*.27)%1;flame(f.x+Math.sin(j*3.2)*14+phase*8,f.y+Math.cos(j*3.2)*14,.55+phase*1.6,1+phase*1.4,1.4+phase*1.5,i*3+j,Math.sin(phase*Math.PI)*heat*.45,2);}
  }
  this.shellPool.count=shells;this.muzzlePool.count=muzzles;this.sparkPool.count=sparks;this.flamePool.count=flames;
  for(const mesh of [this.shellPool,this.muzzlePool,this.sparkPool,this.flamePool]){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
  this.flamePool.geometry.attributes.flameData.needsUpdate=true;this.flameMat.uniforms.time.value=data.time;
  for(const m of this.fireMeshes){m.material.color.set(0x9d4c1b);m.material.opacity*=.65;}
  this.combatCounts={shells,muzzles,sparks,flames};
 };
 const stats=P.stats;P.stats=function(){return{...stats.call(this),combat:this.combatCounts,motion:this.motionEnabled}};
})();
