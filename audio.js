/* Original score: 《铁幕守线》 — 92 BPM military march in D harmonic minor. Four-note call: D–F–E–D. */
class BastionAudio {
 constructor(){this.ac=null;this.musicMuted=false;this.sfxMuted=false;this.mode='menu';this.step=0;this.next=0;this.timer=null;this.voices=0;this.notesScheduled=0;this.level=1;this.themeCalls=0}
 start(){
  if(!this.ac){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   this.ac=new AC();const a=this.ac;this.master=a.createGain();this.master.gain.value=.65;
   this.music=a.createGain();this.music.gain.value=.16;this.sfx=a.createGain();this.sfx.gain.value=.55;
   const comp=a.createDynamicsCompressor();comp.threshold.value=-15;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.18;
   this.music.connect(comp);this.sfx.connect(comp);comp.connect(this.master);this.analyser=a.createAnalyser();this.analyser.fftSize=256;this.master.connect(this.analyser);this.analyser.connect(a.destination);
   this.delay=a.createConvolver();const impulse=a.createBuffer(2,Math.ceil(a.sampleRate*1.6),a.sampleRate);
   for(let ch=0;ch<2;ch++){const samples=impulse.getChannelData(ch);let low=0;for(let i=0;i<samples.length;i++){const t=i/a.sampleRate;low=low*.6+(Math.random()*2-1)*.4;samples[i]=low*Math.exp(-t*5)*.35}}
   this.delay.buffer=impulse;const wet=a.createGain();wet.gain.value=.16;this.delay.connect(wet);wet.connect(this.music);
   this.buffers={};const sr=a.sampleRate;
   for(const name of ['noise','hat','kick','snare','crack','boom','metal','cymbal']){
    const len=name==='boom'?1.5:name==='cymbal'?1.4:name==='hat'?.075:name==='kick'?.6:name==='crack'?.11:.24,b=a.createBuffer(1,Math.ceil(sr*len),sr),d=b.getChannelData(0);let phase=0,prev=0;
    for(let i=0;i<d.length;i++){const t=i/sr,n=Math.random()*2-1;
     if(name==='kick'){phase+=Math.PI*2*(47+66*Math.exp(-t*27))/sr;d[i]=(Math.sin(phase)+Math.sin(phase*1.59)*.18)*Math.exp(-t*9)}
     else if(name==='hat'){d[i]=(n-prev)*Math.exp(-t*67)*.3;prev=n}
     else if(name==='snare'){const rattle=n-prev;prev=n;d[i]=(rattle*.32+Math.sin(t*TAU_AUDIO*178)*.28)*Math.exp(-t*24)}
     else if(name==='crack'){d[i]=(n*.65+Math.sin(t*TAU_AUDIO*(110-55*t))*.45)*Math.exp(-t*47)}
     else if(name==='boom'){prev=prev*.88+n*.12;d[i]=(prev*2.5+Math.sin(t*TAU_AUDIO*39)*.35)*Math.exp(-t*4.5)}
     else if(name==='metal')d[i]=(Math.sin(t*TAU_AUDIO*1190)*.3+Math.sin(t*TAU_AUDIO*1733)*.18+n*.22)*Math.exp(-t*35);
     else if(name==='cymbal'){d[i]=(n-prev)*Math.exp(-t*4)*.13;prev=n}
     else d[i]=n*Math.exp(-t*12);
    }this.buffers[name]=b;
   }
   this.engine=a.createGain();this.engine.gain.value=0;this.engineFilter=a.createBiquadFilter();this.engineFilter.type='lowpass';this.engineFilter.frequency.value=140;this.engineFilter.Q.value=.45;
   for(const frequency of [43,86.3]){const rotor=a.createOscillator();rotor.type=frequency<50?'triangle':'sawtooth';rotor.frequency.value=frequency;rotor.connect(this.engineFilter);rotor.start()}
   this.engineFilter.connect(this.engine);this.engine.connect(this.sfx);
   this.next=a.currentTime+.08;this.timer=setInterval(()=>this.schedule(),35);
  }
  if(this.ac.state==='suspended')this.ac.resume().catch(()=>{});
  this.setMode(this.mode);
 }
 motion(speed,firing){if(!this.engine)return;const v=Math.min(1,speed);this.engine.gain.setTargetAtTime(this.mode==='playing'?.004+v*.014+(firing?.002:0):0,this.ac.currentTime,.15);this.engineFilter.frequency.setTargetAtTime(100+v*220,this.ac.currentTime,.18)}
 setMode(mode){this.mode=mode;if(!this.ac)return;if(this.engine&&mode!=='playing')this.engine.gain.setTargetAtTime(0,this.ac.currentTime,.15);const gain=this.musicMuted||mode==='paused'?0:mode==='playing'?.15:.1;this.music.gain.setTargetAtTime(gain,this.ac.currentTime,.25)}
 toggleMusic(){this.musicMuted=!this.musicMuted;this.setMode(this.mode);return this.musicMuted}
 toggleSFX(){this.sfxMuted=!this.sfxMuted;if(this.ac)this.sfx.gain.setTargetAtTime(this.sfxMuted?0:.55,this.ac.currentTime,.04);return this.sfxMuted}
 sample(name,time,gain,dest=this.music){const src=this.ac.createBufferSource(),g=this.ac.createGain();src.buffer=this.buffers[name];g.gain.value=gain;src.connect(g);g.connect(dest);src.start(time);src.onended=()=>{src.disconnect();g.disconnect()}}
 note(midi,time,dur,gain,type='triangle',cut=1100,echo=false){
  const a=this.ac,o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(midi-69)/12);f.type='lowpass';f.frequency.value=cut;f.Q.value=.6;
  g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(gain,time+(dur>1?.16:.025));g.gain.exponentialRampToValueAtTime(.001,time+dur);o.connect(f);f.connect(g);g.connect(this.music);if(echo)g.connect(this.delay);o.start(time);o.stop(time+dur+.02);this.notesScheduled++;o.onended=()=>{o.disconnect();f.disconnect();g.disconnect()};
 }
 brass(midi,time,duration,gain){
  const a=this.ac,f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.setValueAtTime(460,time);f.frequency.linearRampToValueAtTime(1650,time+.085);f.frequency.exponentialRampToValueAtTime(520,time+duration);f.Q.value=.65;
  g.gain.setValueAtTime(.001,time);g.gain.linearRampToValueAtTime(gain,time+.06);g.gain.setValueAtTime(gain*.8,time+duration*.55);g.gain.exponentialRampToValueAtTime(.001,time+duration);f.connect(g);g.connect(this.music);g.connect(this.delay);
  let left=3;for(const [wave,detune,level]of [['sawtooth',-5,.42],['sawtooth',5,.42],['triangle',0,.4]]){const o=a.createOscillator(),v=a.createGain();o.type=wave;o.detune.value=detune;o.frequency.value=440*2**((midi-69)/12);v.gain.value=level;o.connect(v);v.connect(f);o.start(time);o.stop(time+duration+.03);o.onended=()=>{o.disconnect();v.disconnect();if(--left===0){f.disconnect();g.disconnect()}}}this.notesScheduled++;
 }
 schedule(){
  if(!this.ac||this.ac.state!=='running')return;const now=this.ac.currentTime,unit=60/92/4;
  if(this.next<now-.2)this.next=now+.04;if(this.mode==='paused'){this.next=now+.1;return}
  let budget=0;while(this.next<now+.6&&budget++<8){
   const s=this.step%256,bar=Math.floor(s/16),beat=s%16,chords=[[50,57,62,65],[43,50,55,58],[46,53,58,62],[45,52,57,61]],ch=chords[Math.floor(bar/2)%4],t=this.next,combat=this.mode==='playing';
   if(beat===0){for(const n of ch)this.note(n-12,t,2.5,.035,'sawtooth',340);this.note(ch[0]-12,t,1.1,.16,'triangle',260);if(combat)this.sample('kick',t,.62)}
   // The four-note Iron Bastion call returns in each phrase, answered by a low brass cadence.
   if(bar%4===0||bar%4===2){const at=[0,6,10,12],i=at.indexOf(beat);if(i>=0){const motif=[50,53,52,50],offset=bar%4===2?-5:0;this.brass(motif[i]+offset,t,i===3?.9:.48,combat?.13:.055);this.themeCalls++}}
   else if(beat===0||beat===8)this.brass(ch[1],t,1.05,combat?.085:.03);
   if(combat){
    if(beat===8)this.sample('kick',t,.5);
    if(beat===4||beat===12){this.sample('snare',t,.35);this.sample('snare',t+.024,.13)}
    if([3,7,11,15].includes(beat))this.sample('snare',t,.065);
    if(this.level>=3&&[10,14].includes(beat))this.sample('snare',t,.11);
    if(beat===0&&bar%4===0)this.sample('cymbal',t,.27);
    if(beat===8)this.note(ch[0]-12,t,.8,.13,'triangle',300);
   }else if(beat===0)this.sample('kick',t,.12);
   this.step++;this.next+=unit;
  }
 }
 play(kind,spatial=null){if(!this.ac||this.sfxMuted)return;const a=this.ac,t=a.currentTime;
  const bus=a.createGain(),pan=a.createStereoPanner();bus.gain.value=spatial?Math.max(.14,1/(1+spatial.distance/290)):1;pan.pan.value=spatial?.pan||0;bus.connect(pan);pan.connect(this.sfx);
  if(!this.combatVerb){this.combatVerb=a.createConvolver();this.combatVerb.buffer=this.delay.buffer;const wet=a.createGain();wet.gain.value=.12;this.combatVerb.connect(wet);wet.connect(this.sfx);}if(spatial)bus.connect(this.combatVerb);
  setTimeout(()=>{bus.disconnect();pan.disconnect()},2300);
  let d=.15,f=120,v=.13;if(kind==='explosion'){d=.6;f=61;v=.36}else if(kind==='hit'){d=.09;f=230;v=.075}else if(kind==='pickup'||kind==='relic'){d=.45;f=kind==='relic'?440:620;v=.12}else if(kind==='pulse'){d=.6;f=150;v=.25}else if(kind==='win'){d=1.2;f=440;v=.16}else if(kind==='lose'){d=1;f=110;v=.16}else if(kind==='enemy'){d=.12;f=90;v=.07}else if(kind==='fire'){d=.27;f=80;v=.17}else if(kind==='arc'){d=.2;f=980;v=.07}
  if(kind==='shot'||kind==='enemy'||kind==='fire'){this.sample('crack',t,kind==='enemy'?.29:.39,bus);this.sample('boom',t,kind==='enemy'?.11:.16,bus);this.sample('metal',t+.035,.055,bus)}else if(kind==='explosion'){this.sample('boom',t,.7,bus);this.sample('crack',t,.18,bus)}else if(kind==='impact'||kind==='hit'){this.sample('metal',t,.23,bus);this.sample('crack',t,.1,bus)}else if(kind==='stone'){this.sample('noise',t,.22,bus);this.sample('boom',t,.09,bus)};const o=a.createOscillator(),g=a.createGain();o.type=['pickup','relic','win'].includes(kind)?'sine':'triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(['pickup','relic','win'].includes(kind)?f*2:f*.22,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d);o.onended=()=>{o.disconnect();g.disconnect()};if(!['pickup','relic','win','lose'].includes(kind))this.sample('noise',t,v*.38,bus);
 }
 stats(){if(!this.ac)return{started:false};const b=new Uint8Array(this.analyser.fftSize);this.analyser.getByteTimeDomainData(b);return{started:true,state:this.ac.state,musicMuted:this.musicMuted,sfxMuted:this.sfxMuted,mode:this.mode,notes:this.notesScheduled,score:'铁幕守线',themeCalls:this.themeCalls,bpm:92,rms:Math.sqrt(b.reduce((s,x)=>s+(x-128)**2,0)/b.length)/128}}
}
const TAU_AUDIO=Math.PI*2;
