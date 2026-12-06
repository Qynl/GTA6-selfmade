# RIVALS — Web (Arena duels + training range)

A fan-made browser FPS built around the look and movement feel of RIVALS on
Roblox: a compact white-grid Arena floating above clouds, gold viewmodels,
slide-jump movement, scoped sniping, learnable AR recoil, first-to-5 duels,
cinematic kill cams and a small real-time 1v1 relay. The separate training
range keeps the 64 m shooting bays for movement and aim practice.

Everything visual and audible is generated in code or made for this project —
geometry, textures, weapon models and audio. No RIVALS assets are downloaded,
and the static game needs no account. The optional online mode uses a tiny Node
WebSocket server included in `server/`.

> Not affiliated with, endorsed by, or connected to Roblox Corporation or the
> RIVALS developers. A fan project for movement/gunplay practice.

## Play

The game is a static Vite site. Once GitHub Pages is enabled for the branch,
open https://qynl.github.io/GTA6-selfmade/ and press **PLAY 1V1 DUEL** for a
local first-to-5 against the Arena bot, **ONLINE 1V1** for a relay room, or
**TRAINING RANGE** for the endless practice range.

| Input | Action |
| --- | --- |
| `W A S D` | Move (sprint is on by default) |
| `Shift` | Walk / slow down |
| `Ctrl` / `C` | Slide |
| `Space` | Jump — hold it to bunny-hop on landing |
| `Space` ×2 (Fists) | Double jump |
| `Space` after an air swap | Triple jump (RIVALS' swap-jump tech) |
| `LMB` | Fire |
| `RMB` | Aim down sights (sniper scopes in) |
| `R` | Reload |
| `1 – 4` / wheel | Weapon slots |
| `F` | Quick melee |
| `G` | Quick utility (grenade) |
| `Tab` | Scoreboard |
| `B` | Emote |
| `Esc` | Pause / settings (local modes); match menu online |

Settings (sensitivity, FOV, crosshair, bot count and difficulty, master volume)
persist in `localStorage`.

## Online 1v1

The relay owns health, round scores, the 1:30 round clock and the first-to-5
match. Each round is won by elimination, or at 0:00 by the side with the higher
total HP (an exact tie awards the point randomly). Each browser owns its
movement and fires a local ray against the other player's avatar; a confirmed
hit is sent to the relay, which applies it to the target's HP. This is a small
fan relay, not a competitive anti-cheat service.

Run both processes in development:

```bash
npm install
npm run server   # WebSocket relay on 0.0.0.0:8787 (/ws)
npm run dev      # Vite on :3000, proxies /ws to the relay
```

Open the game in two tabs (or on two machines on the same network), pick
**ONLINE 1V1**, and either **HOST ROOM** or enter the host's four-character
code. The lobby defaults to the same origin's `/ws`; change the relay field to
`wss://your-relay.example/ws` for a deployed page. The GitHub Pages build can
serve the game, but it cannot run the relay — host `server/index.mjs` somewhere
Node runs (HTTPS/WSS in front of it for a public page).

The room starts both players on opposite spawns of the mirrored Arena, resets
health and loadout each round, and ends the set at five round wins. Both clients see an
interpolated opponent with a nameplate, health bar, walk/slide/death poses and a
held weapon that follows their loadout, plus gunfire tracers, knife swings,
grenade throws/blasts, emotes and a live score card. Gear or Escape opens a
match menu with Resume and Forfeit; a forfeit settles the set 5–0 for the other
player, and the relay also settles a decided match if the loser disconnects
during the result delay.

## Movement tech

The controller is a custom capsule character tuned to Rivals' Source-flavoured
movement rather than Roblox's default humanoid:

- **Slide** — crouch while moving to drop into a slide with a speed boost and
  low friction. Slide down ramps to keep accelerating.
- **Slide jump** — jump out of a slide to convert slide speed into a long jump.
- **Slide cancel** — release crouch to stand and keep the momentum.
- **Bunny-hop** — hold jump; landing auto-jumps while you keep air-strafing.
- **Ramp jumps** — ramps are real colliders, so you can launch off the lip.
- **Double jump** — the Fists grant a second jump in mid-air.
- **Triple jump** — swapping weapons in mid-air grants one extra jump, with the
  same momentum rules as the double jump.
- **Grenade jump** — the frag has no self-damage but a strong vertical shove.

## Arsenal

Assault Rifle, Sniper, Shotgun, Burst Rifle, Handgun, Revolver, Energy Rifle,
Fists, Knife and Frag Grenade — each with its own damage, falloff, crit
multiplier, fire rate, magazine, reserve, reload and movement multiplier.
Damage numbers, headshots, hitmarkers, kill feed, recoil, tracers and
synthesized gunfire are all in.

## Arena layout

The duel map is an original, code-built recreation of the publicly documented
Arena shape: a long open-top white-grid box floating in cloud, identical
mirrored spawns in opposite corners looking across the diagonal, low chamfered
corner cover, a solid ramp and two stepping platforms on the right leading to
the raised centre, a hollowed wall on the left, and layered cover blocks in the
midfield. It is a separate scene group from the training range, so each mode
has its own geometry and collision while sharing lighting and sky.

## Scope notes

This is a 1:1-**feel** fan recreation based on public RIVALS reference material,
not a byte-for-byte copy of the Roblox game. It currently ships two hand-built
maps (Arena and a training range), 1v1 local and 1v1 online first-to-5, the
fixed four-slot loadout with all ten weapons, and original procedural art and
audio. RIVALS' full map catalogue, 5v5 rotation, account progression,
store/economy and cosmetics are not included; the HUD, movement and gunplay are
tuned toward the reference gameplay rather than extracted from it.

## Tech

- TypeScript (strict) + Vite 6, three.js r170 for rendering
- Hand-written OBB capsule collision and raycasts (no physics dependency)
- Procedural canvas textures, box-model weapons and WebAudio synthesis
- Bots with line-of-sight, reaction delay, strafing, slide-dashes and hunting
- WebSocket relay (`ws`) with server-arbitrated HP, 1:30 round clocks,
  timeout health tiebreaks and first-to-5 rounds
- Static build with a relative base: works from any GitHub Pages sub-path

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run server     # online relay, separate terminal
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

## Deploy to GitHub Pages

The game lives on `rivals-web`. The workflow in `.github/workflows/deploy.yml`
builds it and publishes it with GitHub's Pages actions on every push to that
branch. `main` is the repository's untouched default branch and `gh-pages` is
an old build snapshot nothing uses; you never touch either.

**One-time setup**

1. Open **Settings → Pages**:
   https://github.com/Qynl/GTA6-selfmade/settings/pages
2. Set **Build and deployment → Source** to **GitHub Actions**.
   Do not pick “Deploy from a branch”: `main` has no site and `rivals-web` is
   uncompiled TypeScript, so the page would come up blank.
3. The **Deploy to GitHub Pages** run already listed in the Actions tab failed
   at its **Setup Pages** step with a 404, only because Pages did not exist yet.
   Open **Actions → Deploy to GitHub Pages → Re-run all jobs**.
4. When the run is green, play at https://qynl.github.io/GTA6-selfmade/.

The static game itself needs no secrets. Online mode additionally needs the
relay process reachable over WSS; set its URL in the lobby, or keep the Pages
build offline-only.
