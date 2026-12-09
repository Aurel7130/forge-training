const exercises=[
["Échauffement","Marche sur place et rotations des épaules.","MISE EN ROUTE","↗","echauffement.jpg"],
["Planche","Ventre serré, dos droit et respiration régulière.","ABDOS PROFONDS","▬","planche.jpg"],
["Abdos vélo","Coude vers le genou opposé sans tirer sur la nuque.","ABDOS & OBLIQUES","⤨","abdos-velo.jpg"],
["Pompes","Corps aligné. Version sur les genoux si nécessaire.","PECTORAUX & TRICEPS","⇧","pompes.jpg"],
["Crunch inversé","Ramène les genoux vers la poitrine en décollant légèrement le bassin.","BAS DES ABDOS","⌃","crunch-inverse.jpg"],
["Dips triceps","Plie et tends les coudes doucement, sans douleur aux épaules.","TRICEPS","↕","dips-triceps.jpg"],
["Mountain climbers","En planche, ramène les genoux alternativement.","GAINAGE & CARDIO","⇄","mountain-climbers.jpg"],
["Gainage latéral","30 secondes de chaque côté. Garde le bassin aligné.","OBLIQUES & TAILLE","◩","gainage-lateral.jpg"],
["Cercles de bras","Bras tendus, petits cercles contrôlés.","ÉPAULES","◉","cercles-bras.jpg"],
["Étirements","Relâche les épaules et étire doucement le dos.","RÉCUPÉRATION","⌁","etirements.jpg"]
];
const $=id=>document.getElementById(id);let index=0,remaining=10,elapsed=0,running=false,phase="prep",interval=null;const PREP=10,WORK=60;
exercises.forEach((e,i)=>{let c=document.createElement("article");c.className="exercise-card";c.innerHTML=`<div class="exercise-thumb"><img src="images/${e[4]}" alt="Démonstration ${e[0]}" loading="lazy"></div><div class="exercise-info"><b>${String(i+1).padStart(2,"0")} — ${e[0].toUpperCase()}</b><span>${e[2]}</span></div><span class="exercise-time">01:00</span>`;$("exerciseList").append(c)});
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
function render(){let e=exercises[index];$("stepLabel").textContent=`EXERCICE ${index+1} / 10`;$("elapsedLabel").textContent=`${fmt(elapsed)} / 10:00`;$("currentExercise").textContent=e[0];$("currentDescription").textContent=e[1];$("muscleLabel").textContent=e[2];$("phaseLabel").textContent=phase==="prep"?"PRÉPARE-TOI":"À TOI DE JOUER";$("timer").textContent=fmt(remaining);$("exerciseVisual").querySelector(".visual-symbol").textContent=e[3];let photo=$("exerciseVisual").querySelector(".exercise-photo");if(!photo){photo=document.createElement("img");photo.className="exercise-photo";photo.alt="Démonstration du mouvement";$("exerciseVisual").append(photo)}photo.src="images/"+e[4];photo.alt="Démonstration : "+e[0];$("progressFill").style.width=`${(index/10+(phase==="work"?(WORK-remaining)/WORK/10:0))*100}%`;$("pauseBtn").textContent=running?"PAUSE":(remaining===PREP&&phase==="prep"?"DÉMARRER":"REPRENDRE");$("prevBtn").disabled=index===0;$("prevBtn").style.opacity=index===0?".35":"1"}
function stop(){running=false;clearInterval(interval);interval=null;render()}
function beep(){try{let C=window.AudioContext||window.webkitAudioContext;if(!C)return;let c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.setValueAtTime(.12,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.22);o.start();o.stop(c.currentTime+.22)}catch(e){}}
function finish(){stop();$("phaseLabel").textContent="SÉANCE TERMINÉE";$("currentExercise").textContent="Bien joué !";$("currentDescription").textContent="Tu as terminé tes 10 minutes. Récupère et hydrate-toi.";$("timer").textContent="10:00";$("pauseBtn").textContent="RECOMMENCER";$("progressFill").style.width="100%";let d=JSON.parse(localStorage.getItem("forgeStats")||'{"sessions":0,"minutes":0,"dates":[]}'),today=new Date().toISOString().slice(0,10);if(!d.dates.includes(today)){d.sessions++;d.minutes+=10;d.dates.push(today);localStorage.setItem("forgeStats",JSON.stringify(d));stats()}}
function tick(){if(remaining>0){remaining--;elapsed++;if(remaining<=3)beep();render();return}if(phase==="prep"){phase="work";remaining=WORK;beep();render();return}if(index<9){index++;phase="prep";remaining=PREP;beep();render();return}finish()}
function start(){if($("currentExercise").textContent==="Bien joué !")reset();if(running)return;running=true;render();interval=setInterval(tick,1000)}
function reset(){stop();index=0;remaining=PREP;elapsed=0;phase="prep";render()}
function stats(){let d=JSON.parse(localStorage.getItem("forgeStats")||'{"sessions":0,"minutes":0,"dates":[]}');$("sessionCount").textContent=d.sessions;$("totalMinutes").innerHTML=`${d.minutes} <small>min</small>`;let n=0,day=new Date(),set=new Set(d.dates);while(set.has(day.toISOString().slice(0,10))){n++;day.setDate(day.getDate()-1)}$("streakCount").innerHTML=`${n} <small>j</small>`}
$("startBtn").onclick=()=>{$("player").classList.remove("hidden");$("player").scrollIntoView({behavior:"smooth"});reset();start()};
$("pauseBtn").onclick=()=>{if($("currentExercise").textContent==="Bien joué !"){reset();start()}else if(running)stop();else start()};
$("nextBtn").onclick=()=>{stop();if(index<9){index++;phase="prep";remaining=PREP;render()}else finish()};
$("prevBtn").onclick=()=>{stop();if(index>0){index--;phase="prep";remaining=PREP;render()}};
$("closePlayer").onclick=()=>{stop();$("player").classList.add("hidden")};
stats();render();if("serviceWorker"in navigator&&location.protocol.startsWith("http"))addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));