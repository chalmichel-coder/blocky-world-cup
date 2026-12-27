"use strict";

// Dribbles façon foot de rue (V4.7). On les lance avec le joystick droit de la manette, le joystick ★ du téléphone ou la touche H.
// Vers l'avant : petit pont · sur le côté : passement de jambes (virgule en sprintant) · vers l'arrière : roulette · simple appui : au choix, dont le sombrero.
const TRICKS={
 pont:{dur:24,fr:"Petit pont",en:"Nutmeg"},passement:{dur:24,fr:"Passement de jambes",en:"Step-over"},virgule:{dur:20,fr:"Virgule",en:"Elastico"},
 roulette:{dur:27,fr:"Roulette",en:"Roulette"},sombrero:{dur:28,fr:"Sombrero",en:"Sombrero"}
};
const TRICK_AUTO=["sombrero","passement","roulette","pont","virgule"],TRICK_COST=9,TRICK_LUCK={easy:.95,medium:.86,hard:.74,ultra:.55};
let trickAsk=null,trickTurn=0;
function askTrick(x,y){trickAsk={x,y}}

function startTrick(p,ask){
  if(phase!=="PLAY"||p.trick||p.trickCool>0||ball.owner!==p||p.role==="GK"||goalKick||throwIn||p.stun>0||p.energy<TRICK_COST)return false;
  let f=norm(p.face.x,p.face.y),foes=other(p.team.id).players.filter(e=>e.role!=="GK"&&dist(e,p)<82&&norm(e.x-p.x,e.y-p.y).x*f.x+norm(e.x-p.x,e.y-p.y).y*f.y>-.35).sort((a,b)=>dist(a,p)-dist(b,p)),foe=foes[0];
  let m=Math.hypot(ask.x,ask.y),dot=m?(ask.x*f.x+ask.y*f.y)/m:0,cross=m?(f.x*ask.y-f.y*ask.x)/m:0,type,side;
  if(m){type=dot>.62?"pont":dot<-.62?"roulette":(keys.ShiftLeft||keys.ShiftRight)?"virgule":"passement";side=cross<0?-1:1}
  else type=TRICK_AUTO[trickTurn++%TRICK_AUTO.length];
  // Sans direction demandée, on part du côté libre : loin du défenseur, puis loin de la ligne.
  if(!m||type==="pont"||type==="roulette"){let c=foe?f.x*(foe.y-p.y)-f.y*(foe.x-p.x):0;side=Math.abs(c)>4?(c>0?-1:1):((p.y<C.y)===(f.x>0)?1:-1)}
  let s={x:-f.y*side,y:f.x*side},out=type==="passement"||type==="virgule"?norm(f.x*.62+s.x*.8,f.y*.62+s.y*.8):f;
  let beaten=0;for(let e of foes.slice(0,2))if(Math.random()<TRICK_LUCK[level]){e.stun=Math.max(e.stun,TRICKS[type].dur+16);e.vx*=.3;e.vy*=.3;beaten++;burst(e.x,e.y+4,"#ffffff",7,1)}
  p.trick={type,t:0,dur:TRICKS[type].dur,f,s,out,side};p.energy=Math.max(0,p.energy-TRICK_COST);charging=false;charge=0;
  p.team.stats.tricks++;p.team.stats.beaten+=beaten;
  showBanner((beaten?"✨ ":"")+TRICKS[type][language]+(beaten?" !":""),.75);tone(520,.09,"triangle",.035,980);setTimeout(()=>tone(780,.09,"triangle",.03,1400),80);burst(p.x,p.y,beaten?"#ffd834":"#bfe8ff",beaten?16:7,1.6);
  return true;
}
function trickUpdate(p,dt){
  let k=p.trick,f=k.f,s=k.s;k.t+=dt;let u=clamp(k.t/k.dur,0,1),fast=1,vx,vy,go=(a,b)=>{vx=f.x*a+s.x*b;vy=f.y*a+s.y*b},half=k.type==="virgule"?.4:.5;
  p.stride=((p.stride||0)+.42*dt)%(Math.PI*2);
  if(k.type==="pont"){go(4.9,25*Math.PI/k.dur*Math.cos(Math.PI*u));p.face=f}
  else if(k.type==="roulette"){go(3.8,20*Math.PI/k.dur*Math.cos(Math.PI*u));let a=Math.PI*2*u*k.side,c=Math.cos(a),n=Math.sin(a);p.face={x:f.x*c-f.y*n,y:f.x*n+f.y*c}}
  else if(k.type==="sombrero"){go(5.2,0);p.face=f}
  else if(u<half){go(k.type==="virgule"?2.4:1.7,-Math.sin(u/half*Math.PI*2)*1.4);p.face=f}
  else{vx=k.out.x*6.3;vy=k.out.y*6.3;p.face=k.out}
  p.vx=lerp(p.vx,vx,Math.min(1,.55*dt));p.vy=lerp(p.vy,vy,Math.min(1,.55*dt));
  // On peut enchaîner une passe ou un tir au milieu du geste, vers l'avant du dribble.
  let face=p.face;p.face=k.out;humanActions(p,dt);if(ball.owner!==p){p.trick=null;return}
  if(u>=1){p.trick=null;p.trickCool=16;return}p.face=face;
}
function trickBall(p,dt){
  let {type,f,s,out,dur,t}=p.trick,u=clamp(t/dur,0,1),arc=Math.sin(Math.PI*u),a=17,b=0,z=0,d=f;
  if(type==="pont"){a=17+arc*58;b=-25*arc}
  else if(type==="roulette"){a=11;b=-9*arc}
  else if(type==="sombrero"){a=17+arc*24;z=arc*74}
  else if(type==="virgule"&&u<.4){a=15;b=-15*Math.sin(u/.4*Math.PI/2)}
  else if(u>=(type==="virgule"?.4:.5))d=out;
  let q=Math.min(1,.62*dt);ball.x=lerp(ball.x,p.x+d.x*a+s.x*b,q);ball.y=lerp(ball.y,p.y+d.y*a+s.y*b,q);ball.z=z+1;ball.spin+=.12*dt;
}
// Deuxième joystick sur téléphone : on glisse dans une direction, ou on appuie simplement.
function bindTrickStick(){
  let el=$("trickBtn"),knob=$("trickKnob"),id=null,x=0,y=0,done=false,end=e=>{if(id!==e.pointerId)return;e.preventDefault();if(!done)askTrick(0,0);id=null;knob.style.transform=""};
  el.addEventListener("pointerdown",e=>{e.preventDefault();audioOn();id=e.pointerId;x=e.clientX;y=e.clientY;done=false;if(el.setPointerCapture)el.setPointerCapture(id)});
  el.addEventListener("pointermove",e=>{if(id!==e.pointerId)return;let dx=e.clientX-x,dy=e.clientY-y,d=Math.hypot(dx,dy),k=Math.min(1,16/(d||1));knob.style.transform="translate("+Math.round(dx*k)+"px,"+Math.round(dy*k)+"px)";if(!done&&d>15){done=true;askTrick(dx/d,dy/d)}});
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",e=>{if(id===e.pointerId){id=null;knob.style.transform=""}});
}
