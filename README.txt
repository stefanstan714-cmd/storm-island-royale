STORM ISLAND ROYALE — online with friends
=========================================

When it is online, anyone opens your link and picks:
  - Pick a map: Storm Island, Tiny Island, Sunscorch Dunes, Frostpeak or Mirewood.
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
  Q build walls — aim where you want one, click to place, hold to build fast
  In build mode: right-click switches between wood, stone and metal
  E interact (chests, ammo boxes, doors, supply drops, vending machines, pick up / swap)
  G grenade · R reload · M full map
  Phones: left thumb moves, right thumb aims and shoots, buttons for the rest.

THE ISLAND
  Five lands: Old Town in the middle, Clover Fields, Sunscorch Dunes, Frostpeak (slippery ice
  lakes) and Mirewood (muddy water slows you down).

In Duos and Squads you can't hurt your teammates. Teammates have a green ring,
and their health shows at the bottom left. A team wins when it is the last one left.


GOOGLE ADS (reward ads for coins and revives)
---------------------------------------------
The game has Google's "H5 Games Ads" built in. Until you add your AdSense ID it shows a
5-second placeholder instead, so everything still works.
1. An adult needs a Google AdSense account (you must be 18+), and the game must be on a real
   website address (a domain name), not a 192.168.x.x or temporary link.
2. In AdSense, add your site and sign up for "H5 Games Ads" (also called Ad Placement API).
3. Start the server with your ID:
     ADSENSE_CLIENT=ca-pub-1234567890123456 pm2 restart storm-island --update-env
   Add ADS_TEST=on at the front too while testing, to see Google's test ads.
If Google has no ad ready, the placeholder is shown instead.

NEW IN THIS VERSION
- Bullets can no longer pass through walls, rocks or trees.
- Caves: rock rings with two openings, glowing crystals (axe them for metal),
  a rare chest and an ammo box inside. It gets dark in there.
- Red barrels explode when shot. Wooden crates break open into loot.
- Campfires: press E to light one; it heals everyone nearby for 25 seconds.
- Healing springs: stand in the water to recharge shield (up to 60).
- New weapons: Rattler (auto shotgun), Scout DMR, Hush Crossbow (silent,
  no muzzle flash), Bloop Launcher (lobbed explosive).
- Weapons: higher rarity = tighter spread and faster reload; spread grows
  while you keep firing (the crosshair shows it), so short bursts are more accurate.
- Closer camera. Settings > Camera zoom: Close / Normal / Far.

MAP PICKER, BIGGER MAPS
- Click "Map: ... change" and walk your character onto the island you want
  (WASD / arrows, or tap it). Stand on it for a moment to pick it.
- Maps: Storm Island (60 players), Sunscorch Dunes / Frostpeak / Mirewood
  (44 players), Tiny Island (24 players). The storm waits a bit longer on big maps.

ACCOUNTS
- Click "Log in" at the top. Players can create an account with a username
  and password. Coins, skins, colour, name and settings are saved to it, so
  they can log in from any device and keep everything.
- Accounts are stored in data/accounts.json on your laptop (about 1 KB per
  player). Passwords are stored scrambled (scrypt), never as plain text.
  Back up that file if you care about your players' progress.


KEY BINDINGS
- Settings > Key bindings: click any action, then press the key you want.
  If that key was already used, the two actions swap. Esc cancels.
  "Reset keys to default" puts everything back. Arrow keys always move too.
- Keys are saved in the browser, and in the player's account if logged in.

GUESTS, STATS AND LEADERBOARD
- An account is optional. Players who are not logged in play as "Guest1234".
  Only logged-in players can have a real name (their account name).
- Logged-in players get stats saved after every match: matches, wins, elims,
  damage, top 5 finishes and most elims in one match.
- The Leaderboard tab shows the top 50 by wins, elims, damage or matches.

EASIER TO SEE AND HIT
- Enemies have a red ring under them, a dark outline and bigger name tags
  and health bars that show above bushes. The crosshair turns red when it is
  on an enemy. Players are a little easier to hit.

PARTIES
- Join a party with its 4-letter code OR by typing a friend's name (their
  account name, or their Guest name) in the box on the home screen.
- In a party, type a friend's name in "Invite a friend by name": they get a
  pop-up with a Join button (it waits until their match ends if they are playing).
- Players with an account show a green ✓, guests show "guest".
- The host can make someone else the leader (👑) or remove them (✕).

WEAPON ICONS
- Every weapon has its own icon in the hotbar, on the ground and in the kill feed.

PERFORMANCE
- Each player now only receives the players and bullets near them
  (about 60% less internet traffic per player).
- Settings > Graphics quality: Auto lowers the resolution by itself if the
  game drops below about 42 FPS. "Fast" is for older or low-end computers.

PLAY2D GAMES HUB (new)
- The address now opens the play2d hub: http://localhost:3000/
    /                     home page with the games grid
    /game/storm-island    game page: play button, fullscreen, likes, comments
    /devnotes             dev notes (news / patch notes) with comments
    /play/storm-island    the game on its own (used inside the game page)
- Old party links (/?party=CODE) still work and open the game page.
- One account for everything: log in on the hub and you are logged in in the
  game too. Guests can play, but need an account to comment or rate.
- To post dev notes you must be an admin. Add your account name to config.json:
    { "admins": ["Stefan"], "siteName": "play2d", ... }
  then pm2 restart storm-island. Admins see "New dev note", can edit/delete
  posts and delete any comment (their comments get a DEV badge).
- Hub data (dev notes, comments, likes, play counts) is in data/hub.json.
  Back up the whole data folder.

SNAKE (new game)
- /game/snake on the hub, /play/snake on its own. Arrows/WASD, swipe or the
  on-screen buttons on phones. Space pauses.
- Logged-in players' best scores go on the Snake leaderboard (top 10 shown on
  the game page). Scores are stored in data/hub.json.

PHONES
- On a phone, PLAY on the hub opens the game full-page (with a "‹ play2d" back
  button). Storm Island goes fullscreen and asks to turn the phone sideways;
  the lobby and HUD have compact phone layouts.

PHONE CONTROLS (like mobile battle royale games)
- Left stick: move (push all the way to sprint). Drag on the right side: aim.
- FIRE (right, and a second one on the left): shoot; drag it to aim while shooting.
- JUMP, BUILD (then PLACE / WALL / material), RELOAD, SCOPE, NADE, and an
  interact button that appears when you can open or pick something up.
- Settings > Phone controls: auto-fire on target, left fire button, button size.

SNAKE MODES + SNAKE ONLINE
- Modes: Classic, No Walls (wrap around), Speed, Maze (rocks), Time Attack
  (60 s). Each mode has its own best score and leaderboard.
- ONLINE: a shared arena (40x40) for up to 10 players. Crash into a snake and
  you respawn after 2.5 s; your body turns into apples. Public arena or a
  private room code. Bots fill public arenas (and private ones unless turned off).

BLOCKFALL (falling blocks; not called "Tetris" because that name is a trademark)
- Marathon (speeds up every 10 lines, leaderboard), Sprint 40 (best time).
- VERSUS online, 2-4 players: clear 2+ lines to send junk rows. Quick match
  fills with bots after ~9 s; private rooms: share the code, add bots, START.
  After 60 s junk starts rising for everyone so matches always end.
- Multiplayer for Snake and Blockfall runs on the same server (/ws/arcade).

SKY CLIMB (platformer)
- /play/climb. A 1400 m tower from the city to space; modes No Checkpoints,
  Checkpoints and ONLINE. The tower is built from a fixed seed in
  public/js/climb-world.js, shared by the browser and the server.
- ONLINE: everyone climbs the same tower live (up to 12 per room). You see the
  other climbers, a height leaderboard and a feed of falls and new zones.
  Quick Play joins a public room (bot climbers fill it up to 4); Create room
  gives a 4-letter code for friends.

TURBO LAPS (top-down racing)
- /play/race. 3 tracks (Sunny Park, Canyon Run, Neon City), Race vs 5 AI over
  3 laps, or Time Trial against the ghost of your best lap.
- Drift (Space / DRIFT button) fills nitro, Shift / N / NITRO fires it.
  Phones get on-screen buttons with automatic gas.
- Best lap times per track go on the hub leaderboard (lower is better).
- ONLINE (up to 6): Quick Match finds a public race (starts 8 s after the
  first player joins, bots fill the empty spots), or Create room for a code.
  The host picks the track and bots on/off. Each player drives their own car;
  the host's game also drives the bots. Results go back to the room.
- COINS + SKINS: races pay 100/70/50/35/25/15 coins by place (online x1.5),
  Time Trial laps 5 (25 for a new best). 12 original car skins in the Garage.
  Coins and owned items live in the same profile as Storm Island (sir_prof /
  the account), so one wallet for every play2d game. Other players see your
  skin online.
- ADS: same hook as Storm Island (showRewardedAd in race.html): Google H5
  rewarded ads when adsenseClient is set, otherwise a 5 s placeholder.
  Used for "+100 coins" in the Garage and "double it" after a race.

NEW GAMES (2026-12-04)
- BYTE MAZE (/play/maze): original maze chase. Byte the robot collects data
  bits, power cells glitch the 4 bugs, bonus chips, 2 mazes / 4 colour themes,
  extra life at 10,000. Leaderboard: high score.
- MINEFIELD (/play/mines): classic mine puzzle, Easy/Medium/Hard, safe first
  dig, flags (right-click, long-press or the flag button). Leaderboard: best time.
- SOLITAIRE (/play/solitaire): Klondike, Draw 1/3, drag or tap, undo, hints,
  auto finish. Leaderboard: best time.
- TIC-TAC-TOE (/play/tictactoe): vs bot (Easy/Medium/Unbeatable) or 2 players.
- SPORTS ISLAND (/play/island): walk the island; Archery, Sprint, Table Tennis,
  High Dive; bronze/silver/gold trophies, 4 golds = Island Champion.
(Pac-Man and Google's Champion Island are owned by others, so Byte Maze and
 Sports Island are original games in the same spirit.)

DEV MODE
- Accounts listed in config.json "admins" get a 🛠 DEV button in every game
  (public/js/dev.js). Each game adds its own cheats (coins, unlock skins,
  teleport, skip level, invincible, win now...). Once a cheat is used, that
  page stops sending leaderboard scores.
- /api/me, /api/login and /api/register now say whether the user is an admin.

SPORTS ISLAND PARTY + BOWLING (2026-12-04)
- New 5th sport: Bowling (aim, power, real pin physics; 3 frames, strike 20,
  spare 15). Five golds = Island Champion.
- PARTY mode (menu -> 🎉 PARTY): 2-4 players on a board around the island.
  Roll the dice, blue spaces +3 coins, red -3, ? = lucky events, pass the ⭐
  with 20 coins to buy a trophy. After each round everyone plays a minigame
  (Sprint, Archery, High Dive, Bowling): 1st +10 coins, 2nd +5, 3rd +2.
  Most trophies (then coins) wins. 3, 5 or 10 rounds.
  - Play vs bots runs in the browser; Quick match / Create room / Join code
    run on the server (/ws/arcade). Bots fill empty seats; if a player leaves,
    a bot takes over their piece.
  - The rules are in public/js/party-core.js and are shared by both.
SKY CLIMB ONLINE PUSHING
- Press F (or E / Shift, or the PUSH button on phones) next to another
  climber to shove them off the ledge. The server checks the distance and a
  0.8 s cooldown. Bots can be pushed (they fall a few platforms) and sometimes
  push back.

2-PLAYER GAMES + BRAIN LAB (2026-12-04)
- 7 new two-player games, all on one shared engine (public/js/duel.js).
  Play 2 players on one keyboard (P1 WASD + Space/F, P2 arrows + Enter/L)
  or one phone (P1 pad at the bottom, P2 pad upside down at the top), or vs CPU:
  * SUMO BLOBS (/play/sumo): shrinking ice ring, dash, push off. First to 3.
  * TANK DUEL (/play/tanks): random maze, bouncing shells. First to 5.
  * PILLOW TOWER (/play/pillow): race up a tower, throw pillows. First to 2.
  * SNOWBALL FORT (/play/snowball): hold to charge, duck behind your wall.
  * HOT POTATO (/play/potato): type the arrow combo to pass the bomb back.
  * REACTION DUEL (/play/reaction): tap on green, early tap loses.
  * CO-OP ESCAPE (/play/coop): Hop + Bulk, 5 puzzle levels, solo can swap
    heroes (Tab/Q or the swap button). Level is saved.
- BRAIN LAB (/play/brain): 8 tests (reaction, aim, sequence, number, verbal,
  chimp, visual memory, typing). Per-test leaderboards; reaction and aim are
  "lower is better" and show in ms (hub.js lowerModes / fmtModes).

PARTIES, DEV DASHBOARD, IDLE + .io GAMES (2026-12-05)
- PARTY (every page): the 👥 button on the left edge (drag it up/down). Create a
  party, share the code or the link play2d.win/?p=CODE, see which game everyone
  is in, chat, invite online players by name. The leader can press "Bring
  everyone here". When the leader joins an online room (Snake Online, Blockfall
  Versus, Sky Climb Online, Turbo Laps, Island Party, Storm Island, Turf
  Takeover, Noodle Arena) everyone with "Follow the leader" on joins the same
  room automatically. New best scores are posted in the party chat.
  Server side: social.js on the /ws/social WebSocket. The server adds
  /js/party.js to every page by itself.
- DEV DASHBOARD: play2d.win/dev (or the 📊 Dev dashboard item in the account
  menu). Admins only. Live players online and per game, a 24 h chart, live
  rooms with players and bots, parties, accounts, plays/scores per game,
  server CPU/memory, activity feed (signups, new bests, errors), the last 14
  days, and an announcement banner you can push to every open page.
  Daily stats are saved in data/stats.json.
- GEM MINER IDLE (/play/idle): tap the rock, hire 10 kinds of helpers,
  upgrades, golden geodes, offline earnings (8 h max), Rebirth for Stars.
  Leaderboards: mine level and stars.
- TURF TAKEOVER (/play/turf): online territory game (io-turf.js). Draw loops to
  claim land, cut trails. Bots fill public rooms to 8. Best land % on the board.
- NOODLE ARENA (/play/snakeio): online snake arena (io-slither.js). Steer with
  the mouse or finger, boost, make others crash into you. Bots fill to 14.

LOOK UPGRADE + STORM ISLAND MODES (2026-12-06)
- DARK MODE: the whole site is dark by default. The ☀️/🌙 button in the header
  switches to light (saved per browser). Turf Takeover has both looks too.
- NEW HUB: category filters (Online, 2 Player, Action, Puzzle, Racing & Sports,
  Idle & Chill, Party), a "Jump back in" row with your recent games, and live
  "N playing" badges on tiles (from /api/hub/live).
- IN-GAME DOCK (every game): a slim tab on the left edge. Tap it for Home,
  Party, Sound on/off (mutes every game), Fullscreen and Light/Dark.
  The party button moved into the hub header and into this dock.
- PHONE FIXES: menus no longer get cut off on phones held sideways (they
  scroll), Storm Island's top bar fits, Snake's arrow pad moves to the
  corner when sideways, the game page fits short screens.
- SPEED: Noodle Arena draws about 3x faster.
- STORM ISLAND GAME MODES (Mode button above the map button):
  * Battle Royale  - the classic.
  * Box Fight      - small zone, building materials, rounds, first to 5.
                     Solo/Duos/Squads = 1v1 / 2v2 / 4v4.
  * Capture the Flag - Blue vs Red (4v4), respawn at your base,
                     bring their flag home, first to 3 (8 min limit).
  * Night Siege    - co-op: build by day, survive 5 zombie nights.
  * Hide & Seek    - hiders look like barrels/rocks/trees (R = change),
                     seekers start blindfolded. Found hiders become seekers.
                     Shooting a real prop hurts the seeker.
  * Creative       - no storm, no bots, unlimited materials, respawns.
  Only Battle Royale counts for the wins leaderboard.

5 NEW ONLINE GAMES + FRIENDS (2026-12-06, later)
All five are round-based online games with bots filling empty spots. Quick
Play joins a public room (a match starts about 9 s after the first player
arrives), "Private room" gives a 4-letter code for friends, and parties follow
the leader into the same room. They share one engine: io-arena.js (server)
and public/js/arena.js (menus, lobby, results, phone sticks/buttons).
- TANK ROYALE (/play/tankroyale, io-tankr.js): 12 tanks, shells bounce off
  walls twice, crates drop power-ups (triple shot, speed, shield, repair,
  mega shells), a ring closes in. Last tank driving wins.
- PIRATE ROYALE (/play/pirates, io-pirate.js): 10 ships. Cannons fire from
  the sides (click the side, or Q / E). Sail next to island chests for
  upgrades (cannons, hull, sails, range). A storm closes in.
- GEM RUSH (/play/gemrush, io-gemr.js): 3 vs 3 heroes (Blaster, Brawler,
  Sniper) with Supers. Hold 10 gems as a team for 15 s to win; going down
  drops your gems. Friends can join mid-match by taking over a bot.
- GRAB & EXTRACT (/play/extract, io-extract.js): shoot crates for loot, dodge
  guards and other raiders, stand on an open exit for 4 s to keep your bag.
  Exits open after 55 s (two) and 140 s (all four). The match lasts 4 min.
- WOBBLE ROYALE (/play/wobble, io-wobble.js): up to 20 players, 3 rounds:
  obstacle race (top 60% qualify), Falling Tiles with two floors (half
  qualify), and the Final on a shrinking spinning platform (last one wins).
- FRIENDS (the 👥 button → ⭐ Friends tab, on the hub and in every game):
  add friends by username (they accept), see who's online and what they
  are playing, Join them or Invite them (creates a party and brings them to
  your room), compare best scores game by game, and share a profile link
  (play2d.win/?u=Name). Friends need an account; they are saved in
  data/accounts.json.

ADS (2026-12-07, updated) - not annoying on purpose
- Inside games: only rewarded ads (Storm Island, Turbo Laps), which the
  player chooses to watch for coins. No ad breaks interrupt games.
  (Optional breaks between matches exist but are OFF: "adBreaks": true
  turns them on. Rules then: not in the first 2 min, 3 min apart.)
- On the site (home, game pages, dev notes), never inside the games:
  * wide screens (1440px+): one tall banner on the left and right edges,
    in the empty space beside the content (160x600, or 120x600 below 1560px)
  * phones: one small banner (320x50) at the bottom, with a close button
    that hides it for the rest of the visit
  * normal laptops (900-1439px): no banners, so nothing covers anything
- Turn on in config.json:
    "adsenseClient": "ca-pub-XXXXXXXXXXXXXXXX",
    "adSlotSide": "1234567890",    <- Display ad unit for the side banners
    "adSlotMobile": "1234567890"   <- Display ad unit for the phone banner
  (adSlotHub / adSlotGame from before still work as fallbacks.)

LOCKER, EMOTES, NEW CONTENT + PHONE POLISH (2026-12-07)
- 🎨 Locker in all 5 arena games (menu and lobby): 8 skins per game plus 8
  trails shared by all of them, bought with the shared play2d coins.
  Matches now pay 5-150 coins (score / 15). Unlocks are saved on the account
  (prof.owned "tr:camo", "trl:fire"...; equipped ones in prof.ar).
- Emotes: 😀 button (or keys 1-8) during a match and on the results screen.
- New content: Gem Rush SLINGER hero (slingshot stones bounce off walls,
  Super = 7-stone volley) + jungle arena; Tank Royale desert & snow maps;
  Pirate Royale archipelago map + sunset/night seas; Grab & Extract warehouse
  map; Wobble Royale "Ball Dodge" round (round 2 is Tiles or Ball Dodge).
- Phones: bigger buttons, aim assist on the right stick (Tank, Gem Rush,
  Extract), vibration on hits. Website: search bar on phones, smaller banner,
  "New games" row, phone-only controls on game pages. 2-player games and
  Byte Maze use the whole screen when the phone is sideways.

SIX NEW GAMES, ADMIN TOOLS + HOUSE ADS (2026-12-07, later)
- 🆕 Six new games, 32 in total:
  * Skydrop — 20-player drop-in battle: sky tram, parachute, loot, build
    walls, shrinking storm. Score = kills x100 + 500 for the win + survival.
  * Trap Floor — 12 troll-platformer rooms. Floors vanish, spikes drop,
    ceilings fall and one exit is a fake. Fewer deaths = higher score.
  * Kart Clash — 8-kart arena battle, 3 lives each, 2 minutes. Crates give
    rockets, mines, boosts, shields and a triple shot. Pick your colour.
  * Metro Dash — endless 3-track runner. Dodge trains, jump barriers, slide
    under gates, grab coins. Magnets and shields. Ad-continue once per run.
  * Cube Blast — tap-to-blast colour puzzle with level goals and move limits.
    6+ makes a rocket, 8+ a bomb, 10+ a rainbow cube. Ad gives +5 moves.
  * Ramp Rage — 10 physics driving courses: ramps, gaps, bumps, spinners.
    In the air the gas leans back and the brake leans forward.
  All six work on phones (sticks/buttons/swipes) and save to the leaderboards.
- 🛡️ Admin powers (Stefan714 and TooGoodAtLife are admins by name; add more
  with "admins": ["Name"] in config.json — the person must register that name):
  * Cheats in every game. Open the dev menu in any game; arena cheats are
    checked on the server, so only real admins can use them.
  * Moderation on /dev: look up a player, ban, mute (no comments or party
    chat), reset one score or all of them. Admins can't be banned or muted.
  * Server controls on /dev: kick a player from a room, end an arena match,
    close a room, plus the announcement banner.
  * 🛡️ ADMIN badge in party chat, the party panel and game comments.
- Ads, rebuilt so they are useful instead of empty:
  * Rewarded ads are now shared (P2D_ADS.reward) — the player always gets
    the reward, even when no ad is available.
  * When AdSense is off (or an ad does not fill), the side rails and the
    phone banner show a HOUSE AD for one of your own games instead of a
    blank box, and reserved space is given back if there is nothing to show.
  * Still no ads in the first 2 minutes, 3 minutes between ads, and ad
    breaks stay off unless "adBreaks": true.
- Site: 🔥 Trending now row (ranked by players online, plays and ratings),
  new-games row no longer crops the artwork, brighter thumbnails, better
  tile hover, and the side rails can't be cut off on narrow desktops.

METRO DASH IS NOW FLAT 2D + SIDE ADS ON MORE SCREENS (2026-12-07, evening)
- Metro Dash was the only game that didn't look 2D (it used a 3D-style
  perspective track). It is now a flat 2D side-scrolling runner:
  * The city scrolls past from the side, with parallax skylines.
  * Jump the orange hurdles, slide under the yellow gates, clear the gaps in
    the track, and land on the carriage roofs to run along the top.
  * You get a second jump in mid-air, and hurdles can be landed on as well as
    jumped, so there is always a way through at any speed.
  * Controls: Space / Up / W to jump (twice = double jump), Down / S to slide
    or drop fast. On phones: tap or swipe up to jump, swipe down to slide,
    plus JUMP and SLIDE buttons.
  * Scoring and the leaderboard are unchanged (distance x2 + coins x12).
- Side ads now appear from 1100px wide instead of 1440px, so they show on a
  normal laptop screen (1366px) and not just big monitors:
  * 1560px and up: 160x600   * 1340-1559px: 140x600   * 1100-1339px: 120x500
  * The page content shrinks to make room, so nothing is covered.
  * They sit either side of the game while you play, because the game runs in
    a frame on the game page (this is how Poki and CrazyGames do it).
  * They re-measure when the window is resized.
- Fixed: the Cube Blast intro screen still quoted the old booster numbers
  (it now correctly says 6+ rocket, 8+ bomb, 10+ rainbow).

NOTE ON ZIPS: the zip must contain a top-level "storm-island-mp/" folder, so
that "cd ~/Downloads && unzip -o <zip>" writes into the game folder. A zip
built from inside the folder scatters the files loose into ~/Downloads and the
update silently does nothing.

STORM ISLAND GETS THE SKYDROP FEATURES + COINS IN EVERY GAME (2026-12-09)
- Storm Island Royale, four additions:
  * 🎯 Emote wheel — hold B in a match for a ring of six emotes. Move the
    mouse to the one you want and let go of B, or press 1-6. Esc cancels.
  * 🎭 Emotes tab in the lobby — pick a slot, then the emote that goes in it.
    Locked emotes send you to the Shop. Saved on your account as prof.emow.
  * 📊 Career tab — wins and win rate up top, then matches, elims,
    elims/match, top 5, top 5 rate, damage, most elims in a match,
    damage/match and your coins. Guests are told to log in.
  * 🧱 Quick wall is now instant. Z used to just switch you into build mode
    with a wall selected; it now places the wall straight away and leaves you
    in combat mode, like Skydrop. (Server: the new 'qwall' action.)
- 🪙 COINS IN EVERY GAME (previously only the five arena games paid out):
  * Every game already posts to /api/hub/score, so the payout is handled there
    and no game needed its own code.
  * You earn roughly score/120 coins, from 4 up to 40, and DOUBLE for a new
    personal best. Time-based games (Turbo Laps, Minefield, Solitaire) pay a
    flat 14, doubled on a best.
  * Caps so it can't be farmed: 150 coins per game per day, 700 per day total.
  * A small "🪙 +N coins" toast appears in any game, and the shared wallet in
    localStorage is kept in step, so the coins are spendable in Storm Island
    and Turbo Laps right away.
  * You must be logged in; guests still see "Log in to save scores".

TEN NEW GAMES, SKYDROP REMOVED, EVERYTHING 2D (2026-12-09)
- Skydrop has been removed from the site (file, hub entry and thumbnail).
- Every game on play2d is now flat 2D. 41 games in total.
- 🆕 Ten new games:
  * Word Rush — 4x4 letter board, 90 seconds, drag across touching letters.
    The board is built from today's date, so everyone worldwide gets the same
    one. At the end it shows every word that was hiding in there.
    (Needs public/words.txt — 32,507 words, served from /words.txt.)
  * Fusion — slide tiles, matching numbers fuse and double. One undo,
    and a rewarded ad clears your four smallest tiles once per run.
  * Orb Drop — bubble shooter. Match 3+ to pop; anything left hanging falls
    too. Ceiling drops a row every 6 shots. Clear the board for +3000.
  * Putt Panic — 18 holes of physics mini golf. Drag back to aim and set
    power. Sand, bumpers, moving blockers. Lowest total strokes wins
    (this leaderboard is lower-is-better).
  * Sinkhole — you are a hole; swallow bins, then benches, cars, buildings.
    Five rival holes do the same and a bigger hole can eat you. 3 minutes.
  * Last Line — tower defense. Gun / Frost / Cannon / Tesla, two upgrades
    each, 20 waves, boss at the end, 20 lives. Space sends a wave early
    for a bonus.
  * Night Shift — top-down survival. Endless waves of walkers, runners and
    brutes. Buy guns and upgrades between waves.
  * Scrap Brawl — 2-4 player platform fighter on one keyboard. No health
    bars: damage climbs, knockback grows, knock them off the stage.
    P1 WASD+G/H, P2 arrows+,/. Crates drop hammer, blaster or speed.
  * Pizza Rush — shop tycoon. Build the order, bake it, serve before they
    walk out. Buy ovens, tables, a prep cook, better ingredients, marketing.
  * Scribble Night — ONLINE draw and guess, 2-8 players (server module
    io-draw.js, room kind 'draw'). Six turns, 60s each, hints appear as the
    timer runs down, correct guesses are hidden from chat. Quick play fills
    with bots, or make a room and share the 4-letter code.
- Bug fixed along the way: Orb Drop had a loop that grew the array it was
  iterating over, which hung the page on the first shot that landed.

TEN MORE GAMES — 51 IN TOTAL (2026-12-10)
- 🆕 Ten new games, all flat 2D:
  * Void Runner — bullet-hell space shooter. Your hitbox is the small dot at
    the centre of the ship, not the whole ship, so you thread the gaps.
    Auto-fire; pick up spread, laser, shield and bombs. Clear a wave without
    being hit for a perfect bonus. Space (or a double-tap on phone) sets off
    a bomb that wipes the screen.
  * Deck of Fate — roguelike deck builder. Three energy a turn, play cards
    to attack and block, the enemy shows what it intends to do next. Pick a
    new card after every fight. 15 floors, a boss every fifth.
  * Trivia Night — ONLINE live quiz, up to 8 players (server module
    io-trivia.js, room kind 'trivia'). Ten questions, fifteen seconds each,
    everyone answers the same question at once and the faster correct answer
    scores more. Quick play fills with bots, or make a room and share the
    4-letter code.
  * Crypt Crawl — top-down dungeon crawler. A new floor is generated every
    time, six weapons drop as you go, Space is a dodge roll with brief
    invincibility, and you choose an upgrade on every level-up. Boss every
    third floor.
  * Side Pocket — 8-ball pool against the computer. Drag to aim, the guide
    shows the ghost ball and where it will send the object ball. Solids or
    stripes are decided by your first legal pot. (Lower-is-better board:
    fewest shots to clear.)
  * Slapshot — air hockey. The speed of your paddle transfers to the puck,
    so a flick beats a shove. Three computer difficulties, or two players on
    one screen (each takes a half).
  * Beat Lane — four-lane rhythm game on D F J K. Three tracks, each with a
    synth backing track generated in the browser, hold notes, and a
    PERFECT / GOOD / MISS judgement that ends in an accuracy grade S to D.
  * Crate Crisis — 40 hand-made Sokoban levels. Push crates onto the
    markers, never pull. Unlimited undo, per-level bests saved.
    (Lower-is-better board: fewest moves in total.)
  * Stack Up — one-button tower stacker. The block swings, you drop it, the
    overhang is sliced off and falls away. Land one dead centre and the
    block grows back a little.
  * Hook & Line — fishing. Cast, wait for the bite, then hold and release to
    keep the bar inside the moving green zone while the tension climbs.
    24 fish across four depths; spend what you earn on line, reel, bait and
    a better boat.
- Bug fixed along the way: Crypt Crawl's wall test had an inverted check that
  treated every open floor tile as solid, so the player could not move at all.

JUICE LAYER + AIRLOCK — 52 GAMES (2026-12-12)
- 🆕 Site-wide juice layer (public/js/juice.js, injected on every game page
  next to ui.js and party.js). It never touches game logic, only adds feel:
  * Overlay cards spring in instead of appearing, and every button in a game
    squishes when pressed.
  * HUD numbers pop when they change. Anything changing faster than about five
    times a second is treated as a clock and left alone, so timers don't strobe.
  * A new personal best in ANY game throws confetti, a gold flash and a small
    screen shake. This hooks the same /api/hub/score response ui.js already
    watches for the coin toast, so no game needed changing.
  * A small kick on the p2d:break event games already fire at game over.
  * Games can call it directly: JUICE.shake(px), JUICE.flash(colour),
    JUICE.burst(x,y,colour,n), JUICE.confetti(n), JUICE.pop(el),
    JUICE.celebrate(). Everything is skipped under "reduce motion".
- 🆕 Airlock (airlock.html + io-crew.js, room kind 'crew'): 4-10 player hidden
  saboteur game on a space station. Original art and name throughout.
  * Crew walk the decks finishing repairs at 12 stations — three task types
    (match the wires, hold a bar in the green band, repeat a keypad sequence).
    A shared bar fills; 100% and the crew win.
  * One saboteur under 8 players, two at 8 or more. They kill on a 26 s
    cooldown, cut the lights (everyone but them sees only a small circle) and
    overload the reactor, which the crew must run and fix within 42 s.
  * Find a body and report it, or press the emergency button once per round.
    The station meets: 22 s of chat, then a 28 s vote. Most votes goes out the
    airlock, ties and skips eject nobody.
  * Crew win by finishing every repair or ejecting every saboteur. Saboteurs
    win once they equal the number of crew left.
  * Ghosts keep doing their repairs, so dying doesn't stall the task bar.
  * Bots navigate with a flow field over a 40 px walkable grid, cached per
    destination. Without it they walked straight into walls and the round
    could never progress.

BOTTLE FLIP — 53 GAMES (2026-12-13)
- 🆕 Bottle Flip (bottleflip.html): hold to charge, let go, land it standing up.
  * The water inside is the whole game. It sloshes to the bottom as the bottle
    spins and drags the rotation down with it, so a half-full bottle behaves
    nothing like a nearly empty one, and every level fills it differently.
  * Spin sweeps about two and a half whole turns across the power bar, so there
    are two or three powers per level that land upright and you can learn them.
    The live Spin readout in the HUD shows the rotations as it flies.
  * A bottle that lands close to upright rocks and settles rather than tipping
    over; the window narrows as the levels go on (1.05 rad down to 0.62).
  * 30 levels, generated from a seed: taller climbs, narrower ledges, and from
    level 10 some shelves slide back and forth. Platform types are tables,
    shelves, book stacks, crates and ledges, each drawn differently.
  * Chain landings raise the multiplier; one miss drops you to the floor and
    resets it. Levels completed are kept in localStorage bf_done.
  * Phone / Computer buttons in the corner, remembered in bf_mode.
- Three things worth remembering from building it:
  * The first tuning coupled distance and spin to one input, so every throw
    landed at roughly the same bad angle — 17 bot throws in a row missed. The
    fix was widening the spin range, not loosening the landing check.
  * A local `const win` inside land() shadowed the win() function, so finishing
    a level threw "win is not a function". Renamed to `tol`.
  * The room now paints across the whole viewport instead of only the 380x640
    play box, so there are no dead bars down the sides on a wide screen.

ART KIT — THE LOOK PASS, BATCH 1 (2026-12-16)
- 🆕 public/js/art.js, injected on every game page next to ui.js and juice.js.
  Shared canvas materials and lighting, so games stop being flat rectangles.
  Patterns render once into offscreen canvases and are reused, so a textured
  fill costs about the same as a fillRect.
  * Fills: ART.grain, ART.wood, ART.metal, ART.stone, ART.hatch — all return a
    CanvasPattern you set as fillStyle.
  * Shapes: ART.panel (lit top edge, shaded bottom, dark outline — the single
    biggest difference between "rectangle" and "object"), ART.drop (contact
    shadow), ART.glow.
  * Scene lighting: ART.vignette, ART.toplight, ART.stars (parallax layers),
    ART.ridges (layered hills/skyline), ART.tiles (grout + per-tile shade).
  * ART.text draws outlined HUD text that reads on any background.
  Every game falls back to its old drawing if ART is missing, so nothing breaks
  if the file fails to load.
- Three games reworked to use it:
  * Stack Up: night sky with three parallax star layers, a glowing moon with
    craters, and a three-layer city skyline with lit windows that scrolls as the
    tower climbs. Blocks are now crates with banding, rivets, a lit top face and
    a contact shadow.
  * Crate Crisis: walls are offset stone brick courses with mortar and a lit top
    edge; floors are grained tile. Crates got wood grain, horizontal planks and
    steel corner plates with rivets. Targets are lit sockets, not thin rings.
  * Void Runner: a cached nebula layer drifts behind three star layers, so deep
    space has colour. Enemies have a glow halo, a shaded hull and a dark
    outline. Power-ups are lit and bevelled.
- Worth remembering: the nebula is drawn twice to scroll seamlessly, which left
  a hard horizontal seam across the sky until the layer was faded to transparent
  at both ends with a destination-in gradient.

LOOK PASS, BATCH 2 (2026-12-16, later)
- Shared game chrome in juice.js. Every game draws its own art but they all
  share the HUD pills, the overlay card and the buttons — left plain, those are
  what made the whole site look templated. Now:
  * HUD pills are dark glass with an inner top highlight, a bottom shade line,
    a drop shadow and a blur behind them. HUD values glow in their own colour.
  * The overlay card has a layered edge, an inner blue glow, a fine dot texture
    over it and a 60px drop shadow, instead of a flat panel with a 1px border.
  * Buttons get a lit top lip and press into it.
- Slapshot: a brushed metal cabinet around the rink, the perforated air-hole
  grid a real table has, a specular sheen down the middle as if lit by a strip
  light, goal mouths that glow in team colours, and arena vignette lighting.
- Side Pocket: wood-grain rails with a lit cushion edge, felt with nap texture,
  the shadow the cushions cast onto the cloth, an overhead lamp pool, and
  pockets you can see into with a leather rim.

LOOK PASS, BATCH 3 (2026-12-16, night)
- Themed background and lighting on ten more games, all through art.js:
  Beat Lane (neon club haze, reflective floor, scanlines), Airlock (cold hull
  light + grain), Crypt Crawl (stone texture with warm torchlight), Orb Drop
  (starfield + nebula glow + vignette), Putt Panic (grass texture, warm
  daylight), Sinkhole (asphalt, overcast light), Last Line, Night Shift,
  Kart Clash (tarmac, vignette) and Trap Floor (tiled back wall).
- Two object passes, which is the part that actually stops a game looking flat:
  * Last Line: mown turf with stripes and scattered tufts; the path is a worn
    dirt track with dark shoulders and a dashed centre line, stroked WITH a
    stone pattern. The first attempt used globalCompositeOperation
    'source-atop' to paint the dirt inside the path and turned the entire
    field brown — strokeStyle accepts a CanvasPattern directly, so just stroke
    with it.
  * Night Shift: concrete slab floor with grime in the joints and yellow
    hazard striping round the bay; walls are ribbed steel containers with a lit
    top face, a rust wash and a dark outline instead of grey boxes. Pickups
    glow so they read in the dark.

RAMP RAGE REBUILT (2026-12-18)
Stefan pointed at /game/ramprage as the example of what still looked unfinished.
It was: flat blue sky, parallax hills hidden behind the terrain, a slab of brown
ground with a green line on top, and a red blob with two black circles for a car.
- Sky: a low sun with a glow, a horizon haze band, and two cloud layers rendered
  ONCE into a soft cached strip and scrolled. The first attempt stamped
  overlapping ellipses every frame and turned the sky into grey blobs; the
  second tiled the strip and left hard vertical seams, fixed by fading both ends
  with a destination-in gradient (the same fix the Void Runner nebula needed).
- Hills: the ridges were drawn at vh*0.62, which is below the terrain line, so
  they were never visible. Raised to vh*0.30 and given aerial perspective —
  hazy blue far, dark green near — plus a scrubby tree line on the closest one.
- Ground: rock texture clipped to each run, horizontal strata lines, and a grass
  cap of three strokes (dark edge, body, lit top) with tufts standing off it.
- Car: tyres have tread blocks, dished rims with spokes and a hub nut; the body
  has a lit top panel, a shaded sill, a cabin with a reflective windscreen
  streak, a glowing headlight, a tail light and an exhaust.
- Spinner: bolted post and a hazard-striped arm. Stars glow. Scene vignette.

SLICE STORM — 54 GAMES (2026-12-18)
- 🆕 Slice Storm (slicestorm.html): drag to cut fruit, gems and crates out of
  the air. The score is in the chains — three or more in one stroke raises the
  multiplier, and it lapses if you stop swinging. Red barrels cost a life, so a
  wild swipe through a busy screen is usually a mistake. Crates take two cuts.
  * Hit detection is point-to-segment against the swipe, not the cursor
    position, so a fast flick still connects with everything it crossed.
  * SIX UPGRADES bought with gem coins, saved in localStorage ss_save:
    longer blade (reach), wider combo window, faster slow-motion meter, gem
    value, clean-cut double-score chance, and extra starting lives. The shop
    opens before the first run and again after every game over.
  * Endless waves: 8 + 3n objects a wave, spawn rate tightening and the barrel
    share climbing with the wave number. Clearing one pays a coin bonus.
  * Slow motion is a meter you charge by slicing and spend with a button.
  * Built on art.js from the start: timber dojo wall with lantern glow and
    grain, glossy fruit with specular highlights, wood-grain crates, a bomb
    with a lit fuse, and a two-pass blade trail.

CRAFT LAB — 55 GAMES (2026-12-18)
- 🆕 Craft Lab (craftlab.html + io-craft.js + public/js/craft.js, room kind
  'craft'): start with water, fire, earth, air, energy and time, combine any
  two, keep going. Original game — not a copy of anyone's; the element-mixing
  idea is older than any one version of it.
- public/js/craft.js is shared by the browser AND the server (plain
  module.exports + window global), so both sides always agree on what a pair
  makes.
  * 202 hand-written core recipes cover the satisfying early tree: water+fire
    is steam, lava+water is obsidian, a sprout plus time is a tree.
  * Past that, names are COMPOSED from the character of the two inputs. Items
    are tagged into eight categories, each with its own adjective and noun
    pool, and a stable hash of the pair picks one of two forms: "Adj Noun"
    (Glacial Hollow) or "Noun of Noun" (Cradle of Embers). Always two or three
    readable words, and always the same answer for the same pair.
  * 17,387 distinct items verified reachable by exhaustive search.
- Three attempts to get there, worth remembering:
  1. Gluing the two input names together gave "Lake Water Water" and
     "Lightning Earthquake Earthquake Mountain" — word salad.
  2. Pools chosen strictly by category read well but capped at 4,115 items,
     because every composed item fell into the same category.
  3. Deriving category from the item's last word lifted it to 8,444, still
     only a quarter of the 33,012 theoretical names. Letting one pair in four
     draw from a hash-chosen pool instead opened the rest: 17,387.
- Shared labs (up to 10): every discovery appears on everyone's board at once,
  and the first person to a thing is credited with it, which is what the lab
  board ranks. Discoveries carry the finder's key, not their nickname — guests
  have no nickname, so name matching credited nobody.
- Solo progress saves to localStorage cl_save.

IMPOSSIBLE FORM — 56 GAMES (2026-12-18)
- 🆕 Impossible Form (impossibleform.html): one text box, 25 rules revealed one
  at a time, and every rule you have passed must still hold. Original content —
  the escalating-rules format is the idea, the rules themselves are mine.
- Building it turned up three ways it was literally unwinnable, all found by
  running a solver against the rule set rather than by playing it:
  1. Rule 9 asked for TODAY'S day of the week. On a Tuesday or a Wednesday that
     forces an "e" into the answer, which rule 24 bans. Unwinnable two days in
     seven. Now any day of the week will do.
  2. Rule 14 capped every letter at four uses. The required words alone —
     March, Mars, Sunday, play2d, piano — already force seven a's. Raised to
     eight.
  3. The element rule invites "C Carbon", but C is also a Roman numeral, so it
     silently multiplied rule 11's product by 100. The hint now warns about it.
- A valid 111-character answer exists and is checked in: the dev panel can
  paste it, and an automated run confirms the form reaches FORM ACCEPTED.
- The nastiest rules interact on purpose: exactly twice as many vowels as
  digits, the answer must contain its own character count, the digits must add
  up to 25, and no letter E. Solving it means space-padding to hit a length
  whose own digits keep the sum right.

SPEND IT + HARD CHOICES — 58 GAMES (2026-12-18)
- 🆕 Spend It (spendit.html): you inherit 250 billion and may not keep a penny.
  38 things from a $4 coffee to a $130bn protected rainforest. The prices were
  checked so that exactly zero is actually reachable — a greedy run from the
  top down lands on 0 with nothing left over. Right-click buys ten.
- 🆕 Hard Choices (hardchoices.html): 20 dilemmas, two options, and REAL
  percentages. The bars show how everyone who has played actually voted.
  * New server bits: HUB.poll(qid, pick) keeps tallies in data/hub.json next to
    the rest of the hub data, so percentages survive a restart, exposed as
    POST /api/poll and /api/polls. Question ids are validated against
    /^[a-z0-9_-]+$/ so a crafted id cannot create junk keys.
  * Scoring rewards the unpopular side: the further below 50% your pick, the
    more it is worth.

ZOOM OUT — 59 GAMES (2026-12-20)
- 🆕 Zoom Out (zoomout.html): one continuous zoom from a proton (10^-15 m) to
  the observable universe (10^27 m), 42 objects, each drawn procedurally at
  its true size relative to every other. Click each to read about it.
- Bugs found and fixed while building it, all worth remembering:
  * dk(colour, factor) brightened past 255, giving a THREE-digit hex channel
    and a malformed colour string. addColorStop threw on it, and the render
    loop's try/catch swallowed the throw — so the cat drew its tail and legs
    and then silently stopped halfway. dk() now clamps 0-255, and a failed
    draw logs the object name once instead of vanishing. If a shape is half
    drawn and there is no error, look for a swallowed throw.
  * Anything much larger than the viewport degenerated into flat colour: the
    DNA helix at 2.5x screen width rendered its rungs as grey slabs, and the
    car's dark cabin filled the screen as a black mass behind the human.
    Objects are now culled past 1.75x and faded from 1.12x.
  * Every stroke width goes through LW(), capped at 13px — an unclamped
    r*0.05 becomes a 70px bar once r is in the thousands.
  * Unit names carry an explicit plural, because appending 's' to
    "thousand light years" produced "thousand light yearss".
  * Offsets that spread objects apart pushed a screen-filling object off the
    edge; offs() now clamps the offset to zero as the object grows.
