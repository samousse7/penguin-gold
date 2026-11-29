/* The Penguin Gold - game */
(function () {
  'use strict';
  var C = window.CONTENT, LV = window.LEVELS, E = window.Engine;
  var app = document.getElementById('app');
  Object.keys(LV).forEach(function (id, i) { LV[id].id = id; LV[id].num = i + 1; });

  // ================= helpers =================
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function popcount(n) { var c = 0; while (n) { c += n & 1; n >>= 1; } return c; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function T(s) { return esc(s).replace(/\{name\}/g, esc(save.name || 'Captain')); }
  function setScreen(el) { app.innerHTML = ''; app.appendChild(el); window.scrollTo(0, 0); }
  var ARROW = { N: '↑', E: '→', S: '↓', W: '←' };
  var DIRNAME = { N: 'North', E: 'East', S: 'South', W: 'West' };

  // ================= save =================
  var KEY = 'penguin-gold-v1';
  function freshSave() {
    return {
      v: 4, name: '', firstPlay: null, chapter: 1, step: 0, done: [], stars: {}, coins: {},
      pieces: 0, facts: [], trade: { purse: 10, cargo: null, market: null, paid: 0 }, tradeGold: 0, bonusGold: 0,
      spent: 0, owned: ['sail-white', 'flag-skull'], sail: 'sail-white', flag: 'flag-skull',
      extraUnlock: 0, muted: false, battles: {}, finished: false, missions: {}, mpending: {}, mnotes: {}
    };
  }
  var save;
  try { save = JSON.parse(localStorage.getItem(KEY)) || freshSave(); } catch (e) { save = freshSave(); }
  var fs = freshSave(); for (var k in fs) if (save[k] === undefined) save[k] = fs[k];
  if (save.v !== 4) { save.v = 4; save.step = 0; }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } }
  function gold() {
    var g = 0; for (var id in save.coins) g += save.coins[id];
    return g + save.tradeGold + save.bonusGold + Object.keys(save.missions || {}).length * 3 - save.spent;
  }
  function totalStars() { var n = 0; for (var id in save.stars) n += save.stars[id].filter(Boolean).length; return n; }
  function maxStars() { var n = 0; C.chapters.forEach(function (ch) { ch.steps.forEach(function (st) { if (st.t === 'level') n += 3; }); }); return n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayIndex() {
    if (!save.firstPlay) return 0;
    var a = new Date(save.firstPlay + 'T12:00:00'), b = new Date(todayStr() + 'T12:00:00');
    return Math.max(0, Math.round((b - a) / 86400000));
  }
  function allowed() { return Math.min(8, 2 * (dayIndex() + 1) + save.extraUnlock); }
  function shopItem(id) { for (var i = 0; i < C.shop.length; i++) if (C.shop[i].id === id) return C.shop[i]; return null; }
  function mySail() { return shopItem(save.sail).color; }
  function myFlag() { return save.flag === 'flag-custom' ? 'CUSTOM' : shopItem(save.flag).emoji; }

  // ================= sound =================
  var Snd = {
    ctx: null,
    init: function () {
      try {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) { }
    },
    tone: function (f, d, type, vol, when, slideTo) {
      if (!this.ctx || save.muted) return;
      var t = this.ctx.currentTime + (when || 0), o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + d);
      g.gain.setValueAtTime(vol || 0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + d + 0.05);
    },
    noise: function (d, vol, freq, when) {
      if (!this.ctx || save.muted) return;
      var t = this.ctx.currentTime + (when || 0), n = Math.floor(this.ctx.sampleRate * d);
      var b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), data = b.getChannelData(0);
      for (var i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
      var s = this.ctx.createBufferSource(); s.buffer = b;
      var f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 800;
      var g = this.ctx.createGain(); g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      s.connect(f); f.connect(g); g.connect(this.ctx.destination); s.start(t);
    },
    play: function (n) {
      if (save.muted || !this.ctx) return;
      var s = this;
      switch (n) {
        case 'move': s.noise(0.18, 0.12, 600); break;
        case 'fast': s.noise(0.3, 0.16, 900); s.tone(300, 0.25, 'sine', 0.05, 0, 600); break;
        case 'coin': s.tone(988, 0.08, 'square', 0.07); s.tone(1319, 0.25, 'square', 0.07, 0.08); break;
        case 'crate': s.tone(330, 0.1, 'triangle', 0.15); s.tone(494, 0.2, 'triangle', 0.15, 0.1); break;
        case 'chick': s.tone(1500, 0.07, 'sine', 0.1); s.tone(1800, 0.09, 'sine', 0.1, 0.1); break;
        case 'bump': s.tone(110, 0.15, 'square', 0.12); break;
        case 'against': s.tone(200, 0.12, 'sawtooth', 0.07); s.tone(150, 0.2, 'sawtooth', 0.07, 0.12); break;
        case 'storm': s.noise(1.2, 0.35, 300); break;
        case 'safe': s.tone(660, 0.12, 'triangle', 0.12); s.tone(880, 0.2, 'triangle', 0.12, 0.12); break;
        case 'win': [523, 659, 784, 1047].forEach(function (f, i) { s.tone(f, 0.25, 'triangle', 0.14, i * 0.12); }); break;
        case 'lose': [392, 330, 262].forEach(function (f, i) { s.tone(f, 0.3, 'triangle', 0.12, i * 0.18); }); break;
        case 'cannon': s.noise(0.5, 0.45, 220); s.tone(90, 0.3, 'sine', 0.25); break;
        case 'splash': s.noise(0.4, 0.2, 1500); break;
        case 'click': s.tone(700, 0.05, 'sine', 0.06); break;
        case 'piece': [784, 988, 1175, 1568].forEach(function (f, i) { s.tone(f, 0.3, 'sine', 0.1, i * 0.09); }); break;
        case 'current': s.tone(400, 0.4, 'sine', 0.06, 0, 900); s.noise(0.4, 0.08, 1200); break;
        case 'wait': s.tone(220, 0.15, 'triangle', 0.08); s.tone(196, 0.2, 'triangle', 0.08, 0.12); break;
        case 'soup': s.tone(500, 0.1, 'sine', 0.1); s.tone(600, 0.1, 'sine', 0.1, 0.1); s.tone(750, 0.2, 'sine', 0.1, 0.2); break;
      }
    }
  };
  document.addEventListener('touchstart', function () { Snd.init(); }, { passive: true });
  document.addEventListener('mousedown', function () { Snd.init(); });

  // ================= art =================
  var gid = 0;
  function shipSVG(sail, flag, bess) {
    var id = 'rg' + (gid++);
    var fill = sail === 'rainbow' ? 'url(#' + id + ')' : sail;
    var hull = bess ? '#3b2a2a' : '#9a6331';
    return '<svg viewBox="0 0 100 100">' +
      (sail === 'rainbow' ? '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e74c3c"/><stop offset=".25" stop-color="#f39c12"/><stop offset=".5" stop-color="#f1c40f"/><stop offset=".75" stop-color="#2ecc71"/><stop offset="1" stop-color="#3498db"/></linearGradient></defs>' : '') +
      '<ellipse cx="50" cy="86" rx="38" ry="5" fill="rgba(255,255,255,.35)"/>' +
      '<rect x="47.5" y="12" width="5" height="62" rx="2" fill="#5b3a1a"/>' +
      '<path d="M52.5 16 Q82 34 52.5 64 Z" fill="' + fill + '" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/>' +
      '<path d="M47.5 24 Q22 42 47.5 64 Z" fill="' + fill + '" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/>' +
      '<path d="M10 64 L90 64 L79 83 Q50 90 21 83 Z" fill="' + hull + '" stroke="#3b2510" stroke-width="2.5"/>' +
      '<path d="M14 69 L86 69" stroke="rgba(255,255,255,.35)" stroke-width="2.5"/>' +
      '<circle cx="32" cy="76" r="3" fill="#2a1a0a"/><circle cx="50" cy="77" r="3" fill="#2a1a0a"/><circle cx="68" cy="76" r="3" fill="#2a1a0a"/>' +
      flagPart(flag, bess) + '</svg>';
  }
  function flagPart(flag, bess) {
    var f = null;
    if (flag === 'CUSTOM' && save.customFlag) f = save.customFlag;
    if (flag === 'CUSTOM-PREVIEW' && window.PG_cur && window.PG_cur.preview) f = window.PG_cur.preview();
    if (f) return customFlagSVG(f);
    if (flag === 'CUSTOM' || flag === 'CUSTOM-PREVIEW') flag = '☠️';
    return '<rect x="52" y="2" width="22" height="14" rx="2" fill="' + (bess ? '#111' : '#fff') + '" stroke="rgba(0,0,0,.35)"/>' +
      '<text x="63" y="13.5" font-size="11" text-anchor="middle">' + flag + '</text>';
  }
  function lighthouseSVG() {
    return '<svg viewBox="0 0 100 100" style="width:90%;height:90%"><polygon points="38,88 62,88 57,30 43,30" fill="#fff" stroke="#555" stroke-width="2"/>' +
      '<rect x="40" y="46" width="20" height="8" fill="#d9443a"/><rect x="39" y="66" width="22" height="8" fill="#d9443a"/>' +
      '<rect x="41" y="18" width="18" height="12" fill="#ffe680" stroke="#555" stroke-width="2"/><polygon points="38,18 62,18 50,8" fill="#d9443a"/>' +
      '<circle cx="50" cy="24" r="16" fill="rgba(255,240,140,.35)"/></svg>';
  }

  var TREASURE = (function () {
    return '<rect x="0" y="0" width="800" height="400" fill="#f3e2b3"/>' +
      '<rect x="0" y="0" width="800" height="400" fill="none" stroke="#b98a44" stroke-width="14"/>' +
      '<path d="M0 0 H800 V400 H0 Z" fill="none" stroke="#7a5222" stroke-width="3" stroke-dasharray="2 10"/>' +
      '<path d="M20 20 L700 20 L690 70 L680 140 L640 220 L560 250 L470 270 L400 300 L360 330 L320 300 L240 285 L170 270 L90 270 L20 262 Z" fill="#cfe0a0" stroke="#7a5222" stroke-width="4"/>' +
      '<ellipse cx="190" cy="300" rx="46" ry="15" fill="#cfe0a0" stroke="#7a5222" stroke-width="4"/>' +
      '<path d="M720 60 C760 120 740 200 640 260 S470 320 380 350 S260 320 200 318" fill="none" stroke="#b8323a" stroke-width="6" stroke-dasharray="14 10"/>' +
      '<g font-family="Snell Roundhand, Apple Chancery, cursive" fill="#5a3a12" font-size="30" font-weight="700">' +
      '<text x="560" y="58">Sydney</text><text x="430" y="200">Whale Highway</text><text x="470" y="355">Bass Strait</text><text x="40" y="360">Penguin Isle</text></g>' +
      '<text x="620" y="180" font-size="54">🐋</text><text x="300" y="380" font-size="44">⛈️</text><text x="250" y="250" font-size="44">🦭</text><text x="60" y="320" font-size="44">🐧</text>' +
      '<g transform="translate(720,320)"><circle r="46" fill="#f7ebc8" stroke="#7a5222" stroke-width="3"/><polygon points="0,-42 8,0 0,42 -8,0" fill="#b8323a"/><polygon points="-42,0 0,-8 42,0 0,8" fill="#5a3a12"/><text y="-48" text-anchor="middle" font-size="18" font-weight="900" fill="#5a3a12">N</text></g>' +
      '<g transform="translate(150,292)"><path d="M-22 -22 L22 22 M22 -22 L-22 22" stroke="#d9443a" stroke-width="12" stroke-linecap="round"/></g>' +
      '<text x="120" y="248" font-family="Snell Roundhand, Apple Chancery, cursive" font-size="26" font-weight="700" fill="#b8323a">Penguin Gold</text>' +
      '<text x="40" y="120" font-size="80">🏴‍☠️</text><text x="250" y="140" font-family="Snell Roundhand, Apple Chancery, cursive" font-size="28" fill="#5a3a12">~ Capt. Woolamai ~</text>';
  })();
  function pieceSVG(i) { var x = (i % 4) * 200, y = Math.floor(i / 4) * 200; return '<svg viewBox="' + x + ' ' + y + ' 200 200">' + TREASURE + '</svg>'; }

  // ================= confetti =================
  function confetti(root, n) {
    var cols = ['#f2b632', '#d9443a', '#2fa84f', '#3b78d8', '#fff', '#b9a2f2'];
    for (var i = 0; i < (n || 60); i++) {
      var c = h('div', 'confetti');
      c.style.left = (Math.random() * 100) + '%'; c.style.background = cols[i % cols.length];
      c.style.animationDuration = (1.6 + Math.random() * 1.8) + 's'; c.style.animationDelay = (Math.random() * 0.6) + 's';
      root.appendChild(c);
      (function (el) { setTimeout(function () { el.remove(); }, 4200); })(c);
    }
  }

  function seaHTML(extra) {
    var w = function (cls, y, amp) {
      var d = 'M0 ' + y; for (var i = 0; i < 8; i++) d += ' Q' + (i * 300 + 150) + ' ' + (y - amp * (i % 2 ? -1 : 1)) + ' ' + (i * 300 + 300) + ' ' + y;
      return '<svg class="wl ' + cls + '" viewBox="0 0 2400 200" preserveAspectRatio="none"><path d="' + d + ' V200 H0 Z"/></svg>';
    };
    return '<div class="seascape">' + (extra || '') + w('w1', 70, 18) + w('w2', 95, 14) + w('w3', 120, 10) + '</div>';
  }
  function cloudsHTML() {
    return '<div class="cl2" style="top:9%;animation-duration:70s;animation-delay:-20s"></div><div class="cl2 small" style="top:18%;animation-duration:90s;animation-delay:-55s"></div><div class="cl2" style="top:4%;animation-duration:110s;animation-delay:-80s;transform:scale(.7)"></div>';
  }
  // ================= title / name =================
  function showTitle() {
    var s = h('div', 'screen title');
    s.innerHTML = '<div class="sunrays"></div>' + cloudsHTML() + '<div class="gulls">〰</div>' + seaHTML('<svg class="isle" viewBox="0 0 400 120"><path d="M0 120 Q60 60 140 70 Q200 30 260 72 Q330 60 400 120 Z"/><path d="M150 70 q4 -30 -6 -46 M144 24 q-16 -4 -24 6 M144 24 q14 -8 24 0 M144 24 q-6 -14 -18 -12 M144 24 q8 -12 20 -8" class="palm"/></svg>') + '<div class="bigship">' + shipSVG(mySail(), myFlag()) + '</div>' +
      '<h1>The Penguin<span>GOLD</span></h1><div class="sub">A pirate voyage from Sydney to Penguin Isle</div>';
    var b = h('button', 'btn', save.name ? 'Continue, Captain ' + esc(save.name) + ' ⛵' : 'Start the adventure ⛵');
    b.style.zIndex = 2;
    b.onclick = function () { Snd.init(); Snd.play('click'); if (save.name) showMap(); else showName(); };
    s.appendChild(b);
    s.appendChild(h('div', 'appver', 'Version 7'));
    setScreen(s);
  }
  function showName() {
    var s = h('div', 'screen title');
    s.innerHTML = seaHTML() + '<div class="namebox"><h2 style="margin:0;font-size:30px">Ahoy! What\'s your name, Captain?</h2>' +
      '<input id="nm" maxlength="14" autocomplete="off" autocapitalize="words" placeholder="Your name"><br></div>';
    var go = h('button', 'btn green', 'That\'s me! ⚓');
    s.querySelector('.namebox').appendChild(go);
    setScreen(s);
    var inp = s.querySelector('#nm');
    function ok() { var v = inp.value.trim(); if (!v) { inp.focus(); return; } save.name = v; persist(); Snd.play('piece'); showMap(); }
    go.onclick = ok; inp.onkeydown = function (e) { if (e.key === 'Enter') ok(); };
    setTimeout(function () { inp.focus(); }, 300);
  }

  // ================= world map =================
  var CH_ICON = ['🍾', '🪨', '🐋', '⛈️', '🏝️', '🐧', '🏴‍☠️', '🏆'];
  var NODES = [[775, 140], [905, 205], [895, 350], [600, 555], [290, 560], [150, 600], [745, 500], [880, 48]];
  function worldSVG() {
    var route1 = 'M775 140 L905 205 L895 350 L780 455 L600 555 L290 560 L150 600';
    var route2 = 'M150 600 L330 618 L520 590 L745 500 L860 400 L960 250 L950 120 L880 48';
    return '<svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet"><defs>' +
      '<radialGradient id="sea" cx="60%" cy="60%" r="80%"><stop offset="0" stop-color="#3a9bd8"/><stop offset="1" stop-color="#155d92"/></radialGradient>' +
      '<pattern id="wv" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0 15 Q15 5 30 15 T60 15" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2"/></pattern></defs>' +
      '<rect width="1000" height="640" fill="url(#sea)"/><rect width="1000" height="640" fill="url(#wv)"/>' +
      '<path d="M0 0 L880 0 L860 60 L846 120 L828 200 L798 290 L768 360 L728 420 L640 444 L560 474 L470 504 L420 542 L392 596 L362 548 L300 522 L250 512 L216 494 L150 484 L80 474 L0 466 Z" fill="#9fcf6b" stroke="#e9d9a3" stroke-width="6"/>' +
      '<path d="M0 0 L880 0 L860 60 L846 120 L828 200 L798 290 L768 360 L728 420 L640 444 L560 474 L470 504 L420 542 L392 596 L362 548 L300 522 L250 512 L216 494 L150 484 L80 474 L0 466 Z" fill="url(#wv)" opacity=".4"/>' +
      '<ellipse cx="215" cy="530" rx="48" ry="15" fill="#b5dc7f" stroke="#e9d9a3" stroke-width="5"/>' +
      '<path d="M330 640 L360 612 L430 602 L500 612 L540 640 Z" fill="#9fcf6b" stroke="#e9d9a3" stroke-width="5"/>' +
      '<g font-size="30">' +
      '<text x="470" y="120">🌳</text><text x="420" y="260">⛰️</text><text x="200" y="200">🌳</text><text x="650" y="330">🌳</text><text x="300" y="380">🦘</text><text x="120" y="360">🐨</text><text x="680" y="118">🏙️</text>' +
      '<text x="930" y="420">🐋</text><text x="620" y="610">⛈️</text><text x="80" y="590">🐧</text></g>' +
      '<g font-weight="800" fill="#3a2a1a" font-size="19" opacity=".8"><text x="560" y="175">Sydney</text><text x="600" y="420">Eden</text>' +
      '<text x="380" y="485">Wilsons Prom</text><text x="440" y="635">Tasmania</text></g>' +
      '<path d="' + route1 + '" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity=".85"/>' +
      '<path d="' + route2 + '" fill="none" stroke="#ffd66b" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity=".8"/>' +
      '</svg>';
  }
  function chapterStatus(n) {
    if (save.done.indexOf(n) >= 0) return 'done';
    if (n === save.chapter && n <= allowed()) return 'current';
    if (n === save.chapter) return 'tomorrow';
    return 'locked';
  }
  function chapterStars(n) {
    var ch = C.chapters[n - 1], got = 0, max = 0;
    ch.steps.forEach(function (st) { if (st.t === 'level') { max += 3; got += (save.stars[st.id] || []).filter(Boolean).length; } });
    return [got, max];
  }
  function showMap(msg) {
    var s = h('div', 'screen mapscreen');
    var head = h('div', 'maphead');
    head.innerHTML = '<h2>🏴‍☠️ Captain ' + esc(save.name) + '</h2><div class="pill">🪙 ' + gold() + '</div><div class="pill">🧩 ' + save.pieces + '/8</div><div class="pill">⭐ ' + totalStars() + '</div>';
    var mute = h('button', 'iconbtn', save.muted ? '🔇' : '🔊');
    mute.onclick = function () { save.muted = !save.muted; persist(); mute.innerHTML = save.muted ? '🔇' : '🔊'; };
    head.appendChild(mute);
    s.appendChild(head);

    var ww = h('div', 'worldwrap'), wm = h('div', 'worldmap', worldSVG());
    ww.appendChild(wm);
    C.chapters.forEach(function (ch, i) {
      var n = ch.n, st = chapterStatus(n), p = NODES[i];
      var b = h('button', 'node ' + (st === 'tomorrow' ? 'locked' : st));
      var icon = st === 'done' ? CH_ICON[i] + '<span class="chk">✓</span>' : (st === 'current' ? CH_ICON[i] + '<span class="num">' + n + '</span>' : '🔒');
      var lbl = ch.title;
      if (st === 'done') { var cs = chapterStars(n); lbl += ' · ⭐' + cs[0] + '/' + cs[1]; }
      if (st === 'tomorrow' || st === 'locked') lbl = 'Day ' + ch.day + ' · ' + ch.title;
      b.innerHTML = '<div class="dot">' + icon + '</div><div class="lbl">' + esc(lbl) + '</div>';
      b.style.left = (p[0] / 10) + '%'; b.style.top = (p[1] / 6.4) + '%';
      b.onclick = function () {
        Snd.play('click');
        if (st === 'current') playChapter(n);
        else if (st === 'done') showReplay(n);
        else if (st === 'tomorrow') toast(s, '🔒 Chapter ' + n + ' opens on Day ' + ch.day + '. Come back tomorrow, Captain!');
        else toast(s, '🔒 Finish the chapters before this one first!');
      };
      wm.appendChild(b);
    });
    // ship marker
    var cur = Math.min(save.chapter, 8) - 1, sp = NODES[save.finished ? 7 : cur];
    var shipm = h('div', '', shipSVG(mySail(), myFlag()));
    shipm.style.cssText = 'position:absolute;width:9%;transform:translate(-50%,-115%);pointer-events:none;animation:bob 3s ease-in-out infinite;left:' + (sp[0] / 10) + '%;top:' + (sp[1] / 6.4) + '%';
    wm.appendChild(shipm);
    s.appendChild(ww);

    var bar = h('div', 'mapbar');
    if (!save.finished && chapterStatus(save.chapter) === 'current') {
      var cont = h('button', 'btn green', '▶ Chapter ' + save.chapter + ': ' + esc(C.chapters[save.chapter - 1].title));
      cont.onclick = function () { Snd.play('click'); playChapter(save.chapter); };
      bar.appendChild(cont);
    }
    var yard = h('button', 'btn blue small', '⚓ Shipyard'); yard.onclick = function () { Snd.play('click'); showYard(); };
    var log = h('button', 'btn blue small', '📖 Captain\'s Log'); log.onclick = function () { Snd.play('click'); showLog(); };
    var nm = newMissions();
    var mis = h('button', 'btn small', '🧭 Real missions' + (nm ? ' <span class="badge">' + nm + '</span>' : '')); mis.onclick = function () { Snd.play('click'); showMissions(); };
    bar.appendChild(mis); bar.appendChild(yard); bar.appendChild(log);
    s.appendChild(bar);

    var note = null;
    if (save.finished) note = '🏆 You found the Penguin Gold! Replay any voyage to collect all the ⭐ stars, and spend your gold at the Shipyard.';
    else if (chapterStatus(save.chapter) === 'tomorrow') note = '🌙 Great sailing today, Captain! <b>Chapter ' + save.chapter + ': ' + esc(C.chapters[save.chapter - 1].title) + '</b> opens tomorrow. Tonight you can replay voyages to win ⭐⭐⭐, or visit the Shipyard.';
    else if (save.chapter === 1 && save.step === 0) note = '📜 Tap <b>Chapter 1</b> to begin. Two new chapters open each day of the voyage!';
    if (msg) note = msg;
    if (note) s.appendChild(h('div', 'daynote', note));

    s.appendChild(grownups());
    setScreen(s);
  }
  function toast(root, text) {
    var old = root.querySelector('.toast'); if (old) old.remove();
    var t = h('div', 'daynote toast', text);
    t.style.cssText = 'position:fixed;left:50%;top:80px;transform:translateX(-50%);z-index:90;width:min(600px,90vw);text-align:center;';
    root.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  function grownups() {
    var d = h('details', 'grownups');
    d.innerHTML = '<summary>Grown-ups</summary>';
    var box = h('div', 'gbox');
    var info = h('div', '', 'Trip day: ' + (dayIndex() + 1) + (save.firstPlay ? ' (started ' + save.firstPlay + ')' : ' (not started)') +
      ' · Chapters open: ' + allowed() + '/8 · Done: ' + save.done.length + '/8 · Stars: ' + totalStars() + '/' + maxStars());
    info.innerHTML += '<br>Game version: 7';
    box.appendChild(info);
    function gb(label, fn) { var b = h('button', '', label); b.onclick = fn; box.appendChild(b); }
    gb('🏴‍☠️ Pirate Master: review submitted missions (' + pendingList().length + ')', function () { pirateGate(app.firstChild, function () { pirateReview(app.firstChild, pendingList(), function () { showMap(); }); }); });
    gb('🔓 Open the next chapter now', function () { save.extraUnlock++; persist(); showMap('🔓 One more chapter is open.'); });
    gb('📅 Restart the day counter from today (keeps progress)', function () { save.firstPlay = todayStr(); save.extraUnlock = 0; persist(); showMap('📅 Day counter restarted: today is Day 1.'); });
    gb('🗑️ Erase everything and start over', function () {
      if (confirm('Erase all progress, gold, photos and the captain\'s name?')) { save = freshSave(); persist(); DB.clear(); showTitle(); }
    });
    d.appendChild(box);
    return d;
  }

  // ================= chapter runner =================
  function playChapter(n) {
    var ch = C.chapters[n - 1];
    if (!save.firstPlay) { save.firstPlay = todayStr(); persist(); }
    function run() {
      if (save.step >= ch.steps.length) { finishChapter(n); return; }
      var st = ch.steps[save.step];
      var done = function () { save.step++; persist(); run(); };
      switch (st.t) {
        case 'scene': showScene(st, done, n); break;
        case 'join': showJoin(st.who, done); break;
        case 'level': showLevel(st.id, done, false); break;
        case 'market': showMarket(st.id, done); break;
        case 'sell': showSell(st.id, done); break;
        case 'battle': showBattle(st.id, done); break;
        case 'piece': showPiece(st.text, done); break;
        case 'jigsaw': showJigsaw(done); break;
        case 'ending': showEnding(done); break;
        case 'act': showActivity(st.id, done); break;
        case 'briefing': showBriefing(st.day, done); break;
        default: done();
      }
    }
    if (save.step === 0) showChapterIntro(ch, run); else run();
  }
  function showChapterIntro(ch, go) {
    var s = h('div', 'screen title');
    s.innerHTML = seaHTML() + '<div class="sub" style="font-size:24px;font-weight:800;margin:0">Day ' + ch.day + ' · Chapter ' + ch.n + ' of 8</div>' +
      '<h1 style="font-size:clamp(40px,7vw,72px)">' + esc(ch.title) + '</h1><div class="sub">📍 ' + esc(ch.place) + '</div>' + (newMissions() ? '<div class="sub">🧭 Psst! ' + newMissions() + ' real missions are waiting on the ship. Check them on the map!</div>' : '');
    var b = h('button', 'btn', 'Set sail! ⛵'); b.style.zIndex = 2;
    b.onclick = function () { Snd.play('click'); go(); };
    s.appendChild(b); setScreen(s); Snd.play('piece');
  }
  function finishChapter(n) {
    if (save.done.indexOf(n) < 0) save.done.push(n);
    save.chapter = n + 1; save.step = 0; persist();
    if (n === 8) { showMap(); return; }
    var s = h('div', 'screen title');
    var cs = chapterStars(n), next = C.chapters[n];
    s.innerHTML = seaHTML() + '<h1 style="font-size:clamp(40px,7vw,70px)">Chapter ' + n + '<span>complete!</span></h1>' +
      '<div class="sub" style="font-size:26px">⭐ ' + cs[0] + ' / ' + cs[1] + ' stars · 🧩 ' + save.pieces + ' of 8 map pieces</div>';
    var b;
    if (n + 1 <= allowed()) {
      b = h('button', 'btn green', '▶ Next: ' + esc(next.title));
      b.onclick = function () { playChapter(n + 1); };
    } else {
      s.appendChild(h('div', 'sub', '🌙 <b>' + esc(next.title) + '</b> opens tomorrow. What will happen next...?'));
      if (newMissions()) s.appendChild(h('div', 'sub', '🧭 You still have <b>' + newMissions() + ' real missions</b> to do on the ship today!'));
      b = h('button', 'btn', 'Back to the map 🗺️');
      b.onclick = function () { showMap(); };
    }
    b.style.zIndex = 2; s.appendChild(b);
    setScreen(s); Snd.play('win'); confetti(s, 80);
  }
  function showReplay(n) {
    var ch = C.chapters[n - 1];
    var o = h('div', 'overlay'), c = h('div', 'card');
    c.innerHTML = '<h2>' + esc(ch.title) + '</h2><p>Replay a voyage to win more ⭐ stars and 🪙 gold!</p>';
    ch.steps.forEach(function (st) {
      if (st.t !== 'level') return;
      var lv = LV[st.id], stars = save.stars[st.id] || [0, 0, 0];
      var b = h('button', 'btn grey', esc(lv.name) + ' &nbsp; ' + stars.map(function (x) { return x ? '⭐' : '☆'; }).join(''));
      b.style.cssText = 'display:block;width:100%;margin:10px 0;text-align:left';
      b.onclick = function () { showLevel(st.id, function () { showMap(); }, true); };
      c.appendChild(b);
    });
    var close = h('button', 'btn small', 'Close'); close.onclick = function () { o.remove(); };
    var row = h('div', 'row'); row.appendChild(close); c.appendChild(row);
    o.appendChild(c); o.onclick = function (e) { if (e.target === o) o.remove(); };
    app.firstChild.appendChild(o);
  }

  function starsBg() {
    var out = '', r = 7;
    for (var i = 0; i < 60; i++) { r = (r * 9301 + 49297) % 233280; var x = r / 233280 * 100; r = (r * 9301 + 49297) % 233280; var y = r / 233280 * 55;
      out += '<div class="bgstar" style="left:' + x + '%;top:' + y + '%;animation-delay:' + (i % 7) * 0.4 + 's"></div>'; }
    return out;
  }
  // ================= scenes =================
  var SKY = { 1: ['#bfe6ff', '#5fb2ef'], 2: ['#c9ecff', '#3a9bd8'], 3: ['#a8dcff', '#2a7fc0'], 4: ['#7a8ea3', '#2f4459'],
    5: ['#ffe9b8', '#58b4e6'], 6: ['#ffb36b', '#c0577a'], 7: ['#9cc9ea', '#2a6fa5'], 8: ['#ffd9a0', '#3a7fc0'] };
  function showScene(st, done, chn) {
    var lines = st.lines, i = 0;
    var sky = st.night ? ['#0b1638', '#24356b'] : (SKY[chn] || SKY[1]);
    var s = h('div', 'screen scene');
    s.style.background = 'linear-gradient(' + sky[0] + ',' + sky[1] + ' 60%, #0f4c7a)';
    s.innerHTML = seaHTML() + '' + cloudsHTML() + '' +
      '<div class="sceneship">' + shipSVG(mySail(), myFlag()) + '</div>' + (st.night ? starsBg() + '<div class="sun">🌙</div><div class="campfire">⛺🔥</div>' : (chn === 6 || chn === 8 ? '<div class="sun">🌅</div>' : ''));
    var who = h('div', 'who'), sp = h('div', 'speech'), nm = h('div', 'name'), tx = h('div', 'txt');
    var nx = h('button', 'btn next small', 'Next ▶');
    sp.appendChild(nm); sp.appendChild(tx); sp.appendChild(nx);
    s.appendChild(who); s.appendChild(sp);
    if (st.cliff) { var cl = h('div', 'pill', '⏳ To be continued...'); cl.style.cssText = 'position:absolute;top:18px;left:18px'; s.appendChild(cl); }
    function show() {
      var L = lines[i], who2 = C.cast[L.who];
      who.textContent = who2.emoji; who.style.animation = 'none'; void who.offsetWidth; who.style.animation = '';
      nm.innerHTML = T(who2.name); nm.style.background = who2.color; who.style.setProperty('--ring', who2.color);
      tx.className = 'txt' + (L.who === 'letter' ? ' letter' : '');
      tx.innerHTML = T(L.text);
      nx.innerHTML = i < lines.length - 1 ? 'Next ▶' : (st.cliff ? 'Continue ▶' : 'Let\'s go! ⛵');
      Snd.play('click');
    }
    function adv() { i++; if (i >= lines.length) done(); else show(); }
    s.onclick = adv;
    setScreen(s); show();
  }
  function showJoin(who, done) {
    var cr = C.crew[who], cast = C.cast[who];
    var s = h('div', 'screen title');
    s.innerHTML = seaHTML() + '<div class="namebox" style="z-index:2"><div style="font-size:110px">' + cast.emoji + '</div>' +
      '<h2 style="margin:6px 0;font-size:34px">' + esc(cast.name) + ' joined your crew!</h2>' +
      '<p style="font-size:22px;margin:8px 0">Power: <b>' + cr.emoji + ' ' + esc(cr.power) + '</b></p><p style="font-size:20px;max-width:520px">' + esc(cr.desc) + '</p>' +
      '<p style="font-size:16px;color:#8a7350">Using crew help is fine, but the 3rd ⭐ is for voyages with no help.</p></div>';
    var b = h('button', 'btn green', 'Welcome aboard! 🎉'); b.style.zIndex = 2; b.style.marginTop = '20px';
    b.onclick = done; s.appendChild(b); setScreen(s); Snd.play('piece'); confetti(s, 40);
  }
  function showPiece(text, done) {
    save.pieces = Math.min(8, save.pieces + 1); persist();
    var idx = save.pieces - 1;
    var s = h('div', 'screen title');
    s.innerHTML = seaHTML() + '<div class="namebox" style="z-index:2"><h2 style="margin:0 0 10px;font-size:32px">🧩 Map Piece ' + save.pieces + ' of 8!</h2>' +
      '<div style="width:220px;height:220px;margin:0 auto;border-radius:12px;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.35);animation:starpop .7s ease">' + pieceSVG(idx) + '</div>' +
      '<p style="font-size:21px;max-width:560px;line-height:1.4">' + T(text) + '</p></div>';
    var b = h('button', 'btn', 'Keep it safe! 🧭'); b.style.zIndex = 2; b.style.marginTop = '20px';
    b.onclick = done; s.appendChild(b); setScreen(s); Snd.play('piece'); confetti(s, 50);
  }

  // ================= level =================
  function showLevel(id, onDone, replay) {
    var lv = LV[id], info = E.parse(lv), chn = +id.split('-')[0]; window.PG_cur = { kind: 'level', id: id, get st() { return st; }, get busy() { return busy; } };
    var bonus = save.owned.indexOf('up-food') >= 0 ? 1 : 0;
    var st, hist, busy = false, revealed, hintDir = null, ts = 60, layoutT;
    var land = !!lv.land, cave = !!lv.cave;
    var crewOn = { patch: true, cookie: chn >= 2, nell: chn >= 3 && !land, lou: chn >= 4 && !!lv.fog };
    var skin = { seal: '🦭', whale: '🐋', penguin: '🐧', crab: '🦀', bird: '🐦' }[lv.skin || 'seal'];
    var pickup = lv.pickup === 'plank' ? { e: '🪵', n: 'Planks', one: 'plank' } : { e: '🐧', n: 'Chicks rescued', one: 'chick' };

    var s = h('div', 'screen lvl' + (land ? ' landlvl' : '') + (cave ? ' cavelvl' : ''));
    var top = h('div', 'topbar');
    var back = h('button', 'iconbtn', '🗺️'), undo = h('button', 'iconbtn', '↩️'), rst = h('button', 'iconbtn', '🔄'), helpb = h('button', 'iconbtn', '❔');
    var nm = h('div', 'lvname', 'Chapter ' + chn + ' · ' + esc(lv.name));
    top.appendChild(back); top.appendChild(nm); top.appendChild(helpb); top.appendChild(undo); top.appendChild(rst);
    var body = h('div', 'lvbody'), bw = h('div', 'boardwrap'), board = h('div', 'board' + (land ? '' : ' seaboard'));
    var tilesEl = h('div', ''), itemsEl = h('div', ''), fogEl = h('div', '');
    var ship = h('div', 'ship'), shipInner = h('div', 'inner', land ? '<div class="walker">🧒</div>' : shipSVG(mySail(), myFlag()));
    ship.appendChild(shipInner);
    var bess = null;
    if (info.bess) { bess = h('div', 'ship bess'); bess.appendChild(h('div', 'inner', shipSVG('#2b2b2b', '☠️', true))); }
    board.appendChild(tilesEl); board.appendChild(itemsEl); board.appendChild(ship); if (bess) board.appendChild(bess); board.appendChild(fogEl);
    bw.appendChild(board);
    var panel = h('div', 'panel'), hud = h('div', 'hud'), padEl = h('div', 'pad'), crewEl = h('div', 'crew');
    panel.appendChild(hud); panel.appendChild(padEl); panel.appendChild(crewEl);
    body.appendChild(bw); body.appendChild(panel);
    var bubble = h('div', 'bubble');
    s.appendChild(top); s.appendChild(body); s.appendChild(bubble);

    // pad
    var padBtns = {};
    var layout = [['', 'N', ''], ['W', 'WAIT', 'E'], ['', 'S', '']];
    layout.forEach(function (row) {
      row.forEach(function (a) {
        if (!a) { padEl.appendChild(h('div')); return; }
        var b = h('button', a === 'WAIT' ? 'wait' : '');
        b.onclick = function () { act(a); };
        padBtns[a] = b; padEl.appendChild(b);
      });
    });
    // crew
    var crewBtns = {};
    ['patch', 'cookie', 'nell', 'lou'].forEach(function (k) {
      if (!crewOn[k]) return;
      var cr = C.crew[k];
      var b = h('button', 'crewbtn', '<span class="e">' + cr.emoji + '</span><span class="p">' + esc(cr.power) + '</span>');
      b.onclick = function () { useCrew(k); };
      crewBtns[k] = b; crewEl.appendChild(b);
    });

    function key(x, y) { return x + ',' + y; }
    function reveal() {
      if (!lv.fog) return;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2) revealed[key(st.x + dx, st.y + dy)] = 1;
    }
    function reset() {
      st = E.initState(info, lv, bonus); hist = []; revealed = {}; hintDir = null;
      if (lv.fog) {
        info.lighthouses.forEach(function (p) {
          for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2) revealed[key(p[0] + dx, p[1] + dy)] = 1;
        });
        revealed[key(info.goal[0], info.goal[1])] = 1;
        reveal();
      }
      renderAll(true);
    }

    function sizeBoard() {
      var W = bw.clientWidth - 24, H = bw.clientHeight - 24;
      ts = Math.max(30, Math.floor(Math.min(W / info.w, H / info.h)));
      board.style.width = (ts * info.w) + 'px'; board.style.height = (ts * info.h) + 'px';
      board.style.setProperty('--ts', ts + 'px');
      ship.style.width = ship.style.height = ts + 'px';
      if (bess) bess.style.width = bess.style.height = ts + 'px';
    }
    function place(el, x, y) { el.style.transform = 'translate(' + (x * ts) + 'px,' + (y * ts) + 'px)'; }
    function face(d) { if (d === 'W') shipInner.style.transform = 'scaleX(-1)'; else if (d === 'E') shipInner.style.transform = ''; }

    function isLandAt(x, y) {
      if (x < 0 || y < 0 || x >= info.w || y >= info.h) return true;
      var c = info.grid[y][x]; return c === 'T' || c === 'L';
    }
    function corners(x, y) {
      var r = Math.round(ts * 0.38) + 'px';
      var n = isLandAt(x, y - 1), so = isLandAt(x, y + 1), w = isLandAt(x - 1, y), e = isLandAt(x + 1, y);
      var k = Math.max(3, Math.round(ts * 0.09)) + 'px', sh = [];
      if (!n) sh.push('inset 0 ' + k + ' 0 #f4e0a2'); if (!so) sh.push('inset 0 -' + k + ' 0 #f4e0a2');
      if (!w) sh.push('inset ' + k + ' 0 0 #f4e0a2'); if (!e) sh.push('inset -' + k + ' 0 0 #f4e0a2');
      return 'border-radius:' + (!n && !w ? r : 0) + ' ' + (!n && !e ? r : 0) + ' ' + (!so && !e ? r : 0) + ' ' + (!so && !w ? r : 0) + ';' + (sh.length ? 'box-shadow:' + sh.join(',') + ';' : '');
    }
    function renderTiles() {
      var html = '', items = '', fog = '', high = E.tideHigh(lv, st.turn);
      for (var y = 0; y < info.h; y++) for (var x = 0; x < info.w; x++) {
        var c = info.grid[y][x], cls = 'tile', inner = '';
        var pos = 'left:' + (x * ts) + 'px;top:' + (y * ts) + 'px;width:' + ts + 'px;height:' + ts + 'px';
        if (land && c === '#') { cls += cave ? ' t-cave' : ' t-grass'; inner = cave ? '🪨' : ((x + y) % 3 ? '🌳' : '🪨'); }
        else if (land && c === 'T') { cls += cave ? ' t-cavewall' : ' t-jungle'; inner = cave ? '' : ((x * 5 + y * 3) % 4 ? '🌿' : '🌴'); }
        else if (land && c === 'L' && cave) { cls += ' t-cavewall'; inner = '<span class="torch">🔥</span>'; }
        else if (land && E.CURRENTS[c]) {
          var rot2 = { E: 0, S: 90, W: 180, N: 270 }[E.CURRENTS[c]];
          cls += ' t-stream'; inner = '<div style="transform:rotate(' + rot2 + 'deg)"><span>➜</span></div>';
        }
        else if (land && c === 'S') { cls += cave ? ' t-cave' : ' t-grass'; inner = (cave ? '🦇' : '🐝') + '<span class="die">⚀⚁</span>'; }
        else if (land && c === 'X') { cls += cave ? ' t-cave' : ' t-sand'; inner = '<div class="goalx"></div>'; }
        else if (land && (c === 'a' || c === 'b')) {
          var up2 = E.toggleBlocked(c, st.turn) && !(st.x === x && st.y === y);
          cls += (cave ? ' t-cave' : ' t-sand') + ' tog ' + (up2 ? 'up' : 'ghost'); inner = '<span>' + skin + '</span>';
        }
        else if (land) { cls += cave ? ' t-cave' : (((x * 3 + y * 7) % 5) ? ' t-sand' : ' t-sand alt'); }
        else if (c === '#') { cls += ' t-rock'; inner = '🪨'; }
        else if (c === 'T') { cls += ' t-land'; var r = (x * 7 + y * 13) % 9; inner = r === 0 ? '🌴' : (r === 4 ? '🌳' : ''); }
        else if (c === 'L') { cls += ' t-land'; inner = lighthouseSVG(); }
        else if (c === '~') { cls += ' t-reef ' + (high ? 'under' : 'exposed'); inner = '<span>🪸</span>'; }
        else if (E.CURRENTS[c]) {
          var rot = { E: 0, S: 90, W: 180, N: 270 }[E.CURRENTS[c]];
          cls += ' t-current'; inner = '<div style="transform:rotate(' + rot + 'deg)"><span>➜</span></div>';
        }
        else if (c === 'S') { cls += ' t-storm'; inner = '⛈️<span class="die">⚀⚁</span>'; }
        else if (c === 'X') { cls += ' t-goal'; inner = '<div class="goalx"></div>'; }
        else if (c === 'a' || c === 'b') {
          var up = E.toggleBlocked(c, st.turn) && !(st.x === x && st.y === y);
          cls += ' t-water tog ' + (up ? 'up' : 'ghost'); inner = '<span>' + skin + '</span>';
        }
        else { cls += ' t-water' + ((x + y) % 2 ? ' alt' : ''); }
        var rad = ((c === 'T' || c === 'L') && !cave) ? corners(x, y) : '';
        html += '<div class="' + cls + '" style="' + pos + ';' + rad + '">' + inner + '</div>';
        if (lv.fog && !revealed[key(x, y)]) fog += '<div class="fog" style="' + pos + '">' + (cave ? '?' : '☁️') + '</div>';
      }
      info.coins.forEach(function (p, i) { if (!(st.coins & (1 << i))) items += itemHTML(p, 'coin', '🪙'); });
      info.crates.forEach(function (p, i) { if (!(st.crates & (1 << i))) items += itemHTML(p, 'crate', (land ? '🍌' : '📦') + '<span class="plus">+3</span>'); });
      info.chicks.forEach(function (p, i) { if (!(st.chicks & (1 << i))) items += itemHTML(p, 'chick', lv.pickup === 'plank' ? '🪵' : '<span class="buoy">🛟</span><span class="pg">🐧</span>'); });
      tilesEl.innerHTML = html; itemsEl.innerHTML = items; fogEl.innerHTML = fog;
    }
    function itemHTML(p, cls, inner) {
      return '<div class="item ' + cls + '" data-k="' + key(p[0], p[1]) + '" style="left:' + (p[0] * ts) + 'px;top:' + (p[1] * ts) + 'px;width:' + ts + 'px;height:' + ts + 'px">' + inner + '</div>';
    }
    function renderHud() {
      var wind = E.windAt(lv, st.turn), html = '';
      html += '<div class="stat' + (st.supplies <= 3 ? ' low' : '') + '"><div class="k">Food</div><div class="v">🍖 ' + st.supplies + '</div></div>';
      html += '<div class="stat"><div class="k">Coins</div><div class="v">🪙 ' + popcount(st.coins) + '/' + info.coins.length + '</div></div>';
      if (info.chicks.length) html += '<div class="stat wide"><div class="k">' + pickup.n + '</div><div class="v">' + pickup.e + ' ' + popcount(st.chicks) + '/' + info.chicks.length + '</div></div>';
      if (wind) {
        var rot = { N: 0, E: 90, S: 180, W: 270 }[wind];
        var fc = '';
        for (var i = 1; i <= 3; i++) fc += '<span class="f">' + ARROW[E.windAt(lv, st.turn + i)] + '</span>';
        html += '<div class="stat wide"><div class="windrose"><span class="c" style="top:1px">N</span><span class="c" style="bottom:1px">S</span><span class="c" style="left:3px">W</span><span class="c" style="right:3px">E</span>' +
          '<div class="arr" style="transform:rotate(' + rot + 'deg)">↑</div></div><div style="text-align:left"><div class="k" style="font-size:12px;font-weight:800;color:#8a7350">WIND BLOWS ' + DIRNAME[wind].toUpperCase() + '</div>' +
          '<div class="forecast">Next: ' + fc + '</div></div></div>';
      } else if (!land && lv.id !== '1-1' && lv.id !== '1-2') {
        html += '<div class="stat wide"><div class="k">Wind</div><div class="v" style="font-size:18px">🍃 Calm: sail any way</div></div>';
      }
      if (lv.tide) {
        var high = E.tideHigh(lv, st.turn), left = lv.tide.period - (st.turn % lv.tide.period);
        html += '<div class="stat wide"><div class="v" style="font-size:20px">' + (high ? '🌊 High tide' : '🏖️ Low tide') + '</div><div class="k">' + (high ? 'goes out' : 'comes in') + ' in ' + left + ' turn' + (left > 1 ? 's' : '') + '</div></div>';
      }
      hud.innerHTML = html;
      // pad
      ['N', 'E', 'S', 'W'].forEach(function (d) {
        var b = padBtns[d], cls = '', extra = '';
        if (st.rowArmed) { cls = 'row'; extra = '<span class="x2">row</span>'; }
        else if (wind && d === wind) { cls = 'boost'; extra = '<span class="x2">×2</span>'; }
        else if (wind && d === E.DIRS[wind].opp) { cls = 'blocked'; extra = ''; }
        if (hintDir === d) cls += ' hint';
        b.className = cls;
        b.innerHTML = '<span class="d">' + d + '</span>' + (cls.indexOf('blocked') >= 0 ? '🚫' : ARROW[d]) + extra;
      });
      padBtns.WAIT.innerHTML = (land ? '⏳' : '⚓') + '<span class="d">wait</span>';
      padBtns.WAIT.className = 'wait' + (hintDir === 'WAIT' ? ' hint' : '');
      for (var k in crewBtns) {
        var dis = false;
        if (k === 'patch') dis = st.hints >= 3;
        if (k === 'cookie') dis = st.used.cook;
        if (k === 'nell') dis = st.used.row || st.rowArmed;
        if (k === 'lou') dis = st.used.spy;
        crewBtns[k].disabled = dis || st.status !== 'play';
      }
      undo.style.opacity = hist.length ? 1 : 0.4;
    }
    function renderAll(instant) {
      sizeBoard(); renderTiles(); renderHud();
      if (instant) { ship.style.transition = 'none'; if (bess) bess.style.transition = 'none'; }
      place(ship, st.x, st.y); face(st.dir);
      if (bess) { bess.style.display = st.bx >= 0 ? '' : 'none'; place(bess, st.bx, st.by); }
      if (instant) { void ship.offsetWidth; ship.style.transition = ''; if (bess) bess.style.transition = ''; }
    }
    var bubbleT;
    function say(who, text, ms) {
      var cast = C.cast[who] || C.cast.patch;
      bubble.innerHTML = '<span class="e">' + cast.emoji + '</span><span>' + text + '</span>';
      bubble.classList.add('show');
      clearTimeout(bubbleT); bubbleT = setTimeout(function () { bubble.classList.remove('show'); }, ms || 3800);
    }
    function floatText(x, y, text, color) {
      var f = h('div', 'floattxt', text);
      f.style.left = (x * ts + ts / 2) + 'px'; f.style.top = (y * ts) + 'px'; if (color) f.style.color = color;
      board.appendChild(f); setTimeout(function () { f.remove(); }, 1100);
    }
    function collectFx(evs, x, y) {
      evs.forEach(function (e) {
        if ((e.t === 'coin' || e.t === 'crate' || e.t === 'chick') && e.x === x && e.y === y) {
          var it = itemsEl.querySelector('[data-k="' + key(x, y) + '"]'); if (it) it.classList.add('gone');
          if (e.t === 'coin') { Snd.play('coin'); floatText(x, y, '+1 🪙', '#ffe066'); }
          if (e.t === 'crate') { Snd.play('crate'); floatText(x, y, '+3 🍖', '#9dffb0'); }
          if (e.t === 'chick') { Snd.play('chick'); floatText(x, y, lv.pickup === 'plank' ? '+1 🪵' : 'Peep! 🐧', '#fff'); }
        }
      });
    }
    async function animate(ev) {
      for (var i = 0; i < ev.length; i++) {
        var e = ev[i];
        if (e.t === 'move') {
          Snd.play(e.fast ? 'fast' : 'move');
          for (var j = 1; j < e.path.length; j++) {
            place(ship, e.path[j][0], e.path[j][1]);
            await wait(e.fast ? 130 : 170);
            collectFx(ev, e.path[j][0], e.path[j][1]);
          }
        } else if (e.t === 'current') {
          Snd.play('current');
          for (var q = 0; q < e.path.length; q++) {
            place(ship, e.path[q][0], e.path[q][1]); await wait(150); collectFx(ev, e.path[q][0], e.path[q][1]);
          }
        } else if (e.t === 'wait') {
          Snd.play('wait'); floatText(st.x, st.y, land ? '⏳ Waiting...' : '⚓ Waiting...'); await wait(380);
        } else if (e.t === 'storm') {
          await stormFx(e);
        } else if (e.t === 'bess') {
          place(bess, e.to[0], e.to[1]); await wait(200);
        }
      }
    }
    function stormFx(e) {
      return new Promise(function (res) {
        Snd.play('storm');
        var o = h('div', 'overlay'), c = h('div', 'card');
        var faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
        var what = land ? (cave ? ['🦇 Bats!', 'BATS swoop down! You drop 2 food', 'the bats stayed asleep', 'bats'] : ['🐝 Bees!', 'OUCH, a sting! You drop 2 food', 'the bees ignored us', 'a sting']) : ['⛈️ Storm!', '⚡ LIGHTNING! -2 food', 'the storm missed us', 'lightning'];
        c.innerHTML = '<h2>' + what[0] + ' Roll the dice...</h2><div class="dice">' + faces[e.face - 1] + '</div>' +
          '<p style="font-size:24px;font-weight:900">You rolled ' + e.face + ': ' + (e.hit ? what[1] : 'Phew, ' + what[2] + '!') + '</p>' +
          '<p style="font-size:16px;color:#8a7350">1 or 2 = ' + what[3] + ' (2 chances out of 6) · 3, 4, 5, 6 = safe</p>';
        o.appendChild(c); s.appendChild(o);
        if (e.hit) { setTimeout(function () { var f = h('div', 'flash'); s.appendChild(f); setTimeout(function () { f.remove(); }, 600); }, 700); }
        setTimeout(function () { if (!e.hit) Snd.play('safe'); }, 750);
        setTimeout(function () { o.remove(); res(); }, 2100);
      });
    }

    async function act(a) {
      if (busy || st.status !== 'play') return;
      Snd.init();
      var r = E.step(info, lv, st, a);
      if (!r.ok) {
        var e = r.ev[0];
        if (e.t === 'bump') { Snd.play('bump'); ship.classList.remove('shake'); void ship.offsetWidth; ship.classList.add('shake'); say('patch', land ? 'Bonk! We can\'t walk that way.' : 'Bonk! We can\'t sail that way.', 1800); }
        if (e.t === 'against') { Snd.play('against'); say('nell', 'We can\'t sail straight into the wind! Try another way, or drop the anchor ⚓ and wait for the wind to change.'); }
        return;
      }
      busy = true; hist.push(st); var prev = st; st = r.state; hintDir = null;
      if (st.dir !== prev.dir) face(st.dir);
      renderHud();
      await animate(r.ev);
      reveal(); renderTiles(); renderHud();
      busy = false;
      var evs = r.ev.map(function (x) { return x.t; });
      if (evs.indexOf('needchicks') >= 0) say('cookie', lv.pickup === 'plank' ? 'Wait! We still need more planks to fix the ship!' : 'Wait! We still have lost chicks out at sea. Rescue them all first!');
      if (st.status === 'win') { await wait(250); win(); }
      else if (st.status === 'lose') { await wait(250); lose(st.reason); }
      else if (st.supplies === 3 && prev.supplies > 3) say('cookie', 'Careful, Captain, only 3 food left!', 2500);
    }

    function useCrew(k) {
      if (busy || st.status !== 'play') return;
      Snd.play('click');
      if (k === 'patch') {
        if (st.hints >= 3) return;
        var res = E.solve(info, lv, st, { maxTurns: 60 });
        st.hints++; st.helpUsed = true;
        if (!res) { say('patch', 'Squawk... I don\'t think we can make it from here. Tap ↩️ to undo a few moves, or 🔄 to start again.', 5000); }
        else {
          hintDir = res.actions[0];
          say('patch', hintDir === 'WAIT' ? 'Squawk! Drop the anchor ⚓ and wait one turn!' : 'Squawk! Try sailing ' + DIRNAME[hintDir] + ' ' + ARROW[hintDir] + '!', 4000);
        }
      } else if (k === 'cookie') {
        hist.push(st); st = E.clone(st); st.supplies += 3; st.used.cook = true; st.helpUsed = true;
        Snd.play('soup'); floatText(st.x, st.y, '+3 🍖 Soup!', '#9dffb0'); say('cookie', 'Hot soup for everyone! +3 food.', 2500);
      } else if (k === 'nell') {
        hist.push(st); st = E.clone(st); st.rowArmed = true; st.used.row = true; st.helpUsed = true;
        say('nell', 'Everybody ROW! Next move: 1 square, any direction, even into the wind.', 3500);
      } else if (k === 'lou') {
        hist.push(st); st = E.clone(st); st.used.spy = true; st.helpUsed = true;
        for (var y = 0; y < info.h; y++) for (var x = 0; x < info.w; x++) revealed[key(x, y)] = 1;
        renderTiles(); say('lou', 'I can see everything! Look, there\'s the X!', 3000);
      }
      renderHud();
    }

    function win() {
      Snd.play('win');
      var c1 = true, c2 = E.allCoins(info, st), c3 = c2 && !st.helpUsed;
      var prev = save.stars[id] || [0, 0, 0];
      var nowS = [c1 ? 1 : 0, c2 ? 1 : 0, c3 ? 1 : 0];
      save.stars[id] = [prev[0] || nowS[0], prev[1] || nowS[1], prev[2] || nowS[2]];
      var got = popcount(st.coins), before = save.coins[id] || 0;
      if (got > before) save.coins[id] = got;
      var gained = Math.max(0, got - before);
      var newFact = save.facts.indexOf(id) < 0;
      if (newFact) save.facts.push(id);
      persist();
      var o = h('div', 'overlay'), c = h('div', 'card');
      var starsHtml = nowS.map(function (v, i) { return '<span class="s' + (v ? '' : ' off') + '" style="animation-delay:' + (i * 0.25) + 's">⭐</span>'; }).join('');
      var hint3 = !c2 ? 'Collect all the coins for the 2nd ⭐' : (!c3 ? 'Do it without crew help for the 3rd ⭐' : 'PERFECT voyage, Captain!');
      c.innerHTML = '<h2>' + (land ? '🥾 Trek complete!' : '⚓ Voyage complete!') + '</h2><div class="stars">' + starsHtml + '</div>' +
        '<p>' + hint3 + '</p>' + (gained ? '<p><b>+' + gained + ' 🪙 gold</b> for the Shipyard</p>' : '') +
        (C.facts[id] ? '<div class="factcard"><b>📖 Captain\'s Log' + (newFact ? ' (new!)' : '') + '</b><br>' + esc(C.facts[id]) + '</div>' : '');
      var row = h('div', 'row');
      var again = h('button', 'btn grey small', '🔄 Try for more ⭐');
      again.onclick = function () { o.remove(); reset(); };
      var next = h('button', 'btn green', replay ? 'Back to the map 🗺️' : 'Onwards! ▶');
      next.onclick = function () { o.remove(); onDone(); };
      if (!c3) row.appendChild(again);
      row.appendChild(next); c.appendChild(row); o.appendChild(c); s.appendChild(o);
      confetti(s, c3 ? 90 : 50);
    }
    function lose(reason) {
      Snd.play('lose');
      var o = h('div', 'overlay'), c = h('div', 'card');
      var msg = reason === 'caught'
        ? '<h2>🏴‍☠️ Bess caught us!</h2><p>"Ha ha! Too slow, little captain!" Remember: Bess moves 1 square each turn. Never let her get right next to you.</p>'
        : '<h2>🍖 Out of food!</h2><p>The crew is too hungry to sail. Try a shorter route, grab food crates 📦, or ask Cookie for soup.</p>';
      c.innerHTML = msg;
      var row = h('div', 'row');
      var u = h('button', 'btn blue', '↩️ Undo last move'); u.onclick = function () { o.remove(); doUndo(); };
      var a = h('button', 'btn', '🔄 Start again'); a.onclick = function () { o.remove(); reset(); };
      row.appendChild(u); row.appendChild(a); c.appendChild(row); o.appendChild(c); s.appendChild(o);
    }
    function doUndo() {
      if (busy || !hist.length) return;
      st = hist.pop(); hintDir = null; renderAll(true); Snd.play('click');
    }
    function intro() {
      var o = h('div', 'overlay'), c = h('div', 'card');
      var goals = '⭐ Reach the big <b style="color:#d9443a">X</b>' + (info.chicks.length ? ' with all ' + info.chicks.length + ' ' + pickup.one + 's ' + pickup.e : '') +
        '<br>⭐ Collect all ' + info.coins.length + ' coins 🪙<br>⭐ No help from the crew';
      c.innerHTML = '<h2>' + esc(lv.name) + '</h2><p>' + esc(lv.tip) + '</p><div class="goals">' + goals + '</div>' +
        '<p style="font-size:17px;color:#8a7350">You start with 🍖 ' + (lv.supplies + bonus) + ' food. Every move or wait eats 1.</p>';
      var row = h('div', 'row'), b = h('button', 'btn green', 'Set sail! ⛵');
      b.onclick = function () { o.remove(); Snd.play('click'); };
      row.appendChild(b); c.appendChild(row); o.appendChild(c); s.appendChild(o);
    }

    back.onclick = function () { if (confirm('Leave this voyage and go back to the map?')) showMap(); };
    undo.onclick = doUndo;
    rst.onclick = function () { if (busy) return; reset(); Snd.play('click'); };
    helpb.onclick = intro;
    // swipe
    var t0 = null;
    board.addEventListener('touchstart', function (e) { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    board.addEventListener('touchend', function (e) {
      if (!t0) return;
      var t = e.changedTouches[0], dx = t.clientX - t0[0], dy = t.clientY - t0[1]; t0 = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
      act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : (dy > 0 ? 'S' : 'N'));
    });
    function onKey(e) {
      if (!document.body.contains(s)) { window.removeEventListener('keydown', onKey); return; }
      var m = { ArrowUp: 'N', ArrowDown: 'S', ArrowLeft: 'W', ArrowRight: 'E', ' ': 'WAIT' }[e.key];
      if (m && !s.querySelector('.overlay')) { e.preventDefault(); act(m); }
    }
    window.addEventListener('keydown', onKey);
    function onResize() {
      if (!document.body.contains(s)) { window.removeEventListener('resize', onResize); return; }
      clearTimeout(layoutT); layoutT = setTimeout(function () { renderAll(true); }, 120);
    }
    window.addEventListener('resize', onResize);

    setScreen(s);
    requestAnimationFrame(function () { reset(); intro(); });
  }

  // ================= market =================
  function bestProfit(mk, purse) {
    var g = mk.goods, best = 0;
    for (var a = 0; a <= mk.hold; a++) for (var b = 0; a + b <= mk.hold; b++) for (var c = 0; a + b + c <= mk.hold; c++) {
      var cost = a * g[0].buy + b * g[1].buy + c * g[2].buy;
      if (cost > purse) continue;
      var p = a * (g[0].sell - g[0].buy) + b * (g[1].sell - g[1].buy) + c * (g[2].sell - g[2].buy);
      if (p > best) best = p;
    }
    return best;
  }
  function showMarket(id, done) {
    var mk = C.markets[id];
    if (mk.startPurse && !save.trade.market) save.trade.purse = mk.startPurse;
    var purse = save.trade.purse, cnt = {};
    mk.goods.forEach(function (g) { cnt[g.id] = 0; });
    var s = h('div', 'screen market'), inner = h('div', 'inner');
    s.appendChild(inner);
    function total() { var n = 0, c = 0; mk.goods.forEach(function (g) { n += cnt[g.id]; c += cnt[g.id] * g.buy; }); return [n, c]; }
    function render() {
      var t = total();
      var html = '<h2>🏪 ' + esc(mk.title) + '</h2><div class="speech" style="margin:24px auto 10px;width:auto"><div class="name" style="background:' + C.cast[mk.who].color + '">' + C.cast[mk.who].emoji + ' ' + esc(C.cast[mk.who].name) + '</div><div class="txt" style="min-height:0;font-size:21px">' + esc(mk.intro) + '</div></div>';
      html += '<div class="tradebar"><span>👛 Trading gold: ' + (purse - t[1]) + ' 🪙</span><span>📦 ' + t[0] + '/' + mk.hold + ' crates</span></div>';
      html += '<div class="holdbar">';
      for (var i = 0; i < mk.hold; i++) html += '<span class="' + (i < t[0] ? '' : 'empty') + '">📦</span>';
      html += '</div><div class="goods">';
      mk.goods.forEach(function (g) {
        html += '<div class="good"><div class="e">' + g.emoji + '</div><div class="n">' + esc(g.name) + '</div>' +
          '<div class="pr">Price here: <b>' + g.buy + ' 🪙</b></div><div class="pr">Sells in ' + esc(mk.to) + ': <b>' + g.sell + ' 🪙</b></div>' +
          '<div class="stepper"><button data-g="' + g.id + '" data-d="-1">−</button><span class="cnt">' + cnt[g.id] + '</span><button data-g="' + g.id + '" data-d="1">+</button></div></div>';
      });
      html += '</div>';
      inner.innerHTML = html;
      inner.querySelectorAll('.stepper button').forEach(function (b) {
        b.onclick = function () {
          var g = b.getAttribute('data-g'), d = +b.getAttribute('data-d'), gg = mk.goods.filter(function (x) { return x.id === g; })[0];
          var t2 = total();
          if (d > 0 && (t2[0] >= mk.hold || t2[1] + gg.buy > purse)) { Snd.play('bump'); return; }
          if (d < 0 && cnt[g] === 0) return;
          cnt[g] += d; Snd.play(d > 0 ? 'coin' : 'click'); render();
        };
      });
      var row = h('div', 'row'), b = h('button', 'btn green', 'Load the ship! ⛵');
      b.onclick = function () {
        var t3 = total();
        if (t3[0] === 0 && !confirm('Sail with an empty ship? You won\'t make any trading gold.')) return;
        save.trade = { purse: purse - t3[1], cargo: cnt, market: id, paid: t3[1], startPurse: purse }; persist();
        Snd.play('crate'); done();
      };
      row.appendChild(b); inner.appendChild(row);
    }
    setScreen(s); render();
  }
  function showSell(id, done) {
    var mk = C.markets[id], tr = save.trade;
    if (!tr || tr.market !== id || !tr.cargo) { done(); return; }
    var sold = 0, lines = '';
    mk.goods.forEach(function (g) {
      var n = tr.cargo[g.id] || 0; if (!n) return;
      sold += n * g.sell;
      lines += '<div style="font-size:22px;margin:6px 0">' + g.emoji + ' ' + n + ' × ' + g.sell + ' 🪙 = <b>' + (n * g.sell) + ' 🪙</b></div>';
    });
    var profit = sold - tr.paid, best = bestProfit(mk, tr.startPurse);
    var final = id === 'island';
    var s = h('div', 'screen market'), inner = h('div', 'inner');
    var verdict = profit >= best ? '🏆 PERFECT trade! That\'s the most gold anyone could make!'
      : (profit > 0 ? 'Nice trading! The very best choice would have made ' + best + ' 🪙 profit. Can you see which goods earn the most per crate?' : 'Hmm, no profit this time. Next time, compare the price here and the price there!');
    inner.innerHTML = '<h2>💰 Selling in ' + esc(mk.to) + '</h2>' + (lines || '<p style="text-align:center">Our hold was empty...</p>') +
      '<div class="card" style="margin:16px auto;width:auto"><p>We paid <b>' + tr.paid + ' 🪙</b> and sold for <b>' + sold + ' 🪙</b></p>' +
      '<p style="font-size:28px;font-weight:900">Profit: ' + (profit >= 0 ? '+' : '') + profit + ' 🪙</p><p>' + verdict + '</p>' +
      (final ? '<p><b>The crew gives you all the trading gold for the Shipyard!</b></p>' : '') + '</div>';
    inner.style.textAlign = 'center';
    var purseNow = tr.purse + sold;
    var row = h('div', 'row'), b = h('button', 'btn green', final ? 'Add ' + purseNow + ' 🪙 to my gold!' : 'Great! ▶');
    b.onclick = function () {
      if (final) { save.tradeGold += purseNow; save.trade = { purse: 0, cargo: null, market: null, paid: 0 }; }
      else save.trade = { purse: purseNow, cargo: null, market: null, paid: 0 };
      persist(); done();
    };
    row.appendChild(b); inner.appendChild(row); s.appendChild(inner); setScreen(s);
    Snd.play('coin'); if (profit >= best) confetti(s, 60);
  }

  // ================= battle =================
  var INTENT = {
    fire: { e: '🔥', t: 'Bess is aiming her cannons!' },
    dodge: { e: '💨', t: 'Bess is getting ready to dodge!' },
    repair: { e: '🔧', t: 'Bess is fixing her ship!' },
    hidden: { e: '❓', t: 'Bess is hiding her plan!' }
  };
  function showBattle(id, done) {
    var B = C.battles[id];
    var extra = save.owned.indexOf('up-balls') >= 0 ? 2 : 0;
    var bs;
    function fresh() { bs = { her: B.bessHp, hull: B.hull, balls: B.balls + extra, round: 0, hist: [], busy: false }; }
    fresh(); window.PG_cur = { kind: 'battle', id: id, get bs() { return bs; } };
    var s = h('div', 'screen battle'), arena = h('div', 'arena'), acts = h('div', 'actions');
    var me = h('div', 'bship me', '<div class="inner">' + shipSVG(mySail(), myFlag()) + '</div>');
    var her = h('div', 'bship her', '<div class="inner">' + shipSVG('#2b2b2b', '☠️', true) + '</div>');
    var hpMe = h('div', 'hpbar me'), hpHer = h('div', 'hpbar her'), intent = h('div', 'intent'), histEl = h('div', 'history');
    arena.appendChild(me); arena.appendChild(her); arena.appendChild(hpMe); arena.appendChild(hpHer); arena.appendChild(intent); arena.appendChild(histEl);
    s.appendChild(arena); s.appendChild(acts);
    var bFire = h('button', 'btn', '🔥 Fire<br><small>uses 1 💣</small>'), bDodge = h('button', 'btn blue', '💨 Dodge<br><small>avoid her cannon</small>'), bLoad = h('button', 'btn green', '🎯 Reload<br><small>+2 💣</small>');
    acts.appendChild(bFire); acts.appendChild(bDodge); acts.appendChild(bLoad);
    function cur() { return B.pattern[bs.round % B.pattern.length]; }
    function render() {
      hpMe.innerHTML = '<div>⛵ Your ship</div><div class="hearts">' + '❤️'.repeat(Math.max(0, bs.hull)) + '🤍'.repeat(Math.max(0, B.hull - bs.hull)) + '</div><div>💣 ' + bs.balls + ' cannonballs</div>';
      hpHer.innerHTML = '<div>🏴‍☠️ Bess</div><div class="hearts">' + '🖤'.repeat(Math.max(0, bs.her)) + '🤍'.repeat(Math.max(0, B.bessHp - bs.her)) + '</div>';
      var hidden = bs.round >= B.hideFrom, it = INTENT[hidden ? 'hidden' : cur()];
      intent.innerHTML = '<span class="big">' + it.e + '</span>' + it.t;
      histEl.innerHTML = bs.hist.length ? '<div>Bess\'s moves so far:</div><div class="h">' + bs.hist.map(function (x) { return INTENT[x].e; }).join(' ') + '</div>' : '<div>Round 1. Watch Bess!</div>';
      bFire.disabled = bs.balls <= 0 || bs.busy; bDodge.disabled = bs.busy; bLoad.disabled = bs.busy;
    }
    function ball(fromMe) {
      var a = (fromMe ? me : her).getBoundingClientRect(), b = (fromMe ? her : me).getBoundingClientRect(), r = arena.getBoundingClientRect();
      var el = h('div', 'ball');
      var x0 = a.left - r.left + a.width / 2, y0 = a.top - r.top + a.height * 0.65, x1 = b.left - r.left + b.width / 2, y1 = b.top - r.top + b.height * 0.6;
      el.style.left = x0 + 'px'; el.style.top = y0 + 'px'; arena.appendChild(el);
      el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + (x1 - x0) / 2 + 'px,' + (-120) + 'px)' }, { transform: 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px)' }], { duration: 700, easing: 'ease-in-out' });
      Snd.play('cannon');
      return wait(700).then(function () { el.remove(); return [x1, y1]; });
    }
    function boom(p, emoji, ship) {
      var b = h('div', 'boom', emoji); b.style.left = p[0] + 'px'; b.style.top = p[1] + 'px'; arena.appendChild(b);
      if (ship) { ship.classList.remove('hit'); void ship.offsetWidth; ship.classList.add('hit'); }
      setTimeout(function () { b.remove(); }, 650);
    }
    function msg(text) {
      var r = h('div', 'result', text); arena.appendChild(r); return wait(1700).then(function () { r.remove(); });
    }
    async function play(a) {
      if (bs.busy) return; bs.busy = true; render(); Snd.init();
      var intentNow = cur(), lines = [];
      if (a === 'fire') {
        bs.balls--;
        var p = await ball(true);
        if (intentNow === 'dodge') { Snd.play('splash'); boom(p, '💦'); lines.push('Splash! Bess dodged your cannonball.'); }
        else if (intentNow === 'repair') { boom(p, '💥', her); bs.her -= 3; lines.push('KABOOM! A direct hit while she was busy repairing! -3'); }
        else { boom(p, '💥', her); bs.her -= 2; lines.push('Boom! You hit her ship! -2'); }
      }
      if (a === 'reload') { bs.balls = Math.min(7, bs.balls + 2); Snd.play('crate'); lines.push('Reloaded: +2 cannonballs.'); }
      if (intentNow === 'fire') {
        var q = await ball(false);
        if (a === 'dodge') { Snd.play('splash'); boom(q, '💦'); lines.push('Whoosh! You dodged her cannonball!'); }
        else { boom(q, '💥', me); bs.hull -= 2; lines.push('Ouch! Bess hit you! -2'); }
      }
      if (intentNow === 'repair' && a !== 'fire') { if (bs.her < B.bessHp) bs.her++; lines.push('Bess fixed her ship a bit: +1.'); }
      if (intentNow === 'dodge' && a === 'dodge') lines.push('Both ships dodge... nothing happens.');
      if (intentNow !== 'fire' && a === 'dodge' && intentNow !== 'dodge') lines.push('You dodged, but she didn\'t fire.');
      bs.hist.push(intentNow); bs.round++;
      render();
      await msg(lines.join('<br>'));
      bs.busy = false;
      if (bs.hull <= 0) return end(false);
      if (bs.her <= 0) return end(true);
      render();
    }
    function end(won) {
      var o = h('div', 'overlay'), c = h('div', 'card');
      if (won) {
        Snd.play('win');
        var first = !save.battles[id]; save.battles[id] = 1; if (first) save.bonusGold += 5; persist();
        c.innerHTML = '<h2>🏆 Victory!</h2><p>Bess\'s ship is full of holes! "Arrgh! You got lucky, little captain!"</p>' + (first ? '<p><b>+5 🪙</b> battle bonus!</p>' : '');
        var b = h('button', 'btn green', 'Onwards! ▶'); b.onclick = function () { o.remove(); done(); };
        var r = h('div', 'row'); r.appendChild(b); c.appendChild(r); confetti(s, 70);
      } else {
        Snd.play('lose');
        c.innerHTML = '<h2>💥 Our ship is too damaged!</h2><p>Nell: "Let\'s patch her up and try again. Watch Bess\'s plan: fire → dodge, dodge → reload, repair → FIRE!"</p>';
        var b2 = h('button', 'btn', '🔄 Try again'); b2.onclick = function () { o.remove(); fresh(); render(); };
        var r2 = h('div', 'row'); r2.appendChild(b2); c.appendChild(r2);
      }
      o.appendChild(c); s.appendChild(o);
    }
    bFire.onclick = function () { play('fire'); };
    bDodge.onclick = function () { play('dodge'); };
    bLoad.onclick = function () { play('reload'); };
    setScreen(s); render();
  }

  // ================= jigsaw =================
  function showJigsaw(done) {
    var s = h('div', 'screen jig'), placed = [false, false, false, false, false, false, false, false], sel = null;
    var order = [0, 1, 2, 3, 4, 5, 6, 7].sort(function () { return Math.random() - 0.5; });
    var title = h('div', 'sub', '<b style="color:#ffe9a8;font-size:28px">🧩 Put the map together to open the chest!</b><br><span style="color:#f3e2b3">Tap a piece, then tap where it goes.</span>');
    title.style.cssText = 'text-align:center;margin:16px 10px 0';
    var boardEl = h('div', 'jigboard'), tray = h('div', 'tray');
    s.appendChild(title); s.appendChild(boardEl); s.appendChild(tray);
    function render() {
      boardEl.innerHTML = ''; tray.innerHTML = '';
      for (var i = 0; i < 8; i++) {
        (function (i) {
          var sl = h('div', 'slot' + (placed[i] ? ' filled' : ''), placed[i] ? pieceSVG(i) : '?');
          sl.onclick = function () {
            if (placed[i] || sel === null) return;
            if (sel === i) { placed[i] = true; sel = null; Snd.play('coin'); render(); check(); }
            else { Snd.play('bump'); var p = tray.querySelector('[data-i="' + sel + '"]'); if (p) { p.classList.remove('wrong'); void p.offsetWidth; p.classList.add('wrong'); } }
          };
          boardEl.appendChild(sl);
        })(i);
      }
      order.forEach(function (i) {
        if (placed[i]) return;
        var p = h('button', 'piece' + (sel === i ? ' sel' : ''), pieceSVG(i));
        p.setAttribute('data-i', i);
        p.onclick = function () { sel = i; Snd.play('click'); render(); };
        tray.appendChild(p);
      });
    }
    function check() {
      if (placed.every(Boolean)) {
        boardEl.classList.add('jigdone'); Snd.play('piece');
        var b = h('button', 'btn', '🔑 Open the chest!'); b.style.margin = '16px auto';
        b.onclick = done;
        tray.innerHTML = ''; tray.appendChild(b); confetti(s, 60);
      }
    }
    setScreen(s); render();
  }

  // ================= ending =================
  function showEnding(done) {
    save.finished = true; persist();
    var s = h('div', 'screen ending');
    var stage = h('div', '', '<div class="chest">🧰</div>'); stage.style.textAlign = 'center';
    s.appendChild(stage); setScreen(s); Snd.play('piece');
    setTimeout(function () {
      stage.innerHTML = '<div class="goldpenguin">🐧</div><h1 style="font-size:clamp(36px,6vw,64px);margin:0;color:#fff;text-shadow:0 4px 0 #8a5a12">THE PENGUIN GOLD!</h1>';
      Snd.play('win'); confetti(s, 120);
      for (var i = 0; i < 30; i++) {
        var c = h('div', 'coinrain', '🪙'); c.style.left = Math.random() * 100 + '%';
        c.style.animationDuration = (2 + Math.random() * 2) + 's'; c.style.animationDelay = Math.random() * 2 + 's';
        s.appendChild(c);
      }
      var b = h('button', 'btn', 'Read the note 📜'); b.style.marginTop = '20px';
      b.onclick = letter; stage.appendChild(b);
    }, 1600);
    function letter() {
      showScene({ lines: [
        { who: 'letter', text: 'Well done, Captain {name}! You crossed the wind, the whales, the storms and the tides. The Penguin Gold is yours.' },
        { who: 'letter', text: 'But a real captain knows the biggest treasure is the voyage itself... and a crew who sails it with you.' },
        { who: 'patch', text: 'SQUAWK! And look, Captain: the sun is rising over Sydney Harbour. We\'re home!' }
      ] }, cert, 8);
    }
    function cert() {
      var d = new Date();
      var c = h('div', 'screen ending');
      c.innerHTML = '<div class="cert"><div style="font-size:60px">🏆</div><h2>Certificate of Bravery</h2><p style="font-size:20px">This certifies that</p>' +
        '<div class="nm">Captain ' + esc(save.name) + '</div><p style="font-size:20px;line-height:1.5">sailed from Sydney to Penguin Isle and back, rescued the lost penguin chicks, outsmarted Barnacle Bess and found the legendary <b>Penguin Gold</b>.</p>' +
        '<p style="font-size:20px;font-weight:900">🧭 ' + missionCount() + ' real missions on the cruise</p><div class="certphotos"></div><p style="font-size:22px;font-weight:900">⭐ ' + totalStars() + ' / ' + maxStars() + ' stars · 🪙 ' + gold() + ' gold</p><p style="font-size:16px;color:#8a7350">' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear() + ' · signed: Patch 🦜, Cookie, Nell, Lou (and Bess)</p></div>';
      var b = h('button', 'btn green', 'Back to the map 🗺️'); b.style.marginTop = '20px';
      b.onclick = done; c.appendChild(b); setScreen(c); confetti(c, 80);
      var strip = c.querySelector('.certphotos'), shown = 0;
      C.missions.forEach(function (m) { DB.get(m.id).then(function (url) { if (url && shown < 8) { shown++; var im = new Image(); im.src = url; strip.appendChild(im); } }); });
    }
  }

  // ================= activities =================
  function showActivity(id, done) {
    var a = C.activities[id];
    window.PG_cur = { kind: 'act', type: a.type, id: id };
    var fn = { flags: actFlags, pack: actPack, tents: actTents, fish: actFish, stars: actStars, dig: actDig, spot: actSpot, memory: actMemory, ropes: actRopes, cargo: actCargo, cannon: actCannon, 'catch': actCatch, balance: actBalance, cipher: actCipher, row: actRow, design: actDesign }[a.type];
    fn(a, id, done);
  }
  function actHeader(s, title, sub) {
    var top = h('div', 'acthead', '<div class="t">' + esc(title) + '</div>' + (sub ? '<div class="st">' + sub + '</div>' : ''));
    s.appendChild(top); return top;
  }
  function actComplete(s, id, title, msg, goldVal, done) {
    var before = save.coins[id] || 0;
    if (goldVal > before) save.coins[id] = goldVal;
    var gained = Math.max(0, goldVal - before);
    var newFact = save.facts.indexOf(id) < 0; if (newFact) save.facts.push(id);
    persist();
    var o = h('div', 'overlay'), c = h('div', 'card');
    c.innerHTML = '<h2>' + title + '</h2><p>' + msg + '</p>' + (gained ? '<p><b>+' + gained + ' 🪙 gold</b> for the Shipyard</p>' : '') +
      (C.facts[id] ? '<div class="factcard"><b>📖 Captain\'s Log' + (newFact ? ' (new!)' : '') + '</b><br>' + esc(C.facts[id]) + '</div>' : '');
    var row = h('div', 'row'), b = h('button', 'btn green', 'Onwards! ▶');
    b.onclick = function () { o.remove(); done(); };
    row.appendChild(b); c.appendChild(row); o.appendChild(c); s.appendChild(o);
    Snd.play('win'); confetti(s, 60);
  }
  function actSay(el, who, text) {
    var ca = C.cast[who] || C.cast.patch;
    el.innerHTML = '<span class="e">' + ca.emoji + '</span><span>' + T(text) + '</span>';
  }

  // ---------- signal flags (memory) ----------
  var FLAGS = [
    { cls: 'fl0', tone: 392, sym: '●' }, { cls: 'fl1', tone: 494, sym: '▲' },
    { cls: 'fl2', tone: 587, sym: '■' }, { cls: 'fl3', tone: 698, sym: '★' }
  ];
  function actFlags(a, id, done) {
    var s = h('div', 'screen actscreen flagsbg');
    actHeader(s, '🚩 ' + a.name, 'Repeat the signal: ' + a.target + ' flags to win');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var prog = h('div', 'flagprog'); s.appendChild(prog);
    var pad = h('div', 'flagpad'); s.appendChild(pad);
    var seq = [], len = 3, pos = 0, phase = 'show', mistakes = 0;
    for (var i = 0; i < a.target; i++) seq.push(Math.floor(Math.random() * 4));
    window.PG_cur.seq = seq; Object.defineProperty(window.PG_cur, 'phase', { get: function () { return phase; } }); Object.defineProperty(window.PG_cur, 'len', { get: function () { return len; } });
    var btns = FLAGS.map(function (f, i) {
      var b = h('button', 'flagbtn ' + f.cls, '<span>' + f.sym + '</span>');
      b.onclick = function () { tap(i); };
      pad.appendChild(b); return b;
    });
    function light(i, ms) {
      btns[i].classList.add('lit'); Snd.tone(FLAGS[i].tone, 0.35, 'triangle', 0.15);
      return wait(ms || 450).then(function () { btns[i].classList.remove('lit'); return wait(180); });
    }
    function drawProg() {
      var t = '';
      for (var i = 0; i < a.target; i++) t += '<span class="pd' + (i < len ? ' on' : '') + (i < pos && phase === 'input' ? ' ok' : '') + '"></span>';
      prog.innerHTML = t;
    }
    async function show() {
      phase = 'show'; pos = 0; drawProg();
      actSay(talk, a.who, len === 3 ? a.intro : 'Watch carefully... ' + len + ' flags this time!');
      pad.classList.add('locked');
      await wait(900);
      for (var i = 0; i < len; i++) await light(seq[i], 520);
      pad.classList.remove('locked');
      phase = 'input'; drawProg();
      actSay(talk, a.who, 'Your turn! Tap the ' + len + ' flags in the same order.');
    }
    async function tap(i) {
      if (phase !== 'input') return;
      light(i, 250);
      if (i !== seq[pos]) {
        phase = 'wait'; mistakes++; Snd.play('against');
        actSay(talk, 'patch', 'Squawk! Wrong flag. Watch again!');
        await wait(1200); show(); return;
      }
      pos++; drawProg();
      if (pos === len) {
        phase = 'wait';
        if (len === a.target) {
          await wait(500);
          actComplete(s, id, '🚩 Message received!', mistakes === 0 ? 'Perfect signalling, not a single mistake!' : 'Signal sent! Great memory, Captain.', 3, done);
          return;
        }
        Snd.play('safe'); actSay(talk, a.who, 'Yes! Now a longer one...');
        len++; await wait(1100); show();
      }
    }
    setScreen(s); show();
  }

  // ---------- backpack ----------
  function actPack(a, id, done) {
    var s = h('div', 'screen actscreen packbg');
    actHeader(s, '🎒 ' + a.name, 'Read the clues. Pack what you need, but the bag can only hold ' + a.cap + ' kg!');
    var wrap = h('div', 'packwrap'); s.appendChild(wrap);
    var clues = h('div', 'clues'), right = h('div', 'packright');
    wrap.appendChild(clues); wrap.appendChild(right);
    var inBag = {}, tries = 0;
    var who = C.cast[a.who];
    function weight() { var w = 0; a.items.forEach(function (it, i) { if (inBag[i]) w += it.w; }); return w; }
    function render(flash) {
      clues.innerHTML = '<div class="cluehead">' + who.emoji + ' ' + esc(who.name) + ' says:</div>' +
        a.clues.map(function (c, i) { return '<div class="clue' + (flash === i ? ' flash' : '') + '">' + (a.who === 'letter' ? '📜 ' : '💬 ') + esc(c) + '</div>'; }).join('');
      var w = weight();
      var html = '<div class="bag"><div class="bagicon">🎒</div><div class="bagbar"><div style="width:' + Math.min(100, w / a.cap * 100) + '%"></div></div><div class="bagw">' + w + ' / ' + a.cap + ' kg</div>' +
        '<div class="bagitems">' + a.items.map(function (it, i) { return inBag[i] ? it.e : ''; }).join(' ') + '</div></div><div class="itemgrid">';
      a.items.forEach(function (it, i) {
        html += '<button class="packitem' + (inBag[i] ? ' in' : '') + '" data-i="' + i + '"><span class="e">' + it.e + '</span><span class="n">' + esc(it.n) + '</span><span class="w">' + it.w + ' kg</span></button>';
      });
      html += '</div>';
      right.innerHTML = html;
      right.querySelectorAll('.packitem').forEach(function (b) {
        b.onclick = function () {
          var i = +b.getAttribute('data-i');
          if (!inBag[i] && weight() + a.items[i].w > a.cap) {
            Snd.play('bump'); b.classList.add('shake2'); setTimeout(function () { b.classList.remove('shake2'); }, 400);
            toast(s, '🎒 Too heavy! Take something out first.'); return;
          }
          inBag[i] = !inBag[i]; Snd.play(inBag[i] ? 'crate' : 'click'); render();
        };
      });
      var row = h('div', 'row'), go = h('button', 'btn green', 'Ready to go! ✅');
      go.onclick = check; row.appendChild(go); right.appendChild(row);
    }
    function check() {
      tries++;
      var missing = -1;
      a.items.forEach(function (it, i) { if (it.need !== undefined && !inBag[i] && missing < 0) missing = it.need; });
      if (missing >= 0) {
        Snd.play('against'); render(missing);
        toast(s, '🤔 Hmm... read the glowing clue again. Did we pack something for it?');
        return;
      }
      var junk = a.items.filter(function (it, i) { return inBag[i] && it.need === undefined; }).map(function (it) { return it.e + ' ' + it.n; });
      actComplete(s, id, '🎒 All packed!', (tries === 1 ? 'You understood every clue first time!' : 'Everything we need is in the bag.') +
        (junk.length ? '<br><small>(And you also brought: ' + esc(junk.join(', ')) + '. Why not!)</small>' : ''), tries === 1 ? 3 : 1, done);
    }
    setScreen(s); render();
  }

  // ---------- tents & trees ----------
  function tentsValid(n, trees, tents) {
    var keys = {}; tents.forEach(function (t) { keys[t[0] + ',' + t[1]] = 1; });
    if (tents.length !== trees.length) return false;
    for (var i = 0; i < tents.length; i++) for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue; if (keys[(tents[i][0] + dx) + ',' + (tents[i][1] + dy)]) return false;
    }
    var match = {}, tk = trees.map(function (t) { return t[0] + ',' + t[1]; });
    function aug(i, seen) {
      var x = tents[i][0], y = tents[i][1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (var k = 0; k < 4; k++) {
        var key = (x + nb[k][0]) + ',' + (y + nb[k][1]);
        if (tk.indexOf(key) >= 0 && !seen[key]) { seen[key] = 1; if (match[key] === undefined || aug(match[key], seen)) { match[key] = i; return true; } }
      }
      return false;
    }
    for (var j = 0; j < tents.length; j++) if (!aug(j, {})) return false;
    return true;
  }
  function actTents(a, id, done) {
    var n = a.n, cell = {}, helped = false, finished = false;
    var isTree = {}; a.trees.forEach(function (t) { isTree[t[0] + ',' + t[1]] = 1; });
    var s = h('div', 'screen actscreen campbg');
    s.innerHTML = starsBg();
    actHeader(s, '⛺ ' + a.name, 'Pitch one tent next to each tree');
    var rules = h('div', 'rules', '<div>🌳➡️⛺ Each tree gets <b>its own tent</b>, right beside it (up, down, left or right).</div>' +
      '<div>⛺❌⛺ Tents can\'t touch each other, <b>not even at the corners</b>.</div><div>🔢 The numbers say how many tents go in that row or column.</div>' +
      '<div style="opacity:.8">Tap a square: ⛺ tent → 🌱 "no tent here" → empty.</div>');
    var grid = h('div', 'tentgrid'); var tools = h('div', 'row');
    var hint = h('button', 'btn blue small', '🦜 Patch, help!');
    var clr = h('button', 'btn grey small', '🧹 Clear');
    tools.appendChild(hint); tools.appendChild(clr);
    var body = h('div', 'tentbody'); body.appendChild(rules); var gw = h('div', 'tentgw'); gw.appendChild(grid); gw.appendChild(tools); body.appendChild(gw);
    s.appendChild(body);
    function tents() { var t = []; for (var k in cell) if (cell[k] === 1) t.push(k.split(',').map(Number)); return t; }
    function render() {
      var tl = tents(), rc = [], cc = [];
      for (var i = 0; i < n; i++) { rc[i] = 0; cc[i] = 0; }
      tl.forEach(function (t) { rc[t[1]]++; cc[t[0]]++; });
      grid.style.gridTemplateColumns = 'repeat(' + (n + 1) + ', var(--cs))';
      var html = '';
      for (var y = 0; y < n; y++) {
        for (var x = 0; x < n; x++) {
          var k = x + ',' + y;
          if (isTree[k]) html += '<div class="tc tree">🌳</div>';
          else html += '<button class="tc" data-k="' + k + '">' + (cell[k] === 1 ? '⛺' : (cell[k] === 2 ? '<span class="nope">🌱</span>' : '')) + '</button>';
        }
        html += '<div class="tnum ' + (rc[y] === a.rows[y] ? 'ok' : (rc[y] > a.rows[y] ? 'bad' : '')) + '">' + a.rows[y] + '</div>';
      }
      for (var x2 = 0; x2 < n; x2++) html += '<div class="tnum ' + (cc[x2] === a.cols[x2] ? 'ok' : (cc[x2] > a.cols[x2] ? 'bad' : '')) + '">' + a.cols[x2] + '</div>';
      html += '<div></div>';
      grid.innerHTML = html;
      grid.querySelectorAll('button.tc').forEach(function (b) {
        b.onclick = function () {
          if (finished) return;
          var k = b.getAttribute('data-k'); cell[k] = ((cell[k] || 0) + 1) % 3; Snd.play(cell[k] === 1 ? 'crate' : 'click'); render(); check();
        };
      });
    }
    function check() {
      var tl = tents();
      if (tl.length !== a.trees.length) return;
      if (tentsValid(n, a.trees, tl) && a.rows.every(function (r, i) { return tl.filter(function (t) { return t[1] === i; }).length === r; }) &&
        a.cols.every(function (c, i) { return tl.filter(function (t) { return t[0] === i; }).length === c; })) {
        finished = true;
        setTimeout(function () { actComplete(s, id, '⛺ Camp is ready!', helped ? 'All the tents are up. Cosy!' : 'You solved the camp puzzle all by yourself!', helped ? 2 : 3, done); }, 400);
      } else {
        toast(s, '🤔 ' + a.trees.length + ' tents placed, but something isn\'t right. Check the numbers and make sure no tents touch!');
      }
    }
    hint.onclick = function () {
      if (finished) return;
      // remove a wrong tent first, else add a correct one
      var solKeys = a.sol.map(function (t) { return t[0] + ',' + t[1]; });
      var wrong = tents().map(function (t) { return t[0] + ',' + t[1]; }).filter(function (k) { return solKeys.indexOf(k) < 0; });
      helped = true;
      if (wrong.length) { delete cell[wrong[0]]; toast(s, '🦜 Squawk! That tent is in the wrong spot. I took it down.'); }
      else {
        var miss = solKeys.filter(function (k) { return cell[k] !== 1; });
        if (miss.length) { cell[miss[0]] = 1; toast(s, '🦜 Squawk! A tent goes here!'); }
      }
      Snd.play('click'); render(); check();
    };
    clr.onclick = function () { if (finished) return; cell = {}; render(); };
    setScreen(s); render();
  }

  // ---------- fishing ----------
  function actFish(a, id, done) {
    var s = h('div', 'screen actscreen fishbg');
    s.innerHTML = starsBg();
    actHeader(s, '🎣 ' + a.name, 'Wait for the float to go under, then PULL!');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var pond = h('div', 'pond', '<div class="swim" style="top:62%;animation-duration:9s">🐟</div><div class="swim" style="top:78%;animation-duration:13s;animation-delay:-5s">🐠</div><div class="swim" style="top:48%;animation-duration:11s;animation-delay:-8s">🐟</div><div class="jetty">🧒🎣</div><div class="line"></div><div class="float">🔴</div><div class="catchbox"></div>');
    s.appendChild(pond);
    var info = h('div', 'fishinfo'); s.appendChild(info);
    var row = h('div', 'row'), btn = h('button', 'btn bigbtn', 'Cast the line! 🎣'); row.appendChild(btn); s.appendChild(row);
    var fl = pond.querySelector('.float'), line = pond.querySelector('.line'), box = pond.querySelector('.catchbox');
    var cast = 0, caught = [], state = 'idle', timers = [];
    Object.defineProperty(window.PG_cur, 'state', { get: function () { return state; } });
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function drawInfo() {
      info.innerHTML = 'Casts left: <b>' + (a.casts - cast) + '</b> &nbsp; · &nbsp; Bucket: ' + (caught.length ? caught.map(function (f) { return f[0]; }).join(' ') : '<i>empty</i>');
    }
    function startCast() {
      if (cast >= a.casts) return;
      cast++; state = 'waiting'; box.innerHTML = '';
      fl.className = 'float in'; line.className = 'line in';
      btn.innerHTML = 'PULL! ⬆️'; btn.classList.add('pull');
      actSay(talk, 'cookie', 'Shhh... wait for it...');
      Snd.play('splash'); drawInfo();
      var nibbles = Math.floor(Math.random() * 3), t = 900;
      for (var i = 0; i < nibbles; i++) { t += 700 + Math.random() * 900; later(function () { if (state === 'waiting') { fl.classList.remove('nib'); void fl.offsetWidth; fl.classList.add('nib'); Snd.tone(900, 0.05, 'sine', 0.05); } }, t); }
      t += 900 + Math.random() * 1500;
      later(function () {
        if (state !== 'waiting') return;
        state = 'bite'; fl.classList.add('bite'); Snd.play('splash'); Snd.tone(1200, 0.12, 'square', 0.08);
        actSay(talk, 'cookie', 'NOW! PULL!');
        later(function () { if (state === 'bite') { state = 'idle'; fl.classList.remove('bite'); result(null, 'Too slow! It swam away.'); } }, 1100);
      }, t);
    }
    function result(fish, text) {
      clear(); fl.className = 'float'; line.className = 'line';
      btn.classList.remove('pull');
      if (fish) {
        box.innerHTML = '<div class="caught">' + fish[0] + '</div><div class="cname">' + esc(fish[1]) + '</div>';
      }
      actSay(talk, 'cookie', text); drawInfo();
      if (cast >= a.casts) {
        btn.disabled = true;
        var real = caught.filter(function (f) { return !f[2]; }).length;
        later(function () { actComplete(s, id, '🎣 Dinner time!', 'You caught ' + real + ' fish' + (caught.length > real ? ' (and some funny junk!)' : '') + '. Cookie cooks a feast on the campfire!', Math.min(real, 5), done); }, 1600);
      } else { btn.innerHTML = 'Cast again! 🎣'; state = 'idle'; }
    }
    btn.onclick = function () {
      if (state === 'idle') { startCast(); return; }
      if (state === 'waiting') { state = 'idle'; result(null, 'Too early! The fish got scared. Wait until the float goes right under.'); Snd.play('against'); return; }
      if (state === 'bite') {
        state = 'idle';
        var junk = Math.random() < 0.18, list = a.fish;
        var f = junk ? list[list.length - 1] : list[Math.floor(Math.random() * (list.length - 1))];
        var item = [f[0], f[1], junk];
        caught.push(item); Snd.play(junk ? 'bump' : 'coin');
        result(item, junk ? 'Ha ha! You caught... a ' + f[1].toLowerCase() + '! Not very tasty.' : 'Yes! A ' + f[1] + '! Into the bucket!');
      }
    };
    setScreen(s); drawInfo(); actSay(talk, 'cookie', 'Tap "Cast the line", then wait. When the float goes right under the water, tap PULL fast! Little wiggles are just nibbles.');
  }

  // ---------- stars (Southern Cross) ----------
  function actStars(a, id, done) {
    var s = h('div', 'screen actscreen nightbg');
    actHeader(s, '✨ ' + a.name, a.south ? 'Find the cross, the pointers, then south!' : (a.pointers ? 'Find the Southern Cross and the two Pointers' : 'Find the 4 bright stars of the Southern Cross'));
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var sky = h('div', 'sky'); s.appendChild(sky);
    var ref = h('div', 'skyref', '<div>The Southern Cross looks like a kite:</div><svg viewBox="-60 -60 120 120"><line x1="0" y1="-45" x2="0" y2="45" stroke="#9cc4ff" stroke-width="2"/><line x1="-34" y1="-5" x2="27" y2="-16" stroke="#9cc4ff" stroke-width="2"/><circle cx="0" cy="-45" r="6" fill="#fff"/><circle cx="0" cy="45" r="7" fill="#fff"/><circle cx="-34" cy="-5" r="6" fill="#fff"/><circle cx="27" cy="-16" r="5" fill="#fff"/></svg>');
    sky.appendChild(ref);
    setScreen(s);
    var W = sky.clientWidth, H = sky.clientHeight, u = Math.min(W, H) * 0.06;
    var horizon = H * 0.86, cx = W * 0.5, cy = H * 0.2;
    var r = a.seed;
    function rnd() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
    var ang = a.rot * Math.PI / 180;
    function P(x, y) { return [cx + (x * Math.cos(ang) - y * Math.sin(ang)) * u, cy + (x * Math.sin(ang) + y * Math.cos(ang)) * u]; }
    var cross = { gacrux: P(0, -1), acrux: P(0, 1), mimosa: P(-0.75, -0.1), delta: P(0.6, -0.35) };
    var eps = P(0.3, 0.45), pts = { beta: P(-2.4, 0.6), alpha: P(-3.4, 1.0) };
    var scp = P(0, 1 + 2 * 4.5); scp[1] = Math.min(scp[1], horizon - 50);
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'skysvg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    sky.appendChild(svg);
    sky.appendChild(h('div', 'horizon', '<div class="boat">' + shipSVG(mySail(), myFlag()) + '</div>'));
    var targets = [];
    function star(p, size, kind) {
      var d = h('div', 'star ' + (size > 9 ? 'bright' : '')); d.setAttribute('data-kind', kind);
      d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; d.style.setProperty('--sz', size + 'px');
      d.onclick = function (e) { e.stopPropagation(); tapStar(kind, d); };
      sky.appendChild(d); return d;
    }
    function near(p, list, dmin) { return list.some(function (q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < dmin; }); }
    var important = [cross.gacrux, cross.acrux, cross.mimosa, cross.delta, eps, pts.alpha, pts.beta];
    for (var i = 0; i < 70; i++) {
      var p = [rnd() * W, rnd() * (horizon - 20)];
      if (near(p, important, 30)) continue;
      star(p, 2 + rnd() * 4, 'bg');
    }
    for (var j = 0; j < 7; j++) {
      var q = [W * 0.08 + rnd() * W * 0.84, H * 0.05 + rnd() * (horizon - H * 0.15)];
      if (near(q, important, u * 2.2)) { j--; continue; }
      star(q, 10 + rnd() * 4, 'decoy');
    }
    star(eps, 6, 'bg');
    var found = {}, phase = 'cross';
    var crossEls = {};
    Object.keys(cross).forEach(function (k) { crossEls[k] = star(cross[k], k === 'acrux' ? 15 : 12, 'c:' + k); });
    var ptEls = {};
    Object.keys(pts).forEach(function (k) { ptEls[k] = star(pts[k], k === 'alpha' ? 15 : 13, 'p:' + k); });
    function lineSVG(p1, p2, cls) {
      var l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', p1[0]); l.setAttribute('y1', p1[1]); l.setAttribute('x2', p2[0]); l.setAttribute('y2', p2[1]);
      l.setAttribute('class', cls || 'cl'); svg.appendChild(l); return l;
    }
    var wrongs = 0;
    function tapStar(kind, el) {
      if (phase === 'cross' && kind.indexOf('c:') === 0) {
        var k = kind.slice(2); if (found[k]) return;
        found[k] = 1; el.classList.add('found'); Snd.tone(700 + Object.keys(found).length * 120, 0.3, 'sine', 0.12);
        if (Object.keys(found).length === 4) {
          lineSVG(cross.gacrux, cross.acrux); lineSVG(cross.mimosa, cross.delta);
          Snd.play('piece');
          if (a.pointers) { phase = 'pointers'; actSay(talk, 'nell', 'The Southern Cross! Now find the two Pointers: two bright stars in a row, on one side of the cross, pointing at it.'); }
          else finishSouth();
        }
        return;
      }
      if (phase === 'pointers' && kind.indexOf('p:') === 0) {
        var k2 = kind.slice(2); if (found[k2]) return;
        found[k2] = 1; el.classList.add('found'); Snd.tone(1000, 0.3, 'sine', 0.12);
        if (found.alpha && found.beta) { lineSVG(pts.alpha, pts.beta, 'cl pl'); Snd.play('piece'); finishSouth(); }
        return;
      }
      if (phase === 'cross' || phase === 'pointers') {
        wrongs++; Snd.play('bump'); el.classList.add('nope'); setTimeout(function () { el.classList.remove('nope'); }, 500);
        actSay(talk, 'nell', phase === 'cross' ? (wrongs > 2 ? 'Look for 4 bright stars making a small kite, with one tiny star inside it. Not too far from the top!' : 'Not that one. Look for the kite shape!') : 'Not that one! The Pointers are the two brightest stars right next to the cross.');
      }
    }
    function finishSouth() {
      phase = 'south';
      var l = lineSVG(cross.acrux, cross.acrux, 'cl ext');
      actSay(talk, 'nell', 'Now watch: follow the long arm of the cross, about 4 and a half times its length...');
      var t0 = null;
      function anim(ts) {
        if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 1600);
        l.setAttribute('x2', cross.acrux[0] + (scp[0] - cross.acrux[0]) * k); l.setAttribute('y2', cross.acrux[1] + (scp[1] - cross.acrux[1]) * k);
        if (k < 1) requestAnimationFrame(anim); else afterLine();
      }
      requestAnimationFrame(anim);
    }
    function afterLine() {
      var m = h('div', 'scp', '✦'); m.style.left = scp[0] + 'px'; m.style.top = scp[1] + 'px'; sky.appendChild(m);
      if (!a.south) { dropDown(); return; }
      actSay(talk, 'nell', '...to this spot ✦. Now YOU: which lantern on the horizon is straight below it? That\'s SOUTH!');
      var offs = [-2, -1, 0, 1, 2].sort(function () { return Math.random() - 0.5; });
      offs.forEach(function (o) {
        var x = Math.max(30, Math.min(W - 30, scp[0] + o * W * 0.1));
        var b = h('button', 'lantern', '🏮'); b.setAttribute('data-o', o); b.style.left = x + 'px'; b.style.top = horizon + 'px';
        b.onclick = function () {
          if (o === 0) { sky.querySelectorAll('.lantern').forEach(function (z) { z.remove(); }); dropDown(); }
          else { Snd.play('bump'); b.classList.add('nope'); actSay(talk, 'nell', 'Not quite. Look straight DOWN from the ✦, like a falling stone.'); }
        };
        sky.appendChild(b);
      });
    }
    function dropDown() {
      lineSVG(scp, [scp[0], horizon], 'cl drop');
      var lab = h('div', 'southlab', '⬇️ SOUTH'); lab.style.left = scp[0] + 'px'; lab.style.top = (horizon + 6) + 'px'; sky.appendChild(lab);
      Snd.play('win');
      actSay(talk, 'nell', 'That way is SOUTH! Sailors have found their way like this for hundreds of years.');
      setTimeout(function () { actComplete(s, id, '✨ Star navigator!', 'Tonight on the real ship, go outside with Dad and look for the Southern Cross!', 3, done); }, 2200);
    }
    actSay(talk, 'nell', 'Tap the 4 bright stars of the Southern Cross. Look at the kite in the corner to remember its shape.');
  }

  // ---------- dig (follow directions) ----------
  function actDig(a, id, done) {
    var N = 7, round = 0, wrong = 0, firstTry = 0, holes = {}, busy = false;
    var s = h('div', 'screen actscreen ' + (a.skin === 'cave' ? 'digcave' : 'digbeach'));
    actHeader(s, '⛏️ ' + a.name, 'Follow the directions, then tap the square to dig');
    var body = h('div', 'digbody'); s.appendChild(body);
    var gridWrap = h('div', 'diggw'), grid = h('div', 'diggrid'), side = h('div', 'digside');
    gridWrap.appendChild(grid); body.appendChild(gridWrap); body.appendChild(side);
    var talk = h('div', 'acttalk');
    function target(rd) {
      var p = a.marks[rd.from].p.slice();
      rd.steps.forEach(function (st) { var d = E.DIRS[st[0]]; p[0] += d.dx * st[1]; p[1] += d.dy * st[1]; });
      return p;
    }
    function pathOf(rd) {
      var p = a.marks[rd.from].p.slice(), out = [];
      rd.steps.forEach(function (st) { var d = E.DIRS[st[0]]; for (var i = 0; i < st[1]; i++) { p = [p[0] + d.dx, p[1] + d.dy]; out.push(p.slice()); } });
      return out;
    }
    function render(showPath) {
      var rd = a.rounds[round], foot = {};
      if (showPath) pathOf(rd).forEach(function (p) { foot[p[0] + ',' + p[1]] = 1; });
      var html = '';
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        var k = x + ',' + y, mk = a.marks.filter(function (m) { return m.p[0] === x && m.p[1] === y; })[0];
        var deco = a.skin === 'cave' ? '' : (((x * 7 + y * 3) % 11 === 0) ? '<span class="deco">🐚</span>' : '');
        html += '<button class="dc' + (mk ? ' mark' : '') + (mk && a.marks.indexOf(mk) === rd.from ? ' start' : '') + '" data-k="' + k + '">' +
          (mk ? mk.e : (holes[k] ? '🕳️' : (foot[k] ? '👣' : deco))) + '</button>';
      }
      grid.innerHTML = html;
      grid.querySelectorAll('.dc').forEach(function (b) { b.onclick = function () { dig(b.getAttribute('data-k')); }; });
      var mk0 = a.marks[rd.from];
      var stepsHtml = rd.steps.map(function (st) { return '<div class="dstep"><span class="arr">' + ARROW[st[0]] + '</span> ' + st[1] + ' step' + (st[1] > 1 ? 's' : '') + ' <b>' + DIRNAME[st[0]] + '</b></div>'; }).join('<div class="then">then</div>');
      side.innerHTML = '<div class="compass"><span class="n">N</span><span class="e">E</span><span class="s">S</span><span class="w">W</span>🧭</div>' +
        '<div class="dround">Dig ' + (round + 1) + ' of ' + a.rounds.length + '</div>' +
        '<div class="dinstr"><div class="dstart">Start at the <span class="big">' + mk0.e + '</span> <b>' + esc(mk0.n) + '</b></div>' + stepsHtml + '<div class="then">then</div><div class="dstep">⛏️ <b>DIG!</b></div></div>';
      side.appendChild(talk);
    }
    function dig(k) {
      if (busy) return;
      var rd = a.rounds[round], t = target(rd), p = k.split(',').map(Number);
      if (a.marks.some(function (m) { return m.p[0] === p[0] && m.p[1] === p[1]; })) { actSay(talk, 'patch', 'Squawk! You can\'t dig through a ' + a.marks.filter(function (m) { return m.p[0] === p[0] && m.p[1] === p[1]; })[0].n.toLowerCase() + '!'); return; }
      Snd.noise(0.25, 0.2, 500);
      if (p[0] === t[0] && p[1] === t[1]) {
        busy = true; if (wrong === 0) firstTry++;
        var b = grid.querySelector('[data-k="' + k + '"]'); b.innerHTML = '✨'; b.classList.add('found');
        Snd.play(round === a.rounds.length - 1 ? 'piece' : 'coin');
        actSay(talk, 'captain', 'We found ' + a.finds[round]);
        setTimeout(function () {
          round++; wrong = 0; holes = {}; busy = false;
          if (round >= a.rounds.length) actComplete(s, id, '⛏️ Treasure hunter!', 'You followed every direction like a real explorer!' + (firstTry === a.rounds.length ? ' Every dig right first time!' : ''), firstTry, done);
          else { render(false); actSay(talk, 'patch', 'Next directions! Read them carefully.'); }
        }, 2000);
      } else {
        wrong++; holes[k] = 1; Snd.play('bump');
        render(wrong >= 2);
        actSay(talk, 'patch', wrong >= 2 ? 'Just sand! Look, I drew the footprints 👣 for you. Follow them!' : 'Just sand... Start from the ' + a.marks[rd.from].n + ' again and count the steps carefully.');
      }
    }
    setScreen(s); render(false);
    actSay(talk, 'patch', 'North is up, East is right, South is down, West is left. Count the steps on the squares!');
  }

  // ================= real explorer missions =================
  var DB = {
    db: null,
    open: function () {
      return new Promise(function (res) {
        if (DB.db) return res(DB.db);
        try {
          var r = indexedDB.open('penguin-gold', 1);
          r.onupgradeneeded = function () { r.result.createObjectStore('photos'); };
          r.onsuccess = function () { DB.db = r.result; res(DB.db); };
          r.onerror = function () { res(null); };
        } catch (e) { res(null); }
      });
    },
    put: function (k, v) {
      return DB.open().then(function (db) {
        if (!db) return false;
        return new Promise(function (res) { var tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put(v, k); tx.oncomplete = function () { res(true); }; tx.onerror = function () { res(false); }; });
      });
    },
    get: function (k) {
      return DB.open().then(function (db) {
        if (!db) return null;
        return new Promise(function (res) { var rq = db.transaction('photos').objectStore('photos').get(k); rq.onsuccess = function () { res(rq.result || null); }; rq.onerror = function () { res(null); }; });
      });
    },
    clear: function () {
      return DB.open().then(function (db) {
        if (!db) return;
        return new Promise(function (res) { var tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').clear(); tx.oncomplete = res; tx.onerror = res; });
      });
    }
  };
  function shrinkPhoto(file) {
    return new Promise(function (res) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var m = 720, sc = Math.min(1, m / Math.max(img.width, img.height));
          var c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = function () { res(null); };
        img.src = fr.result;
      };
      fr.onerror = function () { res(null); };
      fr.readAsDataURL(file);
    });
  }
  function missionCount() { return Object.keys(save.missions || {}).length; }
  function pendingList() { return C.missions.filter(function (m) { return save.mpending[m.id] && !save.missions[m.id]; }); }
  function missionDayOpen(d) {
    if (d === 5) return dayIndex() >= 4 || save.finished;
    return d <= Math.ceil(allowed() / 2);
  }
  function newMissions() {
    var n = 0;
    C.missions.forEach(function (m) { if (missionDayOpen(m.day) && !save.missions[m.id] && !save.mpending[m.id]) n++; });
    return n;
  }
  function checkExplorerRewards(root) {
    C.shop.forEach(function (it) {
      if (it.missions && missionCount() >= it.missions && save.owned.indexOf(it.id) < 0) {
        save.owned.push(it.id); persist();
        if (root) toast(root, '🎁 You earned the ' + it.name + '! Find them at the Shipyard.');
      }
    });
  }
  // A maths question only a grown-up can answer quickly
  function pirateGate(root, onOk) {
    var a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), typed = '';
    var o = h('div', 'overlay'), c = h('div', 'card');
    c.innerHTML = '<h2>🏴‍☠️ Pirate Master only!</h2><p>Hand the iPad to the Pirate Master. Prove it:</p><p style="font-size:34px;font-weight:900">' + a + ' × ' + b + ' = <span class="gate">?</span></p>';
    var pad = h('div', 'gatepad');
    [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].forEach(function (k) {
      var bt = h('button', 'gatek' + (k === '✓' ? ' ok' : ''), String(k));
      bt.onclick = function () {
        var g = c.querySelector('.gate');
        if (k === '⌫') typed = typed.slice(0, -1);
        else if (k === '✓') {
          if (+typed === a * b) { o.remove(); onOk(); return; }
          typed = ''; Snd.play('bump'); g.classList.add('bad');
        } else if (typed.length < 3) typed += k;
        g.textContent = typed || '?';
        if (k !== '✓') g.classList.remove('bad');
      };
      pad.appendChild(bt);
    });
    c.appendChild(pad);
    var row = h('div', 'row'), cancel = h('button', 'btn grey small', 'Not now');
    cancel.onclick = function () { o.remove(); };
    row.appendChild(cancel); c.appendChild(row); o.appendChild(c); root.appendChild(o);
  }
  // The Pirate Master looks at the submission and approves it (or not)
  function pirateReview(root, list, onDone) {
    var i = 0;
    function next() {
      if (i >= list.length) { onDone(); return; }
      var m = list[i], p = save.mpending[m.id] || {};
      var o = h('div', 'overlay'), c = h('div', 'card');
      c.innerHTML = '<div class="pmhead">🏴‍☠️ Pirate Master review' + (list.length > 1 ? ' · ' + (i + 1) + '/' + list.length : '') + '</div>' +
        '<h2>' + m.e + ' ' + esc(m.t) + '</h2><p style="font-size:17px">' + esc(m.d) + '</p><div class="pmphoto"></div>' +
        (p.answer ? '<p class="pmans">' + esc(m.q) + '<br><b>"' + esc(p.answer) + '"</b></p>' : '') +
        (m.kind === 'tick' ? '<p><b>The captain says this mission is done!</b></p>' : '');
      if (m.kind === 'photo') {
        DB.get(m.id).then(function (url) { if (url) { var im = new Image(); im.src = url; im.className = 'pmimg'; c.querySelector('.pmphoto').appendChild(im); } });
      }
      var row = h('div', 'row');
      var no = h('button', 'btn grey', '❌ Not quite');
      var yes = h('button', 'btn green', '✅ Approved!');
      no.onclick = function () {
        delete save.mpending[m.id]; save.mnotes[m.id] = 'The Pirate Master says: not quite. Try again!'; persist();
        o.remove(); Snd.play('bump'); i++; next();
      };
      yes.onclick = function () {
        delete save.mpending[m.id]; delete save.mnotes[m.id]; save.missions[m.id] = todayStr(); persist();
        o.remove(); Snd.play('win'); confetti(root, 50); checkExplorerRewards(root); i++; next();
      };
      row.appendChild(no); row.appendChild(yes); c.appendChild(row); o.appendChild(c); root.appendChild(o);
    }
    next();
  }
  function submitMission(root, m, rerender) {
    // ask now or later
    var o = h('div', 'overlay'), c = h('div', 'card');
    c.innerHTML = '<h2>📨 Send to the Pirate Master</h2><p>Is the Pirate Master next to you right now?</p>';
    var row = h('div', 'row');
    var later = h('button', 'btn blue', '⏳ Later (save it)');
    var now = h('button', 'btn green', '🏴‍☠️ Yes, check now!');
    later.onclick = function () { o.remove(); toast(root, '⏳ Saved! The Pirate Master will check it later.'); rerender(); };
    now.onclick = function () { o.remove(); pirateGate(root, function () { pirateReview(root, [m], rerender); }); };
    row.appendChild(later); row.appendChild(now); c.appendChild(row); o.appendChild(c); root.appendChild(o);
    save.mpending[m.id] = save.mpending[m.id] || {}; delete save.mnotes[m.id]; persist();
    Snd.play('piece');
  }
  function askAnswer(root, m, rerender) {
    var o = h('div', 'overlay'), c = h('div', 'card');
    c.innerHTML = '<h2>' + m.e + ' ' + esc(m.t) + '</h2><p>' + esc(m.q) + '</p><input class="ansin" maxlength="60" autocomplete="off" placeholder="Type your answer">';
    var row = h('div', 'row'), cancel = h('button', 'btn grey small', 'Cancel'), ok = h('button', 'btn green', 'Submit 📨');
    cancel.onclick = function () { o.remove(); };
    ok.onclick = function () {
      var v = c.querySelector('.ansin').value.trim(); if (!v) { c.querySelector('.ansin').focus(); return; }
      save.mpending[m.id] = { answer: v }; persist(); o.remove(); submitMission(root, m, rerender);
    };
    row.appendChild(cancel); row.appendChild(ok); c.appendChild(row); o.appendChild(c); root.appendChild(o);
    setTimeout(function () { c.querySelector('.ansin').focus(); }, 200);
  }
  function showMissions(day, backFn) {
    var s = h('div', 'screen missions'), inner = h('div', 'inner');
    s.appendChild(inner);
    if (!day) { day = 1; for (var d = 1; d <= 5; d++) if (missionDayOpen(d)) day = d; }
    function render() {
      inner.innerHTML = '';
      var topb = h('div', 'topbar'); var back = h('button', 'iconbtn', backFn ? '▶' : '🗺️'); back.onclick = function () { if (backFn) backFn(); else showMap(); };
      topb.appendChild(back);
      topb.appendChild(h('div', 'lvname', '<span style="color:#0f4c7a;text-shadow:none">🧭 Real Explorer Missions</span>'));
      topb.appendChild(h('div', 'pill', '✅ ' + missionCount() + '/' + C.missions.length));
      inner.appendChild(topb);
      inner.appendChild(h('div', 'mintro', 'These missions happen on the <b>real ship</b>! 📸 Take the photo or ✍️ write the answer right here, then send it to the <b>Pirate Master</b> (a grown-up) to approve. Each approved mission gives <b>+3 🪙</b>. Photos stay on this iPad.<br><b>They\'re a bonus, not homework:</b> pick the ones you like and enjoy the real trip!'));
      var pend = pendingList();
      if (pend.length) {
        var pb = h('button', 'btn pmbtn', '🏴‍☠️ Pirate Master: check ' + pend.length + ' mission' + (pend.length > 1 ? 's' : '') + ' waiting');
        pb.onclick = function () { pirateGate(s, function () { pirateReview(s, pendingList(), render); }); };
        inner.appendChild(pb);
      }
      var tabs = h('div', 'mtabs');
      for (var d = 1; d <= 5; d++) {
        (function (d) {
          var open = missionDayOpen(d), done = C.missions.filter(function (m) { return m.day === d && save.missions[m.id]; }).length,
            tot = C.missions.filter(function (m) { return m.day === d; }).length;
          var t = h('button', 'mtab' + (d === day ? ' on' : '') + (open ? '' : ' locked'), (open ? '' : '🔒 ') + 'Day ' + d + '<small>' + esc(C.missionDays[d]) + ' · ' + done + '/' + tot + '</small>');
          t.onclick = function () { if (!open) { toast(s, '🔒 These missions open on Day ' + d + '.'); return; } day = d; Snd.play('click'); render(); };
          tabs.appendChild(t);
        })(d);
      }
      inner.appendChild(tabs);
      var list = h('div', 'mlist');
      C.missions.filter(function (m) { return m.day === day; }).forEach(function (m) {
        var done = !!save.missions[m.id], pending = !!save.mpending[m.id] && !done;
        var kindLabel = { photo: '📸 Photo mission', answer: '✍️ Answer mission', tick: '✅ Do it mission' }[m.kind];
        var card = h('div', 'mcard' + (done ? ' done' : (pending ? ' pending' : '')));
        card.innerHTML = '<div class="me">' + m.e + '</div><div class="mt"><span class="mk">' + kindLabel + '</span><b>' + esc(m.t) + '</b><div>' + esc(m.d) + '</div>' +
          (save.mnotes[m.id] ? '<div class="mnote">' + esc(save.mnotes[m.id]) + '</div>' : '') + '</div><div class="mph"></div>';
        var actions = h('div', 'mact');
        if (done) actions.appendChild(h('div', 'mdone', '✅ Approved by the Pirate Master! +3 🪙'));
        else if (pending) actions.appendChild(h('div', 'mwait', '⏳ Waiting for the Pirate Master...'));
        else if (m.kind === 'photo') {
          var lab = h('label', 'btn small', '📸 Take the photo');
          var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment'); inp.style.display = 'none';
          inp.onchange = function () {
            var f = inp.files && inp.files[0]; if (!f) return;
            shrinkPhoto(f).then(function (url) {
              if (!url) { toast(s, 'Hmm, that photo didn\'t work. Try again!'); return; }
              return DB.put(m.id, url).then(function () { submitMission(s, m, render); render(); });
            });
          };
          lab.appendChild(inp); actions.appendChild(lab);
        } else if (m.kind === 'answer') {
          var ab = h('button', 'btn small', '✍️ Write my answer'); ab.onclick = function () { askAnswer(s, m, render); }; actions.appendChild(ab);
        } else {
          var tb = h('button', 'btn small', '✅ I did it!'); tb.onclick = function () { submitMission(s, m, render); render(); }; actions.appendChild(tb);
        }
        card.appendChild(actions);
        list.appendChild(card);
        if (m.kind === 'photo') DB.get(m.id).then(function (url) {
          if (!url) return;
          var im = new Image(); im.src = url; im.className = 'mthumb';
          im.onclick = function () { var o = h('div', 'overlay'); var big = new Image(); big.src = url; big.className = 'mbig'; o.appendChild(big); o.onclick = function () { o.remove(); }; s.appendChild(o); };
          card.querySelector('.mph').appendChild(im);
        });
      });
      inner.appendChild(list);
      var rew = C.shop.filter(function (it) { return it.missions; }).map(function (it) {
        var got = save.owned.indexOf(it.id) >= 0;
        return '<span class="mrew' + (got ? ' got' : '') + '">' + (it.emoji || '⛵') + ' ' + esc(it.name) + ': ' + (got ? 'earned!' : it.missions + ' missions') + '</span>';
      }).join(' ');
      inner.appendChild(h('div', 'mrewards', '🎁 Rewards: ' + rew));
      if (backFn) { var cont = h('button', 'btn green', 'Back to the adventure ▶'); cont.style.margin = '20px auto'; cont.style.display = 'block'; cont.onclick = backFn; inner.appendChild(cont); }
    }
    setScreen(s); render();
  }
  function showBriefing(day, done) {
    var list = C.missions.filter(function (m) { return m.day === day; });
    var s = h('div', 'screen scene briefing');
    s.style.background = 'linear-gradient(#bfe6ff, #5fb2ef 60%, #0f4c7a)';
    s.innerHTML = seaHTML() + '';
    var card = h('div', 'brief');
    card.innerHTML = '<div class="bhead">🦜 SQUAWK! Real missions for today!</div>' +
      '<p>Captain ' + esc(save.name) + ', the game is on THIS iPad... but the adventure is also on the <b>real ship</b>! Here are your missions for ' + (day === 1 ? 'today' : 'Day ' + day) + ':</p>' +
      '<div class="blist">' + list.map(function (m) { return '<div class="bi">' + m.e + ' <b>' + esc(m.t) + '</b> <span>' + { photo: '📸', answer: '✍️', tick: '✅' }[m.kind] + '</span></div>'; }).join('') + '</div>' +
      '<p style="font-size:17px">Pick the ones you like, any time today. No rush! Find them on the map under <b>🧭 Real missions</b>. 📸 = take a photo, ✍️ = write an answer. The Pirate Master approves them!</p>';
    var row = h('div', 'row');
    var look = h('button', 'btn blue', '🧭 See my missions');
    var go = h('button', 'btn green', 'Aye aye! ⚓');
    look.onclick = function () { showMissions(day, done); };
    go.onclick = done;
    row.appendChild(look); row.appendChild(go); card.appendChild(row);
    s.appendChild(card); setScreen(s); Snd.play('piece');
  }

  // ================= more activities =================
  function seeded(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  function shuffle(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function hookWin(fn) { window.PG_cur.win = fn; }

  // ---------- spot the difference ----------
  function actSpot(a, id, done) {
    var rnd = seeded(id), cols = 6, rows = 4, left = [], right, diffs = [], found = {}, misses = 0;
    for (var i = 0; i < cols * rows; i++) left.push(rnd() < 0.62 ? a.items[Math.floor(rnd() * a.items.length)] : '');
    right = left.slice();
    var idx = shuffle(left.map(function (_, i) { return i; }), rnd).slice(0, a.count);
    idx.forEach(function (i) {
      var cur = right[i], opts = a.items.filter(function (e) { return e !== cur; });
      right[i] = cur && rnd() < 0.35 ? '' : opts[Math.floor(rnd() * opts.length)];
      diffs.push(i);
    });
    var s = h('div', 'screen actscreen spotbg');
    actHeader(s, '🔍 ' + a.name, 'Find the ' + a.count + ' differences between the two pictures');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var wrap = h('div', 'spotwrap'), pl = h('div', 'spotpanel'), pr = h('div', 'spotpanel');
    wrap.appendChild(pl); wrap.appendChild(pr); s.appendChild(wrap);
    var tools = h('div', 'row'), hint = h('button', 'btn blue small', '🦜 Hint'); tools.appendChild(hint); s.appendChild(tools);
    var usedHint = false;
    function render() {
      [pl, pr].forEach(function (panel, side) {
        var arr = side ? right : left, html = '';
        arr.forEach(function (e, i) { html += '<button class="sc' + (found[i] ? ' found' : '') + '" data-i="' + i + '">' + e + '</button>'; });
        panel.innerHTML = html;
        panel.style.background = a.bg;
        panel.querySelectorAll('.sc').forEach(function (b) { b.onclick = function () { tap(+b.getAttribute('data-i'), b); }; });
      });
    }
    function tap(i, b) {
      if (found[i]) return;
      if (diffs.indexOf(i) >= 0) {
        found[i] = 1; Snd.play('coin'); render();
        var n = Object.keys(found).length;
        actSay(talk, 'patch', n < a.count ? 'Yes! ' + (a.count - n) + ' more to find.' : 'All found! Sharp eyes, Captain!');
        if (n === a.count) setTimeout(function () { actComplete(s, id, '🔍 Eagle eyes!', 'You found every difference' + (misses === 0 ? ' without a single wrong tap!' : '!'), usedHint ? 2 : 3, done); }, 600);
      } else { misses++; Snd.play('bump'); b.classList.add('shake2'); setTimeout(function () { b.classList.remove('shake2'); }, 400); }
    }
    hint.onclick = function () {
      var left2 = diffs.filter(function (i) { return !found[i]; }); if (!left2.length) return;
      usedHint = true; var i = left2[0];
      [pl, pr].forEach(function (p) { var b = p.querySelector('[data-i="' + i + '"]'); b.classList.add('hinted'); setTimeout(function () { b.classList.remove('hinted'); }, 1500); });
    };
    hookWin(function () { diffs.forEach(function (i) { if (!found[i]) tap(i); }); });
    setScreen(s); render(); actSay(talk, 'patch', a.say || 'Look carefully at both pictures. Tap anything that is different!');
  }

  // ---------- memory cards ----------
  function actMemory(a, id, done) {
    var pairs = a.items.slice(0, a.pairs), cards = shuffle(pairs.concat(pairs).map(function (e, i) { return { e: e, id: i }; }));
    var open = [], matched = {}, moves = 0, lock = false;
    var s = h('div', 'screen actscreen memobg');
    actHeader(s, '🃏 ' + a.name, 'Flip two cards at a time. Find all the pairs!');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var grid = h('div', 'memgrid'); grid.style.gridTemplateColumns = 'repeat(' + (a.pairs > 8 ? 5 : 4) + ', var(--mc))'; s.appendChild(grid);
    var info = h('div', 'fishinfo'); s.appendChild(info);
    function render() {
      grid.innerHTML = '';
      cards.forEach(function (c, i) {
        var isOpen = open.indexOf(i) >= 0 || matched[c.e];
        var b = h('button', 'memcard' + (isOpen ? ' open' : '') + (matched[c.e] ? ' matched' : ''), '<span class="front">' + c.e + '</span><span class="back">' + (a.back || '🏴‍☠️') + '</span>');
        b.onclick = function () { flip(i); };
        grid.appendChild(b);
      });
      info.innerHTML = 'Moves: <b>' + moves + '</b> &nbsp;·&nbsp; Pairs found: <b>' + Object.keys(matched).length + '/' + a.pairs + '</b>';
    }
    function flip(i) {
      if (lock || open.indexOf(i) >= 0 || matched[cards[i].e]) return;
      open.push(i); Snd.play('click'); render();
      if (open.length === 2) {
        moves++; lock = true;
        var A = cards[open[0]], B = cards[open[1]];
        setTimeout(function () {
          if (A.e === B.e) { matched[A.e] = 1; Snd.play('coin'); actSay(talk, 'cookie', 'A pair of ' + A.e + '! Well done!'); }
          else Snd.play('bump');
          open = []; lock = false; render();
          if (Object.keys(matched).length === a.pairs) setTimeout(function () { actComplete(s, id, '🃏 Super memory!', 'You found all ' + a.pairs + ' pairs in ' + moves + ' moves.', moves <= a.pairs * 2 + 4 ? 3 : 2, done); }, 500);
        }, A.e === B.e ? 450 : 900);
      }
    }
    hookWin(function () { pairs.forEach(function (e) { matched[e] = 1; }); render(); actComplete(s, id, '🃏 Super memory!', 'test', 3, done); });
    setScreen(s); render(); actSay(talk, 'cookie', a.say || 'Remember where each picture is hiding!');
  }

  // ---------- rope puzzle (rotate pieces to connect) ----------
  function rotM(m) { return ((m << 1) | (m >> 3)) & 15; }
  function actRopes(a, id, done) {
    var n = a.n, rnd = seeded(id), sr = Math.floor(rnd() * n), gr = Math.floor(rnd() * n);
    var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], BIT = [1, 2, 4, 8];
    // random path from (0,sr) to (n-1,gr)
    var path = null;
    for (var tries = 0; tries < 500 && !path; tries++) {
      var p = [[0, sr]], seen = {}; seen[0 + ',' + sr] = 1;
      (function walk() {
        while (true) {
          var c = p[p.length - 1];
          if (c[0] === n - 1 && c[1] === gr) { if (p.length >= n + a.extra) path = p.slice(); return; }
          var opts = [];
          for (var d = 0; d < 4; d++) { var x = c[0] + DX[d], y = c[1] + DY[d]; if (x >= 0 && y >= 0 && x < n && y < n && !seen[x + ',' + y]) opts.push([x, y]); }
          if (!opts.length || p.length > n * n) return;
          var nx = opts[Math.floor(rnd() * opts.length)]; seen[nx[0] + ',' + nx[1]] = 1; p.push(nx);
        }
      })();
    }
    var mask = [], rot = [];
    for (var y = 0; y < n; y++) { mask.push([]); rot.push([]); for (var x = 0; x < n; x++) { mask[y].push(rnd() < 0.5 ? 5 : 3); rot[y].push(0); } }
    path.forEach(function (c, i) {
      var m = 0, prev = i ? path[i - 1] : [-1, sr], next = i < path.length - 1 ? path[i + 1] : [n, gr];
      [prev, next].forEach(function (q) { for (var d = 0; d < 4; d++) if (c[0] + DX[d] === q[0] && c[1] + DY[d] === q[1]) m |= BIT[d]; });
      mask[c[1]][c[0]] = m;
    });
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) rot[y][x] = Math.floor(rnd() * 4);
    function cur(x, y) { var m = mask[y][x]; for (var k = 0; k < rot[y][x]; k++) m = rotM(m); return m; }
    var s = h('div', 'screen actscreen ropebg');
    actHeader(s, '🪢 ' + a.name, 'Tap the pieces to turn them. Connect the rope from ⛵ to ' + a.goal);
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var wrap = h('div', 'ropewrap'), grid = h('div', 'ropegrid'); grid.style.gridTemplateColumns = 'repeat(' + n + ', var(--rc))';
    var lft = h('div', 'ropeside'), rgt = h('div', 'ropeside');
    wrap.appendChild(lft); wrap.appendChild(grid); wrap.appendChild(rgt); s.appendChild(wrap);
    var turns = 0, finished = false;
    function connected() {
      var lit = {}, q = [];
      if (cur(0, sr) & 8) { q.push([0, sr]); lit[0 + ',' + sr] = 1; }
      var ok = false;
      while (q.length) {
        var c = q.shift(), m = cur(c[0], c[1]);
        if (c[0] === n - 1 && c[1] === gr && (m & 2)) ok = true;
        for (var d = 0; d < 4; d++) {
          if (!(m & BIT[d])) continue;
          var x = c[0] + DX[d], y = c[1] + DY[d];
          if (x < 0 || y < 0 || x >= n || y >= n || lit[x + ',' + y]) continue;
          if (cur(x, y) & BIT[(d + 2) % 4]) { lit[x + ',' + y] = 1; q.push([x, y]); }
        }
      }
      return { ok: ok, lit: lit };
    }
    function render() {
      var cn = connected(), html = '';
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        var m = cur(x, y), segs = '';
        if (m & 1) segs += '<line x1="50" y1="50" x2="50" y2="0"/>'; if (m & 2) segs += '<line x1="50" y1="50" x2="100" y2="50"/>';
        if (m & 4) segs += '<line x1="50" y1="50" x2="50" y2="100"/>'; if (m & 8) segs += '<line x1="50" y1="50" x2="0" y2="50"/>';
        html += '<button class="rc' + (cn.lit[x + ',' + y] ? ' lit' : '') + '" data-x="' + x + '" data-y="' + y + '"><svg viewBox="0 0 100 100">' + segs + '<circle cx="50" cy="50" r="9"/></svg></button>';
      }
      grid.innerHTML = html;
      grid.querySelectorAll('.rc').forEach(function (b) { b.onclick = function () { turn(+b.getAttribute('data-x'), +b.getAttribute('data-y')); }; });
      lft.innerHTML = '<div style="height:calc(var(--rc) * ' + sr + ' + var(--rc) * .5 - 30px)"></div><div class="rend">⛵</div>';
      rgt.innerHTML = '<div style="height:calc(var(--rc) * ' + gr + ' + var(--rc) * .5 - 30px)"></div><div class="rend">' + a.goal + '</div>';
      if (cn.ok && !finished) {
        finished = true; Snd.play('piece');
        setTimeout(function () { actComplete(s, id, '🪢 All tied up!', 'The rope is connected! ' + (a.win || ''), 3, done); }, 700);
      }
    }
    function turn(x, y) { if (finished) return; rot[y][x] = (rot[y][x] + 1) % 4; turns++; Snd.play('click'); render(); }
    hookWin(function () { // set every path piece to its solved rotation
      path.forEach(function (c) { rot[c[1]][c[0]] = 0; }); render();
    });
    setScreen(s); render(); actSay(talk, a.who || 'nell', a.say || 'The glowing gold rope shows what is connected so far. Keep turning pieces until it reaches the end!');
  }

  // ---------- cargo pushing (sokoban) ----------
  function actCargo(a, id, done) {
    var g, px, py, crates, targets, hist, moves;
    var s = h('div', 'screen actscreen cargobg');
    actHeader(s, '📦 ' + a.name, 'Push every crate onto a ✖ spot. You can push, but never pull!');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var body = h('div', 'cargobody'), board = h('div', 'cargoboard'), side = h('div', 'cargoside');
    body.appendChild(board); body.appendChild(side); s.appendChild(body);
    var pad = h('div', 'pad'); var undo = h('button', 'btn grey small', '↩️ Undo'), rst = h('button', 'btn grey small', '🔄 Restart');
    [['', 'U', ''], ['L', '', 'R'], ['', 'D', '']].forEach(function (r) { r.forEach(function (d) { if (!d) { pad.appendChild(h('div')); return; } var b = h('button', '', { U: '↑', D: '↓', L: '←', R: '→' }[d]); b.onclick = function () { mv(d); }; pad.appendChild(b); }); });
    side.appendChild(pad); var tr = h('div', 'row'); tr.appendChild(undo); tr.appendChild(rst); side.appendChild(tr);
    var info = h('div', 'fishinfo'); side.appendChild(info);
    function reset() {
      g = a.map.map(function (r) { return r.split(''); }); crates = []; targets = []; hist = []; moves = 0;
      var W = Math.max.apply(null, a.map.map(function (r) { return r.length; }));
      g.forEach(function (r, y) { while (r.length < W) r.push(' '); r.forEach(function (c, x) {
        if (c === '@' || c === '+') { px = x; py = y; } if (c === '$' || c === '*') crates.push([x, y]); if (c === '.' || c === '*' || c === '+') targets.push([x, y]);
      }); });
      render();
    }
    function isT(x, y) { return targets.some(function (t) { return t[0] === x && t[1] === y; }); }
    function crateAt(x, y) { for (var i = 0; i < crates.length; i++) if (crates[i][0] === x && crates[i][1] === y) return i; return -1; }
    function render() {
      var H = g.length, W = g[0].length, html = '';
      board.style.gridTemplateColumns = 'repeat(' + W + ', var(--kc))';
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var c = g[y][x], cls = c === '#' ? 'wall' : (c === ' ' && outside(x, y) ? 'void' : 'floor'), inner = '';
        if (cls === 'wall') inner = '🛢️';
        if (isT(x, y)) cls += ' tgt';
        var ci = crateAt(x, y); if (ci >= 0) inner = '<span class="crate' + (isT(x, y) ? ' ok' : '') + '">📦</span>';
        if (x === px && y === py) inner = '<span class="kid">🧒</span>';
        html += '<div class="kc ' + cls + '">' + inner + '</div>';
      }
      board.innerHTML = html;
      var on = crates.filter(function (c) { return isT(c[0], c[1]); }).length;
      info.innerHTML = 'Crates in place: <b>' + on + '/' + crates.length + '</b> &nbsp;·&nbsp; Moves: <b>' + moves + '</b>';
    }
    function outside(x, y) { // floor not reachable from inside = decorative void (left of map etc.)
      var r = a.map[y] || ''; var first = r.indexOf('#'), last = r.lastIndexOf('#'); return x < first || x > last;
    }
    function mv(d) {
      var D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[d], nx = px + D[0], ny = py + D[1];
      if (g[ny][nx] === '#') { Snd.play('bump'); return; }
      var ci = crateAt(nx, ny);
      if (ci >= 0) {
        var bx = nx + D[0], by = ny + D[1];
        if (g[by][bx] === '#' || crateAt(bx, by) >= 0) { Snd.play('bump'); return; }
        hist.push([px, py, JSON.stringify(crates)]); crates[ci] = [bx, by]; Snd.play('crate');
      } else { hist.push([px, py, JSON.stringify(crates)]); Snd.play('move'); }
      px = nx; py = ny; moves++; render();
      if (crates.every(function (c) { return isT(c[0], c[1]); })) setTimeout(function () { actComplete(s, id, '📦 Cargo loaded!', 'Every crate is in its place, in ' + moves + ' moves. Clever thinking!', 3, done); }, 400);
    }
    undo.onclick = function () { var hst = hist.pop(); if (!hst) return; px = hst[0]; py = hst[1]; crates = JSON.parse(hst[2]); moves--; render(); };
    rst.onclick = reset;
    function onKey(e) { if (!document.body.contains(s)) { window.removeEventListener('keydown', onKey); return; } var m = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' }[e.key]; if (m && !s.querySelector('.overlay')) { e.preventDefault(); mv(m); } }
    window.addEventListener('keydown', onKey);
    var t0 = null;
    board.addEventListener('touchstart', function (e) { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    board.addEventListener('touchend', function (e) { if (!t0) return; var t = e.changedTouches[0], dx = t.clientX - t0[0], dy = t.clientY - t0[1]; t0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return; mv(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
    hookWin(function () { crates = targets.map(function (t) { return t.slice(); }); render(); actComplete(s, id, '📦 Cargo loaded!', 'test', 3, done); });
    setScreen(s); reset(); actSay(talk, a.who || 'cookie', a.say || 'Careful! If a crate gets stuck in a corner, use Undo.');
  }

  // ---------- cannon practice ----------
  function actCannon(a, id, done) {
    var s = h('div', 'screen actscreen cannonbg');
    actHeader(s, '💣 ' + a.name, 'Choose the angle and the power, then FIRE! Watch the wind.');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var arena = h('div', 'carena'); s.appendChild(arena);
    var ctr = h('div', 'cctrl');
    ctr.innerHTML = '<label>Angle <b class="av"></b><input type="range" class="ang" min="15" max="75" value="45"></label><label>Power <b class="pv"></b><input type="range" class="pow" min="30" max="100" value="60"></label>';
    var fire = h('button', 'btn bigbtn', '🔥 FIRE!'); ctr.appendChild(fire); s.appendChild(ctr);
    var targets = a.targets.map(function (x) { return { x: x, hit: false }; }), shots = 0, busy = false, lastTrail = '';
    var wind = a.wind; // units/s^2, + pushes right
    var G = 600, VMAX = Math.sqrt(1000 * G), CX = 70;
    var svg;
    function W() { return arena.clientWidth; } function Hh() { return arena.clientHeight; }
    function sx(x) { return x / 1000 * W(); } function sy(y) { return Hh() * 0.78 - y / 1000 * W(); }
    function draw(trail) {
      var t = '';
      targets.forEach(function (tg, i) { t += '<div class="ctarget' + (tg.hit ? ' hit' : '') + '" style="left:' + sx(tg.x) + 'px;top:' + sy(0) + 'px">' + (tg.hit ? '💥' : a.icon) + '</div>'; });
      arena.innerHTML = '<div class="csea"></div><div class="cship" style="left:' + (sx(CX) - 50) + 'px;top:' + (sy(0) - 80) + 'px">' + shipSVG(mySail(), myFlag()) + '</div>' + t +
        '<div class="cwind">' + (wind === 0 ? '🍃 No wind' : '🌬️ Wind ' + (wind > 0 ? '→ pushes balls further' : '← pushes balls back')) + '</div>' +
        '<svg class="ctrail" viewBox="0 0 ' + W() + ' ' + Hh() + '"><polyline points="' + (trail || lastTrail) + '"/></svg><div class="cball" style="display:none"></div>';
      svg = arena.querySelector('.ctrail');
      ctr.querySelector('.av').textContent = ctr.querySelector('.ang').value + '°';
      ctr.querySelector('.pv').textContent = ctr.querySelector('.pow').value + '%';
      fire.innerHTML = '🔥 FIRE! <small>(shot ' + (shots + 1) + ')</small>';
    }
    ctr.querySelector('.ang').oninput = function () { ctr.querySelector('.av').textContent = this.value + '°'; };
    ctr.querySelector('.pow').oninput = function () { ctr.querySelector('.pv').textContent = this.value + '%'; };
    fire.onclick = function () {
      if (busy) return; busy = true; shots++; Snd.play('cannon');
      var th = (+ctr.querySelector('.ang').value) * Math.PI / 180, v = VMAX * (+ctr.querySelector('.pow').value) / 100;
      var ball = arena.querySelector('.cball'); ball.style.display = 'block';
      var t0 = null, pts = [];
      function step(ts) {
        if (!t0) t0 = ts; var t = (ts - t0) / 1000 * 1.6;
        var x = CX + v * Math.cos(th) * t + 0.5 * wind * t * t, y = 20 + v * Math.sin(th) * t - 0.5 * G * t * t;
        pts.push(sx(x).toFixed(1) + ',' + sy(y).toFixed(1));
        ball.style.left = sx(x) + 'px'; ball.style.top = sy(y) + 'px';
        svg.querySelector('polyline').setAttribute('points', pts.join(' '));
        if (y > 0 && x < 1100 && x > -50) { requestAnimationFrame(step); return; }
        lastTrail = pts.join(' ');
        var hitT = targets.filter(function (tg) { return !tg.hit && Math.abs(tg.x - x) < 38; })[0];
        if (hitT) { hitT.hit = true; Snd.play('win'); actSay(talk, 'nell', 'BOOM! Direct hit!'); }
        else {
          Snd.play('splash');
          var near = targets.filter(function (tg) { return !tg.hit; }).sort(function (p, q) { return Math.abs(p.x - x) - Math.abs(q.x - x); })[0];
          actSay(talk, 'nell', near ? (x < near.x ? 'Splash! Too short. Try more power or a different angle.' : 'Splash! Too far. Try less power.') : 'Splash!');
        }
        busy = false; draw();
        if (targets.every(function (tg) { return tg.hit; })) setTimeout(function () { actComplete(s, id, '💣 Sharpshooter!', 'All targets hit in ' + shots + ' shots!', shots <= targets.length * 2 + 1 ? 3 : 2, done); }, 700);
      }
      requestAnimationFrame(step);
    };
    hookWin(function () { targets.forEach(function (t) { t.hit = true; }); draw(); actComplete(s, id, '💣 Sharpshooter!', 'test', 3, done); });
    setScreen(s); requestAnimationFrame(function () { draw(); });
    window.addEventListener('resize', function rs() { if (!document.body.contains(s)) { window.removeEventListener('resize', rs); return; } draw(); });
    actSay(talk, 'nell', a.say || 'Fire, then look at the dotted line to see where the ball went. Change the angle or the power a little each time!');
  }

  // ---------- catch game (arcade) ----------
  function actCatch(a, id, done) {
    var s = h('div', 'screen actscreen catchbg');
    actHeader(s, '🧺 ' + a.name, a.sub);
    var hud = h('div', 'fishinfo'); s.appendChild(hud);
    var arena = h('div', 'catcharena'); s.appendChild(arena);
    var basket = h('div', 'basket', a.player); arena.appendChild(basket);
    var row = h('div', 'row'), start = h('button', 'btn bigbtn', '▶ Start!'); row.appendChild(start); s.appendChild(row);
    var items = [], score = 0, lives = 3, timeLeft = a.time, running = false, bx = 0.5, last = 0, spawnT = 0, ended = false;
    function drawHud() { hud.innerHTML = 'Score: <b>' + score + '</b> / ' + a.target + ' &nbsp;·&nbsp; ' + '❤️'.repeat(lives) + '🤍'.repeat(3 - lives) + ' &nbsp;·&nbsp; ⏱️ ' + Math.ceil(timeLeft) + 's'; }
    function setX(clientX) { var r = arena.getBoundingClientRect(); bx = Math.max(0.06, Math.min(0.94, (clientX - r.left) / r.width)); }
    arena.addEventListener('pointermove', function (e) { setX(e.clientX); });
    arena.addEventListener('pointerdown', function (e) { setX(e.clientX); });
    arena.addEventListener('touchmove', function (e) { setX(e.touches[0].clientX); e.preventDefault(); }, { passive: false });
    function loop(ts) {
      if (!running) return;
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
      timeLeft -= dt; spawnT -= dt;
      var W = arena.clientWidth, H = arena.clientHeight;
      if (spawnT <= 0) {
        var bad = Math.random() < a.badRate, e = bad ? a.bad[Math.floor(Math.random() * a.bad.length)] : a.good[Math.floor(Math.random() * a.good.length)];
        var el = h('div', 'fall', e); arena.appendChild(el);
        items.push({ el: el, x: 0.05 + Math.random() * 0.9, y: -40, v: 120 + Math.random() * 80 + (a.time - timeLeft) * 5, bad: bad });
        spawnT = Math.max(0.35, 0.9 - (a.time - timeLeft) * 0.02);
      }
      basket.style.left = (bx * W) + 'px';
      items = items.filter(function (it) {
        it.y += it.v * dt; it.el.style.left = (it.x * W) + 'px'; it.el.style.top = it.y + 'px';
        if (it.y > H - 80 && it.y < H - 20 && Math.abs(it.x * W - bx * W) < 52) {
          it.el.remove();
          if (it.bad) { lives--; Snd.play('bump'); arena.classList.add('hurt'); setTimeout(function () { arena.classList.remove('hurt'); }, 250); }
          else { score++; Snd.play('coin'); }
          drawHud(); return false;
        }
        if (it.y > H) { it.el.remove(); return false; }
        return true;
      });
      if (Math.floor(timeLeft * 4) !== Math.floor((timeLeft + dt) * 4)) drawHud();
      if (timeLeft <= 0 || lives <= 0) { finish(); return; }
      requestAnimationFrame(loop);
    }
    function finish() {
      if (ended) return; ended = true; running = false; items.forEach(function (it) { it.el.remove(); }); items = [];
      var ok = score >= a.target;
      if (ok) { actComplete(s, id, '🧺 Great catching!', 'You scored ' + score + '! ' + (a.win || ''), 3, done); return; }
      var o = h('div', 'overlay'), c = h('div', 'card');
      c.innerHTML = '<h2>🧺 You scored ' + score + '!</h2><p>The goal was ' + a.target + '. Want another go, or carry on with the adventure?</p>';
      var r = h('div', 'row'), again = h('button', 'btn', '🔄 Try again'), go = h('button', 'btn green', 'Carry on ▶');
      again.onclick = function () { o.remove(); reset(); }; go.onclick = function () { o.remove(); actComplete(s, id, '🧺 Nice try!', 'You scored ' + score + '.', 1, done); };
      r.appendChild(again); r.appendChild(go); c.appendChild(r); o.appendChild(c); s.appendChild(o);
    }
    function reset() { score = 0; lives = 3; timeLeft = a.time; ended = false; drawHud(); start.style.display = ''; }
    start.onclick = function () { start.style.display = 'none'; running = true; last = 0; spawnT = 0.3; requestAnimationFrame(loop); };
    hookWin(function () { score = a.target; finish(); });
    setScreen(s); drawHud();
  }

  // ---------- balance the ship ----------
  function actBalance(a, id, done) {
    var place = a.crates.map(function () { return 0; }); // 0 tray, -1 left, 1 right
    var s = h('div', 'screen actscreen balancebg');
    actHeader(s, '⚖️ ' + a.name, 'Load every crate so both sides of the ship weigh the same');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var stage = h('div', 'balstage'); s.appendChild(stage);
    var tray = h('div', 'baltray'); s.appendChild(tray);
    var finished = false;
    function sum(side) { var t = 0; place.forEach(function (p, i) { if (p === side) t += a.crates[i]; }); return t; }
    function render() {
      var L = sum(-1), R = sum(1), diff = R - L, ang = Math.max(-14, Math.min(14, diff * 2));
      stage.innerHTML = '<div class="balship" style="transform:rotate(' + ang + 'deg)"><div class="hold left"><div class="lbl">LEFT ' + L + ' kg</div><div class="cr">' +
        place.map(function (p, i) { return p === -1 ? '<button class="bc" data-i="' + i + '">' + a.crates[i] + '</button>' : ''; }).join('') + '</div></div>' +
        '<div class="mast">⛵</div><div class="hold right"><div class="lbl">RIGHT ' + R + ' kg</div><div class="cr">' +
        place.map(function (p, i) { return p === 1 ? '<button class="bc" data-i="' + i + '">' + a.crates[i] + '</button>' : ''; }).join('') + '</div></div></div><div class="balsea"></div>';
      tray.innerHTML = '<div class="tlbl">On the dock (tap a crate, then a side):</div>' + place.map(function (p, i) { return p === 0 ? '<button class="bc' + (sel === i ? ' sel' : '') + '" data-i="' + i + '">' + a.crates[i] + '</button>' : ''; }).join('');
      s.querySelectorAll('.bc').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var i = +b.getAttribute('data-i'); if (place[i] !== 0) { place[i] = 0; sel = null; Snd.play('click'); render(); return; } sel = i; Snd.play('click'); render(); }; });
      stage.querySelectorAll('.hold').forEach(function (hd) { hd.onclick = function () { if (sel === null) return; place[sel] = hd.classList.contains('left') ? -1 : 1; sel = null; Snd.play('crate'); render(); check(); }; });
      if (place.every(function (p) { return p !== 0; })) actSay(talk, 'cookie', L === R ? 'Perfectly balanced!' : 'The ship is leaning to the ' + (L > R ? 'left' : 'right') + '! Move a crate. Tap a loaded crate to take it out.');
    }
    var sel = null;
    function check() {
      if (finished) return;
      if (place.every(function (p) { return p !== 0; }) && sum(-1) === sum(1)) {
        finished = true; Snd.play('piece');
        setTimeout(function () { actComplete(s, id, '⚖️ Perfectly balanced!', 'Both sides weigh ' + sum(1) + ' kg. The ship sails straight!', 3, done); }, 700);
      }
    }
    hookWin(function () { // greedy-free brute force for the test
      var n = a.crates.length;
      for (var m = 0; m < (1 << n); m++) { var l = 0, r = 0; for (var i = 0; i < n; i++) if (m & (1 << i)) l += a.crates[i]; else r += a.crates[i]; if (l === r) { for (i = 0; i < n; i++) place[i] = (m & (1 << i)) ? -1 : 1; render(); check(); return; } }
    });
    setScreen(s); render(); actSay(talk, 'cookie', a.say || 'If one side is heavier, the ship leans over. Make both sides the same!');
  }

  // ---------- secret code ----------
  var SYMS = ['⚓', '🐚', '🦀', '🐟', '⭐', '🌙', '☀️', '🌊', '🐙', '🦑', '🐬', '🐳', '🪸', '🦭', '🐧', '🦜', '🗝️', '💎', '🧭', '🔔', '🍀', '🔥', '🌴', '🎩', '🍎', '🎈'];
  function actCipher(a, id, done) {
    var rnd = seeded('cipher'), letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), syms = shuffle(SYMS.slice(), rnd), map = {};
    letters.forEach(function (L, i) { map[L] = syms[i]; });
    var msg = a.msg.toUpperCase(), solved = {}, selL = null;
    var used = []; msg.split('').forEach(function (c) { if (map[c] && used.indexOf(c) < 0) used.push(c); });
    var keyLetters = used.slice(); letters.forEach(function (L) { if (keyLetters.length < used.length + 4 && keyLetters.indexOf(L) < 0 && rnd() < 0.3) keyLetters.push(L); });
    keyLetters.sort();
    var s = h('div', 'screen actscreen cipherbg');
    actHeader(s, '🗝️ ' + a.name, 'Use the code key to decode the secret message');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var keyEl = h('div', 'ckey'), msgEl = h('div', 'cmsg'), kb = h('div', 'ckb');
    s.appendChild(keyEl); s.appendChild(msgEl); s.appendChild(kb);
    var target = null;
    function render() {
      keyEl.innerHTML = '<div class="kt">📜 Code key</div>' + keyLetters.map(function (L) { return '<span class="kp"><span class="ks">' + map[L] + '</span>=' + L + '</span>'; }).join('');
      var html = '';
      msg.split(' ').forEach(function (w) {
        html += '<span class="cw">';
        w.split('').forEach(function (c) {
          if (!map[c]) { html += '<span class="cl punct">' + esc(c) + '</span>'; return; }
          html += '<button class="cl' + (solved[c] ? ' ok' : '') + (target === c ? ' sel' : '') + '" data-c="' + c + '"><span class="sym">' + map[c] + '</span><span class="let">' + (solved[c] ? c : '_') + '</span></button>';
        });
        html += '</span>';
      });
      msgEl.innerHTML = html;
      msgEl.querySelectorAll('button.cl').forEach(function (b) { b.onclick = function () { var c = b.getAttribute('data-c'); if (solved[c]) return; target = c; Snd.play('click'); render(); }; });
      kb.innerHTML = target ? '<div class="kt">Which letter is ' + map[target] + ' ?</div>' + keyLetters.map(function (L) { return '<button class="ck" data-l="' + L + '">' + L + '</button>'; }).join('') : '<div class="kt">Tap a symbol in the message to decode it.</div>';
      kb.querySelectorAll('.ck').forEach(function (b) { b.onclick = function () { guess(b.getAttribute('data-l'), b); }; });
    }
    function guess(L, b) {
      if (L === target) {
        solved[target] = 1; target = null; Snd.play('coin');
        var next = used.filter(function (c) { return !solved[c]; })[0]; target = next || null; render();
        if (!next) { actSay(talk, 'captain', '"' + a.msg + '"'); setTimeout(function () { actComplete(s, id, '🗝️ Code cracked!', 'The message says: <b>' + esc(a.msg) + '</b>' + (a.after ? '<br>' + esc(a.after) : ''), 3, done); }, 1400); }
      } else { Snd.play('bump'); b.classList.add('shake2'); setTimeout(function () { b.classList.remove('shake2'); }, 400); }
    }
    hookWin(function () { used.forEach(function (c) { if (!solved[c]) { target = c; guess(c, kb); } }); });
    target = used[0]; setScreen(s); render(); actSay(talk, a.who || 'patch', a.say || 'Each picture stands for a letter. Look it up in the code key!');
  }

  // ---------- rowing rhythm ----------
  function actRow(a, id, done) {
    var s = h('div', 'screen actscreen rowbg');
    actHeader(s, '🚣 ' + a.name, 'Tap ROW! when the oar reaches the gold ring. Heave... HO!');
    var talk = h('div', 'acttalk'); s.appendChild(talk);
    var track = h('div', 'rowtrack', '<div class="ring"></div>'); s.appendChild(track);
    var prog = h('div', 'rowprog', '<div class="rp-boat">🚣</div><div class="rp-goal">' + a.goal + '</div>'); s.appendChild(prog);
    var row = h('div', 'row'), btn = h('button', 'btn bigbtn', '▶ Start rowing'); row.appendChild(btn); s.appendChild(row);
    var beat = 60 / a.bpm, notes = [], t0 = 0, running = false, hits = 0, judged = 0, travel = 2.2, ended = false;
    for (var i = 0; i < a.beats; i++) notes.push({ t: 1.5 + i * beat * (a.pattern ? a.pattern[i % a.pattern.length] : 1), done: false, el: null });
    // cumulative pattern times
    var acc = 1.5; notes.forEach(function (n, i) { n.t = acc; acc += beat * (a.pattern ? a.pattern[i % a.pattern.length] : 1); });
    function now() { return (performance.now() - t0) / 1000; }
    function loop() {
      if (!running) return;
      var T = now(), W = track.clientWidth, ringX = W * 0.15;
      notes.forEach(function (n) {
        var dtt = n.t - T;
        if (!n.el && dtt < travel) { n.el = h('div', 'oar', '🛶'); track.appendChild(n.el); }
        if (n.el) { n.el.style.left = (ringX + (dtt / travel) * (W - ringX)) + 'px'; }
        if (!n.done && dtt < -0.25) { n.done = true; judged++; if (n.el) { n.el.classList.add('miss'); } }
        if (n.el && dtt < -0.6) { n.el.remove(); n.el = null; }
      });
      var frac = hits / a.beats;
      prog.querySelector('.rp-boat').style.left = (frac * 85) + '%';
      if (T > notes[notes.length - 1].t + 0.8) { end(); return; }
      requestAnimationFrame(loop);
    }
    function tap() {
      if (!running) return;
      var T = now(), best = null;
      notes.forEach(function (n) { if (!n.done && Math.abs(n.t - T) < 0.25 && (!best || Math.abs(n.t - T) < Math.abs(best.t - T))) best = n; });
      if (best) {
        best.done = true; judged++; hits++; if (best.el) best.el.classList.add('hit');
        Snd.tone(Math.abs(best.t - T) < 0.1 ? 660 : 520, 0.15, 'triangle', 0.15);
        actSay(talk, 'nell', Math.abs(best.t - T) < 0.1 ? 'PERFECT! HO!' : 'Good! HO!');
      } else { Snd.play('bump'); }
    }
    function end() {
      if (ended) return; ended = true; running = false;
      var pct = Math.round(hits / a.beats * 100);
      actComplete(s, id, pct >= 60 ? '🚣 Great rowing!' : '🚣 We made it!', 'You hit ' + hits + ' of ' + a.beats + ' strokes (' + pct + '%). ' + (a.win || ''), pct >= 80 ? 3 : (pct >= 50 ? 2 : 1), done);
    }
    btn.onclick = function () {
      if (!running && !ended) { running = true; t0 = performance.now(); btn.innerHTML = 'ROW! 🚣'; btn.classList.add('pull'); requestAnimationFrame(loop);
        // drum beat
        notes.forEach(function (n) { setTimeout(function () { if (running) Snd.tone(110, 0.12, 'sine', 0.2); }, n.t * 1000); });
        return; }
      tap();
    };
    hookWin(function () { hits = a.beats; end(); });
    setScreen(s); actSay(talk, 'nell', a.say || 'Listen to the drum. Tap ROW! every time an oar slides into the gold ring.');
  }

  // ---------- flag designer ----------
  var FLAG_COLS = ['#1c1c1c', '#ffffff', '#d9443a', '#f2c230', '#2f6fd0', '#2fa84f', '#7b4fc9', '#f08a4b'];
  var STAMPS = ['☠️', '🐧', '⭐', '🦜', '⚓', '🐋', '🌙', ''];
  function actDesign(a, id, done) {
    var grid = (save.customFlag && save.customFlag.grid) ? save.customFlag.grid.slice() : [];
    for (var i = grid.length; i < 24; i++) grid.push(i % 6 < 3 ? 0 : 0);
    var stamp = save.customFlag ? save.customFlag.stamp : '☠️', col = 2;
    var s = h('div', 'screen actscreen designbg');
    actHeader(s, '🏴 ' + a.name, 'Every pirate captain needs their own flag. Design yours!');
    var body = h('div', 'designbody'), canvas = h('div', 'dgrid'), side = h('div', 'dside');
    body.appendChild(canvas); body.appendChild(side); s.appendChild(body);
    function render() {
      canvas.innerHTML = grid.map(function (c, i) { return '<button class="dcell" data-i="' + i + '" style="background:' + FLAG_COLS[c] + '"></button>'; }).join('') + '<div class="dstamp">' + stamp + '</div>';
      canvas.querySelectorAll('.dcell').forEach(function (b) { b.onclick = function () { grid[+b.getAttribute('data-i')] = col; Snd.play('click'); render(); }; });
      side.innerHTML = '<div class="kt">🎨 Colour</div><div class="dpal">' + FLAG_COLS.map(function (c, i) { return '<button class="dsw' + (i === col ? ' on' : '') + '" data-c="' + i + '" style="background:' + c + '"></button>'; }).join('') + '</div>' +
        '<div class="kt">✨ Picture</div><div class="dpal">' + STAMPS.map(function (e) { return '<button class="dst' + (e === stamp ? ' on' : '') + '" data-e="' + e + '">' + (e || '∅') + '</button>'; }).join('') + '</div>' +
        '<div class="dprev">' + shipSVG(mySail(), 'CUSTOM-PREVIEW') + '</div>';
      side.querySelectorAll('.dsw').forEach(function (b) { b.onclick = function () { col = +b.getAttribute('data-c'); render(); }; });
      side.querySelectorAll('.dst').forEach(function (b) { b.onclick = function () { stamp = b.getAttribute('data-e'); Snd.play('click'); render(); }; });
      var fill = h('button', 'btn grey small', '🪣 Fill all'); fill.onclick = function () { grid = grid.map(function () { return col; }); render(); };
      var ok = h('button', 'btn green', '🏴 Raise my flag!');
      ok.onclick = function () {
        save.customFlag = { grid: grid.slice(), stamp: stamp }; if (save.owned.indexOf('flag-custom') < 0) save.owned.push('flag-custom'); save.flag = 'flag-custom'; persist();
        actComplete(s, id, '🏴 What a flag!', 'Your flag now flies on your ship! You can change it any time at the Shipyard.', 3, done);
      };
      var r = h('div', 'row'); r.appendChild(fill); r.appendChild(ok); side.appendChild(r);
    }
    window.PG_cur.preview = function () { return { grid: grid, stamp: stamp }; };
    hookWin(function () { side.querySelector('.btn.green').click(); });
    setScreen(s); render();
  }
  function customFlagSVG(f) {
    var out = '';
    for (var i = 0; i < 24; i++) { var x = 52 + (i % 6) * (22 / 6), y = 2 + Math.floor(i / 6) * 3.5; out += '<rect x="' + x.toFixed(2) + '" y="' + y + '" width="' + (22 / 6 + 0.1).toFixed(2) + '" height="3.6" fill="' + FLAG_COLS[f.grid[i] || 0] + '"/>'; }
    if (f.stamp) out += '<text x="63" y="13" font-size="10" text-anchor="middle">' + f.stamp + '</text>';
    return out + '<rect x="52" y="2" width="22" height="14" rx="1" fill="none" stroke="rgba(0,0,0,.35)"/>';
  }

  // ================= shipyard / log =================
  function showYard() {
    var s = h('div', 'screen yard'), inner = h('div', 'inner');
    s.appendChild(inner);
    function render() {
      inner.innerHTML = '';
      var topb = h('div', 'topbar'); var back = h('button', 'iconbtn', '🗺️'); back.onclick = function () { showMap(); };
      topb.appendChild(back); topb.appendChild(h('div', 'lvname', '<span style="color:#0f4c7a;text-shadow:none">⚓ The Shipyard</span>'));
      topb.appendChild(h('div', 'pill', '🪙 ' + gold()));
      inner.appendChild(topb);
      inner.appendChild(h('div', 'yardtop', '<div class="preview">' + shipSVG(mySail(), myFlag()) + '</div><div style="font-size:20px;max-width:420px">Spend the gold you find on your voyages. Win more gold by collecting every coin!</div>'));
      [['sail', 'Sails'], ['flag', 'Flags'], ['upgrade', 'Upgrades']].forEach(function (grp) {
        inner.appendChild(h('h3', 'sectionh', grp[1]));
        var grid = h('div', 'shopgrid');
        C.shop.filter(function (it) { return it.kind === grp[0]; }).forEach(function (it) {
          var owned = save.owned.indexOf(it.id) >= 0, on = save.sail === it.id || save.flag === it.id || (it.kind === 'upgrade' && owned);
          if (it.id === 'flag-custom' && !owned) return;
          var sw = it.id === 'flag-custom' ? '<div class="sw" style="width:90px">' + shipSVG('#f4f1e8', 'CUSTOM') + '</div>' : it.kind === 'sail' ? '<div class="sw" style="background:' + (it.color === 'rainbow' ? 'linear-gradient(#e74c3c,#f1c40f,#2ecc71,#3498db)' : it.color) + ';border:2px solid rgba(0,0,0,.15)"></div>' : '<div class="sw">' + it.emoji + '</div>';
          var card = h('div', 'shopitem' + (on ? ' on' : ''), sw + '<div class="n">' + esc(it.name) + '</div><div class="d">' + esc(it.desc || '') + '</div>');
          var b;
          if (!owned && it.missions) {
            b = h('button', 'btn small grey', '🔒 ' + it.missions + ' real missions'); b.onclick = function () { showMissions(); };
          } else if (!owned) {
            b = h('button', 'btn small', 'Buy ' + it.price + ' 🪙'); b.disabled = gold() < it.price;
            b.onclick = function () { if (gold() < it.price) return; save.spent += it.price; save.owned.push(it.id); if (it.kind === 'sail') save.sail = it.id; if (it.kind === 'flag') save.flag = it.id; persist(); Snd.play('coin'); render(); };
          } else if (it.id === 'flag-custom') {
            b = h('div', 'row');
            var use = h('button', 'btn small ' + (on ? 'green' : 'grey'), on ? 'On my ship ✓' : 'Use'); use.onclick = function () { save.flag = it.id; persist(); render(); };
            var red = h('button', 'btn small blue', '✏️ Redesign'); red.onclick = function () { showActivity('DESIGN', showYard); };
            b.appendChild(use); b.appendChild(red);
          } else if (it.kind !== 'upgrade') {
            b = h('button', 'btn small ' + (on ? 'green' : 'grey'), on ? 'On my ship ✓' : 'Use');
            b.onclick = function () { if (it.kind === 'sail') save.sail = it.id; else save.flag = it.id; persist(); Snd.play('click'); render(); };
          } else { b = h('div', '', '<b style="color:#2fa84f">Owned ✓</b>'); }
          card.appendChild(b); grid.appendChild(card);
        });
        inner.appendChild(grid);
      });
    }
    setScreen(s); render();
  }
  function showLog() {
    var s = h('div', 'screen log'), inner = h('div', 'inner');
    var topb = h('div', 'topbar'); var back = h('button', 'iconbtn', '🗺️'); back.onclick = function () { showMap(); };
    topb.appendChild(back); topb.appendChild(h('div', 'lvname', '<span style="color:#6b421d;text-shadow:none">📖 Captain\'s Log</span>'));
    inner.appendChild(topb);
    inner.appendChild(h('h3', 'sectionh', 'My crew'));
    var cc = h('div', 'crewcards');
    function joined(n) { return save.finished || save.chapter > n || (save.chapter === n && save.step > 1); }
    var crewJoined = { patch: true, cookie: joined(2), nell: joined(3), lou: joined(4) };
    ['patch', 'cookie', 'nell', 'lou'].forEach(function (k) {
      var cr = C.crew[k], ca = C.cast[k];
      cc.appendChild(h('div', 'crewcard', crewJoined[k] ? '<div class="e">' + ca.emoji + '</div><b>' + esc(ca.name) + '</b><div>' + cr.emoji + ' ' + esc(cr.power) + '</div><div style="font-size:14px;color:#6b5a3e">' + esc(cr.desc) + '</div>' : '<div class="e">❔</div><b>Not met yet</b>'));
    });
    inner.appendChild(cc);
    inner.appendChild(h('h3', 'sectionh', 'Things I discovered (' + save.facts.length + '/' + Object.keys(C.facts).length + ')'));
    if (!save.facts.length) inner.appendChild(h('div', 'logitem', 'Finish voyages to fill your log!'));
    Object.keys(C.facts).forEach(function (id) {
      if (save.facts.indexOf(id) < 0) return;
      inner.appendChild(h('div', 'logitem', '<b>' + esc(LV[id] ? LV[id].name : C.activities[id].name) + ':</b> ' + esc(C.facts[id])));
    });
    s.appendChild(inner); setScreen(s);
  }

  // ================= boot =================
  window.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); });
  window.PG = { showMissions: showMissions, showActivity: showActivity, save: function () { return save; }, showMap: showMap, playChapter: playChapter, showLevel: showLevel, showBattle: showBattle, showJigsaw: showJigsaw, showEnding: showEnding, showMarket: showMarket };
  showTitle();
})();
