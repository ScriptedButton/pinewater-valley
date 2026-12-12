# Pinewater Valley

[Play Pinewater Valley](https://pinewater-valley.macoryx.chatgpt.site/)

Explore a procedurally generated valley, grow crops, build a homestead and drive between towns. Switch between first-person 3D and the original top-down view wherever you are, including indoors and behind the wheel.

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
| Pause | P |

To change the swipe direction, open **Pause → Options → Trackpad swipes** in 3D. On a touchscreen, use the left stick to move and drag across the scene to look around.

## Saves

The game autosaves in the current browser. Both cameras use the same world, character, inventory and quest progress. To move a world between the hosted game and a local copy, export the save from **Pause → Saves** and import the JSON file on the other site.

## Tests

Run `npm test` from the repository root with Node.js and npm. The tests use built-in Node modules and exercise gameplay, building interiors, camera switching, trackpad gestures and save compatibility.

## Source layout

| Files | Purpose |
| --- | --- |
| `dist/index.html`, `dist/style.css`, `dist/ui.js` | Game screen, controls and menus |
| `dist/world.js`, `dist/play.js`, `dist/valley.js`, `dist/spaces.js` | World generation, simulation, activities and interiors |
| `dist/art.js`, `dist/classic.js` | Pixel art and the top-down renderer |
| `dist/engine.js`, `dist/models.js`, `dist/render.js` | First-person software renderer, 3D models and main loop |
| `tests/` | Gameplay and camera checks |

Jersey 10, Nunito and Silkscreen are bundled with their respective SIL Open Font License files in `dist/`.
