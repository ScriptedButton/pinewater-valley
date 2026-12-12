# Pinewater Valley

[Play Pinewater Valley](https://pinewater-valley.macoryx.chatgpt.site/)

Explore a procedurally generated valley, grow crops, build a homestead and drive between towns. Switch between first-person 3D and the original top-down view wherever you are, including indoors and behind the wheel.

## Magic and the night orchard

Press **G** or **7** to open the field grimoire. For a first sale, pick wheat and a tomato from the starter field, brew Pondstep and check **People** for a buyer. Mira orders it on day one. Use **Walk over** to meet nearby villagers. Talk to them while a potion is active to hear how it feels.

- **Wizardry** has six ranks, seven spells and six lessons. Earn wizard XP from farming, casting, brewing and trading. The wand, mana crystal and cauldron each have five upgrades. Mana recharges as time passes and refills when you rest.
- **Brew** shows your inventory and today's requests. Orders pay a premium. Other sales use three pitches with different prices and odds. Friendship improves both. A refusal leaves you the bottle and you can still fill that day's order.
- **Crops** gives you an archive for each crop. Every harvest awards produce, stardust and a cutting. Upgrade Bounty, Bloom or Prism as often as you like. Fuse three matching cuttings into one of the next rarity, including beyond Astral.
- **Stars** opens at wizard rank 4. Draw a constellation by offering one cutting per crop. Your first choice gains a permanent yield bonus. Every line creates or strengthens a graft. Grow linked crops one tile apart to increase their rarity and stardust. Each completed chart leads to another with higher requirements.
- At rank 6, **Mirrorbloom** lets a prized ripe plant pass its grade to weaker ripe plants of other species. Leave the donor in place to use it again. Copied plants cannot serve as donors.

## Run locally

The game ships as static HTML, CSS, JavaScript and fonts in `dist/`. With Python 3 installed, run this from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost:8000](http://localhost:8000/). No build step or package installation is needed to play.

## Controls

| Action | Keyboard, mouse or trackpad |
| --- | --- |
| Switch between 3D and top-down | V or the camera button |
| Move and sprint | WASD and Shift |
| Look around in 3D | Two-finger swipe, click and drag, or arrow keys on foot |
| Toggle free look | L or the Look button. Press L or Esc to release the cursor |
| Walk to a point | Click the ground with free look off |
| Interact, enter or leave a vehicle | E |
| Select a tool and use it | 1–6 and Space |
| Open inventory, journal or map | I, J or M |
| Open the grimoire | G, 7 or the purple Magic book |
| Repeat the bound spell | R, or Space with the wand equipped |
| Pause | P |

To change the swipe direction, open **Pause → Options → Trackpad swipes** in 3D. On a touchscreen, use the left stick to move and drag across the scene to look around.

## Saves

The game autosaves in the current browser. Existing version 4 worlds keep their progress and gain a new magic record on first load. Both cameras use the same world, character, inventory and quest progress. To move a world between the hosted game and a local copy, export the save from **Pause → Saves** and import the JSON file on the other site.

## Tests

Run `npm test` from the repository root with Node.js and npm. The tests use built-in Node modules and exercise gameplay, building interiors, camera switching, trackpad gestures save compatibility, spell effects, villager sales, crop upgrades and multi-chart progression.

## Source layout

| Files | Purpose |
| --- | --- |
| `dist/index.html`, `dist/style.css`, `dist/ui.js` | Game screen, controls and menus |
| `dist/world.js`, `dist/play.js`, `dist/valley.js`, `dist/spaces.js` | World generation, simulation, activities and interiors |
| `dist/art.js`, `dist/classic.js` | Pixel art and the top-down renderer |
| `dist/engine.js`, `dist/models.js`, `dist/render.js` | First-person software renderer, 3D models and main loop |
| `dist/magic.js`, `dist/alchemy.js` | Rarities, grafts, spells, wizard progression, potion trade and dialogue |
| `dist/grimoire.js`, `dist/wizard-art.js`, `dist/magic.css` | Magic menus, pixel art, villager models and effects |
| `tests/` | Gameplay, camera and magic scenarios |

Jersey 10, Nunito and Silkscreen are bundled with their respective SIL Open Font License files in `dist/`.
