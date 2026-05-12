/* ─────────────────────────────────────────
   app.js  —  Capicúa25 · Lógica principal
   ───────────────────────────────────────── */

/* ══════════════════════════════════════════
   STATE
══════════════════════════════════════════ */
let players    = [];   // { name, score }
let maxScore   = 200;
let quickPts   = 25;
let round      = 1;
let history    = [];
let gameActive = false;

/* ══════════════════════════════════════════
   QUICK PTS
══════════════════════════════════════════ */
function setQuick(val) {
  quickPts = val;
  document.querySelectorAll('.quick-btn').forEach(b => {
    b.classList.toggle('active', parseInt(b.textContent) === val);
  });
  document.getElementById('quickDisplay').textContent    = 'Pase';
  document.getElementById('quickPtsDisplay').textContent = val + 'pts';
  renderScores();
}

/* ══════════════════════════════════════════
   PLAYER NAME FIELDS
══════════════════════════════════════════ */
function buildNameInputs() {
  const n    = parseInt(document.getElementById('numPlayers').value) || 2;
  const wrap = document.getElementById('playerNames');
  wrap.innerHTML = '';

  for (let i = 0; i < n; i++) {
    const d = document.createElement('div');
    d.className = 'field';
    d.innerHTML = `
      <label>Jugador / Equipo ${i + 1}</label>
      <input type="text" id="pname${i}" placeholder="Nombre ${i + 1}"
             maxlength="20" value="${players[i]?.name || ''}">`;
    wrap.appendChild(d);
  }
}

document.getElementById('numPlayers').addEventListener('input', buildNameInputs);
buildNameInputs(); // init on load

/* ══════════════════════════════════════════
   GAME LIFECYCLE
══════════════════════════════════════════ */
function startGame() {
  const n = parseInt(document.getElementById('numPlayers').value) || 2;
  maxScore = parseInt(document.getElementById('maxScore').value)  || 200;

  players = [];
  for (let i = 0; i < n; i++) {
    const name = document.getElementById(`pname${i}`)?.value.trim() || `Jugador ${i + 1}`;
    players.push({ name, score: 0 });
  }

  round  = 1;
  history = [];
  gameActive = true;

  document.getElementById('metaDisplay').textContent    = maxScore;
  document.getElementById('roundDisplay').textContent   = round;
  document.getElementById('quickDisplay').textContent   = 'Pase';
  document.getElementById('quickPtsDisplay').textContent = quickPts + 'pts';

  document.getElementById('configPanel').style.display = 'none';
  document.getElementById('scoreboard').classList.add('visible');

  renderScores();
  renderHistory();
}

function showConfig() {
  document.getElementById('configPanel').style.display = '';
  document.getElementById('scoreboard').classList.remove('visible');
  gameActive = false;
  buildNameInputs();
}

function resetConfig() {
  document.getElementById('numPlayers').value = 2;
  document.getElementById('maxScore').value   = 200;
  players = [];
  buildNameInputs();
}

function resetGame() {
  players.forEach(p => p.score = 0);
  round   = 1;
  history = [];
  document.getElementById('roundDisplay').textContent = round;
  renderScores();
  renderHistory();
}

/* ══════════════════════════════════════════
   RENDER SCORES
══════════════════════════════════════════ */
function renderScores() {
  const grid       = document.getElementById('scoresGrid');
  grid.innerHTML   = '';
  const maxCurrent = Math.max(...players.map(p => p.score));

  players.forEach((p, i) => {
    const pct   = Math.min(100, (p.score / maxScore) * 100);
    const isWin = p.score === maxCurrent && p.score > 0;
    const isLose = maxCurrent > 0 && p.score < maxCurrent;

    const card = document.createElement('div');
    card.className = `player-card${isWin ? ' winning' : (isLose ? ' loser' : '')}`;
    card.innerHTML = `
      <div class="badge-winner">★ Líder</div>
      <div class="player-name">${esc(p.name)}</div>
      <div class="player-score">${p.score}</div>
      <div class="progress-wrap">
        <div class="progress-bar" style="width:${pct}%"></div>
      </div>
      <div class="player-actions">
        <button class="score-btn add"       onclick="addScore(${i})"  title="Sumar manual">+pts</button>
        <button class="score-btn quick-add" onclick="addQuick(${i})"  title="Sumar ${quickPts} pts">
          ${quickPts === 100 ? 'Salida' : 'Vuelta'} +${quickPts}
        </button>
      </div>`;
    grid.appendChild(card);
  });
}

/* ══════════════════════════════════════════
   SCORE ACTIONS
══════════════════════════════════════════ */
function addQuick(i) {
  applyScore(i, quickPts);
}

function addScore(i) {
  const val = parseInt(prompt(`Puntos a sumar para ${players[i].name}:`));
  if (!isNaN(val) && val > 0) applyScore(i, val);
}

function applyScore(i, delta) {
  players[i].score = Math.max(0, players[i].score + delta);
  round++;
  document.getElementById('roundDisplay').textContent = round;
  logHistory(i, players[i].name, delta);
  renderScores();
  checkWinner();
}

/* ══════════════════════════════════════════
   HISTORY
══════════════════════════════════════════ */
function logHistory(playerIndex, name, delta) {
  history.unshift({
    id: Date.now() + Math.random(),
    playerIndex,
    name,
    delta,
    round
  });
  renderHistory();
}

function deleteHistoryEntry(id) {
  const entry = history.find(h => h.id === id);
  if (!entry) return;

  const pi = entry.playerIndex;
  if (players[pi]) {
    players[pi].score = Math.max(0, players[pi].score - entry.delta);
  }
  history = history.filter(h => h.id !== id);
  renderHistory();
  renderScores();
}

function renderHistory() {
  const el = document.getElementById('historyList');

  if (!history.length) {
    el.innerHTML = '<div style="color:var(--text3);font-size:.85rem;padding:8px 0;">Aún no hay movimientos.</div>';
    return;
  }

  el.innerHTML = history.slice(0, 40).map(h => `
    <div class="history-item">
      <div class="hi-left">
        <span style="color:var(--text3);font-family:'Courier New',monospace;font-size:.75rem;">R${h.round}</span>
        <span>${esc(h.name)}</span>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="hi-pts">${h.delta > 0 ? '+' : ''}${h.delta} pts</span>
        <button
          onclick="deleteHistoryEntry(${h.id})"
          title="Eliminar entrada"
          style="background:none;border:none;cursor:pointer;color:var(--text3);font-size:.85rem;padding:2px 4px;border-radius:4px;transition:color .2s;"
          onmouseover="this.style.color='var(--danger)'"
          onmouseout="this.style.color='var(--text3)'">✕</button>
      </div>
    </div>`).join('');
}

function clearHistory() {
  history = [];
  renderHistory();
}

/* ══════════════════════════════════════════
   WIN CHECK
══════════════════════════════════════════ */
function checkWinner() {
  const winner = players.find(p => p.score >= maxScore);
  if (winner) {
    document.getElementById('winnerName').textContent  = winner.name;
    document.getElementById('winnerScore').textContent = winner.score;
    document.getElementById('winnerModal').classList.add('open');
    launchConfetti();
  }
}

function closeModal() {
  document.getElementById('winnerModal').classList.remove('open');
}

/* ══════════════════════════════════════════
   CONFETTI
══════════════════════════════════════════ */
function launchConfetti() {
  const colors = ['#f5c542','#e8853a','#4ecdc4','#ff5a5a','#a78bfa','#34d399'];

  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.className  = 'confetti-piece';
    el.style.cssText = `
      left:${Math.random() * 100}vw;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      width:${6 + Math.random() * 8}px;
      height:${10 + Math.random() * 10}px;
      animation-duration:${1.5 + Math.random() * 2}s;
      animation-delay:${Math.random() * .8}s;
      transform:rotate(${Math.random() * 360}deg);
    `;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

/* ══════════════════════════════════════════
   UTILS
══════════════════════════════════════════ */
function esc(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ══════════════════════════════════════════
   SERVICE WORKER (offline support)
══════════════════════════════════════════ */
if ('serviceWorker' in navigator) {
  const swCode = `
    const CACHE = 'capicua25-v1';
    self.addEventListener('install', e => { self.skipWaiting(); });
    self.addEventListener('fetch', e => {
      e.respondWith(
        caches.match(e.request).then(r =>
          r || fetch(e.request).catch(() => new Response('', { status: 408 }))
        )
      );
    });
  `;
  const blob  = new Blob([swCode], { type: 'application/javascript' });
  const swUrl = URL.createObjectURL(blob);
  navigator.serviceWorker.register(swUrl).catch(() => {});
}
