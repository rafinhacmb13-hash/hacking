const STORAGE_KEY = "cyberLabAcademySave_v1";
const RANK_KEY = "cyberLabAcademyRanking_v1";
const DAILY_KEY = "cyberLabAcademyDaily_v1";

const LEVELS = [
  { min: 0, name: "Nível 1 • Recruta Digital" },
  { min: 100, name: "Nível 2 • Analista Júnior" },
  { min: 250, name: "Nível 3 • Caçador de Bugs" },
  { min: 450, name: "Nível 4 • Pentester em Treinamento" },
  { min: 700, name: "Nível 5 • Operador Red Team" },
  { min: 1000, name: "Nível 6 • Especialista Cyber" }
];

const MISSIONS = [
  {
    id: "recon",
    icon: "🔎",
    title: "Missão 1 — Reconhecimento",
    short: "Encontre informações em uma página fictícia.",
    xp: 50,
    coins: 25,
    score: 100,
    risk: "Baixo",
    vuln: "Informações expostas em página pública.",
    fix: "Reduzir dados sensíveis publicados e revisar informações expostas.",
    render: renderReconMission
  },
  {
    id: "terminal",
    icon: "⌨️",
    title: "Missão 2 — Terminal Simulado",
    short: "Use comandos educativos no terminal fake.",
    xp: 50,
    coins: 25,
    score: 100,
    risk: "Baixo",
    vuln: "Serviços fictícios identificados por scan simulado.",
    fix: "Mapear serviços, remover exposição desnecessária e documentar riscos.",
    render: renderTerminalMission
  },
  {
    id: "password",
    icon: "🗝️",
    title: "Missão 3 — Senha Fraca",
    short: "Identifique a senha mais insegura.",
    xp: 70,
    coins: 35,
    score: 120,
    risk: "Médio",
    vuln: "Uso de senha previsível.",
    fix: "Aplicar política de senhas fortes e autenticação em duas etapas.",
    render: renderPasswordMission
  },
  {
    id: "phishing",
    icon: "📧",
    title: "Missão 4 — Phishing",
    short: "Escolha qual e-mail parece golpe.",
    xp: 70,
    coins: 35,
    score: 120,
    risk: "Alto",
    vuln: "Usuário pode cair em e-mail falso com urgência e link suspeito.",
    fix: "Treinar usuários, usar filtros de e-mail e validar remetentes.",
    render: renderPhishingMission
  },
  {
    id: "panel",
    icon: "🧪",
    title: "Missão 5 — Painel Vulnerável",
    short: "Observe pistas ruins em um login fictício.",
    xp: 100,
    coins: 50,
    score: 160,
    risk: "Médio",
    vuln: "Painel com mensagens detalhadas, usuário exposto e sem proteção extra.",
    fix: "Ocultar detalhes de erro, limitar tentativas e habilitar MFA.",
    render: renderPanelMission
  },
  {
    id: "report",
    icon: "📄",
    title: "Missão 6 — Relatório Final",
    short: "Gere e copie o relatório fictício.",
    xp: 150,
    coins: 75,
    score: 220,
    risk: "Informativo",
    vuln: "Consolidação dos achados do laboratório.",
    fix: "Priorizar correções por risco e acompanhar evolução.",
    render: renderReportMission
  }
];

const ACHIEVEMENTS = [
  { id: "firstScan", icon: "📡", title: "Primeiro Scan", desc: "Execute o comando scan no terminal." },
  { id: "weakHunter", icon: "🗝️", title: "Caçador de Senhas Fracas", desc: "Conclua a missão de senha fraca." },
  { id: "phishingDetector", icon: "📧", title: "Detector de Phishing", desc: "Identifique um e-mail falso." },
  { id: "riskAnalyst", icon: "🧪", title: "Analista de Risco", desc: "Analise o painel vulnerável." },
  { id: "firstReport", icon: "📄", title: "Primeiro Relatório", desc: "Gere o relatório final." },
  { id: "fiveMissions", icon: "🚀", title: "5 Missões Concluídas", desc: "Complete 5 missões." },
  { id: "topStudent", icon: "⭐", title: "Aluno Destaque", desc: "Alcance 500 pontos." },
  { id: "beginnerPentester", icon: "🏆", title: "Pentester Iniciante", desc: "Complete todas as missões." }
];

const DAILY_TASKS = [
  { id: "openTerminal", text: "Abrir o terminal simulado", rewardXp: 20, rewardCoins: 10 },
  { id: "runHelp", text: "Executar o comando help", rewardXp: 20, rewardCoins: 10 },
  { id: "openProfile", text: "Visitar o perfil do jogador", rewardXp: 20, rewardCoins: 10 }
];

const defaultState = {
  playerName: "Aluno",
  xp: 0,
  coins: 0,
  score: 0,
  completed: {},
  achievements: {},
  stats: {
    attempts: 0,
    correct: 0,
    terminalCommands: 0,
    lastMission: "Nenhuma"
  },
  sound: true
};

let state = loadState();
let daily = loadDaily();
let currentMission = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initTerminal();
  initGlobalButtons();
  renderAll();
  openScreen("dashboard");
});

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function loadDaily() {
  try {
    const data = JSON.parse(localStorage.getItem(DAILY_KEY) || "{}");
    if (data.date !== todayKey()) {
      return { date: todayKey(), done: {}, claimed: {} };
    }
    return data;
  } catch {
    return { date: todayKey(), done: {}, claimed: {} };
  }
}

function saveDaily() {
  localStorage.setItem(DAILY_KEY, JSON.stringify(daily));
  renderDaily();
}

function initNavigation() {
  $$(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => openScreen(btn.dataset.screen));
  });

  document.body.addEventListener("click", (e) => {
    const jump = e.target.closest("[data-screen-jump]");
    if (jump) openScreen(jump.dataset.screenJump);

    const openMissionBtn = e.target.closest("[data-open-mission]");
    if (openMissionBtn) openMission(openMissionBtn.dataset.openMission);
  });

  $("#mobileMenu").addEventListener("click", () => {
    $("#sidebar").classList.toggle("open");
  });
}

function openScreen(id) {
  $$(".screen").forEach(s => s.classList.remove("active"));
  $$(".nav-btn").forEach(b => b.classList.remove("active"));
  $("#" + id).classList.add("active");
  document.querySelector(`[data-screen="${id}"]`)?.classList.add("active");
  $("#screenTitle").textContent = screenName(id);
  $("#sidebar").classList.remove("open");

  if (id === "terminal") markDailyDone("openTerminal");
  if (id === "profile") markDailyDone("openProfile");
  if (id === "report") renderReportChecklist();

  mentorMessage(id);
  renderAll();
}

function screenName(id) {
  return {
    dashboard: "Dashboard",
    terminal: "Terminal Simulado",
    missions: "Missões",
    lab: "Laboratório",
    profile: "Perfil",
    achievements: "Conquistas",
    report: "Relatório"
  }[id] || "Cyber Lab";
}

function mentorMessage(id) {
  const text = {
    dashboard: "Bem-vindo! Comece pela missão de Reconhecimento. Use as dicas e aprenda no seu ritmo.",
    terminal: "Este terminal é fake. Ele só retorna respostas fictícias para treino seguro.",
    missions: "Escolha uma missão. As primeiras são bem fáceis para iniciantes.",
    lab: "Leia o enunciado, use as pistas e conclua a tarefa.",
    profile: "Seu progresso fica salvo no navegador usando localStorage.",
    achievements: "Conquistas ajudam a acompanhar sua evolução no laboratório.",
    report: "O relatório final é fictício, mas treina uma habilidade muito importante."
  };
  if ($("#mentorText")) $("#mentorText").textContent = text[id] || text.dashboard;
}

function initGlobalButtons() {
  $("#resetBtn").addEventListener("click", resetProgress);
  $("#saveRankBtn").addEventListener("click", saveRanking);
  $("#saveNameBtn").addEventListener("click", savePlayerName);
  $("#generateReport").addEventListener("click", () => {
    generateReport();
    markDailyDone("generateReport");
  });
  $("#copyReport").addEventListener("click", copyReport);
  $("#soundBtn").addEventListener("click", toggleSound);
  $("#closeModal").addEventListener("click", closeAchievementModal);
  $("#modalOk").addEventListener("click", closeAchievementModal);
  $("#closeSummary").addEventListener("click", closeSummaryModal);
  $("#summaryOk").addEventListener("click", closeSummaryModal);
}

function resetProgress() {
  if (!confirm("Tem certeza que deseja resetar todo o progresso?")) return;
  state = structuredClone(defaultState);
  daily = { date: todayKey(), done: {}, claimed: {} };
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(DAILY_KEY);
  saveDaily();
  saveState();
  $("#reportText").value = "";
  toast("Progresso resetado com sucesso.");
}

function toggleSound() {
  state.sound = !state.sound;
  $("#soundBtn").textContent = state.sound ? "🔊 Som" : "🔇 Som";
  saveState();
  toast(state.sound ? "Som ativado." : "Som desativado.");
}

function savePlayerName() {
  const name = $("#playerNameInput").value.trim();
  if (!name) {
    toast("Digite um nome para salvar.");
    return;
  }
  state.playerName = name.slice(0, 24);
  saveState();
  toast("Nome salvo.");
}

function getLevel() {
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (state.xp >= level.min) current = level;
  }
  return current;
}

function getNextLevel() {
  return LEVELS.find(level => level.min > state.xp) || null;
}

function levelProgress() {
  const current = getLevel();
  const next = getNextLevel();
  if (!next) return 100;
  const previousMin = current.min;
  const total = next.min - previousMin;
  const currentXp = state.xp - previousMin;
  return Math.max(0, Math.min(100, Math.round((currentXp / total) * 100)));
}

function completedCount() {
  return Object.keys(state.completed).length;
}

function accuracy() {
  if (!state.stats.attempts) return 0;
  return Math.round((state.stats.correct / state.stats.attempts) * 100);
}

function renderAll() {
  renderHeaderStats();
  renderMissionCards();
  renderDaily();
  renderRanking();
  renderProfile();
  renderAchievements();
  renderReportChecklist();
}

function renderHeaderStats() {
  const level = getLevel();
  const next = getNextLevel();

  $("#miniName").textContent = state.playerName;
  $("#levelName").textContent = level.name;
  $("#xpCount").textContent = `${state.xp} XP`;
  $("#coinCount").textContent = `${state.coins} CC`;
  $("#xpBar").style.width = `${levelProgress()}%`;
  $("#nextLevel").textContent = next ? `Próximo nível: ${next.min} XP` : "Nível máximo alcançado";
  $("#soundBtn").textContent = state.sound ? "🔊 Som" : "🔇 Som";

  $("#dashXp").textContent = state.xp;
  $("#dashCoins").textContent = state.coins;
  $("#dashMissions").textContent = `${completedCount()}/${MISSIONS.length}`;
  $("#dashAccuracy").textContent = `${accuracy()}%`;
}

function renderMissionCards() {
  $("#missionCards").innerHTML = MISSIONS.map(mission => {
    const done = !!state.completed[mission.id];
    return `
      <article class="mission-card">
        <div>
          <div class="mission-top">
            <div class="mission-icon">${mission.icon}</div>
            <span class="status ${done ? "done" : ""}">${done ? "Concluída" : "Pendente"}</span>
          </div>
          <h3>${mission.title}</h3>
          <p>${mission.short}</p>
          <div class="rewards">
            <span>+${mission.xp} XP</span>
            <span>+${mission.coins} CC</span>
            <span>+${mission.score} pts</span>
          </div>
        </div>
        <button class="${done ? "secondary" : "primary"} full" data-open-mission="${mission.id}">
          ${done ? "Revisar missão" : "Abrir missão"}
        </button>
      </article>
    `;
  }).join("");
}

function renderDaily() {
  $("#dailyList").innerHTML = DAILY_TASKS.map(task => {
    const done = !!daily.done[task.id];
    const claimed = !!daily.claimed[task.id];
    return `
      <div class="daily-item ${done ? "done" : ""}">
        <div>
          <strong>${done ? "✅" : "⬜"} ${task.text}</strong><br>
          <small>Recompensa: ${task.rewardXp} XP + ${task.rewardCoins} CC</small>
        </div>
        <button class="${claimed ? "ghost" : "secondary"} mini" ${!done || claimed ? "disabled" : ""} onclick="claimDaily('${task.id}')">
          ${claimed ? "Resgatado" : "Resgatar"}
        </button>
      </div>
    `;
  }).join("");
}

function markDailyDone(id) {
  if (!daily.done[id]) {
    daily.done[id] = true;
    saveDaily();
  }
}

window.claimDaily = function(id) {
  const task = DAILY_TASKS.find(t => t.id === id);
  if (!task || !daily.done[id] || daily.claimed[id]) return;
  daily.claimed[id] = true;
  state.xp += task.rewardXp;
  state.coins += task.rewardCoins;
  saveDaily();
  saveState();
  playTone();
  toast(`Missão diária resgatada: +${task.rewardXp} XP, +${task.rewardCoins} CyberCoins.`);
};

function renderRanking() {
  const ranking = JSON.parse(localStorage.getItem(RANK_KEY) || "[]");
  const fallback = [
    { name: "Mentor Cyber", score: 980 },
    { name: "Bug Hunter Jr.", score: 720 },
    { name: "Aluno Demo", score: 420 }
  ];
  const list = [...ranking, ...fallback].sort((a, b) => b.score - a.score).slice(0, 5);
  $("#rankingList").innerHTML = list.map((item, i) => `
    <div class="rank-item">
      <strong>#${i + 1} ${escapeHtml(item.name)}</strong>
      <span>${item.score} pts</span>
    </div>
  `).join("");
}

function saveRanking() {
  const ranking = JSON.parse(localStorage.getItem(RANK_KEY) || "[]");
  ranking.push({
    name: state.playerName || "Aluno",
    score: state.score,
    date: new Date().toLocaleString("pt-BR")
  });
  ranking.sort((a, b) => b.score - a.score);
  localStorage.setItem(RANK_KEY, JSON.stringify(ranking.slice(0, 10)));
  renderRanking();
  toast("Pontuação salva no ranking local.");
}

function renderProfile() {
  $("#playerNameInput").value = state.playerName;
  $("#profileLevel").textContent = getLevel().name;
  $("#profileXp").textContent = state.xp;
  $("#profileCoins").textContent = state.coins;
  $("#profileScore").textContent = state.score;
  $("#profileDone").textContent = `${completedCount()}/${MISSIONS.length}`;
  $("#profileCorrect").textContent = state.stats.correct;
  $("#profileAttempts").textContent = state.stats.attempts;
  $("#profileAccuracy").textContent = `${accuracy()}%`;
  $("#profileLast").textContent = state.stats.lastMission;
}

function renderAchievements() {
  $("#achievementGrid").innerHTML = ACHIEVEMENTS.map(a => {
    const unlocked = !!state.achievements[a.id];
    return `
      <article class="achievement-card ${unlocked ? "unlocked" : ""}">
        <div>
          <div class="a-icon">${unlocked ? a.icon : "🔒"}</div>
          <h4>${a.title}</h4>
          <p>${a.desc}</p>
        </div>
      </article>
    `;
  }).join("");
}

function openMission(id) {
  const mission = MISSIONS.find(m => m.id === id);
  if (!mission) return;
  currentMission = mission;
  $("#labTitle").textContent = mission.title;
  $("#labDesc").textContent = mission.short;
  $("#labContent").innerHTML = mission.render();
  openScreen("lab");
  attachMissionEvents(id);
}

function attachMissionEvents(id) {
  if (id === "recon") attachReconEvents();
  if (id === "terminal") attachTerminalMissionEvents();
  if (id === "password") attachPasswordEvents();
  if (id === "phishing") attachPhishingEvents();
  if (id === "panel") attachPanelEvents();
  if (id === "report") attachReportMissionEvents();
}

function completeMission(id) {
  const mission = MISSIONS.find(m => m.id === id);
  if (!mission) return;

  if (!state.completed[id]) {
    state.completed[id] = {
      date: new Date().toLocaleString("pt-BR"),
      title: mission.title,
      risk: mission.risk,
      vuln: mission.vuln,
      fix: mission.fix
    };
    state.xp += mission.xp;
    state.coins += mission.coins;
    state.score += mission.score;
    state.stats.correct += 1;
    state.stats.lastMission = mission.title;
    playTone();
    showMissionSummary(mission);
    checkAchievements();
  } else {
    toast("Missão já estava concluída. Você pode revisar quantas vezes quiser.");
  }

  saveState();
}

function attempt() {
  state.stats.attempts += 1;
  saveState();
}

function showMissionSummary(mission) {
  $("#summaryTitle").textContent = mission.title;
  $("#summaryDesc").textContent = "Parabéns! Você concluiu a missão e recebeu recompensas.";
  $("#summaryXp").textContent = `+${mission.xp}`;
  $("#summaryCoins").textContent = `+${mission.coins}`;
  $("#summaryScore").textContent = `+${mission.score}`;
  $("#missionSummary").classList.remove("hidden");
}

function closeSummaryModal() {
  $("#missionSummary").classList.add("hidden");
}

function unlockAchievement(id) {
  if (state.achievements[id]) return;
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (!a) return;
  state.achievements[id] = new Date().toLocaleString("pt-BR");
  showAchievementModal(a);
}

function checkAchievements() {
  if (state.stats.terminalCommands > 0) unlockAchievement("firstScan");
  if (state.completed.password) unlockAchievement("weakHunter");
  if (state.completed.phishing) unlockAchievement("phishingDetector");
  if (state.completed.panel) unlockAchievement("riskAnalyst");
  if (state.completed.report) unlockAchievement("firstReport");
  if (completedCount() >= 5) unlockAchievement("fiveMissions");
  if (state.score >= 500) unlockAchievement("topStudent");
  if (completedCount() === MISSIONS.length) unlockAchievement("beginnerPentester");
}

function showAchievementModal(a) {
  $("#modalIcon").textContent = a.icon;
  $("#modalTitle").textContent = a.title;
  $("#modalDesc").textContent = a.desc;
  $("#achievementModal").classList.remove("hidden");
  playTone(680, 0.12);
}

function closeAchievementModal() {
  $("#achievementModal").classList.add("hidden");
}

function toast(message) {
  const box = $("#toast");
  box.textContent = message;
  box.classList.add("show");
  setTimeout(() => box.classList.remove("show"), 2600);
}

function playTone(freq = 520, duration = 0.08) {
  if (!state.sound) return;
  try {
    const audio = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    osc.type = "sine";
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      audio.close();
    }, duration * 1000);
  } catch {}
}

/* Terminal fake */
function initTerminal() {
  $("#runCommand").addEventListener("click", runTerminalCommand);
  $("#terminalInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") runTerminalCommand();
  });
}

function terminalLine(text, type = "") {
  const div = document.createElement("div");
  div.className = "term-line " + type;
  div.innerHTML = text;
  $("#terminalOutput").appendChild(div);
  $("#terminalOutput").scrollTop = $("#terminalOutput").scrollHeight;
}

function runTerminalCommand() {
  const input = $("#terminalInput");
  const cmd = input.value.trim().toLowerCase();
  if (!cmd) return;
  terminalLine(`cyberlab&gt; ${escapeHtml(cmd)}`, "command");
  input.value = "";
  state.stats.terminalCommands += 1;

  if (cmd === "clear") {
    $("#terminalOutput").innerHTML = "";
    saveState();
    return;
  }

  const responses = {
    help: `Comandos disponíveis:<br>
      <strong>help</strong> - lista comandos<br>
      <strong>scan</strong> - scan fictício do laboratório<br>
      <strong>whois</strong> - dados fictícios da empresa<br>
      <strong>dir</strong> - arquivos fictícios<br>
      <strong>report</strong> - resumo do progresso<br>
      <strong>clear</strong> - limpa o terminal`,
    scan: `Scan simulado finalizado.<br>
      Host: lab-cyber.local<br>
      Portas encontradas:<br>
      80/tcp - HTTP<br>
      443/tcp - HTTPS<br>
      22/tcp - SSH simulado<br>
      Risco: Médio<br>
      Observação: ambiente fictício para treinamento.`,
    whois: `WHOIS fictício:<br>
      Empresa: CyberNova Solutions<br>
      Domínio: lab-cyber.local<br>
      E-mail exposto: suporte@cybernova.local<br>
      Servidor: Apache/2.4 Lab<br>
      Tecnologia: React + API simulada`,
    dir: `Arquivos fictícios encontrados:<br>
      /index.html<br>
      /assets/logo.svg<br>
      /backup-antigo.txt<br>
      /login-demo<br>
      /relatorio-modelo.txt`,
    report: `Resumo do progresso:<br>
      Jogador: ${escapeHtml(state.playerName)}<br>
      XP: ${state.xp}<br>
      CyberCoins: ${state.coins}<br>
      Missões concluídas: ${completedCount()}/${MISSIONS.length}<br>
      Pontuação: ${state.score}`
  };

  if (cmd === "help") markDailyDone("runHelp");

  if (cmd === "scan") {
    unlockAchievement("firstScan");
    const terminalMissionDone = !!state.completed.terminal;
    if (!terminalMissionDone) toast("Dica: volte na Missão 2 e valide o terminal simulado.");
  }

  terminalLine(responses[cmd] || `Comando não reconhecido. Digite <strong>help</strong>.`, responses[cmd] ? "success" : "error");
  saveState();
}

/* Mission renderers */
function renderReconMission() {
  return `
    <div class="challenge-grid">
      <div class="glass">
        <h3>Site fictício da empresa alvo</h3>
        <div class="fake-site">
          <div class="fake-site-head">
            <strong>CyberNova Solutions</strong>
            <span>lab-cyber.local</span>
          </div>
          <div class="fake-site-body">
            <p>Empresa fictícia de tecnologia usando React e Apache/2.4 Lab.</p>
            <div class="info-line"><span>Contato público</span><strong>suporte@cybernova.local</strong></div>
            <div class="info-line"><span>Servidor</span><strong>Apache/2.4 Lab</strong></div>
            <div class="info-line"><span>Tecnologia</span><strong>React + API simulada</strong></div>
            <div class="info-line"><span>Possível ponto fraco</span><strong>E-mail exposto</strong></div>
          </div>
        </div>
      </div>
      <div class="glass">
        <h3>Responda o reconhecimento</h3>
        <label>Nome da empresa</label>
        <input id="reconCompany" placeholder="Nome da empresa" />
        <label>E-mail exposto</label>
        <input id="reconEmail" placeholder="email@..." />
        <label>Tecnologia usada</label>
        <input id="reconTech" placeholder="Tecnologia" />
        <label>Servidor fictício</label>
        <input id="reconServer" placeholder="Servidor" />
        <label>Ponto fraco observado</label>
        <input id="reconWeak" placeholder="Ponto fraco" />
        <div class="actions">
          <button class="secondary" id="fillRecon">Preencher exemplo</button>
          <button class="primary" id="checkRecon">Validar missão</button>
        </div>
        <div id="reconFeedback" class="feedback">Preencha com as informações do site fictício.</div>
      </div>
    </div>
  `;
}

function attachReconEvents() {
  $("#fillRecon").addEventListener("click", () => {
    $("#reconCompany").value = "CyberNova Solutions";
    $("#reconEmail").value = "suporte@cybernova.local";
    $("#reconTech").value = "React";
    $("#reconServer").value = "Apache/2.4 Lab";
    $("#reconWeak").value = "E-mail exposto";
  });

  $("#checkRecon").addEventListener("click", () => {
    attempt();
    const values = [
      $("#reconCompany").value.toLowerCase().includes("cybernova"),
      $("#reconEmail").value.toLowerCase().includes("suporte@cybernova.local"),
      $("#reconTech").value.toLowerCase().includes("react"),
      $("#reconServer").value.toLowerCase().includes("apache"),
      $("#reconWeak").value.toLowerCase().includes("email") || $("#reconWeak").value.toLowerCase().includes("e-mail")
    ];
    if (values.filter(Boolean).length >= 4) {
      $("#reconFeedback").className = "feedback success";
      $("#reconFeedback").innerHTML = "Reconhecimento correto. Você identificou informações públicas importantes.";
      completeMission("recon");
    } else {
      $("#reconFeedback").className = "feedback error";
      $("#reconFeedback").innerHTML = "Ainda falta alguma informação. Use o botão de exemplo se quiser facilitar.";
    }
  });
}

function renderTerminalMission() {
  return `
    <div class="challenge-grid">
      <div class="glass">
        <h3>Objetivo</h3>
        <p>Abra o terminal simulado e execute pelo menos os comandos <strong>help</strong> e <strong>scan</strong>.</p>
        <p>Depois volte aqui e clique em validar.</p>
        <div class="actions">
          <button class="secondary" data-screen-jump="terminal">Abrir terminal</button>
          <button class="primary" id="checkTerminalMission">Validar missão</button>
        </div>
        <div id="terminalMissionFeedback" class="feedback">Comandos executados: ${state.stats.terminalCommands}</div>
      </div>
      <div class="glass">
        <h3>Dica fácil</h3>
        <p>Este terminal é fake. Ele não acessa internet e não faz scan real. É apenas uma simulação visual.</p>
        <div class="notice">Comando recomendado: <strong>scan</strong></div>
      </div>
    </div>
  `;
}

function attachTerminalMissionEvents() {
  $("#checkTerminalMission").addEventListener("click", () => {
    attempt();
    if (state.stats.terminalCommands > 0) {
      $("#terminalMissionFeedback").className = "feedback success";
      $("#terminalMissionFeedback").innerHTML = "Terminal usado com sucesso.";
      completeMission("terminal");
    } else {
      $("#terminalMissionFeedback").className = "feedback error";
      $("#terminalMissionFeedback").innerHTML = "Abra o terminal e execute pelo menos um comando.";
    }
  });
}

function renderPasswordMission() {
  return `
    <div class="challenge-grid">
      <div class="glass">
        <h3>Escolha a senha mais fraca</h3>
        <p>Uma senha fraca costuma ser curta, previsível ou muito comum.</p>
        <div class="choice-list" id="passwordChoices">
          ${["admin123", "Xk92!zPq@19", "Cliente@2026", "empresa123"].map(p => `<button class="choice" data-pass="${p}">${p}</button>`).join("")}
        </div>
        <div id="passFeedback" class="feedback">Selecione uma opção.</div>
      </div>
      <div class="glass">
        <h3>Explicação</h3>
        <p><strong>admin123</strong> é muito comum e fácil de adivinhar. Senhas devem ser longas, únicas e difíceis de prever.</p>
      </div>
    </div>
  `;
}

function attachPasswordEvents() {
  $$("#passwordChoices .choice").forEach(btn => {
    btn.addEventListener("click", () => {
      attempt();
      $$("#passwordChoices .choice").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      if (btn.dataset.pass === "admin123") {
        $("#passFeedback").className = "feedback success";
        $("#passFeedback").innerHTML = "Correto! <strong>admin123</strong> é previsível e muito usada.";
        completeMission("password");
      } else {
        $("#passFeedback").className = "feedback error";
        $("#passFeedback").innerHTML = "Essa não é a pior opção da lista. Procure a mais comum e previsível.";
      }
    });
  });
}

function renderPhishingMission() {
  return `
    <div class="challenge-grid">
      <div class="glass">
        <h3>Qual e-mail parece golpe?</h3>
        <div class="email-card">
          <strong>A) RH CyberNova</strong>
          <small>rh@cybernova.local</small>
          <p>Segue o calendário de treinamentos internos do mês.</p>
          <button class="choice" data-mail="a">Escolher A</button>
        </div>
        <div class="email-card">
          <strong>B) Suporte Segurança</strong>
          <small>seguranca-conta@cybernova.local</small>
          <p>Seu acesso expira em 24h. Confirme sua senha no portal interno oficial.</p>
          <button class="choice" data-mail="b">Escolher B</button>
        </div>
        <div class="email-card">
          <strong>C) PREMIO URGENTE !!!</strong>
          <small>ganhe-agora@premio-facil.ru</small>
          <p>Clique no link suspeito e informe sua senha para liberar seu prêmio.</p>
          <button class="choice" data-mail="c">Escolher C</button>
        </div>
        <div id="phishingFeedback" class="feedback">Leia remetente, urgência e pedido de senha.</div>
      </div>
      <div class="glass">
        <h3>Pistas de phishing</h3>
        <p>Erros de português, remetente estranho, urgência falsa, promessa de prêmio e pedido de senha são sinais de golpe.</p>
      </div>
    </div>
  `;
}

function attachPhishingEvents() {
  $$("[data-mail]").forEach(btn => {
    btn.addEventListener("click", () => {
      attempt();
      if (btn.dataset.mail === "c") {
        $("#phishingFeedback").className = "feedback success";
        $("#phishingFeedback").innerHTML = "Correto! O e-mail C tem remetente estranho, urgência, promessa falsa e pede senha.";
        completeMission("phishing");
      } else {
        $("#phishingFeedback").className = "feedback error";
        $("#phishingFeedback").innerHTML = "Esse e-mail pode exigir atenção, mas o golpe mais claro é o que pede senha e promete prêmio.";
      }
    });
  });
}

function renderPanelMission() {
  const options = [
    "Usuário admin aparece como dica na tela",
    "Mensagem de erro informa exatamente o que está errado",
    "Não há bloqueio após várias tentativas",
    "Não existe autenticação em duas etapas",
    "O botão é verde neon"
  ];

  return `
    <div class="challenge-grid">
      <div class="glass">
        <h3>Painel fictício</h3>
        <div class="login-sim">
          <label>Usuário</label>
          <input value="admin" readonly />
          <label>Senha</label>
          <input value="senha incorreta" readonly />
          <button class="primary full">Entrar</button>
          <div class="alert-box">Erro: usuário admin existe, mas a senha admin123 está incorreta.</div>
          <p class="muted">Tentativas: ilimitadas • MFA: desativado</p>
        </div>
      </div>
      <div class="glass">
        <h3>Marque os problemas</h3>
        <div class="vuln-list">
          ${options.map((op, i) => `<label><input type="checkbox" value="${i}"> ${op}</label>`).join("")}
        </div>
        <button class="primary full" id="checkPanel">Validar análise</button>
        <div id="panelFeedback" class="feedback">Marque as pistas ruins de segurança.</div>
      </div>
    </div>
  `;
}

function attachPanelEvents() {
  $("#checkPanel").addEventListener("click", () => {
    attempt();
    const checked = $$(".vuln-list input:checked").map(i => Number(i.value));
    const correct = [0,1,2,3];
    const hasWrong = checked.includes(4);
    const ok = correct.every(x => checked.includes(x)) && !hasWrong;
    if (ok) {
      $("#panelFeedback").className = "feedback success";
      $("#panelFeedback").innerHTML = "Análise correta. Essas pistas indicam práticas ruins no painel fictício.";
      completeMission("panel");
    } else {
      $("#panelFeedback").className = "feedback error";
      $("#panelFeedback").innerHTML = "Revise as opções. Visual bonito do botão não é vulnerabilidade.";
    }
  });
}

function renderReportMission() {
  return `
    <div class="challenge-grid">
      <div class="glass">
        <h3>Objetivo final</h3>
        <p>Gere o relatório na seção Relatório e copie o texto. Depois clique em validar.</p>
        <div class="actions">
          <button class="secondary" data-screen-jump="report">Abrir relatório</button>
          <button class="primary" id="validateReportMission">Validar missão final</button>
        </div>
        <div id="reportMissionFeedback" class="feedback">Relatório gerado: ${$("#reportText")?.value ? "sim" : "não"}</div>
      </div>
      <div class="glass">
        <h3>Dica</h3>
        <p>Um bom relatório mostra vulnerabilidade, risco, explicação simples e recomendação de correção.</p>
      </div>
    </div>
  `;
}

function attachReportMissionEvents() {
  $("#validateReportMission").addEventListener("click", () => {
    attempt();
    if ($("#reportText").value.trim().length > 80 || completedCount() >= 5) {
      $("#reportMissionFeedback").className = "feedback success";
      $("#reportMissionFeedback").innerHTML = "Relatório validado.";
      completeMission("report");
    } else {
      $("#reportMissionFeedback").className = "feedback error";
      $("#reportMissionFeedback").innerHTML = "Gere o relatório na seção Relatório primeiro.";
    }
  });
}

/* Report */
function generateReport() {
  const findings = MISSIONS.filter(m => state.completed[m.id] || m.id !== "report");
  const date = new Date().toLocaleString("pt-BR");
  const done = completedCount();

  const lines = [
    "RELATÓRIO FICTÍCIO DE PENTEST — CYBER LAB ACADEMY",
    "====================================================",
    "",
    `Jogador: ${state.playerName}`,
    `Data: ${date}`,
    `Ambiente: lab-cyber.local (fictício e simulado)`,
    `Missões concluídas: ${done}/${MISSIONS.length}`,
    `XP: ${state.xp}`,
    `CyberCoins: ${state.coins}`,
    `Pontuação: ${state.score}`,
    "",
    "Resumo executivo:",
    "Este relatório apresenta achados educativos identificados em um ambiente 100% fictício. O objetivo é treinar observação, análise de risco e escrita de recomendações básicas.",
    "",
    "Achados:",
    ...findings.map((m, i) => [
      "",
      `${i + 1}. ${m.vuln}`,
      `   Risco: ${m.risk}`,
      `   Explicação: ${simpleExplanation(m.id)}`,
      `   Recomendação: ${m.fix}`
    ].join("\n")),
    "",
    "Conclusão:",
    "O laboratório reforça boas práticas como reduzir exposição de informações, usar senhas fortes, desconfiar de phishing, proteger painéis e documentar riscos.",
    "",
    "Observação legal:",
    "Este relatório é fictício. Nenhum sistema real foi atacado, acessado ou testado."
  ];

  $("#reportText").value = lines.join("\n");
  toast("Relatório gerado.");
  unlockAchievement("firstReport");
  saveState();
}

function simpleExplanation(id) {
  return {
    recon: "Informações públicas podem ajudar um atacante a conhecer melhor o ambiente.",
    terminal: "Mapear serviços ajuda a entender superfícies de exposição, mesmo em simulações.",
    password: "Senhas previsíveis facilitam acesso indevido.",
    phishing: "E-mails falsos tentam induzir o usuário a entregar dados sensíveis.",
    panel: "Mensagens detalhadas e ausência de proteções aumentam o risco de abuso.",
    report: "Documentar achados ajuda a priorizar correções."
  }[id] || "Achado educativo identificado durante o laboratório.";
}

async function copyReport() {
  const text = $("#reportText").value.trim();
  if (!text) {
    toast("Gere o relatório antes de copiar.");
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    toast("Relatório copiado.");
  } catch {
    $("#reportText").select();
    document.execCommand("copy");
    toast("Relatório copiado.");
  }
}

function renderReportChecklist() {
  const checks = [
    { text: "Reconhecimento concluído", done: !!state.completed.recon },
    { text: "Terminal simulado usado", done: !!state.completed.terminal || state.stats.terminalCommands > 0 },
    { text: "Senha fraca identificada", done: !!state.completed.password },
    { text: "Phishing analisado", done: !!state.completed.phishing },
    { text: "Painel vulnerável analisado", done: !!state.completed.panel },
    { text: "Relatório gerado", done: !!$("#reportText")?.value }
  ];
  if (!$("#reportChecklist")) return;
  $("#reportChecklist").innerHTML = checks.map(c => `
    <div class="check-row ${c.done ? "done" : ""}">
      <strong>${c.text}</strong>
      <span>${c.done ? "✅" : "⬜"}</span>
    </div>
  `).join("");
}

/* Helpers */
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
