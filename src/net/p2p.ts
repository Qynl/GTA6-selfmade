/**
 * Serverless 1v1 transport for a static site.
 *
 * WebRTC needs signalling, but a static host has no server to carry it, so the
 * two players copy one short code each way. The host is the authority: it owns
 * HP, round scores, the clock and the first-to-5 match, exactly like the relay
 * in server/index.mjs. Gameplay packets ride an unordered, no-retransmit data
 * channel so one lost packet never holds up the next frame of state.
 */
import type {
  NetCallbacks,
  NetRemoteState,
  NetRoomInfo,
  NetShot,
  NetSpawn,
} from './client';

const TARGET = 5;
const FREEZE_MS = 2600;
const ROUND_MS = 90_000;
const ROUND_END_MS = 3200;
const MATCH_END_MS = 2400;
const MAX_DAMAGE = 150;
const SIGNAL_PREFIX = 'RVS1.';

const SPAWNS: NetSpawn[] = [
  { x: -10.6, y: 2.05, z: -10.4, yaw: Math.PI + 0.315 },
  { x: 10.6, y: 2.05, z: 10.4, yaw: 0.315 },
];

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  ],
};

type Role = 'host' | 'guest';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function cleanName(value: unknown): string {
  const cleaned = String(value ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .trim()
    .slice(0, 14);
  return cleaned || 'PLAYER';
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function finite(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function encodeSignal(description: RTCSessionDescriptionInit): string {
  const json = JSON.stringify({ type: description.type, sdp: description.sdp });
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  const b64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${SIGNAL_PREFIX}${b64}`;
}

function decodeSignal(code: string): RTCSessionDescriptionInit {
  const trimmed = code.trim();
  if (!trimmed.startsWith(SIGNAL_PREFIX)) {
    throw new Error('That is not a RIVALS invite code.');
  }
  const b64 = trimmed.slice(SIGNAL_PREFIX.length).replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  let json = '';
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    json = new TextDecoder().decode(bytes);
  } catch {
    throw new Error('That invite code is damaged — copy the whole code again.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('That invite code is damaged — copy the whole code again.');
  }
  if (!isRecord(parsed) || typeof parsed.sdp !== 'string') {
    throw new Error('That invite code is incomplete — copy the whole code again.');
  }
  if (parsed.type !== 'offer' && parsed.type !== 'answer') {
    throw new Error('That invite code has the wrong type.');
  }
  return { type: parsed.type, sdp: parsed.sdp };
}

function waitForIce(pc: RTCPeerConnection, timeoutMs = 4000): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      pc.removeEventListener('icegatheringstatechange', check);
      resolve();
    };
    const check = (): void => {
      if (pc.iceGatheringState === 'complete') finish();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    pc.addEventListener('icegatheringstatechange', check);
  });
}

function parseRoom(msg: Record<string, unknown>): NetRoomInfo {
  const rawSlots = Array.isArray(msg.slots) ? msg.slots : [];
  const names = rawSlots.map((entry) =>
    isRecord(entry) ? cleanName(entry.name) : 'PLAYER',
  );
  const slots = rawSlots.map((entry) => (isRecord(entry) ? finite(entry.slot) : 0));
  return {
    code: typeof msg.code === 'string' ? msg.code.slice(0, 8) : 'P2P',
    slot: finite(msg.slot),
    names,
    slots,
    waiting: msg.waiting === true,
    target: finite(msg.target, TARGET),
  };
}

export function isP2PCode(code: string): boolean {
  const trimmed = code.trim();
  return trimmed.startsWith(SIGNAL_PREFIX) && trimmed.length > 24;
}

export class P2PSession {
  readonly callbacks: NetCallbacks;
  room: NetRoomInfo | null = null;

  private pc: RTCPeerConnection | null = null;
  private reliable: RTCDataChannel | null = null;
  private fast: RTCDataChannel | null = null;
  private role: Role | null = null;
  private hostName = 'PLAYER';
  private guestName = 'PLAYER';
  private connected = false;
  private closed = false;
  private deliberateClose = false;
  private peerGone = false;
  private helloReceived = false;
  private connectTimer = 0;
  private pingTimer = 0;
  private disconnectTimer = 0;
  private freezeTimer = 0;
  private roundTimer = 0;
  private liveTimer = 0;
  private matchTimer = 0;
  private startTimer = 0;
  private settleTimer = 0;
  private settlement: { winner: number; scores: [number, number]; forfeit: boolean } | null = null;
  private lastStateAt = 0;
  private lastShotAt = 0;
  private lastHitAt = 0;
  private lastIncomingHitAt = 0;
  private _ping = 0;
  /** Last known peer pose, used for the frontal shield check. */
  private remote = { x: 0, z: 0, yaw: 0, blocking: false };
  /** Our own last sent pose, so the host can judge its own guard. */
  private self = { x: 0, z: 0, yaw: 0, blocking: false };

  private phase: 'idle' | 'freeze' | 'live' | 'end' | 'over' = 'idle';
  private round = 1;
  private scores: [number, number] = [0, 0];
  private hp: [number, number] = [100, 100];
  private matchWinner: number | null = null;

  constructor(callbacks: NetCallbacks) {
    this.callbacks = callbacks;
  }

  get ping(): number {
    return this._ping;
  }

  async host(name: string): Promise<string> {
    this.reset();
    this.role = 'host';
    this.hostName = cleanName(name);
    this.callbacks.onStatus('OPENING A DIRECT ROOM…');
    try {
      const pc = this.createPeer();
      this.attachChannel(pc.createDataChannel('rivals', { ordered: true }));
      this.attachChannel(
        pc.createDataChannel('fast', { ordered: false, maxRetransmits: 0 }),
      );
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await waitForIce(pc);
      if (!pc.localDescription) throw new Error('The browser did not produce an invite.');
      this.callbacks.onStatus('INVITE READY — SEND IT TO YOUR OPPONENT');
      return encodeSignal(pc.localDescription);
    } catch (error) {
      this.callbacks.onStatus(this.errorText(error), true);
      this.close();
      throw error instanceof Error ? error : new Error('Could not create the room.');
    }
  }

  async join(inviteCode: string, name: string): Promise<string> {
    this.reset();
    this.role = 'guest';
    this.guestName = cleanName(name);
    this.callbacks.onStatus('READING INVITE…');
    try {
      const invite = decodeSignal(inviteCode);
      if (invite.type !== 'offer') {
        throw new Error('That is a reply code, not an invite. Paste the HOST code.');
      }
      const pc = this.createPeer();
      pc.ondatachannel = (event: RTCDataChannelEvent): void => {
        this.attachChannel(event.channel);
      };
      await pc.setRemoteDescription(invite);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await waitForIce(pc);
      if (!pc.localDescription) throw new Error('The browser did not produce a reply.');
      this.callbacks.onStatus('REPLY READY — SEND IT BACK TO THE HOST');
      return encodeSignal(pc.localDescription);
    } catch (error) {
      this.callbacks.onStatus(this.errorText(error), true);
      this.close();
      throw error instanceof Error ? error : new Error('Could not join the room.');
    }
  }

  async acceptAnswer(answerCode: string): Promise<void> {
    if (this.role !== 'host' || !this.pc) {
      throw new Error('Host a room before pasting a reply.');
    }
    try {
      const answer = decodeSignal(answerCode);
      if (answer.type !== 'answer') {
        throw new Error('Paste the reply code your opponent sent back.');
      }
      await this.pc.setRemoteDescription(answer);
      this.callbacks.onStatus('CONNECTING DIRECTLY…');
    } catch (error) {
      this.callbacks.onStatus(this.errorText(error), true);
      throw error instanceof Error ? error : new Error('That reply code did not work.');
    }
  }

  close(): void {
    this.deliberateClose = true;
    this.cleanup();
  }

  send(data: Record<string, unknown>): void {
    this.sendOn('reliable', data);
  }

  sendState(state: NetRemoteState): void {
    this.self = { x: state.x, z: state.z, yaw: state.yaw, blocking: state.blocking === true };
    const now = performance.now();
    if (now - this.lastStateAt < 45) return;
    this.lastStateAt = now;
    this.sendOn('fast', { t: 'state', ...state });
  }

  sendShot(
    origin: { x: number; y: number; z: number },
    dir: { x: number; y: number; z: number },
    weapon: string,
  ): void {
    const now = performance.now();
    if (now - this.lastShotAt < 40) return;
    this.lastShotAt = now;
    this.sendOn('fast', {
      t: 'shot',
      weapon: weapon.slice(0, 16),
      ox: origin.x,
      oy: origin.y,
      oz: origin.z,
      dx: dir.x,
      dy: dir.y,
      dz: dir.z,
    });
  }

  sendHit(
    damage: number,
    head: boolean,
    extra?: { slow?: number; slowFactor?: number; x?: number; z?: number },
  ): void {
    const now = performance.now();
    if (now - this.lastHitAt < 70) return;
    this.lastHitAt = now;
    const slow = extra?.slow && extra.slow > 0 ? Math.min(4, extra.slow) : 0;
    const slowFactor = Math.min(1, Math.max(0.2, extra?.slowFactor ?? 0.45));
    const raw = clamp(Math.round(damage), 1, MAX_DAMAGE);
    if (this.role === 'guest') {
      this.sendOn('reliable', {
        t: 'hit',
        damage: raw,
        head: !!head,
        slow,
        slowFactor,
        x: extra?.x ?? this.self.x,
        z: extra?.z ?? this.self.z,
      });
      return;
    }
    if (this.role !== 'host' || this.phase !== 'live') return;
    // The guest's shield may eat this hit; the host owns the HP number.
    const blocked = this.blockedFront(this.remote, this.self);
    const amount = blocked ? raw * 0.25 : raw;
    this.hp[1] = Math.max(0, this.hp[1] - amount);
    this.sendOn('reliable', {
      t: 'damaged',
      hp: this.hp[1],
      damage: amount,
      head: !!head,
      name: this.hostName,
      slow,
      slowFactor,
      blocked,
    });
    this.callbacks.onHitmark(amount, !!head, this.hp[1]);
    if (this.hp[1] <= 0) this.finishRound(0);
  }

  /** True when `target` faces the attacker and has the Riot Shield up. */
  private blockedFront(
    target: { x: number; z: number; yaw: number; blocking: boolean },
    attacker: { x: number; z: number },
  ): boolean {
    if (!target.blocking) return false;
    const dx = attacker.x - target.x;
    const dz = attacker.z - target.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) return true;
    const fx = -Math.sin(target.yaw);
    const fz = -Math.cos(target.yaw);
    return (fx * dx + fz * dz) / len > 0.26;
  }

  sendEmote(text: string): void {
    this.sendOn('reliable', {
      t: 'emote',
      name: this.role === 'host' ? this.hostName : this.guestName,
      text: text.replace(/[\u0000-\u001f<>]/g, '').slice(0, 32),
    });
  }

  sendForfeit(): void {
    if (this.role === 'host') {
      this.forfeitMatch(0);
      return;
    }
    this.sendOn('reliable', { t: 'forfeit' });
  }

  sendAction(kind: 'melee' | 'grenade'): void {
    this.sendOn('fast', { t: 'action', kind });
  }

  sendBoom(pos: { x: number; y: number; z: number }): void {
    this.sendOn('fast', {
      t: 'boom',
      x: pos.x,
      y: pos.y,
      z: pos.z,
    });
  }

  /* -------------------------------------------------------------------- */
  /* Peer + channels                                                       */
  /* -------------------------------------------------------------------- */

  private reset(): void {
    this.cleanup();
    this.settlement = null;
    this.closed = false;
    this.deliberateClose = false;
    this.peerGone = false;
    this.connected = false;
    this.helloReceived = false;
    this.room = null;
    this.phase = 'idle';
    this.round = 1;
    this.scores = [0, 0];
    this.hp = [100, 100];
    this.matchWinner = null;
    this._ping = 0;
    this.role = null;
  }

  private createPeer(): RTCPeerConnection {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    this.pc = pc;
    pc.onconnectionstatechange = (): void => {
      if (!this.pc || this.pc !== pc || this.deliberateClose) return;
      if (pc.connectionState === 'failed') {
        this.reportClosed('THE DIRECT CONNECTION FAILED');
      } else if (pc.connectionState === 'disconnected') {
        window.clearTimeout(this.disconnectTimer);
        this.disconnectTimer = window.setTimeout(() => {
          if (pc.connectionState === 'disconnected') this.reportClosed('THE DIRECT CONNECTION DROPPED');
        }, 5000);
      }
    };
    return pc;
  }

  private attachChannel(channel: RTCDataChannel): void {
    if (channel.label === 'fast') this.fast = channel;
    else this.reliable = channel;
    channel.onmessage = (event: MessageEvent): void => {
      if (typeof event.data === 'string') this.receive(event.data);
    };
    channel.onopen = (): void => this.maybeConnect();
    channel.onclose = (): void => {
      if (channel === this.reliable) this.reportPeerGone();
    };
    channel.onerror = (): void => {
      // onclose follows; nothing else to surface here.
    };
    if (channel.label === 'rivals' && channel.readyState === 'open') this.maybeConnect();
  }

  private maybeConnect(): void {
    if (this.closed || this.deliberateClose || !this.role) return;
    if (!this.reliable || this.reliable.readyState !== 'open') return;
    if (this.fast && this.fast.readyState === 'open') {
      this.finishConnect();
      return;
    }
    // A browser can be slow to open the second channel; do not strand the
    // match waiting for it, the reliable channel is a safe fallback.
    if (!this.connectTimer) {
      this.connectTimer = window.setTimeout(() => this.finishConnect(), 700);
    }
  }

  private finishConnect(): void {
    if (this.connected || this.closed || this.deliberateClose || !this.role) return;
    window.clearTimeout(this.connectTimer);
    this.connectTimer = 0;
    if (!this.reliable || this.reliable.readyState !== 'open') return;
    this.connected = true;
    this.callbacks.onStatus('CONNECTED · STARTING MATCH');
    this.pingTimer = window.setInterval(() => {
      this.sendOn('reliable', { t: 'ping', at: performance.now() });
    }, 1500);
    if (this.role === 'guest') {
      this.sendOn('reliable', { t: 'hello', name: this.guestName });
      this.callbacks.onStatus('CONNECTED · WAITING FOR THE HOST');
    } else {
      this.maybeStartAuthority();
    }
  }

  private maybeStartAuthority(): void {
    if (this.role !== 'host' || !this.connected || this.phase !== 'idle') return;
    if (!this.reliable || this.reliable.readyState !== 'open') return;
    if (!this.helloReceived) return;
    this.startAuthority();
  }

  /* -------------------------------------------------------------------- */
  /* Host authority                                                        */
  /* -------------------------------------------------------------------- */

  private startAuthority(): void {
    this.phase = 'freeze';
    this.scores = [0, 0];
    this.hp = [100, 100];
    this.round = 1;
    this.matchWinner = null;
    this.room = {
      code: 'P2P',
      slot: 0,
      names: [this.hostName, this.guestName],
      slots: [0, 1],
      waiting: false,
      target: TARGET,
    };
    this.callbacks.onRoom(this.room);
    this.sendOn('reliable', {
      t: 'room',
      code: 'P2P',
      slots: [
        { slot: 0, name: this.hostName },
        { slot: 1, name: this.guestName },
      ],
      waiting: false,
      slot: 1,
      target: TARGET,
    });
    this.callbacks.onStart([this.hostName, this.guestName], TARGET);
    this.sendOn('reliable', {
      t: 'start',
      target: TARGET,
      names: [this.hostName, this.guestName],
      slots: [0, 1],
    });
    this.startTimer = window.setTimeout(() => this.beginRound(1), 300);
  }

  private beginRound(round: number): void {
    if (this.role !== 'host' || this.closed || this.deliberateClose) return;
    this.clearRoundTimers();
    this.phase = 'freeze';
    this.round = round;
    this.hp = [100, 100];
    this.callbacks.onRoundStart(round, this.scores, FREEZE_MS, SPAWNS, ROUND_MS);
    this.sendOn('reliable', {
      t: 'roundStart',
      round,
      scores: this.scores,
      target: TARGET,
      freezeMs: FREEZE_MS,
      roundMs: ROUND_MS,
      spawns: SPAWNS,
    });
    this.freezeTimer = window.setTimeout(() => {
      if (this.phase !== 'freeze') return;
      this.phase = 'live';
      this.callbacks.onLive(round, ROUND_MS);
      this.sendOn('reliable', { t: 'live', round, roundMs: ROUND_MS });
      this.liveTimer = window.setTimeout(() => this.endRoundByTime(), ROUND_MS);
    }, FREEZE_MS);
  }

  private finishRound(winner: number, reason: 'elimination' | 'time' = 'elimination'): void {
    if (this.role !== 'host' || (this.phase !== 'live' && this.phase !== 'freeze')) return;
    this.clearRoundTimers();
    this.phase = 'end';
    this.hp[1 - winner] = 0;
    this.scores[winner] += 1;
    this.callbacks.onRoundEnd(winner, [...this.scores] as [number, number], reason);
    this.sendOn('reliable', {
      t: 'roundEnd',
      round: this.round,
      winner,
      scores: this.scores,
      target: TARGET,
      reason,
    });
    if (this.scores[winner] >= TARGET) {
      this.matchWinner = winner;
      this.phase = 'over';
      this.matchTimer = window.setTimeout(() => {
        if (this.phase !== 'over') return;
        this.broadcastMatchEnd(winner, false);
      }, MATCH_END_MS);
      return;
    }
    this.roundTimer = window.setTimeout(() => {
      if (this.phase !== 'end') return;
      this.beginRound(this.round + 1);
    }, ROUND_END_MS);
  }

  private endRoundByTime(): void {
    if (this.role !== 'host' || this.phase !== 'live') return;
    const [a, b] = this.hp;
    const winner = a === b ? (Math.random() < 0.5 ? 0 : 1) : a > b ? 0 : 1;
    this.finishRound(winner, 'time');
  }

  private forfeitMatch(forfeiter: 0 | 1): void {
    if (this.role !== 'host' || this.matchWinner !== null) return;
    if (this.phase !== 'freeze' && this.phase !== 'live' && this.phase !== 'end') return;
    this.clearRoundTimers();
    const winner = 1 - forfeiter;
    this.matchWinner = winner;
    this.phase = 'over';
    this.scores[winner] = TARGET;
    this.broadcastMatchEnd(winner, true);
  }

  private broadcastMatchEnd(winner: number, forfeit: boolean): void {
    this.clearRoundTimers();
    const scores = [...this.scores] as [number, number];
    // Send first and keep the channel alive until the guest acknowledges (or
    // the fallback fires). Closing the session inside the local result screen
    // used to drop this message, so the loser never saw the set result and
    // settled itself as a forfeit winner.
    this.settlement = { winner, scores, forfeit };
    this.sendOn('reliable', {
      t: 'matchEnd',
      winner,
      scores,
      target: TARGET,
      forfeit,
    });
    this.settleTimer = window.setTimeout(() => this.flushSettlement(), 900);
  }

  private flushSettlement(): void {
    const pending = this.settlement;
    if (!pending) return;
    this.settlement = null;
    window.clearTimeout(this.settleTimer);
    this.settleTimer = 0;
    this.callbacks.onMatchEnd(pending.winner, pending.scores, pending.forfeit);
  }

  /* -------------------------------------------------------------------- */
  /* Incoming messages                                                     */
  /* -------------------------------------------------------------------- */

  private receive(raw: string): void {
    if (this.closed) return;
    let msg: unknown;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (!isRecord(msg)) return;
    const type = typeof msg.t === 'string' ? msg.t : '';
    switch (type) {
      case 'hello': {
        if (this.role !== 'host') return;
        this.guestName = cleanName(msg.name);
        this.helloReceived = true;
        this.maybeStartAuthority();
        break;
      }
      case 'ping':
        this.sendOn('reliable', { t: 'pong', at: finite(msg.at) });
        break;
      case 'pong': {
        const at = finite(msg.at);
        const rtt = performance.now() - at;
        if (at > 0 && rtt >= 0 && rtt < 5000) this._ping = Math.round(rtt);
        break;
      }
      case 'state': {
        if (this.role === 'host' && this.phase !== 'live' && this.phase !== 'freeze') return;
        if (this.role === 'guest' && this.phase !== 'live' && this.phase !== 'freeze') return;
        this.remote = {
          x: clamp(finite(msg.x), -40, 40),
          z: clamp(finite(msg.z), -40, 40),
          yaw: clamp(finite(msg.yaw), -20, 20),
          blocking: msg.blocking === true,
        };
        this.callbacks.onState({
          x: clamp(finite(msg.x), -40, 40),
          y: clamp(finite(msg.y), -6, 30),
          z: clamp(finite(msg.z), -40, 40),
          yaw: clamp(finite(msg.yaw), -20, 20),
          pitch: clamp(finite(msg.pitch), -2, 2),
          moving: msg.moving === true,
          sliding: msg.sliding === true,
          sprinting: msg.sprinting === true,
          alive: msg.alive !== false,
          weapon: typeof msg.weapon === 'string' ? msg.weapon.slice(0, 16) : '',
          reloading: msg.reloading === true,
          skin: typeof msg.skin === 'string' ? msg.skin.slice(0, 24) : '',
        });
        break;
      }
      case 'shot': {
        const weapon = typeof msg.weapon === 'string' ? msg.weapon.slice(0, 16) : '';
        const shot: NetShot = {
          slot: finite(msg.slot, 0),
          weapon,
          ox: finite(msg.ox),
          oy: finite(msg.oy),
          oz: finite(msg.oz),
          dx: finite(msg.dx),
          dy: finite(msg.dy),
          dz: finite(msg.dz),
        };
        this.callbacks.onShot(shot);
        break;
      }
      case 'hit': {
        if (this.role !== 'host' || this.phase !== 'live') return;
        const now = performance.now();
        if (now - this.lastIncomingHitAt < 70) return;
        this.lastIncomingHitAt = now;
        const raw = clamp(Math.round(finite(msg.damage)), 1, MAX_DAMAGE);
        const head = msg.head === true;
        const slow = clamp(finite(msg.slow), 0, 4);
        const slowFactor = clamp(finite(msg.slowFactor, 0.45), 0.2, 1);
        const attacker = { x: finite(msg.x, this.remote.x), z: finite(msg.z, this.remote.z) };
        // Host-authoritative guard: our own shield, judged against the shooter.
        const blocked = this.blockedFront(this.self, attacker);
        const damage = blocked ? raw * 0.25 : raw;
        this.hp[0] = Math.max(0, this.hp[0] - damage);
        this.sendOn('reliable', { t: 'confirmed', damage, head, hp: this.hp[0] });
        this.callbacks.onDamaged(this.hp[0], damage, head, this.guestName, slow, slowFactor, blocked);
        if (this.hp[0] <= 0) this.finishRound(1);
        break;
      }
      case 'confirmed':
        this.callbacks.onHitmark(finite(msg.damage), msg.head === true, finite(msg.hp));
        break;
      case 'damaged':
        this.callbacks.onDamaged(
          finite(msg.hp),
          finite(msg.damage),
          msg.head === true,
          cleanName(msg.name),
          clamp(finite(msg.slow), 0, 4),
          clamp(finite(msg.slowFactor, 0.45), 0.2, 1),
          msg.blocked === true,
        );
        break;
      case 'action':
        if (msg.kind === 'melee' || msg.kind === 'grenade') this.callbacks.onAction(msg.kind);
        break;
      case 'boom':
        this.callbacks.onBoom({
          x: clamp(finite(msg.x), -100, 100),
          y: clamp(finite(msg.y), -20, 40),
          z: clamp(finite(msg.z), -100, 100),
        });
        break;
      case 'emote':
        this.callbacks.onEmote(cleanName(msg.name), String(msg.text ?? '').slice(0, 32));
        break;
      case 'forfeit':
        if (this.role === 'host') this.forfeitMatch(1);
        break;
      case 'leave':
        this.reportPeerGone();
        break;
      case 'room':
        this.room = parseRoom(msg);
        this.callbacks.onRoom(this.room);
        break;
      case 'start':
        if (Array.isArray(msg.names)) {
          const names = msg.names.map((name) => cleanName(name));
          if (names[0]) this.hostName = names[0];
          if (names[1]) this.guestName = names[1];
          this.callbacks.onStart(names, finite(msg.target, TARGET));
        }
        break;
      case 'roundStart': {
        const scoresRaw = Array.isArray(msg.scores) ? msg.scores : [];
        this.phase = 'freeze';
        this.callbacks.onRoundStart(
          finite(msg.round, 1),
          [finite(scoresRaw[0]), finite(scoresRaw[1])],
          finite(msg.freezeMs, FREEZE_MS),
          Array.isArray(msg.spawns)
            ? (msg.spawns as unknown[]).filter(isRecord).map((spawn) => ({
                x: finite(spawn.x),
                y: finite(spawn.y),
                z: finite(spawn.z),
                yaw: finite(spawn.yaw),
              }))
            : undefined,
          finite(msg.roundMs, ROUND_MS),
        );
        break;
      }
      case 'live':
        this.phase = 'live';
        this.callbacks.onLive(finite(msg.round, 1), finite(msg.roundMs, ROUND_MS));
        break;
      case 'roundEnd': {
        this.phase = 'end';
        const scoresRaw = Array.isArray(msg.scores) ? msg.scores : [];
        this.callbacks.onRoundEnd(
          finite(msg.winner),
          [finite(scoresRaw[0]), finite(scoresRaw[1])],
          typeof msg.reason === 'string' ? msg.reason : 'elimination',
        );
        break;
      }
      case 'matchEnd': {
        this.phase = 'over';
        // Acknowledge before the result screen closes the channel; the host
        // waits for this ack before showing its own result.
        this.sendOn('reliable', { t: 'matchAck' });
        this.callbacks.onMatchEnd(
          finite(msg.winner),
          [finite(Array.isArray(msg.scores) ? msg.scores[0] : 0), finite(Array.isArray(msg.scores) ? msg.scores[1] : 0)],
          msg.forfeit === true,
        );
        break;
      }
      case 'matchAck':
        if (this.role === 'host') this.flushSettlement();
        break;
      default:
        break;
    }
  }

  /* -------------------------------------------------------------------- */
  /* Sending                                                               */
  /* -------------------------------------------------------------------- */

  private sendOn(kind: 'reliable' | 'fast', data: Record<string, unknown>): void {
    const reliable = this.reliable;
    const fast = this.fast;
    const channel =
      kind === 'fast' && fast && fast.readyState === 'open'
        ? fast
        : reliable && reliable.readyState === 'open'
          ? reliable
          : null;
    if (!channel) return;
    try {
      channel.send(JSON.stringify(data));
    } catch {
      // A channel that closed between the check and the send; the close
      // handler already reports the disconnect.
    }
  }

  /* -------------------------------------------------------------------- */
  /* Teardown                                                              */
  /* -------------------------------------------------------------------- */

  private reportPeerGone(): void {
    if (this.closed || this.deliberateClose || this.peerGone) return;
    this.peerGone = true;
    // The match result was already sent and is waiting on the ack timer: show
    // that result instead of inventing a second forfeit victory as the peer
    // tears the channel down.
    if (this.settlement) {
      this.flushSettlement();
      this.cleanup();
      return;
    }
    // The host already has a decided set (for example the guest left during
    // the 1.4 s result delay): still deliver that result locally instead of
    // bouncing to the lobby and losing the reward.
    if (this.matchWinner !== null) {
      if (!this.settlement) this.broadcastMatchEnd(this.matchWinner, false);
      return;
    }
    const localSlot = this.role === 'host' ? 0 : 1;
    const started = this.phase === 'freeze' || this.phase === 'live' || this.phase === 'end';
    if (started && this.matchWinner === null) {
      // The survivor takes the set, exactly as the relay settles an abandoned
      // match. main.ts finishes the presentation from onMatchEnd.
      this.scores[localSlot] = TARGET;
      this.phase = 'over';
      this.callbacks.onMatchEnd(localSlot, [...this.scores] as [number, number], true);
      this.cleanup();
      return;
    }
    if (this.role === 'host') this.callbacks.onPeerLeft(this.guestName);
    else this.callbacks.onPeerLeft(this.hostName);
    this.cleanup();
  }

  private reportClosed(reason: string): void {
    if (this.closed || this.deliberateClose) return;
    this.closed = true;
    this.callbacks.onClosed(reason);
  }

  private clearRoundTimers(): void {
    window.clearTimeout(this.freezeTimer);
    window.clearTimeout(this.roundTimer);
    window.clearTimeout(this.liveTimer);
    window.clearTimeout(this.matchTimer);
    window.clearTimeout(this.startTimer);
    window.clearTimeout(this.settleTimer);
    this.freezeTimer = 0;
    this.roundTimer = 0;
    this.liveTimer = 0;
    this.matchTimer = 0;
    this.startTimer = 0;
    this.settleTimer = 0;
  }

  private cleanup(): void {
    window.clearTimeout(this.connectTimer);
    window.clearTimeout(this.disconnectTimer);
    window.clearInterval(this.pingTimer);
    this.settlement = null;
    this.clearRoundTimers();
    this.connectTimer = 0;
    this.disconnectTimer = 0;
    this.pingTimer = 0;
    this.connected = false;
    const channels = [this.reliable, this.fast];
    this.reliable = null;
    this.fast = null;
    for (const channel of channels) {
      if (!channel) continue;
      channel.onmessage = null;
      channel.onopen = null;
      channel.onclose = null;
      channel.onerror = null;
      try {
        channel.close();
      } catch {
        // Already closed.
      }
    }
    if (this.pc) {
      const pc = this.pc;
      this.pc = null;
      pc.onconnectionstatechange = null;
      pc.ondatachannel = null;
      try {
        pc.close();
      } catch {
        // Already closed.
      }
    }
    this.room = null;
    this.phase = 'idle';
  }

  private errorText(error: unknown): string {
    return error instanceof Error ? error.message.toUpperCase() : 'CONNECTION FAILED';
  }
}
