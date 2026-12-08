/* Neon Pitch actions: shoot, pass, tackle, goals, out-of-bounds restarts. */
/* ---------- actions ---------- */
function shoot(p,aim,power){
  const dir=norm(aim.x-ball.x,aim.y-ball.y);
  const sp=430+power*560;
  ball.owner=null;ball.vx=dir.x*sp;ball.vy=dir.y*sp;ball.lastTouch=p.team;
  p.kickCd=0.35;state.shots[p.team]++;shake=Math.max(shake,power*4);
  beep(120+power*80,0.12,'triangle',0.12,60);
  burst(ball.x,ball.y,8,'#ffffff');
}
function passBall(p,aim){
  // best teammate in the aim cone, else nearest forward teammate
  const dir=norm(aim.x-p.x,aim.y-p.y);let best=null,bs=-1e9;
  for(const q of players){if(q.team!==p.team||q===p||q.role==='GK')continue;
    const to=norm(q.x-p.x,q.y-p.y),dot=to.x*dir.x+to.y*dir.y,d=dist(p,q);
    const s=dot*2-d/900;if(s>bs){bs=s;best=q;}}
  if(!best)return;
  const lead=0.28,tx=best.x+best.vx*lead,ty=best.y+best.vy*lead;
  const d=Math.hypot(tx-ball.x,ty-ball.y),sp=clamp(d*2.6,300,640);
  const dir2=norm(tx-ball.x,ty-ball.y);
  ball.owner=null;ball.vx=dir2.x*sp;ball.vy=dir2.y*sp;ball.lastTouch=p.team;p.kickCd=0.3;
  if(p.team===0)setTimeout(()=>{if(state.phase==='play')active=best;},180);
  beep(300,0.07,'triangle',0.06,180);
}
function tackle(p){
  if(p.tackleCd>0||p.stun>0)return;
  p.tackleCd=0.9;
  const dir=norm(ball.x-p.x,ball.y-p.y);
  p.vx+=dir.x*360;p.vy+=dir.y*360;p.lunge=0.22;
  beep(200,0.06,'sawtooth',0.03,90);
  if(ball.owner&&ball.owner.team!==p.team&&dist(p,ball)<44){
    const carrier=ball.owner;
    if(rnd()<0.78){giveBall(p);carrier.stun=0.55;floatText(p.x,p.y-34,'WON IT!','#7CFC9A');beep(660,0.1,'triangle',0.07);}
    else{p.stun=0.7;floatText(p.x,p.y-34,'MISSED','#ffb3ba');}
  }
}
function burst(x,y,n,color){for(let i=0;i<n;i++){const a=rnd()*6.28,s=40+rnd()*130;
  confetti.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,g:300,life:0.5+rnd()*0.4,c:color,r:2+rnd()*2,rot:rnd()*6});}}
function goalConfetti(team){const c=team===0?['#19b6ff','#e8fbff','#ffd166']:['#ff4757','#ffe9ec','#ffd166'];
  for(let i=0;i<220;i++)confetti.push({x:rnd()*W,y:-20-rnd()*160,vx:-40+rnd()*80,vy:60+rnd()*140,g:60,
    life:2.4+rnd()*1.4,c:c[i%3],r:3+rnd()*4,rot:rnd()*6});}
function floatText(x,y,text,c){floaters.push({x,y,text,c:c||'#fff',life:1.1});}

function onGoal(team){
  state.score[team]++;state.phase='goal';state.goalTeam=team;state.bannerT=3.2;
  banner('GOAL!  '+TEAMS[team].name,TEAMS[0].short+' '+state.score[0]+' — '+state.score[1]+' '+TEAMS[1].short,3.2);
  goalConfetti(team);cheer();whistle(1);shake=7;
  ball.owner=null;
}
function restartAfterGoal(){
  const kick=1-state.goalTeam;state.kickTeam=kick;resetPlayers(kick);state.phase='play';
  banner('KICK OFF',TEAMS[kick].name+' to restart',1.4);
}
function outOfBounds(){
  // Returns true if play was reset.
  const top=P.y,bot=P.y+P.h,left=P.x,right=P.x+P.w;
  const inMouth=Math.abs(ball.y-(P.y+P.h/2))<GOAL_H/2;
  if(ball.x<left-GOAL_D+6&&inMouth){onGoal(1);return true;}
  if(ball.x>right+GOAL_D-6&&inMouth){onGoal(0);return true;}
  if(ball.y<top-6||ball.y>bot+6){ // throw-in
    const team=1-ball.lastTouch, y=ball.y<top?top+14:bot-14;
    const taker=nearest(team,{x:ball.x,y},true);
    ball.x=clamp(ball.x,left+30,right-30);ball.y=y;taker.x=ball.x;taker.y=y+(ball.y<top?16:-16);
    giveBall(taker);state.msg='Throw-in — '+TEAMS[team].name;state.msgT=1.6;whistle(1);return true;}
  if(ball.x<left-8||ball.x>right+8){ // corner or goal kick
    const attackingRight=ball.x>right;
    const atkTeam=attackingRight?0:1;
    if(ball.lastTouch===atkTeam){ // goal kick to defending GK
      const gk=players.find(p=>p.team!==atkTeam&&p.role==='GK');
      ball.x=gk.x+TEAMS[gk.team].dir*30;ball.y=gk.y;giveBall(gk);
      state.msg='Goal kick — '+TEAMS[gk.team].name;
    }else{ // corner
      const cx=attackingRight?right-16:left+16, cy=ball.y<P.y+P.h/2?top+16:bot-16;
      const taker=nearest(atkTeam,{x:cx,y:cy},true);
      ball.x=cx;ball.y=cy;taker.x=cx-TEAMS[atkTeam].dir*18;taker.y=cy;giveBall(taker);
      state.msg='Corner — '+TEAMS[atkTeam].name;
    }
    state.msgT=1.6;whistle(1);return true;}
  return false;
}

