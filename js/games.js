/* =========================================================
   6xbEt Casino Mini-Games (Blackjack, Baccarat, Roulette,
   Plinko, Crash, Chicken Crossing, Mines, Higher or Lower)
   ========================================================= */

const G = {};

/* ---------- BLACKJACK ---------- */
const cv = c => c.r === 'A' ? 11 : 'TJQK'.includes(c.r) ? 10 : +c.r;
const tot = h => {
  let t = h.reduce((a, c) => a + cv(c), 0);
  let a = h.filter(c => c.r === 'A').length;
  while (t > 21 && a--) t -= 10;
  return t;
};

G.blackjack = {
  name: 'Blackjack',
  html: () => betBar() + `
    <div class="stage">
      <div class="lbl">Dealer <b id="dT"></b></div>
      <div id="dH" class="hand"></div>
      <div class="lbl mt-3">You <b id="pT"></b></div>
      <div id="pH" class="hand"></div>
      <div id="res" class="res"></div>
    </div>
    <div class="d-flex gap-2 mt-3">
      <button id="deal" class="btn btn-go flex-fill">Deal</button>
      <button id="hit" class="btn btn-alt flex-fill" disabled>Hit</button>
      <button id="stand" class="btn btn-alt flex-fill" disabled>Stand</button>
    </div>`,
  init() {
    let P = [], D = [], bet = 0, live = false;
    const show = () => {
      $('#dH').innerHTML = D.map((c, i) => cardEl(c, live && i === 1)).join('');
      $('#pH').innerHTML = P.map(c => cardEl(c)).join('');
      $('#dT').textContent = D.length ? (live ? cv(D[0]) : tot(D)) : '';
      $('#pT').textContent = P.length ? tot(P) : '';
    };
    const end = (m, msg) => {
      live = false;
      pay(bet * m);
      res(msg, m > 1 ? 'win' : m === 1 ? 'push' : 'lose');
      show();
      $('#deal').disabled = false;
      $('#hit').disabled = $('#stand').disabled = true;
      lock(false);
    };
    $('#deal').onclick = () => {
      bet = takeBet();
      if (!bet) return;
      P = [card(), card()];
      D = [card(), card()];
      live = true;
      res('');
      lock(true);
      $('#deal').disabled = true;
      if (tot(P) === 21) {
        tot(D) === 21 ? end(1, 'Push: both have blackjack') : end(2.5, 'Blackjack! Pays 3:2');
      } else {
        $('#hit').disabled = $('#stand').disabled = false;
        show();
      }
    };
    $('#hit').onclick = () => {
      P.push(card());
      show();
      if (tot(P) > 21) end(0, 'Bust. You lose');
    };
    $('#stand').onclick = () => {
      live = false;
      while (tot(D) < 17) D.push(card());
      const p = tot(P), d = tot(D);
      d > 21 || p > d ? end(2, 'You win!') : p === d ? end(1, 'Push') : end(0, 'Dealer wins');
    };
    this.stop = () => { if (live) { live = false; end(0, ''); } };
  }
};

/* ---------- BACCARAT ---------- */
const bv = c => 'TJQK'.includes(c.r) ? 0 : c.r === 'A' ? 1 : +c.r;
const bt = h => h.reduce((a, c) => a + bv(c), 0) % 10;

G.baccarat = {
  name: 'Baccarat',
  html: () => betBar() + `
    <div class="stage">
      <div class="lbl">Player <b id="pT"></b></div>
      <div id="pH" class="hand"></div>
      <div class="lbl mt-3">Banker <b id="bT"></b></div>
      <div id="bH" class="hand"></div>
      <div id="res" class="res"></div>
    </div>
    <div class="row g-2 mt-3">
      <div class="col-4"><button class="btn btn-alt w-100" data-s="P">Player<br><small>2×</small></button></div>
      <div class="col-4"><button class="btn btn-alt w-100" data-s="T">Tie<br><small>9×</small></button></div>
      <div class="col-4"><button class="btn btn-alt w-100" data-s="B">Banker<br><small>1.95×</small></button></div>
    </div>`,
  init() {
    let T = [], pend = null;
    const busy = on => { lock(on); $$('[data-s]').forEach(b => b.disabled = on); };
    const play = s => {
      const bet = takeBet();
      if (!bet) return;
      busy(true);
      const P = [card(), card()], B = [card(), card()];
      let p3 = null;
      if (bt(P) < 8 && bt(B) < 8) {
        if (bt(P) <= 5) { p3 = card(); P.push(p3); }
        const b = bt(B), v = p3 ? bv(p3) : -1;
        const dr = !p3 ? b <= 5 : b <= 2 || (b === 3 && v !== 8) || (b === 4 && v >= 2 && v <= 7) || (b === 5 && v >= 4 && v <= 7) || (b === 6 && (v === 6 || v === 7));
        if (dr) B.push(card());
      }
      const pt = bt(P), bb = bt(B), w = pt > bb ? 'P' : bb > pt ? 'B' : 'T';
      const m = s === w ? { P: 2, B: 1.95, T: 9 }[s] : (w === 'T' ? 1 : 0);
      const names = { P: 'Player', B: 'Banker', T: 'Tie' };
      pend = () => {
        pend = null;
        pay(bet * m);
        res(`${names[w]} wins ${pt}–${bb}. ${m > 1 ? 'You win!' : m === 1 ? 'Bet returned (tie)' : 'You lose'}`, m > 1 ? 'win' : m === 1 ? 'push' : 'lose');
        busy(false);
      };
      [[1, 0], [1, 1], [2, 1], [2, 2], [3, 2], [3, 3]].forEach(([a, b], i) => T.push(setTimeout(() => {
        const x = P.slice(0, a), y = B.slice(0, b);
        $('#pH').innerHTML = x.map(c => cardEl(c)).join('');
        $('#bH').innerHTML = y.map(c => cardEl(c)).join('');
        $('#pT').textContent = x.length ? bt(x) : '';
        $('#bT').textContent = y.length ? bt(y) : '';
      }, i * 450)));
      T.push(setTimeout(() => pend && pend(), 6 * 450));
    };
    $$('[data-s]').forEach(b => b.onclick = () => play(b.dataset.s));
    this.stop = () => { T.forEach(clearTimeout); pend && pend(); };
  }
};

/* ---------- ROULETTE ---------- */
const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

G.roulette = {
  name: 'Roulette',
  html: () => betBar() + `
    <div class="stage text-center">
      <div id="ball" class="ball g">?</div>
      <div id="hist" class="chips justify-content-center mt-3"></div>
      <div id="res" class="res"></div>
    </div>
    <div class="row g-2 mt-3">
      ${[['red', 'Red'], ['black', 'Black'], ['odd', 'Odd'], ['even', 'Even'], ['low', '1–18'], ['high', '19–36']].map(([k, l]) =>
        `<div class="col-4"><button class="btn btn-alt w-100" data-r="${k}">${l}<br><small>2×</small></button></div>`).join('')}
    </div>
    <div class="input-group mt-2">
      <input id="num" type="number" min="0" max="36" value="7" class="form-control inp">
      <button class="btn btn-go" data-r="num">Bet number · 36×</button>
    </div>`,
  init() {
    let tm = 0, pend = null, hist = [];
    const show = n => {
      const b = $('#ball');
      b.textContent = n;
      b.className = 'ball ' + (n === 0 ? 'g' : RED.includes(n) ? 'r' : 'b');
    };
    const busy = on => { lock(on); $$('[data-r]').forEach(b => b.disabled = on); };
    const spin = kind => {
      let k = -1;
      if (kind === 'num') {
        k = +$('#num').value;
        if (!Number.isInteger(k) || k < 0 || k > 36) {
          toast('Pick a number from 0 to 36', 'bad');
          return;
        }
      }
      const bet = takeBet();
      if (!bet) return;
      busy(true);
      res('');
      const win = Math.floor(Math.random() * 37), mult = kind === 'num' ? 36 : 2;
      const T = {
        red: n => RED.includes(n),
        black: n => n > 0 && !RED.includes(n),
        odd: n => n > 0 && n % 2 === 1,
        even: n => n > 0 && n % 2 === 0,
        low: n => n >= 1 && n <= 18,
        high: n => n >= 19,
        num: n => n === k
      };
      pend = () => {
        pend = null;
        show(win);
        const w = T[kind](win);
        pay(w ? bet * mult : 0);
        res(w ? `${win}: you win ${money(bet * mult)}!` : `${win}: no luck`, w ? 'win' : 'lose');
        hist.unshift(win);
        hist = hist.slice(0, 10);
        $('#hist').innerHTML = hist.map(n => `<span class="chip" style="background:${n === 0 ? '#16a34a' : RED.includes(n) ? '#e11d48' : '#444;color:#fff'}">${n}</span>`).join('');
        busy(false);
      };
      const step = i => {
        if (i < 22) {
          show(Math.floor(Math.random() * 37));
          tm = setTimeout(() => step(i + 1), 50 + i * 9);
        } else {
          pend && pend();
        }
      };
      step(0);
    };
    $$('[data-r]').forEach(b => b.onclick = () => spin(b.dataset.r));
    this.stop = () => { clearTimeout(tm); pend && pend(); };
  }
};

/* ---------- PLINKO ---------- */
G.plinko = {
  name: 'Plinko',
  html: () => betBar() + `
    <div class="stage p-2"><canvas id="cv" width="560" height="400" style="width:100%;display:block"></canvas></div>
    <div id="hist" class="chips mt-2"></div>
    <button id="drop" class="btn btn-go w-100 mt-3">Drop ball</button>`,
  init() {
    const c = $('#cv').getContext('2d'), W = 560, sp = 38, top = 30, rh = 26, SEG = 120;
    const M = [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10];
    const col = m => m >= 3 ? '#ff3b5c' : m >= 1.4 ? '#ff9f1a' : m >= 1 ? '#ffd23f' : '#7a8ba6';
    let balls = [], flash = {}, raf = 0, hist = [];
    const settle = b => {
      if (b.done) return;
      b.done = 1;
      pay(b.bet * M[b.k]);
      hist.unshift(M[b.k]);
      hist = hist.slice(0, 8);
      const h = $('#hist');
      if (h) h.innerHTML = hist.map(m => `<span class="chip" style="background:${col(m)}">${m}×</span>`).join('');
    };
    const loop = ts => {
      c.clearRect(0, 0, W, 400);
      c.fillStyle = '#cbd5e1';
      for (let r = 0; r < 12; r++) {
        for (let j = 0; j <= r; j++) {
          c.beginPath();
          c.arc(W / 2 + (2 * j - r) * sp / 2, top + r * rh, 3.5, 0, 7);
          c.fill();
        }
      }
      c.textAlign = 'center';
      c.font = 'bold 11px system-ui';
      M.forEach((m, k) => {
        const x = W / 2 + (k - 6) * sp, f = flash[k] > ts;
        c.fillStyle = f ? '#fff' : col(m);
        c.fillRect(x - sp / 2 + 2, top + 12 * rh + 4, sp - 4, 26);
        c.fillStyle = '#111';
        c.fillText(m, x, top + 12 * rh + 21);
      });
      balls = balls.filter(b => {
        const e = Math.max(0, (ts - b.t0) / SEG);
        if (e >= 13) {
          settle(b);
          flash[b.k] = ts + 450;
          return false;
        }
        const s = e | 0, f = e - s, a = b.p[s], q = b.p[s + 1];
        c.fillStyle = '#ff3b5c';
        c.beginPath();
        c.arc(a[0] + (q[0] - a[0]) * f, a[1] + (q[1] - a[1]) * f * f, 7, 0, 7);
        c.fill();
        return true;
      });
      raf = requestAnimationFrame(loop);
    };
    $('#drop').onclick = () => {
      if (balls.length >= 15) return;
      const bet = takeBet();
      if (!bet) return;
      let k = 0;
      const p = [[W / 2, top - 9]];
      for (let i = 1; i <= 12; i++) {
        k += Math.random() < 0.5 ? 1 : 0;
        p.push([W / 2 + (2 * k - i) * sp / 2, top + i * rh - 9]);
      }
      p.push([W / 2 + (k - 6) * sp, top + 12 * rh + 17]);
      balls.push({ p, k, bet, t0: performance.now() });
    };
    raf = requestAnimationFrame(loop);
    this.stop = () => { cancelAnimationFrame(raf); balls.forEach(settle); };
  }
};

/* ---------- AIRPLANE CRASH ---------- */
const chist = [];
G.crash = {
  name: 'Airplane Crash',
  html: () => betBar() + `
    <div class="stage sky" id="sky">
      <div id="hist" class="chips" style="position:absolute;top:8px;left:8px"></div>
      <div id="mult" class="big">1.00×</div>
      <div id="plane" class="plane">✈️</div>
    </div>
    <div id="res" class="res"></div>
    <div class="input-group">
      <span class="input-group-text inp">Auto cash out</span>
      <input id="auto" type="number" min="1.01" step="0.01" placeholder="off" class="form-control inp">
    </div>
    <button id="go" class="btn btn-go w-100 mt-3">Take off</button>`,
  init() {
    let run = false, bet = 0, cp = 1, t0 = 0, m = 1, raf = 0;
    const chips = () => {
      $('#hist').innerHTML = chist.map(v => `<span class="chip" style="background:${v >= 2 ? '#00e701' : '#ff4d6d'}">${v.toFixed(2)}×</span>`).join('');
    };
    const place = () => {
      const p = Math.min(Math.log(m) / Math.log(30), 1), pl = $('#plane');
      pl.style.left = (4 + p * 76) + '%';
      pl.style.bottom = (6 + p * 62) + '%';
      pl.style.transform = `rotate(${-8 - p * 22}deg)`;
      $('#mult').textContent = m.toFixed(2) + '×';
    };
    const end = () => { run = false; cancelAnimationFrame(raf); lock(false); $('#go').textContent = 'Take off'; };
    const cash = () => {
      if (!run) return;
      m = Math.floor(m * 100) / 100;
      const a = bet * m;
      end();
      pay(a);
      res(`Cashed out at ${m.toFixed(2)}× · ${money(a)}`, 'win');
      place();
    };
    const frame = () => {
      m = Math.exp(0.09 * (performance.now() - t0) / 1000);
      const a = parseFloat($('#auto').value);
      if (m >= cp) {
        m = cp;
        place();
        end();
        $('#plane').textContent = '💥';
        $('#sky').classList.add('crashed');
        chist.unshift(cp);
        chist.length = Math.min(chist.length, 8);
        chips();
        res(`Crashed at ${cp.toFixed(2)}×. You lose`, 'lose');
        return;
      }
      if (a >= 1.01 && m >= a) { m = a; cash(); return; }
      place();
      raf = requestAnimationFrame(frame);
    };
    $('#go').onclick = () => {
      if (run) { cash(); return; }
      bet = takeBet();
      if (!bet) return;
      cp = Math.min(1000, Math.max(1, Math.floor(99 / (1 - Math.random())) / 100));
      m = 1; run = true; lock(true);
      $('#plane').textContent = '✈️';
      $('#sky').classList.remove('crashed');
      res('');
      $('#go').textContent = 'Cash out';
      t0 = performance.now();
      raf = requestAnimationFrame(frame);
    };
    chips();
    place();
    this.stop = () => { if (run) cash(); cancelAnimationFrame(raf); };
  }
};

/* ---------- CHICKEN CROSSING ---------- */
G.chicken = {
  name: 'Chicken Crossing',
  html: () => betBar() + `
    <div class="mb-3">
      <select id="dif" class="form-select inp">
        <option value=".9">Easy (90% safe per lane)</option>
        <option value=".8" selected>Medium (80%)</option>
        <option value=".65">Hard (65%)</option>
      </select>
    </div>
    <div class="stage"><div id="road" class="road"></div><div id="res" class="res"></div></div>
    <div class="d-flex gap-2 mt-3">
      <button id="start" class="btn btn-go flex-fill">Start</button>
      <button id="step" class="btn btn-alt flex-fill" disabled>Cross lane</button>
      <button id="cash" class="btn btn-alt flex-fill" disabled>Cash out</button>
    </div>`,
  init() {
    let n = 0, live = false, dead = false, bet = 0, p = 0.8;
    const L = 10, mult = k => 0.97 / Math.pow(p, k);
    const draw = () => {
      let h = '';
      for (let i = 0; i <= L; i++) {
        let cl = 'lane', t = i ? mult(i).toFixed(2) + '×' : 'START';
        if (i < n) cl += ' done';
        if (i === n) { cl += dead ? ' done' : ' here'; if (!dead) t = '🐔'; }
        if (dead && i === n + 1) { cl += ' hit'; t = '🚗💥'; }
        if (live && i === n + 1) cl += ' next';
        h += `<div class="${cl}">${t}</div>`;
      }
      const r = $('#road');
      r.innerHTML = h;
      const e = r.querySelector('.here,.hit');
      if (e) r.scrollLeft = e.offsetLeft - r.clientWidth / 2;
    };
    const done = () => { lock(false); $('#dif').disabled = false; $('#start').disabled = false; $('#step').disabled = $('#cash').disabled = true; };
    const cash = () => {
      if (!live || n < 1) return;
      live = false;
      const a = bet * mult(n);
      pay(a);
      res(`Made it across ${n} lane${n > 1 ? 's' : ''}: ${mult(n).toFixed(2)}× · ${money(a)}`, 'win');
      draw();
      done();
    };
    $('#dif').onchange = () => { p = +$('#dif').value; draw(); };
    $('#start').onclick = () => {
      bet = takeBet();
      if (!bet) return;
      p = +$('#dif').value; n = 0; live = true; dead = false;
      lock(true); $('#dif').disabled = true; $('#start').disabled = true;
      $('#step').disabled = false; $('#cash').disabled = true;
      res('Ready. Cross the first lane!');
      draw();
    };
    $('#step').onclick = () => {
      if (!live) return;
      if (Math.random() < p) {
        n++;
        $('#cash').disabled = false;
        if (n === L) { cash(); return; }
        res(`${mult(n).toFixed(2)}×. Keep going?`);
        draw();
      } else {
        dead = true; live = false;
        draw();
        res('Splat! A car got you', 'lose');
        done();
      }
    };
    $('#cash').onclick = cash;
    draw();
    this.stop = () => { if (live) cash(); };
  }
};

/* ---------- MINES ---------- */
G.mines = {
  name: 'Mines',
  html: () => betBar() + `
    <div class="mb-3">
      <label class="form-label small text-secondary">Mines</label>
      <select id="mn" class="form-select inp">${[1, 3, 5, 10, 20].map(n => `<option ${n === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select>
    </div>
    <div class="stage"><div id="grid" class="grid5"></div><div id="res" class="res"></div></div>
    <div class="d-flex gap-2 mt-3">
      <button id="start" class="btn btn-go flex-fill">Start</button>
      <button id="cash" class="btn btn-alt flex-fill" disabled>Cash out</button>
    </div>`,
  init() {
    let live = false, bet = 0, M = new Set(), O = new Set(), m = 3;
    const grid = $('#grid');
    const mult = k => { let r = 0.97; for (let i = 0; i < k; i++) r *= (25 - i) / (25 - m - i); return r; };
    const reset = () => { grid.innerHTML = Array.from({ length: 25 }, (_, i) => `<button class="tile" data-i="${i}" ${live ? '' : 'disabled'}></button>`).join(''); };
    const upd = () => res(O.size ? `Now ${mult(O.size).toFixed(2)}× · next ${mult(O.size + 1).toFixed(2)}×` : `First gem pays ${mult(1).toFixed(2)}×`);
    const showAll = hit => $$('.tile').forEach(t => {
      const i = +t.dataset.i;
      t.disabled = true;
      if (M.has(i)) { t.textContent = '💣'; t.classList.add(i === hit ? 'boom' : 'mine'); }
      else if (!O.has(i)) { t.textContent = '💎'; t.classList.add('dim'); }
    });
    const done = () => { live = false; lock(false); $('#mn').disabled = false; $('#start').disabled = false; $('#cash').disabled = true; };
    const cash = () => {
      if (!live || !O.size) return;
      const a = bet * mult(O.size);
      pay(a);
      res(`Cashed out ${mult(O.size).toFixed(2)}× · ${money(a)}`, 'win');
      showAll(-1);
      done();
    };
    $('#start').onclick = () => {
      bet = takeBet();
      if (!bet) return;
      m = +$('#mn').value;
      M = new Set();
      while (M.size < m) M.add(Math.random() * 25 | 0);
      O = new Set(); live = true; lock(true);
      $('#mn').disabled = true; $('#start').disabled = true; $('#cash').disabled = true;
      reset(); upd();
    };
    grid.onclick = e => {
      const t = e.target.closest('.tile');
      if (!t || !live) return;
      const i = +t.dataset.i;
      if (M.has(i)) { showAll(i); res('Boom! You hit a mine', 'lose'); done(); }
      else {
        O.add(i); t.textContent = '💎'; t.classList.add('gem'); t.disabled = true;
        $('#cash').disabled = false;
        O.size === 25 - m ? cash() : upd();
      }
    };
    $('#cash').onclick = cash;
    reset();
    this.stop = () => { if (live && O.size) cash(); };
  }
};

/* ---------- HIGHER OR LOWER ---------- */
G.hilo = {
  name: 'Higher or Lower',
  html: () => betBar() + `
    <div class="stage text-center">
      <div id="hand" class="hand justify-content-center"></div>
      <div id="res" class="res">Press Start to draw a card</div>
    </div>
    <div class="row g-2 mt-3">
      <div class="col-6"><button id="hi" class="btn btn-alt w-100" disabled>Higher</button></div>
      <div class="col-6"><button id="lo" class="btn btn-alt w-100" disabled>Lower</button></div>
    </div>
    <div class="d-flex gap-2 mt-2">
      <button id="start" class="btn btn-go flex-fill">Start</button>
      <button id="cash" class="btn btn-alt flex-fill" disabled>Cash out</button>
    </div>`,
  init() {
    let live = false, bet = 0, cur = null, prev = null, mu = 1;
    const rk = c => '..23456789TJQKA'.indexOf(c.r), pH = () => (14 - rk(cur)) / 13, pL = () => (rk(cur) - 2) / 13;
    const show = () => { $('#hand').innerHTML = (prev ? cardEl(prev).replace('class="pc', 'class="pc dim') : '') + (cur ? cardEl(cur) : ''); };
    const btns = () => {
      const h = live ? pH() : 0, l = live ? pL() : 0;
      $('#hi').disabled = h <= 0; $('#lo').disabled = l <= 0;
      $('#hi').innerHTML = h > 0 ? `Higher<br><small>${(0.97 / h).toFixed(2)}× · ${Math.round(h * 100)}%</small>` : 'Higher';
      $('#lo').innerHTML = l > 0 ? `Lower<br><small>${(0.97 / l).toFixed(2)}× · ${Math.round(l * 100)}%</small>` : 'Lower';
    };
    const end = () => { live = false; lock(false); $('#start').disabled = false; $('#cash').disabled = true; btns(); };
    const cash = () => {
      if (!live || mu <= 1) return;
      const a = bet * mu;
      pay(a);
      res(`Cashed out ${mu.toFixed(2)}× · ${money(a)}`, 'win');
      end();
    };
    const g = up => {
      const p = up ? pH() : pL(), nx = card(), a = rk(cur), b = rk(nx), ok = up ? b > a : b < a;
      prev = cur; cur = nx; show();
      if (ok) { mu *= 0.97 / p; res(`Correct! ${mu.toFixed(2)}×`, 'win'); $('#cash').disabled = false; btns(); }
      else { res('Wrong (a tie also loses). You lose', 'lose'); end(); }
    };
    $('#start').onclick = () => {
      bet = takeBet();
      if (!bet) return;
      cur = card(); prev = null; mu = 1; live = true; lock(true);
      $('#start').disabled = true; $('#cash').disabled = true;
      res('Higher or lower?'); show(); btns();
    };
    $('#hi').onclick = () => g(true);
    $('#lo').onclick = () => g(false);
    $('#cash').onclick = cash;
    this.stop = () => { if (live && mu > 1) cash(); };
  }
};
