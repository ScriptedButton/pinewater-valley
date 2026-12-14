# Pinewater Valley

[Play Pinewater Valley](https://pinewater-valley.macoryx.chatgpt.site/)

Explore a procedurally generated valley, grow crops, build a homestead and drive between towns. Switch between first-person 3D and the original top-down view wherever you are, including indoors and behind the wheel.

## Life in the valley

Open the envelope by the clock or press **N**. Read Granddad’s note, check tomorrow’s weather, then visit your neighbors. Each season lasts eight days. The calendar shows birthdays and evenings at the bridge.

- **Friends** shows where each neighbor spends the day. They walk to new spots at noon, late afternoon and night, and find cover when it rains. Use **Walk over** nearby or mark a destination. If they are still under a potion’s spell, give them time to recover.
- **Gifts and stories** start with a daily chat and a gift. Try petting the farm dog, then give the flower to Bea. Favorites count for two hearts and birthdays double a gift’s value. At two hearts, choose how a story ends. Check **Post** the next day for a letter and parcel, then visit at six hearts for a keepsake.
- **Riverlights** takes place at the bridge east of the farm from 7 PM until midnight on days 1 and 5 of every season. From the farm, on foot and outside, you can skip ahead to the gathering. Tap the bells or press 1–5 in the sequence shown. The tune changes with the seasons and the choices you made with each neighbor. Mistakes cost nothing. Finish once each festival night for stardust and a lantern release.

## River fishing

Equip the rod with **6** at a riverbank or bridge and press **Space** or use the rod. Tap a fish or use **↑ / ↓** to set your depth. Hold **Space** or the reel button to hook it. Release at the orange warning, then reel again when the run ends. Leaving the hook slack for too long loses the catch. Press **Esc** or **Done** to leave.

Each district has four species. Look at night for different markings and in rain for a better chance of a crowned fish. The River charm and Koa’s keepsake help with tension. The Fish log records your longest catch of each species. The world clock pauses while you fish.

## Farm life

Press **K** for farm goals or **J** for the radio story. In Farm Goals you can choose which to track. New farms start with farm goals. Existing almanac saves keep the story tracker. If only one has a reward waiting, the panel points to it.

- **Your dog.** Your dog follows you around the valley, waits at shop doors and comes into your homes. Walk up and press **E**, or tap the dog, to pet. The first pat each day earns affection and a flower. You can earn up to ten hearts. From five hearts, the dog sometimes digs up a gift overnight. Rename or call the dog from **Animals** (**U**).
- **Livestock.** Build a henhouse or barn, then order chickens, cows or sheep from **Animals**. Each building holds four. Animals graze outside on clear days and sleep inside at night or in rain. Pet them daily and collect eggs, milk or wool each morning. At seven hearts, they give double produce.
- **Hay.** In rain and winter, animals eat one hay each. Buy hay from Animals, bale it from wheat at the workshop, or build a silo, which gathers four each morning outside winter. Hungry animals give nothing the next day and lose hearts.
- **Shipping bin.** A bin sits at the southeast corner of the starter field. Goods you put in are paid at full value overnight.
- **Clearing land.** Chopped trees leave solid stumps. Two hits with the axe or **E** clear a stump and give timber. A building placed on top clears it too. Fields need the stump gone first.
- **Sprinklers** water the eight fields around them.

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

### Development

With Node.js installed, run `npm run dev`. It serves `dist/` at [localhost:8000](http://localhost:8000/), opens your browser and reloads the page whenever you save a file. CSS changes apply without a reload. The game saves before each reload, so you keep your place. Use `npm run dev -- --port 8080` if port 8000 is busy.

In VS Code, press F5 and choose **Play in Chrome (debug)** or **Play in Edge (debug)**. This starts the dev server and opens the browser with breakpoints working in the `dist/` scripts. Run the tests with **Terminal → Run Task → test** or `npm test`.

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
| Open the valley almanac | N or the envelope by the clock |
| Open animals or farm goals | U or K |
| Pet the dog or an animal | E or tap it |
| Open the grimoire | G, 7 or the purple Magic book |
| Repeat the bound spell | R, or Space with the wand equipped |
| Pause | P |

To change the swipe direction, open **Pause → Options → Trackpad swipes** in 3D. On a touchscreen, use the left stick to move and drag across the scene to look around.

## Saves

The game autosaves in the current browser. Existing version 4 worlds keep their progress and gain the almanac on first load. If a villager previously had separate friendships in different towns, their strongest friendship carries over. Both cameras use the same world, character, inventory and quest progress. To move a world between the hosted game and a local copy, export the save from **Pause → Saves** and import the JSON file on the other site.

## Tests

Run `npm test` from the repository root with Node.js and npm. The tests use built-in Node modules and exercise gameplay, building interiors, camera switching, trackpad gestures, save compatibility, spell effects, villager sales, crop upgrades, multi-chart progression, daily schedules, birthdays, all story branches, gifts, the dog, Riverlights, stumps, livestock, shipping, sprinklers and silos.

## Source layout

| Files | Purpose |
| --- | --- |
| `dist/index.html`, `dist/style.css`, `dist/ui.js` | Game screen, controls and menus |
| `dist/world.js`, `dist/play.js`, `dist/valley.js`, `dist/spaces.js` | World generation, simulation, activities and interiors |
| `dist/art.js`, `dist/classic.js` | Pixel art and the top-down renderer |
| `dist/engine.js`, `dist/models.js`, `dist/render.js` | First-person software renderer, 3D models and main loop |
| `dist/ranch.js` | Dog, livestock, shipping bin and farm goals |
| `dist/magic.js`, `dist/alchemy.js` | Rarities, grafts, spells, wizard progression, potion trade and dialogue |
| `dist/grimoire.js`, `dist/wizard-art.js`, `dist/magic.css` | Magic menus, pixel art, villager models and effects |
| `dist/neighbors.js`, `dist/almanac.js`, `dist/seasonal-art.js`, `dist/valley.css` | Schedules, relationships, post, calendar and festivals |
| `tests/` | Gameplay, camera, magic, friendship and ranch scenarios |

Jersey 10, Nunito and Silkscreen are bundled with their respective SIL Open Font License files in `dist/`.
