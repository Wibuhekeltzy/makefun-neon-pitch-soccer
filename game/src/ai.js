/* Neon Pitch AI: opponent brains, goalkeeper, team-mate support runs. */
/* ---------- AI ---------- */
function moveToward(p,tx,ty,dt,speedMul){
  const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
  const sp=p.speed*(speedMul||1);
  if(d>4){const s=Math.min(sp,d/Math.max(dt,0.001));p.vx=dx/d*s;p.vy=dy/d*s;p.face=dx>=0?1:-1;}
  else{p.vx*=0.7;p.vy*=0.7;}
}
function aiPlayer(p,dt){
  const t=TEAMS[p.team],myGoalX=t.dir>0?P.x:P.x+P.w,atkGoalX=t.dir>0?P.x+P.w:P.x;
  const cy=P.y+P.h/2,owner=ball.owner;
  if(p.role==='GK'){
    const gx=myGoalX+t.dir*26;
    let ty=cy+clamp((ball.y-cy)*0.62,-GOAL_H/2+14,GOAL_H/2-14);
    let tx=gx;
    const ballComing=!owner&&Math.sign(ball.vx)===-t.dir&&Math.abs(ball.x-myGoalX)<330;
    if(ballComing){ // rush / dive line: meet the ball's path
      const tt=clamp((gx-ball.x)/(ball.vx||1),0,1.2);
      ty=clamp(ball.y+ball.vy*tt,P.y+30,P.y+P.h-30);tx=gx+t.dir*22;
    }
    if(owner===p){ // distribute
      p.holdT=(p.holdT||0)+dt;
      if(p.holdT>0.7){p.holdT=0;const mate=players.filter(q=>q.team===p.team&&q.role==='MF')[Math.floor(rnd()*2)];
        passBall(p,{x:mate.x+t.dir*120,y:mate.y});}
      moveToward(p,gx,cy,dt,0.5);return;
    }
    moveToward(p,tx,ty,dt,ballComing?1.35:0.95);return;
  }
  if(owner===p){ // AI carrier: dribble, pass under pressure, shoot in range
    const goal={x:atkGoalX,y:cy+(rnd()-0.5)*40};
    const dGoal=Math.abs(atkGoalX-p.x);
    const presser=nearest(1-p.team,p,true);
    if(dGoal<300&&p.kickCd<=0&&rnd()<dt*2.2){shoot(p,goal,clamp(1-dGoal/420,0.35,0.95));return;}
    if(presser&&dist(presser,p)<86&&p.kickCd<=0&&rnd()<dt*3.2){
      passBall(p,{x:p.x+t.dir*260,y:p.y+(rnd()<0.5?-170:170)});return;}
    const weave=Math.sin(state.t*2.4+p.anim)*46;
    moveToward(p,atkGoalX,cy+weave+(p.y-cy)*0.25,dt,0.96);return;
  }
  const myTeamHas=owner&&owner.team===p.team;
  const oppHas=owner&&owner.team!==p.team;
  // Shift formation toward the ball (team shape)
  const shiftX=clamp((ball.x-(P.x+P.w/2))*0.34,-190,190);
  let tx=p.home.x+shiftX,ty=p.home.y+(ball.y-cy)*0.16;
  if(myTeamHas){tx+=t.dir*(p.role==='FW'?130:p.role==='MF'?80:26);ty+=(p.home.y<cy?-1:1)*22;}
  if(oppHas){
    const chasers=players.filter(q=>q.team===p.team&&q.role!=='GK')
      .sort((a,b)=>dist(a,ball)-dist(b,ball)).slice(0,2);
    if(chasers.includes(p)){moveToward(p,ball.x,ball.y,dt,1.02);
      if(dist(p,ball)<40&&p.tackleCd<=0&&!(state.grace>0)&&rnd()<dt*1.7)tackle(p);return;}
    tx-=t.dir*40;
  }
  if(!owner){ // loose ball: closest two chase
    const chasers=players.filter(q=>q.team===p.team&&q.role!=='GK')
      .sort((a,b)=>dist(a,ball)-dist(b,ball)).slice(0,2);
    if(chasers.includes(p)){moveToward(p,ball.x+ball.vx*0.22,ball.y+ball.vy*0.22,dt,1.03);return;}
  }
  moveToward(p,clamp(tx,P.x+16,P.x+P.w-16),clamp(ty,P.y+16,P.y+P.h-16),dt,0.82);
}
function teammateAI(p,dt){ // player's team-mates (not the controlled one)
  if(ball.owner===p){ // auto-pass back / forward quickly so play flows to the user
    p.holdT=(p.holdT||0)+dt;
    const dGoal=Math.abs(P.x+P.w-p.x);
    if(dGoal<250&&p.kickCd<=0){shoot(p,{x:P.x+P.w,y:P.y+P.h/2+(rnd()-0.5)*70},0.72);return;}
    if(p.holdT>0.55){p.holdT=0;passBall(p,{x:p.x+240,y:p.y+(rnd()<0.5?-150:150)});return;}
    moveToward(p,P.x+P.w,P.y+P.h/2,dt,0.9);return;
  }
  aiPlayer(p,dt);
}

