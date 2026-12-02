STORM ISLAND ROYALE — online with friends
=========================================

When it is online, anyone opens your link and picks:
  - PLAY: quick match in Solo, Duos (2v2) or Squads (4v4) with whoever else is online.
    Bots fill the empty spots, and the match starts after a short countdown.
  - CREATE PARTY: your own private lobby. Send friends the party link. The host picks
    the mode, bots and difficulty, everyone picks a team, and the host presses START.
  - JOIN: type a friend's 4-letter party code.


A) PUT IT ONLINE FOR FREE (a real link like https://storm-island-xxxx.onrender.com)
------------------------------------------------------------------------------------
You need two free accounts: GitHub (github.com) and Render (render.com).
If you are under 13 or under the age the sites require, ask a parent to help.

1. GitHub: click "+" > "New repository". Name it storm-island-royale, keep it Public,
   then click "Create repository".
2. On the new page click "uploading an existing file". Drag in EVERYTHING from this
   folder (server.js, game.js, package.json, render.yaml, README.txt and the public
   folder with index.html inside). Click "Commit changes".
3. Render: sign in with your GitHub account. Click "New" > "Web Service".
   Pick your storm-island-royale repository.
4. Settings:  Language/Runtime: Node   Build command: (leave empty or: echo ok)
              Start command: node server.js   Instance type: Free
   Click "Deploy". After a minute or two it shows your link at the top. That's your site!

Good to know about the free plan:
  - If nobody plays for 15 minutes, the site goes to sleep. The next visitor waits
    about a minute while it wakes up, then it works normally.
  - Changing the game later: upload the changed files to GitHub again and Render
    updates the site by itself.


B) PLAY ON YOUR OWN COMPUTER (same Wi-Fi only)
----------------------------------------------
Install Node.js (LTS) from https://nodejs.org, then:
  Windows: double-click start-windows.bat
  Mac:     double-click start-mac.command (first time: right-click > Open)
  Linux:   ./start-linux.sh
Open http://localhost:3000. Friends on your Wi-Fi use the address the window shows,
like http://192.168.1.23:3000. If Windows asks about the firewall, click "Allow".


CONTROLS
  Space: jump out of the Drop Blimp, then steer your glider
  WASD move · Shift sprint · mouse aim · click shoot · right-click aim down sights
  1-5 hotbar slots · F axe (hit trees, rocks and cars for wood, stone and metal) · mouse wheel scrolls
  Q build mode · Z wall · X floor · C ramp · V box — a blue ghost shows where it goes, click to place, hold to build fast
  In build mode: right-click switches material, R turns the ramp
  E interact (chests, ammo boxes, doors, supply drops, vending machines, pick up / swap)
  G grenade · R reload · M full map
  Phones: left thumb moves, right thumb aims and shoots, buttons for the rest.

THE ISLAND
  Five lands: Old Town in the middle, Clover Fields, Sunscorch Dunes, Frostpeak (slippery ice
  lakes) and Mirewood (muddy water slows you down).

In Duos and Squads you can't hurt your teammates. Teammates have a green ring,
and their health shows at the bottom left. A team wins when it is the last one left.
