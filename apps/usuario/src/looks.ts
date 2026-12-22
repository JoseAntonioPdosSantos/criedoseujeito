// Which 3D component stands for each thing a shop sells. The name of the option
// is read first, because it is the most precise thing there is; the drawing a
// shop picked in the panel answers for names nothing here knows. Only these
// keys and colours reach the renderers.
import type {PQuestion} from './types';

export type Role = 'shape' | 'sponge' | 'filling' | 'frosting' | 'color' | 'finish' | 'decoration' | 'layers' | 'package'
  | 'syrup' | 'theme' | 'accessory' | 'structure';

export const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
type Table = [string, RegExp][];
const find = (table: Table, name: string) => table.find(([, words]) => words.test(plain(name)))?.[0];

// In every table the specific words come first: the first match wins.
const SHAPE: Table = [['number', /numero/], ['letter', /letra/], ['oval', /oval/], ['octagon', /octog/], ['flower', /flor/],
  ['star', /estrela/], ['half-moon', /meia.?lua/], ['wavy', /ondulad/], ['ring', /furo|buraco|vulc/], ['rectangle', /retang|assadeira/], ['hexagon', /hexag/], ['heart', /coracao/],
  ['square', /quadrad/], ['round', /redond|cilindr|tradicional|esculpid|personaliz/]];

const SPONGE: Table = [['red-velvet', /red ?velvet/], ['#8A5A36', /chocolate meio amargo|amargo/], ['#EFE0BC', /chocolate branco/],
  ['chocolate', /chocolate|cacau|brigadeiro/], ['carrot', /cenoura/], ['cornmeal', /fuba|milho/], ['orange', /laranja/],
  ['lemon', /limao/], ['coconut', /coco/], ['#E9C24C', /maracuja/], ['#EFC850', /abacaxi/], ['#E79AA0', /morango/],
  ['#B9783F', /banana/], ['#C28A52', /maca/], ['#C9A66B', /nozes|amendoas|castanha|avela|macadamia|amendoim|pacoca/],
  ['#8C6A4A', /cafe|cappuccino|tiramis/], ['#B57A45', /canela|especiarias|churros|mel\b|doce de leite|caramelo|rum/],
  ['#A9B86A', /pistache|matcha/], ['#E7A24F', /damasco|pessego/], ['#9E3B5A', /frutas vermelhas|framboesa|cereja/],
  ['#6E6A9E', /blueberry|mirtilo|amora/], ['#D9C08E', /mandioca|aipim/], ['#B98A55', /integral|vegan|acucar|low carb|gluten|lactose/],
  ['#D8B37A', /mesclada|formigueiro/], ['vanilla', /branca|baunilha|amanteig|pao de lo|neutra/]];

const FILLING: Table = [['#F1DDB4', /brigadeiro branco|ganache branca|chocolate branco/], ['#2E170D', /meio amargo|belga|trufa/],
  ['#6B3A22', /ganache ao leite|mousse de chocolate|nutella|avela|ovomaltine|crocante/], ['#4A3B36', /oreo/],
  ['red-fruits', /frutas vermelhas|framboesa|amora|geleia/], ['strawberry', /morango/], ['#7E2B52', /uva|ameixa|mirtilo/],
  ['#A81E3A', /cereja/], ['dulce-de-leche', /doce de leite|quatro leites|caramelo|praline|cajuzinho|pe de moleque/],
  ['milk-powder', /ninho|leite em po|leite condensado|beijinho/], ['#F7F1E3', /coco|cocada|cream cheese|mascarpone/],
  ['#E9C24C', /maracuja|abacaxi/], ['#F2DF7A', /limao/], ['#EDA04A', /pessego|damasco/], ['#D9A441', /banana|maca|especiarias|churros/],
  ['#A51E2D', /goiab|romeu/], ['#C9641E', /abobora/], ['#A9B86A', /pistache/], ['#B08050', /pacoca|nozes|amendoas|macadamia|castanha/],
  ['#8C6A4A', /cafe|cappuccino|tiramis/], ['brigadeiro', /brigadeiro|chocolate|ganache/], ['vanilla-cream', /creme|baunilha|belga/],
  ['mousse', /mousse/]];

// A topping is a way of covering and, often, a colour of its own.
const FROSTING: Table = [['powdered-sugar', /acucar (de confeiteiro|confeiteiro|impalpavel)|polvilh/], ['cinnamon', /canela/],
  ['fondant#EFE3C8', /marzipa/], ['fondant#F6EBCF', /pasta de leite/], ['fondant', /pasta americana/],
  ['mirror#D9486A', /glace de frutas/], ['mirror', /espelhad|mirror/], ['meringue', /merengue|marshmallow/],
  ['milk#FDFBF5', /glace/], ['whipped#8A5A3C', /chant.*(chocolate|cacau)/], ['whipped#F8EDD0', /chant.*\b(ninho|leite)\b/],
  ['whipped', /chant|^nata\b/], ['buttercream', /butter|amanteigad/], ['whipped#FBF6EA', /cream cheese|iogurte/],
  ['ganache#EBD5A6', /ganache branca/], ['ganache#6B3A22', /ganache ao leite/], ['whipped#7A4A33', /ganache aerada/],
  ['ganache', /ganache/], ['goiabada', /goiab/], ['cream#F2DFB0', /brigadeiro branco/], ['cream#F7F0DC', /beijinho/],
  ['cream#3A2013', /brigadeiro/], ['cream#B5712F', /doce de leite/], ['milk#B5712F', /caramelo/], ['lemon', /limao/],
  ['milk', /leite|ninho|branco/], ['chocolate', /chocolate|cacau/]];

// Colours, most specific first; "/metal" shines and "/pearl" has a soft glow.
const COLOR: Table = [['rainbow', /arco|furta|iridesc/], ['#EBC455/metal', /dourado|ouro metal/], ['#D5DAE2/metal', /prata/],
  ['#D68A62/metal', /cobre/], ['#B58A52/metal', /bronze/], ['#EAB4A2/metal', /rose ?gold/], ['#F4EFE6/pearl', /perolad/],
  ['#F5C6E0', /rosa bebe|rosa claro|rosa pastel/], ['#C4878B', /rosa antigo/], ['#D79A9E', /rosa cha/], ['#E9B7B0', /blush/],
  ['#EE6AA7', /chiclete/], ['#E4317F', /pink|magenta/], ['#FF4FA3', /neon/], ['#C2338A', /fucsia/], ['rose', /^rosa/],
  ['#BFE0F2', /azul (bebe|pastel|serenity)/], ['#8EC9EE', /azul ceu/], ['#2F5BC4', /royal/], ['#1F2F5C', /marinho/],
  ['#1F5F6E', /petroleo/], ['#6FD0C4', /tiffany/], ['#35B9C6', /turquesa/], ['blue', /azul/],
  ['#BFE8CF', /verde (menta|agua|pastel)/], ['#8A8F4A', /oliva/], ['#55703F', /musgo/], ['#5B6440', /militar/], ['#177A55', /esmeralda/],
  ['#1E8F3E', /bandeira/], ['#A9C77B', /verde pistache/], ['#9CAF88', /salvia/], ['green', /verde/],
  ['#F8E9A1', /amarelo (pastel|bebe)/], ['#E6B422', /amarelo ouro|mostarda/], ['#F5D033', /amarelo/],
  ['#F8CBA0', /laranja pastel|pessego/], ['#F08A2C', /laranja/], ['#EF7F68', /coral|salmao/], ['#B65A3A', /terracota/],
  ['#B3122D', /cereja|vermelho(?! vinho)/], ['#6E1F2E', /vinho|bordo|marsala/], ['#CBB6E6', /lilas|lavanda/], ['#8E5BC0', /violeta|roxo(?! uva)/],
  ['#5E2A6E', /ameixa|uva/], ['#2B2428', /preto/], ['#9A9A9E', /cinza/], ['#FDFCF8', /branco/], ['#EFE4CE', /off|creme|champagne/],
  ['#E3C3A8', /nude/], ['#DCC7A0', /areia|bege/], ['#C08A4A', /caramelo/], ['#8B6F5C', /taupe/], ['cocoa', /marrom|chocolate|cafe|cacau/],
  ['ivory', /marfim/]];

const FINISH: Table = [['drip', /drip|escorrid/], ['semi-naked', /semi ?naked/], ['naked', /naked/], ['fault-line', /fault/],
  ['ombre-side', /degrade horizontal/], ['ombre', /ombre|degrade/], ['marble', /marmor/], ['watercolor', /aquarel/], ['brush', /pincel/],
  ['painting', /pintura/], ['airbrush', /aerograf/], ['transfer', /transfer/], ['gold-leaf', /folha de ouro/],
  ['silver-leaf', /folha de prata/], ['mirror', /espelhad/], ['metallic', /metalic/], ['pearl', /perolad|acetinad/],
  ['craquele', /craquel/], ['velvet', /velvet|aveluda/], ['grainy', /granulad/], ['wood', /madeira/], ['fabric', /tecido/],
  ['basket', /cesta|cestaria/], ['lace', /renda/], ['geometric', /geometr/], ['waves', /ondulad|ondas/], ['comb', /pente/],
  ['spatula', /espatula/], ['rustic', /rustic/], ['lambeth', /lambeth/], ['ruffles', /ruffle|babado/], ['rosettes', /roseta/],
  ['scales', /escama/], ['shells', /concha/], ['borders', /borda(s)? trabalhad/], ['floral', /floral/], ['sharp', /quina/],
  ['rounded', /arredondad/], ['smooth', /liso|./]];

const DECORATION: Table = [
  ['side:granulado', /granulado nas laterais/], ['side:shavings', /raspas nas laterais/], ['chips', /gotas/], ['shavings', /raspas|lascas/],
  ['sprinkles', /granulado (colorido|belga)|confete|drageado/], ['granulado', /granulado/],
  ['candy:mm', /m&m/], ['candy:ferrero', /ferrero/], ['candy:kinder', /kinder/], ['candy:kitkat', /kit ?kat/], ['candy:oreo', /oreo/],
  ['candy:bis', /\bbis\b/], ['candy:bombom', /bombo/], ['candy:truffle', /trufa/], ['candy:plaques', /placas/], ['candy:basket', /cestinha/],
  ['candy:arabesque', /arabesco/], ['candy:threads', /fios de/], ['candy:lollipop', /pirulito/], ['candy:chocolates', /mini chocolate/],
  ['candy:brigadeiro', /brigadeiro/], ['candy:beijinho', /beijinho/], ['candy:macaron', /macaron/], ['candy:meringue', /suspiro|merengue/],
  ['candy:marshmallow', /marshmallow/], ['candy:cookie', /cookie/], ['candy:donut', /donut/], ['candy:wafer', /wafer/],
  ['candy:biscuit', /biscoito(?!.*farofa)/], ['candy:lace', /renda/], ['crumble', /farofa|crocante(?! de castanha)/],
  ['pearls:crisp', /crispearl/], ['pearls:silver', /perolas metalicas/], ['pearls:white', /perola/],
  ['dust:gold', /po dourado|folha de ouro|ouro/], ['dust:silver', /po prateado|folha de prata|prata/], ['dust:glitter', /glitter/],
  ['dust:pearl', /po perolado|aveludado/], ['dust:paint', /corante|pintura|aerograf/],
  ['topper:wedding', /noivo|casamento/], ['topper:age', /idade|numeric|numero/], ['topper:name', /nome|letras/],
  ['topper:birthday', /aniversario|faisca|especiais/], ['topper:figure', /personage|boneco|figura|miniatura|modelad.*pasta/],
  ['topper:plaque', /plaqu|placa|topper|topo|tema/],
  ['orn:bows', /lacos?\b/], ['orn:ribbons', /fita/], ['orn:butterflies', /borboleta/], ['orn:stars', /^estrelas/], ['orn:hearts', /coracoe|coracao/],
  ['orn:rainbow', /arco/], ['bear', /ursinho|urso/], ['animals', /anima|safari/], ['stars', /nuven|estrela/],
  ['leaves:sugar', /folhas de acucar/], ['leaves:green', /folha/],
  ['flowers:lavender', /lavanda/], ['flowers:sunflower', /girass/], ['flowers', /flor|rosas|orquidea|margarida/],
  ['fruit:grape', /\buva/], ['fruit:cherry', /cereja/], ['fruit:raspberry', /framboesa/], ['fruit:blackberry', /amora/],
  ['fruit:blueberry', /mirtilo|blueberry/], ['fruit:kiwi', /kiwi/], ['fruit:mango', /manga\b/], ['fruit:pineapple', /abacaxi/],
  ['fruit:peach', /pessego/], ['fruit:fig', /figo/], ['fruit:physalis', /physalis/], ['fruit:lemon', /limao/], ['fruit:orange', /laranja/],
  ['coconut', /coco/], ['raisins', /passas/], ['nuts', /nozes|castanha|amendoim|amendoa/], ['strawberries', /morango/], ['fruits', /fruta/],
  ['cream', /chantil|chantininho/], ['candle', /vela/], ['knife', /faca|espatula/], ['gift', /embalagem/], ['card', /cartao/], ['columns', /coluna/]];

const SYRUP: Table = [['#3A2013', /chocolate|cacau/], ['#E9B430', /maracuja|abacaxi/], ['#C9D84A', /limao/], ['#F09A2E', /laranja|pessego/],
  ['#6B4028', /cafe/], ['#B1223F', /frutas vermelhas|morango|cereja/], ['#B5712F', /doce de leite|caramelo|mel/],
  ['#F7F3E6', /coco|leite/], ['#E8CF9A', /baunilha|amendoa|rum|licor/], ['#E8D9B5', /./]];

const THEME: Table = [['reveal', /revela/], ['baptism', /batiz|batismo|comunhao/], ['month', /mesvers/], ['baby', /bebe|fralda/],
  ['wedding', /casamento|noivado|bodas/], ['birthday', /aniversario|festa/]];

const PACKAGE: Table = [['kit', /kit/], ['box', /caixinha|caixa$/], ['bow', /laco|presente|especial/], ['plastic', /plastico/], ['lid', /tampa/]];

const NAMES: Record<Role, Table> = {
  shape: SHAPE, sponge: SPONGE, filling: FILLING, frosting: FROSTING, color: COLOR, finish: FINISH, decoration: DECORATION,
  accessory: DECORATION, structure: [['columns', /coluna/]], layers: [], package: PACKAGE, syrup: SYRUP, theme: THEME,
};

export function lookOf(role: Role, option: {name: string; look?: string}): string {
  return find(NAMES[role], option.name) ?? (option.look && option.look !== 'generic' ? option.look : 'generic');
}

// The contents of one layer of a pot, as "sponge:key" or "filling:key".
export function layerOf(name: string): string {
  if (/massa|bolo|biscoito/.test(plain(name))) return `sponge:${find(SPONGE, name) ?? 'vanilla'}`;
  return `filling:${find(FILLING, name) ?? 'generic'}`;
}

// The savoury and the sweet pieces of a tray: a form and a colour.
const PIECES: [RegExp, string, string][] = [
  [/coxinha/, 'drop', '#D08A2E'], [/bolinha de queijo/, 'ball', '#E3A93F'], [/calabresa/, 'ball', '#B5561F'],
  [/aipim|mandioca/, 'ball', '#E0B35A'], [/bacalhau/, 'oval', '#D9A04E'], [/camarao empanado/, 'shrimp', '#E08A3C'],
  [/bolinh.*camarao/, 'ball', '#D97B34'], [/milho/, 'ball', '#EDC23B'], [/bolinh/, 'ball', '#A65E22'], [/croquete/, 'roll', '#B9732A'],
  [/kibe|quibe/, 'kibbe', '#6E3A18'], [/risol/, 'half', '#D99A3A'], [/pastel assado/, 'half', '#D9A45A'], [/pastel/, 'flat', '#E6B04A'],
  [/churro/, 'churro', '#B9772E'], [/empadinha/, 'pie', '#D9A04A'], [/esfiha|esfirra/, 'open', '#D9A866'], [/enroladinho/, 'sausage', '#C98A3E'],
  [/pao de queijo/, 'ball', '#EBCB7A'], [/pao de|trouxinha/, 'bun', '#C58A45'], [/pizza/, 'pizza', '#C9402C'], [/hamburg/, 'burger', '#C98E45'],
  [/hot ?dog|doguinho/, 'hotdog', '#C98E45'], [/empanada/, 'half', '#C9893A'], [/cigarette|cigarrete/, 'stick', '#D9A04A'],
  [/focaccia/, 'square', '#D4A55A'], [/folhado/, 'square', '#E3B45A'], [/croissant/, 'crescent', '#D08F3A'], [/vol.?au/, 'ring', '#DFAE62'],
  [/quiche/, 'pie', '#E3B94E'], [/tortelet|barquet/, 'boat', '#D9A45A'], [/ramequim|ramiquim/, 'cup', '#E8E2D6'],
  [/espetinho/, 'skewer', '#9A5A24'], [/sanduich|lanch/, 'sandwich', '#F0DDB0'], [/barquinha|pate/, 'boat', '#E8C27A'],
  [/brigadeiro branco|ninho/, 'sweet', '#F3E3BF'], [/brigadeiro|trufa/, 'sweet', '#3E2016'], [/beijinho|coco/, 'sweet', '#F7F3E6'],
  [/cajuzinho|pacoca|amendoim/, 'sweet', '#B5823F'], [/moranguinho|morango|bicho/, 'sweet', '#C0304A'], [/pistache/, 'sweet', '#9CB45A'],
  [/limao/, 'sweet', '#D7D86A'], [/maracuja/, 'sweet', '#EFC02E'], [/uva/, 'sweet', '#8E9E4A'], [/doce|olho de sogra|quindim/, 'sweet', '#E8A93A']];
export function pieceOf(name: string): {form: string; color: string} {
  const found = PIECES.find(([words]) => words.test(plain(name)));
  return found ? {form: found[1], color: found[2]} : {form: 'ball', color: '#C98A3E'};
}

// The role of a question: the one the shop declared, else what its title says.
// Only the drawing uses the guess; prices and steps follow the declared one.
const TITLES: [Role, RegExp][] = [['layers', /camada/], ['package', /embalagem|recipiente/], ['shape', /formato/], ['syrup', /calda|xarope/],
  ['frosting', /cobertura/], ['filling', /recheio/], ['theme', /finalidade|ocasiao|tipo de evento/], ['accessory', /acessorio|vela/],
  ['structure', /estrutura/], ['decoration', /complemento|finaliza|decora|tema|topo|adicional/], ['color', /^cor\b/],
  ['sponge', /sabor|massa|^base/]];
export function roleOf(a: PQuestion): Role | undefined {
  if (a.interaction === 'text' || a.interaction === 'size' || a.interaction === 'split') return;
  if (a.visual) return a.visual as Role;
  return TITLES.find(([, words]) => words.test(plain(a.name)) || words.test(plain(a.id)))?.[0];
}
