# RIVALS — Training Range (web)

A fan-made, **backend-free** browser FPS that recreates the feel of the RIVALS
training range on Roblox: white-tile arena, gold viewmodels, slide-jump
movement, scoped sniping, duelling bots and a HUD that mirrors the game.

Everything is procedural — geometry, textures, weapon models and audio are
generated in code. There are no downloaded assets, no server calls and no
account: it is a static Vite site that runs from GitHub Pages.

> Not affiliated with, endorsed by, or connected to Roblox Corporation or the
> RIVALS developers. A fan project for movement/gunplay practice.

## Play

Open the Pages URL, click **ENTER THE RANGE**, and the pointer locks.

| Input | Action |
| --- | --- |
| `W A S D` | Move (sprint is on by default) |
| `Shift` | Walk / slow down |
| `Ctrl` / `C` | Slide |
| `Space` | Jump — hold it to bunny-hop on landing |
| `Space` ×2 (Fists) | Double jump |
| `LMB` | Fire |
| `RMB` | Aim down sights (sniper scopes in) |
| `R` | Reload |
| `1 – 4` / wheel | Weapon slots |
| `F` | Quick melee |
| `G` | Quick utility (grenade) |
| `Tab` | Scoreboard |
| `B` | Emote |
| `Esc` | Pause / settings |

Settings (sensitivity, FOV, crosshair, bot count and difficulty, master volume)
persist in `localStorage`.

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
- **Grenade jump** — the frag has no self-damage but a strong vertical shove.

## Arsenal

Assault Rifle, Sniper, Shotgun, Burst Rifle, Handgun, Revolver, Fists, Knife and
Frag Grenade — each with its own damage, falloff, crit multiplier, fire rate,
magazine, reserve, reload and movement multiplier. Damage numbers, headshots,
hitmarkers, kill feed, recoil, tracers and synthesized gunfire are all in.

## Tech

- TypeScript (strict) + Vite 6, three.js r170 for rendering
- Hand-written OBB capsule collision and raycasts (no physics dependency)
- Procedural canvas textures, box-model weapons and WebAudio synthesis
- Bots with line-of-sight, reaction delay, strafing, slide-dashes and hunting
- Static build with a relative base: works from any GitHub Pages sub-path

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

## Deploy to GitHub Pages

The repository uses two branches on purpose:

| Branch | Contents |
| --- | --- |
| `rivals-web` | source code (this branch) |
| `gh-pages` | generated static site — the build output only |

`.github/workflows/deploy.yml` runs `npm ci && npm run build` on every push to
`rivals-web` (or `main`, or a manual **Run workflow**) and force-publishes
`dist/` to `gh-pages` as an orphan commit. Nothing else is committed there.

One-time setup in the repository:

1. **Settings → Pages → Build and deployment → Source: Deploy from a branch**
2. Branch **`gh-pages`**, folder **`/ (root)`**, then **Save**
3. Open `https://<owner>.github.io/<repo>/` once the workflow run is green.

No merge into `main` is required: Pages serves the `gh-pages` branch directly,
so the `github-pages` deployment environment (which only accepts deployments
from the default branch) is never involved and the game can stay a feature
branch. If the Source dropdown defaults to **GitHub Actions**, switch it to
**Deploy from a branch** first.

The app has no backend, no environment variables and no downloaded assets, so a
static Pages deployment is all it needs.
