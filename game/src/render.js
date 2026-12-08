/* Neon Pitch render: stadium, pitch, players, ball, HUD, title and full-time screens. */
/* ---------- drawing ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function drawStadium(now){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#0a1c33');g.addColorStop(0.14,'#12365e');g.addColorStop(0.86,'#12365e');g.addColorStop(1,'#081728');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // crowd
  for(const c of crowd){const bob=Math.sin(now*3+c.p)*(state.phase==='goal'?3.2:1.1);
    ctx.fillStyle=c.c;ctx.beginPath();ctx.arc(c.x,c.y+bob,2.6,0,6.29);ctx.fill();}
  // floodlight glow
  for(const fx of [70,W-70]){const rg=ctx.createRadialGradient(fx,26,4,fx,26,190);
    rg.addColorStop(0,'rgba(255,246,200,0.85)');rg.addColorStop(1,'rgba(255,246,200,0)');
    ctx.fillStyle=rg;ctx.fillRect(fx-190,0,380,220);
    ctx.fillStyle='#fff8dc';for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(fx-18+i*12,22,4.5,0,6.29);ctx.fill();}}
  // ad boards (original fictional sponsors)
  const boards=['NEON PITCH','STARLIGHT CUP','AZURE AIR','COMET COLA','ORBIT BANK','PIXEL PIZZA','LUMEN MOTORS','TIDAL TEA'];
  ctx.font='800 15px system-ui';ctx.textAlign='center';
  boards.forEach((b,i)=>{const bw=W/boards.length,x=i*bw;
    ctx.fillStyle=i%2?'#0d2c4d':'#123f6e';ctx.fillRect(x+2,P.y-30,bw-4,24);
    ctx.fillStyle=i%2?'#8ecae6':'#ffd166';ctx.fillText(b,x+bw/2,P.y-13);});
  boards.forEach((b,i)=>{const bw=W/boards.length,x=i*bw;
    ctx.fillStyle=i%2?'#123f6e':'#0d2c4d';ctx.fillRect(x+2,P.y+P.h+6,bw-4,24);
    ctx.fillStyle=i%2?'#ffd166':'#8ecae6';ctx.fillText(b,x+bw/2,P.y+P.h+23);});
}
function drawPitch(){
  // surround apron
  ctx.fillStyle='#14532d';rr(P.x-46,P.y-6,P.w+92,P.h+12,10);ctx.fill();
  // mowing stripes
  const stripes=14,sw=P.w/stripes;
  for(let i=0;i<stripes;i++){ctx.fillStyle=i%2?'#1f9d4d':'#27b35a';
    ctx.fillRect(P.x+i*sw,P.y,sw+1,P.h);}
  // subtle radial light
  const rg=ctx.createRadialGradient(W/2,H/2,120,W/2,H/2,760);
  rg.addColorStop(0,'rgba(255,255,220,0.14)');rg.addColorStop(1,'rgba(0,40,10,0.20)');
  ctx.fillStyle=rg;ctx.fillRect(P.x,P.y,P.w,P.h);
  // lines
  ctx.strokeStyle='rgba(255,255,255,0.92)';ctx.lineWidth=3;
  ctx.strokeRect(P.x,P.y,P.w,P.h);
  ctx.beginPath();ctx.moveTo(W/2,P.y);ctx.lineTo(W/2,P.y+P.h);ctx.stroke();
  ctx.beginPath();ctx.arc(W/2,P.y+P.h/2,74,0,6.29);ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W/2,P.y+P.h/2,4,0,6.29);ctx.fill();
  const cy=P.y+P.h/2;
  for(const s of [1,-1]){const gx=s>0?P.x:P.x+P.w;
    ctx.strokeRect(s>0?gx:gx-150,cy-150,150,300);          // penalty box
    ctx.strokeRect(s>0?gx:gx-58,cy-84,58,168);             // six-yard box
    ctx.beginPath();ctx.arc(gx+s*104,cy,3.5,0,6.29);ctx.fill();
    ctx.beginPath();ctx.arc(gx+s*104,cy,62,s>0?-0.93:Math.PI-0.93,s>0?0.93:Math.PI+0.93);ctx.stroke();
    // corner arcs (quarter circles inside the pitch)
    ctx.beginPath();ctx.arc(gx,P.y,14,s>0?0:Math.PI/2,s>0?Math.PI/2:Math.PI);ctx.stroke();
    ctx.beginPath();ctx.arc(gx,P.y+P.h,14,s>0?-Math.PI/2:Math.PI,s>0?0:Math.PI*1.5);ctx.stroke();
  }
  drawGoal(P.x,-1);drawGoal(P.x+P.w,1);
}
function drawGoal(gx,dir){ // dir: net extends outward
  const cy=P.y+P.h/2,top=cy-GOAL_H/2;
  const nx=dir>0?gx:gx-GOAL_D;
  ctx.fillStyle='rgba(240,248,255,0.20)';ctx.fillRect(nx,top,GOAL_D,GOAL_H);
  ctx.strokeStyle='rgba(255,255,255,0.55)';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){ctx.beginPath();ctx.moveTo(nx+i*GOAL_D/4,top);ctx.lineTo(nx+i*GOAL_D/4,top+GOAL_H);ctx.stroke();}
  for(let i=0;i<=8;i++){ctx.beginPath();ctx.moveTo(nx,top+i*GOAL_H/8);ctx.lineTo(nx+GOAL_D,top+i*GOAL_H/8);ctx.stroke();}
  ctx.strokeStyle='#ffffff';ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(gx,top);ctx.lineTo(gx,top+GOAL_H);ctx.stroke();
  ctx.fillStyle='#fff';
  ctx.beginPath();ctx.arc(gx,top,5,0,6.29);ctx.fill();
  ctx.beginPath();ctx.arc(gx,top+GOAL_H,5,0,6.29);ctx.fill();
}
function drawPlayer(p,now){
  const t=TEAMS[p.team],run=Math.hypot(p.vx,p.vy),bob=Math.sin(p.anim*2.2)*Math.min(2.4,run/90);
  // shadow
  ctx.fillStyle='rgba(0,0,0,0.28)';ctx.beginPath();ctx.ellipse(p.x,p.y+17,15,5.5,0,0,6.29);ctx.fill();
  if(p===active&&state.phase==='play'){
    ctx.strokeStyle='#ffe45e';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(p.x,p.y+16,19+Math.sin(now*6)*2,7.5,0,0,6.29);ctx.stroke();
    ctx.fillStyle='#ffe45e';ctx.beginPath();
    ctx.moveTo(p.x-7,p.y-40+Math.sin(now*6)*2);ctx.lineTo(p.x+7,p.y-40+Math.sin(now*6)*2);ctx.lineTo(p.x,p.y-31+Math.sin(now*6)*2);ctx.fill();
  }
  if(ball.owner===p){ctx.strokeStyle='rgba(255,255,255,0.75)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(p.x,p.y+16,16,6.5,0,0,6.29);ctx.stroke();}
  const lean=clamp(p.vx/900,-0.22,0.22),y=p.y+bob;
  ctx.save();ctx.translate(p.x,y);ctx.rotate(lean);
  // legs
  const stride=Math.sin(p.anim*2.2)*Math.min(9,run/22);
  ctx.strokeStyle=p.skin;ctx.lineWidth=5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-4,8);ctx.lineTo(-4+stride,17);ctx.stroke();
  ctx.beginPath();ctx.moveTo(4,8);ctx.lineTo(4-stride,17);ctx.stroke();
  // boots
  ctx.fillStyle='#14181f';
  ctx.beginPath();ctx.ellipse(-4+stride,18,4.5,2.6,0,0,6.29);ctx.fill();
  ctx.beginPath();ctx.ellipse(4-stride,18,4.5,2.6,0,0,6.29);ctx.fill();
  // shorts
  ctx.fillStyle=p.role==='GK'?'#151515':t.shorts;rr(-9,2,18,10,3);ctx.fill();
  // torso / jersey (GK in gold/black)
  const main=p.role==='GK'?'#f5b301':t.main,dark=p.role==='GK'?'#8a6400':t.dark;
  const jg=ctx.createLinearGradient(0,-18,0,6);jg.addColorStop(0,main);jg.addColorStop(1,dark);
  ctx.fillStyle=jg;rr(-11,-17,22,21,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.88)';ctx.fillRect(-11,-6,22,3.4); // chest stripe
  // arms
  ctx.strokeStyle=main;ctx.lineWidth=5;
  const armSwing=Math.sin(p.anim*2.2)*Math.min(6,run/34);
  ctx.beginPath();ctx.moveTo(-10,-13);ctx.lineTo(-15,-3+armSwing);ctx.stroke();
  ctx.beginPath();ctx.moveTo(10,-13);ctx.lineTo(15,-3-armSwing);ctx.stroke();
  ctx.strokeStyle=p.skin;ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(-15,-3+armSwing);ctx.lineTo(-16,2+armSwing);ctx.stroke();
  ctx.beginPath();ctx.moveTo(15,-3-armSwing);ctx.lineTo(16,2-armSwing);ctx.stroke();
  if(p.role==='GK'){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-16,3+armSwing,4,0,6.29);ctx.fill();
    ctx.beginPath();ctx.arc(16,3-armSwing,4,0,6.29);ctx.fill();}
  // head + hair
  ctx.fillStyle=p.skin;ctx.beginPath();ctx.arc(0,-24,8,0,6.29);ctx.fill();
  ctx.fillStyle=p.hair;ctx.beginPath();ctx.arc(0,-26.5,8,Math.PI,6.29);ctx.fill();
  ctx.fillRect(-8,-27,16,3);
  // number
  ctx.fillStyle='#fff';ctx.font='800 10px system-ui';ctx.textAlign='center';
  ctx.fillText(String(p.num),0,2.5);
  ctx.restore();
  if(p.stun>0){ctx.fillStyle='#ffe45e';ctx.font='700 13px system-ui';ctx.textAlign='center';
    ctx.fillText('✦ ✦',p.x,p.y-38);}
}
function drawBall(){
  ball.trail.forEach((pt,i)=>{ctx.fillStyle='rgba(255,255,255,'+(i/ball.trail.length*0.20)+')';
    ctx.beginPath();ctx.arc(pt.x,pt.y+8,ball.r*(0.4+i/ball.trail.length*0.5),0,6.29);ctx.fill();});
  ctx.fillStyle='rgba(0,0,0,0.30)';ctx.beginPath();ctx.ellipse(ball.x,ball.y+11,10,3.8,0,0,6.29);ctx.fill();
  const y=ball.y+2,g=ctx.createRadialGradient(ball.x-3,y-4,2,ball.x,y,ball.r+2);
  g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9d4e0');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(ball.x,y,ball.r,0,6.29);ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(ball.x,y,ball.r,0,6.29);ctx.clip();
  ctx.fillStyle='#18202b';
  for(let i=0;i<5;i++){const a=ball.spin+i*1.257;
    ctx.beginPath();ctx.arc(ball.x+Math.cos(a)*7,y+Math.sin(a)*7,3.4,0,6.29);ctx.fill();}
  ctx.beginPath();ctx.arc(ball.x,y,3.2,0,6.29);ctx.fill();
  ctx.restore();
  ctx.strokeStyle='rgba(20,30,45,0.35)';ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(ball.x,y,ball.r,0,6.29);ctx.stroke();
}
function drawAim(){
  if(state.phase!=='play'||ball.owner!==active)return;
  const d=norm(mouse.x-ball.x,mouse.y-ball.y);
  ctx.strokeStyle=charging?'rgba(255,209,102,0.95)':'rgba(255,255,255,0.45)';
  ctx.lineWidth=charging?4:2;ctx.setLineDash([7,7]);
  ctx.beginPath();ctx.moveTo(ball.x+d.x*18,ball.y+d.y*18);
  ctx.lineTo(ball.x+d.x*(70+charge*150),ball.y+d.y*(70+charge*150));ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='rgba(255,255,255,0.8)';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(mouse.x,mouse.y,9,0,6.29);ctx.stroke();
  ctx.beginPath();ctx.moveTo(mouse.x-13,mouse.y);ctx.lineTo(mouse.x-4,mouse.y);
  ctx.moveTo(mouse.x+4,mouse.y);ctx.lineTo(mouse.x+13,mouse.y);
  ctx.moveTo(mouse.x,mouse.y-13);ctx.lineTo(mouse.x,mouse.y-4);
  ctx.moveTo(mouse.x,mouse.y+4);ctx.lineTo(mouse.x,mouse.y+13);ctx.stroke();
  if(charging){ // power bar
    ctx.fillStyle='rgba(0,0,0,0.45)';rr(active.x-30,active.y-52,60,9,4);ctx.fill();
    ctx.fillStyle=charge>0.8?'#ff4757':'#ffd166';rr(active.x-28,active.y-50,56*charge,5,3);ctx.fill();}
}
function drawHUD(){
  // scorebug
  const x=W/2-252,y=16;
  ctx.fillStyle='rgba(6,20,38,0.88)';rr(x,y,504,52,12);ctx.fill();
  ctx.strokeStyle='rgba(140,200,255,0.5)';ctx.lineWidth=1.5;rr(x,y,504,52,12);ctx.stroke();
  ctx.textAlign='center';
  ctx.fillStyle=TEAMS[0].main;rr(x+12,y+10,86,32,8);ctx.fill();
  ctx.fillStyle=TEAMS[1].main;rr(x+406,y+10,86,32,8);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='900 19px system-ui';
  ctx.fillText(TEAMS[0].short,x+55,y+33);ctx.fillText(TEAMS[1].short,x+449,y+33);
  ctx.font='900 34px system-ui';
  ctx.fillText(state.score[0]+' — '+state.score[1],W/2-38,y+39);
  ctx.fillStyle='#ffd166';ctx.font='800 21px ui-monospace,monospace';
  ctx.fillText(fmtClock(),W/2+92,y+37);
  ctx.fillStyle='rgba(255,255,255,0.75)';ctx.font='700 10px system-ui';
  ctx.fillText('STARLIGHT CUP · 90 MIN',W/2+92,y+15);
  // possession bar
  const tot=state.poss[0]+state.poss[1],frac=tot>0?state.poss[0]/tot:0.5;
  ctx.fillStyle='rgba(6,20,38,0.75)';rr(W/2-150,H-44,300,20,9);ctx.fill();
  ctx.fillStyle=TEAMS[0].main;rr(W/2-146,H-40,292*frac,12,6);ctx.fill();
  ctx.fillStyle=TEAMS[1].main;rr(W/2-146+292*frac,H-40,292*(1-frac),12,6);ctx.fill();
  ctx.fillStyle='rgba(6,20,38,0.82)';rr(W/2-92,H-62,184,16,8);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='700 10px system-ui';
  ctx.fillText('POSSESSION '+Math.round(frac*100)+'% — '+Math.round((1-frac)*100)+'%',W/2,H-50);
  if(state.msgT>0){ctx.fillStyle='rgba(6,20,38,0.85)';rr(W/2-170,78,340,30,9);ctx.fill();
    ctx.fillStyle='#eaf4ff';ctx.font='800 15px system-ui';ctx.fillText(state.msg,W/2,98);}
  if(state.paused){overlay('PAUSED','Press P to resume · R to restart');}
}
function overlay(title,sub){
  ctx.fillStyle='rgba(4,14,28,0.62)';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';ctx.fillStyle='#fff';
  ctx.font='900 64px system-ui';ctx.fillText(title,W/2,H/2-8);
  ctx.fillStyle='#cfe6ff';ctx.font='600 20px system-ui';ctx.fillText(sub||'',W/2,H/2+34);
}
function drawTitle(now){
  ctx.fillStyle='rgba(4,14,28,0.55)';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';
  ctx.fillStyle='#ffd166';ctx.font='800 20px system-ui';
  ctx.fillText('★  THE STARLIGHT CUP FINAL  ★',W/2,190);
  ctx.fillStyle='#fff';ctx.font='900 92px system-ui';
  ctx.shadowColor='rgba(25,182,255,0.8)';ctx.shadowBlur=34;
  ctx.fillText('NEON PITCH',W/2,278);ctx.shadowBlur=0;
  ctx.font='800 30px system-ui';
  ctx.fillStyle=TEAMS[0].main;ctx.fillText('AZURE ROVERS',W/2-190,338);
  ctx.fillStyle='#fff';ctx.font='900 26px system-ui';ctx.fillText('vs',W/2,338);
  ctx.fillStyle=TEAMS[1].main;ctx.fillText('CRIMSON COMETS',W/2+205,338);
  ctx.fillStyle='#eaf4ff';ctx.font='600 19px system-ui';
  ctx.fillText('You are the Rovers. Score more than the Comets in 90 minutes (2 real minutes).',W/2,392);
  ctx.fillStyle='#b9d4f2';ctx.font='600 16px system-ui';
  ctx.fillText('WASD move · Shift sprint · mouse aim · hold click to charge a shot · right-click to pass · Space to tackle',W/2,426);
  const pulse=1+Math.sin(now*4)*0.03;
  ctx.save();ctx.translate(W/2,492);ctx.scale(pulse,pulse);
  ctx.fillStyle='#ffd166';rr(-150,-30,300,58,14);ctx.fill();
  ctx.fillStyle='#14263d';ctx.font='900 24px system-ui';ctx.fillText('▶  KICK OFF',0,9);
  ctx.restore();
  ctx.fillStyle='rgba(255,255,255,0.65)';ctx.font='600 14px system-ui';
  ctx.fillText('Press Enter or click Kick Off',W/2,552);
}
function drawFullTime(){
  ctx.fillStyle='rgba(4,14,28,0.66)';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';
  const win=state.score[0]>state.score[1]?0:state.score[1]>state.score[0]?1:-1;
  ctx.fillStyle='#ffd166';ctx.font='900 74px system-ui';ctx.fillText('FULL TIME',W/2,232);
  ctx.fillStyle='#fff';ctx.font='900 96px system-ui';
  ctx.fillText(state.score[0]+' — '+state.score[1],W/2,342);
  ctx.font='800 30px system-ui';
  ctx.fillStyle=win===-1?'#eaf4ff':TEAMS[win].main;
  ctx.fillText(win===-1?'A DRAW UNDER THE LIGHTS':TEAMS[win].name+' LIFT THE STARLIGHT CUP!',W/2,398);
  const tot=state.poss[0]+state.poss[1]||1;
  ctx.fillStyle='#cfe6ff';ctx.font='600 19px system-ui';
  ctx.fillText('Shots  '+state.shots[0]+' — '+state.shots[1]+'      Possession  '+
    Math.round(state.poss[0]/tot*100)+'% — '+Math.round(state.poss[1]/tot*100)+'%',W/2,446);
  ctx.fillStyle='#ffd166';rr(W/2-150,478,300,58,14);ctx.fill();
  ctx.fillStyle='#14263d';ctx.font='900 24px system-ui';ctx.fillText('↻  PLAY AGAIN',W/2,515);
  ctx.fillStyle='rgba(255,255,255,0.7)';ctx.font='600 14px system-ui';
  ctx.fillText('Press R or Enter',W/2,566);
}
function drawBanner(){
  if(state.bannerT<=0||!state.banner)return;
  const a=clamp(state.bannerT,0,1);
  ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';
  if(state.phase==='goal'){
    const s=1+Math.max(0,state.bannerT-2.9)*0.9;
    ctx.translate(W/2,H/2-40);ctx.scale(s,s);ctx.translate(-W/2,-(H/2-40));
  }
  ctx.fillStyle='rgba(6,20,38,0.78)';rr(W/2-340,H/2-118,680,104,18);ctx.fill();
  ctx.strokeStyle='#ffd166';ctx.lineWidth=2.5;rr(W/2-340,H/2-118,680,104,18);ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='900 54px system-ui';
  ctx.fillText(state.banner,W/2,H/2-58);
  ctx.fillStyle='#ffd166';ctx.font='700 20px system-ui';
  ctx.fillText(state.bannerSub,W/2,H/2-26);
  ctx.restore();
}
function draw(now){
  ctx.save();
  if(shake>0)ctx.translate((rnd()-0.5)*shake,(rnd()-0.5)*shake);
  drawStadium(now);drawPitch();drawAim();
  const sorted=[...players].sort((a,b)=>a.y-b.y);
  for(const p of sorted)drawPlayer(p,now);
  drawBall();
  for(const c of confetti){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.rot);
    ctx.fillStyle=c.c;ctx.fillRect(-c.r,-c.r/2,c.r*2,c.r);ctx.restore();}
  ctx.textAlign='center';
  for(const f of floaters){ctx.globalAlpha=clamp(f.life,0,1);
    ctx.fillStyle=f.c;ctx.font='900 19px system-ui';
    ctx.strokeStyle='rgba(0,0,0,0.5)';ctx.lineWidth=4;
    ctx.strokeText(f.text,f.x,f.y);ctx.fillText(f.text,f.x,f.y);ctx.globalAlpha=1;}
  ctx.restore();
  drawHUD();
  if(state.phase==='title')drawTitle(now);
  else if(state.phase==='fulltime')drawFullTime();
  else drawBanner();
}

