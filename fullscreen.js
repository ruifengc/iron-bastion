/* Fullscreen contains the whole document so loadout and protocol dialogs remain usable. */
(()=>{
 const root=document.documentElement,buttons=[...document.querySelectorAll('[data-fullscreen]')];let pending=false;
 const nativeActive=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
 const active=()=>nativeActive()||root.classList.contains('immersive');
 const update=()=>{const on=active();root.classList.toggle('game-fullscreen',on);for(const button of buttons){button.textContent=button.id==='fullscreen'?(on?'⛶ 退出':'⛶ 全屏'):(on?'退出全屏':'全屏游玩');button.title=on?'退出全屏 · F / Esc':'全屏游玩 · F';button.setAttribute('aria-label',on?'退出全屏':'全屏游玩');button.setAttribute('aria-pressed',String(on));}window.dispatchEvent(new Event('bastionfullscreenchange'));window.dispatchEvent(new Event('resize'));};
 async function toggle(){if(pending)return;pending=true;try{
  if(nativeActive()){const exit=document.exitFullscreen||document.webkitExitFullscreen;await exit.call(document);}
  else if(root.classList.contains('immersive')){root.classList.remove('immersive');update();}
  else{const request=root.requestFullscreen||root.webkitRequestFullscreen;if(request){try{await request.call(root);update();}catch{root.classList.add('immersive');update();}}else{root.classList.add('immersive');update();}}
 }finally{pending=false;}}
 buttons.forEach(button=>button.addEventListener('click',toggle));document.addEventListener('fullscreenchange',update);document.addEventListener('webkitfullscreenchange',update);
 window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('select,input,textarea,[contenteditable="true"]'))return;if(e.code==='KeyF'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)toggle();}else if(e.code==='Escape'&&root.classList.contains('immersive')){e.preventDefault();e.stopImmediatePropagation();root.classList.remove('immersive');update();}},true);
 if(location.hostname==='lab.ruifengc.com'){document.getElementById('games-back').hidden=false;const brand=document.querySelector('.brand');brand.href='/games/';brand.title='返回 Games';}
 update();
})();
