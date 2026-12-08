/* Neon Pitch update: per-frame match simulation and ball physics. */
/* ---------- update ---------- */
function update(dt){
  for(const c of confetti){c.life-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=c.g*dt;c.rot+=dt*4;}
  confetti=confetti.filter(c=>c.life>0&&c.y<H+30);
  for(const f of floaters){f.life-=dt;f.y-=34*dt;}
  floaters=floaters.filter(f=>f.life>0);
  if(state.bannerT>0)state.bannerT-=dt;
  if(state.grace>0)state.grace-=dt;
  if(state.msgT>0)state.msgT-=dt;
  shake=Math.max(0,shake-dt*22);
  if(state.phase==='goal'){if(state.bannerT<=0)restartAfterGoal();stepBall(dt,true);return;}
  if(state.phase!=='play'||state.paused)return;
  state.t+=dt;
  if(state.t>=MATCH_SECONDS){state.phase='fulltime';whistle(3);banner('FULL TIME','',999);return;}
  if(ball.owner)state.poss[ball.owner.team]+=dt;

  // --- controlled player ---
  if(!active||active.team!==0)active=nearest(0,ball,true);
  const sprint=(keys['shift'])?1.32:1;
  let mx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0);
  let my=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
  if(active.stun>0){mx=my=0;}
  // eased acceleration: snappy start, no instant direction snap, soft stop
  const ease=1-Math.pow(0.0001,dt);
  if(mx||my){const n=norm(mx,my);
    active.vx=lerp(active.vx,n.x*active.speed*sprint,ease);
    active.vy=lerp(active.vy,n.y*active.speed*sprint,ease);
    active.face=mx<0?-1:mx>0?1:active.face;}
  else{const damp=Math.pow(0.000001,dt);active.vx*=damp;active.vy*=damp;
    if(Math.hypot(active.vx,active.vy)<4)active.vx=active.vy=0;}
  if(charging&&ball.owner===active)charge=clamp(charge+dt*1.5,0,1);

  for(const p of players){
    p.tackleCd-=dt;p.kickCd-=dt;p.stun-=dt;if(p.lunge)p.lunge-=dt;
    if(p===active)continue;
    if(p.stun>0){p.vx*=0.85;p.vy*=0.85;continue;}
    if(p.team===1)aiPlayer(p,dt);else teammateAI(p,dt);
  }
  // integrate + separation
  for(const p of players){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.anim+=dt*(Math.hypot(p.vx,p.vy)/26+1.2);
    p.x=clamp(p.x,P.x-6,P.x+P.w+6);p.y=clamp(p.y,P.y+8,P.y+P.h-8);
  }
  for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){
    const a=players[i],b=players[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d>0&&d<30){const push=(30-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;}
  }
  stepBall(dt,false);
}
function stepBall(dt,inNet){
  if(ball.owner){
    const p=ball.owner,sp=Math.hypot(p.vx,p.vy);
    const ahead=15+sp*0.028;
    const dirx=sp>12?p.vx/sp:TEAMS[p.team].dir,diry=sp>12?p.vy/sp:0;
    ball.x=lerp(ball.x,p.x+dirx*ahead,0.55);ball.y=lerp(ball.y,p.y+10+diry*ahead,0.55);
    ball.spin+=sp*dt*0.05;
    // a fast dribble leaves a faint trail; walking pace clears it
    if(sp>190){ball.trail.push({x:ball.x,y:ball.y});if(ball.trail.length>10)ball.trail.shift();}
    else if(ball.trail.length)ball.trail.shift();
    return;
  }
  ball.trail.push({x:ball.x,y:ball.y});if(ball.trail.length>14)ball.trail.shift();
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
  const fr=Math.pow(0.32,dt);ball.vx*=fr;ball.vy*=fr; // rolling friction
  ball.spin+=Math.hypot(ball.vx,ball.vy)*dt*0.045;
  // posts
  const cy=P.y+P.h/2;
  for(const gx of [P.x,P.x+P.w])for(const gy of [cy-GOAL_H/2,cy+GOAL_H/2]){
    const dx=ball.x-gx,dy=ball.y-gy,d=Math.hypot(dx,dy);
    if(d<ball.r+4&&d>0){ball.x=gx+dx/d*(ball.r+4);ball.y=gy+dy/d*(ball.r+4);
      const dot=ball.vx*dx/d+ball.vy*dy/d;
      if(dot<0){ball.vx-=2*dot*dx/d;ball.vy-=2*dot*dy/d;ball.vx*=0.72;ball.vy*=0.72;
        floatText(gx,gy-18,'OFF THE POST!','#ffd166');beep(880,0.14,'square',0.05);}}
  }
  if(inNet){ball.vx*=0.9;ball.vy*=0.9;return;}
  // goalkeeper save / catch
  for(const p of players){
    if(p.kickCd>0.18)continue;
    const d=dist(p,ball),speed=Math.hypot(ball.vx,ball.vy);
    if(p.role==='GK'&&d<34&&speed>240){
      if(speed<620&&rnd()<0.72){giveBall(p);floatText(p.x,p.y-36,'CAUGHT!','#a8dadc');beep(520,0.1,'triangle',0.07);}
      else{const away=norm(ball.x-p.x,ball.y-p.y-30);
        ball.vx=away.x*speed*0.45+TEAMS[p.team].dir*190;ball.vy=away.y*speed*0.45;
        ball.lastTouch=p.team;floatText(p.x,p.y-36,'SAVED!','#ffd166');burst(ball.x,ball.y,10,'#ffd166');
        beep(740,0.12,'triangle',0.08);}
      return;
    }
    if(d<24&&speed<560){ // trap / intercept (faster balls deflect)
      if(speed>430&&rnd()<0.55){ball.vx*=-0.35;ball.vy+=(rnd()-0.5)*260;ball.lastTouch=p.team;return;}
      giveBall(p);
      if(p.team===0)active=p;
      return;
    }
  }
  if(Math.hypot(ball.vx,ball.vy)<14){ball.vx=ball.vy=0;
    const p=nearest(ball.lastTouch===0?1:0,ball,true); // dead ball: nearest opponent collects soon via AI chase
  }
  outOfBounds();
}

