/* Physical-scale, deterministic concrete / armour surfaces and site-specific wear. */
(()=>{
 const P=BastionRenderer.prototype;
 const init=P.createDetailResources;
 P.createDetailResources=function(){
  init.call(this);const T=this.THREE,N=1024;
  const hash=(x,y)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295;};
  const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;};
  const generate=wall=>{
   const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),data=g.createImageData(N,N),hgt=new Uint8Array(N*N*4),rough=hgt.slice();
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=(y*N+x)*4,grain=hash(x,y),n=noise(x/76,y/76),mid=noise(x/18,y/18),fine=noise(x/4,y/4);
    const panel=wall?256:512,edge=Math.min(x%panel,y%panel,panel-1-x%panel,panel-1-y%panel),joint=edge<2?1:edge<4?.45:0;
    const pores=grain>.984?Math.min(1,(grain-.984)*55):0,aggregate=Math.max(0,fine-.6)*30,wear=wall?noise(x/150,y/32):noise(x/160,y/110);
    const shade=(n-.5)*25+(mid-.5)*15+(grain-.5)*12-31*joint-pores*22+aggregate;
    const base=wall?[105,113,112]:[69,77,79];
    for(let k=0;k<3;k++)data.data[i+k]=Math.max(0,Math.min(255,base[k]+shade+(wear-.5)*14));data.data[i+3]=255;
    const height=130+(mid-.5)*15+(fine-.5)*10+(grain-.5)*9-joint*72-pores*34;
    for(let k=0;k<3;k++){hgt[i+k]=Math.max(0,Math.min(255,height));rough[i+k]=Math.min(255,wall?207+grain*35:182+mid*55);}hgt[i+3]=rough[i+3]=255;
   }
   g.putImageData(data,0,0);
   // Fine aggregate, casting flaws, repair seams and sparse exposed mineral grains.
   for(let i=0;i<5000;i++){const x=hash(i,7)*N,y=hash(i,9)*N,r=.3+hash(i,11)*1.1;g.fillStyle=i%3?'#13232635':'#d9d4bd32';g.fillRect(x,y,r,r);}
   let seed=wall?419:712;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   for(let k=0;k<(wall?7:12);k++){
    let x=random()*N,y=random()*N;g.strokeStyle='#17232688';g.lineWidth=.7+random()*1.1;g.beginPath();g.moveTo(x,y);
    for(let j=0;j<9;j++){x+=random()*34-17;y+=random()*28+4;g.lineTo(x,y);}g.stroke();
    g.strokeStyle='#b6b7a42a';g.lineWidth=.7;g.stroke();
   }
   if(wall){for(let k=0;k<26;k++){const x=random()*N,y=random()*N,w=2+random()*7,len=20+random()*110;const gr=g.createLinearGradient(0,y,0,y+len);gr.addColorStop(0,'#79533369');gr.addColorStop(1,'#44392800');g.fillStyle=gr;g.fillRect(x,y,w,len);}}
   const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=Math.min(8,this.renderer.capabilities.getMaxAnisotropy());
   const linear=d=>{const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;};
   return{albedo:texture,height:linear(hgt),rough:linear(rough)};
  };
  this.siteSurfaces={ground:generate(false),concrete:generate(true)};
  const macro=document.createElement('canvas');macro.width=2048;macro.height=1434;const g=macro.getContext('2d');g.scale(macro.width/960,macro.height/672);
  let seed=79213;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const smudge=(x,y,r,rx,angle,color,alpha)=>{g.save();g.translate(x,y);g.rotate(angle);g.scale(1,rx);const gr=g.createRadialGradient(0,0,1,0,0,r);gr.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));gr.addColorStop(.45,color+Math.round(alpha*155).toString(16).padStart(2,'0'));gr.addColorStop(1,color+'00');g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);g.restore();};
  for(let i=0;i<140;i++)smudge(random()*960,random()*672,12+random()*45,.4+random()*.6,random()*6.28,i%3?'#171e20':'#a18e66',.12+random()*.2);
  // Dock oil, travel polishing and grime collecting along the perimeter.
  for(const x of [80,464,880]){g.strokeStyle='#111b2252';g.lineWidth=7;for(const side of [-1,1]){g.beginPath();g.moveTo(x+side*10,80);g.bezierCurveTo(x-15+side*10,240,x+18+side*10,400,x+side*10,570);g.stroke();}}
  for(let i=0;i<8;i++)smudge(430+random()*120,530+random()*74,18+random()*22,.5,random()*2,'#111513',.45);
  g.strokeStyle='#101a2260';g.lineWidth=1;for(let k=0;k<38;k++){let x=random()*960,y=random()*672;g.beginPath();g.moveTo(x,y);for(let j=0;j<8;j++){x+=random()*18-9;y+=random()*13-6;g.lineTo(x,y);}g.stroke();}
  // A fractured service slab in the central lane, with smaller branching cracks.
  g.strokeStyle='#0b171cb8';g.lineWidth=1.3;g.beginPath();g.moveTo(429,575);g.lineTo(439,548);g.lineTo(432,528);g.lineTo(448,507);g.lineTo(441,490);g.lineTo(461,470);g.lineTo(453,445);g.stroke();g.lineWidth=.65;for(const [x,y,dx,dy]of [[439,548,-17,-9],[448,507,21,-7],[441,490,-23,-16],[461,470,14,-18]]){g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*.6,y+dy*.35);g.lineTo(x+dx,y+dy);g.stroke();}
  this.siteMacro=new T.CanvasTexture(macro);this.siteMacro.colorSpace=T.SRGBColorSpace;
  this.siteWetUniform={value:null};
  this.m.floor=this.siteMaterial(this.siteSurfaces.ground,.25,true);this.m.brick=this.siteMaterial(this.siteSurfaces.concrete,.65,false);
  this.m.border=this.siteMaterial(this.siteSurfaces.concrete,.5,false);this.m.border.color.set(0x61747b);
  this.qualityDetail.siteSurfaces={resolution:N,physicalScale:true,roughness:true,normal:true,macroWear:true};
 };
 P.siteMaterial=function(textures,scale,ground){
  const T=this.THREE,n=textures.height.image.width,src=textures.height.image.data,data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,dx=(src[(y*n+(x+1)%n)*4]-src[(y*n+(x+n-1)%n)*4])/255,dy=(src[(((y+1)%n)*n+x)*4]-src[(((y+n-1)%n)*n+x)*4])/255,len=Math.hypot(dx*1.8,dy*1.8,1);data[i]=Math.round((.5-dx*.9/len)*255);data[i+1]=Math.round((.5+dy*.9/len)*255);data[i+2]=Math.round((.5+.5/len)*255);data[i+3]=255;}
  const normal=new T.DataTexture(data,n,n);normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.generateMipmaps=true;normal.minFilter=T.LinearMipmapLinearFilter;normal.needsUpdate=true;
  const color=textures.albedo.clone(),rough=textures.rough.clone();color.needsUpdate=rough.needsUpdate=true;
  for(const tex of [color,normal,rough])tex.repeat.set(ground?7.5:scale,ground?5.25:scale);
  const mat=new T.MeshStandardMaterial({map:color,normalMap:normal,normalScale:new T.Vector2(.65,.65),roughnessMap:rough,roughness:ground?.9:.97,metalness:ground?.04:0});mat.name=ground?'service-concrete':'cast-armour-foundation';
  return mat;
 };
 const decals=P.makeGroundDecals;
 P.makeGroundDecals=function(){decals.call(this);const T=this.THREE;this.siteDirt=new T.Mesh(new T.PlaneGeometry(30,21),new T.MeshStandardMaterial({map:this.siteMacro,transparent:true,depthWrite:false,roughness:.84,polygonOffset:true,polygonOffsetFactor:-2}));this.siteDirt.rotation.x=-Math.PI/2;this.siteDirt.position.y=.011;this.siteDirt.receiveShadow=true;this.floorGroup.add(this.siteDirt);
  this.roughWorldCanvas=document.createElement('canvas');this.roughWorldCanvas.width=480;this.roughWorldCanvas.height=336;this.roughWorldTex=new T.CanvasTexture(this.roughWorldCanvas);this.m.floor.roughnessMap=this.roughWorldTex;
 };
 const reflection=P.buildReflection;
 P.buildReflection=function(){reflection.call(this);this.siteWetUniform.value=this.maskTex;
  const T=this.THREE;this.waterAbsorption=new T.Mesh(new T.PlaneGeometry(30,21),new T.MeshBasicMaterial({color:0x071418,alphaMap:this.maskTex,transparent:true,opacity:.57,depthWrite:false}));this.waterAbsorption.rotation.x=-Math.PI/2;this.waterAbsorption.position.y=.014;this.floorGroup.add(this.waterAbsorption);
  const m=this.refPlane.material;m.uniforms.eye={value:this.camera.position};m.vertexShader=m.vertexShader.replace('varying vec2 vUv;','varying vec3 siteWaterWorld;varying vec2 vUv;').replace('vRef=matrix*p;','siteWaterWorld=p.xyz;vRef=matrix*p;');
  m.fragmentShader=m.fragmentShader.replace('uniform sampler2D tReflection,tMask;','varying vec3 siteWaterWorld;uniform vec3 eye;uniform sampler2D tReflection,tMask;').replace('gl_FragColor=vec4(col*.78,m*.62);','float fresnel=.3+.7*pow(1.-abs(normalize(eye-siteWaterWorld).y),3.);gl_FragColor=vec4(col*.9,m*fresnel*.88);');m.needsUpdate=true;
 };
 P.refreshMask=function(grid,level){
  const c=this.maskCanvas,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.save();g.scale(c.width/960,c.height/672);
  // Standing water follows free service lanes, separate from the deeper drainage cells.
  const pools=[[80,425,48],[464,480,62],[880,220,50],[330,112,49],[720,555,44],[170,334,37],[630,333,39]];
  for(const [x,y,r]of pools){g.save();g.translate(x,y);g.scale(1,.55);g.beginPath();for(let i=0;i<=80;i++){const a=i/80*Math.PI*2,rad=r*(1+.12*Math.sin(a*5+level)+.08*Math.cos(a*9+1));const px=Math.cos(a)*rad,py=Math.sin(a)*rad;i?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();g.clip();const gr=g.createRadialGradient(0,0,r*.55,0,0,r*1.18);gr.addColorStop(0,'#f0f0f0');gr.addColorStop(.5,'#c8c8c8');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);g.restore();}
  for(let y=0;y<21;y++)for(let x=0;x<30;x++)if(grid[y][x]){g.fillStyle=grid[y][x].type==='water'?'#f0f0f0':'#000';g.fillRect(x*32,y*32,32,32);}
  g.restore();this.maskTex.needsUpdate=true;
  if(this.roughWorldCanvas){const r=this.roughWorldCanvas.getContext('2d'),image=r.createImageData(480,336),mask=g.getImageData(0,0,480,336).data;r.drawImage(this.siteMacro.image,0,0,480,336);const dirt=r.getImageData(0,0,480,336).data;for(let i=0;i<mask.length;i+=4){const oil=dirt[i+3]/255*(dirt[i]<80?.35:0),v=Math.round(218-mask[i]*.7-oil*100);image.data[i]=image.data[i+1]=image.data[i+2]=Math.max(28,v);image.data[i+3]=255;}r.putImageData(image,0,0);this.roughWorldTex.needsUpdate=true;}

 };
 const decorate=P.decorateMap;
 P.decorateMap=function(grid,level){decorate.call(this,grid,level);if(this.siteProps){this.world.remove(this.siteProps);this.siteProps.traverse(o=>o.geometry?.dispose());}const g=new this.THREE.Group();
  // Flush drains and expansion seams add readable scale without invisible collision props.
  for(const [x,z,len]of [[-12.3,-4,6],[12.3,2,5],[-.5,4.5,3]]){this.box(g,.22,.012,len,this.m.dark,x,.022,z,.003);for(let i=0;i<len*7;i++)this.box(g,.23,.012,.025,this.m.titanium,x,.035,z-len/2+i/7,.002);}
  for(let y=3;y<17;y++)for(let x=1;x<29;x++)if(grid[y][x]?.type==='steel'&&(x+y)%4===0){const xx=x-14.5,z=y-10;this.frontLabel(g,'HV / 07',.36,.1,xx,.45,z+.468);}
  this.siteProps=Saltline.batchStatic(g);this.world.add(this.siteProps);
 };
})();
