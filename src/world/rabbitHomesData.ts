import { sampleRingRoadPoint } from './terrain';
import type { BedDuvetPattern, SleepBlanketStyle } from '../textures/bedBlanketTextures';

export type RabbitHomeArchStyle =
  | 'giantCabin'
  | 'greenhouse'
  | 'sleepyCloud'
  | 'floralAtelier'
  | 'spotlessCottage'
  | 'daisyCabin'
  | 'miniBungalow'
  | 'bunnyBakery'
  | 'fashionStudio'
  | 'weddingVilla'
  | 'thickFootDojo'
  | 'roseLoft'
  | 'heartCottage'
  | 'velvetLoft'
  | 'handbagBoutique'
  | 'christmasCabin'
  | 'aibaStudio'
  | 'oilKingsPalace'
  | 'brotherHouse';

export type RabbitHomeFloorStyle = 'wood' | 'tatami' | 'marble' | 'pastel' | 'checker' | 'slate';

export type RabbitHomeActivityAnim =
  | 'sitting'
  | 'sleeping'
  | 'typing'
  | 'cooking'
  | 'eating'
  | 'kungfuKick'
  | 'kungfuPunch'
  | 'pose'
  | 'laisee'
  | 'smoking'
  | 'mulledWine'
  | 'repairing'
  | 'tidying'
  | 'photo';

export interface RabbitHomeOwnerOverride {
  hobbyAnim?: RabbitHomeActivityAnim;
  yardAnim?: RabbitHomeActivityAnim;
  headingHomeLinesZh?: string[];
  headingHomeLinesEn?: string[];
  insideHobbyLinesZh?: string[];
  insideHobbyLinesEn?: string[];
  insideRestLinesZh?: string[];
  insideRestLinesEn?: string[];
  yardLinesZh?: string[];
  yardLinesEn?: string[];
  leavingHomeLinesZh?: string[];
  leavingHomeLinesEn?: string[];
}

export interface RabbitHomeSpec {
  /** Unique identifier of the house itself (equals rabbitId for solo homes). */
  homeId: string;
  /** Primary rabbitId (kept for backwards compatibility; use ownerIds for all roommates). */
  rabbitId: string;
  /** All rabbits who live in this house (1 for solo homes, 2 for shared homes). */
  ownerIds: string[];
  /** Center X/Z in world space (along outer scenic ring road). */
  x: number;
  z: number;
  /** Facing yaw (points inward toward the ring road & village). */
  rotY: number;
  archStyle: RabbitHomeArchStyle;
  exteriorScale: number;
  colliderRadius: number;
  wallColor: string;
  roofColor: string;
  trimColor: string;
  doorColor: string;
  accentColor: string;
  interiorWallColor: string;
  interiorFloorStyle: RabbitHomeFloorStyle;
  rugColor: string;
  rugAccentColor: string;
  bedColor: string;
  bedAccentColor: string;
  bedPattern: BedDuvetPattern;
  /** 0..1 tendency to stay home longer / go home sooner (higher = more homebody). */
  homebodyBias: number;
  /** Whether this bunny can start already at home on initial load. */
  startHomeMode?: 'inside' | 'yard';
  hobbyAnim: RabbitHomeActivityAnim;
  yardAnim: RabbitHomeActivityAnim;
  restIsChair?: boolean;
  /** Bilingual labels & lines */
  homeNameZh: string;
  homeNameEn: string;
  signSubEn: string;
  hobbyActionZh: string;
  hobbyActionEn: string;
  hobbyStatusZh: string;
  hobbyStatusEn: string;
  restActionZh: string;
  restActionEn: string;
  restStatusZh: string;
  restStatusEn: string;
  headingHomeLinesZh: string[];
  headingHomeLinesEn: string[];
  insideHobbyLinesZh: string[];
  insideHobbyLinesEn: string[];
  insideRestLinesZh: string[];
  insideRestLinesEn: string[];
  yardLinesZh: string[];
  yardLinesEn: string[];
  leavingHomeLinesZh: string[];
  leavingHomeLinesEn: string[];
  /** Optional per-roommate animation & dialogue overrides for shared homes. */
  perOwnerOverrides?: Record<string, RabbitHomeOwnerOverride>;
}

interface RawHomeBlueprint extends Omit<RabbitHomeSpec, 'homeId' | 'ownerIds' | 'x' | 'z' | 'rotY'> {
  homeId?: string;
  ownerIds?: string[];
}

/**
 * 19 lovingly personalized home blueprints — covering every village rabbit PLUS the two Oil Kings!
 * Ordered smoothly along the scenic outer arc of the Ring Road (ESE -> East -> NE -> North -> NW -> West -> WSW).
 */
const RAW_HOME_BLUEPRINTS: RawHomeBlueprint[] = [
  {
    rabbitId: 'barnaby',
    archStyle: 'giantCabin',
    exteriorScale: 1.18,
    colliderRadius: 4.1,
    wallColor: '#f6ebd7',
    roofColor: '#275669',
    trimColor: '#e3c066',
    doorColor: '#6d5037',
    accentColor: '#3d748a',
    interiorWallColor: '#f8f0df',
    interiorFloorStyle: 'wood',
    rugColor: '#275669',
    rugAccentColor: '#e3c066',
    bedColor: '#3d748a',
    bedAccentColor: '#e3c066',
    bedPattern: 'plaid',
    homebodyBias: 0.65,
    hobbyAnim: 'sitting',
    yardAnim: 'sitting',
    restIsChair: true,
    homeNameZh: '巨B 巨型木屋',
    homeNameEn: "Giant B's Timber Cabin",
    signSubEn: 'GIANT B CABIN',
    hobbyActionZh: '按 E 坐巨型辦公椅嘆茶 ☕',
    hobbyActionEn: 'Press E — Lounge in Giant Office Chair ☕',
    hobbyStatusZh: '喺巨型辦公椅度嘆住茶打機，好爽～ ☕🪑',
    hobbyStatusEn: 'Lounging in the oversized office chair with warm tea~ ☕🪑',
    restActionZh: '按 E 瞓巨型大床 🛏️',
    restActionEn: 'Press E — Nap on XL Bed 🛏️',
    restStatusZh: '攤喺巨B張加大碼軟床度休息… zZz 🛏️',
    restStatusEn: 'Stretched out on the extra-large cozy bed… zZz 🛏️',
    headingHomeLinesZh: ['散完步啦，返去坐我張巨型辦公椅嘆下先～ 🪑', '行到有啲攰，返巨型木屋休息陣先！🏠'],
    headingHomeLinesEn: ['Nice stroll! Heading home to my giant office chair~ 🪑', 'Time to head back to my cabin and chill! 🏠'],
    insideHobbyLinesZh: [
      '坐返我最愛嘅巨型辦公椅，成隻兔即刻充滿電！🪑✨',
      '飲啖熱茶順便睇下今日兔國有咩新鮮事～ ☕',
      '話說呢張凳特別訂造㗎，完全撐得住我！💪',
    ],
    insideHobbyLinesEn: [
      'Back in my beloved giant office chair — instant recharge! 🪑✨',
      'Sipping warm tea and keeping an eye on Rabbit Kingdom~ ☕',
      'Custom reinforced chair just for my fluffiness! 💪',
    ],
    insideRestLinesZh: ['呼嚕嚕…巨型床真係特別好瞓… 💤', '休息多五分鐘就再出街搵大家玩… 🛏️'],
    insideRestLinesEn: ['Zzz… oversized beds hit different… 💤', 'Five more minutes of rest before going out… 🛏️'],
    yardLinesZh: ['喺自己門口曬下太陽，吹下微風好舒服～ ☀️', '門前塊地好闊落，啱晒我伸懶腰！🐾'],
    yardLinesEn: ['Soaking up sunshine right on my porch~ ☀️', 'Plenty of yard space for a giant stretch! 🐾'],
    leavingHomeLinesZh: ['充夠電啦！巨B出街巡村兼搵朋友玩！🐾', '休息完畢，出街睇下BBQ開咗爐未！🔥'],
    leavingHomeLinesEn: ['Fully recharged! Giant B heading out to explore! 🐾', 'Rest done — time to check on the village! 🔥'],
  },
  {
    rabbitId: 'clover',
    archStyle: 'greenhouse',
    exteriorScale: 0.94,
    colliderRadius: 3.5,
    wallColor: '#f7f3ea',
    roofColor: '#5b8db8',
    trimColor: '#d6cbb8',
    doorColor: '#8f7960',
    accentColor: '#7eb87a',
    interiorWallColor: '#f6f5ec',
    interiorFloorStyle: 'wood',
    rugColor: '#8eb8d9',
    rugAccentColor: '#f5e19e',
    bedColor: '#98bdd8',
    bedAccentColor: '#fff6e6',
    bedPattern: 'floral',
    homebodyBias: 0.58,
    startHomeMode: 'yard',
    hobbyAnim: 'sitting',
    yardAnim: 'sitting',
    homeNameZh: '木咀兔花房小屋',
    homeNameEn: "Clover's Flower Greenhouse",
    signSubEn: 'CLOVER GREENHOUSE',
    hobbyActionZh: '按 E 坐喺花窗邊發呆寫生 🌸',
    hobbyActionEn: 'Press E — Sketch Flowers & Daydream 🌸',
    hobbyStatusZh: '望住窗邊啲野花靜靜發呆… 好治癒 🌸☁️',
    hobbyStatusEn: 'Peacefully daydreaming among pressed wildflowers… 🌸☁️',
    restActionZh: '按 E 喺碎花床午睡 🛏️',
    restActionEn: 'Press E — Rest on Floral Bed 🛏️',
    restStatusZh: '聞住淡淡花香喺碎花床度瞓覺… 🌸💤',
    restStatusEn: 'Drifting off amidst gentle wildflower scent… 🌸💤',
    headingHomeLinesZh: ['我想返花房幫啲野花淋水同發下呆～ 🌸', '返屋企望下雲先… ☁️🏠'],
    headingHomeLinesEn: ['Heading home to water my wildflowers and daydream~ 🌸', 'Going back to my greenhouse to watch the clouds… ☁️'],
    insideHobbyLinesZh: [
      '……（靜靜望住盆栽三秒）……呢朵小花又大咗少少🌸',
      '將今日執到嘅花瓣夾入標本簿度先～ 📖',
      '喺花房入面發呆真係全村最治癒嘅事… ☁️✨',
    ],
    insideHobbyLinesEn: [
      '…(stares peacefully at a sprout)… it grew a tiny bit today 🌸',
      'Pressing today’s petals neatly into my flower book~ 📖',
      'Daydreaming in my greenhouse is pure peace… ☁️✨',
    ],
    insideRestLinesZh: ['花香好溫柔… 唔覺意就合埋眼啦… 💤🌸', '發緊一個開滿藍花嘅夢… ☁️'],
    insideRestLinesEn: ['The flower breeze is so gentle… eyes closing… 💤🌸', 'Dreaming of a meadow of blue blossoms… ☁️'],
    yardLinesZh: ['幫門前啲野花淋下水先～ 🚿🌸', '……喺自己花園睇雲發呆，好舒服… ☁️'],
    yardLinesEn: ['Watering my front-yard wildflowers~ 🚿🌸', 'Cloud-watching from my own little garden… ☁️'],
    leavingHomeLinesZh: ['啲花淋完水啦！出去公園行下先～ 🌸🐾', '發夠呆啦，出街睇下大家做緊咩！✨'],
    leavingHomeLinesEn: ['Flowers are watered! Off to stroll the village~ 🌸🐾', 'Done daydreaming — time to go out and say hi! ✨'],
  },
  {
    rabbitId: 'bluebell',
    archStyle: 'sleepyCloud',
    exteriorScale: 1.0,
    colliderRadius: 3.65,
    wallColor: '#f6f4ee',
    roofColor: '#6690c2',
    trimColor: '#ffffff',
    doorColor: '#c94343',
    accentColor: '#98bce3',
    interiorWallColor: '#edf3fb',
    interiorFloorStyle: 'pastel',
    rugColor: '#7ea4d1',
    rugAccentColor: '#c94343',
    bedColor: '#6690c2',
    bedAccentColor: '#ffffff',
    bedPattern: 'clouds',
    homebodyBias: 0.92,
    startHomeMode: 'inside',
    hobbyAnim: 'sleeping',
    yardAnim: 'sleeping',
    homeNameZh: '訓覺兔雲朵睡屋',
    homeNameEn: "Sleepy's Cloud-Bed Cottage",
    signSubEn: 'SLEEPY CLOUD HOUSE',
    hobbyActionZh: '按 E 試瞓巨型雲朵枕頭陣 ☁️',
    hobbyActionEn: 'Press E — Sink into Cloud Pillows ☁️',
    hobbyStatusZh: '成隻兔陷咗落雲朵枕頭入面… 唔想郁… ☁️💤',
    hobbyStatusEn: 'Sunk deep into the marshmallow pillow fort… ☁️💤',
    restActionZh: '按 E 瞓覺充電 💤',
    restActionEn: 'Press E — Deep Sleep Recharge 💤',
    restStatusZh: '喺訓覺兔最軟嘅雲朵床度熟睡緊… zZz 🌙',
    restStatusEn: 'Fast asleep on Sleepy Bunny’s ultra-soft cloud bed… zZz 🌙',
    headingHomeLinesZh: ['哈欠… 體力跌到 5% 啦… 要即刻返屋企瞓覺… 💤', '唔行啦… 我要返雲朵屋搵張床… 🛏️'],
    headingHomeLinesEn: ['Yawn… battery at 5%… must return to bed… 💤', 'Too sleepy… heading straight to my cloud cottage… 🛏️'],
    insideHobbyLinesZh: [
      'zZz… 雲朵枕頭今日特別軟綿綿… ☁️💤',
      '唔好叫醒我… 再瞓多一個鐘先… 🌙',
      '呼嚕嚕… 夢入面全村都係羽絨被… 🛏️✨',
    ],
    insideHobbyLinesEn: [
      'zZz… the cloud pillows are extra fluffy today… ☁️💤',
      'Do not disturb… five more hours please… 🌙',
      'Snore… dreaming the whole village is a giant duvet… 🛏️✨',
    ],
    insideRestLinesZh: ['zZz… 體力充電中 42%… 💤', '呼… 呢張床先係人生歸宿… ☁️'],
    insideRestLinesEn: ['zZz… recharging sleepiness 42%… 💤', 'Mmm… bed is life… ☁️'],
    yardLinesZh: ['門口陣風好舒服… 就咁瞇一陣… 💤', '行到花園已經唔想再行入去… 呼… ☁️'],
    yardLinesEn: ['Porch breeze is so cozy… just resting my eyes… 💤', 'Made it to the yard… nap break first… ☁️'],
    leavingHomeLinesZh: ['哈欠～ 終於充到 80% 電，出去行兩步先… 🐾', '好啦起身出街曬下太陽，一陣再返嚟瞓！☀️'],
    leavingHomeLinesEn: ['Yawn~ Recharged to 80%, going for a tiny stroll… 🐾', 'Okay okay, heading out for a bit before my next nap! ☀️'],
  },
  {
    rabbitId: 'maple',
    archStyle: 'floralAtelier',
    exteriorScale: 1.02,
    colliderRadius: 3.65,
    wallColor: '#f8f3eb',
    roofColor: '#c95b48',
    trimColor: '#4a3222',
    doorColor: '#5c3c29',
    accentColor: '#e49f8a',
    interiorWallColor: '#faf2e8',
    interiorFloorStyle: 'wood',
    rugColor: '#c95b48',
    rugAccentColor: '#f2d399',
    bedColor: '#b85342',
    bedAccentColor: '#fae4c8',
    bedPattern: 'floral',
    homebodyBias: 0.5,
    hobbyAnim: 'pose',
    yardAnim: 'pose',
    homeNameZh: '花裙兔復古花坊',
    homeNameEn: "Maple's Vintage Floral Atelier",
    signSubEn: 'MAPLE FLORAL ATELIER',
    hobbyActionZh: '按 E 喺穿衣鏡前試復古花裙 👗',
    hobbyActionEn: 'Press E — Try Vintage Dresses at Mirror 👗',
    hobbyStatusZh: '喺復古衣架同全身鏡前配襯碎花裙～ 🌸👗',
    hobbyStatusEn: 'Styling vintage autumn-floral dresses by the studio mirror~ 🌸👗',
    restActionZh: '按 E 喺復古花床休息 🛏️',
    restActionEn: 'Press E — Rest on Vintage Bed 🛏️',
    restStatusZh: '喺花裙兔嘅田園復古大床度小睡片刻… 🌷💤',
    restStatusEn: 'Resting peacefully on the vintage floral bed… 🌷💤',
    headingHomeLinesZh: ['返復古花坊熨下我條新碎花裙先～ 👗', '行夠啦，返屋企整理下布料同蕾絲！🌸'],
    headingHomeLinesEn: ['Heading back to my atelier to press my new floral dress~ 👗', 'Going home to tidy up my vintage fabrics! 🌸'],
    insideHobbyLinesZh: [
      '呢塊秋日碎花布配米色蕾絲邊真係絕配！🌸🧵',
      '照下鏡先～ 呢個復古剪裁優雅滿分 ✨👗',
      '整多兩條靚裙，下次開衫檔就可以上架啦！🛍️',
    ],
    insideHobbyLinesEn: [
      'This autumn-floral fabric with cream lace is perfection! 🌸🧵',
      'Checking the silhouette in the mirror — timeless elegance ✨👗',
      'Stitching fresh dresses for the next boutique shift! 🛍️',
    ],
    insideRestLinesZh: ['做完手工喺床度抖一抖先～ 🌷💤', '秋日陽光透入窗簾好寫意… 🍂'],
    insideRestLinesEn: ['Taking a cozy break after sewing~ 🌷💤', 'Warm autumn sun through the lace curtains… 🍂'],
    yardLinesZh: ['喺花園展示架欣賞下我件新作～ 👗🌸', '門前啲楓葉花盆開得好靚呀！🍂'],
    yardLinesEn: ['Admiring my latest vintage piece on the garden mannequin~ 👗🌸', 'My maple planters look lovely today! 🍂'],
    leavingHomeLinesZh: ['換好靚裙啦！出去草地散步兼去衫檔睇下～ 🌸✨', '今日天氣咁好，出街曬下我嘅復古造型！👗'],
    leavingHomeLinesEn: ['All dressed up! Heading out to enjoy the sunny meadow~ 🌸✨', 'Too gorgeous outside not to show off this floral dress! 👗'],
  },
  {
    rabbitId: 'plum',
    archStyle: 'spotlessCottage',
    exteriorScale: 0.98,
    colliderRadius: 3.6,
    wallColor: '#fcfbf8',
    roofColor: '#b598ad',
    trimColor: '#efe7dc',
    doorColor: '#7a5f4d',
    accentColor: '#d9c5d4',
    interiorWallColor: '#fdfbf9',
    interiorFloorStyle: 'marble',
    rugColor: '#b598ad',
    rugAccentColor: '#ffffff',
    bedColor: '#cbb0c3',
    bedAccentColor: '#ffffff',
    bedPattern: 'gingham',
    homebodyBias: 0.64,
    hobbyAnim: 'tidying',
    yardAnim: 'tidying',
    homeNameZh: '白雪雪潔淨小屋',
    homeNameEn: "Plum's Spotless Lavender Cottage",
    signSubEn: 'PLUM SPOTLESS HOME',
    hobbyActionZh: '按 E 喺珍珠梳妝台保養毛毛 ✨',
    hobbyActionEn: 'Press E — Groom Fur at Pearl Vanity ✨',
    hobbyStatusZh: '梳順晒啲雪白毛毛，成隻兔閃令令！🤍✨',
    hobbyStatusEn: 'Brushing every tuft until sparkling snow-white! 🤍✨',
    restActionZh: '按 E 喺純白蕾絲床休息 🛏️',
    restActionEn: 'Press E — Rest on Pure White Bed 🛏️',
    restStatusZh: '塵埃不染嘅雪白蕾絲床，好乾淨好舒服～ 🤍💤',
    restStatusEn: 'Resting on the spotless snow-white lace bed~ 🤍💤',
    headingHomeLinesZh: ['腳仔好似沾咗一粒草屑！即刻返屋企梳毛！🤍', '返潔淨小屋做下每日雪白保養先～ ✨'],
    headingHomeLinesEn: ['Spotted a speck of grass on my paw! Heading home to groom! 🤍', 'Time for my daily snow-white fur care routine~ ✨'],
    insideHobbyLinesZh: [
      '梳左邊耳仔十下、右邊耳仔十下，保持雪白發光！🤍✨',
      '抹乾淨張梳妝台，一粒塵都唔可以有！🧹',
      '薰衣草味護毛噴霧真係好香～ 💜',
    ],
    insideHobbyLinesEn: [
      'Ten brush strokes per ear to stay dazzling white! 🤍✨',
      'Polishing the vanity until it gleams without a speck of dust! 🧹',
      'Lavender fur mist smells heavenly~ 💜',
    ],
    insideRestLinesZh: ['乾乾淨淨瞓覺最安心啦… 🤍💤', '薰衣草枕頭香噴噴… 💜'],
    insideRestLinesEn: ['Nothing beats napping in a spotless room… 🤍💤', 'Lavender pillows smell so soothing… 💜'],
    yardLinesZh: ['入屋前一定要喺門口擦乾淨對腳仔！🧼', '幫門前啲薰衣草整齊修剪下～ 💜'],
    yardLinesEn: ['Always wipe paws cleanly on the welcome mat first! 🧼', 'Trimming my tidy lavender pots by the door~ 💜'],
    leavingHomeLinesZh: ['保養完成！今日繼續做全村最白雪雪嘅兔！🤍✨', '出街行下，記住唔好踩水氹！🐾'],
    leavingHomeLinesEn: ['Grooming complete! Shining snow-white across the village! 🤍✨', 'Heading out — dodging every puddle on the way! 🐾'],
  },
  {
    rabbitId: 'willow',
    archStyle: 'daisyCabin',
    exteriorScale: 1.04,
    colliderRadius: 3.65,
    wallColor: '#ebe0d2',
    roofColor: '#3b7a8c',
    trimColor: '#f5efe6',
    doorColor: '#364d6b',
    accentColor: '#7b9bb0',
    interiorWallColor: '#f2ece3',
    interiorFloorStyle: 'wood',
    rugColor: '#3b7a8c',
    rugAccentColor: '#e8c6be',
    bedColor: '#4c8fa1',
    bedAccentColor: '#d7eef7',
    bedPattern: 'floral',
    homebodyBias: 0.55,
    hobbyAnim: 'eating',
    yardAnim: 'eating',
    homeNameZh: '蠢蠢藍花小屋',
    homeNameEn: "Chun Chun's Blue-Daisy Cabin",
    signSubEn: 'CHUN CHUN CABIN',
    hobbyActionZh: '按 E 喺零食枱食紅蘿蔔餅塗鴉 🥕',
    hobbyActionEn: 'Press E — Munch Carrot Biscuits & Doodle 🥕',
    hobbyStatusZh: '一邊食紅蘿蔔餅一邊寫備忘紙… 咦頭先想寫咩？🥕📝',
    hobbyStatusEn: 'Munching carrot biscuits while writing sticky notes… wait, what was it? 🥕📝',
    restActionZh: '按 E 喺藍綠暖被床休息 🛏️',
    restActionEn: 'Press E — Nap on Teal Quilt Bed 🛏️',
    restStatusZh: '捲埋喺軟綿綿藍綠被入面放空… 💤',
    restStatusEn: 'Curled up under the cozy dusty-teal quilt… 💤',
    headingHomeLinesZh: ['咦… 我好似漏咗包紅蘿蔔餅喺屋企！返去睇下先～ 🥕', '有啲肚餓，返屋企搵零食食下抖下！🏠'],
    headingHomeLinesEn: ['Wait… did I leave my carrot biscuits at home? Going to check! 🥕', 'Getting snacky — heading home to munch and chill! 🏠'],
    insideHobbyLinesZh: [
      '咔嚓咔嚓～ 屋企罐紅蘿蔔餅仲有好多！🥕✨',
      '我貼咗張便條寫住「唔好唔記得…」但係下半句我唔記得寫😂📝',
      '咦？大B頭先係咪約咗我？算啦食多塊餅先～ 🍪',
    ],
    insideHobbyLinesEn: [
      'Crunch crunch~ Still plenty of carrot biscuits in my jar! 🥕✨',
      'I wrote a sticky note saying "Don’t forget…" and forgot the rest 😂📝',
      'Wait, did Big B ask me something earlier? Eh, one more biscuit~ 🍪',
    ],
    insideRestLinesZh: ['放空瞓一覺，咩煩惱都唔記得啦～ 💤', 'zZz… 好多藍花同紅蘿蔔餅… 🌼'],
    insideRestLinesEn: ['Napping peacefully, forgetting every worry~ 💤', 'zZz… dreaming of blue daisies and biscuits… 🌼'],
    yardLinesZh: ['門前塊路牌寫住「蠢蠢之家」… 哦原來我冇行錯屋！😄', '坐喺自己門口食住零食睇車經過～ 🥕'],
    yardLinesEn: ['Sign says "Chun Chun’s Cabin"… phew, right house! 😄', 'Snacking on my front lawn watching cars cruise by~ 🥕'],
    leavingHomeLinesZh: ['食飽啦！出去搵朋友玩……等等我本來想去邊？🐾😄', '出街啦出街啦！唔知今日有冇得坐摩天輪呢～ 🎡'],
    leavingHomeLinesEn: ['Full of snacks! Going out to play… wait, where was I going? 🐾😄', 'Heading out! Maybe I’ll bump into Big B! ✨'],
  },
  {
    rabbitId: 'bean',
    archStyle: 'miniBungalow',
    exteriorScale: 0.74,
    colliderRadius: 2.95,
    wallColor: '#ffffff',
    roofColor: '#a3a8db',
    trimColor: '#9ac5dc',
    doorColor: '#6d77b5',
    accentColor: '#f2cf78',
    interiorWallColor: '#f5f6ff',
    interiorFloorStyle: 'pastel',
    rugColor: '#9ac5dc',
    rugAccentColor: '#a3a8db',
    bedColor: '#a3a8db',
    bedAccentColor: '#9ac5dc',
    bedPattern: 'stripes',
    homebodyBias: 0.52,
    hobbyAnim: 'typing',
    yardAnim: 'sitting',
    homeNameZh: '吊頸兔迷你村長屋',
    homeNameEn: "Mini B's Tiny Chief Bungalow",
    signSubEn: 'MINI CHIEF HOUSE',
    hobbyActionZh: '按 E 喺迷你作戰枱巡視村莊地圖 🗺️',
    hobbyActionEn: 'Press E — Plan Village Duties at Mini Desk 🗺️',
    hobbyStatusZh: '喺迷你司令枱度用電腦畫兔國藍圖！💻🗺️',
    hobbyStatusEn: 'Planning Rabbit Kingdom blueprints at the miniature chief desk! 💻🗺️',
    restActionZh: '按 E 喺迷你吊床休息 🛏️',
    restActionEn: 'Press E — Rest in Mini Bed 🛏️',
    restStatusZh: '細細張但超級溫馨嘅迷你床～ 💤',
    restStatusEn: 'Tiny bed, maximum coziness~ 💤',
    headingHomeLinesZh: ['村長要返迷你屋處理下秘密文件！🏠📋', '雖然我屋企細粒，但係五臟俱全㗎，返去抖下先！✨'],
    headingHomeLinesEn: ['Village Chief returning to mini HQ for secret paperwork! 🏠📋', 'Small house, big comfort — heading home for a break! ✨'],
    insideHobbyLinesZh: [
      '打字打字～ 今日全村快樂指數 100 分！💻✨',
      '睇下張兔國地圖，聽日喺邊度加多盞燈好呢？🗺️',
      '雖然我得手掌咁大隻，但間屋係我一手設計㗎！🏆',
    ],
    insideHobbyLinesEn: [
      'Typing away~ Village happiness index is 100/100 today! 💻✨',
      'Checking the Rabbit Kingdom map for tomorrow’s upgrades! 🗺️',
      'Palm-sized bunny, executive-sized home command center! 🏆',
    ],
    insideRestLinesZh: ['村長都要午睡先有精神批文件… 💤', '迷你軟床啱啱好包住我！✨'],
    insideRestLinesEn: ['Even the Village Chief needs a power nap… 💤', 'This mini bed fits me like a marshmallow pocket! ✨'],
    yardLinesZh: ['企喺我個迷你信箱隔離，睇落我好似高咗少少！📬✨', '巡視下我屋企門口嘅小旗仔～ 🚩'],
    yardLinesEn: ['Standing next to my mini mailbox makes me look tall! 📬✨', 'Inspecting the tiny village flag in my front yard~ 🚩'],
    leavingHomeLinesZh: ['村長休息完畢！出發巡視兔兔王國！🐾👑', '出街啦！大家行路記得向下望呀！👋'],
    leavingHomeLinesEn: ['Chief break over! Heading out to patrol Rabbit Kingdom! 🐾👑', 'Stepping out! Everybody remember to look down! 👋'],
  },
  {
    rabbitId: 'peachy',
    archStyle: 'bunnyBakery',
    exteriorScale: 1.04,
    colliderRadius: 3.7,
    wallColor: '#fff9f2',
    roofColor: '#f2bfc8',
    trimColor: '#a9816b',
    doorColor: '#c98895',
    accentColor: '#ffd9e1',
    interiorWallColor: '#fff5f7',
    interiorFloorStyle: 'checker',
    rugColor: '#f2bfc8',
    rugAccentColor: '#fff9f2',
    bedColor: '#f2bfc8',
    bedAccentColor: '#fff9f2',
    bedPattern: 'polka',
    homebodyBias: 0.56,
    hobbyAnim: 'cooking',
    yardAnim: 'eating',
    homeNameZh: '大B 2號粉紅兔耳甜品屋',
    homeNameEn: "Big B #2's Bunny-Ear Bakery",
    signSubEn: 'BIG B #2 BAKERY',
    hobbyActionZh: '按 E 喺粉紅烘焙角整甜品 🧁',
    hobbyActionEn: 'Press E — Bake Treats in Pink Kitchenette 🧁',
    hobbyStatusZh: '整緊香噴噴嘅紅蘿蔔批同士多啤梨蛋糕～ 🧁🍓',
    hobbyStatusEn: 'Baking warm carrot pies and strawberry cupcakes~ 🧁🍓',
    restActionZh: '按 E 喺粉紅毛毛床休息 🛏️',
    restActionEn: 'Press E — Nap on Pink Fleece Bed 🛏️',
    restStatusZh: '好似戴住粉紅兔耳帽咁暖笠笠嘅床～ 🎀💤',
    restStatusEn: 'Warm and snuggly as a pink bunny-ear fleece hood~ 🎀💤',
    headingHomeLinesZh: ['突然好想返屋企焗個紅蘿蔔批！🥧🏠', '頂粉紅波波帽話要返甜品屋抖下啦～ 🎀'],
    headingHomeLinesEn: ['Craving freshly baked carrot pie! Heading back to my bakery! 🥧🏠', 'Time for a cozy break back at my bunny-ear house~ 🎀'],
    insideHobbyLinesZh: [
      '攪拌攪拌～ 加多啲牛油同紅蘿蔔蓉就超香！🧁✨',
      '叮！士多啤梨小蛋糕出爐啦，一陣請大B試食！🍓',
      '屋頂有對大兔耳，入面仲有甜品香，係咪好正呢？🎀',
    ],
    insideHobbyLinesEn: [
      'Whisk whisk~ Extra butter and sweet carrot puree makes it magic! 🧁✨',
      'Ding! Strawberry cupcakes ready — saving one for Big B! 🍓',
      'Bunny ears on the roof and warm pastries inside — pure bliss! 🎀',
    ],
    insideRestLinesZh: ['食飽甜品喺粉紅毛毛床度瞓覺最幸福～ 🎀💤', 'zZz… 夢見兩粒粉紅波波變成棉花糖… 🍡'],
    insideRestLinesEn: ['Post-baking nap on my pink fleece bed is heaven~ 🎀💤', 'zZz… dreaming my pom-poms turned into marshmallows… 🍡'],
    yardLinesZh: ['門前茶几擺咗啱啱出爐嘅小蛋撻，好香呀～ 🥧', '喺兔耳屋門口整理下我兩粒粉紅波波！🎀'],
    yardLinesEn: ['Fresh mini tarts cooling on my porch table~ 🥧', 'Fluffing my pink pom-poms in the front yard! 🎀'],
    leavingHomeLinesZh: ['焗好甜品啦！出街派俾村入面嘅朋友仔！🧁🐾', '休息夠啦，出去同大B組成大小B天團！✨'],
    leavingHomeLinesEn: ['Baking done! Heading out to share treats with everyone! 🧁🐾', 'All rested — time to go play with Big B! ✨'],
  },
  {
    rabbitId: 'chloe',
    archStyle: 'fashionStudio',
    exteriorScale: 1.0,
    colliderRadius: 3.65,
    wallColor: '#f7f3ee',
    roofColor: '#24272b',
    trimColor: '#ffffff',
    doorColor: '#e07a6c',
    accentColor: '#e07a6c',
    interiorWallColor: '#faf6f3',
    interiorFloorStyle: 'marble',
    rugColor: '#e07a6c',
    rugAccentColor: '#24272b',
    bedColor: '#2d3138',
    bedAccentColor: '#e07a6c',
    bedPattern: 'stripes',
    homebodyBias: 0.54,
    hobbyAnim: 'pose',
    yardAnim: 'pose',
    homeNameZh: 'Say my name 時裝總監館',
    homeNameEn: "Say My Name's Fashion Studio",
    signSubEn: 'SAY MY NAME STUDIO',
    hobbyActionZh: '按 E 喺環形燈前拍時尚大片 📸',
    hobbyActionEn: 'Press E — Pose Under Studio Ring Light 📸',
    hobbyStatusZh: '企喺補光燈同全身鏡前擺時裝周 Pose！✨📸',
    hobbyStatusEn: 'Striking runway poses under the studio ring light! ✨📸',
    restActionZh: '按 E 喺設計師軟榻休息 🛋️',
    restActionEn: 'Press E — Lounge on Designer Daybed 🛋️',
    restStatusZh: '喺時裝總監專屬軟榻度睇時裝雜誌休息～ 💅💤',
    restStatusEn: 'Flipping through fashion magazines on the designer daybed~ 💅💤',
    headingHomeLinesZh: ['返工作室試下新一季穿搭先！Say my name～ 😎👗', '行完街要返去補妝同配飾物！💄🏠'],
    headingHomeLinesEn: ['Back to my studio to test next season’s looks! 😎👗', 'Time for a quick outfit change back home! 💄🏠'],
    insideHobbyLinesZh: [
      '補光燈開盡！呢個角度影出嚟完全係雜誌封面！📸✨',
      '黑毛衣配白毛領加碎花裙，時尚總監永不失手～ 💃',
      'Say my name！記住我個名就入嚟睇今季潮流！😎',
    ],
    insideHobbyLinesEn: [
      'Ring light at 100%! Straight onto the Vogue Bunny cover! 📸✨',
      'Black knit, fluffy white collar, floral skirt — iconic~ 💃',
      'Say my name! Welcome to the hottest studio in the kingdom! 😎',
    ],
    insideRestLinesZh: ['時尚總監都要美容覺先可以保持完美狀態… 💅💤', 'zZz… 巴黎時裝週伸展台… ✨'],
    insideRestLinesEn: ['A fashion director needs her beauty sleep… 💅💤', 'zZz… dreaming of Paris Bunny Fashion Week… ✨'],
    yardLinesZh: ['我屋企門口條迷你紅地毯係咪好有巨星感呢？🌟', '喺門口影返張 OOTD 先！📸'],
    yardLinesEn: ['Check out the mini red carpet at my front door! 🌟', 'Snapping a quick porch OOTD! 📸'],
    leavingHomeLinesZh: ['新造型完成！出街驚艷全村啦～ 💃✨', '出發！去睇下時裝檔今日熱唔熱鬧！🛍️'],
    leavingHomeLinesEn: ['New look locked in! Heading out to dazzle the village~ 💃✨', 'Stepping out onto the village runway! 🛍️'],
  },
  {
    homeId: 'weddingVilla',
    rabbitId: 'bride',
    ownerIds: ['bride', 'groom'],
    archStyle: 'weddingVilla',
    exteriorScale: 1.12,
    colliderRadius: 3.95,
    wallColor: '#fdfcf9',
    roofColor: '#efc2ca',
    trimColor: '#e8cf88',
    doorColor: '#484d54',
    accentColor: '#d93c3c',
    interiorWallColor: '#fffaf8',
    interiorFloorStyle: 'marble',
    rugColor: '#efc2ca',
    rugAccentColor: '#f2d98c',
    bedColor: '#f7dce2',
    bedAccentColor: '#e8c468',
    bedPattern: 'hearts',
    homebodyBias: 0.52,
    hobbyAnim: 'pose',
    yardAnim: 'laisee',
    homeNameZh: '結B ❤️ 婚B 新婚大宅',
    homeNameEn: "Groom B & Bride B's Wedding Villa",
    signSubEn: 'GROOM & BRIDE VILLA',
    hobbyActionZh: '按 E 嘆結婚蛋糕兼點算人情利是 🎂🧧',
    hobbyActionEn: 'Press E — Enjoy Wedding Cake & Count Red Packets 🎂🧧',
    hobbyStatusZh: '喺新婚大宅一邊食三層結婚蛋糕、一邊幫手點算利是～ 💍🎂🧧',
    hobbyStatusEn: 'Sharing 3-tier wedding cake & tallying lucky red packets~ 💍🎂🧧',
    restActionZh: '按 E 喺浪漫紗幔雙人床休息 🛏️',
    restActionEn: 'Press E — Rest in Canopy Bridal Bed 🛏️',
    restStatusZh: '喺結B同婚B張閃令令白紗大床度甜睡… 💍💤',
    restStatusEn: 'Resting sweetly in the pearly bridal canopy bed… 💍💤',
    headingHomeLinesZh: ['影完一輪婚紗相，返新婚大宅整理頭紗先～ 💍', '返屋企睇下結B點完啲人情利是未！🧧✨'],
    headingHomeLinesEn: ['Heading back to our wedding villa to fluff my veil~ 💍', 'Going home to check on our wedding cake & red packets! 🧧✨'],
    insideHobbyLinesZh: [
      '呢張教堂門口合照影得我同結B好甜呀～ 📸💕',
      '結婚蛋糕最大嚿梗係留返俾我婚B自己慢慢嘆！🎂✨',
      '結B你點完利是記住今晚洗碗呀～ 💍😄',
    ],
    insideHobbyLinesEn: [
      'This chapel photo of Groom B and me is pure magic~ 📸💕',
      'Saving the biggest slice of wedding cake for myself, obviously! 🎂✨',
      'Groom B, remember whose turn it is to wash dishes tonight~ 💍😄',
    ],
    insideRestLinesZh: ['著住婚紗企咗咁耐，返屋企攤一陣好舒服… 💐💤', '夢見結B主動去洗晒全部碗… 💍✨'],
    insideRestLinesEn: ['Resting my paws after all that bridal posing… 💐💤', 'Dreaming Groom B volunteered to wash all the dishes… 💍✨'],
    yardLinesZh: ['我哋門前個花門拱架點影都咁靚！💐📸', '歡迎嚟結B同婚B嘅愛巢，順便記住派人情呀哈哈～ 🧧'],
    yardLinesEn: ['Our porch floral arch is always photo-ready! 💐📸', 'Welcome to our love nest — red packets always welcome! 🧧'],
    leavingHomeLinesZh: ['整理好頭紗啦！返教堂門口同結B會合影相！💍✨', '出街行下，順便睇下結B有冇偷懶！💐'],
    leavingHomeLinesEn: ['Veil is flawless! Heading back to the chapel! 💍✨', 'Stepping out to see what everyone’s up to! 💐'],
    perOwnerOverrides: {
      groom: {
        hobbyAnim: 'laisee',
        yardAnim: 'laisee',
        headingHomeLinesZh: ['收咗一大叠人情，返新婚大宅放好俾老婆點數！🧧🎩', '返愛巢整理下我個黑色煲呔抖下氣～ 🏠💍'],
        headingHomeLinesEn: ['Got a stack of red packets to bring back to our villa! 🧧🎩', 'Heading home to straighten my bow tie and rest~ 🏠💍'],
        insideHobbyLinesZh: [
          '一封、兩封、三封… 今晚夠錢請全村去BBQ啦！🧧✨',
          '揀條最挺身嘅黑煲呔，一定要襯得起婚B！🎩💍',
          '喺屋企偷偷練兩招閃避，下次上擂台唔會輸俾老婆！💦',
        ],
        insideHobbyLinesEn: [
          'One, two, three… enough red packets to treat the whole village to BBQ! 🧧✨',
          'Picking my sharpest bow tie to match Bride B! 🎩💍',
          'Secretly practicing dodging so I survive our next ring bout! 💦',
        ],
        insideRestLinesZh: ['追住全村收人情跑咗成日，返屋企抖一抖先… 🎩💤', '同婚B一齊住真係全村最幸福… 💍💤'],
        insideRestLinesEn: ['Sprinting for red packets all day is tiring… 🎩💤', 'Living with Bride B is the happiest thing in the kingdom… 💍💤'],
        yardLinesZh: ['門前個「人情信箱」隨時歡迎轉數快同紅蘿蔔！🧧📬', '整理好西裝袋巾，喺愛巢門口等婚B！🎩💍'],
        yardLinesEn: ['Our lucky red-packet mailbox is open 24/7! 🧧📬', 'Pocket square crisp, waiting for Bride B on the porch! 🎩💍'],
        leavingHomeLinesZh: ['點完人情啦！出發去教堂搵婚B！💍🐾', '西裝筆挺，結B出街接客收利是啦～ 🧧'],
        leavingHomeLinesEn: ['Red packets tallied! Off to meet Bride B at the chapel! 💍🐾', 'Tuxedo pressed — Groom B heading back out! 🧧'],
      },
    },
  },
  {
    homeId: 'thickFootDojo',
    rabbitId: 'ribbonWhite',
    ownerIds: ['ribbonWhite', 'ribbonTan'],
    archStyle: 'thickFootDojo',
    exteriorScale: 1.12,
    colliderRadius: 3.95,
    wallColor: '#f6efe4',
    roofColor: '#e87858',
    trimColor: '#69432d',
    doorColor: '#7a5238',
    accentColor: '#69a69f',
    interiorWallColor: '#f5ede0',
    interiorFloorStyle: 'tatami',
    rugColor: '#69a69f',
    rugAccentColor: '#e87858',
    bedColor: '#e87858',
    bedAccentColor: '#69a69f',
    bedPattern: 'polka',
    homebodyBias: 0.52,
    hobbyAnim: 'kungfuKick',
    yardAnim: 'kungfuKick',
    homeNameZh: '粗腳門雙子武館居',
    homeNameEn: "Thick-Foot Twins' Dojo Home",
    signSubEn: 'THICK-FOOT DOJO',
    hobbyActionZh: '按 E 喺武館居練拳腳品禪茶 🥋🍵',
    hobbyActionEn: 'Press E — Train Kung Fu & Sip Zen Tea 🥋🍵',
    hobbyStatusZh: '哈呀！喺雙子武館居打沙包踢木人樁，練完仲有薄荷禪茶！🥋🔥',
    hobbyStatusEn: 'Hi-yah! Drilling thick-foot combos & sipping calming mint tea! 🥋🔥',
    restActionZh: '按 E 喺雙人榻榻米被鋪休息 🛌',
    restActionEn: 'Press E — Rest on Double Tatami Futon 🛌',
    restStatusZh: '粗腳門雙子武館嘅清雅榻榻米，調息養氣一流… 🥋💤',
    restStatusEn: 'Restoring chi on the crisp double tatami futon… 🥋💤',
    headingHomeLinesZh: ['返粗腳門雙子武館加操三百下無影腳！🥋🏠', '出街熱完身，返武館同師弟切磋去！🦵'],
    headingHomeLinesEn: ['Heading back to our Thick-Foot dojo home for 300 flying kicks! 🥋🏠', 'Warmed up outside — back to our dojo to train! 🦵'],
    insideHobbyLinesZh: [
      '哈呀！！粗腳門無影飛腳——第一千零一下！🦵💥',
      '同師弟住埋一間武館最正，隨時可以切磋腳法！🥋',
      '橙色波點絲帶隨風飄揚，氣勢滿分！🔥',
    ],
    insideHobbyLinesEn: [
      'Hi-yah!! Thick-Foot Flying Kick #1,001! 🦵💥',
      'Sharing a dojo home with my twin means sparring 24/7! 🥋',
      'Orange polka-dot ribbon flying with pure martial spirit! 🔥',
    ],
    insideRestLinesZh: ['練功都要勞逸結合，喺榻榻米打個盹… 🥋💤', '呼… 調息養氣… 🌙'],
    insideRestLinesEn: ['A true martial artist balances training with rest… 🥋💤', 'Steady breathing on the tatami… 🌙'],
    yardLinesZh: ['喺門前庭院紮馬半個鐘，穩如泰山！🥋', '粗腳門雙子居歡迎各位兔仔前來指教！🦵'],
    yardLinesEn: ['Holding horse stance in our dojo courtyard! 🥋', 'Thick-Foot Twins’ Dojo welcomes friendly challengers! 🦵'],
    leavingHomeLinesZh: ['加操完成！出街去擂台試下身手！🥋🐾', '精神飽滿，白色粗腳兔出動！🔥'],
    leavingHomeLinesEn: ['Training complete! Heading out to the ring to spar! 🥋🐾', 'Fired up and stepping out! 🔥'],
    perOwnerOverrides: {
      ribbonTan: {
        hobbyAnim: 'kungfuPunch',
        yardAnim: 'kungfuPunch',
        headingHomeLinesZh: ['返雙子武館練拳兼沖壺薄荷禪茶等師兄～ 🍵🥋', '今日步法仲差半寸，返武館閉關苦練！🏠'],
        headingHomeLinesEn: ['Back to our dojo home for kung fu & mint tea~ 🍵🥋', 'Going home to refine my footwork in peace! 🏠'],
        insideHobbyLinesZh: [
          '喝！！左右勾拳加掃堂粗腳——收勢要穩！🥊💥',
          '練完功飲啖薄荷茶，薄荷綠波點絲帶都精神啲！🍵✨',
          '師兄踢沙包、我打木人樁，粗腳門永不言敗！🥋',
        ],
        insideHobbyLinesEn: [
          'Hah!! Left hook, right cross, thick-foot sweep — crisp finish! 🥊💥',
          'Mint tea after training keeps a grandmaster sharp! 🍵✨',
          'My twin works the sandbag, I drill the wooden dummy — unstoppable! 🥋',
        ],
        insideRestLinesZh: ['靜心入定，喺榻榻米小憩片刻… 🎋💤', '武學境界喺夢中繼續精進… 🌙'],
        insideRestLinesEn: ['Calm mind, steady breath, peaceful tatami rest… 🎋💤', 'Refining martial forms even in dreams… 🌙'],
        yardLinesZh: ['門前棵松樹盆景修剪得好有宗師氣派～ 🌲', '喺雙子武館庭院打一套慢拳醒醒神！🥋'],
        yardLinesEn: ['Our courtyard bonsai pine radiates grandmaster calm~ 🌲', 'Running through slow forms in our dojo yard! 🥋'],
        leavingHomeLinesZh: ['閉關完畢！出去睇下大家喺拳館定擂台！🥋🐾', '茶飲完啦，出街巡下兔國武林！✨'],
        leavingHomeLinesEn: ['Meditation & drills done! Heading out to the village! 🥋🐾', 'Refreshed and stepping out into the meadow! ✨'],
      },
    },
  },
  {
    rabbitId: 'shaggy',
    archStyle: 'roseLoft',
    exteriorScale: 1.12,
    colliderRadius: 3.9,
    wallColor: '#eee3d1',
    roofColor: '#2d3b52',
    trimColor: '#f7f5f0',
    doorColor: '#4b3629',
    accentColor: '#c94356',
    interiorWallColor: '#f5ede0',
    interiorFloorStyle: 'wood',
    rugColor: '#2d3b52',
    rugAccentColor: '#c94356',
    bedColor: '#3a4b66',
    bedAccentColor: '#f7f5f0',
    bedPattern: 'gingham',
    homebodyBias: 0.68,
    startHomeMode: 'inside',
    hobbyAnim: 'typing',
    yardAnim: 'sitting',
    homeNameZh: 'ROSE 玫瑰文藝木屋',
    homeNameEn: "ROSE's Acoustic Rose Loft",
    signSubEn: 'ROSE MUSIC LOFT',
    hobbyActionZh: '按 E 喺書枱寫歌彈結他 🎸💻',
    hobbyActionEn: 'Press E — Write Lyrics & Jam at Desk 🎸💻',
    hobbyStatusZh: '對住玫瑰花同結他寫緊兔兔王國新主題曲～ 🌹🎸',
    hobbyStatusEn: 'Writing an indie acoustic tune surrounded by roses~ 🌹🎸',
    restActionZh: '按 E 喺格仔法蘭絨床休息 🛏️',
    restActionEn: 'Press E — Rest on Gingham Loft Bed 🛏️',
    restStatusZh: '喺溫柔 BGM 同玫瑰香入面小睡… 🌹💤',
    restStatusEn: 'Napping to gentle acoustic melodies and rose scent… 🌹💤',
    headingHomeLinesZh: ['突然有新歌靈感！即刻返玫瑰木屋記低先～ 🌹🎸', '行完草地返屋企開住電腦寫下歌抖下！💻'],
    headingHomeLinesEn: ['Song inspiration just hit! Heading back to my rose loft~ 🌹🎸', 'Going home to chill with my guitar and laptop! 💻'],
    insideHobbyLinesZh: [
      'Yo～ 呢段副歌配木結他聽落好溫柔呀… 🎸🌹',
      '打字記錄下今日喺村莊見到嘅風景～ 💻✨',
      '垂落嚟嘅右耳跟住節拍輕輕搖擺，文藝感滿分！🎵',
    ],
    insideHobbyLinesEn: [
      'Yo~ This acoustic chorus feels warm as sunset… 🎸🌹',
      'Typing lyrics inspired by today’s village breeze~ 💻✨',
      'Floppy right ear nodding to the rhythm — pure indie soul! 🎵',
    ],
    insideRestLinesZh: ['聽住輕音樂合埋眼休息陣… 🎵💤', '玫瑰香氣配暖被真係好治癒… 🌹'],
    insideRestLinesEn: ['Closing my eyes to soft acoustic tracks… 🎵💤', 'Roses and flannel quilts hit the spot… 🌹'],
    yardLinesZh: ['喺玫瑰花架下面坐住吹風，自帶溫柔 BGM～ 🌹', '我把木結他就擺喺門前長凳，隨時可以即興彈一曲！🎸'],
    yardLinesEn: ['Chilling beneath my climbing rose arch with built-in BGM~ 🌹', 'Acoustic guitar ready on the porch bench anytime! 🎸'],
    leavingHomeLinesZh: ['寫好新歌啦！出街行下搵多啲靈感～ 🌹🐾', '休息完畢，ROSE 優雅登場！🎸'],
    leavingHomeLinesEn: ['New verse finished! Stepping out for fresh inspiration~ 🌹🐾', 'All rested — ROSE is back on the boulevard! 🎸'],
  },
  {
    rabbitId: 'heartie',
    archStyle: 'heartCottage',
    exteriorScale: 1.04,
    colliderRadius: 3.7,
    wallColor: '#f6f0e4',
    roofColor: '#c96775',
    trimColor: '#2f4b6e',
    doorColor: '#8d535c',
    accentColor: '#e89aa5',
    interiorWallColor: '#faf3eb',
    interiorFloorStyle: 'wood',
    rugColor: '#c96775',
    rugAccentColor: '#f6f0e4',
    bedColor: '#c96775',
    bedAccentColor: '#f6f0e4',
    bedPattern: 'hearts',
    homebodyBias: 0.56,
    hobbyAnim: 'repairing',
    yardAnim: 'sitting',
    homeNameZh: '大B 暖心織屋',
    homeNameEn: "Big B's Heart-Knit Cottage",
    signSubEn: 'BIG B HEART HOME',
    hobbyActionZh: '按 E 喺手工枱修工具織心心 ❤️🔧',
    hobbyActionEn: 'Press E — Tinker & Knit at Heart Workbench ❤️🔧',
    hobbyStatusZh: '整理緊修路燈士巴拿同埋織暖心冷衫～ ❤️🧶',
    hobbyStatusEn: 'Polishing the lamppost wrench and knitting cozy hearts~ ❤️🧶',
    restActionZh: '按 E 喺心心棉被床休息 🛏️',
    restActionEn: 'Press E — Rest on Heart-Quilt Bed 🛏️',
    restStatusZh: '蓋住滿布小紅心嘅暖笠笠棉被休息… ❤️💤',
    restStatusEn: 'Snuggled under the warm heart-knit quilt… ❤️💤',
    headingHomeLinesZh: ['返暖心織屋放低啲工具抖下先～ ❤️🏠', '今日修完路燈有啲攰，返屋企織下冷衫休息陣！🧶'],
    headingHomeLinesEn: ['Heading back to my heart cottage to tidy my tools~ ❤️🏠', 'Long day fixing lampposts — time for cozy knitting at home! 🧶'],
    insideHobbyLinesZh: [
      '擦亮把士巴拿，邊支街燈壞咗我大B隨時出動！🔧✨',
      '織多件小紅心冷衫，冬天送俾蠢蠢就唔怕佢凍親啦～ ❤️🧶',
      '屋企暖笠笠，有空歡迎全部兔仔過嚟坐！🏠💕',
    ],
    insideHobbyLinesEn: [
      'Shining up my wrench — always ready if a lamppost breaks! 🔧✨',
      'Knitting an extra heart sweater to keep Chun Chun warm~ ❤️🧶',
      'Warm hearts and warm tools — everyone’s always welcome here! 🏠💕',
    ],
    insideRestLinesZh: ['心心被好暖呀… 睡個好覺先… ❤️💤', '夢見蠢蠢終於記得我同佢求婚… 💍💤'],
    insideRestLinesEn: ['Heart quilt is so toasty… sweet dreams… ❤️💤', 'Dreaming Chun Chun remembers the Ferris wheel… 💍💤'],
    yardLinesZh: ['我門前個心形花圃開得好燦爛呀！❤️🌷', '坐喺自己工具台邊睇下街坊經過～ 🔧'],
    yardLinesEn: ['My heart-shaped flower bed is blooming bright! ❤️🌷', 'Taking a breather by my porch workbench~ 🔧'],
    leavingHomeLinesZh: ['休息夠啦！大B出街搵蠢蠢同睇下有冇街燈要修！❤️🐾', '出發！全村暖爐擔當出動啦～ ✨'],
    leavingHomeLinesEn: ['Rested up! Heading out to find Chun Chun and help around town! ❤️🐾', 'Stepping out — Big B reporting for cozy duty! ✨'],
  },
  {
    rabbitId: 'velvet',
    archStyle: 'velvetLoft',
    exteriorScale: 1.0,
    colliderRadius: 3.65,
    wallColor: '#ebe6e0',
    roofColor: '#1d1c24',
    trimColor: '#312f3b',
    doorColor: '#18171e',
    accentColor: '#f5a9bd',
    interiorWallColor: '#e8e4e6',
    interiorFloorStyle: 'slate',
    rugColor: '#23222b',
    rugAccentColor: '#f5a9bd',
    bedColor: '#24232d',
    bedAccentColor: '#f5a9bd',
    bedPattern: 'quilted',
    homebodyBias: 0.66,
    startHomeMode: 'yard',
    hobbyAnim: 'smoking',
    yardAnim: 'smoking',
    homeNameZh: '黑裙兔暗黑黑膠閣樓',
    homeNameEn: "Velvet's Midnight Vinyl Loft",
    signSubEn: 'VELVET VINYL LOFT',
    hobbyActionZh: '按 E 喺黑膠唱盤前放空聽歌 🖤💿',
    hobbyActionEn: 'Press E — Chill by the Vinyl Turntable 🖤💿',
    hobbyStatusZh: '聽住低調慵懶嘅黑膠爵士樂放空… 🖤🎶',
    hobbyStatusEn: 'Vibing to smooth late-night vinyl jazz… 🖤🎶',
    restActionZh: '按 E 喺極簡黑絲絨床休息 🛏️',
    restActionEn: 'Press E — Rest on Black Velvet Bed 🛏️',
    restStatusZh: '喺高冷又柔軟嘅極簡暗黑床度小睡… 🖤💤',
    restStatusEn: 'Resting on the sleek monochrome velvet bed… 🖤💤',
    headingHomeLinesZh: ['外面太嘈啦，返我間極簡閣樓聽黑膠靜下。🖤🏠', '行夠啦，返去嘆杯黑咖啡。☕'],
    headingHomeLinesEn: ['Too noisy out here — heading back to my quiet vinyl loft. 🖤🏠', 'Done strolling. Time for espresso and peace at home. ☕'],
    insideHobbyLinesZh: [
      '呢張午夜爵士黑膠… 百聽不厭。💿🖤',
      '極簡黑白配一點粉紅兔頭飾，先係真正品味。🎀🖤',
      '難得清靜，唔好太快有人拍門就好… 😌',
    ],
    insideHobbyLinesEn: [
      'This midnight jazz pressing never gets old. 💿🖤',
      'Monochrome minimalism with one pink bunny charm — pure taste. 🎀🖤',
      'Finally some quiet aesthetic bliss… 😌',
    ],
    insideRestLinesZh: ['拉上暗色窗簾小睡一陣… 🖤💤', '安靜就係最高級嘅享受… 🌙'],
    insideRestLinesEn: ['Blackout curtains drawn, zero noise… 🖤💤', 'Quiet solitude is the ultimate luxury… 🌙'],
    yardLinesZh: ['喺自己露台椅坐陣，睇住路人行過都幾解悶。🖤', '門前啲黑陶盆栽修得好利落。🌿'],
    yardLinesEn: ['Lounging on my porch chair people-watching in peace. 🖤', 'Sleek dark planters, zero clutter. 🌿'],
    leavingHomeLinesZh: ['唱片播完啦，出去時裝檔巡下。🖤🐾', '落去村莊行一圈透下氣。✨'],
    leavingHomeLinesEn: ['Record finished. Stepping out to check the village. 🖤🐾', 'Time for a cool evening stroll. ✨'],
  },
  {
    rabbitId: 'poppy',
    archStyle: 'handbagBoutique',
    exteriorScale: 1.0,
    colliderRadius: 3.65,
    wallColor: '#f6d7c8',
    roofColor: '#b51b42',
    trimColor: '#fffaf4',
    doorColor: '#8d1634',
    accentColor: '#f09cae',
    interiorWallColor: '#fdf2ec',
    interiorFloorStyle: 'checker',
    rugColor: '#b51b42',
    rugAccentColor: '#fffaf4',
    bedColor: '#c43155',
    bedAccentColor: '#f6d7c8',
    bedPattern: 'polka',
    homebodyBias: 0.56,
    hobbyAnim: 'eating',
    yardAnim: 'eating',
    homeNameZh: '手袋兔糖果茶室',
    homeNameEn: "Poppy's Handbag & Tea Parlour",
    signSubEn: 'POPPY BAG PARLOUR',
    hobbyActionZh: '按 E 嘆下午茶同欣賞手袋牆 👜🍰',
    hobbyActionEn: 'Press E — Afternoon Tea & Handbag Shelf 👜🍰',
    hobbyStatusZh: '一邊嘆三層下午茶點心一邊幫兔頭手袋裝滿彩虹糖！👜🍬',
    hobbyStatusEn: 'Enjoying tiered afternoon tea while packing rainbow candies! 👜🍬',
    restActionZh: '按 E 喺酒紅蜜桃床休息 🛏️',
    restActionEn: 'Press E — Rest on Berry-Peach Bed 🛏️',
    restStatusZh: '喺香甜糖果色大床度發甜夢… 🍓💤',
    restStatusEn: 'Sweet strawberry-candy dreams on the berry-peach bed… 🍓💤',
    headingHomeLinesZh: ['我個兔頭手袋啲彩虹糖派晒啦，返屋企補貨先！👜🍬', '返糖果茶室嘆個下午茶抖下～ ☕🏠'],
    headingHomeLinesEn: ['My bunny handbag is out of candy — heading home to refill! 👜🍬', 'Back to my tea parlour for afternoon sweets~ ☕🏠'],
    insideHobbyLinesZh: [
      '幫兔頭手袋裝返十二粒彩虹糖同兩塊紅蘿蔔餅！👜🍬',
      '睇下我成面牆嘅迷你兔頭手袋收藏，每隻色都好靚～ ✨',
      '沖壺士多啤梨果茶，順便畫張新嘅野餐藏寶圖！🗺️🍓',
    ],
    insideHobbyLinesEn: [
      'Packing twelve rainbow candies and two carrot cookies into my bag! 👜🍬',
      'My bunny-handbag display wall is pure joy~ ✨',
      'Brewing strawberry tea and updating my picnic treasure map! 🗺️🍓',
    ],
    insideRestLinesZh: ['食完下午茶眼瞓瞓… 瞓陣美容覺先… 🍓💤', '夢見全村一齊去水塘邊野餐… 🧺'],
    insideRestLinesEn: ['Food coma from afternoon tea… quick cozy nap… 🍓💤', 'Dreaming of a giant lakeside picnic party… 🧺'],
    yardLinesZh: ['我門口塊野餐墊已經鋪好，隨時可以開糖果派對！🧺🍬', '睇下門前個巨型兔頭手袋擺設，係咪超可愛呢？👜'],
    yardLinesEn: ['Picnic blanket already laid out on my front lawn! 🧺🍬', 'Isn’t my giant porch bunny-handbag statue adorable? 👜'],
    leavingHomeLinesZh: ['手袋裝滿糖啦！出街派糖兼去水塘睇鴨仔！👜🐾', '出發去開野餐派對囉～ 🍓✨'],
    leavingHomeLinesEn: ['Handbag packed with candy! Off to visit the ducks! 👜🐾', 'Heading out for a sweet picnic adventure~ 🍓✨'],
  },
  {
    rabbitId: 'noel',
    archStyle: 'christmasCabin',
    exteriorScale: 1.04,
    colliderRadius: 3.7,
    wallColor: '#6b4942',
    roofColor: '#bf1031',
    trimColor: '#fffaf4',
    doorColor: '#2d6b45',
    accentColor: '#f2cf78',
    interiorWallColor: '#f4e6d6',
    interiorFloorStyle: 'wood',
    rugColor: '#bf1031',
    rugAccentColor: '#2d6b45',
    bedColor: '#bf1031',
    bedAccentColor: '#2d6b45',
    bedPattern: 'plaid',
    homebodyBias: 0.42,
    hobbyAnim: 'mulledWine',
    yardAnim: 'mulledWine',
    homeNameZh: '聖誕兔薑餅禮物屋',
    homeNameEn: "Noel's Gingerbread Christmas Cabin",
    signSubEn: 'NOEL CHRISTMAS CABIN',
    hobbyActionZh: '按 E 喺禮物枱包聖誕禮物嘆熱酒 🎁🍷',
    hobbyActionEn: 'Press E — Wrap Gifts & Sip Mulled Wine 🎁🍷',
    hobbyStatusZh: '喺薑餅屋包緊神秘聖誕禮物，仲有暖笠笠肉桂香～ 🎄🎁',
    hobbyStatusEn: 'Wrapping festive surprise gifts with warm cinnamon aroma~ 🎄🎁',
    restActionZh: '按 E 喺聖誕格仔木床休息 🛏️',
    restActionEn: 'Press E — Rest in Festive Plaid Bed 🛏️',
    restStatusZh: '壁爐暖洋洋，喺聖誕木屋度安心休息… 🎄💤',
    restStatusEn: 'Warm hearth crackling by the festive cabin bed… 🎄💤',
    headingHomeLinesZh: ['禮物攤暫時冇客，返薑餅屋包多幾份禮物兼抖一抖～ 🎄🎁', 'Ho Ho Ho～ 返聖誕屋補下肉桂熱紅酒材料先！🍷'],
    headingHomeLinesEn: ['Quiet moment at the stall — popping home to wrap more gifts~ 🎄🎁', 'Ho Ho Ho~ Restocking cinnamon spices back at my cabin! 🍷'],
    insideHobbyLinesZh: [
      'Ho Ho Ho～ 幫乖兔兔名單入面每隻兔仔都包份禮物！🎁🎄',
      '自己都飲啖暖笠笠肉桂熱紅酒，犒賞下聖誕店長～ 🍷✨',
      '薑餅屋入面日日都係平安夜咁溫馨！🔔',
    ],
    insideHobbyLinesEn: [
      'Ho Ho Ho~ Wrapping a special gift for every good bunny! 🎁🎄',
      'Sipping a warm mug of spiced mulled wine by the hearth~ 🍷✨',
      'Every single day feels like Christmas Eve inside my cabin! 🔔',
    ],
    insideRestLinesZh: ['聽住聖誕鈴聲輕輕打個盹… 🔔💤', 'Ho… zZz… 滿滿禮物盒… 🎁'],
    insideRestLinesEn: ['Drifting off to soft sleigh bells… 🔔💤', 'Ho… zZz… mountains of ribbons… 🎁'],
    yardLinesZh: ['門前棵小聖誕樹閃令令，歡迎路過影相！🎄✨', 'Ho Ho Ho～ 堆禮物盒排得整整齊齊！🎁'],
    yardLinesEn: ['My front-yard Christmas tree is twinkling bright! 🎄✨', 'Ho Ho Ho~ Gift boxes stacked neat and festive! 🎁'],
    leavingHomeLinesZh: ['禮物包好啦！返聖誕小攤繼續請大家飲熱紅酒！🎄🍷', 'Ho Ho Ho～ 聖誕兔開工啦！✨'],
    leavingHomeLinesEn: ['Gifts wrapped! Heading back to serve warm mulled wine! 🎄🍷', 'Ho Ho Ho~ Noel back on festive duty! ✨'],
  },
  {
    homeId: 'aibaStudio',
    rabbitId: 'aiba',
    archStyle: 'aibaStudio',
    exteriorScale: 1.06,
    colliderRadius: 3.75,
    wallColor: '#f6f4ec',
    roofColor: '#2eb86b',
    trimColor: '#1e2835',
    doorColor: '#218c52',
    accentColor: '#f6d354',
    interiorWallColor: '#f4f8f3',
    interiorFloorStyle: 'wood',
    rugColor: '#2eb86b',
    rugAccentColor: '#f6d354',
    bedColor: '#2eb86b',
    bedAccentColor: '#f6f7f9',
    bedPattern: 'stripes',
    homebodyBias: 0.48,
    hobbyAnim: 'pose',
    yardAnim: 'pose',
    homeNameZh: '相葉雅兔陽光綠星屋',
    homeNameEn: "Aiba-tu's Sunshine Star House",
    signSubEn: 'AIBA STAR HOUSE',
    hobbyActionZh: '按 E 拎電結他配綠燈彩排兼嘆炒飯 🎸💚',
    hobbyActionEn: 'Press E — Rehearse with Guitar & Green Lights 🎸💚',
    hobbyStatusZh: '喺閃亮綠星角落彩排電結他，隨時準備開 Band Show！🎸💚✨',
    hobbyStatusEn: 'Rehearsing electric guitar under emerald star lights for the next show! 🎸💚✨',
    restActionZh: '按 E 喺翡翠綠條紋大床休息 🛏️',
    restActionEn: 'Press E — Rest on Emerald Striped Bed 🛏️',
    restStatusZh: '喺陽光綠星屋嘅軟綿綿翡翠綠大床充電中… 💚💤',
    restStatusEn: 'Recharging on Aiba-tu’s cozy emerald-striped bed… 💚💤',
    headingHomeLinesZh: [
      '散完步啦，返陽光綠星屋練下電結他準備下次開 Show！🎸💚',
      '突然好掛住屋企炒飯香味，返綠星屋抖下先～ 🍜🏠',
    ],
    headingHomeLinesEn: [
      'Great stroll! Heading back to my Star House to rehearse guitar! 🎸💚',
      'Craving some Keikarou fried rice — popping home for a break~ 🍜🏠',
    ],
    insideHobbyLinesZh: [
      '噹噹噹～ 呢段電結他 Solo 練熟啲，下次喺擂台側邊開 Show 就更型啦！🎸💚',
      '喺屋企試多一次單眼 Wink……（兩隻眼又一齊合埋咗）哈哈算啦開心就好！😆✨',
      '千葉老家「桂花樓」風味炒飯炒好啦，一陣一定要請梁敏嬋同王柏然試下！🍜🔥',
    ],
    insideHobbyLinesEn: [
      'Strum strum~ Tightening this guitar solo for the next Ring Side Stage show! 🎸💚',
      'Practicing my one-eye wink in the mirror… (both eyes blink shut) haha oh well! 😆✨',
      'Keikarou-style fried rice is hot off the wok — gotta share with everyone! 🍜🔥',
    ],
    insideRestLinesZh: [
      '拍完外景返屋企攤一陣最治癒啦～ 💚💤',
      'zZz… 夢見全村兔仔一齊揮綠色應援燈打棒球… ⚾💚',
    ],
    insideRestLinesEn: [
      'Nothing beats a cozy rest after a sunny day out~ 💚💤',
      'zZz… dreaming of the whole village waving green penlights at baseball… ⚾💚',
    ],
    yardLinesZh: [
      '喺門前草地揮兩棒棒球熱下身先～ ⚾💚',
      '綠色應援燈閃閃下，經過我屋企隨時入嚟坐呀大家！✨🏠',
    ],
    yardLinesEn: [
      'Taking a few practice baseball swings on my front lawn~ ⚾💚',
      'Green star lights glowing bright — drop by anytime, everyone! ✨🏠',
    ],
    leavingHomeLinesZh: [
      '充夠陽光正能量啦！相葉ちゃん出街同大家玩囉～ 😊💚',
      '結他練好啦，出村睇下有冇兔仔想一齊打波或者 BBQ！⚾🔥',
    ],
    leavingHomeLinesEn: [
      'Charged up with sunshine energy! Aiba-chan heading out to say hi~ 😊💚',
      'Rehearsal done — off to see who wants to play ball or BBQ! ⚾🔥',
    ],
  },
  {
    homeId: 'oilKingsPalace',
    rabbitId: 'canolaOilKing',
    ownerIds: ['canolaOilKing', 'peanutOilKing'],
    archStyle: 'oilKingsPalace',
    exteriorScale: 1.15,
    colliderRadius: 4.05,
    wallColor: '#fbf4e4',
    roofColor: '#c41e18',
    trimColor: '#e8c468',
    doorColor: '#154132',
    accentColor: '#f4cf62',
    interiorWallColor: '#fcf6e8',
    interiorFloorStyle: 'marble',
    rugColor: '#731d29',
    rugAccentColor: '#e8c468',
    bedColor: '#c41e18',
    bedAccentColor: '#f4cf62',
    bedPattern: 'quilted',
    homebodyBias: 0.72,
    hobbyAnim: 'mulledWine',
    yardAnim: 'laisee',
    homeNameZh: '油王黃金宮殿',
    homeNameEn: "Oil Kings' Golden Palace",
    signSubEn: 'OIL KINGS PALACE',
    hobbyActionZh: '按 E 喺黃金品油吧嘆靚油薄荷茶 👑🛢️',
    hobbyActionEn: 'Press E — Sip Golden Oil & Mint Tea at VIP Bar 👑🛢️',
    hobbyStatusZh: '喺油王黃金宮殿坐住天鵝絨軟墊品嚐特級靚油同薄荷茶～ 👑🫖✨',
    hobbyStatusEn: 'Lounging on royal velvet cushions tasting vintage oils & Moroccan mint tea~ 👑🫖✨',
    restActionZh: '按 E 喺皇家金紗大床休息 🛏️👑',
    restActionEn: 'Press E — Rest in Royal Golden Canopy Bed 🛏️👑',
    restStatusZh: '喺兩位油王張金碧輝煌四柱大床度享受皇室午睡… 👑💤',
    restStatusEn: 'Enjoying a royal nap in the Oil Kings’ gilded four-poster canopy bed… 👑💤',
    headingHomeLinesZh: [
      '傾完十億桶油生意，返油王黃金宮殿歎薄荷茶！👑🛢️',
      '阿薩拉姆～ 返宮殿檢查下啲金條同頂級油庫！💰🏰',
    ],
    headingHomeLinesEn: [
      'Wrapped up a billion-barrel deal — back to the Golden Palace! 👑🛢️',
      'Salaam~ Returning to our palace to inspect the gold vault! 💰🏰',
    ],
    insideHobbyLinesZh: [
      '阿薩拉姆～ 飲啖我珍藏嘅冷壓特級芥花籽油，順滑到發光！👑🛢️',
      '呢櫃金條淨係今朝嘅零用錢啫，隨便參觀唔使客氣～ 💰✨',
      '喺黃金宮殿開冷氣嘆摩洛哥薄荷茶，人生一大享受！🫖👑',
    ],
    insideHobbyLinesEn: [
      'Salaam~ Taste my reserve cold-pressed golden canola oil — liquid silk! 👑🛢️',
      'This shelf of gold bars is just morning pocket change — make yourself at home~ 💰✨',
      'Moroccan mint tea inside our gilded palace is peak royal bliss! 🫖👑',
    ],
    insideRestLinesZh: [
      '皇室天鵝絨被窩真係夠晒尊貴… 👑💤',
      'zZz… 國際油價又創新高… 💰',
    ],
    insideRestLinesEn: [
      'Royal velvet canopy sheets feel truly majestic… 👑💤',
      'zZz… golden oil futures hitting record highs… 💰',
    ],
    yardLinesZh: [
      '門前個純金油桶雕像夠晒霸氣呀嘛，哈比比！🛢️✨',
      '歡迎光臨油王黃金宮殿，入嚟飲杯茶先走啦～ 👑',
    ],
    yardLinesEn: [
      'Behold our solid-gold oil barrel monument by the gate, Habibi! 🛢️✨',
      'Welcome to the Oil Kings’ Golden Palace — step inside for tea! 👑',
    ],
    leavingHomeLinesZh: [
      '出發去 256 大廈 9/F 食中東菜同大堂梳化抖暑！👑✨',
      '紅帽斗篷著好晒，油王巡視兔國！🛢️🐾',
    ],
    leavingHomeLinesEn: [
      'Off to 256 Residence 9/F for Middle Eastern delicacies! 👑✨',
      'Red fur capes immaculate — oil royalty stepping out! 🛢️🐾',
    ],
    perOwnerOverrides: {
      peanutOilKing: {
        hobbyAnim: 'laisee',
        yardAnim: 'laisee',
        insideHobbyLinesZh: [
          '哈比比！聞下我呢壺極品濃香花生油，全村隔三條街都聞到！👑🥜',
          '一箱金條、兩箱金條… 聽日繼續請全個 256 大堂食大餐！💰✨',
          '芥花籽油係清爽，但講到鑊氣香，一定係我花生油王稱霸！🔥🥜',
        ],
        insideHobbyLinesEn: [
          'Habibi! Smell this reserve roasted peanut oil — pure aromatic royalty! 👑🥜',
          'One crate of gold, two crates of gold… treating all of 256 tomorrow! 💰✨',
          'Canola is silky, sure, but wok aroma belongs to the Peanut Oil King! 🔥🥜',
        ],
      },
    },
  },
  {
    homeId: 'brotherHouse',
    rabbitId: 'haohao',
    ownerIds: ['haohao', 'gege'],
    archStyle: 'brotherHouse',
    exteriorScale: 1.08,
    colliderRadius: 3.85,
    wallColor: '#f5f0e6',
    roofColor: '#1b3149',
    trimColor: '#ede8db',
    doorColor: '#b91d2b',
    accentColor: '#d8b464',
    interiorWallColor: '#f7f3ea',
    interiorFloorStyle: 'wood',
    rugColor: '#1b3149',
    rugAccentColor: '#d8b464',
    bedColor: '#1b3149',
    bedAccentColor: '#ede8db',
    bedPattern: 'hearts',
    homebodyBias: 0.56,
    hobbyAnim: 'typing',
    yardAnim: 'tidying',
    homeNameZh: '哥哥 & 皓皓兄弟小屋',
    homeNameEn: "GeGe & HaoHao's Brothers House",
    signSubEn: 'BROTHERS HOUSE',
    hobbyActionZh: '按 E 喺皓皓書枱整理 256 包裹登記簿 🔔📦',
    hobbyActionEn: "Press E — Log 256 Parcels at HaoHao's Desk 🔔📦",
    hobbyStatusZh: '喺兄弟小屋幫皓皓核對 256 包裹清單，順便輕輕叮一下前台鐘～ 🔔📦',
    hobbyStatusEn: 'Checking 256 parcel logs at HaoHao’s neat desk (and giving the brass bell a tap)~ 🔔📦',
    restActionZh: '按 E 喺暖心藍白大床休息 🛏️',
    restActionEn: 'Press E — Rest on Navy Heart-Knit Bed 🛏️',
    restStatusZh: '喺哥哥同皓皓張暖笠笠深藍心心棉被床休息… 💙💤',
    restStatusEn: 'Cozying up on the brothers’ warm navy heart-knit double bed… 💙💤',
    headingHomeLinesZh: [
      '256 前台剛交完更，行幾步就返到兄弟小屋好方便呀！🏠🔔',
      '返兄弟小屋睇下哥哥有冇偷食我收埋嘅紅蘿蔔乾！🥕🐰',
    ],
    headingHomeLinesEn: [
      'Just off 256 reception shift — so nice living right next door! 🏠🔔',
      'Heading home to make sure GeGe didn’t raid my carrot snacks! 🥕🐰',
    ],
    insideHobbyLinesZh: [
      '核對晒今日 256 Residence 全部包裹單，一個都冇漏！📦✨',
      '呢個備用前台鐘擺喺書枱面，唔准哥哥又走過嚟狂叮呀！😤🔔',
      '返屋企聞到哥哥喺隔離練習握壽司嘅醋飯香，好幸福呀～ 🍣💛',
    ],
    insideHobbyLinesEn: [
      'Every single 256 Residence parcel accounted for — spotless logbook! 📦✨',
      'Keeping my spare brass reception bell here — GeGe, hands off! 😤🔔',
      'Smelling GeGe’s fresh sushi rice from the counter next door is the best~ 🍣💛',
    ],
    insideRestLinesZh: [
      '企喺矮凳守咗成日 256 櫃檯，返屋企攤一陣先… 🐰💤',
      '有哥哥住埋一間屋真係好安心呀… 💙💤',
    ],
    insideRestLinesEn: [
      'Standing on my reception step-stool all day is tiring… cozy nap time… 🐰💤',
      'Sharing a house right beside 256 with my big brother feels so safe… 💙💤',
    ],
    yardLinesZh: [
      '我哋兄弟小屋行兩步就係 256 大廈，返工完全唔怕遲到！🏢✨',
      '整齊擺好門口個包裹架，乾淨企理滿分！📦🔔',
    ],
    yardLinesEn: [
      'Two steps from 256 Residence — shortest commute in Rabbit Kingdom! 🏢✨',
      'Keeping our porch parcel stand tidy and gleaming! 📦🔔',
    ],
    leavingHomeLinesZh: [
      '休息夠啦！返 256 大堂睇下有冇新包裹，順便去公園行個圈！🔔🐾',
      '出街啦～ 哥哥記得唔好又喺門口叮我個鐘呀！🐰✨',
    ],
    leavingHomeLinesEn: [
      'All rested! Heading back toward 256 and the village plaza! 🔔🐾',
      'Stepping out~ GeGe, behave while I’m gone! 🐰✨',
    ],
    perOwnerOverrides: {
      gege: {
        hobbyAnim: 'cooking',
        yardAnim: 'tidying',
        headingHomeLinesZh: [
          '喺公園行夠啦，返兄弟小屋練習握三文魚壽司俾細佬食！🍣🏠',
          '返屋企順手掃乾淨間兄弟小屋，一陣再叮下細佬個鐘！😜🧹',
        ],
        headingHomeLinesEn: [
          'Done strolling the park — heading home to prep salmon sushi for HaoHao! 🍣🏠',
          'Going back to sweep our house spotless (and maybe ring HaoHao’s bell)! 😜🧹',
        ],
        insideHobbyLinesZh: [
          '握好呢碟特厚三文魚同玉子壽司，等細佬皓皓放工返嚟加餸！🍣🔪',
          '屋企個迷你壽司吧練習手感一流，聽日上 256 十樓開工更加掂！✨🍣',
          '（偷偷伸手叮一下細佬張書枱個鐘）叮！哈哈細佬唔會發現嘅～ 😜🔔',
        ],
        insideHobbyLinesEn: [
          'Pressing thick-cut salmon & tamago nigiri for HaoHao’s dinner! 🍣🔪',
          'My home sushi counter keeps my 10/F chef skills razor sharp! ✨🍣',
          '(Sneaks a tiny tap on HaoHao’s desk bell) Ding! Haha couldn’t resist~ 😜🔔',
        ],
        insideRestLinesZh: [
          '掃完大堂又握完壽司，喺深藍心心被度抖一抖先… 💙💤',
          '夢見細佬話我握嘅壽司係全宇宙第一名… 🍣💤',
        ],
        insideRestLinesEn: [
          'Sweeping marble floors and making sushi all day — well-earned nap… 💙💤',
          'Dreaming HaoHao voted my salmon nigiri #1 in the galaxy… 🍣💤',
        ],
        yardLinesZh: [
          '幫兄弟小屋門口掃到一粒葉都冇，哥哥出品必屬佳品！🧹✨',
          '睇下我門前塊木製壽司招牌，係咪好有十樓主廚氣勢呢？🍣',
        ],
        yardLinesEn: [
          'Swept our front steps spotless — big brother pride! 🧹✨',
          'Check out my porch sushi sign — 10/F chef vibes right at home! 🍣',
        ],
        leavingHomeLinesZh: [
          '壽司收工啦！出去公園散下步，順便落 256 大堂睇下細佬！🍣🌳',
          '哥哥兔出發！有事隨時嗌哥哥！💙🐾',
        ],
        leavingHomeLinesEn: [
          'Sushi prep done! Off to the park and to check on HaoHao at 256! 🍣🌳',
          'GeGe stepping out! Call big bro if you need anything! 💙🐾',
        ],
      },
    },
  },
];

/**
 * Compute world positions along the outer scenic arc of the Ring Road:
 * Keeps 巨B (barnaby) and 木咀兔 (clover) anchored cleanly on either bank of the Ring Road River Bridge,
 * and distributes the remaining 17 homes smoothly counterclockwise from East (0.115 rad) through North & West
 * to WSW (-3.96 rad, right next to 256 Residence) — leaving clear room for the South landmarks.
 */
const BARNABY_THETA = 0.7 + 0.036;
const CLOVER_THETA = 0.7 + (-3.84 - 0.7) * (1 / 15) - 0.036;
const ARC_AFTER_BRIDGE_START_THETA = 0.115;
const ARC_END_THETA = -3.96;
const HOUSE_RADIAL_OFFSET = 9.4;

export const RABBIT_HOME_SPECS: readonly RabbitHomeSpec[] = RAW_HOME_BLUEPRINTS.map((bp, idx) => {
  const bridgeSide = bp.rabbitId === 'barnaby' ? 1 : bp.rabbitId === 'clover' ? -1 : 0;
  let theta: number;
  if (bp.rabbitId === 'barnaby') {
    theta = BARNABY_THETA;
  } else if (bp.rabbitId === 'clover') {
    theta = CLOVER_THETA;
  } else {
    const restCount = RAW_HOME_BLUEPRINTS.length - 2;
    const restIdx = idx - 2;
    const frac = restCount > 1 ? restIdx / (restCount - 1) : 0;
    theta =
      ARC_AFTER_BRIDGE_START_THETA + (ARC_END_THETA - ARC_AFTER_BRIDGE_START_THETA) * frac;
  }
  const pt = sampleRingRoadPoint(theta, HOUSE_RADIAL_OFFSET);
  // Face INWARD toward the ring road & village center (-nx, -nz)
  const rotY = Math.atan2(-pt.nx, -pt.nz) + bridgeSide * (Math.PI / 36);
  return {
    ...bp,
    homeId: bp.homeId ?? bp.rabbitId,
    ownerIds: bp.ownerIds ?? [bp.rabbitId],
    x: pt.x,
    z: pt.z,
    rotY,
  };
});

/** Lookup by either homeId OR any resident rabbitId! */
export const RABBIT_HOME_SPEC_BY_ID: Readonly<Record<string, RabbitHomeSpec>> = (() => {
  const map: Record<string, RabbitHomeSpec> = {};
  for (const spec of RABBIT_HOME_SPECS) {
    map[spec.homeId] = spec;
    for (const ownerId of spec.ownerIds) {
      map[ownerId] = spec;
    }
  }
  return map;
})();

export function getHomeBedBlanketStyle(spec: RabbitHomeSpec): SleepBlanketStyle {
  return {
    baseColor: spec.bedColor,
    accentColor: spec.bedAccentColor,
    pattern: spec.bedPattern,
    cuffColor: '#fffaf2',
  };
}

export function getRabbitHomeOwnerProfile(spec: RabbitHomeSpec, rabbitId: string) {
  const ov = spec.perOwnerOverrides?.[rabbitId];
  return {
    hobbyAnim: ov?.hobbyAnim ?? spec.hobbyAnim,
    yardAnim: ov?.yardAnim ?? spec.yardAnim,
    headingHomeLinesZh: ov?.headingHomeLinesZh ?? spec.headingHomeLinesZh,
    headingHomeLinesEn: ov?.headingHomeLinesEn ?? spec.headingHomeLinesEn,
    insideHobbyLinesZh: ov?.insideHobbyLinesZh ?? spec.insideHobbyLinesZh,
    insideHobbyLinesEn: ov?.insideHobbyLinesEn ?? spec.insideHobbyLinesEn,
    insideRestLinesZh: ov?.insideRestLinesZh ?? spec.insideRestLinesZh,
    insideRestLinesEn: ov?.insideRestLinesEn ?? spec.insideRestLinesEn,
    yardLinesZh: ov?.yardLinesZh ?? spec.yardLinesZh,
    yardLinesEn: ov?.yardLinesEn ?? spec.yardLinesEn,
    leavingHomeLinesZh: ov?.leavingHomeLinesZh ?? spec.leavingHomeLinesZh,
    leavingHomeLinesEn: ov?.leavingHomeLinesEn ?? spec.leavingHomeLinesEn,
  };
}
