"use strict";

// Dessin réaliste de la pelouse et des joueurs (V4.3).
// Chargé avant le script principal : les fonctions utilisent ses variables (F, C, W, H, home, away…) au moment du dessin.

// Motifs de maillot (« motif:couleur » si ce n'est pas la couleur d'accent) ; sans motif, le maillot est uni avec col et bords dans la couleur d'accent.
window.BWC_PATTERNS={
"Argentine":"stripes","Croatie":"checks","Paraguay":"stripes","Pérou":"sash",
"Arsenal":"sleeves:#ffffff","Aston Villa":"sleeves:#95bfe5","Atlético de Madrid":"stripes","FC Barcelone":"stripes:#004d98","Club Bruges":"stripes",
"Fenerbahçe":"stripes","Feyenoord":"halves","Galatasaray":"halves","Inter Milan":"stripes:#000000","Paris Saint-Germain":"band",
"FC Porto":"stripes","PSV Eindhoven":"stripes","Real Betis":"stripes","Chakhtar Donetsk":"stripes","Slavia Prague":"halves",
"Sporting CP":"hoops","VfB Stuttgart":"chest",
"AS Monaco":"diagonal","OGC Nice":"stripes","Angers SCO":"stripes",
"École Raspail":"raspail:#ffffff"
};

// ---------- Pelouse ----------
function seededRandom(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}

function drawTurf(pair){
  const rnd=seededRandom(2026),city=arena==="city",m=city?0:46,top=city?0:3,x0=F.x-m,y0=F.y-top,w=F.w+2*m,h=F.h+2*top,natural=pitchColor==="green";
  ctx.save();ctx.beginPath();ctx.rect(x0,y0,w,h);ctx.clip();
  ctx.fillStyle=mix(pair[0],"#000000",.12);ctx.fillRect(x0,y0,w,h);
  // Bandes de tonte : l'herbe couchée dans un sens puis dans l'autre, avec des bords doux.
  const bands=16,bw=F.w/bands;
  for(let i=0;i<bands;i++){
    let g=ctx.createLinearGradient(F.x+i*bw,0,F.x+(i+1)*bw,0),a=pair[i%2],b=mix(a,pair[1-i%2],.42);
    g.addColorStop(0,b);g.addColorStop(.1,a);g.addColorStop(.9,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(F.x+i*bw-.5,F.y,bw+1,F.h);
  }
  for(let j=0;j<8;j+=2){ctx.fillStyle="rgba(0,0,0,.045)";ctx.fillRect(F.x,F.y+j*F.h/8,F.w,F.h/8)}
  // Nuances naturelles : zones un peu plus sèches, un peu plus denses.
  for(let i=0;i<120;i++){
    let x=x0+rnd()*w,y=y0+rnd()*h,r=30+rnd()*95,g=ctx.createRadialGradient(x,y,0,x,y,r),c=rnd()<.5?(natural?"214,214,96":"255,255,255"):"0,20,6";
    g.addColorStop(0,"rgba("+c+","+(.035+rnd()*.05)+")");g.addColorStop(1,"rgba("+c+",0)");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  // Usure devant les buts, au rond central et aux points de penalty.
  const wear=(cx,cy,rx,ry,n,al)=>{for(let i=0;i<n;i++){let a=rnd()*Math.PI*2,d=Math.sqrt(rnd()),x=cx+Math.cos(a)*d*rx,y=cy+Math.sin(a)*d*ry,r=5+rnd()*13,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba(132,104,58,"+al*(1-d*.6)+")");g.addColorStop(1,"rgba(132,104,58,0)");ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}};
  if(!city){wear(F.x+24,C.y,26,62,60,.17);wear(F.x+F.w-24,C.y,26,62,60,.17);wear(C.x,C.y,24,16,24,.12);wear(F.x+105,C.y,14,10,14,.13);wear(F.x+F.w-105,C.y,14,10,14,.13)}
  // Brins d'herbe, du plus sombre au plus clair.
  const blades=[["rgba(0,28,8,.20)",15000,3.4],["rgba(0,40,12,.13)",15000,2.6],[natural?"rgba(176,214,92,.17)":"rgba(255,255,255,.12)",15000,2.8],[natural?"rgba(226,240,150,.13)":"rgba(255,255,255,.10)",7000,2.2]];
  for(let [color,n,len] of blades){
    ctx.strokeStyle=color;ctx.lineWidth=.8;ctx.beginPath();
    for(let i=0;i<n;i++){let x=x0+rnd()*w,y=y0+rnd()*h,l=len*(.6+rnd()*.8),lean=(Math.floor((x-F.x)/bw)%2?1:-1)*(.3+rnd()*.9);ctx.moveTo(x,y);ctx.lineTo(x+lean,y-l)}
    ctx.stroke();
  }
  ctx.restore();
}
// Quelques brins repassent sur la peinture blanche : les lignes ont l'air tracées dans l'herbe.
function drawTurfOverLines(pair){
  const rnd=seededRandom(77),tuft=(x,y)=>{ctx.moveTo(x,y);ctx.lineTo(x+(rnd()-.5)*1.6,y-1.5-rnd()*1.8)},j=()=>(rnd()-.5)*4;
  ctx.save();ctx.globalAlpha=.38;ctx.strokeStyle=mix(pair[0],"#102408",.15);ctx.lineWidth=.8;ctx.beginPath();
  const line=(x1,y1,x2,y2)=>{let n=Math.hypot(x2-x1,y2-y1)*.3;for(let i=0;i<n;i++){let t=rnd();tuft(x1+(x2-x1)*t+j(),y1+(y2-y1)*t+j())}},box=(x,y,w,h)=>{line(x,y,x+w,y);line(x,y+h,x+w,y+h);line(x,y,x,y+h);line(x+w,y,x+w,y+h)};
  box(F.x,F.y,F.w,F.h);line(C.x,F.y,C.x,F.y+F.h);box(F.x,C.y-143,154,286);box(F.x+F.w-154,C.y-143,154,286);box(F.x,C.y-84,66,168);box(F.x+F.w-66,C.y-84,66,168);
  for(let i=0;i<140;i++){let a=rnd()*Math.PI*2;tuft(C.x+Math.cos(a)*72+j()*.6,C.y+Math.sin(a)*72+j()*.6)}
  ctx.stroke();ctx.restore();
}

// ---------- Joueurs ----------
function nameHash(s){let h=7;for(let c of String(s||""))h=(h*31+c.charCodeAt(0))>>>0;return h}
function colorGap(a,b){let A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);return Math.abs((A>>16&255)-(B>>16&255))+Math.abs((A>>8&255)-(B>>8&255))+Math.abs((A&255)-(B&255))}
const hex6=c=>c.length===4?"#"+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c;
// Comme dans un vrai match, chaque gardien a une couleur différente des deux équipes et de l'autre gardien.
function keeperColor(tm){
  let key=home.name+"|"+away.name+"|"+pitchColor;
  if(keeperColor.key!==key){
    let pick=used=>["#f4d21f","#ff7a1a","#8f4fd6","#22262d","#19b8c4","#e84393"].sort((a,b)=>Math.min(...used.map(u=>colorGap(b,u)))-Math.min(...used.map(u=>colorGap(a,u))))[0],used=[home.kit[1],away.kit[1],...PITCH_COLORS[pitchColor]].map(hex6),h=pick(used),a=pick(used.concat(h));
    keeperColor.key=key;keeperColor.home=h;keeperColor.away=a;
  }
  return keeperColor[tm.id]||"#f4d21f";
}

function limb(c,x1,y1,x2,y2,w,color){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function shade(hex,t){return t<0?mix(hex6(hex),"#000000",-t):mix(hex6(hex),"#ffffff",t)}

function shirtPattern(c,look,view){
  c.fillStyle=look.patternColor;
  switch(look.pattern){
    case"stripes":for(let x of [-7.6,-1.6,4.4])c.fillRect(x,-45,3.2,24);break;
    // Maillot de l'école : grand T blanc devant, bande blanche pour le nom derrière.
    case"raspail":if(view===2)c.fillRect(-12,-41.6,24,4.6);else{c.fillRect(-12,-41,24,5.4);c.fillRect(-2.6,-41,5.2,20)}break;
    case"hoops":for(let y of [-41,-34,-27])c.fillRect(-12,y,24,3.4);break;
    case"band":c.fillRect(-2.6,-45,5.2,24);break;
    case"halves":c.fillRect(0,-45,12,24);break;
    case"chest":c.fillRect(-12,-37,24,3.6);break;
    case"diagonal":c.beginPath();c.moveTo(-12,-24);c.lineTo(12,-46);c.lineTo(12,-20);c.lineTo(-12,-20);c.fill();break;
    case"sash":c.beginPath();c.moveTo(-10,-44);c.lineTo(-5,-44);c.lineTo(10,-26);c.lineTo(10,-21);c.closePath();c.fill();break;
    case"checks":for(let r=0;r<6;r++)for(let q=0;q<6;q++)if((r+q)%2)c.fillRect(-12+q*4,-45+r*4,4,4);break;
  }
}

function drawLeg(c,look,hx,hy,kx,ky,ax,ay,dir,far){
  let d=far?-.22:0,skinC=shade(look.skin,d),sock=shade(look.socks,d),shorts=shade(look.shorts,d);
  limb(c,hx,hy,kx,ky,5.8,skinC);
  let sx=kx+(ax-kx)*.18,sy=ky+(ay-ky)*.18;limb(c,kx,ky,sx,sy,4.7,skinC);limb(c,sx,sy,ax,ay,4.7,sock);
  c.lineCap="butt";limb(c,sx,sy,sx+(ax-sx)*.2,sy+(ay-sy)*.2,4.9,shade(look.trim,d));c.lineCap="round";
  limb(c,hx,hy,hx+(kx-hx)*.62,hy+(ky-hy)*.62,8.2,shorts);
  // Chaussure et semelle
  c.fillStyle=far?"#0c0f13":look.boots;c.beginPath();
  if(dir)c.ellipse(ax+dir*1.7,ay+1.6,4.3,2.1,0,0,Math.PI*2);else c.ellipse(ax,ay+1.6,2.8,2.5,0,0,Math.PI*2);
  c.fill();
}
function drawArm(c,look,x1,y1,x2,y2,x3,y3,far){
  let d=far?-.2:0,skinC=shade(look.skin,d),sleeve=shade(look.pattern==="sleeves"?look.patternColor:look.shirt,d);
  limb(c,x1,y1,x2,y2,4,skinC);limb(c,x2,y2,x3,y3,look.gk?4.4:3.5,look.gk?sleeve:skinC);
  let t=look.gk?1:.78,ex=x1+(x2-x1)*t,ey=y1+(y2-y1)*t;limb(c,x1,y1,ex,ey,5.8,sleeve);
  if(!look.gk&&look.pattern==="raspail"){c.lineCap="butt";limb(c,x1+(x2-x1)*.4,y1+(y2-y1)*.4,x1+(x2-x1)*.72,y1+(y2-y1)*.72,5.9,shade(look.patternColor,d));c.lineCap="round"}
  else if(!look.gk&&look.pattern!=="sleeves"){c.lineCap="butt";limb(c,ex,ey,ex+(x2-x1)*.2,ey+(y2-y1)*.2,5.8,shade(look.trim,d));c.lineCap="round"}
  c.fillStyle=look.gk?"#eef4f7":skinC;c.beginPath();c.arc(x3,y3,look.gk?3.1:2.1,0,Math.PI*2);c.fill();
}

function drawHead(c,look,view){drawFace(c,look,view);drawHat(c,look.hat,view===1?1:0)}
function drawFace(c,look,view){
  // view : 0 = face, 1 = profil (vers la droite), 2 = dos
  c.fillStyle=shade(look.skin,-.16);c.fillRect(-2.2,-46,4.4,5);
  let hx=view===1?1:0,hy=-50,s=look.hairStyle;
  if(s===3){c.fillStyle=shade(look.hair,-.15);c.beginPath();c.ellipse(hx-(view===1?2.4:0),hy+.6,view===1?4.2:6.3,5.6,0,0,Math.PI*2);c.fill()}
  if(s===2){c.fillStyle=look.hair;c.beginPath();c.arc(hx-(view===1?.8:0),hy-1.8,6.9,0,Math.PI*2);c.fill()}
  let g=c.createLinearGradient(hx-5,0,hx+5,0);g.addColorStop(0,shade(look.skin,view===1?-.14:.06));g.addColorStop(1,shade(look.skin,view===1?.06:-.16));
  c.fillStyle=g;c.beginPath();c.ellipse(hx,hy,view===1?4.7:4.6,6,0,0,Math.PI*2);c.fill();
  if(view===1){c.beginPath();c.moveTo(hx+4.2,hy-1);c.lineTo(hx+6,hy+1.3);c.lineTo(hx+4.2,hy+2);c.fill()}
  c.fillStyle=shade(look.skin,-.1);
  if(view!==1){c.beginPath();c.ellipse(-4.8,hy+.6,1,1.6,0,0,Math.PI*2);c.ellipse(4.8,hy+.6,1,1.6,0,0,Math.PI*2);c.fill()}
  // Cheveux
  c.fillStyle=look.hair;c.beginPath();
  if(view===2)c.ellipse(0,hy-.9,4.9,s===1?4.6:5.7,0,0,Math.PI*2);
  else if(view===1){c.moveTo(hx+4.6,hy-3);c.quadraticCurveTo(hx+3.6,hy-7.4,hx-.6,hy-7);c.quadraticCurveTo(hx-5.8,hy-6.4,hx-5.2,hy+(s===1?-1:2));c.lineTo(hx-2.6,hy+(s===1?-2:1));c.quadraticCurveTo(hx-1.4,hy-3.2,hx+4.6,hy-3)}
  else{c.moveTo(-4.9,hy-(s===1?2.4:.6));c.quadraticCurveTo(-5.4,hy-7.6,0,hy-7.2);c.quadraticCurveTo(5.4,hy-7.6,4.9,hy-(s===1?2.4:.6));c.quadraticCurveTo(3.8,hy-3.8,s===4?-2:0,hy-3.7);c.quadraticCurveTo(-3.8,hy-3.8,-4.9,hy-(s===1?2.4:.6))}
  c.fill();
  // Visage
  if(view===0){
    c.fillStyle="#fff";c.fillRect(-3,hy-.8,2.1,1.5);c.fillRect(.9,hy-.8,2.1,1.5);c.fillStyle="#1b1512";c.fillRect(-2.3,hy-.8,1.1,1.5);c.fillRect(1.3,hy-.8,1.1,1.5);
    c.fillStyle=shade(look.hair,-.1);c.fillRect(-3.2,hy-2.1,2.4,.7);c.fillRect(.8,hy-2.1,2.4,.7);
    c.fillStyle=shade(look.skin,-.22);c.fillRect(-.5,hy+.6,1.1,1.5);c.fillStyle="#8a4038";c.fillRect(-1.4,hy+3,2.8,.8);
  }else if(view===1){
    c.fillStyle="#fff";c.fillRect(hx+1.7,hy-.8,1.9,1.4);c.fillStyle="#1b1512";c.fillRect(hx+2.6,hy-.8,1,1.5);c.fillStyle=shade(look.hair,-.1);c.fillRect(hx+1.4,hy-2.1,2.5,.7);
    c.fillStyle="#8a4038";c.fillRect(hx+2.6,hy+3,1.8,.7);c.fillStyle=shade(look.skin,-.2);c.beginPath();c.ellipse(hx-1.2,hy+.7,1.1,1.6,0,0,Math.PI*2);c.fill();
  }
}

const PLAYER_SCALE=1.18;
// Dessine un footballeur, pieds en (0,0), environ 56 px de haut.
// pose : view (0 face, 1 profil, 2 dos), flip, run (0 à 1), phase, slide (tacle), stagger (déséquilibré)
function drawFootballer(c,look,pose){
  let {view,flip,run,phase}=pose,sin=Math.sin(phase),cos=Math.cos(phase);
  c.save();c.scale(PLAYER_SCALE,PLAYER_SCALE);c.lineCap="round";c.lineJoin="round";if(flip)c.scale(-1,1);
  if(pose.slide){c.translate(-9,-3);c.rotate(-.95)}else if(pose.stagger){c.rotate(view===1?-.22:.12)}
  let up=-Math.abs(cos)*1.6*run;
  if(view===1){
    let leg=(ph,far)=>{let th=Math.sin(ph)*.78*run+.03,kb=run*(.18+1.15*Math.max(0,Math.cos(ph)))+.06;if(pose.slide){th=far?.15:.75;kb=far?1.2:.02}
      let hy=-23+up,kx=Math.sin(th)*10,ky=hy+Math.cos(th)*10,ax=kx+Math.sin(th-kb)*9.6,ay=ky+Math.cos(th-kb)*9.6;drawLeg(c,look,far?.8:-.4,hy,kx,ky,ax,ay,1,far)};
    let arm=(ph,far)=>{if(pose.armsUp){let x=far?2:-2.4,y=-39.2;drawArm(c,look,x,y,x+1.5,-48.5,1.2+(far?1:0),-58,far);return}let a=Math.sin(ph)*.95*run,b=a+.25+1.25*run,x=far?2.4:-4.4,y=-39.2;drawArm(c,look,x,y,x+Math.sin(a)*7.6,y+Math.cos(a)*7.6,x+Math.sin(a)*7.6+Math.sin(b)*7.2,y+Math.cos(a)*7.6+Math.cos(b)*7.2,far)};
    let torso=()=>{c.save();c.translate(0,-23+up);c.rotate(run*.17);c.translate(0,23)};
    torso();arm(phase,true);c.restore();leg(phase+Math.PI,true);leg(phase,false);
    torso();drawTorso(c,look,view,flip);drawHead(c,look,view);arm(phase+Math.PI,false);c.restore();
  }else{
    let leg=s=>{let lift=Math.max(0,s*sin)*7*run,hx=s*3.3,hy=-23+up;drawLeg(c,look,hx,hy,s*(3.9+lift*.08),-13.2-lift*.55,s*3.8,-3.2-lift,0,false)};
    let arm=s=>{if(pose.card&&s>0){drawArm(c,look,8,-39.4,11.5,-49,12.5,-58.5,false);c.fillStyle=pose.card;c.fillRect(8.6,-71,8.4,11.5);c.strokeStyle="rgba(0,0,0,.55)";c.lineWidth=.8;c.strokeRect(8.6,-71,8.4,11.5);return}if(pose.armsUp){drawArm(c,look,s*8,-39.4,s*10.4,-49,s*4.6,-58.5,false);return}let sw=-s*sin*run,x=s*8;drawArm(c,look,x,-39.4,s*(10.8+run),-32.4-sw*1.5,s*(10.6-run*1.6),-25.6-run*3-sw*3.6,false)};
    if(sin>0){leg(-1);leg(1)}else{leg(1);leg(-1)}
    c.translate(0,up);arm(-1);arm(1);drawTorso(c,look,view,flip);drawHead(c,look,view);
  }
  c.restore();
}
function drawTorso(c,look,view,flip){
  let sh=view===1?6.6:8.8,wa=view===1?5.2:6.4;
  // Haut du short
  c.fillStyle=look.shorts;c.beginPath();c.moveTo(-wa,-25.5);c.lineTo(wa,-25.5);c.lineTo(wa+.8,-20);c.lineTo(-wa-.8,-20);c.fill();
  c.save();c.beginPath();c.moveTo(-sh+2.6,-43);c.lineTo(sh-2.6,-43);c.quadraticCurveTo(sh+.3,-42,sh,-38);c.quadraticCurveTo(wa+.6,-31,wa+.3,-23.4);c.quadraticCurveTo(0,-22.4,-wa-.3,-23.4);c.quadraticCurveTo(-wa-.6,-31,-sh,-38);c.quadraticCurveTo(-sh-.3,-42,-sh+2.6,-43);c.closePath();c.clip();
  c.fillStyle=look.shirt;c.fillRect(-12,-46,24,26);shirtPattern(c,look,view);
  let g=c.createLinearGradient(-sh,0,sh,0);g.addColorStop(0,flip?"rgba(0,0,0,.26)":"rgba(255,255,255,.16)");g.addColorStop(.5,"rgba(0,0,0,0)");g.addColorStop(1,flip?"rgba(255,255,255,.16)":"rgba(0,0,0,.26)");c.fillStyle=g;c.fillRect(-12,-46,24,26);
  c.strokeStyle="rgba(0,0,0,.13)";c.lineWidth=.8;c.beginPath();c.moveTo(-wa,-28);c.quadraticCurveTo(-1,-26.4,2,-28.4);c.moveTo(wa,-31);c.quadraticCurveTo(3,-29.6,1,-30.6);c.stroke();
  c.restore();
  // Col
  c.strokeStyle=look.trim;c.lineWidth=1.5;c.beginPath();if(view===2){c.moveTo(-2.8,-43);c.lineTo(2.8,-43)}else{c.moveTo(-2.9,-43.2);c.lineTo(view===1?1:0,-40.6);c.lineTo(2.9,-43.2)}c.stroke();
  // Numéro, toujours lisible (cerné si le maillot a un motif)
  c.save();if(flip)c.scale(-1,1);
  let nx=view===1?(flip?-1.6:1.6):0,size=view===2?11:view===1?8.2:8.6,y=view===2?-29.6:-30.6,busy=/stripes|checks|hoops|band|halves|diagonal|sash|chest/.test(look.pattern||"");
  if(look.pattern==="raspail"&&view!==2){size=6.4;nx=4.9;y=-28.6}
  if(look.pattern==="raspail"&&view===2){c.font="900 3.9px 'Segoe UI',Arial,sans-serif";c.textAlign="center";c.fillStyle="#b07d0c";c.fillText(look.name,0,-37.9,14);y=-27.4;size=11.5}
  c.font="900 "+size+"px 'Segoe UI',Arial,sans-serif";c.textAlign="center";c.fillStyle=look.numberColor;
  if(busy){c.strokeStyle=look.numberEdge;c.lineWidth=2.4;c.strokeText(look.no,nx,y)}
  c.fillText(look.no,nx,y);c.restore();
}

function playerLook(p){
  let k=p.team.kit.map((v,i)=>i?hex6(v):v),gk=p.role==="GK",h=nameHash(p.playerName),shirt=gk?keeperColor(p.team):k[1],number=contrast(shirt),[motif="",motifColor]=(window.BWC_PATTERNS[p.team.name]||"").split(":");
  return{shirt,shorts:gk?shade(shirt,-.45):k[2],socks:gk?shirt:k[3],trim:gk?shade(shirt,-.5):(colorGap(k[4],shirt)<60?(colorGap(k[2],shirt)<60?shade(shirt,contrast(shirt)==="#fff"?.45:-.3):k[2]):k[4]),
    pattern:gk?"":motif,patternColor:motifColor||k[4],skin:skin(p.no),hair:hair(p.no+h%4),hairStyle:h%5,boots:["#15181d","#f3f5f7","#ff5a1f","#d7ff2e","#2bb6ff"][(h>>>3)%5],
    name:String(p.playerName).toUpperCase(),no:p.shirtNo||p.no,hat:eventHat(p),gk,numberColor:motif==="raspail"&&!gk?"#c40d1e":number,numberEdge:number==="#fff"?"#10202c":"#ffffff"};
}

function drawPlayer(p){
  let active=p===selected&&state==="PLAYING",speed=Math.hypot(p.vx,p.vy),x=p.x,y=p.y,gk=p.role==="GK";
  // La foulée avance avec la distance parcourue : les pieds ne patinent pas.
  let moved=p.drawnX===undefined?0:Math.hypot(x-p.drawnX,y-p.drawnY);p.drawnX=x;p.drawnY=y;if(moved<20)p.stride=((p.stride||0)+moved*.085)%(Math.PI*2);
  let run=clamp(speed/3.2,0,1),fx=p.face.x,fy=p.face.y,slide=p.tackle>0,view=slide||Math.abs(fx)>.5?1:fy<0?2:0;
  // Ombre portée des projecteurs
  ctx.fillStyle="rgba(0,14,6,.20)";ctx.beginPath();ctx.ellipse(x+9,y+5,19,5.5,-.22,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="rgba(0,14,6,.36)";ctx.beginPath();ctx.ellipse(x+1,y+8,10.5,4,0,0,Math.PI*2);ctx.fill();
  if(active){let col=gk?"#d7a7ff":"#9cff65";ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y+8,22+Math.sin(performance.now()*.008)*2,11,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-66);ctx.lineTo(x-6,y-74);ctx.lineTo(x+6,y-74);ctx.fill()}
  ctx.save();ctx.translate(x,y+8);drawFootballer(ctx,playerLook(p),{view,flip:view===1&&fx<0,run:slide?1:run,phase:p.stride||0,slide,stagger:p.stun>0,armsUp:p.armsUp>0});ctx.restore();
  // Touche : le coéquipier visé est entouré en jaune.
  if(throwIn&&throwIn.taker===selected&&selected.team===home&&!charging&&passTarget(selected,false)===p){ctx.strokeStyle="#ffd834";ctx.lineWidth=3;ctx.setLineDash([7,5]);ctx.beginPath();ctx.ellipse(x,y+8,24,12,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}
  let up=p.armsUp>0?16:0;ctx.save();ctx.translate(0,-up);if(labelFix!==1){ctx.translate(x,y-72);ctx.scale(labelFix,labelFix);ctx.translate(-x,-y+72)}
  let label=shortPlayerName(p.playerName,p.team.name);ctx.font="1000 11px Segoe UI";ctx.textAlign="center";let labelWidth=Math.min(104,ctx.measureText(label).width+16),labelY=Math.round(y-93),lx=Math.round(x);
  ctx.fillStyle=active?(gk?"#392472f2":"#193c10f2"):"#06131df0";ctx.fillRect(lx-labelWidth/2,labelY,labelWidth,18);ctx.strokeStyle=active?"#ffffffc9":"#65cce58c";ctx.lineWidth=1;ctx.strokeRect(lx-labelWidth/2+.5,labelY+.5,labelWidth-1,17);
  ctx.fillStyle=active?(gk?"#f1ddff":"#d9ff74"):"#fff";ctx.fillText(label,lx,labelY+13);
  if(p.yellow){ctx.fillStyle=p.red?"#e3262b":"#ffd400";ctx.fillRect(lx+labelWidth/2+3,labelY+1,10,15);ctx.strokeStyle="#5a4300";ctx.strokeRect(lx+labelWidth/2+3.5,labelY+1.5,9,14)}ctx.textAlign="left";ctx.restore();
}
