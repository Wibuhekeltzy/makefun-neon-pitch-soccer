/* Neon Pitch audio: tiny WebAudio synth for whistle, kicks and cheers. */
/* ---------- audio (tiny synth, no assets) ---------- */
function beep(f,dur,type,vol,slide){if(!soundOn)return;
  try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();
    const o=audio.createOscillator(),g=audio.createGain();
    o.type=type||'sine';o.frequency.value=f;
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,audio.currentTime+dur);
    g.gain.setValueAtTime(vol||0.08,audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+dur);
    o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+dur);}catch(e){}}
function whistle(n){for(let i=0;i<(n||1);i++)setTimeout(()=>beep(2350,0.16,'square',0.035),i*220);}
function cheer(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,0.35,'triangle',0.09),i*110));}

