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
  WASD move · Shift sprint · mouse aim · click shoot
  Z wall · X floor · C ramp · V box (10 mats per piece)
  E interact (chests, doors, supply drops, vending machines, swap weapons)
  F axe (get mats) · G grenade · R reload · 1 2 3 or mouse wheel switch weapon
  Phones: left thumb moves, right thumb aims and shoots, buttons for the rest.

In Duos and Squads you can't hurt your teammates. Teammates have a green ring,
and their health shows at the bottom left. A team wins when it is the last one left.
