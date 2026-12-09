// 6xbEt chatbot: rule-based, runs fully in the browser (no API key or server).
// Load after app.js, because it reuses bal, wag, money, store, openGame, go, MATCHES, etc.
(() => {
  document.body.insertAdjacentHTML('beforeend', `
    <button id="botToggle" type="button" aria-label="Open chat assistant" aria-expanded="false" aria-controls="botPanel">💬</button>
    <section id="botPanel" role="dialog" aria-label="6xbEt assistant" hidden>
      <header>
        <div><b>6xbEt Assistant</b><small>Automated helper · demo credits only</small></div>
        <button id="botClose" type="button" aria-label="Close chat">✕</button>
      </header>
      <div id="botLog" aria-live="polite"></div>
      <div id="botChips"></div>
      <form id="botForm" autocomplete="off">
        <input id="botInput" type="text" maxlength="200" placeholder="Ask about games, balance, bonus..." aria-label="Message">
        <button type="submit">Send</button>
      </form>
    </section>`);

  const panel = $('#botPanel');
  const toggle = $('#botToggle');
  const logBox = $('#botLog');
  const input = $('#botInput');
  const DEFAULT_CHIPS = ['My balance', 'Daily bonus', 'Game rules', 'Live sports'];

  const GAMES = {
    blackjack: {
      name: 'Blackjack', words: /black ?jack|\b21\b/,
      rules: 'Get closer to 21 than the dealer without going over. Press Deal, then Hit or Stand. The dealer draws until 17. A win pays 2×, a blackjack pays 2.5× (3:2), and a push returns your bet.'
    },
    baccarat: {
      name: 'Baccarat', words: /bacc?arr?at/,
      rules: 'Bet on Player (2×), Banker (1.95×) or Tie (9×). The hand closest to 9 wins. If it is a tie, Player and Banker bets are returned.'
    },
    roulette: {
      name: 'Roulette', words: /roul+ett?e/,
      rules: 'The wheel has numbers 0 to 36. Red, Black, Odd, Even, 1–18 and 19–36 pay 2×. A single number pays 36×. Zero loses all the 2× bets.'
    },
    plinko: {
      name: 'Plinko', words: /plinko/,
      rules: 'Drop a ball through 12 rows of pegs. The slot it lands in pays 0.5× to 10×. The edges pay the most but are the hardest to hit.'
    },
    crash: {
      name: 'Airplane Crash', words: /crash|air ?plane|\bplane\b|aviator/,
      rules: 'The multiplier climbs while the plane flies. Cash out before it crashes or you lose the bet. You can also set an auto cash out value.'
    },
    chicken: {
      name: 'Chicken Crossing', words: /chicken/,
      rules: 'Cross up to 10 lanes. Each safe lane raises the multiplier, and you can cash out after any of them. Easy is 90% safe per lane, Medium 80%, Hard 65%.'
    },
    mines: {
      name: 'Mines', words: /\bmines\b|minesweeper/,
      rules: 'Open tiles on a 5×5 grid. Each gem raises the multiplier, and one mine loses the bet. Choose 1, 3, 5, 10 or 20 mines, then cash out any time after your first gem.'
    },
    hilo: {
      name: 'Higher or Lower', words: /hi(gher)?[ -]?(or )?[ -]?lo(wer)?\b/,
      rules: 'Guess if the next card is higher or lower. A tie counts as a loss. Correct guesses stack the multiplier until you cash out.'
    }
  };

  const reply = (text, chips = DEFAULT_CHIPS) => ({ text, chips });

  const claimedToday = () => store.get('claim', '') === new Date().toDateString();

  const gameList = () => Object.values(GAMES).map(g => g.name);

  function historyText() {
    const log = store.get('history', []);
    if (!log.length) return 'You have no finished bets yet.';
    const net = Math.round(log.reduce((a, r) => a + r.p - r.b, 0) * 100) / 100;
    const last = log[0];
    return `Finished bets: ${log.length}\nNet result: ${net < 0 ? '−' : '+'}${money(Math.abs(net))}\nLast bet: ${last.g}, bet ${money(last.b)}, paid ${money(last.p)}`;
  }

  function sportsText(msg) {
    const sport = ['basketball', 'football', 'esports'].find(s => msg.includes(s));
    const list = MATCHES.filter(m => !sport || m.sport === sport);
    return list.map(m => `${m.live ? '🔴' : '🕒'} ${m.home} vs ${m.away}\n${m.status} · ${m.odds.map(o => `${o.label} ${o.val.toFixed(2)}×`).join(', ')}`).join('\n\n');
  }

  // Remembers the last game discussed, so "open it" works.
  let lastGame = null;

  // Order matters: safety checks come first, general ones last.
  function answer(raw) {
    const msg = raw.toLowerCase().trim();
    const has = re => re.test(msg);

    if (has(/suicid|kill (myself|my self)|end my life|want to die|self[- ]?harm|hurt myself|magpakamatay|gusto ko (nang? )?mamatay/)) {
      return reply('I am really sorry you are feeling this way. You deserve help from a real person right now. In the Philippines, call the NCMH Crisis Hotline at 1553 or 0917-899-8727, or call 911 if you are in immediate danger. Please also tell someone you trust.', []);
    }

    if (has(/addict|can'?t stop|cannot stop|lost (all )?(my )?(money|savings|tuition)|gambling (problem|debt)|\bdebts?\b|chasing|self[- ]?exclu|adik|\butang\b/)) {
      return reply('That sounds stressful, and it is worth taking seriously. This site only uses demo credits, but if real-money gambling is affecting you: stop for now, do not try to win losses back, and talk to someone you trust. For support in the Philippines, you can call the NCMH Crisis Hotline at 1553 or 0917-899-8727.', ['Responsible gambling']);
    }

    if (has(/responsible|take a break|set (a )?limit/)) {
      go('rg');
      return reply('I opened the Responsible Gambling info. Set limits, take breaks, and never bet money you cannot afford to lose.');
    }

    if (has(/real money|real cash|deposit|withdraw|cash ?in|cash[- ]?out to|gcash|maya|\bbank\b|credit card/)) {
      return reply('6xbEt is a class project that uses demo credits only. You cannot deposit, withdraw or win real money.', ['My balance', 'Daily bonus']);
    }

    if (has(/strateg|how (to|do i|can i) win|always win|guaranteed|cheat|hack|predict|sure ?win|best bet|what should i bet|tips?\b/)) {
      return reply('There is no strategy that guarantees a win. Results are random, and past rounds do not change the next one. Play for fun and only with the demo credits.', ['Game rules', 'Responsible gambling']);
    }

    const found = Object.keys(GAMES).find(id => GAMES[id].words.test(msg));
    const wantsOpen = has(/\b(open|play|start|launch|laro|buksan)\b/) && !has(/how|rule|paano/);

    if (found || (wantsOpen && lastGame && has(/\b(it|that|this)\b/))) {
      const id = found || lastGame;
      lastGame = id;
      if (wantsOpen) {
        close();
        openGame(id);
        return reply(`Opening ${GAMES[id].name}. Good luck!`);
      }
      return reply(`${GAMES[id].name}: ${GAMES[id].rules}`, [`Play ${GAMES[id].name}`, 'Game rules', 'My balance']);
    }

    if (has(/history|my bets|past bets|net result/)) {
      return reply(historyText(), ['Open history', 'My balance']);
    }

    if (has(/claim/)) {
      if (claimedToday()) return reply('You already claimed today\'s bonus. Come back tomorrow.', ['My balance', 'Lucky spin']);
      claim();
      return reply(`Done! ₱500 added. Your balance is now ${money(bal)}.`);
    }

    if (has(/spin|wheel/)) {
      close();
      go('spin');
      return reply('I opened the Daily Lucky Spin. You get one free spin a day.');
    }

    if (has(/bonus|promo|free credit|reward/)) {
      return claimedToday()
        ? reply('You already claimed today\'s ₱500 bonus. Come back tomorrow. The Lucky Spin is a separate daily reward.', ['Lucky spin', 'My balance'])
        : reply('Your ₱500 daily bonus is ready.', ['Claim bonus', 'Lucky spin']);
    }

    if (has(/balance|wallet|how much|my (money|credits)|balanse|magkano/)) {
      return reply(`Your balance is ${money(bal)} in demo credits.${bal < 1 ? ' Try the daily bonus, or reset your balance in the wallet.' : ''}`, ['Daily bonus', 'Open wallet']);
    }

    if (has(/vip|bronze|rank|level|challenge|wager/)) {
      const left = Math.max(0, 10000 - wag);
      return reply(left
        ? `You have wagered ${money(wag)}. Wager ${money(left)} more to reach Bronze.`
        : `You have wagered ${money(wag)}, so you have reached the Bronze target.`);
    }

    if (has(/sport|basketball|football|esports|match|odds|\blive\b|\bpba\b|\bnba\b|\bmpl\b/)) {
      return reply(sportsText(msg), ['Show sports section', 'How sports betting works']);
    }

    if (has(/rules?\b|games?\b|how (to|do i) play|casino|laro/)) {
      return reply('We have 8 games. Which one do you want to know about?', gameList());
    }

    if (has(/contact|support|email|human|agent|report|bug/)) {
      return reply('You can email tip6ers@6xbet.com, or type "open contact" to use the contact form.', ['Open contact']);
    }

    if (has(/about|what is (this|6xbet)|who (are|made) (you|this)/)) {
      return reply('I am the automated 6xbEt assistant. 6xbEt is a casino and sportsbook class project by Team 6xBet that uses demo credits only.');
    }

    if (has(/^(hi|hello|hey|yo|kumusta|good (morning|afternoon|evening))\b/)) {
      return reply('Hi! I can explain the games, check your balance, claim your bonus or list the sports matches. What do you need?');
    }

    if (has(/thank|salamat/)) return reply('You are welcome!');

    return reply('Sorry, I did not get that. Try asking about your balance, the daily bonus, a game like Mines, or live sports.', DEFAULT_CHIPS);
  }

  // Direct commands, checked before the general matching above.
  function command(raw) {
    const msg = raw.toLowerCase().trim();
    const page = (msg.match(/^open (?:the |my )?(history|wallet|contact)$/) || [])[1];
    if (page) {
      close();
      go(page);
      return reply(`Opened ${page}.`);
    }
    if (msg === 'show sports section') {
      close();
      go('sports');
      return reply('Here is the sports section.');
    }
    if (msg === 'how sports betting works') {
      return reply('Tap any odds button on a match, enter your bet, then press Place Sports Bet. This demo settles the bet at random after about 2 seconds. A win pays your bet × the odds.', ['Show sports section']);
    }
    return null;
  }

  function add(text, who) {
    const d = document.createElement('div');
    d.className = 'bot-msg ' + who;
    d.textContent = text; // textContent keeps typed HTML from running
    logBox.append(d);
    logBox.scrollTop = who === 'user'
      ? logBox.scrollHeight
      : d.offsetTop - 8;
  }

  function setChips(list) {
    $('#botChips').replaceChildren(...list.map(label => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.onclick = () => send(label);
      return b;
    }));
  }

  function send(text) {
    text = text.trim();
    if (!text) return;
    add(text, 'user');
    const r = command(text) || answer(text);
    setTimeout(() => {
      add(r.text, 'bot');
      setChips(r.chips);
    }, 300);
  }

  function open() {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    if (!logBox.childElementCount) {
      add('Hi! I am the 6xbEt assistant. Ask me about the games, your balance, bonuses or sports.', 'bot');
      setChips(DEFAULT_CHIPS);
    }
    logBox.scrollTop = logBox.scrollHeight;
    input.focus();
  }

  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.onclick = () => panel.hidden ? open() : close();
  $('#botClose').onclick = close;
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  $('#botForm').onsubmit = e => {
    e.preventDefault();
    send(input.value);
    input.value = '';
  };
})();