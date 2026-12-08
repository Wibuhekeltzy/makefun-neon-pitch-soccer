/* Neon Pitch main: deterministic screenshot staging hooks and the game loop boot. */
/* ---------- screenshot hooks (deterministic staged states) ---------- */
function stageShot(name){
  soundOn=false;newMatch();
  if(name==='kickoff'){state.phase='play';state.t=4;
    banner('KICK OFF!','Azure Rovers vs Crimson Comets — first to glory in 90 minutes',2.2);}
  else if(name==='play'){state.phase='play';state.t=38;state.score=[1,1];state.shots=[5,4];state.poss=[19,17];
    // Rovers break into the box: No.9 on the ball, support runners, Comets scrambling
    const set=(team,num,x,y)=>{const p=players.find(q=>q.team===team&&q.num===num);p.x=x;p.y=y;p.vx=120;p.vy=0;return p;};
    const fw=set(0,9,955,392);set(0,10,860,300);set(0,8,815,478);set(0,4,520,250);set(0,5,500,430);set(0,2,560,545);
    set(1,4,1015,330);set(1,5,1035,455);set(1,2,930,540);set(1,8,760,360);set(1,10,700,500);set(1,9,640,300);
    const gk=players.find(p=>p.team===1&&p.role==='GK');gk.x=P.x+P.w-30;gk.y=350;
    giveBall(fw);active=fw;mouse.x=P.x+P.w;mouse.y=330;charging=true;charge=0.62;
    // dribble trail streaming behind the break
    ball.trail=[];for(let i=0;i<12;i++)ball.trail.push({x:ball.x-14-i*15,y:ball.y+Math.sin(i*0.9)*5});
    floatText(880,330,'THROUGH ON GOAL!','#7CFC9A');}
  else if(name==='goal'){state.phase='play';state.t=63;state.score=[1,1];state.shots=[6,4];state.poss=[33,28];
    const fw=players.find(p=>p.team===0&&p.num===9);fw.x=990;fw.y=400;
    const gk=players.find(p=>p.team===1&&p.role==='GK');gk.x=P.x+P.w-24;gk.y=300;
    ball.x=P.x+P.w+16;ball.y=P.y+P.h/2-34;ball.owner=null;ball.vx=ball.vy=0;
    onGoal(0);state.bannerT=3.0;
    for(let i=0;i<30;i++)for(const c of confetti){c.x+=c.vx/30;c.y+=c.vy/30;c.vy+=c.g/30;c.rot+=0.13;}
    floatText(990,472,'No.9 SCORES!','#ffd166');}
  else if(name==='fulltime'){state.phase='play';state.t=MATCH_SECONDS;state.score=[3,2];
    state.shots=[11,8];state.poss=[64,52];
    const fw=players.find(p=>p.team===0&&p.num===9);fw.x=760;fw.y=380;giveBall(fw);active=fw;
    state.phase='fulltime';
    // trophy-lift confetti frozen mid-fall (deterministic via the seeded rnd)
    confetti=[];const cols=['#ffd166','#19b6ff','#ffffff','#ff4757','#7CFC9A'];
    for(let i=0;i<190;i++)confetti.push({x:rnd()*W,y:rnd()*H*0.72,vx:0,vy:0,g:0,
      life:9,c:cols[i%cols.length],r:2.4+rnd()*2.6,rot:rnd()*6.28});}
  else if(name==='title'){state.phase='title';}
  draw(1.25);
}
window.__neonPitch={get state(){return state;},players:()=>players,ball:()=>ball,
  start:startMatch,stage:stageShot,shoot:()=>ball.owner&&shoot(ball.owner,{x:P.x+P.w,y:P.y+P.h/2},0.8)};

makeCrowd();newMatch();
if(SHOT){stageShot(SHOT);}
else{
  let last=performance.now();
  function frame(now){const dt=Math.min(0.033,(now-last)/1000);last=now;
    update(dt);draw(now/1000);requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
}
