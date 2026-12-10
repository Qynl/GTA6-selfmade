/**
 * RIVALS-style online 1v1 relay.
 *
 * The browser owns movement and local hit detection; this server owns health,
 * round scores and the first-to-5 match so the two clients cannot disagree.
 * Run with `npm run server`; Vite proxies /ws to this process in development.
 */
import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = Number(process.env.PORT || 8787);
const TARGET = Number(process.env.TARGET) || 5;
const FREEZE_MS = Number(process.env.FREEZE_MS) || 2600;
const ROUND_MS = Number(process.env.ROUND_MS) || 90_000;
const ROUND_END_MS = Number(process.env.ROUND_END_MS) || 3200;
const MATCH_END_MS = Number(process.env.MATCH_END_MS) || 2400;
const MAX_DAMAGE = 150;
const MAX_PLAYERS = 2;

const SPAWNS = [
  { x: -10.6, y: 2.05, z: -10.4, yaw: Math.PI + 0.315 },
  { x: 10.6, y: 2.05, z: 10.4, yaw: 0.315 },
];

const rooms = new Map();

const clamp = (n, a, b) => (Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : a);
const cleanName = (value) =>
  String(value ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .trim()
    .slice(0, 16) || 'PLAYER';
const cleanCode = (value) =>
  String(value ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);

function code() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 40; attempt++) {
    let out = '';
    for (let i = 0; i < 4; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
    if (!rooms.has(out)) return out;
  }
  return Math.random().toString(36).slice(2, 6).toUpperCase();
}

function send(client, message) {
  if (client.ws.readyState === WebSocket.OPEN) {
    client.ws.send(JSON.stringify(message));
  }
}

function broadcast(room, message, exclude = null) {
  for (const player of room.players) {
    if (player !== exclude) send(player, message);
  }
}

function clearRoomTimers(room) {
  clearTimeout(room.roundTimer);
  clearTimeout(room.startTimer);
  clearTimeout(room.matchTimer);
  clearTimeout(room.freezeTimer);
  clearTimeout(room.liveTimer);
  room.roundTimer = null;
  room.startTimer = null;
  room.matchTimer = null;
  room.freezeTimer = null;
  room.liveTimer = null;
}

function roomSummary(room) {
  return {
    code: room.code,
    slots: room.players.map((p) => ({ slot: p.slot, name: p.name })),
    waiting: room.players.length < MAX_PLAYERS,
  };
}

function sendRoom(room) {
  for (const player of room.players) {
    send(player, {
      t: 'room',
      ...roomSummary(room),
      slot: player.slot,
      target: TARGET,
    });
  }
}

function startRound(room, round) {
  clearTimeout(room.freezeTimer);
  clearTimeout(room.liveTimer);
  if (room.players.length < MAX_PLAYERS) return;
  room.phase = 'freeze';
  room.round = round;
  room.hp = [100, 100];
  broadcast(room, {
    t: 'roundStart',
    round,
    scores: room.scores,
    target: TARGET,
    freezeMs: FREEZE_MS,
    roundMs: ROUND_MS,
    spawns: SPAWNS,
  });
  room.freezeTimer = setTimeout(() => {
    if (room.phase !== 'freeze' || room.players.length < MAX_PLAYERS) return;
    room.phase = 'live';
    broadcast(room, { t: 'live', round: room.round, roundMs: ROUND_MS });
    room.liveTimer = setTimeout(() => endRoundByTime(room), ROUND_MS);
  }, FREEZE_MS);
}

function startMatch(room) {
  clearRoomTimers(room);
  room.started = true;
  room.phase = 'starting';
  room.scores = [0, 0];
  room.round = 1;
  room.hp = [100, 100];
  broadcast(room, {
    t: 'start',
    target: TARGET,
    names: room.players.map((p) => p.name),
    slots: room.players.map((p) => p.slot),
  });
  room.startTimer = setTimeout(() => startRound(room, 1), 260);
}

function endRound(room, winner, reason = 'elimination') {
  clearTimeout(room.freezeTimer);
  clearTimeout(room.liveTimer);
  const target = 1 - winner;
  room.hp[target] = 0;
  room.scores[winner] += 1;
  room.phase = 'end';
  broadcast(room, {
    t: 'roundEnd',
    round: room.round,
    winner,
    scores: room.scores,
    target: TARGET,
    reason,
  });

  if (room.scores[winner] >= TARGET) {
    room.phase = 'over';
    room.matchWinner = winner;
    room.matchScores = [...room.scores];
    room.matchTimer = setTimeout(() => {
      if (room.phase !== 'over') return;
      broadcast(room, {
        t: 'matchEnd',
        winner,
        scores: room.matchScores,
        target: TARGET,
      });
    }, MATCH_END_MS);
  } else {
    room.roundTimer = setTimeout(() => {
      if (room.phase !== 'end') return;
      startRound(room, room.round + 1);
    }, ROUND_END_MS);
  }
}

function endRoundByTime(room) {
  if (room.phase !== 'live' || room.players.length < MAX_PLAYERS) return;
  const a = room.hp[0];
  const b = room.hp[1];
  const winner = a === b ? (Math.random() < 0.5 ? 0 : 1) : a > b ? 0 : 1;
  endRound(room, winner, 'time');
}

function leaveRoom(client) {
  const room = client.room;
  if (!room) return;
  const remaining = room.players.filter((p) => p !== client);
  // A decided match must survive the loser closing the tab during the result
  // delay. An opponent who quits a live/freeze/end round also loses the set,
  // so rage-quitting cannot dodge a defeat without a result.
  const settled = room.phase === 'over' && room.matchWinner != null;
  const abandoned =
    !settled &&
    room.started &&
    room.players.length >= MAX_PLAYERS &&
    remaining.length === 1 &&
    (room.phase === 'freeze' || room.phase === 'live' || room.phase === 'end');
  let winner = settled ? room.matchWinner : null;
  let scores = settled ? (room.matchScores ?? room.scores) : null;
  if (abandoned) {
    winner = remaining[0].slot;
    scores = [...room.scores];
    scores[winner] = TARGET;
  }
  clearRoomTimers(room);
  client.room = null;
  room.players = remaining;
  for (const other of room.players) {
    if (settled || abandoned) {
      send(other, {
        t: 'matchEnd',
        winner,
        scores,
        target: TARGET,
        forfeit: abandoned,
        abandoned: true,
      });
    } else {
      send(other, { t: 'peerLeft', name: client.name });
    }
    other.room = null;
  }
  room.players = [];
  rooms.delete(room.code);
}

function joinRoom(client, room, slot) {
  client.room = room;
  client.slot = slot;
  client.lastStateAt = 0;
  client.lastHitAt = 0;
  client.lastShotAt = 0;
  room.players.push(client);
  sendRoom(room);
  if (room.players.length === MAX_PLAYERS) {
    room.startTimer = setTimeout(() => startMatch(room), 420);
  }
}

function relayState(client, message) {
  const room = client.room;
  if (!room || room.players.length < MAX_PLAYERS) return;
  if (room.phase !== 'freeze' && room.phase !== 'live') return;
  const now = performance.now();
  if (now - client.lastStateAt < 24) return;
  client.lastStateAt = now;

  const state = {
    t: 'state',
    slot: client.slot,
    x: clamp(Number(message.x), -40, 40),
    y: clamp(Number(message.y), -6, 30),
    z: clamp(Number(message.z), -40, 40),
    yaw: clamp(Number(message.yaw), -20, 20),
    pitch: clamp(Number(message.pitch), -2, 2),
    moving: !!message.moving,
    sliding: !!message.sliding,
    sprinting: !!message.sprinting,
    alive: message.alive !== false,
    weapon: typeof message.weapon === 'string' ? message.weapon.slice(0, 16) : '',
    reloading: !!message.reloading,
    skin: typeof message.skin === 'string' ? message.skin.slice(0, 24) : '',
  };
  broadcast(room, state, client);
}

function relayShot(client, message) {
  const room = client.room;
  if (!room || room.phase !== 'live' || room.players.length < MAX_PLAYERS) return;
  const now = performance.now();
  if (now - client.lastShotAt < 40) return;
  client.lastShotAt = now;
  const nums = ['ox', 'oy', 'oz', 'dx', 'dy', 'dz'];
  const shot = {
    t: 'shot',
    slot: client.slot,
    weapon: typeof message.weapon === 'string' ? message.weapon.slice(0, 16) : '',
  };
  for (const key of nums) {
    const n = Number(message[key]);
    if (!Number.isFinite(n)) return;
    shot[key] = clamp(n, -200, 200);
  }
  broadcast(room, shot, client);
}

function applyHit(client, message) {
  const room = client.room;
  if (!room || room.phase !== 'live' || room.players.length < MAX_PLAYERS) return;
  if (client.slot !== 0 && client.slot !== 1) return;
  const now = performance.now();
  if (now - client.lastHitAt < 70) return;
  client.lastHitAt = now;

  const target = 1 - client.slot;
  const damage = clamp(Math.round(Number(message.damage)), 1, MAX_DAMAGE);
  if (!Number.isFinite(damage) || damage <= 0) return;
  const head = !!message.head;
  // Forward the status the freeze ray and the riot shield add, so relay
  // duels behave like direct P2P instead of only carrying damage.
  const slow = clamp(Number(message.slow) || 0, 0, 5);
  const slowFactor = clamp(Number(message.slowFactor) || 1, 0.2, 1);
  const blocked = !!message.blocked;
  room.hp[target] = Math.max(0, room.hp[target] - damage);

  const shooter = room.players.find((p) => p.slot === client.slot);
  const victim = room.players.find((p) => p.slot === target);
  if (shooter) {
    send(shooter, { t: 'confirmed', damage, head, hp: room.hp[target], blocked });
  }
  if (victim) {
    send(victim, {
      t: 'damaged',
      hp: room.hp[target],
      damage,
      head,
      slow,
      slowFactor,
      blocked,
      from: client.slot,
      name: shooter?.name ?? 'OPPONENT',
    });
  }
  if (room.hp[target] <= 0) endRound(room, client.slot);
}

function relayEmote(client, message) {
  const room = client.room;
  if (!room || room.players.length < MAX_PLAYERS) return;
  if (room.phase !== 'freeze' && room.phase !== 'live') return;
  broadcast(
    room,
    {
      t: 'emote',
      slot: client.slot,
      name: client.name,
      text: String(message.text ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 32),
    },
    client,
  );
}

const http = createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size, target: TARGET, roundMs: ROUND_MS }));
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain' });
  res.end('RIVALS relay: connect over WebSocket at /ws');
});

const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 8192 });

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });
  const client = {
    ws,
    room: null,
    slot: -1,
    name: 'PLAYER',
    lastStateAt: 0,
    lastHitAt: 0,
    lastShotAt: 0,
  };

  ws.on('message', (raw, isBinary) => {
    if (isBinary) return;
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    switch (msg.t) {
      case 'create': {
        leaveRoom(client);
        client.name = cleanName(msg.name);
        const room = {
          code: code(),
          players: [],
          scores: [0, 0],
          round: 1,
          hp: [100, 100],
          phase: 'waiting',
          started: false,
          roundTimer: null,
          startTimer: null,
          matchTimer: null,
          freezeTimer: null,
          liveTimer: null,
          matchWinner: null,
          matchScores: null,
        };
        rooms.set(room.code, room);
        joinRoom(client, room, 0);
        send(client, { t: 'welcome', code: room.code, slot: 0, name: client.name });
        break;
      }
      case 'join': {
        leaveRoom(client);
        const wanted = cleanCode(msg.code);
        const room = rooms.get(wanted);
        if (!room) {
          send(client, { t: 'error', message: 'ROOM NOT FOUND' });
          return;
        }
        if (room.players.length >= MAX_PLAYERS) {
          send(client, { t: 'error', message: 'ROOM IS FULL' });
          return;
        }
        if (room.started && room.phase !== 'waiting') {
          send(client, { t: 'error', message: 'MATCH ALREADY STARTED' });
          return;
        }
        client.name = cleanName(msg.name);
        joinRoom(client, room, 1);
        send(client, { t: 'welcome', code: room.code, slot: 1, name: client.name });
        break;
      }
      case 'state':
        relayState(client, msg);
        break;
      case 'shot':
        relayShot(client, msg);
        break;
      case 'hit':
        applyHit(client, msg);
        break;
      case 'emote':
        relayEmote(client, msg);
        break;
      case 'action': {
        const room = client.room;
        if (!room || room.phase !== 'live' || room.players.length < MAX_PLAYERS) return;
        if (msg.kind !== 'melee' && msg.kind !== 'grenade') return;
        const now = performance.now();
        if (now - (client.lastActionAt || 0) < 90) return;
        client.lastActionAt = now;
        broadcast(room, { t: 'action', slot: client.slot, kind: msg.kind }, client);
        break;
      }
      case 'boom': {
        const room = client.room;
        if (!room || room.phase !== 'live' || room.players.length < MAX_PLAYERS) return;
        const now = performance.now();
        if (now - (client.lastBoomAt || 0) < 90) return;
        client.lastBoomAt = now;
        const x = Number(msg.x);
        const y = Number(msg.y);
        const z = Number(msg.z);
        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;
        broadcast(
          room,
          { t: 'boom', slot: client.slot, x: clamp(x, -100, 100), y: clamp(y, -20, 40), z: clamp(z, -100, 100) },
          client,
        );
        break;
      }
      case 'forfeit': {
        const room = client.room;
        if (!room || !room.started || room.players.length < MAX_PLAYERS) return;
        if (room.phase !== 'freeze' && room.phase !== 'live') return;
        if (client.slot !== 0 && client.slot !== 1) return;
        clearRoomTimers(room);
        const winner = 1 - client.slot;
        room.phase = 'over';
        room.matchWinner = winner;
        room.scores[winner] = TARGET;
        room.matchScores = [...room.scores];
        broadcast(room, {
          t: 'matchEnd',
          winner,
          scores: room.matchScores,
          target: TARGET,
          forfeit: true,
        });
        break;
      }
      case 'ping':
        send(client, { t: 'pong', at: Number(msg.at) || 0, now: Date.now() });
        break;
      case 'leave':
        leaveRoom(client);
        break;
      default:
        break;
    }
  });

  ws.on('close', () => {
    if (client.room) leaveRoom(client);
  });

  ws.on('error', () => {
    // Close handles cleanup.
  });

  send(client, { t: 'hello', server: 'rivals-relay-1', target: TARGET });
});

http.listen(PORT, '0.0.0.0', () => {
  console.log(`[relay] RIVALS 1v1 relay listening on 0.0.0.0:${PORT} (ws path /ws)`);
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.readyState !== WebSocket.OPEN) continue;
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 30000);
heartbeat.unref();

function shutdown() {
  for (const room of rooms.values()) clearRoomTimers(room);
  wss.close();
  http.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
