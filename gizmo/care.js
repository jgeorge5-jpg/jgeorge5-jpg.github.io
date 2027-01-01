// Care guides, first aid and the closet. Every guide names the page it came from.
const AKC='https://www.akc.org/expert-advice/', VCA='https://vcahospitals.com/know-your-pet/';

/* every: days between, 1 = daily. part: where it sits in his day. kind: care group on the Care page */
window.CARE=[
{id:'breakfast',n:'Breakfast',pic:'bowl',every:1,part:'am',kind:'meal',hint:'And fresh water',food:1,
  steps:['Measure it. A tiny dog gains weight on a few extra pieces.','Rinse and refill his water bowl.'],u:VCA+'feeding-times-and-frequency-for-your-dog'},
{id:'eyes',n:'Clean his eyes',pic:'eyes',every:1,part:'am',kind:'day',hint:'No eye boogers today',
  steps:['Wash your hands and have a tiny treat ready.','Wet a soft cotton pad with plain saline, or water you boiled and let cool.','If it’s crusty, hold the pad on it for a moment so it softens.','Wipe gently along the eyelid, out toward his ear. Never pull the eye open.','Use a fresh pad for the other eye. Then pat the fur under both eyes dry.'],
  never:['Hydrogen peroxide, soap or anything with alcohol','Cotton swabs','People’s eye drops, unless his vet says so','Tear-stain powders or chews with an antibiotic such as tylosin'],
  vet:['Same day: squinting, a closed or cloudy eye, a very red eye, swelling, or yellow, green or red goo.','Go now: an eye that’s injured or bulging.'],
  more:'Brown stains under a Maltese’s eyes usually come from his tears and are only about looks. Ask the vet if they appear suddenly or get heavy.',u:AKC+'health/cleaning-dogs-eyes/'},
{id:'gate',n:'Gate check',pic:'gate',every:1,part:'am',kind:'day',hint:'Latched, before he goes out',
  steps:['Walk to the gate and see that it’s latched.','Check that his tag is on.','Clip on a leash or a long line, even in the yard, until “Come” works every time.'],
  more:'The rule in Apex: a dog has to be on a leash or behind a fence at all times, and wear his rabies tag.',u:'https://www.apexnc.org/474/Wake-County-Services'},
{id:'walk',n:'Walk',pic:'leash',every:1,part:'am',kind:'day',hint:'Once or twice around the block',
  steps:['Use a harness that fits. Pulling on a collar can hurt a small dog’s windpipe.','Let him stop and sniff.','On a hot day, hold your hand on the pavement for 10 seconds. If it’s too hot for you, it’s too hot for his paws.','Wipe his paws when you get home.'],
  vet:['A dry, honking cough on walks.','A skip in his step, or running on three legs.'],
  more:'Below 32° or above 90°, keep him out no more than 10 to 15 minutes. Below 20°, 5 to 10 minutes with a coat on.',u:VCA+'dog-breeds/maltese'},
{id:'stay',n:'Practice “Stay”',pic:'bone',every:1,part:'pm',kind:'day',hint:'Five minutes is plenty',go:'stay',steps:[]},
{id:'dinner',n:'Dinner',pic:'bowl',every:1,part:'pm',kind:'meal',hint:'Then wash his bowl',food:1,
  steps:['Same amount, about the same time each day.','Wash a wet-food bowl after every meal, and the dry-food and water bowls once a day.'],u:'https://www.cdc.gov/healthy-pets/about/cleaning-and-disinfecting-pet-supplies.html'},
{id:'coat',n:'Brush his coat',pic:'brush',every:1,part:'pm',kind:'day',hint:'All the way down to the skin',
  steps:['Mist him lightly with water and a little dog conditioner.','Brush gently, down to the skin, with a pin brush or a steel comb.','Check behind his ears, in his armpits and on his legs. That’s where mats start.','Work a mat loose with your fingers and conditioner.','Tell him he’s handsome.'],
  never:['Cutting a mat out with scissors. Skin hides inside it.','Bathing him before the mats are out. Water tightens them.'],u:'https://americanmaltese.org/maltese-grooming/'},
{id:'teeth',n:'Brush his teeth',pic:'toothbrush',every:1,part:'pm',kind:'day',hint:'One minute, then bed',timer:1,
  steps:['Sit him in your lap when the house is quiet.','Let him lick dog toothpaste off your finger.','Lift his lip. Brush the outside of the teeth, along the gums.','About 30 seconds on each side.','Praise him the whole time.'],
  never:['People’s toothpaste. It can hold xylitol and fluoride.','Baking soda','Brushing sore or swollen gums before the vet has looked'],
  vet:['Bad breath, red gums, a loose or broken tooth, dropping food, or a swollen face.'],
  more:'New to it? Spend a few days just rubbing his teeth with a soft cloth. Look for the VOHC seal on toothpaste and dental chews.',u:VCA+'brushing-teeth-in-dogs'},

{id:'ears',n:'Check his ears',pic:'ears',every:7,kind:'week',hint:'Look, then sniff',
  steps:['Look inside both ears, and smell them.','Clean and no smell? You’re done.','If they’re dirty, fill the ear with a vet ear cleaner. Don’t let the tip touch him.','Rub the base of the ear for about 30 seconds, then let him shake.','Wipe with cotton, no deeper than your first knuckle.'],
  never:['Cotton swabs','Hydrogen peroxide','Cleaning a red or smelly ear at home'],vet:['Redness, swelling, goo or a yeasty smell.'],u:AKC+'health/how-to-clean-dogs-ears/'},
{id:'bed',n:'Wash his bed',pic:'bed',every:7,kind:'week',hint:'Blankets too',steps:['Wash his bed and blankets once a week.'],u:'https://www.cdc.gov/healthy-pets/about/cleaning-and-disinfecting-pet-supplies.html'},
{id:'bath',n:'Bath',pic:'tub',every:21,kind:'week',hint:'Dog shampoo only',
  steps:['Brush every mat out first.','Use warm water, never hot.','Wash with dog shampoo, then rinse until the water runs clear.','Condition and rinse again.','Towel him, then blow dry on low while you brush.'],
  never:['People’s shampoo, even baby shampoo','A hot dryer','Washing him outside when it’s cool'],
  more:'Vets and groomers give different numbers, from once a week to every 8 weeks. Three weeks is a good start for a white coat. Change it to suit him.',u:VCA+'grooming-and-coat-care-for-your-dog'},
{id:'nails',n:'Trim his nails',pic:'clippers',every:28,kind:'week',hint:'If they click, they’re too long',
  steps:['Have someone hold him gently.','Find the pink part inside the nail. That’s the quick.','Take off a sliver at a time, and stop 2 to 3 mm before the pink.','Don’t forget the dewclaws, higher up on the leg.','Treat after every paw. One nail a day is fine too.'],
  never:['Cutting into the pink','Forcing all four paws when he’s upset'],
  more:'If one bleeds, press styptic powder on the tip. Flour or cornstarch works too. The groomer or the vet can also do his nails.',u:VCA+'how-to-trim-a-dogs-nails'},
{id:'groomer',n:'Groomer',pic:'scissors',every:35,kind:'week',hint:'Haircut, face, paws and tail end',appt:'groomer',
  steps:['Ask for a short puppy cut. It’s easier to keep free of mats.','Ask them to trim the hair around his eyes.','Ask for the hair between his paw pads, and a sanitary trim.','Ask them to do his nails and check his ears while he’s there.'],
  more:'Nobody publishes an exact number for a Maltese. The American Kennel Club says every 4 to 6 weeks for a Yorkie, whose coat is a lot like his.',u:AKC+'health/how-to-groom-a-yorkshire-terrier/'},
{id:'weigh',n:'Weigh him',pic:'scale',every:30,kind:'week',hint:'Hold him, then subtract you',go:'weight',steps:[],u:VCA+'body-condition-scores'},
{id:'toys',n:'Wash his toys',pic:'ball',every:30,kind:'week',hint:'Toss the broken ones',steps:['Wash his toys once a month, or sooner if they smell.','Throw away anything he could chew a piece off.'],u:'https://www.cdc.gov/healthy-pets/about/cleaning-and-disinfecting-pet-supplies.html'},
{id:'newbrush',n:'New toothbrush',pic:'toothbrush',every:90,kind:'week',hint:'Every three months',steps:['Swap his toothbrush every three months.'],u:VCA+'brushing-teeth-in-dogs'},

{id:'heartworm',n:'Heartworm medicine',pic:'pill',every:30,kind:'med',hint:'All 12 months, even for an indoor dog',
  steps:['Give it on the same day each month, or as his label says. Some kinds last 6 or 12 months.','Watch him swallow it.','Late or missed one? Call the vet. He may need a test.'],u:'https://www.heartwormsociety.org/pet-owner-resources/heartworm-basics'},
{id:'fleas',n:'Flea and tick medicine',pic:'pill',every:30,kind:'med',hint:'All year, as the label says',
  steps:['Use only the kind his vet picked, for his exact weight.','Check his ears, neck and toes for ticks after walks.'],never:['A dose made for a bigger dog'],u:'https://www.petsandparasites.org/resources/capc-guidelines'},
{id:'checkup',n:'Vet checkup',pic:'firstaid',every:365,kind:'med',hint:'Once a year, twice when he’s older',appt:'vet',
  steps:['Bring his shot records and a fresh stool sample.','Ask for his yearly heartworm test.','Ask if his teeth need a cleaning.','Ask the vet to guess his age, if you still don’t know it.'],
  more:'The American Animal Hospital Association says every 6 to 12 months for an adult dog, and at least every 6 months for a senior.',u:'https://www.aaha.org/resources/life-stage-canine-2019/canine-life-stage-definitions/'},
{id:'rabies',n:'Rabies shot',pic:'shield',every:1095,kind:'shot',hint:'North Carolina requires it',
  steps:['His next one is a year after the first shot, then every 3 years with the 3-year vaccine.','Keep the certificate, and keep the tag on his collar. That’s the law here too.'],u:'https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_130A/GS_130A-185.html'},
{id:'dhpp',n:'Distemper and parvo shot',pic:'shield',every:1095,kind:'shot',hint:'DHPP, every 3 years',steps:['After his puppy shots and first booster, every 3 years.'],u:'https://www.aaha.org/resources/2022-aaha-canine-vaccination-guidelines/recommendations-for-core-and-noncore-canine-vaccines/'},
{id:'lepto',n:'Lepto shot',pic:'shield',every:365,kind:'shot',hint:'Every year',steps:['Leptospirosis became a core shot in 2024. He needs it every year.'],u:'https://www.aaha.org/newstat/publications/leptospirosis-vaccination-recommended-to-be-core-for-most-dogs/'},
{id:'bord',n:'Kennel cough shot',pic:'shield',every:365,kind:'shot',hint:'Before groomers, classes or boarding',steps:['Ask the vet about Bordetella and dog flu before he goes to a class, a dog park or boarding.'],u:'https://www.aaha.org/resources/2022-aaha-canine-vaccination-guidelines/recommendations-for-core-and-noncore-canine-vaccines/'}
];

/* His closet. f: colour behind him. on: text on it. d: button colour. dd: button colour at night */
window.OUTFITS=[
{id:'none',n:'Just Gizmo',hat:'bare',f:'#ff9470',on:'#34120a',d:'#b43c14',dd:'#ff9470',w:'Every day'},
{id:'sweater',n:'Paw sweater',hat:'bare',f:'#8cc9a1',on:'#0c2c1a',d:'#1f6b43',dd:'#8cc9a1',w:'Chilly days'},
{id:'kasavu',n:'Kasavu',hat:'bare',f:'#2b9a67',on:'#03190e',d:'#146c45',dd:'#62cf9b',w:'Onam and Vishu'},
{id:'raincoat',n:'Raincoat',hat:'rain',f:'#74aef0',on:'#0a2140',d:'#1d5fb0',dd:'#8fc0f7',w:'Rain'},
{id:'puffer',n:'Puffer coat',hat:'beanie',f:'#ffb054',on:'#3a1c00',d:'#a14e00',dd:'#ffb054',w:'Below freezing'},
{id:'garden',n:'Garden helper',hat:'straw',f:'#f6c6d8',on:'#3c0f22',d:'#a82a5d',dd:'#f6a9c6',w:'Gardening with Mom'},
{id:'chef',n:'Little chef',hat:'chef',f:'#f46a55',on:'#2f0802',d:'#b62c18',dd:'#ff8d7a',w:'When you’re cooking'},
{id:'sunday',n:'Sunday best',hat:'bare',f:'#f2cf63',on:'#332500',d:'#7c5a00',dd:'#f2cf63',w:'Church'},
{id:'birthday',n:'Birthday boy',hat:'party',f:'#c9b1ff',on:'#24104d',d:'#6a35c4',dd:'#c9b1ff',w:'His big day'},
{id:'bandana',n:'Red bandana',hat:'bare',f:'#8fd0ea',on:'#06293a',d:'#0f6a8a',dd:'#8fd0ea',w:'Errands'},
{id:'beach',n:'Beach shirt',hat:'shades',f:'#ffc940',on:'#3a2700',d:'#0b7a80',dd:'#ffc940',w:'Warm days'},
{id:'pajamas',n:'Pajamas',hat:'bare',f:'#39408f',on:'#eef0ff',d:'#39408f',dd:'#a3abff',w:'Bedtime'},
{id:'scarf',n:'Game day scarf',hat:'beanie',f:'#a9b6c6',on:'#131d2a',d:'#b01e2e',dd:'#ff8b94',w:'Cheering'},
{id:'santa',n:'Santa Paws',hat:'santa',f:'#bfe0ee',on:'#0b2c3a',d:'#b01e2e',dd:'#ff8b94',w:'Christmas'}
];
window.HATS=[['bare','No hat'],['bow','Topknot bow'],['beanie','Beanie'],['straw','Straw hat'],['rain','Rain hat'],['chef','Chef hat'],['shades','Sunglasses'],['party','Party hat'],['santa','Santa hat']];

/* Steps up in the order the American Kennel Club teaches: time, then distance, then distractions */
window.STAY=[
[2,'Stand right in front of him','time'],[4,'Stand right in front of him','time'],[6,'Stand right in front of him','time'],[8,'Stand right in front of him','time'],[10,'Stand right in front of him','time'],[15,'Give him a tiny treat halfway through','time'],[20,'Give him a couple of treats as he waits','time'],[30,'Give him a few treats as he waits','time'],
[3,'Take one step back, then step right back','distance'],[5,'Take two steps back, then come back','distance'],[10,'Walk across the room and back','distance'],
[3,'Clap your hands once','distraction'],[5,'Have someone walk past','distraction'],[5,'Play a doorbell sound','distraction'],
[10,'At an open door, with his leash on','real life'],[10,'In the backyard, on a long leash','real life'],[20,'By the open gate, with his leash on','real life']];

window.AID=[
{id:'choke',n:'Choking',do:['If he can still breathe, stay calm and go to the vet now.','Open his mouth and look. Take the thing out only if you can see it and grip it.','Still blocked? Hold him by the thighs and swing him gently side to side.','Then push in and forward on his belly, just behind the ribs.','Go to the nearest vet even if it comes out.'],dont:['Push it deeper','Feel around blindly'],tip:'Loud snorting with his neck stretched, and he’s fine before and after? That’s usually a reverse sneeze. Stroke his neck gently.'},
{id:'heat',n:'Too hot',do:['Get him into shade or air conditioning.','Lay room-temperature wet towels on his neck, armpits and groin. Wet them again often.','Point a fan at him.','Call ahead and go.'],dont:['Put him in a tub of cold water'],tip:'Signs: heavy panting, drool, bright red gums, wobbling.'},
{id:'seize',n:'Seizure',do:['Move furniture away from him.','Time it, and film it if you can.','Afterward, keep him warm and quiet, and call the vet.','Go now if it lasts over 5 minutes, or he has two in a day.'],dont:['Hold him down','Put your hands near his mouth']},
{id:'bleed',n:'Bleeding',do:['Press a clean cloth on it, firmly, for at least 3 minutes. Don’t peek.','If it soaks through, add another cloth on top.','Go to the vet if it’s heavy or won’t stop.'],dont:['Pull off the soaked cloth','Pour peroxide on it','Pull out anything stuck in the wound']},
{id:'sugar',n:'Weak and trembling',do:['Tiny dogs can run low on sugar.','If he’s awake and can swallow, offer food, or rub a little syrup or honey on his gums.','Then go to the vet right away.'],dont:['Use anything sugar-free. Xylitol makes it worse.']},
{id:'car',n:'Hit by a car',do:['Check that you’re safe first.','Cover any wounds.','Slide him onto a blanket, a board or into an open box.','Call ahead and go, even if he looks fine.'],dont:['Push him through a carrier door']},
{id:'cpr',n:'Not breathing, no heartbeat',do:['Have someone drive while you do this.','Put your thumb on one side of his lower chest and your fingers on the other.','Squeeze 100 to 120 times a minute.','After every 30 squeezes, close his mouth and breathe into his nose twice.'],dont:[]}
];
window.AIDSRC='https://ebusiness.avma.org/files/productdownloads/mcm-client-brochures-pet-first-aid-2025.pdf';
window.GONOW=['Trouble breathing, or blue, white or gray gums','Collapse, or too weak to stand','A seizure','Heavy bleeding, bloody diarrhea or black stool','Straining to pee or poop and nothing comes','An injured or bulging eye','A snake bite. Copperheads live here','Nothing to eat or drink for 24 hours'];
window.CALLTODAY=['He won’t eat and he’s vomiting or has diarrhea. Call right away','He hasn’t eaten in 12 hours','Vomiting or diarrhea that’s still going after a day. Call sooner for a dog his size','Squinting, or a red or goopy eye','Limping for more than a day','Drinking much more than usual','More than 30 breaths a minute while he’s asleep'];

/* The first hour after he slips out */
window.LOST=['Check the house, the garage and his favorite hiding spots, fast.','Grab treats and his leash, and go on foot. Send someone the other way.','When you see him, don’t chase. Stop, turn sideways, crouch down and toss treats.','If he looks panicked, don’t shout his name. Stay low and quiet.','Knock on doors. Ask people to check their cameras, and not to chase him.','Call Wake County Animal Control and the Animal Center.','Call his microchip company and mark him lost.','Post his photo on Nextdoor, Ring and Facebook. Put a bright sign in the yard.','If someone asks for money before you have him back, it’s a scam.'];
window.CALLS=[['Wake County Animal Control','(919) 856-6911','They handle loose dogs in Apex'],['Wake County Animal Center','(919) 212-7387','820 Beacon Lake Dr, Raleigh']];
window.POISON=[['ASPCA Poison Control','(888) 426-4435','Open 24 hours. There may be a fee'],['Pet Poison Helpline','(855) 764-7661','Open 24 hours. $99 per case']];

/* Dog years for a small dog, American Kennel Club chart */
window.HUMAN=[0,15,24,28,32,36,40,44,48,52,56,60,64,68,72,76,80];

window.CAKE={n:'Banana and carrot cake with potato frosting',by:'Battersea Dogs & Cats Home',u:'https://www.battersea.org.uk/pet-advice/dog-advice/dog-birthday-cake',
 ing:['1¾ cups (210 g) plain or whole wheat flour','1 banana, mashed','½ carrot, grated','2 tsp coconut oil, melted','1 cup plus 1 tbsp (250 ml) plain, unsweetened oat milk','1 egg, beaten','1 large potato, for the frosting','His own treats, to decorate'],
 st:['Heat the oven to 400°F. Line a small tin, about 4½ inches across.','Mix the banana, egg, carrot, oil and oat milk.','Stir in the flour. Spoon it into the tin and smooth the top.','Bake 45 minutes to an hour, until it’s cooked through. It won’t rise much.','Boil the potato until soft, 15 to 20 minutes. Mash it smooth with a little water. No salt or butter.','When the cake is cool, cut it in half, then fill it and frost it with the potato.'],
 note:'There are no nuts in it. Give him a piece about the size of the tip of your thumb, and freeze the rest in tiny pieces. Check the oat milk and his treats for xylitol.'};

window.SIGNS=[
{k:'happy',n:'Happy',s:['Loose, wiggly body','Soft eyes, open mouth','Loose tail wag'],d:'Praise him, give a tiny treat, and carry on.'},
{k:'unsure',n:'Unsure',s:['Yawning or licking his lips','Turning his head away','Ears back, whites of his eyes showing'],d:'Move farther away and make it easier. Let him choose whether to look again.'},
{k:'scared',n:'Scared',s:['Tail tucked, body low','Shaking, freezing or hiding','Growling or a stiff body'],d:'Leave calmly, right away. Comforting him is fine. If it keeps happening, call the vet.'}];
window.FRIENDRULES=['One new thing at a time, in a quiet place.','He decides how close to get. Never drag or push him.','Stop after 15 minutes, while it’s still going well.','People ask first, then let him sniff a closed hand. Pet his chest or shoulder, not his head.','Two dogs meet on loose leashes for a few seconds, then walk apart.'];
window.TRAINRULES=['Treats and praise only. No yelling, leash jerks or shock collars.','Five minutes at a time, a few times a day.','Treats smaller than a pea, and part of his daily food.','Everyone in the house uses the same word.','Stop while he still wants more.'];
