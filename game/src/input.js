/* Neon Pitch input: keyboard and mouse controls, buttons, sound toggle. */
/* ---------- input ---------- */
function toGame(e){const r=cv.getBoundingClientRect();
  return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
cv.addEventListener('mousemove',e=>{const p=toGame(e);mouse.x=p.x;mouse.y=p.y;});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('mousedown',e=>{const p=toGame(e);mouse.x=p.x;mouse.y=p.y;
  if(state.phase==='title'){startMatch();return;}
  if(state.phase==='fulltime'){startMatch();return;}
  if(state.phase!=='play')return;
  if(e.button===0){if(ball.owner===active){charging=true;charge=0.12;}else tackle(active);}
  if(e.button===2&&ball.owner===active)passBall(active,mouse);
});
window.addEventListener('mouseup',e=>{
  if(e.button===0&&charging){charging=false;
    if(state.phase==='play'&&ball.owner===active)shoot(active,mouse,Math.max(0.18,charge));
    charge=0;}
});
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();keys[k]=true;
  if([' ','arrowup','arrowdown','arrowleft','arrowright','tab'].includes(k))e.preventDefault();
  if(k==='enter'){if(state.phase==='title'||state.phase==='fulltime')startMatch();}
  if(k==='r'&&state.phase!=='title')startMatch();
  if(k==='p'&&state.phase==='play')state.paused=!state.paused;
  if(k==='m')toggleSound();
  if(state.phase!=='play'||state.paused)return;
  if(k==='j'&&ball.owner===active&&!charging){charging=true;charge=0.12;}
  if(k==='k'&&ball.owner===active)passBall(active,mouse);
  if(k===' '&&ball.owner!==active)tackle(active);
  if((k==='q'||k==='tab')&&performance.now()-lastSwitch>160){
    lastSwitch=performance.now();
    const cands=players.filter(p=>p.team===0&&p.role!=='GK'&&p!==active)
      .sort((a,b)=>dist(a,ball)-dist(b,ball));
    if(cands.length)active=cands[0];
  }
});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;
  if(k==='j'&&charging){charging=false;
    if(state.phase==='play'&&ball.owner===active)shoot(active,mouse,Math.max(0.18,charge));
    charge=0;}
});
function toggleSound(){soundOn=!soundOn;
  document.getElementById('btn-sound').textContent=soundOn?'🔊 Sound':'🔇 Muted';}
document.getElementById('btn-start').onclick=()=>startMatch();
document.getElementById('btn-restart').onclick=()=>startMatch();
document.getElementById('btn-sound').onclick=toggleSound;

