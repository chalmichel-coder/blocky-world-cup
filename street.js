"use strict";

// Vue « Street » (V4.3) : caméra basse au bord du terrain, qui suit le ballon, façon foot de rue.
// Seul le dessin change : le jeu, les commandes et les règles restent identiques dans les deux vues.
let viewMode="classic",labelFix=1;
const streetGround=document.createElement("canvas"),streetBack=document.createElement("canvas"),street={x:640,y:364,cx:640,camY:900,f:1000,hc:230,hz:15,groundKey:"",backKey:""};
const STREET_WALL=70;

function setView(mode){viewMode=mode==="street"?"street":"classic";street.x=ball.x;street.y=ball.y;savePreference("bwc-view",viewMode);updateViewButton()}
function toggleView(){setView(viewMode==="street"?"classic":"street");showBanner(viewMode==="street"?(language==="fr"?"🎥 Vue Street":"🎥 Street view"):(language==="fr"?"🎥 Vue classique":"🎥 Classic view"),.9);tone(viewMode==="street"?760:420,.08,"sine",.02,viewMode==="street"?1100:300)}
function updateViewButton(){let b=$("viewBtn");if(!b)return;b.textContent=language==="fr"?"VUE":"VIEW";b.title=language==="fr"?"Changer de vue (V)":"Change view (V)";b.setAttribute("aria-label",b.title);b.setAttribute("aria-pressed",viewMode==="street")}

// Le sol vu de dessus, sans tribunes ni buts : la caméra le met ensuite en perspective.
function buildStreetGround(){
  let r=renderScale>1?2:1.5,keep=ctx;streetGround.width=W*r;streetGround.height=H*r;
  let c=streetGround.getContext("2d");c.setTransform(r,0,0,r,0,0);
  let rnd=seededRandom(9),pc=PITCH_COLORS[pitchColor]||PITCH_COLORS.green;
  c.fillStyle=arena==="city"?"#4b4f55":"#3d4348";c.fillRect(0,0,W,H);
  for(let i=0;i<9000;i++){c.fillStyle=rnd()<.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.09)";c.fillRect(rnd()*W,rnd()*H,1.6,1.6)}
  ctx=c;try{drawTurf(pc);lines();drawTurfOverLines(pc)}finally{ctx=keep}
}
// Le décor du fond : tribunes et projecteurs au stade, immeubles, grillage et mur peint en City.
const BACK_X=-400,BACK_W=2080,BACK_H=250;
function buildStreetBack(){
  streetBack.width=BACK_W;streetBack.height=BACK_H;let c=streetBack.getContext("2d"),rnd=seededRandom(31),wall=34;
  if(arena==="city"){
    let g=c.createLinearGradient(0,0,0,BACK_H);g.addColorStop(0,"#1c2350");g.addColorStop(.55,"#a4517a");g.addColorStop(1,"#f2a35e");c.fillStyle=g;c.fillRect(0,0,BACK_W,BACK_H);
    for(let x=0;x<BACK_W;){let w=70+rnd()*90,h=90+rnd()*120,y=BACK_H-h;c.fillStyle=["#222a3d","#2b3148","#33304a","#1d2536"][Math.floor(rnd()*4)];c.fillRect(x,y,w,h);for(let wy=y+9;wy<BACK_H-wall-10;wy+=15)for(let wx=x+8;wx<x+w-9;wx+=14){c.fillStyle=rnd()<.42?"#ffd98a":"#141a29";c.fillRect(wx,wy,7,9)}x+=w+rnd()*8}
    c.strokeStyle="rgba(205,215,225,.34)";c.lineWidth=1;c.beginPath();for(let x=-80;x<BACK_W;x+=9){c.moveTo(x,BACK_H-wall);c.lineTo(x+62,BACK_H-wall-62);c.moveTo(x+62,BACK_H-wall);c.lineTo(x,BACK_H-wall-62)}c.stroke();
    c.fillStyle="#9aa6b2";for(let x=0;x<BACK_W;x+=130)c.fillRect(x,BACK_H-wall-66,4,66);c.fillRect(0,BACK_H-wall-66,BACK_W,3);
    c.fillStyle="#8d4a38";c.fillRect(0,BACK_H-wall,BACK_W,wall);c.strokeStyle="rgba(40,16,10,.45)";c.beginPath();for(let r=0,y=BACK_H-wall;y<BACK_H;y+=7,r++){c.moveTo(0,y);c.lineTo(BACK_W,y);for(let x=(r%2)*9;x<BACK_W;x+=18){c.moveTo(x,y);c.lineTo(x,y+7)}}c.stroke();
    c.font="italic 900 27px 'Arial Black',Arial";c.textAlign="center";c.lineWidth=5;c.lineJoin="round";["BLOCKY CITY","STREET","OLÉ !","GOAL!","FAIR PLAY","FOOT DE RUE","BLOCKY CITY"].forEach((w,i)=>{let x=160+i*295,y=BACK_H-7;c.strokeStyle="#10131c";c.strokeText(w,x,y);c.fillStyle=["#ffd23f","#43d9ff","#ff5fa2","#8dff6a","#ff9b3d","#c58bff","#ffd23f"][i];c.fillText(w,x,y)});
  }else{
    let g=c.createLinearGradient(0,0,0,BACK_H);g.addColorStop(0,"#0b1c33");g.addColorStop(1,"#2d5677");c.fillStyle=g;c.fillRect(0,0,BACK_W,BACK_H);
    for(let r=0;r<13;r++){let y=62+r*12;c.fillStyle=r%2?"#2b3c49":"#22323e";c.fillRect(0,y,BACK_W,12);for(let x=(r%2)*6;x<BACK_W;x+=12){if(rnd()<.07)continue;let col=rnd()<.55?["#28a1d5","#e14b45","#f0c54a","#4eb679","#d9dfe3","#8c63b8"][Math.floor(rnd()*6)]:"#33424f";c.fillStyle=col;c.beginPath();c.ellipse(x+5,y+9,4.4,4.6,0,Math.PI,0);c.fill();c.fillStyle=["#efc29d","#b87a54","#7d4d36","#e4aa7f"][Math.floor(rnd()*4)];c.beginPath();c.arc(x+5,y+3,2.5,0,Math.PI*2);c.fill()}}
    c.fillStyle="#16242f";c.fillRect(0,52,BACK_W,10);for(let x=120;x<BACK_W;x+=300){let l=c.createRadialGradient(x,30,2,x,30,70);l.addColorStop(0,"rgba(255,255,255,.95)");l.addColorStop(.2,"rgba(217,244,255,.45)");l.addColorStop(1,"rgba(217,244,255,0)");c.fillStyle=l;c.fillRect(x-70,0,140,100);c.fillStyle="#fff";for(let k=-2;k<3;k++)c.fillRect(x+k*11-4,25,8,9)}
    ["BLOCKY CUP 26","PLAY TOGETHER","FAIR PLAY","WORLD STADIUM","NEXT MATCH","FOOTBALL 2010","BLOCKY CUP 26","FAIR PLAY"].forEach((w,i)=>{c.fillStyle=i%2?"#0b6f9f":"#123b74";c.fillRect(i*260,BACK_H-wall,258,wall);c.fillStyle="#fff";c.font="900 19px 'Segoe UI',Arial";c.textAlign="center";c.fillText(w,i*260+129,BACK_H-10)});
  }
}
// Point du terrain (X, Y, hauteur Z) → écran
function streetPoint(X,Y,Z=0){let s=street.f/Math.max(60,street.camY-Y);return{x:W/2+(X-street.cx)*s,y:street.hz+(street.hc-Z)*s,s}}
function streetPoly(points,fill,stroke,width){ctx.beginPath();points.forEach((q,i)=>{let a=streetPoint(...q);i?ctx.lineTo(a.x,a.y):ctx.moveTo(a.x,a.y)});if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}

function streetGoal(x,far){
  let left=x<C.x,back=left?x-F.depth:x+F.depth,top=C.y-F.mouth/2,bottom=C.y+F.mouth/2,Zf=82,Zb=60,net=(a,b,n)=>{ctx.beginPath();for(let i=0;i<=n;i++){let t=i/n,p=a.map((q,k)=>streetPoint(q[0]+(b[k][0]-q[0])*t,q[1]+(b[k][1]-q[1])*t,q[2]+(b[k][2]-q[2])*t));ctx.moveTo(p[0].x,p[0].y);ctx.lineTo(p[1].x,p[1].y)}ctx.strokeStyle="rgba(240,250,255,.42)";ctx.lineWidth=1.2;ctx.stroke()};
  let side=y=>{net([[x,y,0],[back,y,0]],[[x,y,Zf],[back,y,Zb]],7);net([[x,y,0],[x,y,Zf]],[[back,y,0],[back,y,Zb]],5)},post=y=>{let s=streetPoint(x,y).s;ctx.lineCap="round";streetPoly([[x,y,0],[x,y,Zf]],null,"#fff",4*s);streetPoly([[x,y,Zf],[back,y,Zb],[back,y,0]],null,"#cfd9df",1.8*s)};
  if(far){
    side(top);net([[back,top,0],[back,top,Zb]],[[back,bottom,0],[back,bottom,Zb]],16);net([[back,top,0],[back,bottom,0]],[[back,top,Zb],[back,bottom,Zb]],6);net([[x,top,Zf],[back,top,Zb]],[[x,bottom,Zf],[back,bottom,Zb]],16);post(top);
    streetPoly([[x,top,Zf],[x,bottom,Zf]],null,"#fff",4*streetPoint(x,C.y).s);
  }else{side(bottom);post(bottom)}
  ctx.lineCap="butt";
}

function renderStreet(){
  let gKey=[pitchColor,arena,renderScale].join(),k=portraitMode&&deviceProfile!=="desktop"?1.02:1.85,D=560;
  if(street.groundKey!==gKey){street.groundKey=gKey;buildStreetGround()}if(street.backKey!==arena){street.backKey=arena;buildStreetBack()}
  // La caméra suit surtout le ballon, un peu le joueur contrôlé.
  let tx=selected?ball.x*.68+selected.x*.32:ball.x,ty=selected?ball.y*.68+selected.y*.32:ball.y;street.x=lerp(street.x,tx,.09);street.y=lerp(street.y,ty,.07);
  street.f=k*D;street.hc=425/k;street.camY=clamp(street.y,240,470)+D;street.cx=clamp(street.x,F.x+170,F.x+F.w-170);
  // Fond
  let far=streetPoint(0,STREET_WALL),bs=far.s*.95;ctx.fillStyle=arena==="city"?"#1c2350":"#0b1c33";ctx.fillRect(0,0,W,H);
  let bx=W/2+(BACK_X-street.cx)*far.s,bw=BACK_W*far.s,bh=BACK_H*bs;ctx.drawImage(streetBack,bx,far.y-bh,bw,bh+1);
  // Sol, bande par bande
  let r=streetGround.width/W;ctx.fillStyle=arena==="city"?"#4b4f55":"#3d4348";ctx.fillRect(0,far.y,W,H-far.y);
  for(let sy=Math.floor(far.y);sy<H;sy+=2){let s=(sy+1-street.hz)/street.hc,Y=street.camY-street.f/s,s2=(sy+3-street.hz)/street.hc,h=Math.max(.3,street.camY-street.f/s2-Y);if(Y<STREET_WALL||Y+h>=H)continue;let sw=W/s;ctx.drawImage(streetGround,(street.cx-sw/2)*r,Y*r,sw*r,h*r,0,sy,W,2.6)}
  // Murets derrière les buts
  for(let x of [F.x-F.depth-34,F.x+F.w+F.depth+34])streetPoly([[x,STREET_WALL,0],[x,H-20,0],[x,H-20,30],[x,STREET_WALL,30]],arena==="city"?"#6e3a2d":"#123b74","#ffffff30",2);
  let at=(X,Y,draw)=>{let p=streetPoint(X,Y+8),z=p.s*.94;ctx.save();ctx.translate(p.x,p.y);ctx.scale(z,z);ctx.translate(-X,-Y-8);labelFix=1.3/z;draw();labelFix=1;ctx.restore()};
  let all=players().map(p=>({y:p.y,draw:()=>at(p.x,p.y,()=>drawPlayer(p))}));all.push({y:ball.y,draw:()=>at(ball.x,ball.y,drawBall)});if(refereeOn())all.push({y:referee.y,draw:()=>at(referee.x,referee.y,drawReferee)});
  for(let x of [F.x,F.x+F.w]){all.push({y:C.y-F.mouth/2-8,draw:()=>streetGoal(x,true)});all.push({y:C.y+F.mouth/2-8,draw:()=>streetGoal(x,false)})}
  for(let e of eventItems())all.push({y:e.y,draw:()=>at(e.x,e.y,()=>drawEventItem(e))});
  all.sort((a,b)=>a.y-b.y).forEach(e=>e.draw());
  for(let p of particles){let q=streetPoint(p.x,p.y,10);ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.fillStyle=p.color;ctx.fillRect(q.x,q.y,p.size*q.s,p.size*q.s)}ctx.globalAlpha=1;
}
