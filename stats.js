"use strict";

// Statistiques gardées (V4.7) : enregistrées dans le navigateur de l'appareil, jamais envoyées sur Internet.
// « Sauvegarder » crée un fichier, « Récupérer » le relit (autre appareil, ou navigateur vidé).
const STATS_KEY="bwc-stats";
const STATS_TOTALS=["m","w","d","l","gf","ga","shots","on","passes","tackles","tricks","beaten","yellow","red","clean"];
let statsOpen=false,statsSaved=true;
const ST={
 fr:{tab:"📊 Stats",title:"Mes statistiques",tag:"Ma carrière",none:"Aucun match terminé pour l'instant. Joue un match jusqu'au bout et il s'ajoutera ici !",m:"Matchs",w:"Victoires",d:"Nuls",l:"Défaites",gf:"Buts marqués",ga:"Buts encaissés",on:"Tirs cadrés",passes:"Passes",tackles:"Tacles",tricks:"Dribbles",beaten:"Joueurs dribblés",clean:"Matchs sans but encaissé",cups:"Coupes gagnées",streak:"Meilleure série de victoires",big:"Plus large victoire",scorers:"Meilleurs buteurs",teams:"Mes équipes",last:"Derniers matchs",save:"💾 Sauvegarder",load:"📂 Récupérer",close:"Fermer",hint:"Gardé sur cet appareil",fail:"⚠️ Ce navigateur refuse d'enregistrer (navigation privée ?)",ask:"Remplacer les statistiques de cet appareil par celles du fichier ?",bad:"Ce fichier n'est pas une sauvegarde du jeu.",cup:"Coupe",goals:"buts",played:"J",res:{w:"V",d:"N",l:"D"}},
 en:{tab:"📊 Stats",title:"My stats",tag:"My career",none:"No finished match yet. Play a match to the end and it will show up here!",m:"Matches",w:"Wins",d:"Draws",l:"Losses",gf:"Goals scored",ga:"Goals conceded",on:"Shots on target",passes:"Passes",tackles:"Tackles",tricks:"Skill moves",beaten:"Players beaten",clean:"Clean sheets",cups:"Cups won",streak:"Best winning streak",big:"Biggest win",scorers:"Top scorers",teams:"My teams",last:"Latest matches",save:"💾 Back up",load:"📂 Restore",close:"Close",hint:"Kept on this device",fail:"⚠️ This browser refuses to save (private browsing?)",ask:"Replace the stats on this device with the ones in the file?",bad:"This file is not a backup of the game.",cup:"Cup",goals:"goals",played:"P",res:{w:"W",d:"D",l:"L"}}
};
const st=k=>ST[language][k];
// Remet toujours les données au propre : un fichier abîmé ou modifié ne peut pas casser le jeu.
function cleanStats(raw){
  let o=raw&&typeof raw==="object"?raw:{},n=v=>Math.max(0,Math.min(1e9,Math.floor(Number(v)||0))),s=v=>String(v===undefined||v===null?"":v).slice(0,40),out={game:"blocky-world-cup",v:1,total:{},scorers:[],teams:[],last:[],streak:n(o.streak),run:n(o.run),cups:n(o.cups),big:null};
  for(let k of STATS_TOTALS)out.total[k]=n(o.total&&o.total[k]);
  let list=(a,max,f)=>Array.isArray(a)?a.filter(x=>x&&typeof x==="object").slice(0,max).map(f):[];
  let game=x=>({d:n(x.d*1),h:s(x.h),a:s(x.a),hs:n(x.hs),as:n(x.as),r:["w","d","l"].includes(x.r)?x.r:"d",cup:!!x.cup,pens:!!x.pens});
  out.scorers=list(o.scorers,400,x=>({p:s(x.p),t:s(x.t),g:n(x.g)}));out.teams=list(o.teams,300,x=>({t:s(x.t),m:n(x.m),w:n(x.w),gf:n(x.gf)}));
  out.last=list(o.last,30,x=>Object.assign(game(x),{d:Math.max(0,Math.min(8e15,Number(x.d)||0))}));if(o.big&&typeof o.big==="object")out.big=game(o.big);
  return out;
}
function readStats(){try{return cleanStats(JSON.parse(localStorage.getItem(STATS_KEY)||"null"))}catch(e){return cleanStats(null)}}
function writeStats(data){try{localStorage.setItem(STATS_KEY,JSON.stringify(data));statsSaved=true}catch(e){statsSaved=false}if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});return statsSaved}
// Appelé une seule fois, au coup de sifflet final (match rapide et Coupe ; ni entraînement ni match test).
function recordStats(won,pens){
  if(gameMode!=="quick"&&gameMode!=="cup")return;
  let data=readStats(),T=data.total,h=home.stats,tied=home.score===away.score,r=won?"w":tied&&!pens?"d":"l",name=home.name;
  T.m++;T[r]++;T.gf+=home.score;T.ga+=away.score;T.shots+=h.shots;T.on+=h.onTarget;T.passes+=h.passes;T.tackles+=h.tackles;T.tricks+=h.tricks;T.beaten+=h.beaten;T.yellow+=h.yellow;T.red+=h.red;if(!away.score)T.clean++;
  data.run=r==="w"?data.run+1:0;data.streak=Math.max(data.streak,data.run);
  for(let g of goalsLog)if(g.team==="home"&&!g.own){let e=data.scorers.find(x=>x.p===g.scorer&&x.t===name);e?e.g++:data.scorers.push({p:g.scorer,t:name,g:1})}
  data.scorers.sort((a,b)=>b.g-a.g);
  let tm=data.teams.find(x=>x.t===name);if(!tm)data.teams.push(tm={t:name,m:0,w:0,gf:0});tm.m++;if(r==="w")tm.w++;tm.gf+=home.score;data.teams.sort((a,b)=>b.m-a.m);
  let game={d:Date.now(),h:name,a:away.name,hs:home.score,as:away.score,r,cup:gameMode==="cup",pens:!!pens};data.last.unshift(game);
  if(r==="w"&&(!data.big||game.hs-game.as>data.big.hs-data.big.as))data.big=game;
  if(gameMode==="cup"&&cup&&cup.place===1)data.cups++;
  writeStats(cleanStats(data));
}
function renderStats(){
  let data=readStats(),T=data.total,E=escapeHTML,team=n=>countries[n]?teamTag(n):E(n),pct=(a,b)=>b?Math.round(a/b*100)+" %":"–",body=$("statsBody");
  $("statsTag").textContent=st("tag");$("statsTitle").textContent=st("title");$("statsHint").textContent=statsSaved?st("hint"):st("fail");for(let [id,k] of [["statsSave","save"],["statsLoad","load"],["statsClose","close"]])$(id).querySelector("span").textContent=st(k);$("statsSave").hidden=!T.m;
  if(!T.m){body.innerHTML='<p class="st-none">'+st("none")+'</p>';return}
  let tile=(v,k,small)=>'<div class="st-tile"><b>'+v+'</b><span>'+st(k)+(small?' <small>'+small+'</small>':'')+'</span></div>',line=g=>'<tr><td class="st-'+g.r+'">'+st("res")[g.r]+'</td><td class="team">'+team(g.h)+'</td><td><b>'+g.hs+" – "+g.as+'</b></td><td class="team">'+team(g.a)+'</td><td>'+(g.cup?"🏆 ":"")+new Date(g.d).toLocaleDateString(language==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"short"})+'</td></tr>';
  body.innerHTML='<div class="st-tiles">'+tile(T.m,"m")+tile(T.w,"w",pct(T.w,T.m))+tile(T.d,"d")+tile(T.l,"l")+tile(T.gf,"gf")+tile(T.ga,"ga")+tile(T.on,"on",pct(T.on,T.shots))+tile(T.passes,"passes")+tile(T.tackles,"tackles")+tile(T.tricks,"tricks")+tile(T.beaten,"beaten")+tile(T.clean,"clean")+tile(data.streak,"streak")+tile("🏆 "+data.cups,"cups")+(data.big?tile(data.big.hs+" – "+data.big.as,"big",E(countryLabel(data.big.a))):"")+'</div>'
  +'<div class="st-cols"><div class="gbox"><h3>⚽ '+st("scorers")+'</h3><table class="cup-table">'+data.scorers.slice(0,10).map((s,i)=>'<tr><td>'+(i+1)+'</td><td class="team">'+(countries[s.t]?flagTag(s.t):"")+" "+E(s.p)+'</td><td><b>'+s.g+'</b></td></tr>').join("")+'</table></div><div class="gbox"><h3>👕 '+st("teams")+'</h3><table class="cup-table"><tr><th></th><th>'+st("played")+'</th><th>'+st("res").w+'</th><th>⚽</th></tr>'+data.teams.slice(0,10).map(x=>'<tr><td class="team">'+team(x.t)+'</td><td>'+x.m+'</td><td>'+x.w+'</td><td>'+x.gf+'</td></tr>').join("")+'</table></div></div><div class="gbox"><h3>📅 '+st("last")+'</h3><table class="cup-table st-last">'+data.last.slice(0,15).map(line).join("")+'</table></div>';
}
function openStats(){statsOpen=true;closePickers();renderStats();$("statsBoard").classList.add("open");$("statsBody").scrollTop=0}
function closeStats(){statsOpen=false;$("statsBoard").classList.remove("open")}
function exportStats(){let a=document.createElement("a"),url=URL.createObjectURL(new Blob([JSON.stringify(readStats(),null,1)],{type:"application/json"}));a.href=url;a.download="blocky-world-cup-stats-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
function importStats(file){return file.text().then(text=>{let raw=null;try{raw=JSON.parse(text)}catch(e){}if(!raw||raw.game!=="blocky-world-cup"||!raw.total){$("statsHint").textContent=st("bad");return}if(readStats().total.m&&!confirm(st("ask")))return;try{localStorage.setItem(STATS_KEY+"-avant",JSON.stringify(readStats()))}catch(e){}writeStats(cleanStats(raw));renderStats()})}
function bindStats(){$("statsTab").onclick=openStats;$("statsEnd").onclick=openStats;$("statsClose").onclick=closeStats;$("statsSave").onclick=exportStats;$("statsLoad").onclick=()=>$("statsFile").click();$("statsFile").onchange=()=>{let f=$("statsFile").files[0];$("statsFile").value="";if(f)importStats(f)};$("statsBoard").addEventListener("click",e=>{if(e.target===$("statsBoard"))closeStats()})}
