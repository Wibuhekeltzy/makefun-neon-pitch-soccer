/* Neon Pitch world setup: crowd, formations, kickoff resets, match clock. */
function makeCrowd(){crowd=[];
  // Tiered stands: neat rows of fans, Rovers blue on the left, Comets red on the
  // right, mixed colours in the middle — reads as a crowd, not confetti.
  const blues=['#7fd4ff','#2e9be6','#bfe9ff','#1b6fb8','#e8fbff'];
  const reds=['#ff8a94','#e63946','#ffd9dc','#b81f30','#fff1f2'];
  const mixed=['#f4f1de','#ffd166','#a8dadc','#e9c46a','#cfd8dc','#f2cc8f'];
  const stands=[{y0:6,rows:7},{y0:H-76,rows:7}];
  for(const st of stands)for(let row=0;row<st.rows;row++){
    const y=st.y0+row*10.5,off=(row%2)*7;
    for(let x=8+off;x<W-6;x+=13.5){
      if(rnd()<0.10)continue; // the odd empty seat
      const pal=x<W*0.36?blues:x>W*0.64?reds:mixed;
      crowd.push({x:x+(rnd()-0.5)*4,y:y+(rnd()-0.5)*3,
        c:pal[Math.floor(rnd()*pal.length)],p:rnd()*6.28,r:2.1+rnd()*0.9,row});
    }
  }
}
function homePos(team,f){const t=TEAMS[team];
  const x=t.dir>0?P.x+f[0]*P.w:P.x+P.w-f[0]*P.w;
  return{x,y:P.y+f[1]*P.h};}
function resetPlayers(kickTeam){
  players=[];
  for(let team=0;team<2;team++)FORMATION.forEach((f,i)=>{
    const h=homePos(team,f);
    players.push({team,role:f[2],num:f[3],home:h,x:h.x,y:h.y,vx:0,vy:0,face:TEAMS[team].dir,
      speed:f[2]==='GK'?205:f[2]==='FW'?252:238,skin:SKIN[(i+team*3)%SKIN.length],
      hair:['#1c1c22','#4a2c14','#0e0e12','#6b4423','#222','#3a2410','#111'][(i+team)%7],
      tackleCd:0,stun:0,kickCd:0,anim:rnd()*6.28});
  });
  ball={x:P.x+P.w/2,y:P.y+P.h/2,vx:0,vy:0,r:10,spin:0,owner:null,lastTouch:kickTeam,trail:[]};
  // Kickoff taker stands over the ball
  const taker=players.find(p=>p.team===kickTeam&&p.role==='FW');
  taker.x=ball.x-TEAMS[kickTeam].dir*22;taker.y=ball.y;
  // defending striker waits outside the centre circle at kickoff
  const oppFw=players.find(p=>p.team!==kickTeam&&p.role==='FW');
  oppFw.x=ball.x+TEAMS[kickTeam].dir*118;oppFw.y=ball.y-70;
  giveBall(taker);
  active=kickTeam===0?taker:nearest(0,ball);
  if(typeof state!=='undefined'&&state)state.grace=1.8; // no tackles right at kickoff
}
function giveBall(p){ball.owner=p;ball.lastTouch=p.team;ball.vx=ball.vy=0;
  ball.x=p.x+TEAMS[p.team].dir*16;ball.y=p.y+8;}
function nearest(team,pos,excludeGK){
  let best=null,bd=1e9;
  for(const p of players){if(p.team!==team)continue;if(excludeGK&&p.role==='GK')continue;
    const d=dist(p,pos);if(d<bd){bd=d;best=p;}}
  return best;
}
function newMatch(){
  state={phase:'title',t:0,score:[0,0],shots:[0,0],poss:[0,0],banner:'',bannerSub:'',bannerT:0,
         goalTeam:-1,paused:false,msg:'',msgT:0,kickTeam:0,half:1};
  resetPlayers(0);confetti=[];floaters=[];charge=0;charging=false;
}
function startMatch(){newMatch();state.phase='play';banner('KICK OFF!','Azure Rovers vs Crimson Comets — first to glory in 90 minutes',2.2);whistle(1);}
function banner(t,sub,dur){state.banner=t;state.bannerSub=sub||'';state.bannerT=dur||2;}
function fmtClock(){const mins=Math.min(90,state.t/MATCH_SECONDS*90);
  const m=Math.floor(mins),s=Math.floor((mins-m)*60);
  return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}

