'use strict';
// play2d hub data: games list, dev notes, comments, likes and play counts.
// Everything lives in data/hub.json next to the server.
const fs=require('fs'),path=require('path'),crypto=require('crypto');

const GAMES=[{
 id:'storm-island',title:'Storm Island Royale',play:'/play/storm-island',file:'index.html',thumb:'/thumbs/storm-island.jpg',
 tags:['Battle royale','Multiplayer','Shooter','Building'],
 short:'Drop on the island, loot weapons, build walls and be the last one standing.',
 desc:'Storm Island Royale is a top-down battle royale. Jump out of the blimp, grab weapons from chests and caves, break things for materials and build walls to protect yourself. The storm keeps shrinking, so keep moving. Play solo, duos or squads, team up with friends in a party with a code, or jump into a public match. Bots fill empty spots so there is always a full match.',
 controls:[['WASD','Move'],['Mouse','Aim and shoot'],['Right mouse','Aim down sights'],['Shift','Sprint'],['Space','Jump / glide'],['1–5','Switch items'],['F','Axe'],['Q','Build mode'],['E','Interact'],['R','Reload'],['G','Grenade'],['M','Big map']],
 players:'1–16 players + bots',added:'2026-12-03'},{
 id:'snake',title:'Snake',play:'/play/snake',file:'snake.html',thumb:'/thumbs/snake.jpg',scores:true,modes:[['classic','Classic'],['nowalls','No Walls'],['speed','Speed'],['maze','Maze'],['time','Time Attack']],
 tags:['Classic','Arcade','Multiplayer','Mobile'],
 short:'The classic snake game: eat apples, grow longer and beat your high score.',
 desc:'Guide the snake to the apples and grow as long as you can without crashing. Pick a mode: Classic, No Walls (wrap around the edges), Speed, Maze (rocks in the way) or Time Attack (60 seconds). Golden apples are worth 5 points but vanish fast. Or go Online and battle other snakes in a shared arena: cut them off and eat what they leave behind! Log in to put your best scores on the leaderboards.',
 controls:[['Arrows / WASD','Turn'],['Swipe','Turn (phone)'],['Space','Pause']],
 players:'1 player or online arena',added:'2026-12-03'},{
 id:'blocks',title:'Blockfall',play:'/play/blocks',file:'blocks.html',thumb:'/thumbs/blocks.jpg',scores:true,modes:[['marathon','Marathon']],
 tags:['Puzzle','Multiplayer','Classic','Mobile'],
 short:'Stack falling blocks, clear lines and bury your friends in junk rows online.',
 desc:'Rotate and drop the falling blocks to complete full lines. Marathon speeds up every 10 lines, Sprint 40 is a race against the clock, and Versus puts you online against up to 3 other players: clear two or more lines at once to send junk rows to your opponents. Hold a piece for later, watch the next pieces coming, and chain combos for bigger attacks. Bots fill in when nobody else is online.',
 controls:[['← →','Move'],['↓','Soft drop'],['Space','Hard drop'],['↑ / X','Rotate'],['Z','Rotate left'],['C / Shift','Hold'],['Tap / swipe','Phone controls']],
 players:'1 player or 2–4 online',added:'2026-12-04'},{
 id:'climb',title:'Sky Climb',play:'/play/climb',file:'climb.html',thumb:'/thumbs/climb.jpg',scores:true,modes:[['classic','No Checkpoints'],['casual','Checkpoints']],
 tags:['Platformer','Hard','Multiplayer','Mobile'],
 short:'Climb a 1400 m tower of floating junk from the city to space. Don\'t fall!',
 desc:'Jump your way up a giant tower of floating junk: rooftops, shipping containers, clouds, floating islands and asteroids, all the way to space. Watch out for moving platforms, bounce pads, crumbling blocks and slippery ice. In No Checkpoints mode one wrong jump can send you all the way back down; Checkpoints mode saves your spot at every new zone. Your climb is saved when you leave, and your best height goes on the leaderboard. Or pick Online to climb the same tower live with other players, see who gets highest, and push your friends off the ledges!',
 controls:[['A D / ← →','Move'],['Space / W / ↑','Jump (hold for higher)'],['Esc','Menu'],['Buttons','Phone controls']],
 players:'1 player or online',added:'2026-12-04'},{
 id:'race',title:'Turbo Laps',play:'/play/race',file:'race.html',thumb:'/thumbs/race.jpg',scores:true,lower:true,fmt:'time',modes:[['sunny','Sunny Park'],['canyon','Canyon Run'],['night','Neon City']],
 tags:['Racing','Multiplayer','Drift','Mobile'],
 short:'Top-down arcade racing: drift, fill your nitro and race your friends online.',
 desc:'Race 5 rival cars over 3 laps on three tracks: the easy Sunny Park, the twisty Canyon Run and the tight streets of Neon City at night. Drift through the corners to fill your nitro, then fire it on the straights. Stay on the road, because the grass slows you right down. In Time Trial you race your own ghost from your best lap, and your best lap times go on the leaderboards. Go Online to race up to 5 other players: Quick Match finds a race, or create a room and share the code with friends. Bots fill the empty spots. Win coins in every race and spend them on car skins in the Garage. Your coins are shared with every play2d game when you log in.',
 controls:[['W / ↑','Gas'],['S / ↓','Brake / reverse'],['A D / ← →','Steer'],['Space','Drift'],['Shift / N','Nitro'],['R','Back on track'],['Buttons','Phone controls (auto gas)']],
 players:'1 player or up to 6 online',added:'2026-12-04'},{
 id:'voidrunner',title:'Void Runner',play:'/play/voidrunner',file:'voidrunner.html',thumb:'/thumbs/voidrunner.jpg',scores:true,max:5000000,modes:[['endless','Endless waves']],
 tags:['Shooter','Arcade','Bullet Hell','Mobile'],
 short:'A bullet-hell space shooter where only the tiny dot in the middle of your ship can be hit.',
 desc:'Waves of ships pour down the screen and fill it with patterns you have to read and thread. Your hitbox is the small white dot at the centre of the hull, not the hull itself, so gaps that look impossible are usually not. Firing is automatic; your job is entirely about where you are. Drops give you a spread gun, a piercing laser, a shield or another bomb, and bombs clear every bullet on screen when it all goes wrong. Clear a wave without being hit for a perfect bonus, and every fifth wave sends a boss.',
 controls:[['Mouse','Move the ship'],['WASD','Move'],['Space','Bomb'],['Drag','Phone controls'],['Double tap','Bomb (phone)']],
 players:'1 player',added:'2026-12-10'},{
 id:'deckoffate',title:'Deck of Fate',play:'/play/deckoffate',file:'deckoffate.html',thumb:'/thumbs/deckoffate.jpg',scores:true,max:5000000,modes:[['run','Run']],
 tags:['Cards','Roguelike','Strategy','Turn-based','Mobile'],
 short:'A roguelike deckbuilder. Fight up the ladder, take a new card after every win, die and start again smarter.',
 desc:'You start with a plain deck of strikes and blocks, and every fight you win lets you add one of three new cards. Energy limits what you can play each turn, so the skill is in knowing which cards to take and, just as importantly, which to leave. Enemies telegraph exactly what they are about to do, so every turn is a solvable puzzle rather than a guess: block the big hit, take the small one, and spend the difference on damage. Potions and relics drop as you climb. Fifteen floors, a boss every fifth, and your deck is thrown away when you die.',
 controls:[['Click a card','Play it'],['Click End turn','Pass'],['Tap','Phone controls']],
 players:'1 player',added:'2026-12-10'},{
 id:'spendit',title:'Spend It',play:'/play/spendit',file:'spendit.html',thumb:'/thumbs/spendit.jpg',scores:true,max:200000,modes:[['solo','Solo']],
 tags:['Casual','Idle & Chill','Funny'],
 short:'You have inherited 250 billion and you are not allowed to keep any of it.',
 desc:'A relative you never met has left you two hundred and fifty billion dollars, on one condition: you cannot keep a penny of it. Thirty eight things to buy, from a four dollar coffee up to a protected rainforest at a hundred and thirty billion, and you buy as many of each as you like. The running balance sits at the top and turns gold when you are close. Getting it to exactly zero is possible \u2014 the prices were chosen so it is \u2014 and that is the real goal. Right-click a buy button to take ten at a time.',
 controls:[['Click','Buy or sell one'],['Right-click','Buy ten']],
 players:'1 player',added:'2026-12-18'},{
 id:'hardchoices',title:'Hard Choices',play:'/play/hardchoices',file:'hardchoices.html',thumb:'/thumbs/hardchoices.jpg',scores:true,max:200000,modes:[['solo','Solo']],
 tags:['Casual','Brain','Funny','Social'],
 short:'Twenty dilemmas with no good answer, and the real percentage of players who agreed.',
 desc:'A tram, a lever, and a man in a helmet. Ten million pounds that costs a stranger the same. The date of your own death, or everyone else\u2019s. Twenty dilemmas, two options each, and no right answer to any of them. The moment you pick, the bars fill in with how everyone else who has played voted \u2014 these are real counts kept on the server, not invented numbers, so they shift as more people play. Landing on the unpopular side is worth more, because somebody has to be the person who chose it. At the end you get your answers back with how alone you were on each one.',
 controls:[['Click','Choose a side']],
 players:'1 player, counted against everyone',added:'2026-12-18'},{
 id:'zoomout',title:'Zoom Out',play:'/play/zoomout',file:'zoomout.html',thumb:'/thumbs/zoomout.jpg',scores:true,max:200000,modes:[['solo','Solo']],
 tags:['Casual','Brain','Idle & Chill'],
 short:'Scroll from a proton to the edge of the universe. Forty two orders of magnitude, one continuous zoom.',
 desc:'Start at a single proton, a femtometre across, and scroll outward. Atoms, then DNA, then a bacterium, a human, a whale, a mountain, the Earth, the Sun, the solar system, the Milky Way, and eventually the whole observable universe at ninety three billion light years. Nothing is a photograph \u2014 every one of the 42 objects is drawn as you reach it, at its true size relative to everything else, so the gaps between them are real. Click each one as you pass to read what it is and find all 42. The scale readout at the bottom tells you exactly where you are the entire way down.',
 controls:[['Scroll / drag','Zoom in and out'],['Pinch','Zoom on a phone'],['Click','Read about a thing'],['\u2191 \u2193','Zoom with the keyboard']],
 players:'1 player',added:'2026-12-20'},{
 id:'impossibleform',title:'Impossible Form',play:'/play/impossibleform',file:'impossibleform.html',thumb:'/thumbs/impossibleform.jpg',scores:true,max:200000,modes:[['solo','Solo']],
 tags:['Puzzle','Word','Casual','Brain'],
 short:'A text box with one rule. Satisfy it and another appears. Then another.',
 desc:'It starts by asking for six characters. Then it wants a number. Then a capital letter, a month, a planet, a chemical symbol followed by its full name. Twenty five rules in total, and every rule you have already passed still has to hold, which is where it turns nasty \u2014 rule seventeen wants exactly twice as many vowels as digits, rule twenty wants the answer to contain its own character count, and rule twenty four bans the letter E, which means going back and rewriting almost everything you have written so far. It is solvable: a valid answer exists at 111 characters and the game was checked against it. Scored on how fast you get there.',
 controls:[['Type','That is the whole game']],
 players:'1 player',added:'2026-12-18'},{
 id:'craftlab',title:'Craft Lab',play:'/play/craftlab',file:'craftlab.html',thumb:'/thumbs/craftlab.jpg',scores:true,max:200000,modes:[['solo','Solo'],['online','Shared lab']],
 tags:['Puzzle','Idle & Chill','Multiplayer','Discovery'],
 short:'Six elements to start. Combine any two and keep going \u2014 there are over 17,000 things to find.',
 desc:'You begin with water, fire, earth, air, energy and time. Put any two together and you get a third thing, which you can then combine with everything else. The early tree is hand written, so water and fire really do make steam, lava and water make obsidian, and a seed left alone for long enough becomes a tree. Past that the lab composes names itself from the character of what you fed it, so deeper runs turn up things like Glacial Hollow, Clockwork Sigil and Cradle of Embers. Seventeen thousand distinct items are reachable and the same pair always gives the same result, so discoveries are worth sharing. A shared lab puts up to ten people on one board: every discovery appears for everyone, and whoever reaches a thing first is credited with it, which is what the lab board ranks. Solo progress is saved in your browser.',
 controls:[['Click','Pick two items'],['Search','Filter your discoveries']],
 players:'1 player, or up to 10 in a shared lab',added:'2026-12-18'},{
 id:'slicestorm',title:'Slice Storm',play:'/play/slicestorm',file:'slicestorm.html',thumb:'/thumbs/slicestorm.jpg',scores:true,max:2000000,modes:[['waves','Endless waves']],
 tags:['Casual','Action','Arcade','Mobile'],
 short:'Drag to slice what flies up. Three in one stroke and the multiplier climbs.',
 desc:'Fruit, gems and crates come up off the bottom of the screen and you cut them out of the air with a drag. One at a time is fine; catching three or more in a single stroke is where the score is, because the multiplier climbs with every slice in the chain and lapses if you stop swinging. Red barrels go up with the rest and cost you a life, so a wild swipe through a crowded screen is rarely worth it. Crates take two cuts. Gems pay coins, and coins buy upgrades between runs: a longer blade, a wider combo window, a faster slow-motion meter, better gem value, a chance of double-scoring clean cuts, and extra lives. The waves get busier and the barrel count climbs, so the later ones are about picking your stroke rather than flailing.',
 controls:[['Drag','Slice'],['Slow time','Spend the meter'],['Touch','Phone controls']],
 players:'1 player',added:'2026-12-18'},{
 id:'bottleflip',title:'Bottle Flip',play:'/play/bottleflip',file:'bottleflip.html',thumb:'/thumbs/bottleflip.jpg',scores:true,max:500000,modes:[['levels','Levels']],
 tags:['Casual','Physics','Puzzle','Mobile'],
 short:'Hold, let go, and hope it lands standing up. Thirty rooms of shelves to clear.',
 desc:'Hold to charge your throw, let go, and the bottle tumbles through the air. It only counts if it comes down standing up. The water inside is the whole game: it sloshes to the bottom as the bottle spins and drags the rotation down with it, so a half-full bottle behaves nothing like a nearly empty one, and every level fills it to a different level. Land on the table, then the shelf above it, then the stack of books above that, and keep climbing. Each landing in a row raises the multiplier, and one miss drops you back to the bottom and resets the chain. Thirty rooms, getting taller, with narrower ledges and shelves that slide back and forth once you are deep enough. One button on a phone, the space bar on a computer.',
 controls:[['Hold Space','Charge and throw'],['Hold anywhere','Phone controls']],
 players:'1 player',added:'2026-12-13'},{
 id:'airlock',title:'Airlock',play:'/play/airlock',file:'airlock.html',thumb:'/thumbs/airlock.jpg',scores:true,max:500000,modes:[['online','Online rooms']],
 tags:['Multiplayer','Party','Social','io'],
 short:'A station crew with a saboteur hidden among them. Finish the repairs, or pick them off.',
 desc:'Four to ten players wake up on a station that is falling apart, and one or two of them are quietly making it worse. The crew walk the decks finishing repairs \u2014 wiring, coolant, keypads \u2014 and a shared bar fills as the work gets done. The saboteurs look exactly like everyone else, and they kill on a cooldown, cut the lights so nobody can see past their own torch, and overload the reactor to force the crew to drop everything and run. Find a body and report it, or slam the emergency button, and the station meets: everyone argues in chat, then votes, and whoever gets the most votes goes out the airlock. The crew win by finishing every repair or ejecting every saboteur. The saboteurs win when there are as many of them left as there are crew. Quick play fills the empty seats with bots, or make a crew and send the four-letter code to your friends.',
 controls:[['WASD','Move'],['Space','Use a station'],['Q','Kill (saboteur)'],['R','Report a body'],['Stick','Phone controls']],
 players:'4\u201310 players online',added:'2026-12-12'},{
 id:'trivianight',title:'Trivia Night',play:'/play/trivianight',file:'trivianight.html',thumb:'/thumbs/trivianight.jpg',scores:true,max:500000,modes:[['online','Online rooms']],
 tags:['Trivia','Party','Multiplayer','io'],
 short:'Live quiz against everyone else in the room. The faster you answer, the more it scores.',
 desc:'Everybody gets the same question at the same time and fifteen seconds to answer. Points scale with how quickly you lock in, so a confident answer in three seconds beats a cautious one in twelve, and a wrong answer scores nothing at all. Ten questions across general knowledge, science, geography, history, games and film, then the room gets a final scoreboard. Quick play drops you into a public room with bots filling the empty seats, or make a private room and send the four-letter code to your friends.',
 controls:[['Click an answer','Lock it in'],['Tap','Phone controls']],
 players:'2–8 players online',added:'2026-12-10'},{
 id:'cryptcrawl',title:'Crypt Crawl',play:'/play/cryptcrawl',file:'cryptcrawl.html',thumb:'/thumbs/cryptcrawl.jpg',scores:true,max:5000000,modes:[['run','Run']],
 tags:['Roguelike','Action','Dungeon','Mobile'],
 short:'A top-down dungeon that rebuilds itself every run. Loot, levels, and no second chances.',
 desc:'Fight your way down through a crypt that is laid out differently every time you enter it. Swing your weapon, dodge, and clear a room to open its doors. Chests hand out better weapons, hearts and coins, and clearing floors levels you up so you pick more health, more damage or faster attacks. Enemies get meaner as you descend: shamblers, archers that keep their distance, bomb-throwers and, every third floor, something much bigger guarding the stairs. Death ends the run and sends you back to the entrance.',
 controls:[['WASD','Move'],['Mouse','Aim'],['Click','Attack'],['Space','Dodge roll'],['Sticks','Phone controls']],
 players:'1 player',added:'2026-12-10'},{
 id:'sidepocket',title:'Side Pocket',play:'/play/sidepocket',file:'sidepocket.html',thumb:'/thumbs/sidepocket.jpg',scores:true,max:500000,modes:[['solo','vs CPU'],['two','2 players']],
 tags:['Pool','Physics','2 Player','Skill','Mobile'],
 short:'Eight-ball pool with proper ball physics. Play the CPU or a friend on one device.',
 desc:'Classic eight-ball. Drag back from the cue ball to aim and set power, and a guide line shows where the cue ball goes and which way your target will travel. The first ball you pot decides whether you are on solids or stripes; sink all of yours and then the eight to win, but pot the eight early or scratch on it and you lose on the spot. The physics are the real game here: balls carry momentum, cushions take the edge off, and the difference between a good safety and handing the table over is a few degrees of angle.',
 controls:[['Drag back','Aim and set power'],['Release','Shoot'],['Drag','Phone controls']],
 players:'1–2 players',added:'2026-12-10'},{
 id:'slapshot',title:'Slapshot',play:'/play/slapshot',file:'slapshot.html',thumb:'/thumbs/slapshot.jpg',scores:true,max:20000,modes:[['solo','vs CPU'],['two','2 players']],
 tags:['Sports','2 Player','Arcade','Mobile'],
 short:'Air hockey. Two paddles, one puck, first to seven.',
 desc:'A full-speed air hockey table. Move your paddle with the mouse or your finger and the puck takes its speed from how fast you were moving when you hit it, so a flick at the right moment is worth far more than sitting in front of your own goal. Defending matters as much as attacking: the puck comes off the side cushions at speed and a rebound will beat you if you have drifted out of position. Play the CPU on three difficulties, or put the phone flat between two people and take a half each.',
 controls:[['Mouse / drag','Move your paddle'],['Bottom half','Blue'],['Top half','Red (2 players)'],['WASD','Red on a keyboard']],
 players:'1–2 players, one device',added:'2026-12-10'},{
 id:'beatlane',title:'Beat Lane',play:'/play/beatlane',file:'beatlane.html',thumb:'/thumbs/beatlane.jpg',scores:true,max:5000000,modes:[['songs','Tracks']],
 tags:['Rhythm','Music','Arcade','Mobile'],
 short:'Notes fall down four lanes. Hit them in time, keep the chain alive.',
 desc:'Four lanes, notes falling, and a judgement line at the bottom. Hit a note inside the window for a perfect, a bit outside for a good, and miss it entirely and your chain resets. Held notes have to be pressed and kept down until the tail clears. The tracks are generated in the browser rather than streamed, so the notes always sit exactly on the beat, and three difficulties change the density rather than the speed. Your accuracy percentage is shown at the end along with your longest chain.',
 controls:[['D F J K','The four lanes'],['Tap a lane','Phone controls']],
 players:'1 player',added:'2026-12-10'},{
 id:'cratecrisis',title:'Crate Crisis',play:'/play/cratecrisis',file:'cratecrisis.html',thumb:'/thumbs/cratecrisis.jpg',scores:true,lower:true,min:40,max:600000,modes:[['levels','40 levels']],
 tags:['Puzzle','Brain','Logic','Mobile'],
 short:'Push every crate onto a marker. One wrong shove and you start the room again.',
 desc:'You can push crates but never pull them, which is the whole game: shove a crate into a corner and the room is dead, even if nothing looks wrong yet. Forty hand-built rooms that start by teaching you the rule and end by punishing you for forgetting it. Unlimited undo means you can experiment freely, and your best move count per room is kept so you can go back and do it in fewer. Your score is the total number of moves across every room you have solved, so lower is better.',
 controls:[['Arrows / WASD','Move and push'],['U / Z','Undo'],['R','Restart the room'],['Swipe','Phone controls']],
 players:'1 player',added:'2026-12-10'},{
 id:'stackup',title:'Stack Up',play:'/play/stackup',file:'stackup.html',thumb:'/thumbs/stackup.jpg',scores:true,max:500000,modes:[['endless','Endless']],
 tags:['Arcade','One Button','Casual','Mobile'],
 short:'A block swings past, you tap to drop it. Anything hanging over the edge is lost forever.',
 desc:'One button, one rule: the overhang gets sliced off and the next block is that much narrower. Miss the tower completely and it is over. The twist is the perfect drop — land one within a few pixels of dead centre and you keep the full width, and chaining perfects actually grows the tower back wider than it was, which is the only way to survive past the first hundred. The background shifts colour as you climb, so you can see how high you got at a glance.',
 controls:[['Click / tap','Drop the block'],['Space','Drop']],
 players:'1 player',added:'2026-12-10'},{
 id:'hookline',title:'Hook & Line',play:'/play/hookline',file:'hookline.html',thumb:'/thumbs/hookline.jpg',scores:true,max:5000000,modes:[['career','Career']],
 tags:['Fishing','Relaxing','Upgrades','Mobile'],
 short:'Cast, time the catch, sell the fish, buy a better rod and go deeper.',
 desc:'Cast out and wait for a bite, then keep the fish inside a moving bar while it fights you — bigger fish pull harder and swim in less predictable patterns. What you land gets sold on the dock, and the money goes into a stronger line, a bigger reel, better bait and a boat that reaches deeper water where the rare fish live. There are twenty-four species across four depths, each worth keeping track of, and the collection is the real goal. Nothing here is on a timer; it is the quiet one in the library.',
 controls:[['Click / tap','Cast and hook'],['Hold','Reel in'],['Tap','Phone controls']],
 players:'1 player',added:'2026-12-10'},{
 id:'wordrush',title:'Word Rush',play:'/play/wordrush',file:'wordrush.html',thumb:'/thumbs/wordrush.jpg',scores:true,max:500000,modes:[['daily','Daily board']],
 tags:['Word','Puzzle','Daily','Brain','Mobile'],
 short:'Find every word you can in 90 seconds. A fresh board every day, the same one for everybody.',
 desc:'A four-by-four board of letters and ninety seconds on the clock. Drag across letters that touch — sideways, up, down or diagonally — to spell a word, and the longer the word the bigger the payout: three letters pay 100, eight letters pay 1600. The board is built from the date, so everyone in the world plays the same letters today and the leaderboard is a fair fight. When the clock runs out it shows you every word that was hiding in there, including the ones you missed. There is a random board too if you just want to keep playing.',
 controls:[['Drag','Spell a word across touching letters'],['Enter','Submit'],['Backspace','Step back a letter'],['Tap and drag','Phone controls']],
 players:'1 player',added:'2026-12-09'},{
 id:'fusion',title:'Fusion',play:'/play/fusion',file:'fusion.html',thumb:'/thumbs/fusion.jpg',scores:true,max:500000,modes:[['classic','Classic']],
 tags:['Puzzle','Numbers','Relaxing','Mobile'],
 short:'Slide the tiles, fuse matching numbers and chase the biggest tile you can build.',
 desc:'Slide every tile on the board in one direction. Two tiles with the same number fuse into one worth double, and a new tile appears after every move. It is simple to pick up and very hard to put down: the trick is keeping your biggest tile pinned in a corner and never making a move that breaks the row holding it there. Fill the board with no fusions left and the run ends. There is one undo if you need it, and a rewarded ad can clear your four smallest tiles once per run.',
 controls:[['← ↑ → ↓ / WASD','Slide'],['U','Undo one move'],['Swipe','Phone controls']],
 players:'1 player',added:'2026-12-09'},{
 id:'orbdrop',title:'Orb Drop',play:'/play/orbdrop',file:'orbdrop.html',thumb:'/thumbs/orbdrop.jpg',scores:true,max:500000,modes:[['classic','Classic']],
 tags:['Puzzle','Aim','Casual','Mobile'],
 short:'Fire orbs at the ceiling. Match three to pop them and bring down everything hanging below.',
 desc:'Aim with the mouse or your finger and fire orbs up at the cluster. Three or more touching the same colour pop together, and this is where the points are: anything left dangling with nothing holding it to the ceiling falls too, so a well-placed shot under a big overhang can clear half the board at once. The ceiling pushes down a fresh row every six shots and new colours join as you go. Let the orbs cross the red line and it is over. Clear the board completely for a 3000 point bonus and a fresh one.',
 controls:[['Mouse','Aim'],['Click / Space','Fire'],['← →','Fine aim'],['Drag and release','Phone controls']],
 players:'1 player',added:'2026-12-09'},{
 id:'puttpanic',title:'Putt Panic',play:'/play/puttpanic',file:'puttpanic.html',thumb:'/thumbs/puttpanic.jpg',scores:true,lower:true,min:18,max:600000,modes:[['classic','18 holes']],
 tags:['Golf','Physics','Skill','Mobile'],
 short:'Eighteen holes of physics mini golf. Fewest strokes wins.',
 desc:'Drag back from the ball to set your angle and power, let go, and watch the physics do the rest. Eighteen holes of ramps, walls, sand that kills your speed, bouncy bumpers that very much do not, and moving blockers that need timing rather than power. The ball has real momentum, so the fun is in the bank shots: most holes have a wall angle that turns an impossible line into a one-putt. Your score is total strokes across all eighteen, so lower is better and the leaderboard runs the other way up.',
 controls:[['Drag back','Aim and set power'],['Release','Putt'],['R','Replay the hole'],['Drag','Phone controls']],
 players:'1 player',added:'2026-12-09'},{
 id:'sinkhole',title:'Sinkhole',play:'/play/sinkhole',file:'sinkhole.html',thumb:'/thumbs/sinkhole.jpg',scores:true,max:500000,modes:[['classic','3 minutes']],
 tags:['io','Arcade','Growing','Mobile'],
 short:'You are a hole in the ground. Swallow benches, then cars, then whole buildings.',
 desc:'You start as a hole barely wide enough for a bin bag. Drive around town swallowing anything smaller than you are, and every item you take makes you a little wider, which opens up the next size class: bins and benches, then people and lamp posts, then cars, then market stalls, then whole buildings. Rival holes are doing the same thing, and a bigger hole can swallow a smaller one, so late game is a game of chicken. Three minutes on the clock and the widest hole wins.',
 controls:[['Mouse / WASD','Move the hole'],['Touch and drag','Phone controls']],
 players:'1 player vs 5 rivals',added:'2026-12-09'},{
 id:'lastline',title:'Last Line',play:'/play/lastline',file:'lastline.html',thumb:'/thumbs/lastline.jpg',scores:true,max:500000,modes:[['classic','20 waves']],
 tags:['Tower Defense','Strategy','Building','Mobile'],
 short:'Build turrets along the path and hold your base for twenty waves.',
 desc:'Enemies walk a fixed path from the gate to your base, and everything between them and it is whatever you build. Four turret types: the Gun is cheap and steady, the Frost slows everything in range without doing much damage, the Cannon hits a whole group at once but reloads slowly, and the Tesla chains lightning between targets. Each one upgrades twice. You spend between waves, so every round is a choice between a new turret and making an existing one hurt more. Twenty waves, each with more and tougher enemies, and a boss on the last one. Leaks cost you a life and you only have twenty.',
 controls:[['Click a spot','Place a turret'],['Click a turret','Upgrade or sell'],['Space','Send the next wave early for a bonus'],['Tap','Phone controls']],
 players:'1 player',added:'2026-12-09'},{
 id:'nightshift',title:'Night Shift',play:'/play/nightshift',file:'nightshift.html',thumb:'/thumbs/nightshift.jpg',scores:true,max:500000,modes:[['classic','Endless waves']],
 tags:['Shooter','Survival','Action','Mobile'],
 short:'Hold the building against the horde. Buy a better gun between waves, or regret it.',
 desc:'You are alone in a boarded-up building and the night keeps coming. Top-down twin-stick survival: aim with the mouse, hold to fire, and keep moving because standing still is how you get surrounded. Every wave is bigger and faster than the last, and three enemy types mix it up — walkers that shamble, runners that sprint, and brutes that take a whole magazine. Between waves you spend what you earned on a better gun, more health, faster reloads or barricades for the windows. There is no finish line, only the wave you finally do not survive.',
 controls:[['WASD','Move'],['Mouse','Aim'],['Hold click','Fire'],['R','Reload'],['Sticks','Phone controls']],
 players:'1 player',added:'2026-12-09'},{
 id:'scrapbrawl',title:'Scrap Brawl',play:'/play/scrapbrawl',file:'scrapbrawl.html',thumb:'/thumbs/scrapbrawl.jpg',scores:true,max:20000,modes:[['solo','vs CPU']],
 tags:['Fighting','2 Player','Party','Action','Mobile'],
 short:'Two to four fighters on one floating stage. Hit them until they fly off the edge.',
 desc:'A platform fighter for the sofa. There are no health bars — every hit raises the damage number over a fighter\'s head, and the higher it climbs the further the next hit sends them. Knock someone off the stage and they lose a life. Light attacks are fast and keep combos going, heavy attacks launch, and every fighter gets a double jump to scramble back from the edge. Crates drop a hammer, a blaster or a speed boost. Play two players on one keyboard, add CPU fighters to make up the numbers, or take on three of them yourself.',
 controls:[['WASD + G / H','Player 1 move, light, heavy'],['Arrows + , / .','Player 2'],['W / ↑ twice','Double jump'],['Buttons','Phone controls']],
 players:'1–4 players, one device',added:'2026-12-09'},{
 id:'pizzarush',title:'Pizza Rush',play:'/play/pizzarush',file:'pizzarush.html',thumb:'/thumbs/pizzarush.jpg',scores:true,max:5000000,modes:[['classic','Career']],
 tags:['Tycoon','Management','Idle','Mobile'],
 short:'Take the orders, build the pizzas, and turn one tiny counter into an empire.',
 desc:'Customers queue up, each wanting a pizza with particular toppings, and you build it by clicking: base, sauce, then the toppings they asked for, then into the oven. Get it right and they tip; get it wrong or keep them waiting and they walk out. The money goes back into the shop — a second oven so two pizzas cook at once, a prep cook who adds sauce for you, more tables so more customers fit, better ingredients that raise every price, and marketing that brings them in faster. Staff keep working while you are busy, so a well-built shop half-runs itself.',
 controls:[['Click','Build pizzas and buy upgrades'],['Tap','Phone controls']],
 players:'1 player',added:'2026-12-09'},{
 id:'scribble',title:'Scribble Night',play:'/play/scribble',file:'scribble.html',thumb:'/thumbs/scribble.jpg',scores:true,max:500000,modes:[['online','Online rooms']],
 tags:['Drawing','Party','Multiplayer','io'],
 short:'One player draws the word, everyone else races to guess it. Up to eight in a room.',
 desc:'Take turns drawing while everyone else types guesses. The drawer gets a word and sixty seconds; the rest of the room types what they think it is, and the earlier you get it the more you score — the drawer earns too, so a drawing nobody can read helps nobody. Correct guesses are hidden from the chat so you do not give it away, and near-misses are called out. Three rounds, then the room crowns a winner. Quick play drops you into a public room with bots filling the empty seats, or make a private room and send the four-letter code to your friends.',
 controls:[['Drag','Draw'],['Type','Guess'],['Click a colour','Change pen'],['Drag','Phone controls']],
 players:'2–8 players online',added:'2026-12-09'},{
 id:'trapfloor',title:'Trap Floor',play:'/play/trapfloor',file:'trapfloor.html',thumb:'/thumbs/trapfloor.jpg',scores:true,max:20000,modes:[['classic','12 rooms']],
 tags:['Platformer','Puzzle','Hard','Mobile'],
 short:'Twelve rooms, one exit each, and a floor that lies to you.',
 desc:'A precision platformer that cheats. The door is always in plain sight; getting there is the problem. Floors vanish the moment you step on them, spikes drop out of the ceiling as you pass under, blocks come down on your head and at least one exit is a painted-on fake. Every room teaches you its trick by killing you with it once, then you beat it. Twelve rooms, unlimited retries, and a score that rewards fewer deaths and a faster run.',
 controls:[['← → / A D','Move'],['Space / ↑ / W','Jump'],['R','Restart the room'],['Buttons','Phone controls']],
 players:'1 player',added:'2026-12-07'},{
 id:'kartclash',title:'Kart Clash',play:'/play/kartclash',file:'kartclash.html',thumb:'/thumbs/kartclash.jpg',scores:true,max:20000,modes:[['solo','Arena']],
 tags:['Racing','Shooter','Battle','Mobile'],
 short:'Eight karts, one arena, three lives each. Last kart rolling wins.',
 desc:'A top-down kart battle. Eight karts spawn in a walled arena with three lives apiece and two minutes on the clock. Crates drop rockets, mines, speed boosts, shields and a triple shot: grab one, line it up and knock a rival out. Rockets steer themselves a little, mines sit and wait, and a boosted kart can ram straight through someone. Pick your kart colour, then survive. Score comes from knockouts, lives left and the win.',
 controls:[['W / ↑','Gas'],['A D / ← →','Steer'],['S','Brake'],['Space','Fire weapon'],['Shift','Drop mine'],['Buttons','Phone controls (auto gas)']],
 players:'1 player vs 7 bots',added:'2026-12-07'},{
 id:'metrodash',title:'Metro Dash',play:'/play/metrodash',file:'metrodash.html',thumb:'/thumbs/metrodash.jpg',scores:true,max:500000,modes:[['endless','Endless run']],
 tags:['Arcade','Runner','Endless','Mobile'],
 short:'A 2D sprint along the metro line. Jump, double-jump and slide — and never stop.',
 desc:'A flat 2D endless runner along the metro line. The city scrolls past while you sprint: jump the orange hurdles, slide under the yellow gates, clear the gaps in the track and land on the carriage roofs to run along the top. You get a second jump in mid-air, and hurdles can be landed on as well as cleared, so there is always a way through if you read the line early enough. Coins are strung along the route and in arcs above it; magnets drag them in from a distance and a shield buys you one free mistake. The longer you run the faster it gets. Watch an ad once per run to carry on from where you crashed.',
 controls:[['Space / ↑ / W','Jump (press twice to double jump)'],['↓ / S','Slide, or drop fast in the air'],['Tap','Jump (phone)'],['Swipe up / down','Jump / slide (phone)']],
 players:'1 player',added:'2026-12-07'},{
 id:'cubeblast',title:'Cube Blast',play:'/play/cubeblast',file:'cubeblast.html',thumb:'/thumbs/cubeblast.jpg',scores:true,max:500000,modes:[['levels','Levels']],
 tags:['Puzzle','Casual','Relaxing','Mobile'],
 short:'Tap matching cubes to blast them and clear the colour goal before the moves run out.',
 desc:'A tap-to-blast colour puzzle. Any two or more touching cubes of the same colour pop when you tap them, and everything above drops into the gap. Each level sets a colour goal and a move limit, and both get tighter as you climb. Big blasts pay off: clear five at once for a rocket that wipes a row and column, seven for a bomb, and nine for a rainbow cube that removes every cube of one colour at once. Boosters chain into each other. Leftover moves turn into bonus points.',
 controls:[['Click / tap','Blast a group'],['Tap a booster','Set it off']],
 players:'1 player',added:'2026-12-07'},{
 id:'ramprage',title:'Ramp Rage',play:'/play/ramprage',file:'ramprage.html',thumb:'/thumbs/ramprage.jpg',scores:true,max:20000,modes:[['classic','10 courses']],
 tags:['Driving','Physics','Skill','Mobile'],
 short:'Ten physics obstacle courses. Keep the wheels down and the roof off the ground.',
 desc:'A physics driving test with a short temper. Ten courses of ramps, drops, bumps, gaps and spinning arms stand between you and the chequered flag, and your car tips over if you look at it wrong. On the ground it is all about throttle control; in the air the gas leans you backwards and the brake leans you forwards, so a jump is really a landing you have to set up early. Touch the ground with anything but a wheel and you restart the course. Fewer crashes and a faster run mean a higher score.',
 controls:[['→ / D / ↑','Gas'],['← / A / S','Brake & reverse'],['In the air','Gas leans back, brake leans forward'],['R','Restart the course'],['Buttons','Phone controls']],
 players:'1 player',added:'2026-12-07'},{
 id:'maze',title:'Byte Maze',play:'/play/maze',file:'maze.html',thumb:'/thumbs/maze.jpg',scores:true,max:1000000,modes:[['classic','High score']],
 tags:['Arcade','Maze','Classic','Mobile'],
 short:'Guide Byte the robot through the maze, grab every data bit and zap the bugs.',
 desc:'A maze chase with an original robot hero. Collect every data bit to clear the level, but watch out for the four bugs: each one hunts you in its own way. Grab a power cell to glitch them, then zap them for 200, 400, 800 and 1600 points. Bonus chips appear twice a level, the mazes and colours change as you go, and the bugs get faster. Extra life at 10,000 points.',
 controls:[['← ↑ → ↓ / WASD','Move'],['P / Esc','Pause'],['Swipe / arrow pad','Phone controls']],
 players:'1 player',added:'2026-12-04'},{
 id:'mines',title:'Minefield',play:'/play/mines',file:'mines.html',thumb:'/thumbs/mines.jpg',scores:true,lower:true,fmt:'time',min:100,modes:[['easy','Easy'],['medium','Medium'],['hard','Hard']],
 tags:['Puzzle','Logic','Classic','Mobile'],
 short:'The classic mine-finding puzzle: clear the field without digging up a mine.',
 desc:'Dig squares to clear the field. Each number tells you how many mines touch that square, so use logic to work out where they are and flag them. Your first dig is always safe. Pick Easy, Medium or Hard and race the clock: best times go on the leaderboard.',
 controls:[['Click','Dig'],['Right-click','Flag'],['Click a number','Clear around it'],['Long-press / 🚩','Flag on phones']],
 players:'1 player',added:'2026-12-04'},{
 id:'solitaire',title:'Solitaire',play:'/play/solitaire',file:'solitaire.html',thumb:'/thumbs/solitaire.jpg',scores:true,lower:true,fmt:'time',min:3000,modes:[['d1','Draw 1'],['d3','Draw 3']],
 tags:['Cards','Classic','Relaxing','Mobile'],
 short:'Classic Klondike solitaire with drag and drop, one-tap moves and undo.',
 desc:'Build the four foundations from Ace to King. In the seven columns, stack cards downwards in alternating colours, and only a King can fill an empty column. Tap a card to send it to the best spot, or drag it where you want. Draw 1 or Draw 3, unlimited undo, hints and auto finish. Your best times go on the leaderboard.',
 controls:[['Tap / click','Auto move'],['Drag','Move cards'],['↶','Undo'],['💡','Hint']],
 players:'1 player',added:'2026-12-04'},{
 id:'tictactoe',title:'Tic-Tac-Toe',play:'/play/tictactoe',file:'tictactoe.html',thumb:'/thumbs/tictactoe.jpg',
 tags:['Classic','2 player','Puzzle','Mobile'],
 short:'Three in a row! Play the bot on Easy, Medium or Unbeatable, or a friend.',
 desc:'Get three of your marks in a row to win. Play the bot on Easy, Medium or Unbeatable (it never loses, so can you get a draw?), or play a friend on the same screen. The scoreboard keeps count for every mode.',
 controls:[['Click / tap','Place your mark']],
 players:'1 player or 2 on one device',added:'2026-12-04'},{
 id:'island',title:'Sports Island',play:'/play/island',file:'island.html',thumb:'/thumbs/island.jpg',
 tags:['Party','Sports','Multiplayer','Mobile'],
 short:'Explore the island, win gold in 5 sports and play Party mode with friends online.',
 desc:'Walk around Sports Island, chat with the locals and take on five sports: Archery, a 100 m Sprint, Table Tennis, High Dive and Bowling. Win bronze, silver or gold in each, and five golds make you the Island Champion. Then try PARTY mode: up to 4 players roll the dice and race around a board on the island, landing on coin spaces and lucky spaces. After every round everyone battles in a minigame for coins, and 20 coins buys a trophy. Most trophies wins! Play online with Quick Match or a room code, or against bots.',
 controls:[['WASD / arrows','Walk'],['Space / E','Talk, play, roll the dice'],['Joystick + A','Phone controls']],
 players:'1 player or 2–4 in Party mode',added:'2026-12-04'},{
 id:'sumo',title:'Sumo Blobs',play:'/play/sumo',file:'sumo.html',thumb:'/thumbs/sumo.jpg',tags:['2 player','Action','Physics','Mobile'],
 short:'Push your rival blob off the shrinking ice platform. Dash to hit harder!',
 desc:'Two jelly blobs, one icy platform that keeps shrinking. Slide around, line up a dash and knock your rival into the freezing water. First to 3 wins. Play a friend on the same keyboard or phone, or take on the CPU.',
 controls:[['P1: WASD + Space','Move + dash'],['P2: Arrows + Enter','Move + dash'],['Phones','One pad at each end of the screen']],players:'1–2 players',added:'2026-12-04'},{
 id:'tanks',title:'Tank Duel',play:'/play/tanks',file:'tanks.html',thumb:'/thumbs/tanks.jpg',tags:['2 player','Shooter','Arcade','Mobile'],
 short:'Bouncing shells, one-hit knockouts. Outsmart your rival in a new maze every round.',
 desc:'Drive your tank through a fresh maze each round and fire shells that bounce off the walls. One hit and you are out, so watch out for your own ricochets! First to 5 wins. Two players on one device, or play the CPU.',
 controls:[['P1: W/S + A/D + Space','Drive, turn, fire'],['P2: ↑/↓ + ←/→ + Enter','Drive, turn, fire']],players:'1–2 players',added:'2026-12-04'},{
 id:'pillow',title:'Pillow Fight Tower',play:'/play/pillow',file:'pillow.html',thumb:'/thumbs/pillow.jpg',tags:['2 player','Platformer','Race','Mobile'],
 short:'Race up the tower and knock your rival off the ledges with pillows!',
 desc:'Both players climb the same tower at the same time. First to grab the trophy at the top wins the round, but you can throw pillows to knock your rival off the ledges. A new tower every round, first to 2 wins.',
 controls:[['P1: A/D + W + Space','Move, jump, pillow'],['P2: ←/→ + ↑ + Enter','Move, jump, pillow']],players:'1–2 players',added:'2026-12-04'},{
 id:'snowball',title:'Snowball Fort',play:'/play/snowball',file:'snowball.html',thumb:'/thumbs/snowball.jpg',tags:['2 player','Throwing','Winter','Mobile'],
 short:'Charge, throw, duck! A snowball fight behind crumbling snow walls.',
 desc:'Hold the button to charge your throw, let go to launch a snowball over to the other fort. Duck behind your wall to dodge, but every hit chips the wall away. Three hits and you lose the round. First to 3 wins.',
 controls:[['P1: A/D, S, Space','Move, duck, charge & throw'],['P2: ←/→, ↓, Enter','Move, duck, charge & throw']],players:'1–2 players',added:'2026-12-04'},{
 id:'potato',title:'Hot Potato',play:'/play/potato',file:'potato.html',thumb:'/thumbs/potato.jpg',tags:['2 player','Party','Reflex','Mobile'],
 short:'Type the arrows fast to throw the bomb back before it explodes!',
 desc:'The bomb is ticking and nobody knows when it will go off. Type your arrow combo to throw it back to your rival. One mistake and you start your combo again. The combos get longer as the game goes on. Whoever is holding it when it blows loses the round. First to 3 wins.',
 controls:[['P1: WASD','Type the arrows'],['P2: Arrow keys','Type the arrows']],players:'1–2 players',added:'2026-12-04'},{
 id:'coop',title:'Co-op Escape',play:'/play/coop',file:'coop.html',thumb:'/thumbs/coop.jpg',tags:['2 player','Co-op','Puzzle','Mobile'],
 short:'Hop jumps high, Bulk pushes boxes. Team up to open the doors and escape!',
 desc:'A co-op puzzle platformer for two. Hop is small and jumps high, Bulk is strong and pushes boxes. Press buttons, hold doors open with boxes and stand on each other to get both heroes to the exit. 5 levels. Play with a friend, or solo by swapping heroes.',
 controls:[['Hop: A/D + W','Move + jump'],['Bulk: ←/→ + ↑','Move + jump'],['Tab','Swap hero (solo)']],players:'1–2 players (co-op)',added:'2026-12-04'},{
 id:'reaction',title:'Reaction Duel',play:'/play/reaction',file:'reaction.html',thumb:'/thumbs/reaction.jpg',tags:['2 player','Reflex','Quick','Mobile'],
 short:'Wait for green… then TAP! Who has the fastest reflexes?',
 desc:'The screen is red: wait. The moment it turns green, hit your button. Fastest wins the point, but tap too early and you lose it. First to 4 wins. Great with a friend on one phone!',
 controls:[['P1','Space'],['P2','Enter']],players:'1–2 players',added:'2026-12-04'},{
 id:'brain',title:'Brain Lab',play:'/play/brain',file:'brain.html',thumb:'/thumbs/brain.jpg',scores:true,lowerModes:['reaction','aim'],fmtModes:{reaction:'ms',aim:'ms'},max:100000,
 modes:[['reaction','Reaction'],['aim','Aim'],['sequence','Sequence'],['number','Number'],['verbal','Verbal'],['chimp','Chimp'],['visual','Visual'],['typing','Typing']],
 tags:['Brain','Puzzle','Tests','Mobile'],
 short:'8 quick brain tests: reaction time, aim, memory, typing and more.',
 desc:'How fast and sharp is your brain? Take 8 quick tests: Reaction Time, Aim Trainer, Sequence Memory, Number Memory, Verbal Memory, Chimp Test, Visual Memory and Typing Speed. See your score compared with everyone else on the leaderboard for each test.',
 controls:[['Click / tap','Everything'],['Keyboard','Number Memory and Typing']],players:'1 player',added:'2026-12-04'},{
 id:'idle',title:'Gem Miner Idle',play:'/play/idle',file:'idle.html',thumb:'/thumbs/idle.jpg',scores:true,max:1000000,modes:[['level','Mine level'],['stars','Stars']],
 tags:['Idle','Clicker','Casual','Mobile'],
 short:'Tap the rock, hire helpers and build a gem empire that keeps mining while you\'re away.',
 desc:'Tap the giant rock to mine gems, then spend them on helpers who mine for you: Pickaxe Pals, Miners, Mine Carts, Drills, Dynamite Crews and all the way up to a Core Tap that pipes gems straight out of the planet. Buy upgrades to double their output, catch golden geodes for frenzies and super taps, and collect what your helpers mined while you were away (up to 8 hours). When things slow down, Rebirth for Stars: every Star makes everything mine 5% more, forever. Your mine level goes on the leaderboard.',
 controls:[['Click / tap the rock','Mine gems'],['Space','Mine gems'],['Click a helper','Hire it'],['Golden geode','Tap it for a bonus']],
 players:'1 player',added:'2026-12-05'},{
 id:'turf',title:'Turf Takeover',play:'/play/turf',file:'turf.html',thumb:'/thumbs/turf.jpg',scores:true,fmt:'pct',max:10000,
 tags:['io','Multiplayer','Strategy','Mobile'],
 short:'Draw loops to claim land, cut other players\' trails and take over the whole map.',
 desc:'Turf Takeover is an online territory game. Step out of your land and you leave a trail behind you. Make it back home and everything inside the loop becomes yours. But while you are out, anyone who touches your trail knocks you out, and if you cross your own trail you are out too. Cut other players to steal the map, bump them off your turf, and climb the live leaderboard. Quick Play drops you into a public room with other players and bots. Make a private room and send the code to your friends (or bring your party).',
 controls:[['Arrows / WASD','Turn'],['Swipe','Turn (phone)'],['Arrow pad','Turn (phone)']],
 players:'Online, up to 10 players + bots',added:'2026-12-05'},{
 id:'snakeio',title:'Noodle Arena',play:'/play/snakeio',file:'snakeio.html',thumb:'/thumbs/snakeio.jpg',scores:true,max:1000000,
 tags:['io','Multiplayer','Snake','Mobile'],
 short:'Grow the longest noodle in a glowing online arena. Make others crash into you!',
 desc:'Noodle Arena is an online snake battle. Steer your noodle toward your mouse (or your finger on a phone) and eat glowing food to grow. Boost to go twice as fast, but boosting costs length. If your head touches another noodle\'s body you pop into a pile of food, and the same goes for them: cut in front of other players to make them crash, then eat what they leave behind. Quick Play joins a public arena with other players and bots, or make a private room for your friends and party.',
 controls:[['Mouse','Steer'],['Click / Space','Boost'],['Touch','Steer (phone)'],['BOOST button','Boost (phone)']],
 players:'Online, up to 12 players + bots',added:'2026-12-05'},{
 id:'tankroyale',title:'Tank Royale',play:'/play/tankroyale',file:'tankroyale.html',thumb:'/thumbs/tankroyale.jpg',scores:true,max:100000,
 tags:['io','Multiplayer','Battle','Shooter','Mobile'],
 short:'12 tanks, bouncing shells and a closing ring. Be the last tank driving!',
 desc:'Tank Royale is an online battle royale with tanks. Twelve tanks drop into an arena full of walls. Your shells bounce off walls twice, so you can bank shots around corners (and hit yourself if you are careless). Blast crates open for power-ups: triple shot, speed, shields, repairs and mega shells. The ring keeps closing, so you can\'t hide forever. Knock out the other tanks and be the last one driving. Quick Play fills the arena with bots, or make a private room for your friends and party.',
 controls:[['WASD / arrows','Drive'],['Mouse','Aim'],['Click / Space','Fire'],['Left stick','Drive (phone)'],['Right stick','Aim and fire (phone)']],
 players:'Online, up to 12 players + bots',added:'2026-12-06'},{
 id:'pirates',title:'Pirate Royale',play:'/play/pirates',file:'pirates.html',thumb:'/thumbs/pirates.jpg',scores:true,max:100000,
 tags:['io','Multiplayer','Battle','Pirates','Mobile'],
 short:'Sail a pirate ship, fire broadsides and loot island chests. Last ship afloat wins!',
 desc:'Pirate Royale is an online naval battle. Ten pirate ships set sail on an ocean dotted with islands. Your cannons fire out of the sides of the ship, so you have to turn and line up a broadside to hit anyone. Sail up to island treasure chests to open them for upgrades: more cannons, a tougher hull, faster sails and longer range. Pick up floating barrels to repair. A storm closes in on the map, and ships caught outside take damage. Sink everyone else to rule the sea.',
 controls:[['WASD / arrows','Steer'],['Click','Fire on the side your mouse is on'],['Q / E','Fire left / right'],['Left stick','Steer (phone)'],['◀ FIRE / FIRE ▶','Fire each side (phone)']],
 players:'Online, up to 10 players + bots',added:'2026-12-06'},{
 id:'gemrush',title:'Gem Rush',play:'/play/gemrush',file:'gemrush.html',thumb:'/thumbs/gemrush.jpg',scores:true,max:100000,
 tags:['io','Multiplayer','Team','Shooter','Mobile'],
 short:'3 vs 3 hero battle. Grab 10 gems from the mine and hold them for 15 seconds!',
 desc:'Gem Rush is a 3 vs 3 online hero battle. Gems pop out of the mine in the middle of the arena. When your team carries 10 gems, a 15 second countdown starts, and if you hold on until it ends, you win. But anyone who gets knocked out drops every gem they carry, so the other team will come for your gem carrier. Pick a hero: the Blaster (3-shot bursts, rocket barrage super), the Brawler (tough shotgun fighter with a smashing dash) or the Sniper (huge range, piercing beam). Deal damage to charge your Super. Bots fill empty spots, and friends can join mid-match by taking over a bot.',
 controls:[['WASD','Move'],['Mouse','Aim'],['Click','Shoot'],['E / right-click','Super'],['Left stick','Move (phone)'],['Right stick','Aim, let go to shoot (tap = auto-aim)']],
 players:'Online 3 vs 3, bots fill empty spots',added:'2026-12-06'},{
 id:'extract',title:'Grab & Extract',play:'/play/extract',file:'extract.html',thumb:'/thumbs/extract.jpg',scores:true,max:1000000,
 tags:['io','Multiplayer','Shooter','Action','Mobile'],
 short:'Smash crates for loot, dodge guards and rival players, then escape to keep your bag!',
 desc:'Grab & Extract is an online loot-and-escape game. You and up to seven other raiders drop into a guarded compound. Shoot crates open for coins, gems and rare relics, and grab med kits to heal. Guards patrol with flashlights and open fire when they see you, and other raiders will happily take your bag. After 55 seconds two exits open, and later the other two. Stand on an open exit for 4 seconds to escape and keep everything in your bag. If you go down, you drop it all. The leaderboard keeps your best escape, and your stash grows with every run.',
 controls:[['WASD','Move'],['Mouse','Aim'],['Hold click','Shoot'],['Left stick','Move (phone)'],['Right stick','Aim and shoot (phone)']],
 players:'Online, up to 8 players + bots',added:'2026-12-06'},{
 id:'wobble',title:'Wobble Royale',play:'/play/wobble',file:'wobble.html',thumb:'/thumbs/wobble.jpg',scores:true,max:1000,
 tags:['io','Multiplayer','Party','Physics','Mobile'],
 short:'20 wobbly players, 3 silly rounds, one crown. Race, survive and be the last one standing!',
 desc:'Wobble Royale is an online party elimination game for up to 20 players. Round 1 is a race through spinning bars, sliding pushers and bouncy bumpers, and only the fastest qualify. Round 2 is Falling Tiles: every tile drops a moment after you step on it, and there are two floors, so keep moving and don\'t fall through both! Round 3 is the Final on a shrinking spinning platform: the last one standing wins the crown. Dive to get a burst of speed, jump gaps or bump other players. Bots fill empty spots in every match.',
 controls:[['WASD / arrows','Run'],['Space','Dive'],['Left stick','Run (phone)'],['DIVE','Dive (phone)']],
 players:'Online, up to 20 players + bots',added:'2026-12-06'}];

const EARN_GAME=150,EARN_DAY=700;
const LOW=(g,m)=>!!(g.lower||(g.lowerModes&&g.lowerModes.includes(m)));
module.exports=function makeHub(dir,ACC,admins){
 fs.mkdirSync(dir,{recursive:true});
 const FILE=path.join(dir,'hub.json');
 let db={notes:[],comments:{},votes:{},plays:{},scores:{}};
 try{Object.assign(db,JSON.parse(fs.readFileSync(FILE,'utf8')))}catch(e){}
 db.scores=db.scores||{};
 let timer=null;
 function save(){if(timer)return;timer=setTimeout(()=>{timer=null;try{const tmp=FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(db));fs.renameSync(tmp,FILE)}catch(e){console.error('Could not save hub data:',e.message)}},400)}
 function flush(){if(timer){clearTimeout(timer);timer=null}try{fs.writeFileSync(FILE,JSON.stringify(db))}catch(e){}}
 const ADM=new Set((admins||[]).map(a=>String(a).toLowerCase()));
 const who=tok=>{const k=ACC.keyOfToken(tok);if(!k)return null;const name=ACC.nameOfKey(k);return{key:k,name,admin:ADM.has(String(name).toLowerCase())}};
 const id=()=>crypto.randomBytes(5).toString('hex');
 const clean=(s,n)=>String(s==null?'':s).replace(/\r/g,'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim().slice(0,n);
 const lastPost=new Map();
 const modeKey=(g,mode)=>g.modes&&g.modes.some(x=>x[0]===mode)&&mode!==g.modes[0][0]?g.id+':'+mode:g.id;

 function gameInfo(g,u){const v=db.votes[g.id]||{};let up=0,down=0;for(const x of Object.values(v))x>0?up++:down++;
  return Object.assign({},g,{plays:db.plays[g.id]||0,up,down,my:u?(v[u.key]||0):0,comments:(db.comments['g:'+g.id]||[]).length})}
 const playSeen=new Map();setInterval(()=>playSeen.clear(),3600e3).unref();

 const api={
  me(m,tok){const u=who(tok);return u?{user:{name:u.name,admin:u.admin}}:{user:null}},
  games(m,tok){const u=who(tok);return{games:GAMES.map(g=>gameInfo(g,u))}},
  game(m,tok){const g=GAMES.find(x=>x.id===m.id);if(!g)return{err:'Game not found'};return{game:gameInfo(g,who(tok))}},
  play(m,tok,ip){const g=GAMES.find(x=>x.id===m.id);if(!g)return{err:'Game not found'};const k=ip+'|'+g.id;if(!playSeen.has(k)){playSeen.set(k,1);db.plays[g.id]=(db.plays[g.id]||0)+1;save()}return{plays:db.plays[g.id]}},
  vote(m,tok){const u=who(tok);if(!u)return{err:'Log in to rate games'};const g=GAMES.find(x=>x.id===m.id);if(!g)return{err:'Game not found'};
   const v=db.votes[g.id]=db.votes[g.id]||{};const val=m.v>0?1:m.v<0?-1:0;if(val)v[u.key]=val;else delete v[u.key];save();return{game:gameInfo(g,u)}},
  comments(m,tok){const t=String(m.thread||'');if(!/^(g|n):[a-z0-9-]{1,40}$/.test(t))return{err:'Bad thread'};const u=who(tok);
   return{list:(db.comments[t]||[]).slice().reverse().slice(0,300).map(c=>({id:c.id,name:c.name,text:c.text,at:c.at,dev:!!c.dev,mine:!!u&&(c.key===u.key),canDel:!!u&&(c.key===u.key||u.admin)}))}},
  comment(m,tok){const u=who(tok);if(!u)return{err:'Log in to comment'};const t=String(m.thread||'');if(!/^(g|n):[a-z0-9-]{1,40}$/.test(t))return{err:'Bad thread'};
   if(t[0]==='g'&&!GAMES.some(g=>'g:'+g.id===t))return{err:'Game not found'};if(t[0]==='n'&&!db.notes.some(n=>'n:'+n.id===t))return{err:'Post not found'};
   const text=clean(m.text,600);if(text.length<2)return{err:'Write a little more'};
   if(ACC.flagsOf&&ACC.flagsOf(u.key).mute)return{err:'You are muted and can\'t post comments'};
   const last=lastPost.get(u.key)||0;if(!u.admin&&Date.now()-last<15000)return{err:'Wait a few seconds before posting again'};lastPost.set(u.key,Date.now());
   const list=db.comments[t]=db.comments[t]||[];list.push({id:id(),key:u.key,name:u.name,text,at:Date.now(),dev:u.admin});if(list.length>2000)list.splice(0,list.length-2000);save();return{ok:true}},
  delcomment(m,tok){const u=who(tok);if(!u)return{err:'Log in first'};const list=db.comments[String(m.thread||'')];if(!list)return{err:'Not found'};const i=list.findIndex(c=>c.id===m.id);if(i<0)return{err:'Not found'};
   if(list[i].key!==u.key&&!u.admin)return{err:'You can only delete your own comments'};list.splice(i,1);save();return{ok:true}},
  profile(m,tok){const k=String(m.name||'').trim().toLowerCase().slice(0,16);const pu=ACC.publicOf(k);if(!pu)return{err:'No player called "'+String(m.name||'').slice(0,16)+'"'};const u=who(tok);const pk=pu.name.toLowerCase();
   const bests=[];for(const g of GAMES){if(!g.scores)continue;const modes=g.modes?g.modes.map(x=>x[0]):[null];for(const md of modes){const t=db.scores[modeKey(g,md)];if(!t)continue;const th=t[pk],mine=u&&u.key!==pk&&t[u.key]?t[u.key].score:null;if(!th&&mine==null)continue;
     const lo=LOW(g,md);const rank=th?1+Object.values(t).filter(v=>lo?v.score<th.score:v.score>th.score).length:null;
     bests.push({id:g.id,title:g.title,mn:g.modes&&md?(g.modes.find(x=>x[0]===md)||[])[1]:null,mode:md,s:th?th.score:null,me:mine,rank,n:Object.keys(t).length,lo,fmt:(g.fmtModes&&md&&g.fmtModes[md])||g.fmt||null})}}
   bests.sort((a,b)=>(a.s==null)-(b.s==null)||(a.rank||1e9)-(b.rank||1e9));
   return{name:pu.name,since:pu.since,stats:pu.stats,bests,self:!!u&&u.key===pk,friend:!!u&&ACC.isFriend(u.key,pk),login:!!u}},
  scores(m,tok){const g=GAMES.find(x=>x.id===m.id&&x.scores);if(!g)return{err:'No leaderboard for this game'};const u=who(tok);const key=modeKey(g,m.mode);const all=Object.entries(db.scores[key]||{}).map(([k,v])=>({k,name:v.name,score:v.score,at:v.at})).sort((a,b)=>(LOW(g,m.mode)?a.score-b.score:b.score-a.score)||a.at-b.at);
   const i=u?all.findIndex(x=>x.k===u.key):-1;return{top:all.slice(0,10).map(x=>({name:x.name,score:x.score})),me:i>=0?{rank:i+1,score:all[i].score}:null,total:all.length,fmt:(g.fmtModes&&g.fmtModes[m.mode])||g.fmt||null}},
  score(m,tok){const u=who(tok);if(!u)return{err:'Log in to save scores'};const g=GAMES.find(x=>x.id===m.id&&x.scores);if(!g)return{err:'No leaderboard for this game'};const sc=Math.floor(+m.score);if(g.lower?!(sc>=(g.min||1000)&&sc<=600000):!(sc>0&&sc<=(g.max||5000)))return{err:'Bad score'};
   const key=modeKey(g,m.mode);const t=db.scores[key]=db.scores[key]||{};const old=t[u.key];const better=!old||(LOW(g,m.mode)?sc<old.score:sc>old.score);if(better){t[u.key]={name:u.name,score:sc,at:Date.now()};save()}
   const all=Object.values(t).sort((a,b)=>(LOW(g,m.mode)?a.score-b.score:b.score-a.score)||a.at-b.at);
   let earned=0,coins=null;
   try{
    const low=LOW(g,m.mode);
    let base=low?14:Math.max(4,Math.min(40,Math.round(sc/120)));
    if(better)base*=2;
    const dk=new Date().toISOString().slice(0,10);
    if(!db.earn||db.earn.day!==dk)db.earn={day:dk,u:{}};
    const ue=db.earn.u[u.key]=db.earn.u[u.key]||{tot:0,g:{}};
    const used=ue.g[m.id]||0;
    earned=Math.max(0,Math.min(base,EARN_GAME-used,EARN_DAY-ue.tot));
    if(earned>0){ue.g[m.id]=used+earned;ue.tot+=earned;coins=ACC.addCoins(u.key,earned);save()}
   }catch(e){earned=0}
   return{better,best:t[u.key].score,rank:all.findIndex(x=>x===t[u.key])+1,earned,coins}},
  notes(){return{notes:db.notes.slice().sort((a,b)=>b.at-a.at).map(n=>({id:n.id,title:n.title,tag:n.tag,at:n.at,author:n.author,preview:n.body.replace(/[#*`\[\]()_>-]/g,'').replace(/\s+/g,' ').slice(0,180),comments:(db.comments['n:'+n.id]||[]).length}))}},
  note(m){const n=db.notes.find(x=>x.id===m.id);return n?{note:n}:{err:'Post not found'}},
  savenote(m,tok){const u=who(tok);if(!u||!u.admin)return{err:'Only the site admin can post dev notes'};const title=clean(m.title,120),body=clean(m.body,20000),tag=['Update','Patch','News','Event'].includes(m.tag)?m.tag:'Update';
   if(!title||!body)return{err:'Add a title and some text'};let n=m.id&&db.notes.find(x=>x.id===m.id);
   if(n){n.title=title;n.body=body;n.tag=tag;n.edited=Date.now()}else{n={id:id(),title,body,tag,at:Date.now(),author:u.name};db.notes.push(n)}save();return{note:n}},
  delnote(m,tok){const u=who(tok);if(!u||!u.admin)return{err:'Only the site admin can delete dev notes'};const i=db.notes.findIndex(x=>x.id===m.id);if(i<0)return{err:'Post not found'};const n=db.notes.splice(i,1)[0];delete db.comments['n:'+n.id];save();return{ok:true}},
 };
 function adminStats(){let comments=0;for(const l of Object.values(db.comments))comments+=l.length;
  return{games:GAMES.map(g=>{const v=db.votes[g.id]||{};let up=0,down=0;for(const x of Object.values(v))x>0?up++:down++;let sc=0;for(const [k,t] of Object.entries(db.scores))if(k===g.id||k.startsWith(g.id+':'))sc+=Object.keys(t).length;
   return{id:g.id,title:g.title,plays:db.plays[g.id]||0,up,down,scores:sc,comments:(db.comments['g:'+g.id]||[]).length}}),comments,notes:db.notes.length}}
 function scoresOf(name){const k=String(name||'').toLowerCase();const out=[];for(const [key,t] of Object.entries(db.scores))if(t&&t[k])out.push({board:key,score:t[k].score});return out}
 function resetScores(name,game){const k=String(name||'').toLowerCase();let n=0;for(const [key,t] of Object.entries(db.scores)){if(game!=='all'&&key!==game&&!key.startsWith(game+':'))continue;if(t&&t[k]){delete t[k];n++}}if(n)save();return{ok:true,removed:n}}
 // Hard Choices tallies: how many players picked each side of a dilemma.
 // Kept with the rest of the hub data so the percentages survive a restart.
 function poll(qid,pick){
  db.polls=db.polls||{};
  const q=String(qid||'').slice(0,32);
  if(!/^[a-z0-9_-]+$/i.test(q))return{err:'Bad question'};
  const t=db.polls[q]=db.polls[q]||{a:0,b:0};
  if(pick==='a'||pick==='b'){t[pick]++;save()}
  return{q,a:t.a,b:t.b}}
 function polls(){db.polls=db.polls||{};return db.polls}

 return{scoresOf,resetScores,adminStats,api,flush,poll,polls,GAMES,noteTitle:idv=>{const n=db.notes.find(x=>x.id===idv);return n&&n.title},hasAdmins:ADM.size>0};
};
