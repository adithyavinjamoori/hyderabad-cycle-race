# Hyderabad Cycle Race
A static website: no build step, no server code. Any static host works.

**GitHub Pages:** make a repository, upload everything in this folder, then Settings > Pages > Deploy from branch > main. Open the link on a phone and choose "Add to Home screen": it installs like an app, full screen, and works offline.

**On your computer:** `npx serve .` or `python3 -m http.server`, then open the address it prints. Opening index.html directly from disk will not work, because browsers block modules there.

| File | What it does |
|---|---|
| `js/tracks.js` | The five tracks (length, stops, obstacles) and the difficulty levels |
| `js/themes.js` | The scenery of each track: ORR, Old City, Tank Bund, Golconda, Secunderabad to Boyenpally |
| `js/lines.js` | The dialogues people shout. Add your own here |
| `js/things.js` | Obstacles and treats: buffalo, dogs, goats, autos, carts, coconuts, balloons, chai, biryani |
| `js/race.js` | Rules: speed, boost (50 m in 0.5 s), rivals, walkers |
| `js/traffic.js` | Cars, bikes, autos and buses that share the road on the Secunderabad to Boyenpally track: lanes, braking, honking, crashes |
| `js/world.js` | Road, solar roof, trees, buildings, traffic, light |
| `js/people.js`, `js/bikes.js`, `js/kit.js` | Riders and walkers, bicycles and vehicles, shape tools |
| `js/main.js`, `js/audio.js` | Screens, controls, camera, quality; sound |

After changing files, raise `V` in `sw.js` so that installed copies update. Credits and licences: `assets/LICENSES.txt`; keep them.
