// game.js — Versión TV 2020 extendida

const TOTAL_QUESTIONS = 15;
let questions = [];
let questionBank = null;
let bankName = "";
let results = [];
let loadingBank = false;

let currentIndex = 0;
let gameOver = false;
let correctCount = 0;
let wrongCount = 0;

// Estados del comodín
let lifelineUsedEarly = false;
let lifelineUsedMiddle = false;
let lifelineUsedFinal = false;
let lifelineDisabledForRest = false;
let lifelineUsedThisQuestion = false;

// Estados de pregunta
let selectedAnswerIndex = null;
let revealedThisQuestion = false;

// Escalera
let lastActiveLadderItem = null;

// ----- DOM -----
const questionTextEl = document.getElementById("question-text");
const questionNumberEl = document.getElementById("question-number");
const difficultyLabelEl = document.getElementById("difficulty-label");
const scoreLabelEl = document.getElementById("score-label");
const messageBoxEl = document.getElementById("message-box");

const lifelineBtn = document.getElementById("lifeline-5050");
const revealBtn = document.getElementById("reveal-btn");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");

const ladderListEl = document.getElementById("ladder-list");
const answerButtons = Array.from(document.querySelectorAll(".answer-btn"));

const fileInput = document.getElementById("file-input");
const loadFileBtn = document.getElementById("load-file-btn");
const defaultBankBtn = document.getElementById("default-bank-btn");
const startStatus = document.getElementById("start-status");
const muteBtn = document.getElementById("mute-btn");

// Pantalla de inicio y overlay de victoria
const startScreen = document.getElementById("start-screen");
const startBtn = document.getElementById("start-btn");

const winOverlay = document.getElementById("win-overlay");
const winMessageEl = document.getElementById("win-message");
const winRestartBtn = document.getElementById("win-restart-btn");

// ----------------------------------------------------
// AUDIO — precarga única; música, efectos y transiciones
// ----------------------------------------------------
let audioEnabled = true;
const AUDIO_CACHE = new Map();
const INTRO_PATH = "audio/intro_theme.mp3";
const BG_PATHS = {easy:"audio/01-facil.ogg",medium:"audio/02-medio.mp3",hard:"audio/03-dificil.mp3"};
const TRANSITION_PATHS = {6:"audio/Q6_Lets_Play.ogg",11:"audio/Q11_Lets_Play.ogg"};
const FINAL_PATH = "audio/Yes99.ogg";
let currentBgTrack=null, introFadeTimer=null, activeEffect=null;
let activeTransition=null, bgMusicLocked=false, revealTimer=null;

function getCorrectSfxPath(q) {
  if(q>=1&&q<=5) return "audio/Yes01.ogg";
  if(q>=6&&q<=9) return "audio/Yes0"+q+".ogg";
  if(q===10) return "audio/Yes10.mp3";
  if(q>=11&&q<=13) return "audio/Yes"+q+".ogg";
  if(q===14||q===15) return "audio/Yes14.ogg";
  return null;
}
function getWrongSfxPath(q) {
  if(q>=1&&q<=5) return "audio/No01.ogg";
  if(q>=6&&q<=15) return "audio/No"+String(q).padStart(2,"0")+".mp3";
  return null;
}
// Cada ruta conserva exactamente el mismo elemento Audio.
function getAudio(path) {
  if(!AUDIO_CACHE.has(path)) {
    const a=new Audio();
    a.preload="auto";
    a.src=path;
    AUDIO_CACHE.set(path,a);
  }
  return AUDIO_CACHE.get(path);
}
function preloadAudio() {
  const paths=new Set([INTRO_PATH,FINAL_PATH]);
  for(let q=1;q<=15;q++) {
    paths.add(getCorrectSfxPath(q));
    paths.add(getWrongSfxPath(q));
  }
  paths.forEach(getAudio);
  Object.values(BG_PATHS).forEach(getAudio);
  Object.values(TRANSITION_PATHS).forEach(getAudio);
}
function safePlay(audio) {
  function failed(error) {
    if(error&&error.name!=="AbortError"&&error.name!=="NotAllowedError")
      console.warn("No se pudo reproducir:",audio.src,error);
    return false;
  }
  try { return Promise.resolve(audio.play()).then(()=>true,failed); }
  catch(error) { return Promise.resolve(failed(error)); }
}
function resetAudio(a) {
  if(!a) return;
  a.pause();
  try { a.currentTime=0; } catch {}
}
const introTheme=getAudio(INTRO_PATH);
introTheme.loop=true;
introTheme.volume=.6;
preloadAudio();

function startIntroTheme() {
  stopIntroTheme(false);
  if(audioEnabled) safePlay(introTheme);
}
function stopIntroTheme(fade=true) {
  clearInterval(introFadeTimer);
  introFadeTimer=null;
  if(!fade||introTheme.paused) {
    resetAudio(introTheme);
    introTheme.volume=.6;
    return;
  }
  const volume=introTheme.volume, started=performance.now();
  introFadeTimer=setInterval(()=>{
    const progress=Math.min(1,(performance.now()-started)/2000);
    introTheme.volume=volume*(1-progress);
    if(progress>=1) stopIntroTheme(false);
  },50);
}
function stopAllBgMusic() {
  resetAudio(currentBgTrack);
  currentBgTrack=null;
}
function updateBgMusicForCurrentQuestion() {
  if(!audioEnabled||!questions.length||gameOver||startScreen.style.display!=="none") {
    stopAllBgMusic();
    return;
  }
  if(bgMusicLocked) return;
  const q=currentIndex+1;
  const track=getAudio(BG_PATHS[q<=5?"easy":q<=10?"medium":"hard"]);
  if(currentBgTrack===track&&!track.paused) return;
  stopAllBgMusic();
  stopIntroTheme(false);
  currentBgTrack=track;
  track.loop=true;
  track.volume=.42;
  safePlay(track);
}
// Un efecto de respuesta a la vez, sobre la música de fondo.
function stopEffect() {
  const state=activeEffect;
  activeEffect=null;
  if(!state) return;
  clearInterval(state.fadeTimer);
  clearTimeout(state.startTimer);
  state.audio.removeEventListener("ended",state.finish);
  state.audio.removeEventListener("error",state.finish);
  resetAudio(state.audio);
  state.audio.volume=1;
}
function playSfx(path,fade=false) {
  stopEffect();
  if(!audioEnabled||!path) return;
  const a=getAudio(path);
  resetAudio(a);
  a.loop=false;
  a.volume=1;
  const state={audio:a,fadeTimer:null,startTimer:null,after:null,finish:null};
  activeEffect=state;
  state.finish=()=>{
    if(activeEffect!==state) return;
    const after=state.after;
    stopEffect();
    if(after&&audioEnabled) after();
  };
  a.addEventListener("ended",state.finish);
  a.addEventListener("error",state.finish);
  state.startTimer=setTimeout(state.finish,10000);
  safePlay(a).then(ok=>{
    if(activeEffect!==state) return;
    clearTimeout(state.startTimer);
    if(!ok){state.finish();return;}
    if(fade) {
      const started=performance.now();
      state.fadeTimer=setInterval(()=>{
        if(activeEffect!==state) return;
        const progress=Math.min(1,(performance.now()-started)/7000);
        a.volume=1-progress;
        if(progress>=1) state.finish();
      },50);
    }
  });
}
function playQuestionSfx(isCorrect) {
  const q=currentIndex+1;
  playSfx(isCorrect?getCorrectSfxPath(q):getWrongSfxPath(q),isCorrect);
}
function playFinalWinSfx() {
  if(!audioEnabled) return;
  // Yes99 comienza al terminar el efecto de la pregunta 15.
  if(activeEffect) activeEffect.after=()=>playSfx(FINAL_PATH);
  else playSfx(FINAL_PATH);
}
function stopTransition() {
  const state=activeTransition;
  activeTransition=null;
  bgMusicLocked=false;
  if(!state) return;
  clearTimeout(state.timer);
  state.audio.removeEventListener("error",state.finish);
  resetAudio(state.audio);
}
function setTransitionControls(locked) {
  answerButtons.forEach(b=>b.disabled=locked);
  revealBtn.disabled=locked;
  if(locked) lifelineBtn.disabled=true;
  else updateLifelineButtonState();
}
function playLetsPlay(path) {
  stopTransition();
  stopEffect();
  stopAllBgMusic();
  stopIntroTheme(false);
  if(!audioEnabled){updateBgMusicForCurrentQuestion();return;}
  const a=getAudio(path);
  resetAudio(a);
  a.loop=false;
  a.volume=1;
  const state={audio:a,timer:null,finish:null};
  activeTransition=state;
  bgMusicLocked=true;
  setTransitionControls(true);
  state.finish=()=>{
    if(activeTransition!==state) return;
    stopTransition();
    if(!gameOver) {
      setTransitionControls(false);
      updateBgMusicForCurrentQuestion();
    }
  };
  a.addEventListener("error",state.finish);
  // Ocho segundos desde el inicio de reproducción, no desde la descarga.
  state.timer=setTimeout(state.finish,10000);
  safePlay(a).then(ok=>{
    if(activeTransition!==state) return;
    clearTimeout(state.timer);
    if(!ok){state.finish();return;}
    state.timer=setTimeout(state.finish,8000);
  });
}
function stopAllAudio() {
  stopTransition();
  stopEffect();
  stopAllBgMusic();
  stopIntroTheme(false);
}
function cancelReveal() {
  clearTimeout(revealTimer);
  revealTimer=null;
}
safePlay(introTheme);
document.addEventListener("click",event=>{
  if(audioEnabled&&startScreen.style.display!=="none"&&
     !startBtn.contains(event.target)&&introTheme.paused) startIntroTheme();
},{once:true,capture:true});

// ----------------------------------------------------
// 📌 Utilidades varias
// ----------------------------------------------------

function getDifficultyLabel(q) {
  if (q <= 5) return "Fácil";
  if (q <= 10) return "Medio";
  return "Difícil";
}

function getStage(q) {
  if (q <= 5) return "early";
  if (q <= 10) return "middle";
  return "final";
}

function setLoading(value) {
  loadingBank=value;
  startBtn.disabled=value;
  loadFileBtn.disabled=value;
  defaultBankBtn.disabled=value;
}
function applyQuestionsFromData(data, msg, name) {
  // Validar antes de reemplazar un banco o una partida activa.
  const validated=QuestionFormat.bank(data);
  questionBank={questions:validated};
  bankName=name;
  startGame();
  messageBoxEl.textContent=msg+" ("+validated.length+" preguntas disponibles)."+(TriviaHistory.isPersistent()?"":" Historial disponible solo durante esta sesión.");
}
async function loadDefaultBank() {
  if(loadingBank)return;
  setLoading(true);
  startStatus.textContent="Cargando banco de preguntas…";
  try{
    const response=await fetch("preguntas.json");
    if(!response.ok)throw Error("HTTP "+response.status);
    applyQuestionsFromData(await response.json(),"Banco incluido cargado","Banco incluido");
    startStatus.textContent="";
  }catch(error){
    const msg="No se pudo cargar el banco incluido: "+error.message+". Puedes cargar un JSON local.";
    startStatus.textContent=msg;
    messageBoxEl.textContent=msg;
  }finally{setLoading(false);}
}
function initLadder() {
  ladderListEl.innerHTML="";
  for(let i=TOTAL_QUESTIONS;i>=1;i--){
    const li=document.createElement("li");
    li.dataset.q=i;
    li.innerHTML='<span>'+i+'</span><span class="ladder-state">–</span>';
    li.setAttribute("aria-label","Pregunta "+i+": pendiente");
    ladderListEl.appendChild(li);
  }
  lastActiveLadderItem=null;
}
function updateLadderActive() {
  ladderListEl.querySelectorAll("li").forEach(li=>{
    const n=Number(li.dataset.q),result=results[n-1];
    const active=n===currentIndex+1&&result===undefined&&!gameOver;
    li.classList.remove("active","ladder-advance","answered-correct","answered-wrong");
    const marker=li.querySelector(".ladder-state");
    marker.textContent=result===true?"✓":result===false?"✕":active?"●":"–";
    li.setAttribute("aria-label","Pregunta "+n+": "+(result===true?"correcta":result===false?"incorrecta":active?"actual":"pendiente"));
    if(result!==undefined)li.classList.add(result?"answered-correct":"answered-wrong");
    else if(active){
      li.classList.add("active");
      if(lastActiveLadderItem!==li){li.classList.add("ladder-advance");setTimeout(()=>li.classList.remove("ladder-advance"),900);}
      lastActiveLadderItem=li;
    }
  });
}
function updateScore() {
  scoreLabelEl.textContent="Aciertos: "+correctCount+" / "+TOTAL_QUESTIONS;
}

// ----------------------------------------------------
// 🏁 Overlay de final de juego (gane o pierda)
// ----------------------------------------------------
function showEndOverlay(isWin, message, titleText) {
  if (!winOverlay || !winMessageEl) return;

  const titleEl = winOverlay.querySelector("h2");

  if (titleEl) {
    titleEl.textContent = titleText || (isWin ? "¡FELICIDADES!" : "Fin del juego");
  }

  winMessageEl.textContent = message;
  winOverlay.classList.remove("hidden");
}


// ----------------------------------------------------
// 🎮 INICIO DE JUEGO
// ----------------------------------------------------

function startGame() {
  if(!questionBank)return;
  questions=QuestionFormat.playable(questionBank,Math.random,TriviaHistory.read(questionBank.questions));
  results=[];
  initLadder();
  winOverlay.classList.add("hidden");
  cancelReveal();
  stopAllAudio();
  startScreen.style.display = "none";

  currentIndex = 0;
  gameOver = false;

  selectedAnswerIndex = null;
  revealedThisQuestion = false;

  lifelineUsedEarly = false;
  lifelineUsedMiddle = false;
  lifelineUsedFinal = false;
  lifelineDisabledForRest = false;
  lifelineUsedThisQuestion = false;

  correctCount = 0;
  wrongCount = 0;

  updateUIForQuestion();
  updateBgMusicForCurrentQuestion();
}

// ----------------------------------------------------
// 🖥 Actualizar la UI por cada pregunta
// ----------------------------------------------------

function updateUIForQuestion() {
  const q = questions[currentIndex];
  const num = currentIndex + 1;
  TriviaHistory.mark(questionBank.questions,q);

  revealedThisQuestion = false;
  selectedAnswerIndex = null;
  lifelineUsedThisQuestion = false;

  // Glow de la caja de pregunta
  const questionBox = document.getElementById("question-box");
  if (questionBox) {
    questionBox.classList.add("active-glow");
  }

  // Texto de la pregunta
  questionTextEl.textContent = q.question;

  // ✨ Animación Zoom / Fade-Slide
  questionTextEl.classList.remove("question-animate");
  void questionTextEl.offsetWidth;
  questionTextEl.classList.add("question-animate");

  // Datos superiores
  questionNumberEl.textContent = `Pregunta ${num} / 15`;
  difficultyLabelEl.textContent = `Dificultad: ${getDifficultyLabel(num)}`;
  updateScore();

  // Respuestas
  answerButtons.forEach((btn, i) => {
    btn.textContent = `${String.fromCharCode(65 + i)}. ${q.options[i]}`;
    btn.className = "answer-btn";
    btn.disabled = false;
  });

  updateLifelineButtonState();
  updateLadderActive();
  messageBoxEl.textContent = "";

  revealBtn.disabled = false;

  if (nextBtn) nextBtn.disabled = true;
}

// ----------------------------------------------------
// 🔚 Terminar juego
// ----------------------------------------------------

function endGame() {
  gameOver=true;
  answerButtons.forEach(btn=>btn.disabled=true);
  lifelineBtn.disabled=true;
  revealBtn.disabled=true;
  nextBtn.disabled=true;
  stopAllBgMusic();
  updateLadderActive();
  const percentage=(100*correctCount/TOTAL_QUESTIONS).toLocaleString("es-CL",{maximumFractionDigits:1});
  messageBoxEl.textContent="Juego completado: "+correctCount+" de "+TOTAL_QUESTIONS+" respuestas correctas.";
  document.getElementById("result-percentage").textContent=percentage+"%";
  document.getElementById("result-count").textContent=correctCount+" correctas · "+wrongCount+" incorrectas";
  for(const [i,level] of ["easy","medium","hard"].entries()){
    document.getElementById("result-"+level).textContent=results.slice(i*5,i*5+5).filter(x=>x===true).length+" / 5";
  }
  // El tema de victoria queda reservado para un resultado perfecto.
  if(correctCount===TOTAL_QUESTIONS)playFinalWinSfx();
  showEndOverlay(true,"Acertaste el "+percentage+"% de las preguntas","¡Juego completado!");
}

// ----------------------------------------------------
// 🖱 Seleccionar respuesta
// ----------------------------------------------------

function handleAnswerSelect(i) {
  if (gameOver || bgMusicLocked || !questions[currentIndex] || revealedThisQuestion) return;
  if (answerButtons[i].disabled) return;

  selectedAnswerIndex = i;

  answerButtons.forEach(b => b.classList.remove("selected"));
  answerButtons[i].classList.add("selected");

  messageBoxEl.textContent =
    `Has seleccionado la opción ${String.fromCharCode(65 + i)}. Pulsa "Revelar respuesta".`;
}

// ----------------------------------------------------
// 👁 Revelar la respuesta
// ----------------------------------------------------

function revealAnswer() {
  if (gameOver || bgMusicLocked || !questions[currentIndex] || revealedThisQuestion) return;

  if (selectedAnswerIndex === null) {
    messageBoxEl.textContent = "Selecciona una respuesta primero.";
    return;
  }

  revealedThisQuestion = true;
  revealBtn.disabled = true;
  lifelineBtn.disabled = true;

  const q = questions[currentIndex];
  const correct = q.correctIndex;

  const correctBtn = answerButtons[correct];
  correctBtn.classList.remove("selected");
  correctBtn.classList.add("correct");
  correctBtn.classList.add("flash-correct");

  answerButtons.forEach(btn => (btn.disabled = true));

  const isCorrect = selectedAnswerIndex === correct;
  playQuestionSfx(isCorrect);

  results[currentIndex]=isCorrect;
  if(isCorrect)correctCount++;
  else{
    wrongCount++;
    answerButtons[selectedAnswerIndex].classList.add("incorrect");
  }
  updateScore();
  updateLadderActive();
  const feedback=isCorrect?"✅ ¡Correcto!":"❌ Respuesta incorrecta.";
  messageBoxEl.textContent=feedback;
  revealTimer=setTimeout(()=>{
    revealTimer=null;
    correctBtn.classList.remove("flash-correct");
    if(currentIndex===TOTAL_QUESTIONS-1)endGame();
    else{
      messageBoxEl.textContent=feedback+' Pulsa "Siguiente pregunta" para continuar.';
      nextBtn.disabled=false;
    }
  },1500);
}

// ----------------------------------------------------
// ⏭ PASAR A LA SIGUIENTE PREGUNTA (acierto o error)
// ----------------------------------------------------

function goToNextQuestion() {
  if (gameOver || bgMusicLocked || !revealedThisQuestion || nextBtn.disabled) return;
  if (currentIndex >= questions.length - 1) return;
  stopEffect();

  const prevQNum = currentIndex + 1;

  currentIndex++;
  updateUIForQuestion();

  const newQNum = currentIndex + 1;

  // 🌟 LET'S PLAY TRANSICIONES CORRECTAS
  // 5 → 6  → Q6 Let's Play
  // 10 → 11 → Q11 Let's Play
  if (prevQNum === 5 && newQNum === 6) {
    playLetsPlay(TRANSITION_PATHS[6]);
  }
  else if (prevQNum === 10 && newQNum === 11) {
    playLetsPlay(TRANSITION_PATHS[11]);
  }
  else {
    updateBgMusicForCurrentQuestion();
  }
}

// ----------------------------------------------------
// 🧩 COMODÍN 50/50
// ----------------------------------------------------

function canUseLifeline() {
  if (gameOver || bgMusicLocked || !questions[currentIndex] || revealedThisQuestion || lifelineDisabledForRest || lifelineUsedThisQuestion)
    return false;

  const stage = getStage(currentIndex + 1);

  if (stage === "early") return !lifelineUsedEarly;
  if (stage === "middle") return !lifelineUsedMiddle;
  if (stage === "final") return !lifelineUsedFinal;

  return false;
}

function updateLifelineButtonState() {
  lifelineBtn.disabled = !canUseLifeline();

  if (lifelineDisabledForRest) {
    lifelineBtn.textContent = "50/50 (no disponible)";
  } else {
    lifelineBtn.textContent = "Comodín 50/50";
  }
}

function useLifeline() {
  if (!canUseLifeline()) return;

  const stage = getStage(currentIndex + 1);
  const q = questions[currentIndex];

  // Reglas por bloque
  if (stage === "early") {
    lifelineUsedEarly = true;
    lifelineDisabledForRest = true; // Si se usa antes de la 6, se bloquea para todo el juego
  }
  else if (stage === "middle") {
    lifelineUsedMiddle = true;
  }
  else {
    lifelineUsedFinal = true;
  }

  lifelineUsedThisQuestion = true;

  // Eliminar dos respuestas incorrectas
  let incorrect = [0, 1, 2, 3].filter(
    i => i !== q.correctIndex && i !== selectedAnswerIndex
  );

  incorrect.sort(() => Math.random() - 0.5);

  incorrect.slice(0, 2).forEach(i => {
    answerButtons[i].disabled = true;
    answerButtons[i].classList.add("disabled-option");
  });

  updateLifelineButtonState();
}

// ----------------------------------------------------
// 🔗 EVENTOS DE LOS BOTONES
// ----------------------------------------------------

answerButtons.forEach((btn, i) =>
  btn.addEventListener("click", () => handleAnswerSelect(i))
);

revealBtn.addEventListener("click", revealAnswer);
lifelineBtn.addEventListener("click", useLifeline);

if (nextBtn) {
  nextBtn.addEventListener("click", goToNextQuestion);
}

restartBtn.addEventListener("click", () => {
  if (winOverlay) {
    winOverlay.classList.add("hidden");
  }
  if (questionBank && !loadingBank) {
    startGame();
  } else {
    messageBoxEl.textContent = "Carga un archivo JSON para comenzar.";
  }
});

// Banco incluido o archivo personalizado.
defaultBankBtn.addEventListener("click",loadDefaultBank);
loadFileBtn.addEventListener("click",async()=>{
  if(loadingBank)return;
  const file=fileInput.files[0];
  if(!file){messageBoxEl.textContent="Selecciona un archivo JSON primero.";return;}
  setLoading(true);
  try{
    const data=JSON.parse((await file.text()).replace(/^\uFEFF/,""));
    applyQuestionsFromData(data,"Banco cargado: "+file.name,file.name);
  }catch(error){messageBoxEl.textContent="No se pudo importar: "+error.message;}
  finally{setLoading(false);}
});

// 🔇 BOTÓN MUTE
if (muteBtn) {
  muteBtn.textContent = "🔊";

  muteBtn.addEventListener("click", () => {
    audioEnabled = !audioEnabled;

    if (!audioEnabled) {
      muteBtn.textContent = "🔇";
      const wasTransition = bgMusicLocked;
      stopAllAudio();
      if (wasTransition && !gameOver) setTransitionControls(false);
    } else {
      muteBtn.textContent = "🔊";

      if (startScreen && startScreen.style.display !== "none") {
        startIntroTheme();
      } else if (questions.length > 0 && !gameOver) {
        updateBgMusicForCurrentQuestion();
      }
    }
  });
}

document.getElementById("reset-history-btn").addEventListener("click",()=>{
  if(!confirm("¿Borrar el historial de preguntas de todos los bancos de Trivia Edition en este navegador?"))return;
  TriviaHistory.reset();
  startStatus.textContent=TriviaHistory.isPersistent()?"Historial reiniciado.":"Historial de esta sesión reiniciado; el navegador no permite guardar los cambios.";
});

// Comenzar utiliza el banco activo o carga el incluido.
startBtn.addEventListener("click",()=>{
  if(loadingBank)return;
  if(questionBank)startGame();
  else loadDefaultBank();
});
document.getElementById("custom-bank-btn").addEventListener("click",()=>{
  if(loadingBank)return;
  startScreen.style.display="none";
  stopIntroTheme(true);
  messageBoxEl.textContent="Selecciona un banco JSON o utiliza el banco incluido.";
});

// Botón "Jugar de nuevo" en overlay de victoria
if (winRestartBtn) {
  winRestartBtn.addEventListener("click", () => {
    // Oculta overlay
    if (winOverlay) {
      winOverlay.classList.add("hidden");
    }

    // Cancela audio y temporizadores de la partida anterior.
    cancelReveal();
    stopAllAudio();

    // Muestra pantalla de inicio
    if (startScreen) {
      startScreen.style.display = "flex";
    }

    // Reproduce tema de inicio (si el audio está activado)
    if (audioEnabled) {
      startIntroTheme();
    }

    // Opcional: resetea mensaje en el tablero
    messageBoxEl.textContent = "Banco activo: "+bankName+". Presiona Comenzar para una nueva partida.";
  });
}

// ----------------------------------------------------
// 🏁 MENSAJE INICIAL
// ----------------------------------------------------

questionTextEl.textContent = "Carga un archivo JSON para comenzar.";
answerButtons.forEach(btn => btn.disabled = true);
lifelineBtn.disabled = true;
revealBtn.disabled = true;
if (nextBtn) nextBtn.disabled = true;
