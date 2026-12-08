/* Neon Pitch config: pitch geometry, teams, formation, shared match state. */
"use strict";
/* Neon Pitch — Starlight Cup. Original teams, art and code. No network, no assets. */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const W=1280,H=720;
// Pitch geometry (playable area inside the stadium bowl)
const P={x:92,y:118,w:1096,h:484};           // pitch rect
const GOAL_H=132, GOAL_D=34;                  // goal mouth height / depth
const MATCH_SECONDS=120;                      // real seconds = 90 match minutes
const params=new URLSearchParams(location.search);
const SHOT=params.get('shot')||params.get('state'); // screenshot hooks: kickoff|play|goal|fulltime
if(SHOT)document.body.classList.add('shot'); // staged frames show the game only, no page chrome
let seed=parseInt(params.get('seed')||'7',10)||7;
function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}
const clamp=(v,a,b)=>v<a?a:v>b?b:v, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lerp=(a,b,t)=>a+(b-a)*t;
function norm(x,y){const m=Math.hypot(x,y)||1;return{x:x/m,y:y/m};}

const TEAMS=[
 {name:'AZURE ROVERS',short:'AZU',main:'#19b6ff',dark:'#0b5f9e',trim:'#e8fbff',shorts:'#0a2c4d',dir:1},   // player, attacks right
 {name:'CRIMSON COMETS',short:'CRM',main:'#ff4757',dark:'#a41623',trim:'#ffe9ec',shorts:'#3d0a12',dir:-1} // AI, attacks left
];
// Formation in own-half coordinates: [xFrac from own goal, yFrac, role, number]
const FORMATION=[
 [0.035,0.50,'GK',1],[0.16,0.22,'DF',4],[0.14,0.55,'DF',5],[0.16,0.82,'DF',2],
 [0.34,0.35,'MF',8],[0.34,0.68,'MF',10],[0.46,0.50,'FW',9]
];
const SKIN=['#f2c79b','#c98a5a','#8a5a3b','#f7d7b5','#6e452a','#e8b088','#a06a42'];
let players=[],ball,state,keys={},mouse={x:W*0.75,y:H/2,down:false,rdown:false};
let active=null,charge=0,charging=false,lastSwitch=0,soundOn=true,audio=null,shake=0,confetti=[],floaters=[];
let crowd=[];
