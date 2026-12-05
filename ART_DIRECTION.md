# PARADISE VICE — art direction reference study

This document records the visual research pass behind the current build. It is a
**reference study only**. No Rockstar image, texture, model, logo, character or
other asset is included in the game or this repository. Every visible asset in
Paradise Vice is still generated procedurally at runtime.

## Source set

The reference set is Rockstar Games' official GTA VI screenshot gallery:
<https://www.rockstargames.com/VI/media/screenshots>

Twenty official stills were downloaded to a temporary folder for visual
analysis, outside the shipped build. Four key frames — beach, marina, golden
hour and neon night — were opened at full resolution; the remaining sixteen are
recorded here as the reference set that informed the trait table. The set
deliberately spans the game's five lighting states rather than only the sunny
beach shots. None of the images are shipped.

| # | Official frame | What it establishes |
|---|---|---|
| 1 | Vice City 05 | Dense sunny beach, lifeguard tower, umbrellas, swimmers, ATV |
| 2 | Vice City 09 | Street-level clutter: poles, wires, scooters, murals, puddles |
| 3 | Vice City 15 | Marina scale, yacht wakes, sun glitter, layered skyline |
| 4 | Vice City 26 | Overhead resort pool: bodies, towels, hard noon shadows |
| 5 | Leonida Keys 01 | Aerial turquoise shallows, big cumulus, causeway |
| 6 | Leonida Keys 04 | Underwater reef colour falloff and god rays |
| 7 | Leonida Keys 05 | Boat party, jet skis, foam, social clusters |
| 8 | Port Gellhorn 06 | Golden-hour backlight, poles, haze, low-rise grain |
| 9 | Jason and Lucia 13 | Sunset flare, silhouettes, water reflections, helicopter |
| 10 | Vice City 01 | Dusk pink-gray cloud deck, warm practicals, strong backlight |
| 11 | Vice City 06 | Night neon, wet asphalt reflections, crowd posing |
| 12 | Vice City 08 | Ferris wheel, concert signage, light trails, violet haze |
| 13 | Vice City 11 | Storm-cloud skyline, low orange horizon band |
| 14 | Vice City 22 | Gas-station neon, palms, wires, green underglow |
| 15 | Vice City 24 | Low-angle hero car, saturated paint, palm framing |
| 16 | Vice City 27 | Dusk towers, lit windows, water and bridge reflections |
| 17 | Grassrivers 02 | Stilted waterfront town, pink umbrellas, teal frames |
| 18 | Ambrosia 02 | Night industrial haze, sodium and red warning lights |
| 19 | Mount Kalaga 02 | Golden-hour helicopter, layered valley haze |
| 20 | Port Gellhorn 01 | Motel neon, wet pavement, construction clutter |

## Recurring traits, and what Paradise Vice does with them

| Reference trait | Implementation in this build |
|---|---|
| **Social crowd clusters, not a pedestrian grid** | Beach groups are 3-person clusters with mixed sitting/standing poses; the boardwalk gets 3-person conversation circles with gesture animation; a six-person beach party dances around a speaker. |
| **Working beach props at human scale** | Yellow lifeguard tower, red beach ATV, coolers, life rings, surfboards, towels and umbrellas. The tower is merged to six draws by material. |
| **Vertical street rhythm and overhead wires** | Weathered utility poles, crossarms and three sagging wire runs along the promenade, in one instanced pole draw, one arm draw and one line draw. |
| **Beach as a place people use, not a backdrop** | 80 pedestrians at Balanced, 64 inside 45 m of spawn, with surfers, joggers, sunbathers, talkers and dancers. |
| **Water with depth, motion and a social edge** | Shore-graded turquoise-to-navy water, four swell trains, 190 m surf, whitecaps and foam; the player can now swim and dive in it. |
| **Big sky, strong sun, warm horizon** | Three-layer procedural cloud dome with directional sun scattering, warm horizon haze, golden-hour menu and time-of-day palette. |
| **Pastel optimism over decay** | Sun-bleached stucco, coral and mint facades, rust and water stains, hand-painted signs, one-atlas signage. |
| **Saturated colour concentrated in signs, cars and clothes** | Architecture stays sun-bleached; saturation lives in taxi paint, swimwear, neon accents and the beach props. |
| **Freedom to improvise** | Moving-traffic carjacking with a bailing driver, swimming/diving, bystander phone filming, panic waves and a living wanted system. |
| **A city with a night side** | Existing dusk/neon palette, lit windows, Ferris wheel and streetlight pools; the menu now opens on golden hour and the game starts in bright late morning. |

## Deliberately not copied

- No Vice City / Leonida map layout, district names, brands, characters, vehicles,
  UI, music or screenshot assets.
- No Rockstar trademarks, logos or trade dress. "Paradise Vice" is an original
  title; the city and all districts/businesses are invented.
- The reference's photographic realism is not claimed. This is a stylised
  real-time procedural city; the study guides density, staging, palette,
  lighting and props only.
