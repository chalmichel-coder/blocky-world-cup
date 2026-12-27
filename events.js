"use strict";

// Fêtes de l'année (V4.3) : chaque fête s'allume toute seule à sa date, une seule fois par an, puis disparaît.
// Pour essayer une fête hors saison : ajouter ?fete=paques (ou noel, nouvelan, galette, carnaval, juillet, halloween) à l'adresse.
function easterDate(y){let a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1)}
const EVENTS={
 noel:{icon:"🎄",hat:"santa",colors:["#e3262b","#ffffff","#1f9d4d","#ffd34d"],fr:()=>"Joyeux Noël !",en:()=>"Merry Christmas!",tipFr:"Neige et bonnets de Noël pour tout le monde",tipEn:"Snow and Santa hats for everyone"},
 nouvelan:{icon:"🎆",hat:"party",colors:["#ffd34d","#43d9ff","#ff5fa2","#ffffff"],fr:y=>"Bonne année "+y+" !",en:y=>"Happy New Year "+y+"!",tipFr:"Feux d'artifice à chaque but",tipEn:"Fireworks for every goal"},
 galette:{icon:"👑",hat:"",colors:["#ffd34d","#f2a900","#fff3b0"],fr:()=>"C'est la galette des rois !",en:()=>"Epiphany: king's cake time!",tipFr:"Marque un but et deviens le roi : la couronne est pour toi",tipEn:"Score a goal to become king and wear the crown"},
 carnaval:{icon:"🎭",hat:"party",colors:["#ff5fa2","#43d9ff","#ffd34d","#8dff6a","#c58bff"],fr:()=>"C'est le carnaval !",en:()=>"It's carnival time!",tipFr:"Chapeaux de fête et pluie de confettis",tipEn:"Party hats and confetti"},
 paques:{icon:"🥚",hat:"bunny",colors:["#ff9ecb","#9be0ff","#ffe27a","#b9f09a"],fr:()=>"Joyeuses Pâques !",en:()=>"Happy Easter!",tipFr:"Ramasse les œufs cachés : ils redonnent de l'énergie",tipEn:"Pick up the hidden eggs to regain energy"},
 juillet:{icon:"🎇",hat:"",colors:["#1746b4","#ffffff","#e3262b"],fr:()=>"Bonne fête nationale !",en:()=>"Happy Bastille Day!",tipFr:"Feux d'artifice bleu, blanc, rouge à chaque but",tipEn:"Blue, white and red fireworks for every goal"},
 halloween:{icon:"🎃",hat:"witch",colors:["#ff8a1f","#7d3db5","#8dff6a"],fr:()=>"Joyeux Halloween !",en:()=>"Happy Halloween!",tipFr:"Match de nuit, chauves-souris et ballon citrouille",tipEn:"Night match, bats and a pumpkin ball"}
};
function eventFor(date){
  let y=date.getFullYear(),md=(date.getMonth()+1)*100+date.getDate(),day=n=>Math.round((Date.UTC(y,date.getMonth(),date.getDate())-Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/864e5),fromEaster=day(easterDate(y));
  if(md>=1220&&md<=1229)return"noel";
  if(md===1231||md===101)return"nouvelan";
  if(md>=103&&md<=110)return"galette";
  if(fromEaster>=-49&&fromEaster<=-46)return"carnaval";
  if(fromEaster>=-2&&fromEaster<=1)return"paques";
  if(md===713||md===714)return"juillet";
  if(md>=1025&&md<=1031)return"halloween";
  return"";
}
let currentEvent="",kings=new Set(),eggs=[],eggsFound=0,seenGoals=0;const flakes=[],rockets=[];
function eventYear(){let d=new Date();return d.getMonth()===11?d.getFullYear()+1:d.getFullYear()}
function refreshEvent(){let asked="";try{asked=new URLSearchParams(location.search).get("fete")||""}catch(e){}currentEvent=EVENTS[asked]?asked:eventFor(new Date());flakes.length=0;rockets.length=0;updateEventRibbon()}
function updateEventRibbon(){let el=$("eventRibbon");if(!el)return;let e=EVENTS[currentEvent];el.hidden=!e;gameEl.dataset.event=currentEvent;if(e)el.textContent=e.icon+" "+e[language](eventYear())+" "+e[language==="fr"?"tipFr":"tipEn"]}
function eventKickoff(){
  refreshEvent();kings.clear();seenGoals=0;eggsFound=0;eggs=[];
  if(currentEvent==="paques")for(let i=0;i<6;i++)eggs.push({x:F.x+80+Math.random()*(F.w-160),y:F.y+50+Math.random()*(F.h-90),c:EVENTS.paques.colors[i%4]});
}
function eventBannerText(){let e=EVENTS[currentEvent];return e?" · "+e.icon+" "+e[language](eventYear()):""}
function eventHat(p){let e=EVENTS[currentEvent];return kings.has(p.team.id+p.playerName)?"crown":e?e.hat:""}
function eventItems(){return eggs}
function drawEventItem(e){ctx.fillStyle="rgba(0,20,8,.3)";ctx.beginPath();ctx.ellipse(e.x+2,e.y+8,8,3,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=e.c;ctx.beginPath();ctx.ellipse(e.x,e.y,6.5,8.5,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#ffffffcc";ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(e.x-6,e.y-1);ctx.lineTo(e.x-3,e.y+2);ctx.lineTo(e.x,e.y-1);ctx.lineTo(e.x+3,e.y+2);ctx.lineTo(e.x+6,e.y-1);ctx.stroke()}

// Chapeaux, posés sur la tête d'un joueur dont le centre est en (hx, -50).
function drawHat(c,hat,hx){
  if(!hat)return;let y=-54;
  if(hat==="santa"){c.fillStyle="#d3202a";c.beginPath();c.moveTo(hx-5,y);c.quadraticCurveTo(hx-3,y-9,hx+2,y-8.5);c.quadraticCurveTo(hx-7,y-8,hx-9,y-1.5);c.lineTo(hx-7.5,y-1);c.quadraticCurveTo(hx-5,y-6,hx+2,y-8.5);c.quadraticCurveTo(hx+5,y-5,hx+5,y);c.fill();c.fillStyle="#fff";c.fillRect(hx-5.6,y-1.4,11.2,3);c.beginPath();c.arc(hx-8.6,y-.2,2,0,Math.PI*2);c.fill()}
  else if(hat==="party"){c.fillStyle="#7d3db5";c.beginPath();c.moveTo(hx-4,y);c.lineTo(hx,y-10);c.lineTo(hx+4,y);c.fill();c.fillStyle="#ffd34d";c.fillRect(hx-2.8,y-3.6,5.6,1.6);c.beginPath();c.arc(hx,y-10,1.8,0,Math.PI*2);c.fill()}
  else if(hat==="crown"){c.fillStyle="#ffc928";c.beginPath();c.moveTo(hx-5,y+1);c.lineTo(hx-5.6,y-6.5);c.lineTo(hx-2.4,y-3);c.lineTo(hx,y-8);c.lineTo(hx+2.4,y-3);c.lineTo(hx+5.6,y-6.5);c.lineTo(hx+5,y+1);c.fill();c.fillStyle="#e3262b";c.fillRect(hx-1,y-2.4,2,2)}
  else if(hat==="bunny"){for(let s of [-1,1]){c.fillStyle="#fff";c.beginPath();c.ellipse(hx+s*2.6,y-5,1.8,5.6,s*.14,0,Math.PI*2);c.fill();c.fillStyle="#ffadc9";c.beginPath();c.ellipse(hx+s*2.6,y-4.6,.8,3.8,s*.14,0,Math.PI*2);c.fill()}}
  else if(hat==="witch"){c.fillStyle="#1c1426";c.beginPath();c.ellipse(hx,y,8,1.7,0,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(hx-4.4,y);c.lineTo(hx+1.6,y-10.5);c.lineTo(hx+4.4,y);c.fill();c.fillStyle="#ff8a1f";c.fillRect(hx-4,y-2.6,8,1.7)}
}
function tintBall(g){if(currentEvent==="halloween"){g.addColorStop(0,"#ffc06b");g.addColorStop(.68,"#ff8a1f");g.addColorStop(1,"#b34f08");return true}if(currentEvent==="galette"){g.addColorStop(0,"#fff6cf");g.addColorStop(.68,"#ffd34d");g.addColorStop(1,"#b57d08");return true}return false}
function firework(x,y){let col=EVENTS[currentEvent].colors;for(let i=0;i<46;i++){let a=Math.PI*2*i/46,v=1.4+Math.random()*2.6;rockets.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:70,c:col[i%col.length]})}}

// Ce qui se passe par-dessus l'image, dans les deux vues.
function drawEventOverlay(){
  let e=EVENTS[currentEvent];if(!e||state!=="PLAYING")return;
  if(goalsLog.length!==seenGoals){
    let g=goalsLog[goalsLog.length-1];seenGoals=goalsLog.length;
    if(g){if(currentEvent==="galette"&&!g.own){kings.clear();kings.add(g.team+g.scorer);showBanner("👑 "+g.scorer+(language==="fr"?" a la fève : c'est le roi !":" is the king!"),2.2)}if(currentEvent==="nouvelan"||currentEvent==="juillet")for(let i=0;i<6;i++)setTimeout(()=>firework(200+Math.random()*(W-400),110+Math.random()*190),i*300);if(currentEvent==="carnaval"||currentEvent==="noel")for(let i=0;i<120;i++)flakes.push({x:Math.random()*W,y:-Math.random()*200,v:2+Math.random()*3,r:2+Math.random()*3,c:e.colors[i%e.colors.length],w:Math.random()*6,once:true})}
  }
  if(selected&&eggs.length){let i=eggs.findIndex(q=>Math.hypot(q.x-selected.x,q.y-selected.y)<24);if(i>=0){eggs.splice(i,1);eggsFound++;selected.energy=100;tone(880,.12,"triangle",.04,1500);showBanner("🥚 "+eggsFound+"/6",.8)}}
  let snow=currentEvent==="noel",conf=currentEvent==="carnaval";
  if(currentEvent==="halloween"){ctx.fillStyle="rgba(14,4,40,.34)";ctx.fillRect(0,0,W,H);let n=performance.now();for(let i=0;i<6;i++){let x=((n*.05*(1+i*.13)+i*260)%(W+80))-40,y=110+i*62+Math.sin(n*.002+i)*24,f=Math.sin(n*.016+i)*6;ctx.fillStyle="#120a1f";ctx.beginPath();ctx.moveTo(x,y+4);ctx.quadraticCurveTo(x-8,y-6-f,x-18,y-f);ctx.quadraticCurveTo(x-9,y+1,x,y+7);ctx.quadraticCurveTo(x+9,y+1,x+18,y-f);ctx.quadraticCurveTo(x+8,y-6-f,x,y+4);ctx.fill()}}
  if(snow||conf)while(flakes.length<(snow?110:60))flakes.push({x:Math.random()*W,y:Math.random()*H,v:.7+Math.random()*1.3,r:1+Math.random()*2.1,c:snow?"#ffffff":e.colors[flakes.length%e.colors.length],w:Math.random()*6});
  for(let i=flakes.length-1;i>=0;i--){let q=flakes[i];q.y+=q.v;q.w+=.03;q.x+=Math.sin(q.w)*.6;if(q.y>H+5){if(q.once){flakes.splice(i,1);continue}q.y=-5;q.x=Math.random()*W}ctx.fillStyle=q.c;ctx.globalAlpha=.85;if(snow&&!q.once){ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);ctx.fill()}else ctx.fillRect(q.x,q.y,q.r*2.2,q.r*1.4)}
  for(let i=rockets.length-1;i>=0;i--){let q=rockets[i];q.x+=q.vx;q.y+=q.vy;q.vy+=.025;q.vx*=.985;if(--q.life<=0){rockets.splice(i,1);continue}ctx.globalAlpha=Math.min(1,q.life/40);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,2.4,0,Math.PI*2);ctx.fill()}
  ctx.globalAlpha=1;
}
