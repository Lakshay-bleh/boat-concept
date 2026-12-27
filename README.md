# Louder

**Unofficial concept by Lakshay Jain.** Not affiliated with or endorsed by boAt. Design proposal only: no checkout, no forms, no tracking. Official site: https://www.boat-lifestyle.com/

A page where your scroll is the volume knob, and nothing on the page survives it. Two of the letters in BOOM are loudspeakers. The chai will not STAY. Sand on a humming plate finds its pattern (drag it to retune). A cone full of sweets and marbles throws the word JUMP at you. The neighbour below bangs on the floor until SORRY turns into NOT SORRY. TURN IT DOWN goes in one ear and out of the other. The page, which was nailed down, was not. A wall of speakers spells LOUDER. Then there is a power cut, and then the neighbour comes back with one question.

- Three.js. Letters are cut by one function from flat outlines (`src/geo.js`). The sand follows the standing-wave formula for a square plate. Every object is an original drawing, not one of their products. All sounds are made in code; the page is silent until you press Sound off.
- Keys: M for sound, B for bass, left and right to tune the sand.
- `src/` is the source. `npm install && npm run build` writes `index.html` and `assets/` to the repo root, which is what GitHub Pages serves.
- `tools/bake.py` turns letters into outlines, `tools/stills.py` takes the pictures for the still version, `tools/sheet.py` and `tools/shot.py` make contact sheets, `tools/check.py` plays the page and measures frame rate.
- Add `?still` to see the version shown for reduced motion or no WebGL.
- Lettering: Modak and Anek Latin by Ek Type (both SIL Open Font License 1.1).
- Product names and playback hours are from boat-lifestyle.com, 27 December 2026.
