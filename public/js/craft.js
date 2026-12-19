/* Craft Lab element engine — shared by the client and the server room module.
   A curated tree covers the satisfying early discoveries; past that a
   category-aware composer keeps producing new items, so the space is open
   ended rather than capped at a hand-written list. */
(function(root){
const BASE=['Water','Fire','Earth','Air','Energy','Time'];

// category tags drive how two unknown things combine
const CAT={};
const tag=(c,list)=>list.split(/\s*,\s*/).forEach(n=>{if(n)CAT[n]=c});
tag('element','Water,Fire,Earth,Air,Energy,Time,Ice,Steam,Lava,Smoke,Dust,Mud,Sand,Stone,Metal,Glass,Lightning,Plasma,Light,Shadow,Ash,Mist,Crystal,Acid,Oil,Gas,Salt,Magma,Obsidian,Diamond,Gold,Silver,Iron,Copper,Rust,Clay,Snow,Rain,Cloud,Wind,Storm,Thunder,Fog,Frost,Ember,Spark,Flame,Wave,Tide,River,Ocean,Lake,Swamp,Desert,Mountain,Volcano,Island,Forest,Jungle,Field,Cave,Canyon,Glacier,Geyser,Tornado,Hurricane,Earthquake,Rainbow,Aurora,Star,Sun,Moon,Planet,Comet,Galaxy,Void,Space,Sky,Horizon,Gravity,Pressure,Heat,Cold,Sound,Echo,Wavelength');
tag('life','Life,Plant,Seed,Tree,Flower,Grass,Moss,Fungus,Mushroom,Algae,Vine,Root,Leaf,Fruit,Wheat,Corn,Rice,Bamboo,Cactus,Palm,Oak,Pine,Rose,Lotus,Coral,Kelp,Bacteria,Virus,Cell,Egg,Bone,Blood,Flesh');
tag('creature','Animal,Fish,Bird,Insect,Beast,Human,Wolf,Bear,Lion,Horse,Dog,Cat,Mouse,Snake,Lizard,Frog,Turtle,Shark,Whale,Dolphin,Octopus,Crab,Spider,Ant,Bee,Butterfly,Eagle,Owl,Crow,Penguin,Dragon,Phoenix,Griffin,Unicorn,Kraken,Serpent,Mammoth,Dinosaur,Worm,Jellyfish,Seahorse,Swarm,Herd,Flock');
tag('person','Farmer,Smith,Miner,Sailor,Soldier,Knight,King,Queen,Wizard,Witch,Priest,Scientist,Engineer,Doctor,Artist,Poet,Musician,Chef,Baker,Pilot,Astronaut,Diver,Hunter,Thief,Pirate,Ninja,Samurai,Gladiator,Explorer,Merchant,Teacher,Student,Judge,Detective,Nomad,Hermit,Giant,Titan,Ghost,Angel,Demon,God,Spirit,Robot,Android,Cyborg,Alien,Zombie,Vampire,Mermaid,Golem');
tag('place','Village,Town,City,Castle,Tower,Bridge,Road,Farm,Mine,Harbour,Temple,Pyramid,Library,School,Hospital,Factory,Laboratory,Market,Arena,Theatre,Museum,Garden,Park,Maze,Dungeon,Ruins,Colony,Station,Outpost,Kingdom,Empire,Nation,Continent,World,Universe,Heaven,Underworld,Dream,Nightmare,Memory');
tag('thing','Tool,Wheel,Axe,Hammer,Sword,Shield,Bow,Arrow,Spear,Knife,Rope,Net,Boat,Ship,Cart,Train,Car,Plane,Rocket,Submarine,Balloon,Kite,Clock,Compass,Map,Book,Scroll,Pen,Paper,Ink,Lens,Mirror,Telescope,Microscope,Lamp,Candle,Torch,Lantern,Battery,Engine,Motor,Gear,Spring,Magnet,Wire,Circuit,Computer,Phone,Camera,Radio,Satellite,Laser,Reactor,Bomb,Cannon,Armour,Crown,Ring,Key,Lock,Chest,Coin,Statue,Bell,Drum,Flute,Harp,Guitar,Piano');
tag('food','Bread,Cheese,Soup,Stew,Cake,Pie,Sugar,Honey,Butter,Milk,Tea,Coffee,Wine,Beer,Juice,Jam,Chocolate,Noodle,Pizza,Sandwich,Dough,Flour,Spice,Pepper,Herb,Garlic,Onion,Potato,Tomato,Apple,Grape,Berry,Lemon,Melon,Nut,Olive,Mushroom Soup');
tag('idea','Idea,Knowledge,Wisdom,Science,Magic,Music,Art,Story,Language,Writing,Number,Maths,Logic,Law,Money,Trade,War,Peace,Love,Fear,Hope,Luck,Fate,Death,Birth,Soul,Mind,Dreaming,Time Travel,Infinity,Chaos,Order,Truth,Lie,Secret,Riddle,Game,Sport,Dance,Festival,Religion,Myth,Legend,History,Future,Past');

// the curated tree: "A + B = C" per line
const CORE=`
Water+Fire=Steam|Water+Earth=Mud|Earth+Fire=Lava|Air+Fire=Smoke|Water+Air=Cloud
Earth+Air=Dust|Energy+Air=Wind|Water+Water=Lake|Fire+Fire=Volcano|Earth+Earth=Mountain
Air+Air=Sky|Energy+Water=Wave|Energy+Fire=Plasma|Energy+Earth=Earthquake|Energy+Energy=Lightning
Time+Water=River|Time+Earth=Canyon|Time+Fire=Ash|Time+Air=Erosion|Time+Energy=Entropy
Water+Cloud=Rain|Air+Cloud=Fog|Fire+Cloud=Storm|Cloud+Cloud=Hurricane|Storm+Energy=Thunder
Water+Cold=Ice|Water+Ice=Snow|Ice+Fire=Water|Ice+Earth=Glacier|Ice+Air=Frost
Fire+Smoke=Ember|Fire+Ember=Spark|Fire+Energy=Flame|Lava+Water=Obsidian|Lava+Air=Stone
Earth+Stone=Sand|Sand+Fire=Glass|Sand+Water=Clay|Clay+Fire=Brick|Stone+Fire=Metal
Metal+Fire=Iron|Iron+Water=Rust|Metal+Energy=Copper|Metal+Time=Gold|Metal+Light=Silver
Earth+Pressure=Diamond|Earth+Time=Crystal|Water+Salt=Ocean|Ocean+Earth=Island|Ocean+Air=Tide
Sun+Water=Life|Life+Water=Algae|Life+Earth=Plant|Plant+Earth=Seed|Seed+Water=Sprout
Sprout+Time=Tree|Tree+Tree=Forest|Tree+Fire=Charcoal|Plant+Water=Moss|Plant+Time=Flower
Flower+Flower=Garden|Plant+Sun=Grass|Grass+Earth=Field|Field+Water=Farm|Plant+Dark=Fungus
Fungus+Earth=Mushroom|Tree+Water=Vine|Tree+Earth=Root|Tree+Air=Leaf|Tree+Life=Fruit
Field+Time=Wheat|Wheat+Stone=Flour|Flour+Water=Dough|Dough+Fire=Bread|Bread+Life=Yeast
Life+Ocean=Fish|Life+Air=Bird|Life+Earth=Insect|Life+Life=Animal|Animal+Mind=Human
Fish+Ocean=Shark|Fish+Air=Flying Fish|Bird+Fire=Phoenix|Bird+Night=Owl|Bird+Ocean=Penguin
Animal+Fire=Dragon|Animal+Forest=Wolf|Animal+Mountain=Bear|Animal+Field=Horse|Animal+Human=Dog
Insect+Flower=Bee|Insect+Air=Butterfly|Insect+Earth=Ant|Insect+Web=Spider|Ocean+Giant=Kraken
Human+Field=Farmer|Human+Metal=Smith|Human+Mine=Miner|Human+Ship=Sailor|Human+Sword=Soldier
Human+Magic=Wizard|Human+Star=Astronaut|Human+Science=Scientist|Human+Food=Chef|Human+Gold=Merchant
Human+Human=Village|Village+Time=Town|Town+Time=City|City+Time=Kingdom|Kingdom+Time=Empire
Human+Stone=Tool|Tool+Stone=Axe|Tool+Metal=Hammer|Metal+Hammer=Sword|Metal+Wood=Shield
Wood+Rope=Bow|Wood+Stone=Arrow|Tool+Wheel=Cart|Wood+Water=Boat|Boat+Metal=Ship
Tree+Axe=Wood|Wood+Fire=Charcoal|Charcoal+Pressure=Diamond|Wood+Tool=Wheel|Wheel+Wheel=Cart
Cart+Engine=Car|Metal+Energy=Engine|Engine+Air=Plane|Engine+Fire=Rocket|Rocket+Sky=Satellite
Ship+Ocean=Harbour|City+Stone=Castle|Castle+Sky=Tower|Stone+River=Bridge|City+Stone=Road
Human+Knowledge=Student|Knowledge+Time=Wisdom|Knowledge+Book=Library|Book+Paper=Scroll
Wood+Water=Paper|Paper+Ink=Book|Water+Charcoal=Ink|Book+Human=Story|Story+Time=Legend
Legend+Time=Myth|Human+Sound=Music|Music+Wood=Guitar|Music+Metal=Bell|Music+Air=Flute
Energy+Metal=Battery|Battery+Wire=Circuit|Circuit+Logic=Computer|Computer+Human=Android
Computer+Metal=Robot|Robot+Life=Cyborg|Robot+Star=Alien|Human+Death=Ghost|Ghost+Evil=Demon
Human+Sky=Angel|Angel+Light=God|Human+Blood=Vampire|Human+Death=Zombie|Human+Ocean=Mermaid
Earth+Magic=Golem|Light+Water=Rainbow|Light+Sky=Aurora|Sky+Night=Star|Star+Star=Galaxy
Star+Fire=Sun|Earth+Sky=Moon|Star+Earth=Planet|Space+Nothing=Void|Sky+Space=Universe
Mind+Sleep=Dream|Dream+Fear=Nightmare|Mind+Time=Memory|Mind+Mind=Idea|Idea+Idea=Knowledge
Knowledge+Tool=Science|Science+Energy=Reactor|Light+Energy=Laser|Lens+Lens=Telescope
Glass+Water=Lens|Glass+Metal=Mirror|Fire+Wax=Candle|Fire+Wood=Torch|Glass+Flame=Lantern
Honey+Water=Mead|Flower+Bee=Honey|Milk+Time=Cheese|Animal+Farm=Milk|Water+Leaf=Tea
Fruit+Time=Wine|Wheat+Water=Beer|Fruit+Pressure=Juice|Sugar+Fruit=Jam|Sugar+Dough=Cake
Gold+Stone=Coin|Coin+Coin=Money|Money+Human=Trade|Trade+Ship=Empire|War+Peace=History
Human+Weapon=War|War+Time=Peace|Human+Human=Love|Dark+Mind=Fear|Light+Mind=Hope
Human+Law=Judge|Human+Secret=Detective|Human+Night=Thief|Thief+Ship=Pirate|Human+Shadow=Ninja
`.trim().replace(/\n/g,'|');

const REC={};
const key=(a,b)=>[a,b].sort().join('+');
for(const r of CORE.split('|')){
 const m=/^(.+?)\+(.+?)=(.+)$/.exec(r.trim());
 if(!m)continue;
 REC[key(m[1].trim(),m[2].trim())]=m[3].trim()}

// Category of a composed item comes from its last word. Without this every
// generated item counted as 'thing', so the pools collapsed to one pair of
// lists and the whole space capped out under two thousand items.
let NOUNCAT=null;
function catOf(n){
 if(CAT[n])return CAT[n];
 if(!NOUNCAT){NOUNCAT={};for(const k in NOUN)for(const w of NOUN[k])if(!NOUNCAT[w])NOUNCAT[w]=k}
 const w=n.split(' ');
 const last=w[w.length-1];
 return CAT[last]||NOUNCAT[last]||'thing'}

// How an unknown pair resolves. An earlier version glued the two item names
// together, which produced "Lake Water Water" and "Lightning Earthquake
// Earthquake Mountain" — word salad. Instead each item contributes a WORD from
// pools chosen by its category: one supplies an adjective, the other a noun.
// Results are always two readable words and always the same for a given pair.
const ADJ={
 element:'Molten,Frozen,Searing,Drowned,Scorched,Glacial,Smouldering,Storm,Ashen,Crystal,Thunder,Mirrored,Shifting,Salted,Sunken,Blazing,Misted,Gilded,Leaden,Static,Boiling,Weathered,Tidal,Volcanic,Arctic,Ember,Obsidian,Silted',
 life:'Verdant,Blooming,Thorned,Rooted,Wild,Creeping,Seeded,Mossy,Fungal,Budding,Overgrown,Withered,Grafted,Evergreen,Pollen,Resinous',
 creature:'Feral,Winged,Scaled,Fanged,Hollow,Swarming,Clawed,Feathered,Serpent,Horned,Beastly,Venomous,Nesting,Primal,Tusked,Bristled,Molting,Pack',
 person:'Royal,Exiled,Wandering,Masked,Sworn,Forgotten,Cursed,Blessed,Rogue,Veteran,Hooded,Nameless,Oathbound,Vagrant',
 place:'Buried,Floating,Ruined,Hidden,Endless,Walled,Sunlit,Shrouded,Drifting,Fortified,Abandoned,Winding,Terraced,Tiered,Moonlit,Sunken,Hallowed',
 thing:'Clockwork,Brass,Rusted,Humming,Folded,Gleaming,Broken,Woven,Loaded,Tempered,Spring,Hollowed,Polished,Geared',
 food:'Candied,Spiced,Smoked,Honeyed,Fermented,Bitter,Salted,Baked,Pickled,Buttered,Charred,Glazed,Roasted,Sour,Stuffed,Crisped',
 idea:'Silent,Lucid,Whispered,Ancient,Paradox,Unwritten,Fractured,Infinite,Sacred,Forbidden,Quiet,Woven,Half-remembered'};
const NOUN={
 element:'Tide,Ridge,Flare,Drift,Shard,Gale,Hollow,Bloom,Pillar,Expanse,Vein,Basin,Rift,Crown,Veil,Spire,Font,Cradle,Maw,Shroud',
 life:'Grove,Bloom,Thicket,Orchard,Canopy,Bramble,Sprout,Garden,Vine,Husk,Spore,Bough,Frond,Tendril,Burrow,Hive',
 creature:'Serpent,Beast,Warden,Swarm,Hound,Drake,Raptor,Leviathan,Broodling,Stalker,Howler,Wyrm,Chimera,Fledgling',
 person:'Warden,Pilgrim,Herald,Scribe,Sentinel,Monarch,Oracle,Wanderer,Artisan,Marshal,Keeper,Envoy,Outlaw,Seer',
 place:'Keep,Spire,Hollow,Quarter,Reach,Bastion,Sanctum,Terrace,Causeway,Vault,Atrium,Enclave,Wharf,Threshold',
 thing:'Engine,Lantern,Compass,Loom,Anvil,Sigil,Lens,Chime,Ledger,Cogwork,Beacon,Conduit,Relay,Harness,Prism,Bellows',
 food:'Loaf,Broth,Tart,Brew,Preserve,Morsel,Platter,Confection,Pottage,Relish,Skewer,Dumpling,Crust,Syrup',
 idea:'Theorem,Echo,Cipher,Accord,Lament,Reverie,Doctrine,Paradox,Vigil,Omen,Chorus,Axiom,Reckoning,Parable,Edict,Requiem,Conjecture,Refrain'};
for(const k in ADJ)ADJ[k]=ADJ[k].split(',');
for(const k in NOUN)NOUN[k]=NOUN[k].split(',');

// a small stable hash, so the same pair always gives the same item
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

// a handful of real words for pairs the composer would otherwise miss
const FUSE={'Bird+Fire':'Phoenix','Horse+Water':'Seahorse','Horse+Light':'Unicorn',
 'Bird+Lion':'Griffin','Fire+Snake':'Dragon','Human+Ice':'Yeti','Sand+Storm':'Sandstorm',
 'Fire+Storm':'Firestorm','Snow+Storm':'Blizzard','Dust+Star':'Stardust','Light+Moon':'Moonlight',
 'Light+Sun':'Sunlight','Flower+Sun':'Sunflower','Sea+Shell':'Seashell'};

function compose(a,b){
 const f=FUSE[[a,b].sort().join('+')];
 if(f)return f;
 const ca=catOf(a),cb=catOf(b);
 const h=hash(a+'~'+b<b+'~'+a?a+'~'+b:b+'~'+a);
 // the alphabetically-first item supplies the adjective, so order never matters
 const first=a<b?a:b, second=a<b?b:a;
 // Choosing both pools strictly by category left most of the name space
 // unreachable (8,444 of 33,012), because items cluster into a few categories.
 // One pair in four draws from a hash-chosen pool instead, which opens the
 // rest of the space without making the common cases feel random.
 const CATS=Object.keys(ADJ);
 const ca2=((h>>>19)%4===0)?CATS[(h>>>21)%CATS.length]:catOf(first);
 const cb2=((h>>>23)%4===0)?CATS[(h>>>25)%CATS.length]:catOf(second);
 const af=ADJ[ca2]||ADJ.thing, nf=NOUN[cb2]||NOUN.thing;
 // Two naming forms, picked by a bit of the hash. One form alone capped the
 // whole space around four thousand items; the second roughly triples it while
 // keeping every name to a readable two or three words.
 const na=NOUN[ca2]||NOUN.thing;
 if((h>>>14)&1){
  let n1=na[(h>>>3)%na.length], n2=nf[(h>>>11)%nf.length];
  if(n1===n2)n2=nf[((h>>>11)+1)%nf.length];
  return n1+' of '+n2}
 let adj=af[h%af.length];
 let noun=nf[(h>>>7)%nf.length];
 if(adj===noun)noun=nf[((h>>>7)+1)%nf.length];
 return adj+' '+noun}
function combine(a,b){
 const k=key(a,b);
 if(REC[k])return REC[k];
 return compose(a,b)}

const API={BASE,REC,CAT,combine,compose,catOf,
 isCore:(a,b)=>!!REC[key(a,b)],recipeCount:()=>Object.keys(REC).length};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
root.CRAFT=API;
})(typeof window!=='undefined'?window:globalThis);
