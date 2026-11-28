/* The Penguin Gold - game engine (pure logic, shared by the game and the level checker) */
(function (root) {
  'use strict';

  var DIRS = {
    N: { dx: 0, dy: -1, opp: 'S', name: 'North' },
    E: { dx: 1, dy: 0, opp: 'W', name: 'East' },
    S: { dx: 0, dy: 1, opp: 'N', name: 'South' },
    W: { dx: -1, dy: 0, opp: 'E', name: 'West' }
  };
  var CURRENTS = { '>': 'E', '<': 'W', '^': 'N', 'v': 'S' };

  function parse(level) {
    var info = {
      w: level.map[0].length, h: level.map.length, grid: [],
      coins: [], crates: [], chicks: [], goal: null, start: null,
      bess: null, lighthouses: []
    };
    for (var y = 0; y < info.h; y++) {
      var row = [];
      for (var x = 0; x < info.w; x++) {
        var c = level.map[y][x] || '.';
        if (c === 'c') { info.coins.push([x, y]); c = '.'; }
        else if (c === '+') { info.crates.push([x, y]); c = '.'; }
        else if (c === 'k') { info.chicks.push([x, y]); c = '.'; }
        else if (c === 'P') { info.start = [x, y]; c = '.'; }
        else if (c === 'B') { info.bess = [x, y]; c = '.'; }
        else if (c === 'X') { info.goal = [x, y]; }
        else if (c === 'L') { info.lighthouses.push([x, y]); }
        row.push(c);
      }
      info.grid.push(row);
    }
    if (!info.start || !info.goal) throw new Error('Level ' + level.id + ' needs P and X');
    return info;
  }

  function windAt(level, turn) {
    if (!level.wind || !level.wind.length) return null;
    return level.wind[turn % level.wind.length];
  }

  function tideHigh(level, turn) {
    if (!level.tide) return true;
    var phase = Math.floor(turn / level.tide.period) % 2;
    return level.tide.startHigh === false ? phase === 1 : phase === 0;
  }

  function toggleBlocked(c, turn) {
    if (c === 'a') return turn % 2 === 0;
    if (c === 'b') return turn % 2 === 1;
    return false;
  }

  function itemIndex(list, x, y) {
    for (var i = 0; i < list.length; i++) if (list[i][0] === x && list[i][1] === y) return i;
    return -1;
  }

  // Can a ship (player or Bess) be on / enter tile x,y at this turn?
  function terrainFree(info, level, x, y, turn) {
    if (x < 0 || y < 0 || x >= info.w || y >= info.h) return false;
    var c = info.grid[y][x];
    if (c === '#' || c === 'T' || c === 'L') return false;
    if (c === '~' && !tideHigh(level, turn)) return false;
    if (toggleBlocked(c, turn)) return false;
    return true;
  }

  function initState(info, level, bonusSupplies) {
    return {
      x: info.start[0], y: info.start[1],
      supplies: level.supplies + (bonusSupplies || 0),
      turn: 0, coins: 0, crates: 0, chicks: 0,
      bx: info.bess ? info.bess[0] : -1, by: info.bess ? info.bess[1] : -1,
      status: 'play', reason: '', helpUsed: false,
      used: { cook: false, row: false, spy: false }, hints: 0,
      rowArmed: false, dir: 'E'
    };
  }

  function clone(s) {
    var n = {};
    for (var k in s) n[k] = s[k];
    n.used = { cook: s.used.cook, row: s.used.row, spy: s.used.spy };
    return n;
  }

  function hash(a, b, c, d) {
    var h = 2166136261;
    var arr = [a, b, c, d];
    for (var i = 0; i < arr.length; i++) {
      h ^= (arr[i] + 7) * 2654435761;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
    }
    return (h >>> 0);
  }

  function allChicks(info, s) { return s.chicks === (1 << info.chicks.length) - 1; }
  function allCoins(info, s) { return s.coins === (1 << info.coins.length) - 1; }

  function collect(info, s, x, y, ev) {
    var i = itemIndex(info.coins, x, y);
    if (i >= 0 && !(s.coins & (1 << i))) { s.coins |= (1 << i); ev.push({ t: 'coin', x: x, y: y }); }
    i = itemIndex(info.crates, x, y);
    if (i >= 0 && !(s.crates & (1 << i))) { s.crates |= (1 << i); s.supplies += 3; ev.push({ t: 'crate', x: x, y: y }); }
    i = itemIndex(info.chicks, x, y);
    if (i >= 0 && !(s.chicks & (1 << i))) { s.chicks |= (1 << i); ev.push({ t: 'chick', x: x, y: y }); }
  }

  function bessStep(info, level, s, turn) {
    // BFS from player, then Bess walks to the neighbour closest to the player
    var w = info.w, h = info.h, dist = new Array(w * h);
    var q = [[s.x, s.y]]; dist[s.y * w + s.x] = 0;
    while (q.length) {
      var p = q.shift();
      for (var k in DIRS) {
        var nx = p[0] + DIRS[k].dx, ny = p[1] + DIRS[k].dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (dist[ny * w + nx] !== undefined) continue;
        if (!terrainFree(info, level, nx, ny, turn)) continue;
        dist[ny * w + nx] = dist[p[1] * w + p[0]] + 1;
        q.push([nx, ny]);
      }
    }
    var best = null, bd = dist[s.by * w + s.bx];
    if (bd === undefined) bd = 999;
    var order = ['N', 'E', 'S', 'W'];
    for (var j = 0; j < 4; j++) {
      var d = DIRS[order[j]];
      var tx = s.bx + d.dx, ty = s.by + d.dy;
      if (tx < 0 || ty < 0 || tx >= w || ty >= h) continue;
      var dd = dist[ty * w + tx];
      if (dd !== undefined && dd < bd) { bd = dd; best = [tx, ty]; }
    }
    return best;
  }

  function near(ax, ay, bx, by) { return Math.abs(ax - bx) + Math.abs(ay - by) <= 1; }

  // action: 'N' | 'E' | 'S' | 'W' | 'WAIT'
  // opts.worstStorm: treat every storm as a hit (used by the solver)
  function step(info, level, s0, action, opts) {
    opts = opts || {};
    var ev = [];
    if (s0.status !== 'play') return { ok: false, state: s0, ev: [{ t: 'over' }] };
    if (s0.supplies <= 0) return { ok: false, state: s0, ev: [{ t: 'empty' }] };
    var s = clone(s0);
    var t = s.turn;

    if (action === 'WAIT') {
      ev.push({ t: 'wait' });
    } else {
      var d = DIRS[action];
      var wind = windAt(level, t);
      var rowing = s.rowArmed;
      if (wind && !rowing && action === DIRS[wind].opp) {
        return { ok: false, state: s0, ev: [{ t: 'against', dir: action }] };
      }
      var steps = (wind && !rowing && action === wind) ? 2 : 1;
      var path = [[s.x, s.y]];
      var stoppedByCurrent = false;
      for (var i = 0; i < steps; i++) {
        var nx = s.x + d.dx, ny = s.y + d.dy;
        if (!terrainFree(info, level, nx, ny, t) || (s.bx === nx && s.by === ny)) break;
        s.x = nx; s.y = ny; path.push([nx, ny]);
        collect(info, s, nx, ny, ev);
        if (CURRENTS[info.grid[ny][nx]]) { stoppedByCurrent = true; break; }
      }
      if (path.length === 1) return { ok: false, state: s0, ev: [{ t: 'bump', dir: action }] };
      s.dir = action;
      if (rowing) { s.rowArmed = false; }
      ev.unshift({ t: 'move', path: path, fast: steps === 2 && path.length === 3 });
      // currents
      var guard = 0, cpath = [];
      while (CURRENTS[info.grid[s.y][s.x]] && guard < 8) {
        var cd = DIRS[CURRENTS[info.grid[s.y][s.x]]];
        var cx = s.x + cd.dx, cy = s.y + cd.dy;
        if (!terrainFree(info, level, cx, cy, t) || (s.bx === cx && s.by === cy)) break;
        s.x = cx; s.y = cy; cpath.push([cx, cy]);
        collect(info, s, cx, cy, ev);
        guard++;
      }
      if (cpath.length) ev.push({ t: 'current', path: cpath });
    }

    s.supplies -= 1;

    // storm
    if (info.grid[s.y][s.x] === 'S') {
      var face = (hash(level.num || 1, t, s.x, s.y) % 6) + 1; // a die: 1 or 2 = lightning
      var hit = opts.worstStorm ? true : face <= 2;
      if (opts.worstStorm) face = 1;
      if (hit) s.supplies = Math.max(0, s.supplies - 2);
      ev.push({ t: 'storm', hit: hit, face: face, x: s.x, y: s.y });
    }

    s.turn = t + 1;

    // win check
    if (info.grid[s.y][s.x] === 'X' && allChicks(info, s)) {
      s.status = 'win'; ev.push({ t: 'win' });
      return { ok: true, state: s, ev: ev };
    }
    if (info.grid[s.y][s.x] === 'X' && !allChicks(info, s)) ev.push({ t: 'needchicks' });

    // Bess
    if (s.bx >= 0) {
      if (near(s.x, s.y, s.bx, s.by)) {
        s.status = 'lose'; s.reason = 'caught'; ev.push({ t: 'caught' });
        return { ok: true, state: s, ev: ev };
      }
      var bs = bessStep(info, level, s, s.turn);
      if (bs) { ev.push({ t: 'bess', from: [s.bx, s.by], to: bs }); s.bx = bs[0]; s.by = bs[1]; }
      if (near(s.x, s.y, s.bx, s.by)) {
        s.status = 'lose'; s.reason = 'caught'; ev.push({ t: 'caught' });
        return { ok: true, state: s, ev: ev };
      }
    }

    if (s.supplies <= 0) {
      s.status = 'lose'; s.reason = 'supplies'; ev.push({ t: 'out' });
    }
    return { ok: true, state: s, ev: ev };
  }

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function cycleLen(level) {
    var c = 2;
    if (level.wind && level.wind.length) c = lcm(c, level.wind.length);
    if (level.tide) c = lcm(c, level.tide.period * 2);
    return c;
  }

  // BFS solver. goal: reach X with all chicks (and all coins if opts.allCoins).
  // Returns { actions, left } with the fewest turns, or null.
  function solve(info, level, start, opts) {
    opts = opts || {};
    var cyc = cycleLen(level);
    var maxTurns = opts.maxTurns || 80;
    var best = {};
    function key(s) {
      return s.x + ',' + s.y + ',' + (s.turn % cyc) + ',' + s.crates + ',' + s.chicks + ',' +
        (opts.allCoins ? s.coins : 0) + ',' + s.bx + ',' + s.by;
    }
    var s0 = clone(start); s0.rowArmed = false;
    var frontier = [{ s: s0, a: [] }];
    best[key(s0)] = s0.supplies;
    var acts = ['N', 'E', 'S', 'W', 'WAIT'];
    for (var depth = 0; depth < maxTurns && frontier.length; depth++) {
      var next = [];
      for (var f = 0; f < frontier.length; f++) {
        var node = frontier[f];
        for (var i = 0; i < acts.length; i++) {
          var r = step(info, level, node.s, acts[i], { worstStorm: true });
          if (!r.ok) continue;
          var ns = r.state;
          var path = node.a.concat([acts[i]]);
          if (ns.status === 'win') {
            if (!opts.allCoins || allCoins(info, ns)) return { actions: path, left: ns.supplies, turns: path.length };
            continue;
          }
          if (ns.status !== 'play') continue;
          var k = key(ns);
          if (best[k] !== undefined && best[k] >= ns.supplies) continue;
          best[k] = ns.supplies;
          next.push({ s: ns, a: path });
        }
      }
      frontier = next;
    }
    return null;
  }

  // Max supplies left at the finish (all coins optional) - used to report difficulty
  function bestLeft(info, level, opts) {
    opts = opts || {};
    var s0 = initState(info, level, 0);
    var cyc = cycleLen(level), best = {}, top = -1;
    var frontier = [s0];
    for (var depth = 0; depth < 80 && frontier.length; depth++) {
      var next = [];
      for (var f = 0; f < frontier.length; f++) {
        var acts = ['N', 'E', 'S', 'W', 'WAIT'];
        for (var i = 0; i < 5; i++) {
          var r = step(info, level, frontier[f], acts[i], { worstStorm: true });
          if (!r.ok) continue;
          var ns = r.state;
          if (ns.status === 'win') { if (!opts.allCoins || allCoins(info, ns)) top = Math.max(top, ns.supplies); continue; }
          if (ns.status !== 'play') continue;
          var k = ns.x + ',' + ns.y + ',' + (ns.turn % cyc) + ',' + ns.crates + ',' + ns.chicks + ',' + (opts.allCoins ? ns.coins : 0) + ',' + ns.bx + ',' + ns.by;
          if (best[k] !== undefined && best[k] >= ns.supplies) continue;
          best[k] = ns.supplies; next.push(ns);
        }
      }
      frontier = next;
    }
    return top;
  }

  var api = {
    DIRS: DIRS, CURRENTS: CURRENTS, parse: parse, windAt: windAt, tideHigh: tideHigh,
    toggleBlocked: toggleBlocked, terrainFree: terrainFree, initState: initState,
    step: step, solve: solve, bestLeft: bestLeft, clone: clone, itemIndex: itemIndex,
    allCoins: allCoins, allChicks: allChicks
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(this);
