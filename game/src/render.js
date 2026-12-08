/* Neon Pitch render: stadium, pitch, players, ball, HUD, title and full-time screens. */
/* ---------- drawing ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function drawStadium(now){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#081a30');g.addColorStop(0.14,'#102f52');g.addColorStop(0.86,'#102f52');g.addColorStop(1,'#061222');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // stand tiers behind the crowd (stepped bands, darker toward the back)
  for(const st of[{y:0,h:84,flip:1},{y:H-84,h:84,flip:-1}]){
    for(let i=0;i<7;i++){const t=i/6;
      ctx.fillStyle='rgb('+(10+t*16)+','+(26+t*22)+','+(48+t*30)+')';
      const yy=st.flip>0?st.y+i*12:st.y+st.h-(i+1)*12;
      ctx.fillRect(0,yy,W,12);}
    // gangway stairs
    ctx.fillStyle='rgba(4,12,24,0.55)';
    for(const gx of[W*0.25,W*0.5,W*0.75])ctx.fillRect(gx-7,st.y,14,st.h);
  }
  // crowd: little heads over shoulders, bouncing harder after a goal
  const excite=state.phase==='goal'?3.4:1.0;
  for(const c of crowd){const bob=Math.sin(now*3+c.p)*excite;
    ctx.fillStyle=c.c;ctx.beginPath();ctx.arc(c.x,c.y+bob,c.r,0,6.29);ctx.fill();
    ctx.fillRect(c.x-c.r,c.y+bob+c.r*0.7,c.r*2,c.r*1.15);}
  // roof truss silhouette along the top
  ctx.strokeStyle='rgba(6,16,30,0.9)';ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(W,4);ctx.stroke();
  ctx.lineWidth=2.5;ctx.beginPath();
  for(let x=0;x<W;x+=64){ctx.moveTo(x,4);ctx.lineTo(x+32,20);ctx.lineTo(x+64,4);}
  ctx.stroke();
  // floodlight pylons with visible light cones raking onto the pitch
  for(const fx of[64,W-64]){
    const dir=fx<W/2?1:-1;
    const cone=ctx.createLinearGradient(fx,30,fx+dir*430,330);
    cone.addColorStop(0,'rgba(255,244,190,0.20)');cone.addColorStop(1,'rgba(255,244,190,0)');
    ctx.fillStyle=cone;ctx.beginPath();
    ctx.moveTo(fx,26);ctx.lineTo(fx+dir*470,150);ctx.lineTo(fx+dir*470,470);ctx.closePath();ctx.fill();
    const rg=ctx.createRadialGradient(fx,26,4,fx,26,200);
    rg.addColorStop(0,'rgba(255,246,200,0.9)');rg.addColorStop(1,'rgba(255,246,200,0)');
    ctx.fillStyle=rg;ctx.fillRect(fx-200,0,400,230);
    ctx.strokeStyle='#0a1626';ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(fx,86);ctx.lineTo(fx,30);ctx.stroke();
    ctx.fillStyle='#0d2138';rr(fx-30,8,60,30,5);ctx.fill();
    ctx.strokeStyle='rgba(150,205,255,0.65)';ctx.lineWidth=1.5;rr(fx-30,8,60,30,5);ctx.stroke();
    ctx.fillStyle='#fff8dc';
    for(let r2=0;r2<2;r2++)for(let i=0;i<4;i++){
      ctx.beginPath();ctx.arc(fx-18+i*12,17+r2*12,4.2,0,6.29);ctx.fill();}
  }
  // ad boards (original fictional sponsors)
  const boards=['NEON PITCH','STARLIGHT CUP','AZURE AIR','COMET COLA','ORBIT BANK','PIXEL PIZZA','LUMEN MOTORS','TIDAL TEA'];
  ctx.font='800 15px system-ui';ctx.textAlign='center';
  boards.forEach((b,i)=>{const bw=W/boards.length,x=i*bw;
    ctx.fillStyle=i%2?'#0d2c4d':'#14467a';ctx.fillRect(x+2,P.y-30,bw-4,24);
    ctx.fillStyle='rgba(160,220,255,0.85)';ctx.fillRect(x+2,P.y-30,bw-4,2);
    ctx.fillStyle=i%2?'#8ecae6':'#ffd166';ctx.fillText(b,x+bw/2,P.y-13);});
  boards.forEach((b,i)=>{const bw=W/boards.length,x=i*bw;
    ctx.fillStyle=i%2?'#14467a':'#0d2c4d';ctx.fillRect(x+2,P.y+P.h+6,bw-4,24);
    ctx.fillStyle='rgba(160,220,255,0.85)';ctx.fillRect(x+2,P.y+P.h+6,bw-4,2);
    ctx.fillStyle=i%2?'#ffd166':'#8ecae6';ctx.fillText(b,x+bw/2,P.y+P.h+23);});
}
function drawPitch(){
  // surround apron with a darker run-off edge
  ctx.fillStyle='#0f4023';rr(P.x-50,P.y-8,P.w+100,P.h+16,12);ctx.fill();
  ctx.fillStyle='#175c31';rr(P.x-46,P.y-6,P.w+92,P.h+12,10);ctx.fill();
  // chequered mowing: vertical stripes crossed by faint horizontal bands
  const stripes=14,sw=P.w/stripes,bands=6,bh=P.h/bands;
  for(let i=0;i<stripes;i++)for(let j=0;j<bands;j++){
    ctx.fillStyle=(i+j)%2?'#20a04e':'#28b059';
    ctx.fillRect(P.x+i*sw,P.y+j*bh,sw+1,bh+1);}
  // grass speckle (hash pattern, no RNG so frames stay deterministic)
  ctx.fillStyle='rgba(255,255,255,0.05)';
  for(let i=0;i<520;i++){const hx=(i*197)%P.w,hy=(i*389)%P.h;
    ctx.fillRect(P.x+hx,P.y+hy,2.4,1.4);}
  ctx.fillStyle='rgba(0,60,20,0.10)';
  for(let i=0;i<420;i++){const hx=(i*271+90)%P.w,hy=(i*173+40)%P.h;
    ctx.fillRect(P.x+hx,P.y+hy,2.6,1.5);}
  // subtle radial light
  const rg=ctx.createRadialGradient(W/2,H/2,120,W/2,H/2,760);
  rg.addColorStop(0,'rgba(255,255,220,0.14)');rg.addColorStop(1,'rgba(0,40,10,0.20)');
  ctx.fillStyle=rg;ctx.fillRect(P.x,P.y,P.w,P.h);
  // lines (soft shadow pass first so the markings sit on the grass)
  ctx.save();ctx.translate(0,2);ctx.strokeStyle='rgba(0,50,18,0.35)';ctx.lineWidth=3.6;
  ctx.strokeRect(P.x,P.y,P.w,P.h);
  ctx.beginPath();ctx.arc(W/2,P.y+P.h/2,74,0,6.29);ctx.stroke();ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,0.95)';ctx.lineWidth=3;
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
  // corner flags
  for(const [fx,fy,fd] of[[P.x,P.y,1],[P.x+P.w,P.y,-1],[P.x,P.y+P.h,1],[P.x+P.w,P.y+P.h,-1]]){
    ctx.strokeStyle='#f5f5f5';ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx,fy-20);ctx.stroke();
    ctx.fillStyle='#ffd166';ctx.beginPath();
    ctx.moveTo(fx,fy-20);ctx.lineTo(fx+fd*13,fy-15.5);ctx.lineTo(fx,fy-11);ctx.closePath();ctx.fill();}
}
function drawGoal(gx,dir){ // dir: net extends outward, with real depth
  const cy=P.y+P.h/2,top=cy-GOAL_H/2,bot=cy+GOAL_H/2;
  const nx=dir>0?gx:gx-GOAL_D,bx=gx+dir*GOAL_D;      // mouth x / back-of-net x
  const inset=13;                                     // back frame pulled in = depth
  // shadow the net casts on the apron
  ctx.fillStyle='rgba(0,40,14,0.30)';
  ctx.fillRect(Math.min(gx,bx),top+inset+4,GOAL_D,GOAL_H-inset*2);
  // net box: back panel + slanted top/bottom/side panels
  ctx.fillStyle='rgba(235,245,255,0.16)';
  ctx.fillRect(Math.min(gx,bx),top,GOAL_D,GOAL_H);
  ctx.beginPath();
  ctx.moveTo(gx,top);ctx.lineTo(bx,top+inset);ctx.lineTo(bx,bot-inset);ctx.lineTo(gx,bot);
  ctx.closePath();ctx.fillStyle='rgba(235,245,255,0.10)';ctx.fill();
  // net mesh: verticals converge toward the back frame, horizontals span it
  ctx.strokeStyle='rgba(255,255,255,0.5)';ctx.lineWidth=1;
  for(let i=0;i<=8;i++){const t=i/8,y1=top+t*GOAL_H,y2=top+inset+t*(GOAL_H-inset*2);
    ctx.beginPath();ctx.moveTo(gx,y1);ctx.lineTo(bx,y2);ctx.stroke();}
  for(let i=1;i<5;i++){const t=i/5,x=gx+dir*GOAL_D*t,ins=inset*t;
    ctx.beginPath();ctx.moveTo(x,top+ins);ctx.lineTo(x,bot-ins);ctx.stroke();}
  // back frame
  ctx.strokeStyle='rgba(255,255,255,0.85)';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(bx,top+inset);ctx.lineTo(bx,bot-inset);ctx.stroke();
  ctx.beginPath();ctx.moveTo(gx,top);ctx.lineTo(bx,top+inset);
  ctx.moveTo(gx,bot);ctx.lineTo(bx,bot-inset);ctx.stroke();
  // goal line + posts with caps
  ctx.strokeStyle='#ffffff';ctx.lineWidth=5.5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(gx,top);ctx.lineTo(gx,bot);ctx.stroke();
  ctx.fillStyle='#fff';
  ctx.beginPath();ctx.arc(gx,top,5.5,0,6.29);ctx.fill();
  ctx.beginPath();ctx.arc(gx,bot,5.5,0,6.29);ctx.fill();
  ctx.fillStyle='#ffd166';
  ctx.beginPath();ctx.arc(gx,top,2.2,0,6.29);ctx.fill();
  ctx.beginPath();ctx.arc(gx,bot,2.2,0,6.29);ctx.fill();
}
function drawPlayer(p,now){
  const t=TEAMS[p.team],run=Math.hypot(p.vx,p.vy),bob=Math.sin(p.anim*2.2)*Math.min(2.4,run/90);
  // shadow
  ctx.fillStyle='rgba(0,0,0,0.30)';ctx.beginPath();ctx.ellipse(p.x+3,p.y+20,17,6,0,0,6.29);ctx.fill();
  if(p===active&&state.phase==='play'){
    ctx.strokeStyle='#ffe45e';ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(p.x,p.y+16,19+Math.sin(now*6)*2,7.5,0,0,6.29);ctx.stroke();
    ctx.fillStyle='#ffe45e';ctx.beginPath();
    ctx.moveTo(p.x-7,p.y-40+Math.sin(now*6)*2);ctx.lineTo(p.x+7,p.y-40+Math.sin(now*6)*2);ctx.lineTo(p.x,p.y-31+Math.sin(now*6)*2);ctx.fill();
  }
  if(ball.owner===p){ctx.strokeStyle='rgba(255,255,255,0.75)';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(p.x,p.y+16,16,6.5,0,0,6.29);ctx.stroke();}
  const lean=clamp(p.vx/900,-0.22,0.22),y=p.y+bob;
  ctx.save();ctx.translate(p.x,y);ctx.rotate(lean);ctx.scale(1.14,1.14);
  // legs: skin thigh, team sock below the knee
  const stride=Math.sin(p.anim*2.2)*Math.min(9,run/22);
  ctx.lineCap='round';ctx.lineWidth=5;
  ctx.strokeStyle=p.skin;
  ctx.beginPath();ctx.moveTo(-4,8);ctx.lineTo(-4+stride*0.55,13);ctx.stroke();
  ctx.beginPath();ctx.moveTo(4,8);ctx.lineTo(4-stride*0.55,13);ctx.stroke();
  ctx.strokeStyle=p.role==='GK'?'#151515':t.main;
  ctx.beginPath();ctx.moveTo(-4+stride*0.55,13);ctx.lineTo(-4+stride,17);ctx.stroke();
  ctx.beginPath();ctx.moveTo(4-stride*0.55,13);ctx.lineTo(4-stride,17);ctx.stroke();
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
  // unmistakable kits: Rovers wear a white sash, Comets white hoops, GK plain gold
  ctx.save();rr(-11,-17,22,21,7);ctx.clip();
  if(p.role==='GK'){ctx.fillStyle='rgba(20,20,20,0.85)';ctx.fillRect(-11,-3,22,3);}
  else if(p.team===0){ctx.strokeStyle='rgba(255,255,255,0.92)';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(-12,-14);ctx.lineTo(12,4);ctx.stroke();}
  else{ctx.fillStyle='rgba(255,255,255,0.92)';
    ctx.fillRect(-11,-11,22,3.2);ctx.fillRect(-11,-3,22,3.2);}
  ctx.fillStyle='rgba(255,255,255,0.20)';ctx.fillRect(-11,-17,7,21); // floodlit sheen
  ctx.restore();
  ctx.strokeStyle='rgba(6,20,38,0.35)';ctx.lineWidth=1;rr(-11,-17,22,21,7);ctx.stroke();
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
  // number, outlined so it reads at contact-sheet size
  ctx.font='900 11px system-ui';ctx.textAlign='center';
  ctx.strokeStyle='rgba(6,20,38,0.75)';ctx.lineWidth=3;
  ctx.strokeText(String(p.num),0,3);
  ctx.fillStyle='#fff';ctx.fillText(String(p.num),0,3);
  ctx.restore();
  if(p.stun>0){ctx.fillStyle='#ffe45e';ctx.font='700 13px system-ui';ctx.textAlign='center';
    ctx.fillText('✦ ✦',p.x,p.y-38);}
}
function drawBall(){
  ball.trail.forEach((pt,i)=>{const t=i/Math.max(1,ball.trail.length);
    ctx.fillStyle='rgba(200,240,255,'+(0.10+t*0.42)+')';
    ctx.beginPath();ctx.arc(pt.x,pt.y+6,ball.r*(0.4+t*0.65),0,6.29);ctx.fill();});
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
  if(state.phase!=='play'||ball.owner!==active||SHOT==='kickoff')return;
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
function drawCrest(cx,cy,team){ // little shield badge in team colours
  const t=TEAMS[team];
  ctx.save();ctx.translate(cx,cy);
  ctx.beginPath();ctx.moveTo(-11,-13);ctx.lineTo(11,-13);ctx.lineTo(11,2);
  ctx.quadraticCurveTo(11,11,0,15);ctx.quadraticCurveTo(-11,11,-11,2);
  ctx.closePath();
  ctx.fillStyle=t.dark;ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle=t.main;ctx.fillRect(-11,-13,22,13);
  ctx.fillStyle='#ffd166';ctx.font='900 12px system-ui';ctx.textAlign='center';
  ctx.fillText('★',0,10);
  ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,0.9)';ctx.lineWidth=1.6;ctx.stroke();
  ctx.restore();
}
function drawHUD(){
  // broadcast scorebug: crests, big score, clock pill, LIVE dot
  const x=W/2-268,y=12;
  ctx.fillStyle='rgba(5,18,34,0.92)';rr(x,y,536,58,14);ctx.fill();
  ctx.strokeStyle='rgba(140,200,255,0.55)';ctx.lineWidth=1.5;rr(x,y,536,58,14);ctx.stroke();
  ctx.fillStyle='#ffd166';ctx.fillRect(x+18,y,500,2.5);
  ctx.textAlign='center';
  ctx.fillStyle=TEAMS[0].main;rr(x+12,y+11,104,36,9);ctx.fill();
  ctx.fillStyle=TEAMS[1].main;rr(x+420,y+11,104,36,9);ctx.fill();
  drawCrest(x+32,y+29,0);drawCrest(x+504,y+29,1);
  ctx.fillStyle='#fff';ctx.font='900 21px system-ui';
  ctx.fillText(TEAMS[0].short,x+76,y+37);ctx.fillText(TEAMS[1].short,x+460,y+37);
  ctx.font='900 38px system-ui';
  ctx.fillText(state.score[0]+' — '+state.score[1],W/2-44,y+43);
  ctx.fillStyle='rgba(255,209,102,0.16)';rr(W/2+34,y+9,104,40,10);ctx.fill();
  ctx.fillStyle='#ffd166';ctx.font='800 24px ui-monospace,monospace';
  ctx.fillText(fmtClock(),W/2+86,y+39);
  ctx.font='700 10px system-ui';
  if(state.phase==='play'){ctx.fillStyle='#ff4757';
    ctx.beginPath();ctx.arc(W/2+62,y+17,4,0,6.29);ctx.fill();
    ctx.fillStyle='#ffb3ba';ctx.textAlign='left';
    ctx.fillText('LIVE',W/2+70,y+20);ctx.textAlign='center';}
  else{ctx.fillStyle='rgba(255,255,255,0.8)';
    ctx.fillText('STARLIGHT CUP',W/2+86,y+21);}
  // possession bar
  const tot=state.poss[0]+state.poss[1],frac=tot>0?state.poss[0]/tot:0.5;
  ctx.fillStyle='rgba(5,18,34,0.92)';rr(W/2-196,H-46,392,34,11);ctx.fill();
  ctx.strokeStyle='rgba(140,200,255,0.45)';ctx.lineWidth=1.2;rr(W/2-196,H-46,392,34,11);ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='800 11px system-ui';
  ctx.fillText('AZU',W/2-168,H-24);ctx.fillText('CRM',W/2+168,H-24);
  ctx.fillStyle=TEAMS[0].main;rr(W/2-140,H-36,280*frac,14,7);ctx.fill();
  ctx.fillStyle=TEAMS[1].main;rr(W/2-140+280*frac,H-36,280*(1-frac),14,7);ctx.fill();
  ctx.fillStyle='#fff';ctx.font='900 12px system-ui';
  ctx.strokeStyle='rgba(5,18,34,0.8)';ctx.lineWidth=3;
  const possTxt=Math.round(frac*100)+'%  POSSESSION  '+Math.round((1-frac)*100)+'%';
  ctx.strokeText(possTxt,W/2,H-25);ctx.fillText(possTxt,W/2,H-25);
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
function drawTrophy(cx,cy,s){
  ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);
  const glow=ctx.createRadialGradient(0,0,6,0,0,86);
  glow.addColorStop(0,'rgba(255,220,120,0.55)');glow.addColorStop(1,'rgba(255,220,120,0)');
  ctx.fillStyle=glow;ctx.fillRect(-90,-90,180,180);
  const gold=ctx.createLinearGradient(-34,0,34,0);
  gold.addColorStop(0,'#b97e10');gold.addColorStop(0.35,'#ffd166');
  gold.addColorStop(0.55,'#fff3c4');gold.addColorStop(1,'#c98a12');
  ctx.strokeStyle=gold;ctx.lineWidth=7;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(-38,-16,15,Math.PI*0.55,Math.PI*1.55);ctx.stroke();
  ctx.beginPath();ctx.arc(38,-16,15,-Math.PI*0.55,Math.PI*0.45);ctx.stroke();
  ctx.fillStyle=gold;
  ctx.beginPath();ctx.moveTo(-34,-38);ctx.lineTo(34,-38);ctx.lineTo(28,2);
  ctx.quadraticCurveTo(24,22,0,24);ctx.quadraticCurveTo(-24,22,-28,2);
  ctx.closePath();ctx.fill();
  ctx.fillRect(-6,24,12,16);ctx.fillRect(-22,40,44,8);
  ctx.fillStyle='#8a5a08';ctx.font='900 26px system-ui';ctx.textAlign='center';
  ctx.fillText('★',0,-2);
  ctx.restore();
}
function drawFullTime(){
  ctx.fillStyle='rgba(4,14,28,0.58)';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';
  const win=state.score[0]>state.score[1]?0:state.score[1]>state.score[0]?1:-1;
  // presentation panel
  ctx.fillStyle='rgba(5,18,34,0.86)';rr(W/2-430,96,860,500,24);ctx.fill();
  ctx.strokeStyle='rgba(255,209,102,0.75)';ctx.lineWidth=2;rr(W/2-430,96,860,500,24);ctx.stroke();
  ctx.fillStyle='#ffd166';ctx.fillRect(W/2-406,96,812,3);
  drawTrophy(W/2,196,1.05);
  ctx.fillStyle='#ffd166';ctx.font='900 58px system-ui';ctx.fillText('FULL TIME',W/2,308);
  drawCrest(W/2-196,368,0);drawCrest(W/2+196,368,1);
  ctx.fillStyle='#fff';ctx.font='900 84px system-ui';
  ctx.fillText(state.score[0]+' — '+state.score[1],W/2,396);
  ctx.font='800 19px system-ui';
  ctx.fillStyle=TEAMS[0].main;ctx.fillText('AZURE ROVERS',W/2-196,416);
  ctx.fillStyle=TEAMS[1].main;ctx.fillText('CRIMSON COMETS',W/2+196,416);
  ctx.font='800 27px system-ui';
  ctx.fillStyle=win===-1?'#eaf4ff':TEAMS[win].main;
  ctx.fillText(win===-1?'A DRAW UNDER THE LIGHTS':TEAMS[win].name+' LIFT THE STARLIGHT CUP!',W/2,452);
  const tot=state.poss[0]+state.poss[1]||1;
  ctx.fillStyle='#cfe6ff';ctx.font='600 18px system-ui';
  ctx.fillText('Shots  '+state.shots[0]+' — '+state.shots[1]+'      Possession  '+
    Math.round(state.poss[0]/tot*100)+'% — '+Math.round(state.poss[1]/tot*100)+'%',W/2,486);
  ctx.fillStyle='#ffd166';rr(W/2-150,502,300,54,14);ctx.fill();
  ctx.fillStyle='#14263d';ctx.font='900 24px system-ui';ctx.fillText('↻  PLAY AGAIN',W/2,537);
  ctx.fillStyle='rgba(255,255,255,0.7)';ctx.font='600 14px system-ui';
  ctx.fillText('Press R or Enter',W/2,586);
}
function drawBanner(){
  if(state.bannerT<=0||!state.banner)return;
  const a=clamp(state.bannerT,0,1),goal=state.phase==='goal';
  ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';
  if(goal){ // goal banner: big, centre stage, with a light burst behind it
    const s=1+Math.max(0,state.bannerT-2.9)*0.9;
    ctx.translate(W/2,H/2-40);ctx.scale(s,s);ctx.translate(-W/2,-(H/2-40));
    const burst=ctx.createRadialGradient(W/2,H/2-66,40,W/2,H/2-66,520);
    burst.addColorStop(0,'rgba(255,225,140,0.35)');burst.addColorStop(1,'rgba(255,225,140,0)');
    ctx.fillStyle=burst;ctx.fillRect(W/2-540,H/2-330,1080,540);
  }
  // kickoff/other banners sit high and slim so the centre circle, ball and
  // both teams stay visible underneath
  const bw=goal?720:600,bh=goal?112:84,by=goal?H/2-122:150;
  const bg=ctx.createLinearGradient(0,by,0,by+bh);
  bg.addColorStop(0,'rgba(10,34,62,0.92)');bg.addColorStop(1,'rgba(5,18,34,0.92)');
  ctx.fillStyle=bg;rr(W/2-bw/2,by,bw,bh,18);ctx.fill();
  ctx.strokeStyle='#ffd166';ctx.lineWidth=2.5;rr(W/2-bw/2,by,bw,bh,18);ctx.stroke();
  ctx.fillStyle='#ffd166';ctx.fillRect(W/2-bw/2+24,by,bw-48,3);
  ctx.fillStyle='#fff';ctx.font='900 '+(goal?56:44)+'px system-ui';
  ctx.fillText(state.banner,W/2,by+(goal?62:50));
  ctx.fillStyle='#ffd166';ctx.font='700 '+(goal?21:17)+'px system-ui';
  ctx.fillText(state.bannerSub,W/2,by+(goal?94:74));
  ctx.restore();
}
function draw(now){
  ctx.save();
  if(shake>0)ctx.translate((rnd()-0.5)*shake,(rnd()-0.5)*shake);
  drawStadium(now);drawPitch();drawAim();
  const sorted=[...players].sort((a,b)=>a.y-b.y);
  for(const p of sorted)drawPlayer(p,now);
  drawBall();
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
  // confetti rains over everything, banners and trophy panel included
  for(const c of confetti){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.rot);
    ctx.fillStyle=c.c;ctx.fillRect(-c.r,-c.r/2,c.r*2,c.r);ctx.restore();}
}

