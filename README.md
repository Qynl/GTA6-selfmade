# RIVALS — Web (Arena duels + training range)

A fan-made browser FPS built around the look and feel of RIVALS on Roblox: a
compact white-grid Arena floating above clouds, gold viewmodels, slide-jump and
air-tuck movement, a proper scoped sniper optic, learnable AR recoil,
first-to-5 duels, cinematic kill cams, an in-engine Theatre and a lobby with
operator skins, skin tickets, a 20-tier Arena Pass and a daily rotating store.
The separate training range keeps the 64 m shooting bays for movement and aim
practice.

The project is published as **QYNL Games**. The site root is a small games
launcher and the game itself lives one level down at `/rivals/`.

Online 1v1 is serverless by default: two browsers connect directly over WebRTC
and trade one short invite code each way, so the static build on GitHub Pages
can play real matches with no relay to host. A small Node WebSocket relay is
still included as a fallback for strict networks.

Everything visual and audible is generated in code or made for this project —
geometry, textures, weapon models, the lobby art and audio. No RIVALS assets
are shipped, and the static game needs no account. Public reference screenshots
used only to judge the Arena live under the local-only `refs/` folder (not
committed) and are not loaded by the game. Cosmetics, currencies and
pass progress live in this browser's `localStorage`.

> Not affiliated with, endorsed by, or connected to Roblox Corporation or the
> RIVALS developers. A fan project for movement/gunplay practice.

## Play

The game is a static Vite site. Open
https://qynl.github.io/GTA6-selfmade/rivals/ and press the big **ARENA DUEL** card
for a local first-to-5 against the Arena bot, **ONLINE 1V1** for a direct
WebRTC match, or **TRAINING RANGE** for the endless practice range. The lobby's
LOCKER, STORE and PASS tabs hold the cosmetics and progression.

| Input | Action |
| --- | --- |
| `W A S D` | Move (sprint is on by default) |
| `Shift` | Walk / slow down |
| `Ctrl` / `C` | Slide on the ground · air-tuck in the air |
| `Space` | Jump — hold it to bunny-hop on landing, tap for a lower jump |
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

Online is a hosted-free, peer-to-peer first-to-5. The browser that presses
**CREATE INVITE** is the authority: it owns both HP pools, round scores, the
1:30 clock and the match result, and sends the other player the same
`roundStart` / `live` / `roundEnd` / `matchEnd` messages the old relay used.
Gameplay state travels on an unordered WebRTC data channel, so a dropped packet
never queues the next frame behind a retransmit.

**Direct P2P (works on a static site)**

1. Host presses **CREATE INVITE** and sends the long `RVS1…` signalling code to the other player.
2. The other player pastes it, presses **GENERATE REPLY**, and sends the reply code back.
3. Host pastes the reply and presses **START MATCH**.

That is the whole handshake: WebRTC finds a direct route using a public STUN
lookup, with no game server, no account and no relay process. The trade-off is
manual signalling (there is no server to carry the codes), and a strict
symmetric NAT without TURN can block a direct route — use the Relay tab in that
case.

**Relay fallback** still exists in `server/index.mjs`:

```bash
npm install
npm run server   # WebSocket relay on 0.0.0.0:8787 (/ws)
npm run dev      # Vite on :3000, proxies /ws to the relay
```

Open the online screen, switch to **RELAY**, and either host a room or enter the
host's four-character code. The lobby defaults to the same origin's `/ws`;
change the field to `wss://your-relay.example/ws` for a deployed page. The relay
also owns HP, round scores and the clock — it is a small fan service, not a
competitive anti-cheat service.

Both routes start the players on opposite spawns of the asymmetric Arena, reset
health and loadout each round, and end the set at five round wins. Both clients
see an interpolated opponent with a nameplate, health bar, walk/slide/death
poses and a held weapon that follows their loadout, plus gunfire tracers, knife
swings, grenade throws/blasts, emotes and a live score card. Gear or Escape
opens a match menu with Resume and Forfeit; a forfeit settles the set 5–0 for
the other player, and a disconnect during a live round also awards the set.

## Movement tech

The controller is a custom capsule character tuned to Rivals' Source-flavoured
movement rather than Roblox's default humanoid:

- **Slide** — crouch while moving to drop into a slide with a speed boost and
  low friction. Slide down ramps to keep accelerating.
- **Slide jump** — jump out of a slide to convert slide speed into a long jump.
- **Slide cancel** — tap crouch again mid-slide to hop out of it with your speed intact.
- **Air tuck (air crouch)** — hold crouch in the air to pull the capsule into a
  ball: the eye drops, you fall faster and air-strafing turns sharper. Land
  with crouch still held and it drops straight into a slide.
- **Variable jump** — tap jump for a clipped hop, hold it for the full floaty
  Rivals arc; releasing early cuts the rise.
- **Smooth landing camera** — step-ups, ramp seams and landings are damped
  visually instead of snapping the eye, while aiming stays frame-exact.
- **Bunny-hop** — hold jump; landing auto-jumps while you keep air-strafing.
- **Ramp jumps** — ramps are real colliders, so you can launch off the lip.
- **Double jump** — the Fists grant a second jump in mid-air.
- **Triple jump** — swapping weapons in mid-air grants one extra jump, with the
  same momentum rules as the double jump.
- **Grenade jump** — the frag has no self-damage but a strong vertical shove.

### Scoped sniping

Right mouse snaps the sniper into a 6× optic in about a tenth of a second. The
scope has a proper lens mask, mil-dot ladder, range marks and a slow breathing
sway that only appears while scoped; the FOV and sensitivity both scale with the
ADS blend, so the same flick works in and out of the optic. Releasing right
mouse returns movement tech immediately.

## Cosmetics, tickets and the Arena Pass

The lobby is a full RIVALS-style dashboard: PLAY / LOCKER / STORE / PASS.

- **14 original operator skins**, from Standard Issue through Ion Prime, Toxic
  Wave, Aurora Shift and Obsidian Prime. Equipping one recolours the lacquer,
  gold trim, gloves and glow on every weapon viewmodel at once.
- **Skin tickets** are the premium-looking currency you earn in-game. The daily
  drop and the pass pay them out; the Locker shows exactly what each skin costs.
- **Arena Pass** — 20 tiers, no premium track, every reward earnable. XP comes
  from eliminations (+18), wins (+150), losses (+55) and the daily drop (+100).
  Tier 5 / 10 / 15 / 20 unlock Ion Prime, Toxic Wave, Aurora Shift and Obsidian
  Prime; the other tiers pay coins and tickets.
- **Daily store** — four date-seeded offers that rotate at local midnight, plus
  a seven-day login streak that scales the daily drop. Buying a skin puts it in
  the Locker; pass-exclusive skins never appear in the store.

All economy data lives in the same `localStorage` save as settings and mastery.

## Arsenal

Assault Rifle, Sniper, Shotgun, Burst Rifle, Handgun, Revolver, Energy Rifle,
Fists, Knife and Frag Grenade — each with its own damage, falloff, crit
multiplier, fire rate, magazine, reserve, reload and movement multiplier.
Damage numbers, headshots, hitmarkers, kill feed, recoil, tracers and
synthesized gunfire are all in.

## Arena layout

The duel map is an original, code-built recreation of the publicly documented
Arena shape: a long open-top white-grid box floating in cloud, compact raised
spawn pads at the two short ends, a layered central cross/table with two
traversable tunnels, a hollow north-west block, one L-shaped north-east return,
a single heavy south-east mass, unequal diagonal covers and large open lanes.
The plan is deliberately asymmetric; no corner pavilions or mirrored clusters
remain. Structural faces are assembled from a surface-only
chamfered 1 m kit: one raised face per exposed metre with a hairline reveal, a
4 mm chamfer, fine four-point star texture and a dark core, merged per
material instead of filled with hidden interior triangles. The floor is one
textured 1 m paver plane with the same star rhythm. The sky is a one-shot
1024x512 gradient/cloud-sea bake behind real instanced sculpted cumulus and
cloud-sea volumes, so the hero cloud has geometry rather than a soft shader
plume. Contact shading comes from baked vertex/AO plus a merged ground-contact
mesh, not a projected shadow map.
It is a separate scene group from the training range, so each mode has its own
geometry and collision while sharing lighting and the generated sky. Public
reference images used only for visual comparison live in the local `refs/`
folder; none of them are shipped as game assets.

## Scope notes

This is a 1:1-**feel** fan recreation based on public RIVALS reference material,
not a byte-for-byte copy of the Roblox game. It ships two hand-built maps (Arena
and a training range), 1v1 local and 1v1 online first-to-5 over direct P2P or
the optional relay, the fixed four-slot loadout with 49 weapons across four
slots, a pre-round loadout picker, a full
cosmetic lobby with skins, tickets, the 20-tier pass and daily store, and
original procedural art and audio. RIVALS' full map catalogue, 5v5 rotation and
cloud-synced account progression are not included; the HUD, movement and gunplay
are tuned toward the reference gameplay rather than extracted from it.

## Tech

- TypeScript (strict) + Vite 6, three.js r170 for rendering
- Hand-written OBB capsule collision and raycasts (no physics dependency)
- Procedural canvas textures, box-model weapons and WebAudio synthesis
- Bots with line-of-sight, reaction delay, strafing, slide-dashes and hunting
- Serverless WebRTC 1v1 (host-authoritative, unordered fast channel) plus the
  optional `ws` relay with server-arbitrated HP and round clocks
- Deterministic, date-seeded store rotation and a localStorage economy
- Static build with a relative base: the launcher and `/rivals/` work from any
  GitHub Pages sub-path

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run server     # online relay, separate terminal
npm run build      # typecheck + build + package the site into dist/
npm run preview    # serve the packaged site: / is the launcher, /rivals/ the game
```

## Deploy to GitHub Pages

The live site is served from the `gh-pages` branch:

- launcher: https://qynl.github.io/GTA6-selfmade/
- game: https://qynl.github.io/GTA6-selfmade/rivals/

`npm run build` typechecks, builds the game and packages the site:

- `dist/index.html` — the **QYNL Games** launcher at the site root
- `dist/rivals/` — the game, with every asset relative to its own folder
- `dist/.nojekyll` — keeps Pages from running Jekyll over the build

`.github/workflows/deploy.yml` runs that build on every push to `rivals-web`,
commits the result to `gh-pages`, and asks GitHub Pages for a fresh build. The
explicit request means deployment does not depend on whether the token push
triggers a Pages build; a changed push can start its own build, so the request
is a safety net and may race with it. `main` is the repository's untouched
default branch; you never touch it.

The repository is configured with **Settings → Pages → Deploy from a branch**,
branch **gh-pages**, folder **/(root)**. Keep it there: the `github-pages`
environment only permits the `gh-pages` branch.

**The URL prefix**

GitHub Pages serves a project site at
`https://<user>.github.io/<repository>/`, so the prefix is the repository name.
The intended `https://qynl.github.io/games/rivals/` needs a repository named
`games`. `Qynl/games` already exists, has no Pages site, and carries other
branches (`arena/*`, `creator`, `ChatgptCreator`), so do not rename or
repurpose it without checking those branches first. There are two clean
routes:

- **Move the project** to `Qynl/games`: publish the whole packaged `dist/`
  (launcher at the root, game in `rivals/`) to that repository's Pages branch,
  enable Pages there, and point this workflow at that repository. A one-time
  upload is not enough; future pushes must publish there too.
- **Free the name**: after confirming the existing `games` branches are safe,
  rename that repository, then rename this one to `games`. The workflow follows
  the repository name, so automatic deploys keep working.

No code changes are needed for a rename: the build uses relative asset URLs and
always packages the game under `rivals/`.

The static game itself needs no secrets, and direct P2P online works from the
Pages build with no extra service. The optional relay route needs the Node
process reachable over WSS; set its URL in the Relay tab.
