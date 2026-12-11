const exercises=[["Échauffement", "Marche sur place et rotations des épaules.", "MISE EN ROUTE", "echauffement"], ["Planche", "Ventre serré, dos droit et respiration régulière.", "ABDOS PROFONDS", "planche"], ["Abdos vélo", "Alterner les côtés sans tirer sur la nuque.", "ABDOS & OBLIQUES", "abdos-velo"], ["Pompes", "Corps aligné. Sur les genoux si nécessaire.", "PECTORAUX & TRICEPS", "pompes"], ["Crunch inversé", "Ramène les genoux vers la poitrine en contrôlant le bassin.", "BAS DES ABDOS", "crunch-inverse"], ["Dips triceps", "Plie et tends les coudes doucement, sans douleur.", "TRICEPS", "dips-triceps"], ["Mountain climbers", "En planche, ramène les genoux alternativement.", "GAINAGE & CARDIO", "mountain-climbers"], ["Gainage latéral", "Garde le bassin aligné, puis change de côté à mi-temps.", "OBLIQUES & TAILLE", "gainage-lateral"], ["Cercles de bras", "Bras tendus, petits cercles contrôlés.", "ÉPAULES", "cercles-bras"], ["Étirements", "Relâche les épaules et étire doucement le dos.", "RÉCUPÉRATION", "etirements"]];
const programs={
 discovery:{name:"Découverte",ids:[0,1,2,8,9],base:35},
 express:{name:"Express",ids:[0,1,3,4,6,9],base:40},
 complete:{name:"Complète",ids:[0,1,2,3,4,5,6,7,8,9],base:60},
 intensive:{name:"Intensive",ids:[0,1,2,3,4,5,6,7,8,9],base:75}
};
const levels={
 beginner:{name:"Débutant",factor:.72,prep:15,tip:"Privilégie une amplitude confortable et prends une pause si nécessaire."},
 intermediate:{name:"Intermédiaire",factor:1,prep:10,tip:"Garde un rythme régulier et une technique propre."},
 advanced:{name:"Avancé",factor:1.2,prep:8,tip:"Maintiens une exécution contrôlée jusqu'à la fin de chaque intervalle."}
};
const $=id=>document.getElementById(id);
let index=0,remaining=10,elapsed=0,running=false,phase="prep",interval=null,session=null,workout=[],wakeLock=null,wakeAudio=null,wakeVideo=null;
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
function sessionSeconds(){return workout.reduce((n)=>n+session.prep+session.work,0)}
function updateSummary(){
 const p=programs[$("programSelect").value],l=levels[$("levelSelect").value],work=Math.max(20,Math.round(p.base*l.factor)),prep=l.prep;
 const total=p.ids.length*(work+prep);
 $("setupSummary").textContent=`${p.ids.length} exercices · ${fmt(total)} environ · ${l.name.toLowerCase()}`
}
function renderList(){
 $("exerciseList").innerHTML="";
 exercises.forEach((e,i)=>{let c=document.createElement("article");c.className="exercise-card";c.innerHTML=`<div class="exercise-thumb"><img src="images/${e[3]}.gif" alt="Animation ${e[0]}" loading="lazy"></div><div class="exercise-info"><b>${String(i+1).padStart(2,"0")} — ${e[0].toUpperCase()}</b><span>${e[2]}</span></div><span class="exercise-time">GIF</span>`;$("exerciseList").append(c)});
}
function render(){
 if(!session||!workout.length)return;
 const e=exercises[workout[index]],total=workout.length;
 $("stepLabel").textContent=`EXERCICE ${index+1} / ${total}`;
 $("elapsedLabel").textContent=`${fmt(elapsed)} / ${fmt(sessionSeconds())}`;
 $("currentExercise").textContent=e[0];$("currentDescription").textContent=e[1];$("muscleLabel").textContent=e[2];
 $("phaseLabel").textContent=phase==="prep"?"PRÉPARE-TOI":"À TOI DE JOUER";
 $("timer").textContent=fmt(remaining);
 let photo=$("exerciseVisual").querySelector("img");
 if(!photo){photo=document.createElement("img");photo.className="exercise-photo";photo.alt="Démonstration animée";$("exerciseVisual").prepend(photo)}
 photo.src=`images/${e[3]}.gif`;photo.alt=`Démonstration animée : ${e[0]}`;
 const completed=workout.slice(0,index).reduce((n)=>n+session.prep+session.work,0)+(phase==="work"?session.prep+(session.work-remaining):0);
 $("progressFill").style.width=`${Math.min(100,completed/sessionSeconds()*100)}%`;
 $("pauseBtn").textContent=running?"PAUSE":(phase==="prep"&&remaining===session.prep?"DÉMARRER":"REPRENDRE");
 $("prevBtn").disabled=index===0;$("prevBtn").style.opacity=index===0?".35":"1";
 $("playerHint").textContent=`${session.work} s d'effort · ${session.level.tip}`;
}
function stop(){running=false;clearInterval(interval);interval=null;render()}
function beep(){try{let C=window.AudioContext||window.webkitAudioContext;if(!C)return;let c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.setValueAtTime(.1,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.18);o.start();o.stop(c.currentTime+.18)}catch(e){}}
async function acquireWakeLock(){
 releaseWakeLock();
 if("wakeLock" in navigator){
  try{wakeLock=await navigator.wakeLock.request("screen");$("wakeStatus").textContent="Écran maintenu actif ✓";wakeLock.addEventListener("release",()=>{wakeLock=null;if(running)$("wakeStatus").textContent="Verrouillage écran libéré — reprise possible au retour dans l'app."});return}catch(e){}
 }
 // Best-effort fallback for browsers without Screen Wake Lock: silent Web Audio keep-alive.
 try{
  const C=window.AudioContext||window.webkitAudioContext;
  if(C){wakeAudio=new C();const osc=wakeAudio.createOscillator(),gain=wakeAudio.createGain();gain.gain.value=0;osc.connect(gain);gain.connect(wakeAudio.destination);osc.start();$("wakeStatus").textContent="Mode de maintien alternatif activé (selon navigateur).";return}
 }catch(e){}
 $("wakeStatus").textContent="Maintien automatique indisponible sur ce navigateur. Garde l'app au premier plan.";
}
function releaseWakeLock(){
 if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null}
 if(wakeAudio){try{wakeAudio.close()}catch(e){}wakeAudio=null}
}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&running&&"wakeLock"in navigator)acquireWakeLock()});
function finish(){
 stop();releaseWakeLock();$("phaseLabel").textContent="SÉANCE TERMINÉE";$("currentExercise").textContent="Bien joué !";
 $("currentDescription").textContent=`Tu as terminé ${session.program.name.toLowerCase()} au niveau ${session.level.name.toLowerCase()}. Récupère et hydrate-toi.`;
 $("timer").textContent="BRAVO";$("pauseBtn").textContent="RECOMMENCER";$("progressFill").style.width="100%";
 let d=JSON.parse(localStorage.getItem("forgeStats")||'{"sessions":0,"minutes":0,"dates":[]}'),today=new Date().toISOString().slice(0,10);
 d.sessions++;d.minutes+=Math.round(sessionSeconds()/60);if(!d.dates.includes(today))d.dates.push(today);localStorage.setItem("forgeStats",JSON.stringify(d));stats();
}
function tick(){
 if(remaining>0){remaining--;elapsed++;if(remaining<=3)beep();render();return}
 if(phase==="prep"){phase="work";remaining=session.work;beep();render();return}
 if(index<workout.length-1){index++;phase="prep";remaining=session.prep;beep();render();return}
 finish();
}
async function start(){
 if($("currentExercise").textContent==="Bien joué !")reset();
 if(running)return;
 running=true;render();await acquireWakeLock();interval=setInterval(tick,1000);
}
function reset(){stop();releaseWakeLock();index=0;elapsed=0;phase="prep";remaining=session.prep;render()}
function stats(){
 let d=JSON.parse(localStorage.getItem("forgeStats")||'{"sessions":0,"minutes":0,"dates":[]}');
 $("sessionCount").textContent=d.sessions;$("totalMinutes").innerHTML=`${d.minutes} <small>min</small>`;
 let n=0,day=new Date(),set=new Set(d.dates);while(set.has(day.toISOString().slice(0,10))){n++;day.setDate(day.getDate()-1)}
 $("streakCount").innerHTML=`${n} <small>j</small>`;
}
function openSetup(){$("setupModal").classList.remove("hidden");updateSummary()}
function launchSession(){
 const p=programs[$("programSelect").value],l=levels[$("levelSelect").value];
 session={program:p,level:l,work:Math.max(20,Math.round(p.base*l.factor)),prep:l.prep};
 workout=p.ids.slice();$("setupModal").classList.add("hidden");$("player").classList.remove("hidden");
 $("player").scrollIntoView({behavior:"smooth",block:"start"});reset();start();
}
$("startBtn").onclick=openSetup;
$("cancelSetup").onclick=()=>$("setupModal").classList.add("hidden");
$("confirmSetup").onclick=launchSession;
$("programSelect").onchange=updateSummary;$("levelSelect").onchange=updateSummary;
$("pauseBtn").onclick=()=>{if($("currentExercise").textContent==="Bien joué !"){reset();start()}else if(running)stop();else start()};
$("nextBtn").onclick=()=>{stop();if(index<workout.length-1){index++;phase="prep";remaining=session.prep;render()}else finish()};
$("prevBtn").onclick=()=>{stop();if(index>0){index--;phase="prep";remaining=session.prep;render()}};
$("closePlayer").onclick=()=>{stop();releaseWakeLock();$("player").classList.add("hidden")};
renderList();stats();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
