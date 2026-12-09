/* =========================================================
   6xbEt Sportsbook: Live & Upcoming Matches + Bet Placement
   ========================================================= */

const MATCHES = [
  {
    id: 'm1',
    sport: 'basketball',
    league: 'PBA Philippine Cup',
    status: 'LIVE · Q4 02:14',
    live: true,
    home: 'Barangay Ginebra',
    away: 'San Miguel Beermen',
    score: '98 - 95',
    odds: [
      { label: 'Ginebra', val: 1.75 },
      { label: 'Over 198.5', val: 1.90 },
      { label: 'San Miguel', val: 2.15 }
    ]
  },
  {
    id: 'm2',
    sport: 'basketball',
    league: 'NBA Regular Season',
    status: 'LIVE · Q3 06:40',
    live: true,
    home: 'Los Angeles Lakers',
    away: 'Golden State Warriors',
    score: '84 - 87',
    odds: [
      { label: 'Lakers', val: 2.05 },
      { label: 'Over 226.5', val: 1.88 },
      { label: 'Warriors', val: 1.80 }
    ]
  },
  {
    id: 'm3',
    sport: 'football',
    league: 'UEFA Champions League',
    status: 'LIVE · 68'',
    live: true,
    home: 'Real Madrid',
    away: 'Manchester City',
    score: '2 - 1',
    odds: [
      { label: 'Real Madrid', val: 1.62 },
      { label: 'Draw', val: 3.80 },
      { label: 'Man City', val: 4.90 }
    ]
  },
  {
    id: 'm4',
    sport: 'esports',
    league: 'MPL Philippines S14',
    status: 'LIVE · Game 3',
    live: true,
    home: 'Blacklist International',
    away: 'ECHO Philippines',
    score: '1 - 1',
    odds: [
      { label: 'Blacklist', val: 1.92 },
      { label: 'Map 3 Lord', val: 1.85 },
      { label: 'ECHO', val: 1.88 }
    ]
  },
  {
    id: 'm5',
    sport: 'football',
    league: 'English Premier League',
    status: 'Today · 11:30 PM',
    live: false,
    home: 'Arsenal',
    away: 'Liverpool',
    score: 'vs',
    odds: [
      { label: 'Arsenal', val: 2.25 },
      { label: 'Draw', val: 3.40 },
      { label: 'Liverpool', val: 3.05 }
    ]
  },
  {
    id: 'm6',
    sport: 'esports',
    league: 'VCT Pacific',
    status: 'Tomorrow · 5:00 PM',
    live: false,
    home: 'Team Secret',
    away: 'Paper Rex',
    score: 'vs',
    odds: [
      { label: 'Team Secret', val: 2.65 },
      { label: 'Over 2.5 Maps', val: 1.95 },
      { label: 'Paper Rex', val: 1.48 }
    ]
  }
];

let activeSportFilter = 'all';

function renderSports(filter = activeSportFilter) {
  activeSportFilter = filter;
  const list = filter === 'all' ? MATCHES : MATCHES.filter(m => m.sport === filter);
  const container = $('#sportsList');
  if (!container) return;

  container.innerHTML = list.map(m => `
    <div class="col-12 col-md-6 col-xl-4">
      <div class="match-card">
        <div>
          <div class="d-flex justify-content-between align-items-center mb-2">
            <small class="text-secondary fw-bold">${m.league}</small>
            <span class="${m.live ? 'live-badge' : 'upcoming-badge'}">${m.status}</span>
          </div>
          <div class="d-flex justify-content-between align-items-center my-3">
            <div class="fw-bold">${m.home}<br><span class="text-secondary fw-normal">vs</span> ${m.away}</div>
            <div class="fs-5 fw-black text-end" style="color:${m.live ? 'var(--go)' : 'var(--muted)'}">${m.score}</div>
          </div>
        </div>
        <div class="row g-2 mt-1">
          ${m.odds.map((o, idx) => `
            <div class="col-4">
              <button class="odds-btn" data-match="${m.id}" data-pick="${idx}">
                <small>${o.label}</small>
                <strong>${o.val.toFixed(2)}×</strong>
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

function openSportsSlip(matchId, pickIndex) {
  const match = MATCHES.find(m => m.id === matchId);
  if (!match) return;
  const pick = match.odds[pickIndex];
  const eventName = `${match.home} vs ${match.away} (${pick.label})`;

  info('Sports Bet Slip', `
    <div class="stage mb-3">
      <small class="text-secondary d-block">${match.league} · ${match.status}</small>
      <div class="fw-bold fs-6 mt-1">${match.home} vs ${match.away}</div>
      <div class="d-flex justify-content-between align-items-center mt-2 pt-2 border-top border-secondary">
        <span>Pick: <b class="text-white">${pick.label}</b></span>
        <span class="badge bg-success fs-6">${pick.val.toFixed(2)}×</span>
      </div>
    </div>
    ${betBar()}
    <div class="d-flex justify-content-between small text-secondary mb-3">
      <span>Potential Payout:</span>
      <strong id="sportEst" class="text-white">${money(lastBet * pick.val)}</strong>
    </div>
    <button id="placeSportBet" class="btn btn-go w-100">Place Sports Bet</button>
  `);

  const betInput = $('#bet');
  const updateEst = () => {
    const v = Math.max(0, parseFloat(betInput.value) || 0);
    $('#sportEst').textContent = money(v * pick.val);
  };
  betInput.addEventListener('input', updateEst);
  $$('[data-b]').forEach(btn => btn.addEventListener('click', () => setTimeout(updateEst, 0)));

  $('#placeSportBet').onclick = () => {
    // Temporarily set current game context so Bet History logs the sports wager cleanly
    cur = { name: `Sports: ${eventName}` };
    const stake = takeBet();
    if (!stake) return;

    infoM.hide();
    toast(`Bet placed on ${pick.label} (${money(stake)}) — Settling match...`);

    // Simulate match outcome after 2.2 seconds and record into Bet History
    setTimeout(() => {
      const winProb = Math.min(0.75, Math.max(0.25, 0.92 / pick.val));
      const won = Math.random() < winProb;
      const payout = won ? Math.round(stake * pick.val * 100) / 100 : 0;
      if (won) {
        pay(payout);
        toast(`Sports Win! ${pick.label} hit (+${money(payout)})`, 'win');
      } else {
        toast(`Sports Settled: ${pick.label} lost`, 'bad');
      }
      if (typeof recordSportsBet === 'function') {
        recordSportsBet(`Sports: ${pick.label}`, stake, payout);
      }
    }, 2200);
  };
}

document.addEventListener('click', e => {
  const tab = e.target.closest('[data-sport-filter]');
  if (tab) {
    $$('[data-sport-filter]').forEach(b => b.classList.remove('active'));
    tab.classList.add('active');
    renderSports(tab.dataset.sportFilter);
    return;
  }
  const oddBtn = e.target.closest('[data-match]');
  if (oddBtn) {
    openSportsSlip(oddBtn.dataset.match, +oddBtn.dataset.pick);
  }
});
