/* What food is called. One list serves the kitchen, the shopping list and every recipe, so "prawns", "shrimp" and "chemmeen" are the same thing.
   key | shelf | other names | marks      shelf: P produce  M meat and fish  D dairy and eggs  G grains, bread, pasta  C cans and lentils  S spices  B baking  O oils and sauces  N nuts  I Indian store
   marks: i usually from the Indian store, n a nut, z always in the kitchen */
const LIST = `
onion|P|onions,red onion,yellow onion,white onion,sweet onion,brown onion,savala,sabola,pyaz
shallots|P|shallot,small onion,small onions,pearl onion,pearl onions,cheriya ulli,chuvannulli,ulli,sambar onion
green onions|P|green onion,scallion,scallions,spring onion,spring onions
garlic|P|garlic clove,garlic cloves,head of garlic,veluthulli,lasun,minced garlic
ginger|P|fresh ginger,ginger root,gingerroot,inchi,adrak
ginger garlic paste|P|ginger and garlic paste,garlic ginger paste
green chilies|P|green chili,green chilli,green chillies,hot green pepper,thai chili,thai chilies,bird eye chili,serrano,serrano chili,serrano pepper,serrano chile,chilies,chillies,chili,hot pepper,pacha mulaku,hari mirch,fresno chili
jalapeño|P|jalapeno,jalapenos,jalapeno pepper,jalapeño pepper,jalapeño chili
bell pepper|P|bell peppers,capsicum,red bell pepper,green bell pepper,yellow bell pepper,green pepper,red pepper,sweet pepper,orange bell pepper
poblano peppers|P|poblano,poblano pepper,poblano chile,chile poblano,anaheim,anaheim pepper,anaheim chile,hatch,hatch chile,hatch pepper
tomatoes|P|tomato,roma tomato,plum tomato,cherry tomato,grape tomato,vine tomato,thakkali,fresh tomato
potatoes|P|potato,russet potato,yukon gold potato,red potato,baby potato,urulakizhangu,aloo,gold potato
sweet potatoes|P|sweet potato
carrots|P|carrot,carats
celery salt|S|
celery|P|celery stalk,celery rib,celery stick
cabbage|P|green cabbage,red cabbage,coleslaw mix,muttakoos,shredded cabbage
cauliflower|P|gobi
broccoli|P|
green beans|P|green bean,french beans,string beans,beans
long beans|P|achinga,achinga payar,payar,yardlong beans|i
okra|P|ladies finger,lady finger,lady's finger,ladies fingers,bhindi,vendakka
eggplant|P|brinjal,aubergine,vazhuthananga,baingan,eggplants
cucumber|P|cucumbers,vellarikka,english cucumber
madras cucumber|P|mangalore cucumber,yellow cucumber,kani vellari,sambar cucumber,field marrow|i
pumpkin|P|mathanga,mathan,butternut squash,squash
ash gourd|P|winter melon,white pumpkin,kumbalanga,elavan|i
bitter gourd|P|pavakka,karela,bitter melon|i
drumstick|P|drumsticks,muringakka,moringa,moringa pods,muringa|i
raw banana|P|plantain,plantains,green plantain,raw plantain,green banana,unripe banana,vazhakka,ethakka,nendran kaya|i
ripe plantain|P|ripe plantains,ethapazham,nendran,nendra pazham,ripe nendran banana,ripe plantain banana|i
bananas|P|banana,pazham,ripe banana,ripe bananas,mashed banana
elephant yam|P|elephant foot yam,chena,suran,yam|i
tapioca|P|cassava,yuca,kappa,tapioca root|i
taro|P|chembu,arbi,colocasia|i
coconut|P|grated coconut,fresh coconut,shredded coconut,frozen coconut,desiccated coconut,thenga,nalikeram,coconut flakes,coconut bits,coconut slices,coconut pieces,thenga kothu,dried coconut,copra|i
curry leaves|P|curry leaf,kariveppila,kadi patta,currie leaves|i
cilantro|P|coriander leaves,fresh coriander,coriander leaf,malliyila,malli ila,dhania leaves,fresh cilantro
mint|P|mint leaves,pudina,puthina,fresh mint
basil|P|fresh basil,basil leaves,italian basil
parsley|P|fresh parsley,italian parsley,flat leaf parsley
thyme|S|fresh thyme,dried thyme,thyme leaves
rosemary|S|fresh rosemary,dried rosemary
sage|S|fresh sage
dill|P|fresh dill
chives|P|fresh chives
lemon|P|lemons,lemon juice,lemon zest,lemon slices,lemon wedges
lime|P|limes,lime juice,lime wedges,lime zest,cheru naranga,naranga,key lime
orange|P|oranges,orange juice,orange zest
apples|P|apple,granny smith apple,green apple
apple juice|O|apple cider,cider,unsweetened apple juice
mango|P|mangoes,mangos,ripe mango,manga
raw mango|P|green mango,pacha manga
pineapple|P|pineapples,kaithachakka,pineapple chunks
grapes|P|grape
strawberries|P|strawberry
blueberries|P|blueberry,frozen blueberries
raspberries|P|raspberry
berries|P|mixed berries,berry,fresh berries,blackberries
cherries|P|cherry
peaches|P|peach,canned peaches,fresh peaches,frozen peaches
pears|P|pear
avocado|P|avocados,hass avocado
spinach|P|baby spinach,cheera,palak
kale|P|
lettuce|P|romaine,romaine lettuce,iceberg lettuce,salad greens,butter lettuce
arugula|P|rocket
zucchini|P|courgette
mushrooms|P|mushroom,button mushroom,cremini,cremini mushroom,baby bella,baby bella mushroom,white mushroom,koon,cremini mushrooms,porcini,dried porcini
corn|P|sweet corn,corn on the cob,corn kernels,frozen corn,ears of corn,ear of corn
peas|P|green peas,frozen peas,pea,peas and carrots
leeks|P|leek,leaks
fennel|P|fennel bulb
beets|P|beet,beetroot
radishes|P|radish
tomatillos|P|tomatillo
asparagus|P|
brussels sprouts|P|brussel sprouts,brussels sprout
jackfruit|P|chakka|i
pomegranate|P|
raisins|N|raisin,golden raisins,sultanas,unakka munthiri,kismis
dates|N|date,medjool dates
chicken|M|chicken breast,chicken thigh,chicken leg,chicken wing,chicken drumstick,whole chicken,rotisserie chicken,kozhi,boneless chicken,bone-in chicken,chicken piece,chicken cutlet,roasting chicken,cooked chicken,shredded chicken,chicken tender,kozhi irachi,kozhiyirachi
ground chicken|M|minced chicken,chicken mince
beef|M|stew beef,beef stew meat,stew meat,beef chuck,chuck roast,beef roast,pothirachi,brisket,beef brisket,short rib,beef short rib,beef shank,boneless beef,beef cube,oxtail,beef cheek,irachi,erachi,pothu irachi
steak|M|flank steak,skirt steak,sirloin,ribeye,flat iron steak,sirloin steak,flap steak,beef steak,hanger steak
ground beef|M|minced beef,beef mince,hamburger meat,hamburger,keema,ground chuck,ground round,mince,ground sirloin
pork|M|pork shoulder,pork butt,pork loin,boston butt,pork chop,pork tenderloin,panniyirachi,country style rib
ribs|M|pork ribs,baby back rib,baby back ribs,spare rib,spareribs,rack of ribs
ground pork|M|pork mince,minced pork
bacon|M|pancetta,guanciale,thick cut bacon
ham|M|ham bone,ham hock,prosciutto
sausage|M|italian sausage,sausages,smoked sausage,pork sausage
chorizo|M|mexican chorizo
mutton|M|lamb,goat,goat meat,aattirachi,lamb shoulder,leg of lamb
turkey|M|turkey breast
ground turkey|M|minced turkey
fish|M|white fish,cod,tilapia,halibut,mahi mahi,mahi,snapper,red snapper,king fish,kingfish,seer fish,neymeen,meen,pomfret,fish fillet,fish steak,fish piece,sea bass,firm white fish,swordfish,haddock,catfish,fish fillets,karimeen,ayala
salmon|M|salmon fillet
sardines|M|sardine,mathi,chaala,mathi meen,chala
hot dogs|M|hot dog,frankfurters
shrimp|M|prawns,prawn,shrimps,chemmeen,jumbo shrimp,large shrimp,konju,naadan chemmeen
crab|M|crab meat,njandu
clams|M|clam,canned clams,chopped clams
mussels|M|muscles,mussel,kallummakkaya
tuna|M|canned tuna,choora
anchovies|M|anchovy,anchovy fillet,anchovy paste
eggs|D|egg,mutta,egg yolk,egg yolks,egg white,egg whites,yolks,hard boiled eggs,boiled eggs
milk|D|whole milk,paal,2% milk,low fat milk,skim milk
buttermilk|D|moru,sour buttermilk
yogurt|D|curd,curds,thairu,dahi,greek yogurt,plain yogurt,yoghurt
butter|D|unsalted butter,salted butter,stick of butter
ghee|D|neyyu,clarified butter,ney
heavy cream|D|whipping cream,heavy whipping cream,double cream,cream,thickened cream,fresh cream,single cream
half and half|D|half-and-half
sour cream|D|
mexican crema|D|crema
cream cheese|D|philadelphia cream cheese
mascarpone|D|mascarpone cheese
ricotta|D|ricotta cheese
mozzarella|D|mozzarella cheese,fresh mozzarella,shredded mozzarella
parmesan|D|parmesan cheese,parmigiano reggiano,parmigiano,parmigiano-reggiano,pecorino,pecorino romano,romano cheese,parmigiano reggiano cheese,pecorino romano cheese
cheddar cheese|D|cheddar,cheese,shredded cheese,sharp cheddar,colby,colby cheese,american cheese,extra sharp cheddar,cheese slices,white cheddar
monterey jack|D|jack cheese,monterey jack cheese,pepper jack,mexican cheese blend,mexican cheese,oaxaca cheese,quesillo,shredded mexican cheese,melting cheese,queso quesadilla,colby jack
cotija cheese|D|cotija,queso fresco,queso cotija,feta,feta cheese
gruyere cheese|D|gruyere,swiss cheese,fontina,provolone,fontina cheese,provolone cheese
paneer|D|
condensed milk|B|sweetened condensed milk,milkmaid
evaporated milk|B|
ice cream|D|vanilla ice cream
whipped cream|D|
rice|G|basmati rice,basmati,long grain rice,jasmine rice,white rice,ari,cooked rice,choru,jeerakasala,kaima rice,jeerakasala rice,long grain white rice
matta rice|G|kerala red rice,red rice,rosematta,kuthari,matta|i
raw rice|G|dosa rice,idli rice,pachari,sona masuri,sona masoori,ponni rice|i
arborio rice|G|arborio,risotto rice,carnaroli
rice flour|G|puttu podi,appam podi,arippodi,roasted rice flour,puttu flour,idiyappam flour|i
flour|B|all purpose flour,all-purpose flour,maida,plain flour,flower,white flour,ap flour
bread flour|B|strong flour,00 flour,pizza flour
self-rising flour|B|self rising flour,self raising flour
cake flour|B|
wheat flour|G|atta,whole wheat flour,chapati flour,gothambu podi
semolina|G|rava,sooji,suji,rawa
gram flour|G|besan,chickpea flour,kadala maavu|i
cornmeal|G|corn meal,yellow cornmeal,polenta
cornstarch|B|corn starch,corn flour,cornflour
masa harina|G|masa,corn masa,instant corn masa flour,corn masa flour,masa flour
oats|G|rolled oats,oatmeal
bread|G|white bread,sandwich bread,italian bread,baguette,french bread,loaf of bread,crusty bread,ciabatta,sourdough,bread slices
breadcrumbs|G|bread crumbs,panko,panko breadcrumbs,italian breadcrumbs,dry bread crumbs,rusk,panko bread crumbs
burger buns|G|hamburger bun,bun,buns,brioche buns,slider buns,sandwich buns,hamburger buns
corn tortillas|G|corn tortilla,tortilla,tortillas,taco shells,tostada,tostadas
flour tortillas|G|flour tortilla,wraps
tortilla chips|G|tortilla chip,corn chips,totopos
pasta|G|spaghetti,penne,rigatoni,linguine,fettuccine,tagliatelle,macaroni,elbow macaroni,ziti,ditalini,small pasta,bucatini,farfalle,fusilli,pappardelle,shells,orzo,angel hair,elbow pasta,cavatappi,tubetti,gemelli,acini di pepe,pasta shells
lasagna sheets|G|lasagna noodles,lasagne sheets,lasagna noodle,fresh lasagna sheets,dried lasagna sheets
vermicelli|G|semiya,semiyan,wheat vermicelli,roasted vermicelli|i
egg noodles|G|noodles,egg noodle
pizza dough|G|
pie crust|G|pie dough,pie shell,pastry,pie pastry
puff pastry|G|
ladyfingers|G|savoiardi,lady fingers cookies,ladyfinger cookies,savoiardi cookies,savoiardi ladyfingers,ladyfinger biscuits
flattened rice|G|poha,aval,beaten rice|i
french fries|G|fries,frozen fries,potato fries
appalam|G|pappadam,papadum,papad|i
canned tomatoes|C|crushed tomatoes,diced tomatoes,san marzano tomatoes,tomato puree,tomato sauce,passata,canned crushed tomatoes,canned diced tomatoes,tinned tomatoes,can of tomatoes,canned whole tomatoes,whole peeled tomatoes,fire roasted tomatoes,canned san marzano tomatoes,canned tomato sauce,strained tomatoes,canned fire roasted tomatoes,canned whole peeled tomatoes
marinara sauce|C|marinara,pasta sauce,spaghetti sauce,jarred tomato sauce
tomato paste|C|
chicken broth|C|chicken stock,vegetable broth,vegetable stock,broth,stock,chicken bouillon,low sodium chicken broth,bouillon cube,chicken bouillon cube,bouillon,chicken bouillon powder,turkey stock,chicken base
beef broth|C|beef stock,beef bouillon,beef bouillon cube
coconut milk|C|thenga pal,thick coconut milk,thin coconut milk,coconut cream,canned coconut milk,coconut milk powder
black beans|C|black bean,canned black beans
kidney beans|C|kidney bean,rajma,red beans,red kidney beans
pinto beans|C|pinto bean,canned pinto beans,dried pinto beans
white beans|C|cannellini beans,cannellini,great northern beans,navy beans,white kidney beans,borlotti beans,cranberry beans
chickpeas|C|chickpea,garbanzo beans,garbanzo,chana,vella kadala,kabuli chana
black chickpeas|C|kadala,kala chana,brown chickpeas|i
refried beans|C|
hominy|C|canned hominy,white hominy,pozole corn,dried hominy
chipotle in adobo|C|chipotle,chipotle peppers in adobo,chipotle peppers,chipotle chiles in adobo,chipotle chile in adobo,chipotle peppers in adobo sauce,adobo sauce,chipotle pepper
canned green chiles|C|green chiles,diced green chiles,hatch chiles,canned green chilies
enchilada sauce|C|red enchilada sauce,green enchilada sauce
salsa|C|salsa verde,pico de gallo
olives|C|black olives,green olives,kalamata olives,olive
capers|C|caper
pickles|C|dill pickles,pickle slices,pickled jalapeños,pickled jalapenos
toor dal|C|thuvara parippu,tuvar dal,arhar dal,pigeon peas,parippu,sambar dal,tur dal,split pigeon peas,sambar parippu|i
moong dal|C|cherupayar parippu,split moong,mung dal,yellow moong dal,split mung beans,yellow lentils,split yellow moong|i
urad dal|C|uzhunnu,black gram,urad,white urad dal,split urad dal,uzhunnu parippu,husked black gram|i
chana dal|C|kadala parippu,bengal gram,split chickpeas|i
red lentils|C|masoor dal,masoor,pink lentils
green gram|C|cherupayar,moong beans,mung beans,whole moong|i
lentils|C|brown lentils,green lentils,lentil,dal,dhal
salt|S|kosher salt,sea salt,table salt,uppu,fine salt,flaky salt,rock salt|z
black pepper|S|pepper,ground black pepper,kurumulaku,peppercorn,peppercorns,black peppercorns,freshly ground black pepper,ground pepper,white pepper,pepper powder,crushed black pepper|z
turmeric|S|turmeric powder,ground turmeric,manjal,manjal podi,haldi,tumeric,tumeric powder,ground tumeric
chili powder|S|red chili powder,chilli powder,mulaku podi,mulakupodi,kashmiri chili powder,kashmiri chilli powder,cayenne,cayenne pepper,red chilli powder,kashmiri red chili powder,ground cayenne,ancho chili powder,ground red chili,kashmiri chili,chile powder,ancho chile powder
coriander powder|S|ground coriander,malli podi,mallipodi,coriander seeds,coriander seed,coriander,malli,dhania,dhania powder
cumin|S|cumin seeds,ground cumin,jeerakam,jeera,cumin seed,cumin powder,nalla jeerakam
mustard seeds|S|mustard seed,black mustard seeds,kaduku,rai|i
fenugreek|S|fenugreek seeds,uluva,methi seeds,methi,fenugreek powder,kasuri methi,roasted fenugreek powder|i
fennel seeds|S|fennel seed,perumjeerakam,saunf,ground fennel,fennel powder
asafoetida|S|hing,kayam,asafetida|i
cinnamon|S|cinnamon stick,ground cinnamon,patta,karuvapatta,karuva patta,cinnamon sticks,ceylon cinnamon,mexican cinnamon
cardamom|S|cardamom pods,green cardamom,elakka,elaichi,cardamom powder,ground cardamom,cardamom pod,black cardamom
cloves|S|whole cloves,ground cloves,grambu,karayambu,clove
star anise|S|thakkolam
nutmeg|S|ground nutmeg,jathikka,grated nutmeg
mace|S|jathipathri
allspice|S|ground allspice
garam masala|S|garam masala powder,kerala garam masala
sambar powder|S|sambar podi,sambar masala,sambhar powder|i
biryani masala|S|biriyani masala|i
meat masala|S||i
dried red chilies|S|dried red chili,dry red chili,dry red chilies,dried red chillies,vattal mulaku,kollamulaku,red chilies,red chillies,kashmiri red chilies,whole red chilies,dried kashmiri chilies,red chili|i
dried mexican chiles|S|guajillo,guajillo chile,guajillo chiles,ancho,ancho chile,ancho chiles,pasilla,pasilla chile,arbol chile,chile de arbol,chiles de arbol,dried guajillo chile,dried ancho chile,dried chiles,guajillo peppers,ancho peppers,árbol chile,arbol,guajillo chili,ancho chili,arbol chili,dried guajillo peppers,dried ancho peppers,dried guajillo chili,dried ancho chili,morita
achiote paste|S|achiote,annatto,annatto paste
paprika|S|smoked paprika,sweet paprika
red pepper flakes|S|crushed red pepper,chili flakes,red chili flakes,crushed red pepper flakes,hot pepper flakes
oregano|S|dried oregano,mexican oregano,fresh oregano
italian seasoning|S|italian herbs
garlic powder|S|granulated garlic
onion powder|S|granulated onion
dry mustard|S|mustard powder,ground mustard
poultry seasoning|S|
taco seasoning|S|
seafood seasoning|S|old bay
bay leaves|S|bay leaf,bay
saffron|S|saffron threads,kunkumapoovu
ground ginger|S|dry ginger,chukku,dry ginger powder,dried ginger
sesame seeds|S|ellu,til,sesame
poppy seeds|S|kaskas,khus khus
tamarind|S|tamarind paste,puli,valan puli,tamarind pulp,tamarind concentrate
kudampuli|S|kudam puli,kodampuli,cambogia,gambooge,gamboge,malabar tamarind,kokum,fish tamarind,cocum,garcinia|i
sugar|B|white sugar,granulated sugar,caster sugar,panchasara,superfine sugar,turbinado sugar,cane sugar|z
brown sugar|B|light brown sugar,dark brown sugar
powdered sugar|B|icing sugar,confectioners sugar,confectioners' sugar
jaggery|B|sharkara,gur,bellam,palm jaggery,jaggery syrup,sharkara,sharkkara|i
honey|B|then
maple syrup|B|pancake syrup
molasses|B|
corn syrup|B|light corn syrup
baking powder|B|
baking soda|B|soda,appakaram,bicarbonate of soda,cooking soda,bicarb soda
yeast|B|active dry yeast,instant yeast,dry yeast,rapid rise yeast
cocoa powder|B|cocoa,unsweetened cocoa powder,unsweetened cocoa,dutch process cocoa,natural cocoa powder
chocolate|B|dark chocolate,semisweet chocolate,bittersweet chocolate,baking chocolate,semi sweet chocolate,milk chocolate,mexican chocolate,unsweetened chocolate,chocolate bar
chocolate chips|B|semisweet chocolate chips,chocolate chip,dark chocolate chips,semi-sweet chocolate chips
vanilla|B|vanilla extract,pure vanilla extract,vanilla bean,vanilla bean paste
gelatin|B|powdered gelatin,unflavored gelatin,gelatin powder
cream of tartar|B|
coffee|B|instant coffee,espresso,espresso powder,strong coffee,brewed coffee,instant espresso powder,brewed espresso
tea|B|tea leaves,chaya podi
cooking oil|O|vegetable oil,canola oil,neutral oil,oil,sunflower oil,avocado oil,corn oil,frying oil,nonstick spray,cooking spray,grapeseed oil,peanut oil|z
coconut oil|O|velichenna|i
rose water|O|rosewater,panineer|i
water chestnuts|C|water chestnut
olive oil|O|extra virgin olive oil
sesame oil|O|toasted sesame oil,gingelly oil,nallenna
vinegar|O|white vinegar,apple cider vinegar,cider vinegar,red wine vinegar,white wine vinegar,distilled white vinegar,rice vinegar,vinagiri
balsamic vinegar|O|balsamic
soy sauce|O|
worcestershire sauce|O|worcestershire
hot sauce|O|tabasco,sriracha
ketchup|O|tomato ketchup,catsup
mustard|O|dijon mustard,yellow mustard,dijon
mayonnaise|O|mayo
barbecue sauce|O|bbq sauce
burger sauce|O|special sauce
fish sauce|O|
liquid smoke|O|
red wine|O|dry red wine
white wine|O|dry white wine,cooking wine
marsala wine|O|marsala,dry marsala,sweet marsala,dry marsala wine
beer|O|
rum|O|dark rum,brandy,amaretto,kahlua,coffee liqueur,cognac
pesto|O|basil pesto
jam|O|jelly,preserves
lard|O|shortening,vegetable shortening,manteca
peanut butter|N||n
tahini|N|
cashews|N|cashew,cashew nuts,cashew nut,kashuvandi,andiparippu,kaju|n
almonds|N|almond,badam,sliced almonds,almond flour,slivered almonds,ground almonds|n
walnuts|N|walnut|n
pecans|N|pecan|n
pistachios|N|pistachio,pista|n
peanuts|N|peanut,kappalandi,nilakkadala,groundnuts,roasted peanuts|n
pine nuts|N|pine nut,pignoli|n
hazelnuts|N|hazelnut,nutella,chocolate hazelnut spread|n
water|O|cold water,warm water,hot water,boiling water,ice water,ice,vellam,lukewarm water,cooking water,pasta water,reserved pasta water,ice cubes|z
`;
const ODD = {chilies:'chili', chillies:'chili', chiles:'chile', chilis:'chili', chillis:'chili', chilli:'chili', chile:'chile', leaves:'leaf', loaves:'loaf', halves:'half', tomatoes:'tomato', potatoes:'potato', mangoes:'mango', yolks:'yolk', radishes:'radish', peaches:'peach', anchovies:'anchovy', molasses:'molasses', asparagus:'asparagus', couscous:'couscous', hummus:'hummus', swiss:'swiss', brussels:'brussels', cheeses:'cheese', slices:'slice', shrimps:'shrimp', prawns:'prawn', curds:'curd', grits:'grits', bass:'bass', buns:'bun', cookies:'cookie', tortillas:'tortilla', limes:'lime', dates:'date', olives:'olive', grapes:'grape', cloves:'clove', spices:'spice', noodles:'noodle', pickles:'pickle', chives:'chives', oats:'oats', clams:'clam', eggs:'egg', peas:'pea', allspice:'allspice', hummus2:'hummus', mussels:'mussel', muscles:'muscle', yes:'yes', this:'this', its:'its', is:'is', has:'has', was:'was', us:'us', plus:'plus', less:'less', gas:'gas', series:'series', lettuce:'lettuce', citrus:'citrus', stress:'stress', avocados:'avocado', jalapeños:'jalapeño'};
export const one = w => { // the same rough singular for the list and for whatever she says
  if (ODD[w]) return ODD[w]; if (w.length < 4 || !/s$/.test(w) || /(ss|us|is)$/.test(w)) return w;
  if (/ies$/.test(w)) return w.slice(0, -3) + 'y'; if (/(ch|sh|x|ss|z)es$/.test(w)) return w.slice(0, -2); return w.slice(0, -1);
};
export const words = s => String(s).toLowerCase().normalize('NFC').replace(/[’‘]/g, "'").replace(/[^\p{L}\p{M}\d%'&-]+/gu, ' ').replace(/(^|\s)['-]+|['-]+(?=\s|$)/g, ' ').trim().split(/\s+/).filter(Boolean).map(one);
export const FOOD = {}, ALIAS = new Map(); let LONG = 1;
for (const l of LIST.trim().split('\n')) {
  const [key, shelf, more = '', marks = ''] = l.split('|');
  FOOD[key] = {key, shelf, indian: marks.includes('i'), nut: marks.includes('n'), always: marks.includes('z')};
  for (const a of [key, ...more.split(',')]) { const w = words(a); if (!w.length) continue; const k = w.join(' '); if (!ALIAS.has(k)) ALIAS.set(k, key); LONG = Math.max(LONG, w.length); const p = k.replace(/-/g, ' '); if (p !== k && !ALIAS.has(p)) ALIAS.set(p, key); const q = p.normalize('NFD').replace(/\p{M}/gu, ''); if (q !== p && !ALIAS.has(q)) ALIAS.set(q, key); }
}
export const SHELF = {P:'Vegetables and fruit', M:'Meat and fish', D:'Milk, cheese and eggs', G:'Rice, bread and pasta', C:'Cans, beans and lentils', S:'Spices and herbs', B:'Baking', O:'Oils and sauces', N:'Nuts and dried fruit', X:'Other'};
/* Every food named in a piece of text, longest names first: [{key, at, len}] */
export function foods(text) {
  const w = Array.isArray(text) ? text : words(text), out = [];
  for (let i = 0; i < w.length;) {
    let hit = 0;
    for (let n = Math.min(LONG, w.length - i); n > 0 && !hit; n--) { const s = w.slice(i, i + n).join(' '), k = ALIAS.get(s) || ALIAS.get(s.replace(/-/g, ' ')); if (k) { out.push({key:k, at:i, len:n}); hit = n; } }
    i += hit || 1;
  }
  return out;
}
/* The food behind one recipe line: a list of choices ("basil or parsley" has two). A choice like "salt+black pepper" needs both. */
const WEAK = new Set(['water']);
export function keysFor(name) {
  let s = String(name).toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/,.*$/, ' ');
  const parts = s.split(/\s+or\s+|\s*\/\s*/), res = [];
  for (const p of parts) { const f = foods(p); if (!f.length) continue; if (/\band\b|&/.test(p) && f.length > 1) res.push([...new Set(f.map(x => x.key))].join('+')); else res.push((f.filter(x => !WEAK.has(x.key)).sort((a, b) => b.len - a.len || b.at - a.at)[0] || f[0]).key); }
  return [...new Set(res)];
}
/* Nuts, for anyone at her table who can't have them. sure: it's in the recipe. maybe: optional, in a note or a step, or hiding in something from a jar */
const HIDE = [[/\b(?:macadamias?|brazil nuts?|(?<!water )chestnuts?)\b/i, 'nuts'], [/\b(?:marzipan|frangipane|amaretti|almond (?:extract|paste))\b/i, 'almonds'], [/\bpralines?\b/i, 'nuts'], [/\b(?:mixed |chopped |toasted |roasted )?nuts?\b(?![- ]free)/i, 'nuts']], JAR = [[/\bpesto\b/i, 'pesto'], [/\bpeanut oil\b/i, 'peanut oil'], [/\bamaretto\b/i, 'amaretto'], [/\b(?:granola|muesli|trail mix)\b/i, 'nuts'], [/\bsatay\b/i, 'peanuts'], [/\bmole (?:sauce|paste|poblano)\b/i, 'mole']];
const named = t => { const s = String(t || ''), k = foods(s).map(f => f.key).filter(x => FOOD[x].nut); for (const [r, n] of HIDE) if (r.test(s) && !(n === 'nuts' && k.length)) k.push(n); return k; };
export function nutty(ing, steps = []) {
  const sure = new Set(), maybe = new Set();
  for (const i of ing) { const t = i.n + ' ' + (i.note || ''); if (i.opt) named(t).forEach(k => maybe.add(k)); else { named(i.n).forEach(k => sure.add(k)); named(i.note).forEach(k => maybe.add(k)); } for (const [r, n] of JAR) if (r.test(t)) maybe.add(n); }
  for (const s of steps) named(s.t ?? s).forEach(k => maybe.add(k));
  for (const k of sure) maybe.delete(k); if (sure.size || maybe.size > 1) maybe.delete('nuts'); if (sure.size > 1) sure.delete('nuts'); return {sure:[...sure], maybe:[...maybe]};
}
/* Things that stand in for each other well enough at home. have -> what to say */
export const SWAP = {
  'shallots': {'onion': 'Use onion instead'}, 'green onions': {'onion': 'Use a little onion instead', 'chives': 'Use chives instead'}, 'onion': {'shallots': 'Use shallots instead'},
  'lime': {'lemon': 'Use lemon instead'}, 'lemon': {'lime': 'Use lime instead'}, 'buttermilk': {'yogurt': 'Thin some yogurt with a little milk', 'milk': 'Stir 1 tablespoon lemon juice or vinegar into 1 cup milk'},
  'kudampuli': {'tamarind': 'Use tamarind instead'}, 'ghee': {'butter': 'Use butter instead'}, 'butter': {'ghee': 'Use ghee instead'}, 'coconut oil': {'cooking oil': 'Use your everyday oil instead'}, 'olive oil': {'cooking oil': 'Your everyday oil is fine too'},
  'sour cream': {'yogurt': 'Use thick plain yogurt instead'}, 'yogurt': {'sour cream': 'Use sour cream instead'}, 'mexican crema': {'sour cream': 'Use sour cream with a splash of milk'},
  'jalapeño': {'green chilies': 'Use fewer green chilies instead'}, 'green chilies': {'jalapeño': 'Use jalapeño instead'}, 'jaggery': {'brown sugar': 'Use brown sugar instead'}, 'brown sugar': {'jaggery': 'Use jaggery instead'},
  'chicken broth': {'beef broth': 'Use beef broth instead'}, 'beef broth': {'chicken broth': 'Use chicken broth instead'}, 'monterey jack': {'cheddar cheese': 'Use cheddar instead', 'mozzarella': 'Use mozzarella instead'}, 'cheddar cheese': {'monterey jack': 'Use Monterey Jack instead'},
  'heavy cream': {'half and half': 'Use half and half. It will be a little thinner'}, 'ginger garlic paste': {'ginger+garlic': 'Crush ginger and garlic together'}, 'rice flour': {}, 'arborio rice': {}, 'bread flour': {'flour': 'Use all-purpose flour instead'}, 'cake flour': {'flour': 'Use all-purpose flour instead'},
  'berries': {'strawberries': 'Use strawberries', 'blueberries': 'Use blueberries', 'raspberries': 'Use raspberries'}, 'parsley': {'cilantro': 'Use cilantro if you like it'}, 'canned tomatoes': {'tomatoes': 'Use ripe fresh tomatoes instead'}, 'ripe plantain': {'bananas': 'Use firm, just ripe bananas'},
  'raw rice': {'rice': 'Use any plain white rice'}, 'matta rice': {'rice': 'Use plain white rice'}, 'vinegar': {'lemon': 'Use lemon juice instead'}, 'steak': {'beef': 'Use thin slices of beef'}, 'cashews': {}, 'chocolate': {'chocolate chips': 'Use chocolate chips instead'}, 'chocolate chips': {'chocolate': 'Chop up a chocolate bar'}, 'honey': {'maple syrup': 'Use maple syrup instead'}, 'cotija cheese': {'parmesan': 'Use parmesan instead'},
};
/* have: Set of keys. Says whether one recipe line is covered: {ok, how} */
export function covers(have, choices) {
  if (!choices || !choices.length) return {ok:null};
  const got = k => k.split('+').every(x => have.has(x) || FOOD[x]?.always);
  for (const c of choices) if (got(c)) return {ok:true};
  for (const c of choices) for (const [k, say] of Object.entries(SWAP[c] || {})) if (got(k)) return {ok:true, how:say};
  return {ok:false};
}
/* What she said, turned into food. "I have chicken and two onions but no eggs, and I need milk" */
const FILL = new Set('i we have has had got get a an the some of and or also plus there there\'s is are in my our kitchen fridge freezer pantry cupboard shelf counter um uh so okay ok yeah yes well then like just little bit lots lot few couple bag bags box boxes can cans jar jars bottle bottles pack packet packets pound pounds piece pieces bunch half full whole one two three four five six seven eight nine ten dozen left leftover leftovers fresh frozen dried dry big small large still too with that it this these those more many much let me see what else think maybe about to for on at from here know i\'ve we\'ve i\'m oh and then hmm now today yesterday bought buy need want right good old new organic container tub carton gallon kind type other another cut up chopped sliced cooked raw'.split(' ').map(one));
/* Malayalam comes out of the microphone spelled many ways (thakali, savaala, chemeen), so a near miss counts when it starts the same */
const MALA = 'savala sabola chuvannulli veluthulli thakkali urulakizhangu muttakoos vendakka vazhuthananga vellarikka vellari mathanga kumbalanga pavakka muringakka vazhakka ethakka ethapazham thenga nalikeram kariveppila malliyila naranga kaithachakka kozhi pothirachi panniyirachi aattirachi neymeen karimeen chemmeen njandu kallummakkaya koonthal thairu jeerakasala kuthari pachari arippodi gothambu semiya kadala parippu cherupayar uzhunnu kurumulaku mulakupodi mallipodi jeerakam kaduku uluva perumjeerakam karuvapatta elakka grambu karayambu thakkolam jathikka jathipathri kollamulaku kudampuli panchasara sharkara velichenna kashuvandi andiparippu kappalandi nilakkadala'.split(' '), guess = new Map();
const apart = (a, b) => { let p = Array.from({length:b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
export const heard = w => { if (w.length < 5 || ALIAS.has(w) || FILL.has(w)) return w; if (guess.has(w)) return guess.get(w); let best = w, d = w.length > 7 ? 3 : 2; for (const m of MALA) { if (m[0] !== w[0] || Math.abs(m.length - w.length) > 2) continue; const x = apart(m, w); if (x < d && x / m.length < .26) { d = x; best = m; } } guess.set(w, best); return best; };
export function hear(text) {
  const t = ' ' + String(text).toLowerCase().replace(/[’‘]/g, "'") + ' ';
  const chunks = t.replace(/\b(?:i|we)\s+(?:need|want)(?:\s+to\s+(?:buy|get|pick up))?\b|\b(?:have to|need to|should|must)\s+(?:buy|get|pick up)\b/g, ' \u0001buy ')
    .replace(/\b(?:don't|do not|dont|didn't|doesn't) have(?: any)?\b|\b(?:ran|run|running|all|am|are|we're|i'm|i am|we are)?\s*out of\b|\bno more\b|\bfinished(?: the| all the)?\b|\bused up(?: the| all the)?\b|\bno\b|\bwithout\b/g, ' \u0001no ')
    .replace(/\b(?:but|however)\b|\b(?:i|we)(?:'ve)? (?:have|got|also have|do have|still have)\b|\bthere(?:'s| is| are)\b|[.;!?\n]/g, ' \u0001have ').split('\u0001');
  const add = [], gone = [], buy = [], rest = [];
  for (const c of chunks) {
    const m = c.match(/^(have|no|buy)\b/), to = m?.[1] === 'no' ? gone : m?.[1] === 'buy' ? buy : add, w = words(m ? c.slice(m[0].length) : c).map(heard), f = foods(w); let i = 0, run = [];
    const flush = () => { if (run.length) rest.push(run.join(' ')); run = []; };
    for (const x of [...f, {at:w.length, len:0}]) { for (; i < x.at; i++) if (FILL.has(w[i]) || /^\d/.test(w[i]) || w[i].length < 3) flush(); else run.push(w[i]); flush(); if (x.key) to.push(x.key); i = x.at + x.len; }
  }
  const u = a => [...new Set(a)];
  return {add:u(add).filter(k => !FOOD[k].always), gone:u(gone), buy:u(buy), rest:u(rest).slice(0, 4)};
}
/* Names to offer while she types */
const NAMES = Object.keys(FOOD).filter(k => k !== 'water');
export function suggest(q, n = 6) {
  const s = words(q).join(' '); if (!s) return []; const hit = new Map();
  for (const [a, k] of ALIAS) { if (FOOD[k].always) continue; const p = a === s ? 0 : a.startsWith(s) ? 1 : a.split(' ').some(x => x.startsWith(s)) ? 2 : 9; if (p < 9) hit.set(k, Math.min(hit.get(k) ?? 9, p + (k.length > 14 ? .2 : 0) + (a === k ? 0 : .3))); }
  return [...hit].sort((a, b) => a[1] - b[1] || a[0].length - b[0].length).slice(0, n).map(x => x[0]);
}
