"use strict";

// Arbitre (V4.8) : présent dans les vrais matchs au stade, jamais en City (ni fautes ni cartons là-bas) ni à l'entraînement.
// Il suit le jeu sans jamais toucher le ballon ni les joueurs, et vient montrer lui-même le carton au fautif.
const referee={x:640,y:300,vx:0,vy:0,face:{x:0,y:1},stride:0,sx:1,sy:-1,card:null,look:null,lookKey:""};
const refereeOn=()=>arena!=="city"&&gameMode!=="training"&&(state==="PLAYING"||state==="PAUSED"||state==="END");
function resetReferee(){Object.assign(referee,{x:C.x+70,y:C.y-120,vx:0,vy:0,face:{x:0,y:1},sx:1,sy:-1,card:null})}
function refereeCard(p,red){referee.card={x:p.x,y:p.y,red,t:0}}
function refereeUpdate(dt){
  if(!refereeOn())return;let r=referee,k=r.card,tx,ty,near=30,max=3.7;
  if(phase==="PLAY"&&k)k=r.card=null;
  if(k){k.t+=dt;tx=k.x+(k.x<C.x?46:-46);ty=k.y+(k.y<F.y+90?34:-16);near=6;max=9}
  else if(phase==="ANTHEM"){r.vx=r.vy=0;return}
  else{
    // Il se place en diagonale, côté centre du terrain ; il ne change de côté que si le ballon a nettement bougé.
    if(Math.abs(ball.x-C.x)>90)r.sx=ball.x<C.x?1:-1;if(Math.abs(ball.y-C.y)>70)r.sy=ball.y<C.y?1:-1;
    tx=ball.x+r.sx*135;ty=ball.y+r.sy*95;
    let bx=r.x-ball.x,by=r.y-ball.y,d=Math.hypot(bx,by)||1;if(d<75){tx=r.x+bx/d*90;ty=r.y+by/d*90;max=4.8}
    for(let p of players()){let px=r.x-p.x,py=r.y-p.y,q=Math.hypot(px,py)||1;if(q<44){tx+=px/q*70;ty+=py/q*70}}
  }
  tx=clamp(tx,F.x+40,F.x+F.w-40);ty=clamp(ty,F.y+30,F.y+F.h-30);
  let dx=tx-r.x,dy=ty-r.y,d=Math.hypot(dx,dy)||1,v=d>near?Math.min(max,d*.07+.6):0;
  r.vx=lerp(r.vx,dx/d*v,Math.min(1,.16*dt));r.vy=lerp(r.vy,dy/d*v,Math.min(1,.16*dt));r.x+=r.vx*dt;r.y+=r.vy*dt;
  if(k)k.shown=k.shown||d<12||k.t>62;
  let s=Math.hypot(r.vx,r.vy);r.stride=(r.stride+s*dt*.085)%(Math.PI*2);r.face=k&&k.shown?{x:0,y:1}:s>.7?norm(r.vx,r.vy):norm(ball.x-r.x,ball.y-r.y);
}
// Maillot choisi pour ne ressembler à aucune des deux équipes ni aux gardiens.
function refereeLook(){
  let key=home.name+away.name;if(referee.lookKey!==key){referee.lookKey=key;let used=[home,away].flatMap(t=>[hex6(t.kit[1]),keeperColor(t)]),gap=c=>Math.min(...used.map(u=>colorGap(c,u))),shirt=["#17191d","#e8f01c","#ff4fa0","#19c6d8"].map((c,i)=>[c,gap(c)-i*8]).sort((a,b)=>b[1]-a[1])[0][0];
    referee.look={shirt,shorts:"#101215",socks:"#101215",trim:shirt==="#17191d"?"#e8f01c":"#101215",pattern:"",patternColor:"#fff",skin:skin(4),hair:hair(2),hairStyle:1,boots:"#15181d",name:"",no:"",gk:false,numberColor:"#fff",numberEdge:"#000"}}
  referee.look.hat=eventHat({team:{id:"ref"},playerName:"ref"});return referee.look;
}
function drawReferee(){
  let r=referee,x=r.x,y=r.y,fx=r.face.x,fy=r.face.y,show=r.card&&r.card.shown,view=show?0:Math.abs(fx)>.5?1:fy<0?2:0;
  ctx.fillStyle="rgba(0,14,6,.20)";ctx.beginPath();ctx.ellipse(x+9,y+5,19,5.5,-.22,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="rgba(0,14,6,.36)";ctx.beginPath();ctx.ellipse(x+1,y+8,10.5,4,0,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.translate(x,y+8);drawFootballer(ctx,refereeLook(),{view,flip:view===1&&fx<0,run:show?0:clamp(Math.hypot(r.vx,r.vy)/3.2,0,1),phase:r.stride,card:show?(r.card.red?"#e3262b":"#ffd400"):""});ctx.restore();
}
