import type { WeaponId } from '../core/types';

export interface NetRemoteState {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  moving: boolean;
  /** Riot Shield guard state, so the peer can see the block. */
  blocking?: boolean;
  sliding: boolean;
  sprinting: boolean;
  alive: boolean;
  weapon: string;
  reloading: boolean;
  /** Equipped cosmetic, forwarded so the opponent sees the same finish. */
  skin?: string;
}

export interface NetSpawn {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export interface NetRoomInfo {
  code: string;
  slot: number;
  names: string[];
  slots: number[];
  waiting: boolean;
  target: number;
}

export interface NetShot {
  slot: number;
  weapon: string;
  ox: number;
  oy: number;
  oz: number;
  dx: number;
  dy: number;
  dz: number;
}

export interface NetCallbacks {
  onStatus: (text: string, error?: boolean) => void;
  onRoom: (room: NetRoomInfo) => void;
  onStart: (names: string[], target: number) => void;
  onRoundStart: (
    round: number,
    scores: [number, number],
    freezeMs: number,
    spawns: NetSpawn[] | undefined,
    roundMs: number,
  ) => void;
  onLive: (round: number, roundMs: number) => void;
  onState: (state: NetRemoteState) => void;
  onShot: (shot: NetShot) => void;
  onAction: (kind: 'melee' | 'grenade') => void;
  onBoom: (pos: { x: number; y: number; z: number }) => void;
  onDamaged: (
    hp: number,
    damage: number,
    head: boolean,
    name: string,
    slow?: number,
    slowFactor?: number,
    blocked?: boolean,
  ) => void;
  onHitmark: (damage: number, head: boolean, hp: number) => void;
  onRoundEnd: (winner: number, scores: [number, number], reason: string) => void;
  onMatchEnd: (winner: number, scores: [number, number], forfeit: boolean) => void;
  onPeerLeft: (name: string) => void;
  onEmote: (name: string, text: string) => void;
  onClosed: (reason: string) => void;
  onError: (message: string) => void;
}

export interface ConnectOptions {
  create: boolean;
  code?: string;
  name: string;
}

const DEFAULT_ROUND_MS = 90_000;

const num = (value: unknown, fallback = 0): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value.slice(0, 64) : fallback;

/** Resolve the relay address entered in the lobby. */
export function normalizeRelayUrl(input: string): string {
  const fallbackHost = typeof location !== 'undefined' ? location.host : 'localhost:3000';
  const proto = typeof location !== 'undefined' && location.protocol === 'https:' ? 'wss:' : 'ws:';
  let raw = input.trim();
  if (!raw) raw = `${proto}//${fallbackHost}/ws`;
  if (raw.startsWith('http://')) raw = `ws://${raw.slice(7)}`;
  else if (raw.startsWith('https://')) raw = `wss://${raw.slice(8)}`;
  else if (!/^wss?:\/\//i.test(raw)) raw = `${proto}//${raw}`;
  try {
    const url = new URL(raw);
    if (url.pathname === '/' || url.pathname === '') url.pathname = '/ws';
    return url.toString();
  } catch {
    return `${proto}//${fallbackHost}/ws`;
  }
}

export class NetClient {
  readonly callbacks: NetCallbacks;
  private ws: WebSocket | null = null;
  private lastStateAt = 0;
  private lastPongAt = 0;
  private pingTimer = 0;
  private closed = false;
  private onVisible = () => {
    if (!document.hidden) this.lastPongAt = performance.now();
  };
  private closeReported = false;
  private _ping = 0;

  room: NetRoomInfo | null = null;

  constructor(callbacks: NetCallbacks) {
    this.callbacks = callbacks;
  }

  get ping(): number {
    return this._ping;
  }

  connect(url: string, opts: ConnectOptions): void {
    this.close();
    this.closed = false;
    this.closeReported = false;
    this.callbacks.onStatus('CONNECTING TO RELAY…');
    let ws: WebSocket;
    try {
      ws = new WebSocket(normalizeRelayUrl(url));
    } catch {
      this.callbacks.onStatus('INVALID RELAY ADDRESS', true);
      this.callbacks.onError('INVALID RELAY ADDRESS');
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      if (this.closed || this.ws !== ws) return;
      this.callbacks.onStatus(opts.create ? 'CREATING ROOM…' : 'JOINING ROOM…');
      this.send({
        t: opts.create ? 'create' : 'join',
        name: opts.name,
        code: opts.code,
      });
      this.lastPongAt = performance.now();
      document.addEventListener('visibilitychange', this.onVisible);
      this.pingTimer = window.setInterval(() => {
        const now = performance.now();
        // Background tabs pause timers; do not kill a socket the relay is
        // still holding open. On resume the visibility handler grants a grace
        // period before the next health check.
        if (document.visibilityState === 'visible' && now - this.lastPongAt > 9000) {
          this.callbacks.onStatus('RELAY TIMEOUT', true);
          ws.close();
          return;
        }
        this.send({ t: 'ping', at: now });
      }, 1800);
    };

    ws.onmessage = (event) => {
      if (this.closed || this.ws !== ws) return;
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(event.data)) as Record<string, unknown>;
      } catch {
        return;
      }
      this.handle(msg);
    };

    ws.onerror = () => {
      if (this.closed || this.ws !== ws) return;
      this.callbacks.onStatus('RELAY UNREACHABLE — RUN NPM RUN SERVER', true);
    };

    ws.onclose = () => {
      if (this.ws !== ws) return;
      window.clearInterval(this.pingTimer);
      this.pingTimer = 0;
      document.removeEventListener('visibilitychange', this.onVisible);
      this.ws = null;
      if (this.closed || this.closeReported) return;
      this.closeReported = true;
      this.callbacks.onClosed('DISCONNECTED FROM RELAY');
    };
  }

  close(): void {
    this.closed = true;
    window.clearInterval(this.pingTimer);
    this.pingTimer = 0;
    document.removeEventListener('visibilitychange', this.onVisible);
    const ws = this.ws;
    this.ws = null;
    if (ws && ws.readyState <= WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({ t: 'leave' }));
      } catch {
        // The socket is already gone.
      }
      ws.close();
    }
    this.room = null;
  }

  send(data: Record<string, unknown>): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    try {
      this.ws.send(JSON.stringify(data));
    } catch {
      // Ignore a socket that closed between the check and send.
    }
  }

  sendState(state: NetRemoteState): void {
    const now = performance.now();
    if (now - this.lastStateAt < 45) return;
    this.lastStateAt = now;
    this.send({ t: 'state', ...state });
  }

  sendShot(origin: { x: number; y: number; z: number }, dir: { x: number; y: number; z: number }, weapon: WeaponId): void {
    this.send({
      t: 'shot',
      ox: origin.x,
      oy: origin.y,
      oz: origin.z,
      dx: dir.x,
      dy: dir.y,
      dz: dir.z,
      weapon,
    });
  }

  sendHit(
    damage: number,
    head: boolean,
    extra?: { slow?: number; slowFactor?: number; x?: number; z?: number },
  ): void {
    const amount = Math.max(1, Math.min(150, Math.round(damage)));
    const msg: Record<string, unknown> = { t: 'hit', damage: amount, head: !!head };
    if (extra?.slow && extra.slow > 0) {
      msg.slow = Math.min(4, extra.slow);
      msg.slowFactor = Math.min(1, Math.max(0.2, extra.slowFactor ?? 0.45));
    }
    if (Number.isFinite(extra?.x)) msg.x = extra?.x;
    if (Number.isFinite(extra?.z)) msg.z = extra?.z;
    this.send(msg);
  }

  sendEmote(text: string): void {
    this.send({ t: 'emote', text: text.slice(0, 32) });
  }

  sendForfeit(): void {
    this.send({ t: 'forfeit' });
  }

  sendAction(kind: 'melee' | 'grenade'): void {
    this.send({ t: 'action', kind });
  }

  sendBoom(pos: { x: number; y: number; z: number }): void {
    this.send({ t: 'boom', x: pos.x, y: pos.y, z: pos.z });
  }

  private handle(msg: Record<string, unknown>): void {
    const t = str(msg.t);
    switch (t) {
      case 'hello':
        break;
      case 'welcome':
        this.callbacks.onStatus('CONNECTED · WAITING FOR OPPONENT');
        break;
      case 'room': {
        const names = Array.isArray(msg.slots)
          ? (msg.slots as { name?: unknown }[]).map((s) => str(s.name, 'PLAYER'))
          : [];
        const slots = Array.isArray(msg.slots)
          ? (msg.slots as { slot?: unknown }[]).map((s) => num(s.slot, 0))
          : [];
        this.room = {
          code: str(msg.code, '----'),
          slot: num(msg.slot),
          names,
          slots,
          waiting: !!msg.waiting,
          target: num(msg.target, 5),
        };
        this.callbacks.onRoom(this.room);
        break;
      }
      case 'start':
        this.callbacks.onStart(
          Array.isArray(msg.names) ? (msg.names as unknown[]).map((n) => str(n, 'PLAYER')) : [],
          num(msg.target, 5),
        );
        break;
      case 'roundStart': {
        const scores = Array.isArray(msg.scores) ? (msg.scores as unknown[]) : [];
        const spawns = Array.isArray(msg.spawns)
          ? (msg.spawns as Record<string, unknown>[]).map((s) => ({
              x: num(s.x),
              y: num(s.y),
              z: num(s.z),
              yaw: num(s.yaw),
            }))
          : undefined;
        this.callbacks.onRoundStart(
          num(msg.round, 1),
          [num(scores[0]), num(scores[1])],
          num(msg.freezeMs, 2500),
          spawns,
          num(msg.roundMs, DEFAULT_ROUND_MS),
        );
        break;
      }
      case 'live':
        this.callbacks.onLive(num(msg.round, 1), num(msg.roundMs, DEFAULT_ROUND_MS));
        break;
      case 'state':
        this.callbacks.onState({
          x: num(msg.x),
          y: num(msg.y),
          z: num(msg.z),
          yaw: num(msg.yaw),
          pitch: num(msg.pitch),
          moving: !!msg.moving,
          sliding: !!msg.sliding,
          sprinting: !!msg.sprinting,
          alive: msg.alive !== false,
          weapon: str(msg.weapon),
          reloading: !!msg.reloading,
          skin: str(msg.skin),
        });
        break;
      case 'action':
        if (msg.kind === 'melee' || msg.kind === 'grenade') this.callbacks.onAction(msg.kind);
        break;
      case 'boom':
        this.callbacks.onBoom({ x: num(msg.x), y: num(msg.y), z: num(msg.z) });
        break;
      case 'shot':
        this.callbacks.onShot({
          slot: num(msg.slot),
          weapon: str(msg.weapon),
          ox: num(msg.ox),
          oy: num(msg.oy),
          oz: num(msg.oz),
          dx: num(msg.dx),
          dy: num(msg.dy),
          dz: num(msg.dz),
        });
        break;
      case 'damaged':
        this.callbacks.onDamaged(
          num(msg.hp),
          num(msg.damage),
          !!msg.head,
          str(msg.name, 'OPPONENT'),
          num(msg.slow),
          num(msg.slowFactor, 0.45),
          msg.blocked === true,
        );
        break;
      case 'confirmed':
        this.callbacks.onHitmark(num(msg.damage), !!msg.head, num(msg.hp));
        break;
      case 'roundEnd': {
        const scores = Array.isArray(msg.scores) ? (msg.scores as unknown[]) : [];
        this.callbacks.onRoundEnd(
          num(msg.winner),
          [num(scores[0]), num(scores[1])],
          str(msg.reason, 'elimination'),
        );
        break;
      }
      case 'matchEnd': {
        const scores = Array.isArray(msg.scores) ? (msg.scores as unknown[]) : [];
        this.callbacks.onMatchEnd(num(msg.winner), [num(scores[0]), num(scores[1])], !!msg.forfeit);
        break;
      }
      case 'peerLeft':
        this.callbacks.onPeerLeft(str(msg.name, 'OPPONENT'));
        break;
      case 'emote':
        this.callbacks.onEmote(str(msg.name, 'OPPONENT'), str(msg.text));
        break;
      case 'pong': {
        const at = num(msg.at);
        this.lastPongAt = performance.now();
        if (at > 0) {
          const rtt = this.lastPongAt - at;
          if (rtt >= 0 && rtt < 5000) this._ping = Math.round(rtt);
        }
        break;
      }
      case 'error':
        this.callbacks.onError(str(msg.message, 'RELAY ERROR'));
        break;
      default:
        break;
    }
  }
}
