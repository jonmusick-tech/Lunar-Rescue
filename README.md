# Lunar Rescue

A free, ad-free browser tribute to the **1988 Macintosh game *Lunar Rescue***, written by Richard Nygord with art and animation by Mike Saenz. It was developed by Practical Computer Applications and published by XOR Corporation, after an earlier version prepared for Ann Arbor Softworks.

**Play:** https://jonmusick-tech.github.io/Lunar-Rescue/

The year is 2059. Luna’s 26 domed colonies depend on ICE, the Independent Computerized Ecosystem, which runs their air, their trade, and the canyon defenses. Raiders stole the five ICE controlling crystals, hid them in canyon ruins and wrecks, and were destroyed by the haywire defenses. Every ship is now a target. Cut off from the supply routes, the colonies decay unless you resupply them.

Trade food, water, oxygen, medicine, parts, and power cells between the domes. Upgrade the armed cargo lander. Fly the canyons, land gently to salvage, recover all five crystals, and install them to restore the network.

This is an independent fan game: original code, illustration, and synthesized audio. It is not affiliated with or endorsed by Practical Computer Applications, XOR Corporation, Ann Arbor Softworks, Richard Nygord, or Mike Saenz.

## How to play

The lunar map is the campaign. Each dome shows its name and a stability meter. Stability falls in real time while a colony is short of what it needs, and selling those goods restores it and pays a relief bonus. Prices move with stock and demand. Canyon lines show threat, and cyan marks are unconfirmed crystal rumors.

Choosing a connected dome launches a side-scrolling canyon from your dock to theirs. The lander keeps lunar momentum. Cargo makes it heavier. Thrust spends fuel. Land only while the vertical-speed meter reads **SAFE**. Pods, ruins, and wrecks open only while you are touched down on them. A safe landing at the far dome docks you in that colony. Losing a ship drops you at the last safe dock, minus your cargo and a repair fee. Out of ships and credits, the run ends.

Restoring a crystal calms the defense net and unseals the deeper gates. Grimaldi opens after the first crystal. The Langrenus rift opens after the second. Victory is all five crystals installed at any dock.

The shipyard sells concussion missiles, a larger hold, stronger thrusters, a twin laser, a plasma cannon, a shield, a cloak, and reserve hulls. A full hold will not hover until the thrusters are upgraded.

## Controls

The same page serves desktop and phone, portrait and landscape. A short skippable how-to appears on the first campaign. During a canyon run the page does not scroll or pinch-zoom.

| Action | Desktop | Phone |
| --- | --- | --- |
| Thrust | Arrow keys or WASD | UP / DOWN / LEFT / RIGHT |
| Primary weapon | Space | FIRE |
| Bomb / missile | Shift or B | BOMB |
| Cloak | C or E | CLOAK |
| Pause | P | PAUSE |
| Mute | M | SOUND |
| Visual mode | V, or COLOR / 1-BIT | COLOR / 1-BIT |

**COLOR** is the default deep-space view. **1-BIT** is a high-contrast Macintosh drawing: black ink, white paper, and striped window chrome. **HIGH / LOW** sets graphics quality. Phones start on LOW so a mid-range Android stays smooth; switch to HIGH for richer parallax, lighting, and particles. **EASY / NORM** sets canyon difficulty. Easy gives a longer altitude warning and lighter sky-laser hits.

The canyon is open to a black starry sky. Earth and the sun sit overhead. Stay below the red altitude band. Climbing into it shows a warning and a short countdown before sky lasers fire.

## Saving

Campaign progress and the fastest crystal restorations are stored in this browser with `localStorage`. New Game erases the campaign and keeps those records. No account, no ads, no login.

The game is one self-contained `index.html`, so it loads directly on GitHub Pages.

## Tests

```bash
npm install
npx playwright install chromium
npm test
```

The smoke tests start a campaign on a phone viewport and a desktop viewport, fly a canyon, land, and fail on console errors.
