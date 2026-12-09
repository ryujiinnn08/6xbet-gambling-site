const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('6x_' + k);
      return v === null ? d : JSON.parse(v);
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('6x_' + k, JSON.stringify(v));
    } catch (e) {}
  }
};

let bal = store.get('bal', 1000);
let wag = store.get('wag', 0);
let lastBet = 10;
let cur = null;

const money = n => '₱' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function setBal(n) {
  bal = Math.max(0, Math.round(n * 100) / 100);
  store.set('bal', bal);
  const b = $('#bal');
  b.textContent = money(bal);
  b.classList.remove('pulse');
  void b.offsetWidth;
  b.classList.add('pulse');
}

function vip() {
  const p = Math.min(wag / 10000 * 100, 100);
  $('#vipBar').style.width = Math.max(p, 2) + '%';
  $('#vipPct').textContent = p.toFixed(2) + '%';
}

function toast(m, t = '') {
  const d = document.createElement('div');
  d.className = 'tst ' + t;
  d.textContent = m;
  $('#toasts').append(d);
  setTimeout(() => d.remove(), 3000);
}

function takeBet() {
  const el = $('#bet');
  const v = Math.floor(parseFloat(el.value) * 100) / 100;
  if (!(v > 0)) {
    toast('Enter a bet above 0', 'bad');
    return 0;
  }
  if (v > bal) {
    toast(bal < 1 ? 'Out of credits. Open your wallet for a bonus.' : 'Not enough credits', 'bad');
    return 0;
  }
  lastBet = v;
  setBal(bal - v);
  wag += v;
  store.set('wag', wag);
  vip();
  return v;
}

const lock = on => { const b = $('#bet'); if (b) b.disabled = on; };
const res = (t, c = '') => { const r = $('#res'); if (r) { r.textContent = t; r.className = 'res ' + c; } };
const pay = a => { if (a > 0) { setBal(bal + a); toast('+' + money(a), 'win'); } };

const card = () => ({ r: 'A23456789TJQK'[Math.random() * 13 | 0], s: '♠♥♦♣'[Math.random() * 4 | 0] });
const cardEl = (c, hide) => hide
  ? '<div class="pc back"></div>'
  : `<div class="pc ${'♥♦'.includes(c.s) ? 'red' : ''}">${c.r === 'T' ? '10' : c.r}${c.s}</div>`;

const betBar = () => `
  <div class="mb-3">
    <label class="form-label small text-secondary">Bet amount (demo credits)</label>
    <div class="input-group">
      <input id="bet" type="number" min="1" step="1" value="${lastBet}" class="form-control inp">
      <button class="btn btn-alt" data-b="half">½</button>
      <button class="btn btn-alt" data-b="dbl">2×</button>
      <button class="btn btn-alt" data-b="max">Max</button>
    </div>
  </div>`;

document.addEventListener('click', e => {
  const b = e.target.closest('[data-b]');
  if (!b) return;
  const i = $('#bet');
  if (!i || i.disabled) return;
  const v = parseFloat(i.value) || 0;
  i.value = b.dataset.b === 'half'
    ? Math.max(1, Math.floor(v / 2 * 100) / 100)
    : b.dataset.b === 'dbl'
      ? Math.min(Math.floor(bal * 100) / 100, v * 2)
      : Math.floor(bal * 100) / 100;
});

const TILES = [
  ['blackjack', '🃏', 'Blackjack', 'linear-gradient(160deg,#ff9f1c,#b91c1c)', 868],
  ['baccarat', '🎴', 'Baccarat', 'linear-gradient(160deg,#ef4444,#7f1d1d)', 412],
  ['roulette', '🎡', 'Roulette', 'linear-gradient(160deg,#dc2626,#450a0a)', 1020],
  ['plinko', '🎯', 'Plinko', 'linear-gradient(160deg,#ffb703,#e85d04)', 918],
  ['crash', '✈️', 'Airplane Crash', 'linear-gradient(160deg,#fb923c,#9a3412)', 1530],
  ['chicken', '🐔', 'Chicken Crossing', 'linear-gradient(160deg,#facc15,#ea580c)', 213],
  ['mines', '💣', 'Mines', 'linear-gradient(160deg,#f97316,#7c2d12)', 1462],
  ['hilo', '↕️', 'Higher or Lower', 'linear-gradient(160deg,#ff6b35,#a4161a)', 377]
];

$('#games').innerHTML = TILES.map(([id, ic, nm, bg, n]) => `
  <div class="col-6 col-md-4 col-lg-3" data-name="${nm.toLowerCase()}">
    <a href="#" class="game" style="background:${bg}" data-game="${id}">
      <span class="ic">${ic}</span>${nm}<small>6XBET ORIGINALS</small>
    </a>
    <div class="playing" data-n="${n}">${n.toLocaleString()} playing</div>
  </div>`).join('');

const gameM = new bootstrap.Modal($('#gameModal'));
const infoM = new bootstrap.Modal($('#infoModal'));

function openGame(id) {
  cur = G[id];
  $('#gTitle').textContent = cur.name;
  $('#gBody').innerHTML = cur.html();
  cur.init();
  gameM.show();
}

$('#gameModal').addEventListener('hidden.bs.modal', () => {
  if (cur && cur.stop) cur.stop();
  cur = null;
  $('#gBody').innerHTML = '';
});

function info(t, h) {
  $('#iTitle').textContent = t;
  $('#iBody').innerHTML = h;
  infoM.show();
}

function claim() {
  const d = new Date().toDateString();
  if (store.get('claim', '') === d) return toast('Daily bonus already claimed', 'bad');
  store.set('claim', d);
  setBal(bal + 500);
  toast('+₱500 daily bonus', 'win');
}

function resetAll() {
  setBal(1000);
  wag = 0;
  store.set('wag', 0);
  vip();
  toast('Balance reset to ₱1,000');
}

const bar = (l, t) => `
  <div class="mb-3">
    <div class="d-flex justify-content-between small"><span>${l}</span><span>${Math.min(100, wag / t * 100).toFixed(0)}%</span></div>
    <div class="progress" style="height:8px;background:var(--panel2)">
      <div class="progress-bar bg-success" style="width:${Math.min(100, wag / t * 100)}%"></div>
    </div>
  </div>`;

const soon = t => [t, '<p class="mb-0">This section is coming soon. Try a casino game or live sports bet in the meantime!</p>'];

const INFO = {
  about: () => ['About 6xbEt', '<p>6xbEt is a Bootstrap 5 class project: a casino and sportsbook site that runs on <b>demo credits only</b>. No real money is ever used or won.</p>'],
  contact: () => ['Contact us', `<form onsubmit="event.preventDefault();toast('Message sent. Thanks!','win');infoM.hide()"><input class="form-control inp mb-2" placeholder="Name" required><input type="email" class="form-control inp mb-2" placeholder="Email" required><textarea class="form-control inp mb-3" rows="3" placeholder="Message" required></textarea><button class="btn btn-go w-100">Send message</button></form>`],
  promos: () => ['Promotions', '<p>Claim your free demo credits once a day.</p><button class="btn btn-go w-100" onclick="claim()">Claim ₱500 daily bonus</button>'],
  challenges: () => ['Challenges', `<p class="text-secondary">Wagered so far: <b class="text-white">${money(wag)}</b></p>${bar('Wager ₱1,000', 1000)}${bar('Wager ₱5,000', 5000)}${bar('Wager ₱10,000 (reach Bronze)', 10000)}`],
  vip: () => ['VIP Club', `<p>Wager ${money(10000)} in total to reach <b>Bronze</b>.</p>${bar('Progress to Bronze', 10000)}`],
  affiliate: () => soon('Affiliate'),
  sponsors: () => soon('Sponsorships'),
  blog: () => soon('Blog'),
  forum: () => soon('Forum'),
  rg: () => ['Responsible Gambling', '<p class="mb-0">Everything here uses fake credits, so nothing can be won or lost for real. Real gambling can be addictive. If you ever gamble for money, set limits and take breaks.</p>'],
  wallet: () => ['Wallet', `<h3 class="fw-bold">${money(bal)}</h3><p class="text-secondary">Demo credits only.</p><div class="d-grid gap-2"><button class="btn btn-go" onclick="claim();infoM.hide()">Claim ₱500 daily bonus</button><button class="btn btn-alt" onclick="resetAll();infoM.hide()">Reset to ₱1,000</button></div>`]
};

function go(k) {
  if (k === 'home') return scrollTo({ top: 0, behavior: 'smooth' });
  if (k === 'casino') return $('#gh').scrollIntoView({ behavior: 'smooth' });
  if (k === 'sports') return $('#sports-section').scrollIntoView({ behavior: 'smooth' });
  const [t, h] = INFO[k]();
  info(t, h);
}

document.addEventListener('click', e => {
  const a = e.target.closest('[data-go],[data-game]');
  if (!a) return;
  e.preventDefault();
  a.dataset.game ? openGame(a.dataset.game) : go(a.dataset.go);
});

$('#q').oninput = e => {
  const v = e.target.value.toLowerCase();
  $$('#games [data-name]').forEach(c => c.style.display = c.dataset.name.includes(v) ? '' : 'none');
};

document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    $('#q').focus();
  }
});

setInterval(() => $$('[data-n]').forEach(e => {
  let v = Math.max(50, +e.dataset.n + Math.round((Math.random() - 0.5) * 30));
  e.dataset.n = v;
  e.textContent = v.toLocaleString() + ' ' + (e.dataset.w || 'playing');
}), 2500);

let recordSportsBet = null;

(() => {
  let log = store.get('history', []);
  let open = [];
  let bonus = false;

  function record(r) {
    log.unshift({ g: r.game, b: r.bet, p: r.paid, t: Date.now() });
    log = log.slice(0, 500);
    store.set('history', log);
  }
  const finishAll = () => open.splice(0).forEach(record);

  recordSportsBet = (game, bet, paid) => record({ game, bet, paid });

  const baseTakeBet = takeBet;
  takeBet = function () {
    const bet = baseTakeBet();
    if (bet && cur && !cur.name.startsWith('Sports:')) {
      open.push({ game: cur.name, bet, paid: 0 });
    }
    return bet;
  };

  const baseSetBal = setBal;
  setBal = function (n) {
    const before = bal;
    baseSetBal(n);
    const gain = Math.round((bal - before) * 100) / 100;
    if (bonus || gain <= 0 || !open.length) return;
    open[0].paid += gain;
    if (open[0].game === 'Plinko') record(open.shift());
  };

  const skip = fn => () => { bonus = true; try { return fn(); } finally { bonus = false; } };
  claim = skip(claim);
  resetAll = skip(resetAll);

  new MutationObserver(changes => {
    if (changes.some(c => c.target.id === 'bet' && !c.target.disabled)) finishAll();
  }).observe($('#gBody'), { subtree: true, attributes: true, attributeFilter: ['disabled'] });

  $('#gameModal').addEventListener('hidden.bs.modal', finishAll);

  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + money(Math.abs(n));
  const color = n => n > 0 ? 'var(--go)' : n < 0 ? '#ff5a6a' : '#fff';

  function view() {
    const nets = log.map(r => Math.round((r.p - r.b) * 100) / 100);
    const total = nets.reduce((a, n) => a + n, 0);
    const stat = (label, value, c = '#fff') =>
      `<div class="col-4"><div class="stage text-center p-2"><div class="small text-secondary">${label}</div><b style="color:${c}">${value}</b></div></div>`;
    const rows = log.map((r, i) => `<tr>
      <td>${r.g}<br><small class="text-secondary">${new Date(r.t).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</small></td>
      <td class="text-end">${money(r.b)}</td>
      <td class="text-end">${money(r.p)}</td>
      <td class="text-end fw-bold" style="color:${color(nets[i])}">${signed(nets[i])}</td></tr>`).join('');
    return `<div class="row g-2 mb-3">
        ${stat('Wins', nets.filter(n => n > 0).length, 'var(--go)')}
        ${stat('Losses', nets.filter(n => n < 0).length, '#ff5a6a')}
        ${stat('Net', signed(Math.round(total * 100) / 100), color(Math.round(total * 100)))}
      </div>` + (log.length
      ? `<div class="table-responsive" style="max-height:45vh"><table class="table table-dark table-sm align-middle">
           <thead><tr><th>Game</th><th class="text-end">Bet</th><th class="text-end">Payout</th><th class="text-end">Net</th></tr></thead>
           <tbody>${rows}</tbody></table></div>
         <button class="btn btn-alt w-100" id="clearHist">Clear history</button>`
      : '<p class="text-secondary text-center mb-0">No bets yet. Play a game or place a sports bet to start your history.</p>');
  }

  INFO.history = () => ['Bet History', view()];

  $('#iBody').addEventListener('click', e => {
    if (e.target.id !== 'clearHist' || !confirm('Clear all bet history?')) return;
    log = [];
    store.set('history', log);
    $('#iBody').innerHTML = view();
  });

  $('#navMenu .navbar-nav').insertAdjacentHTML('beforeend',
    '<li class="nav-item"><a class="nav-link" href="#" data-go="history">History</a></li>');
})();

(() => {
  const PRIZES = [10, 50, 25, 100, 15, 250, 20, 75];
  const WEIGHTS = [20, 10, 18, 6, 20, 2, 16, 8];
  const COLORS = ['#d90429', '#e85d04', '#9d0208', '#f48c06'];
  const SEG = 360 / PRIZES.length;
  let spinning = false;

  const used = () => store.get('spin', '') === new Date().toDateString();

  const view = () => {
    const bg = PRIZES.map((_, i) => `${COLORS[i % COLORS.length]} ${i * SEG}deg ${(i + 1) * SEG}deg`).join(',');
    const labels = PRIZES.map((p, i) => `<span style="transform:rotate(${i * SEG + SEG / 2}deg) translateY(-92px)">₱${p}</span>`).join('');
    return `
      <div class="wheel-wrap"><div id="wheel" class="wheel" style="background:conic-gradient(${bg})">${labels}</div></div>
      <p id="spinMsg" class="text-center text-secondary">${used() ? 'You already spun today. Come back tomorrow!' : 'One free spin every day. Win demo credits!'}</p>
      <button id="spinBtn" class="btn btn-go w-100" ${used() ? 'disabled' : ''}>Spin the wheel</button>`;
  };

  INFO.spin = () => ['Daily Lucky Spin', view()];

  $('#iBody').addEventListener('click', e => {
    if (e.target.id !== 'spinBtn' || spinning || used()) return;
    spinning = true;
    e.target.disabled = true;
    store.set('spin', new Date().toDateString());

    let r = Math.random() * WEIGHTS.reduce((a, w) => a + w, 0), i = 0;
    while ((r -= WEIGHTS[i]) >= 0) i++;

    $('#wheel').style.transform = `rotate(${360 * 5 + 360 - (i * SEG + SEG / 2)}deg)`;

    setTimeout(() => {
      spinning = false;
      setBal(bal + PRIZES[i]);
      toast('+' + money(PRIZES[i]) + ' from Lucky Spin', 'win');
      const m = $('#spinMsg');
      if (m) m.textContent = `You won ${money(PRIZES[i])}! Come back tomorrow.`;
    }, 4200);
  });

  $('#navMenu .navbar-nav').insertAdjacentHTML('beforeend',
    '<li class="nav-item"><a class="nav-link" href="#" data-go="spin">Lucky Spin</a></li>');
})();

setBal(bal);
vip();
if (typeof renderSports === 'function') renderSports();