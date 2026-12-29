import type { BbqFoodId, Locale } from '../i18n/translations';
import type { ShirtPattern } from '../textures/proceduralTextures';

export type EquipmentSlot = 'outfit' | 'head' | 'neckFace' | 'bag' | 'hand';

export type OutfitStyle =
  | 'blouse'
  | 'coat'
  | 'vest'
  | 'tunic'
  | 'pinafore'
  | 'dress'
  | 'sleevelessDress'
  | 'hoodie'
  | 'knitHoodie'
  | 'bride'
  | 'suit'
  | 'santa'
  | 'ribbon'
  | 'hanfuMen'
  | 'hanfuWomen'
  | 'kimonoMen'
  | 'kimonoWomen'
  | 'indianMen'
  | 'indianWomen'
  | 'africanMen'
  | 'africanWomen'
  | 'royalMen'
  | 'royalWomen'
  | 'cowboyMen'
  | 'cowboyWomen'
  | 'middleEastMen'
  | 'middleEastWomen'
  | 'hanbokMen'
  | 'hanbokWomen'
  | 'kiltMen'
  | 'flamencoWomen'
  | 'hiphop'
  | 'yoga'
  | 'basketball'
  | 'winterCape'
  | 'summerTank';

export type OutfitCultureRegion =
  | 'india'
  | 'china'
  | 'japan'
  | 'africa'
  | 'europe'
  | 'western'
  | 'middleEast'
  | 'streetSport'
  | 'otherWorld';

export type OutfitGender = 'men' | 'women';

export interface OutfitSpec {
  outfitStyle?: OutfitStyle;
  shirtColor: string;
  shirtAccentColor: string;
  shirtPattern: ShirtPattern;
  bowColor: string;
  shortsColor: string;
  underShirtColor?: string;
  vestColor?: string;
  skirtColor?: string;
  skirtPattern?: ShirtPattern;
  furCollarColor?: string;
  bunnyCharmColor?: string;
  hoodColor?: string;
  ribbonPattern?: 'polka' | 'gingham';
  ribbonAccentColor?: string;
  collarPatchColor?: string;
  buttonColor?: string;
  sashColor?: string;
  trimColor?: string;
  capeColor?: string;
  headWrapColor?: string;
  headWrapPattern?: ShirtPattern;
}

export type ItemCategory = 'equipment' | 'consumable';

export type ItemRarity = 'common' | 'special' | 'rare';

export interface LocalizedText {
  'zh-TW': string;
  en: string;
}

export interface ItemDefinition {
  id: string;
  icon: string;
  category: ItemCategory;
  slot?: EquipmentSlot;
  rarity: ItemRarity;
  name: LocalizedText;
  description: LocalizedText;
  /** Visual outfit recipe for items in the 'outfit' slot. */
  outfitSpec?: OutfitSpec;
  /** Cultural region tag for world ethnic costumes sold in the clothing stall. */
  cultureRegion?: OutfitCultureRegion;
  /** Men's or women's traditional costume tag for shop filtering. */
  outfitGender?: OutfitGender;
  /** Optional reaction line shown when a rabbit eats/uses this consumable. */
  useLine?: LocalizedText;
  /** Optional reaction line shown when a rabbit receives this item as a gift. */
  giftReaction?: LocalizedText;
}

export const EQUIPMENT_SLOTS: EquipmentSlot[] = ['outfit', 'head', 'neckFace', 'bag', 'hand'];

export const ITEMS: Record<string, ItemDefinition> = {
  // === HEADWEAR (頭飾) ===
  head_flower_blue: {
    id: 'head_flower_blue',
    icon: '🌸',
    category: 'equipment',
    slot: 'head',
    rarity: 'common',
    name: { 'zh-TW': '藍白小頭花', en: 'Blue Plush Flower' },
    description: {
      'zh-TW': '毛茸茸五瓣小花，夾喺耳仔隔離特別治癒。',
      en: 'A soft five-petal plush flower tucked neatly by the ear.',
    },
  },
  head_sunglasses: {
    id: 'head_sunglasses',
    icon: '🕶️',
    category: 'equipment',
    slot: 'head',
    rarity: 'common',
    name: { 'zh-TW': '酷酷墨鏡', en: 'Cool Sunglasses' },
    description: {
      'zh-TW': '戴上即刻氣場全開，草地最型兔仔。',
      en: 'Instant meadow cool—shades fit for the chillest bunny.',
    },
  },
  head_ribbon_bow: {
    id: 'head_ribbon_bow',
    icon: '🎀',
    category: 'equipment',
    slot: 'head',
    rarity: 'common',
    name: { 'zh-TW': '粉紅蝴蝶結', en: 'Pink Ear Bow' },
    description: {
      'zh-TW': '軟綿綿嘅絲帶蝴蝶結，點襯都咁可愛。',
      en: 'A sweet pastel satin bow that goes with every outfit.',
    },
  },
  head_beret: {
    id: 'head_beret',
    icon: '🎨',
    category: 'equipment',
    slot: 'head',
    rarity: 'common',
    name: { 'zh-TW': '畫家貝雷帽', en: 'Cozy Beret' },
    description: {
      'zh-TW': '文青風暖色貝雷帽，行公園一流。',
      en: 'A warm artist beret for leisurely village strolls.',
    },
  },
  head_santa_hat: {
    id: 'head_santa_hat',
    icon: '🎅',
    category: 'equipment',
    slot: 'head',
    rarity: 'special',
    name: { 'zh-TW': '聖誕帽', en: 'Santa Hat' },
    description: {
      'zh-TW': '聖誕兔同款紅白毛絨聖誕帽，戴住滿滿節日感！',
      en: 'Noel’s festive red-and-white plush Santa hat!',
    },
  },
  head_bride_veil: {
    id: 'head_bride_veil',
    icon: '👰',
    category: 'equipment',
    slot: 'head',
    rarity: 'special',
    name: { 'zh-TW': '夢幻頭紗', en: 'Bridal Veil' },
    description: {
      'zh-TW': '婚B嘅珍珠緞面蝴蝶結同輕盈白頭紗。',
      en: 'Sheer white bridal veil topped with a pearl satin bow.',
    },
  },
  head_crown: {
    id: 'head_crown',
    icon: '👑',
    category: 'equipment',
    slot: 'head',
    rarity: 'rare',
    name: { 'zh-TW': '兔兔小皇冠', en: 'Mini Royal Crown' },
    description: {
      'zh-TW': '閃令令金色小皇冠，聽講釣魚或者同兔仔傾偈有機會拎到！',
      en: 'A gleaming golden crown—rumored to be found while fishing or chatting!',
    },
  },
  head_duck_hat: {
    id: 'head_duck_hat',
    icon: '🐥',
    category: 'equipment',
    slot: 'head',
    rarity: 'rare',
    name: { 'zh-TW': '小鴨鴨帽', en: 'Duckling Cap' },
    description: {
      'zh-TW': '池塘邊限定嘅黃色小鴨毛絨帽，連鴨仔都會睇多兩眼！',
      en: 'A pondside plush duckling cap adored by the local ducks!',
    },
  },

  // === NECK & FACE (頸／臉飾) ===
  neck_red_scarf: {
    id: 'neck_red_scarf',
    icon: '🧣',
    category: 'equipment',
    slot: 'neckFace',
    rarity: 'special',
    name: { 'zh-TW': '雷神紅格仔頸巾', en: 'Thor Gingham Scarf' },
    description: {
      'zh-TW': '訓覺兔嘅神秘紅白格仔頸巾，蘊含 Shawl 之力⚡',
      en: 'Bluebell’s iconic red gingham scarf—imbued with the power of Shawl ⚡',
    },
  },
  face_bandana: {
    id: 'face_bandana',
    icon: '🥷',
    category: 'equipment',
    slot: 'neckFace',
    rarity: 'special',
    name: { 'zh-TW': '夜行蒙面巾', en: 'Night Bandit Bandana' },
    description: {
      'zh-TW': '鬼鬼祟祟嘅黑色蒙面巾，日頭都可以戴住扮特工！',
      en: 'A sneaky dark bandana—wearable day or night for secret missions!',
    },
  },
  neck_blue_scarf: {
    id: 'neck_blue_scarf',
    icon: '🩵',
    category: 'equipment',
    slot: 'neckFace',
    rarity: 'common',
    name: { 'zh-TW': '晴空毛線頸巾', en: 'Sky-Blue Knit Scarf' },
    description: {
      'zh-TW': '軟熟保暖嘅天空藍針織頸巾。',
      en: 'A soft sky-blue knitted scarf for breezy evenings.',
    },
  },

  // === BAG & BACK (背／袋飾) ===
  bag_bunny_pouch: {
    id: 'bag_bunny_pouch',
    icon: '👜',
    category: 'equipment',
    slot: 'bag',
    rarity: 'special',
    name: { 'zh-TW': '兔仔斜孭袋', en: 'Plush Bunny Pouch' },
    description: {
      'zh-TW': '手袋兔心愛嘅毛絨兔頭斜孭袋。',
      en: 'Poppy’s signature plush bunny-face crossbody pouch.',
    },
  },
  bag_mini_backpack: {
    id: 'bag_mini_backpack',
    icon: '🎒',
    category: 'equipment',
    slot: 'bag',
    rarity: 'common',
    name: { 'zh-TW': '治癒小背囊', en: 'Cozy Mini Backpack' },
    description: {
      'zh-TW': '揹喺背脊嘅焦糖色小背囊，行山郊遊必備。',
      en: 'A caramel-colored plush mini backpack for meadow adventures.',
    },
  },

  // === HELD ITEMS (手持格) ===
  hand_lightsaber: {
    id: 'hand_lightsaber',
    icon: '⚡',
    category: 'equipment',
    slot: 'hand',
    rarity: 'special',
    name: { 'zh-TW': '絕地光劍', en: 'Glowing Lightsaber' },
    description: {
      'zh-TW': '巨B嘅發光激光劍！日夜都拎得出嚟，夜晚仲會閃得特別耀眼✨',
      en: 'Barnaby’s glowing lightsaber! Wield it day or night—extra bright after dark ✨',
    },
  },
  hand_flashlight: {
    id: 'hand_flashlight',
    icon: '🔦',
    category: 'equipment',
    slot: 'hand',
    rarity: 'special',
    name: { 'zh-TW': '探險電筒', en: 'Adventure Flashlight' },
    description: {
      'zh-TW': '訓覺兔嘅手電筒，照亮漆黑草地必備。',
      en: 'Bluebell’s trusty flashlight with a warm beam for night walks.',
    },
  },
  hand_wrench: {
    id: 'hand_wrench',
    icon: '🔧',
    category: 'equipment',
    slot: 'hand',
    rarity: 'special',
    name: { 'zh-TW': '修理士巴拿', en: 'Repair Wrench' },
    description: {
      'zh-TW': '大B整路燈嘅專用銀色士巴拿，揸上手好有專業感！',
      en: 'Heartie’s trusty lamppost-fixing silver wrench!',
    },
  },
  hand_laisee: {
    id: 'hand_laisee',
    icon: '🧧',
    category: 'equipment',
    slot: 'hand',
    rarity: 'special',
    name: { 'zh-TW': '婚禮大利是', en: 'Lucky Red Packet' },
    description: {
      'zh-TW': '結B婚B嘅金色喜字利是封，拎住即刻喜氣洋洋！',
      en: 'A lucky red packet brimming with wedding blessings!',
    },
  },
  hand_carrot_wand: {
    id: 'hand_carrot_wand',
    icon: '🥕',
    category: 'equipment',
    slot: 'hand',
    rarity: 'rare',
    name: { 'zh-TW': '蘿蔔魔法棒', en: 'Carrot Magic Wand' },
    description: {
      'zh-TW': '閃住金光嘅迷你紅蘿蔔魔法棒，稀有收藏品！',
      en: 'A sparkling miniature carrot wand—a rare village treasure!',
    },
  },

  // === CONSUMABLES / COLLECTIBLES (食物／收集品) ===
  food_fish_pond: {
    id: 'food_fish_pond',
    icon: '🐟',
    category: 'consumable',
    rarity: 'common',
    name: { 'zh-TW': '池塘鮮魚', en: 'Fresh Pond Fish' },
    description: {
      'zh-TW': '喺兔兔池塘新鮮釣返嚟嘅鮮魚，可以拎去 BBQ 場燒嚟食，或者直接食／送畀其他兔仔！',
      en: 'Freshly caught from the village pond—bring it to the BBQ pit to grill and eat, or gift to a friend!',
    },
    useLine: {
      'zh-TW': '好鮮甜呀～多謝池塘嘅禮物！🐟✨',
      en: 'So fresh and tasty! Thank you, pond! 🐟✨',
    },
    giftReaction: {
      'zh-TW': '嘩！新鮮釣返嚟嘅魚？拎去 BBQ 場燒一定好正，多謝你呀！🐟💕',
      en: 'Whoa, a freshly caught fish?! I’ll grill it at the BBQ pit—thank you! 🐟💕',
    },
  },
  food_bbq_fish: {
    id: 'food_bbq_fish',
    icon: '🐟',
    category: 'consumable',
    rarity: 'special',
    name: { 'zh-TW': '炭燒鮮魚', en: 'Charcoal-Grilled Fish' },
    description: {
      'zh-TW': '將啱啱釣返嚟嘅池塘鮮魚拎去 BBQ 場用炭火燒到金黃酥脆，香氣四溢！',
      en: 'Fresh pond fish brought to the BBQ pit and charcoal-grilled to golden crispy perfection!',
    },
    useLine: {
      'zh-TW': '外脆內嫩！啱啱釣完即燒嘅魚真係鮮甜到爆！🐟🔥😋',
      en: 'Crispy outside, juicy inside—freshly caught grilled fish is unbeatable! 🐟🔥😋',
    },
    giftReaction: {
      'zh-TW': '嘩！熱辣辣嘅炭燒鮮魚？！好香呀，多謝你！🐟🔥💕',
      en: 'Whoa, sizzling charcoal-grilled fish?! Smells heavenly, thank you! 🐟🔥💕',
    },
  },
  photo_balloon_couple: {
    id: 'photo_balloon_couple',
    icon: '📸',
    category: 'consumable',
    rarity: 'rare',
    name: { 'zh-TW': '熱氣球星空合照', en: 'Starry Balloon Photo' },
    description: {
      'zh-TW': '喺熱氣球上為王柏然同梁敏嬋拍下嘅即影即有合照，已收藏喺背包，隨時可以打開重溫！',
      en: 'A romantic Polaroid snapped for Pak Yin & Man Sim aboard the hot air balloon—stored safely in your backpack to view anytime!',
    },
    giftReaction: {
      'zh-TW': '哇！係王柏然同梁敏嬋喺熱氣球嘅星空合照呀！好浪漫，我會好好珍藏！📸🎈💖',
      en: 'Whoa! The starry hot air balloon photo of Pak Yin & Man Sim! So romantic—I’ll treasure it forever! 📸🎈💖',
    },
  },
  food_bbq_marshmallow: {
    id: 'food_bbq_marshmallow',
    icon: '🍡',
    category: 'consumable',
    rarity: 'common',
    name: { 'zh-TW': '烤棉花糖', en: 'Roasted Marshmallow' },
    description: {
      'zh-TW': '外脆內軟、甜絲絲嘅炭火烤棉花糖。',
      en: 'Gooey, golden-brown campfire marshmallow.',
    },
    useLine: {
      'zh-TW': '軟淋淋甜到入心～幸福感爆棚！🍡✨',
      en: 'Melts right in my mouth—pure bliss! 🍡✨',
    },
  },
  food_bbq_sausage: {
    id: 'food_bbq_sausage',
    icon: '🌭',
    category: 'consumable',
    rarity: 'common',
    name: { 'zh-TW': '炭燒香腸', en: 'Grilled Sausage' },
    description: {
      'zh-TW': '燒到脆卜卜、香氣撲鼻嘅熱辣辣香腸。',
      en: 'Sizzling, smoky grilled sausage straight off the coals.',
    },
    useLine: {
      'zh-TW': '脆卜卜好香口！再燒多串先～🌭😋',
      en: 'Crispy and savory! I want another skewer! 🌭😋',
    },
  },
  food_bbq_corn: {
    id: 'food_bbq_corn',
    icon: '🌽',
    category: 'consumable',
    rarity: 'common',
    name: { 'zh-TW': '牛油烤粟米', en: 'Buttered Grilled Corn' },
    description: {
      'zh-TW': '金黃香甜嘅烤粟米串。',
      en: 'Sweet golden corn roasted to perfection.',
    },
    useLine: {
      'zh-TW': '一粒粒好清甜呀！🌽💛',
      en: 'So sweet and juicy! 🌽💛',
    },
  },
  food_bbq_carrot: {
    id: 'food_bbq_carrot',
    icon: '🥕',
    category: 'consumable',
    rarity: 'common',
    name: { 'zh-TW': '蜜汁烤紅蘿蔔', en: 'Honey Roasted Carrot' },
    description: {
      'zh-TW': '兔兔界頂級美食！香甜焦脆烤紅蘿蔔。',
      en: 'The ultimate bunny delicacy—caramelized roasted carrot!',
    },
    useLine: {
      'zh-TW': '紅蘿蔔萬歲！！呢串係世界級！🥕🌟',
      en: 'Carrots forever!! This skewer is world-class! 🥕🌟',
    },
    giftReaction: {
      'zh-TW': '烤紅蘿蔔！！你最知我心意啦！🥕💖',
      en: 'Roasted carrot!! You know me so well! 🥕💖',
    },
  },
  food_bbq_sweetPotato: {
    id: 'food_bbq_sweetPotato',
    icon: '🍠',
    category: 'consumable',
    rarity: 'common',
    name: { 'zh-TW': '暖笠笠煨番薯', en: 'Roasted Sweet Potato' },
    description: {
      'zh-TW': '熱騰騰、香噴噴嘅金黃煨番薯。',
      en: 'Steaming, caramelized roasted sweet potato.',
    },
    useLine: {
      'zh-TW': '暖笠笠好滿足～冬天食一流！🍠✨',
      en: 'Warm and cozy—the ultimate comfort treat! 🍠✨',
    },
  },
  food_mulled_wine: {
    id: 'food_mulled_wine',
    icon: '🍷',
    category: 'consumable',
    rarity: 'special',
    name: { 'zh-TW': '聖誕熱紅酒', en: 'Festive Mulled Wine' },
    description: {
      'zh-TW': '聖誕兔親手沖嘅肉桂香料熱紅酒，飲完暖入心。',
      en: 'Noel’s warm spiced mulled wine with cinnamon and orange.',
    },
    useLine: {
      'zh-TW': '飲啖熱紅酒，全身都暖晒～🍷❄️✨',
      en: 'Mmm, spiced mulled wine warms me right up! 🍷❄️✨',
    },
    giftReaction: {
      'zh-TW': '嘩係聖誕熱紅酒！一齊乾杯呀～🍷🎄',
      en: 'Ooh, festive mulled wine! Cheers! 🍷🎄',
    },
  },
  food_bubble_tea: {
    id: 'food_bubble_tea',
    icon: '🧋',
    category: 'consumable',
    rarity: 'special',
    name: { 'zh-TW': '台式黑糖珍珠奶茶', en: 'Taiwanese Boba Milk Tea' },
    description: {
      'zh-TW': '巨B屋企後面台式夜市手搖黑糖珍珠奶茶，半糖少冰珍珠超Q彈！',
      en: 'Hand-shaken brown sugar boba milk tea from the Taiwanese night market behind Giant B’s house!',
    },
    useLine: {
      'zh-TW': '吸一大啖黑糖珍珠奶茶～珍珠超煙韌好幸福！🧋✨',
      en: 'Slurp~ Chewy brown-sugar boba milk tea is pure happiness! 🧋✨',
    },
    giftReaction: {
      'zh-TW': '嘩係台式珍珠奶茶呀！半糖少冰最啱我飲！🧋💛',
      en: 'Ooh, Taiwanese boba milk tea!! My favorite night market drink! 🧋💛',
    },
  },
  food_ice_cream: {
    id: 'food_ice_cream',
    icon: '🍦',
    category: 'consumable',
    rarity: 'special',
    name: { 'zh-TW': '雪糕車軟雪糕', en: 'Ice Cream Truck Soft-Serve' },
    description: {
      'zh-TW': '巨B同ROSE揸雪糕車擺檔賣嘅香滑雙色軟雪糕！',
      en: 'Creamy swirled soft-serve cone freshly served from the village Ice Cream Truck!',
    },
    useLine: {
      'zh-TW': '好滑好凍好香甜呀！軟雪糕係全村最治癒甜品～ 🍦✨',
      en: 'So creamy, cold, and sweet! Soft-serve is pure happiness~ 🍦✨',
    },
    giftReaction: {
      'zh-TW': '嘩係雪糕車軟雪糕呀！快啲未溶之前食咗佢！🍦💛',
      en: 'Ooh, Ice Cream Truck soft-serve!! Gotta eat it before it melts! 🍦💛',
    },
  },

  // === OUTFITS (套裝／衣服 — 全部外化可除衫互穿) ===
  outfit_barnaby: {
    id: 'outfit_barnaby',
    icon: '🧥',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '巨B暖絨大褸', en: 'Barnaby’s Wool Coat' },
    description: {
      'zh-TW': '深海藍雙排木鈕毛絨大褸配灰長袖底衫同啡色短褲。',
      en: 'Deep teal wool coat with wooden buttons, grey undershirt & brown shorts.',
    },
    outfitSpec: {
      outfitStyle: 'coat',
      shirtColor: '#275669',
      shirtAccentColor: '#3d748a',
      shirtPattern: 'wool',
      bowColor: '#e3c066',
      shortsColor: '#6d5037',
      underShirtColor: '#999c9c',
      buttonColor: '#e3c066',
    },
  },
  outfit_clover: {
    id: 'outfit_clover',
    icon: '🌼',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '木咀兔碎花背心裙', en: 'Clover’s Floral Vest Dress' },
    description: {
      'zh-TW': '亞麻米色背心配藍白碎花泡泡裙，田園感滿滿。',
      en: 'Linen vest layered over a puffed blue-floral bubble dress.',
    },
    outfitSpec: {
      outfitStyle: 'vest',
      shirtColor: '#f6f3ea',
      shirtAccentColor: '#5b8db8',
      shirtPattern: 'floral',
      bowColor: '#d6cbb8',
      shortsColor: '#f6f3ea',
      vestColor: '#d6cbb8',
    },
  },
  outfit_bluebell: {
    id: 'outfit_bluebell',
    icon: '💤',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '訓覺兔天藍睡衣', en: 'Bluebell’s Sky-Blue Tunic' },
    description: {
      'zh-TW': '軟綿綿天藍色毛氈睡衣，配白色蕾絲領邊同三粒圓鈕。',
      en: 'Cozy sky-blue felt bedtime tunic with scalloped lace trim & buttons.',
    },
    outfitSpec: {
      outfitStyle: 'tunic',
      shirtColor: '#6690c2',
      shirtAccentColor: '#7ea4d1',
      shirtPattern: 'wool',
      bowColor: '#c94343',
      shortsColor: '#6690c2',
      buttonColor: '#d2d4d6',
    },
  },
  outfit_maple: {
    id: 'outfit_maple',
    icon: '🍂',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '花裙兔復古秋花裙', en: 'Maple’s Autumn Floral Dress' },
    description: {
      'zh-TW': '深啡底紅花復古連身裙，秋日氛圍感十足。',
      en: 'Vintage dark autumn-floral A-line dress.',
    },
    outfitSpec: {
      outfitStyle: 'dress',
      shirtColor: '#3b281c',
      shirtAccentColor: '#c95b48',
      shirtPattern: 'darkFloral',
      bowColor: '#c95b48',
      shortsColor: '#3b281c',
    },
  },
  outfit_plum: {
    id: 'outfit_plum',
    icon: '🪻',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '白雪雪兔格仔圍裙裝', en: 'Plum’s Lavender Pinafore' },
    description: {
      'zh-TW': '格仔襯衫配溫柔霧紫圍裙，好有手作烘焙感。',
      en: 'Brown gingham blouse paired with a dusty-lavender pinafore apron.',
    },
    outfitSpec: {
      outfitStyle: 'pinafore',
      shirtColor: '#f2eadc',
      shirtAccentColor: '#6c5343',
      shirtPattern: 'gingham',
      bowColor: '#b598ad',
      shortsColor: '#9e8496',
      vestColor: '#b598ad',
    },
  },
  outfit_willow: {
    id: 'outfit_willow',
    icon: '👕',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '蠢蠢藍綠上衣牛仔褲', en: 'Willow’s Teal Tunic & Denim' },
    description: {
      'zh-TW': '藍綠色休閒上衣配波點領貼同深藍牛仔短褲。',
      en: 'Dusty-teal tunic with polka-dot collar patch & dark denim shorts.',
    },
    outfitSpec: {
      outfitStyle: 'blouse',
      shirtColor: '#3b7a8c',
      shirtAccentColor: '#4c8fa1',
      shirtPattern: 'wool',
      bowColor: '#3b7a8c',
      shortsColor: '#364d6b',
      collarPatchColor: '#f4efe6',
    },
  },
  outfit_bean: {
    id: 'outfit_bean',
    icon: '🫐',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '吊頸兔條紋紫羅蘭裙', en: 'Bean’s Striped Lavender Dress' },
    description: {
      'zh-TW': '藍白間條上衣配粉紫羅蘭半截裙，迷你又精靈。',
      en: 'Blue-white striped tee paired with a pastel lavender skirt.',
    },
    outfitSpec: {
      outfitStyle: 'dress',
      shirtColor: '#ffffff',
      shirtAccentColor: '#9ac5dc',
      shirtPattern: 'stripes',
      bowColor: '#a3a8db',
      shortsColor: '#a3a8db',
      skirtColor: '#a3a8db',
    },
  },
  outfit_peachy: {
    id: 'outfit_peachy',
    icon: '🍑',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '大B 2號粉紅兔耳衛衣', en: 'Peachy’s Pink Bonnet Hoodie' },
    description: {
      'zh-TW': '啡白條紋長袖衛衣配超軟粉紅毛絨頭罩同雙毛球！',
      en: 'Brown-white striped hoodie with soft pink fleece bonnet & pom-poms!',
    },
    outfitSpec: {
      outfitStyle: 'hoodie',
      shirtColor: '#fff9f2',
      shirtAccentColor: '#a9816b',
      shirtPattern: 'stripes',
      bowColor: '#f2bfc8',
      shortsColor: '#e3d3b8',
      hoodColor: '#f2bfc8',
    },
  },
  outfit_chloe: {
    id: 'outfit_chloe',
    icon: '❄️',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '毛領碎花連身裙', en: 'Chloe’s Fur-Collar Dress' },
    description: {
      'zh-TW': '黑色長袖冷衫配蓬鬆白毛領同珊瑚碎花裙。',
      en: 'Black long-sleeve sweater with fluffy white fur collar & coral floral skirt.',
    },
    outfitSpec: {
      outfitStyle: 'dress',
      shirtColor: '#24272b',
      shirtAccentColor: '#353940',
      shirtPattern: 'wool',
      bowColor: '#e07a6c',
      shortsColor: '#f6f1e7',
      furCollarColor: '#f5f2ea',
      skirtColor: '#f6f1e7',
      skirtPattern: 'floral',
    },
  },
  outfit_bride: {
    id: 'outfit_bride',
    icon: '👰',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    name: { 'zh-TW': '婚B純白緞面婚紗', en: 'Bride’s Satin Wedding Gown' },
    description: {
      'zh-TW': '閃耀珍珠光澤嘅純白大裙襬婚紗，任何兔仔著起都超夢幻！',
      en: 'Shimmering white satin wedding gown—dreamy on any bunny!',
    },
    outfitSpec: {
      outfitStyle: 'bride',
      shirtColor: '#fbfaf7',
      shirtAccentColor: '#ffffff',
      shirtPattern: 'wool',
      bowColor: '#ffffff',
      shortsColor: '#fbfaf7',
    },
  },
  outfit_groom: {
    id: 'outfit_groom',
    icon: '🤵',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    name: { 'zh-TW': '結B炭灰緞面禮服', en: 'Groom’s Charcoal Tuxedo' },
    description: {
      'zh-TW': '挺括炭灰銀絲緞面西裝配白恤衫袋巾，型格滿分！',
      en: 'Glossy charcoal-silver tuxedo with crisp white pocket square.',
    },
    outfitSpec: {
      outfitStyle: 'suit',
      shirtColor: '#5c6063',
      shirtAccentColor: '#767b80',
      shirtPattern: 'wool',
      bowColor: '#1b1b1d',
      shortsColor: '#5c6063',
    },
  },
  outfit_ribbonWhite: {
    id: 'outfit_ribbonWhite',
    icon: '🧡',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'common',
    name: { 'zh-TW': '蜜桃波點大蝴蝶結', en: 'Peach Polka Neck Ribbon' },
    description: {
      'zh-TW': '白色粗腳兔嘅經典蜜桃橙波點頸間大蝴蝶結。',
      en: 'Classic orange-peach polka-dot plush neck bow.',
    },
    outfitSpec: {
      outfitStyle: 'ribbon',
      shirtColor: '#f5f2ea',
      shirtAccentColor: '#f5f2ea',
      shirtPattern: 'wool',
      bowColor: '#e87858',
      ribbonPattern: 'polka',
      ribbonAccentColor: '#fff2e6',
      shortsColor: '#f5f2ea',
    },
  },
  outfit_ribbonTan: {
    id: 'outfit_ribbonTan',
    icon: '💚',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'common',
    name: { 'zh-TW': '薄荷波點大蝴蝶結', en: 'Mint Polka Neck Ribbon' },
    description: {
      'zh-TW': '啡色粗腳兔嘅清新薄荷綠波點頸間大蝴蝶結。',
      en: 'Fresh mint-teal polka-dot plush neck bow.',
    },
    outfitSpec: {
      outfitStyle: 'ribbon',
      shirtColor: '#cdb293',
      shirtAccentColor: '#cdb293',
      shirtPattern: 'wool',
      bowColor: '#69a69f',
      ribbonPattern: 'polka',
      ribbonAccentColor: '#f7f4e8',
      shortsColor: '#cdb293',
    },
  },
  outfit_shaggy: {
    id: 'outfit_shaggy',
    icon: '💙',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'common',
    name: { 'zh-TW': '海軍格仔大蝴蝶結', en: 'Navy Gingham Neck Bow' },
    description: {
      'zh-TW': 'ROSE 嘅海軍藍白格仔大蝴蝶結，簡約又大方。',
      en: 'ROSE’s signature navy-white gingham neck bow.',
    },
    outfitSpec: {
      outfitStyle: 'ribbon',
      shirtColor: '#d4c0a3',
      shirtAccentColor: '#d4c0a3',
      shirtPattern: 'wool',
      bowColor: '#2d3b52',
      ribbonPattern: 'gingham',
      ribbonAccentColor: '#f7f5f0',
      shortsColor: '#d4c0a3',
    },
  },
  outfit_heartie: {
    id: 'outfit_heartie',
    icon: '🧶',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '大B心心針織衛衣', en: 'Heartie’s Knit Heart Hoodie' },
    description: {
      'zh-TW': '忌廉色心心針織連帽衛衣配牛仔短褲，暖笠笠又可愛。',
      en: 'Cream knit heart-pattern hoodie with long drawstrings & denim shorts.',
    },
    outfitSpec: {
      outfitStyle: 'knitHoodie',
      shirtColor: '#f3ece0',
      shirtAccentColor: '#c96775',
      shirtPattern: 'knitHearts',
      bowColor: '#f3ece0',
      shortsColor: '#2f4b6e',
    },
  },
  outfit_velvet: {
    id: 'outfit_velvet',
    icon: '🖤',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '黑裙兔暗黑小禮裙', en: 'Velvet’s Noir Bunny Dress' },
    description: {
      'zh-TW': '型格全黑無袖小禮裙配粉紅兔仔頸飾吊墜。',
      en: 'Chic sleeveless black dress with a cute pink bunny neck charm.',
    },
    outfitSpec: {
      outfitStyle: 'sleevelessDress',
      shirtColor: '#151419',
      shirtAccentColor: '#242329',
      shirtPattern: 'wool',
      shortsColor: '#151419',
      bowColor: '#151419',
      bunnyCharmColor: '#f5a9bd',
    },
  },
  outfit_poppy: {
    id: 'outfit_poppy',
    icon: '🍷',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '手袋兔酒紅燈芯絨裙', en: 'Poppy’s Corduroy Berry Dress' },
    description: {
      'zh-TW': '蜜桃燈芯絨上衣配酒紅傘裙，復古又搶眼。',
      en: 'Peach corduroy bodice paired with a rich berry-red skirt.',
    },
    outfitSpec: {
      outfitStyle: 'sleevelessDress',
      shirtColor: '#f3cebd',
      shirtAccentColor: '#c98983',
      shirtPattern: 'corduroy',
      shortsColor: '#b51b42',
      skirtColor: '#b51b42',
      bowColor: '#b51b42',
    },
  },
  outfit_noel: {
    id: 'outfit_noel',
    icon: '🎄',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '聖誕兔燈芯絨套裝', en: 'Noel’s Festive Corduroy Suit' },
    description: {
      'zh-TW': '朱古力啡燈芯絨聖誕套裝，最適合擺聖誕攤位！',
      en: 'Cozy cocoa corduroy festive set worn by Noel at the Christmas stall.',
    },
    outfitSpec: {
      outfitStyle: 'santa',
      shirtColor: '#513635',
      shirtAccentColor: '#694c46',
      shirtPattern: 'corduroy',
      shortsColor: '#513635',
      bowColor: '#bf1031',
    },
  },
  outfit_haohao: {
    id: 'outfit_haohao',
    icon: '🔔',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '皓皓兔256前台斗篷裝', en: 'HaoHao’s 256 Concierge Cape Set' },
    description: {
      'zh-TW': '紅斗篷白毛球配深藍短褲，256 Residence 最敬業前台嘅標誌制服！',
      en: 'Red winter cape with white pom-poms & navy shorts—HaoHao’s signature 256 reception uniform!',
    },
    outfitSpec: {
      outfitStyle: 'winterCape',
      shirtColor: '#e9e6dc',
      shirtAccentColor: '#dcd7c9',
      shirtPattern: 'wool',
      bowColor: '#b91d2b',
      shortsColor: '#1d2433',
      capeColor: '#b91d2b',
      buttonColor: '#b48a5b',
    },
  },
  outfit_gege: {
    id: 'outfit_gege',
    icon: '💙',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '哥哥兔深藍心心連帽冷衫', en: 'GeGe’s Navy Heart Knit Hoodie' },
    description: {
      'zh-TW': '深藍針織白色心心連帽冷衫配牛仔短褲，哥哥兔嘅招牌型格穿搭！',
      en: 'Dark navy knit hoodie with cream hearts and cuffed denim shorts—GeGe’s signature look!',
    },
    outfitSpec: {
      outfitStyle: 'knitHoodie',
      shirtColor: '#1b3149',
      shirtAccentColor: '#ede8db',
      shirtPattern: 'knitHearts',
      bowColor: '#16273c',
      shortsColor: '#375470',
    },
  },
  outfit_aiba: {
    id: 'outfit_aiba',
    icon: '🌟',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    name: { 'zh-TW': '相葉雅兔巨星條紋西裝', en: 'Aiba-tu’s Superstar Blazer Set' },
    description: {
      'zh-TW': '深海藍暗紋西裝外套內搭純白企領恤衫，襟前扣住代表色翡翠綠星星襟章，Super Idol 相葉雅兔嘅招牌戰衣！💚',
      en: 'Dark ribbed navy blazer over a crisp white band-collar shirt with an emerald member-color star lapel pin—Super Idol Aiba-tu’s signature look! 💚',
    },
    outfitSpec: {
      outfitStyle: 'coat',
      shirtColor: '#1e2835',
      shirtAccentColor: '#2d3b4d',
      shirtPattern: 'corduroy',
      bowColor: '#2eb86b',
      shortsColor: '#1b222c',
      underShirtColor: '#f6f7f9',
      buttonColor: '#151a22',
    },
  },
  outfit_boutique_rose_coat: {
    id: 'outfit_boutique_rose_coat',
    icon: '🌹',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    name: { 'zh-TW': '玫瑰奶油毛絨大褸', en: 'Rose Cream Wool Coat' },
    description: {
      'zh-TW': '衣服檔限定！煙燻玫瑰毛絨大褸配奶油白底衫同珍珠鈕。',
      en: 'Boutique exclusive! Dusty-rose wool coat layered over a cream top with pearl buttons.',
    },
    outfitSpec: {
      outfitStyle: 'coat',
      shirtColor: '#c96f86',
      shirtAccentColor: '#e08fa4',
      shirtPattern: 'wool',
      bowColor: '#f7e6c4',
      shortsColor: '#6b4c57',
      underShirtColor: '#fff7ee',
      buttonColor: '#f7e6c4',
    },
  },
  outfit_boutique_sakura: {
    id: 'outfit_boutique_sakura',
    icon: '🌸',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    name: { 'zh-TW': '櫻花田園碎花裙', en: 'Sakura Meadow Floral Dress' },
    description: {
      'zh-TW': '衣服檔限定！柔嫩櫻花粉碎花連身裙配白毛絨小領邊。',
      en: 'Boutique exclusive! Pastel sakura-pink floral dress with a fluffy white collar.',
    },
    outfitSpec: {
      outfitStyle: 'dress',
      shirtColor: '#f7dce5',
      shirtAccentColor: '#e58aa8',
      shirtPattern: 'floral',
      bowColor: '#e58aa8',
      shortsColor: '#f7dce5',
      furCollarColor: '#fffaf7',
      skirtColor: '#f7dce5',
      skirtPattern: 'floral',
    },
  },
  outfit_boutique_midnight: {
    id: 'outfit_boutique_midnight',
    icon: '🌙',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    name: { 'zh-TW': '星夜暗黑絲絨裙', en: 'Midnight Velvet Dress' },
    description: {
      'zh-TW': '衣服檔限定！深邃午夜藍黑修身禮裙配星月銀兔吊墜。',
      en: 'Boutique exclusive! Deep midnight-indigo sleeveless dress with a silver-gold bunny charm.',
    },
    outfitSpec: {
      outfitStyle: 'sleevelessDress',
      shirtColor: '#1b2036',
      shirtAccentColor: '#2c3454',
      shirtPattern: 'corduroy',
      shortsColor: '#1b2036',
      bowColor: '#e6c97a',
      bunnyCharmColor: '#f3d98b',
    },
  },

  // === WORLD ETHNIC COSTUMES (各國男女民族服 — 衣服檔限定) ===
  // --- 印度 INDIA ---
  outfit_world_india_men_sherwani: {
    id: 'outfit_world_india_men_sherwani',
    icon: '🇮🇳',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'india',
    outfitGender: 'men',
    name: { 'zh-TW': '印度皇室金繡謝爾瓦尼', en: 'Royal Indian Sherwani' },
    description: {
      'zh-TW': '印度男裝傳統禮服！象牙白金繡立領長袍配緋紅絲綢披肩。',
      en: 'Men’s Indian festive Sherwani in ivory gold brocade with a crimson silk stole.',
    },
    outfitSpec: {
      outfitStyle: 'indianMen',
      shirtColor: '#f7f0df',
      shirtAccentColor: '#d9a441',
      shirtPattern: 'brocade',
      bowColor: '#b82535',
      shortsColor: '#f7f0df',
      skirtColor: '#f3ead6',
      skirtPattern: 'brocade',
      sashColor: '#b82535',
      trimColor: '#e3b84f',
    },
  },
  outfit_world_india_men_kurta: {
    id: 'outfit_world_india_men_kurta',
    icon: '🪔',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'india',
    outfitGender: 'men',
    name: { 'zh-TW': '印度藏紅花庫爾塔長袍', en: 'Saffron Indian Kurta' },
    description: {
      'zh-TW': '印度男裝慶典服！溫暖藏紅花金橙刺繡長袍配孔雀藍披肩。',
      en: 'Men’s vibrant saffron-orange Kurta with gold trim and a peacock-teal dupatta.',
    },
    outfitSpec: {
      outfitStyle: 'indianMen',
      shirtColor: '#e37b24',
      shirtAccentColor: '#f5c74c',
      shirtPattern: 'sari',
      bowColor: '#147a7a',
      shortsColor: '#f4ecd8',
      skirtColor: '#e37b24',
      skirtPattern: 'sari',
      sashColor: '#147a7a',
      trimColor: '#f5c74c',
    },
  },
  outfit_world_india_women_sari: {
    id: 'outfit_world_india_women_sari',
    icon: '🇮🇳',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'india',
    outfitGender: 'women',
    name: { 'zh-TW': '印度緋紅金邊紗麗', en: 'Crimson Zari Sari' },
    description: {
      'zh-TW': '印度女裝經典紗麗！緋紅織金刺繡長裙配斜披金邊紗麗同金飾。',
      en: 'Women’s classic crimson Indian Sari woven with gold zari motifs and jewelry.',
    },
    outfitSpec: {
      outfitStyle: 'indianWomen',
      shirtColor: '#b81d38',
      shirtAccentColor: '#f2c14e',
      shirtPattern: 'sari',
      bowColor: '#f2c14e',
      shortsColor: '#b81d38',
      skirtColor: '#c92440',
      skirtPattern: 'sari',
      sashColor: '#d92b48',
      trimColor: '#f2c14e',
    },
  },
  outfit_world_india_women_lehenga: {
    id: 'outfit_world_india_women_lehenga',
    icon: '🦚',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'india',
    outfitGender: 'women',
    name: { 'zh-TW': '印度孔雀藍慶典長裙', en: 'Peacock Blue Lehenga' },
    description: {
      'zh-TW': '印度女裝華麗舞裙！孔雀藍綠金繡大傘裙配艷麗桃紅薄紗披肩。',
      en: 'Women’s dazzling peacock-teal Lehenga with gold embroidery and magenta dupatta.',
    },
    outfitSpec: {
      outfitStyle: 'indianWomen',
      shirtColor: '#146e78',
      shirtAccentColor: '#f2c75c',
      shirtPattern: 'sari',
      bowColor: '#d93275',
      shortsColor: '#146e78',
      skirtColor: '#167d87',
      skirtPattern: 'sari',
      sashColor: '#d93275',
      trimColor: '#f2c75c',
    },
  },

  // --- 中國漢服 CHINESE HANFU ---
  outfit_world_china_men_hanfu: {
    id: 'outfit_world_china_men_hanfu',
    icon: '🎋',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'china',
    outfitGender: 'men',
    name: { 'zh-TW': '中國墨竹儒生漢服', en: 'Ink-Bamboo Scholar Hanfu' },
    description: {
      'zh-TW': '中國男裝文雅漢服！月白青竹暗紋交領廣袖長袍配碧玉佩飾。',
      en: 'Men’s graceful scholar Hanfu in mist-white & bamboo-teal brocade with jade pendant.',
    },
    outfitSpec: {
      outfitStyle: 'hanfuMen',
      shirtColor: '#edf2ee',
      shirtAccentColor: '#4c7c75',
      shirtPattern: 'brocade',
      bowColor: '#2d5c57',
      shortsColor: '#edf2ee',
      skirtColor: '#dce6e1',
      skirtPattern: 'brocade',
      sashColor: '#2d5c57',
      trimColor: '#3a6e68',
    },
  },
  outfit_world_china_men_feiyu: {
    id: 'outfit_world_china_men_feiyu',
    icon: '🐉',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'china',
    outfitGender: 'men',
    name: { 'zh-TW': '中國玄金飛魚漢服', en: 'Imperial Dragon Hanfu' },
    description: {
      'zh-TW': '中國男裝霸氣漢服！玄黑鎏金雲紋交領大袍配朱紅玉帶，氣勢非凡！',
      en: 'Men’s regal black-and-gold brocade Hanfu robe belted with an imperial crimson sash.',
    },
    outfitSpec: {
      outfitStyle: 'hanfuMen',
      shirtColor: '#1e2029',
      shirtAccentColor: '#e6b84c',
      shirtPattern: 'brocade',
      bowColor: '#b8252a',
      shortsColor: '#1e2029',
      skirtColor: '#232633',
      skirtPattern: 'brocade',
      sashColor: '#b8252a',
      trimColor: '#e6b84c',
    },
  },
  outfit_world_china_women_hanfu: {
    id: 'outfit_world_china_women_hanfu',
    icon: '🏮',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'china',
    outfitGender: 'women',
    name: { 'zh-TW': '中國粉櫻齊胸襦裙', en: 'Blossom Ruqun Hanfu' },
    description: {
      'zh-TW': '中國女裝唐風漢服！粉櫻廣袖配青瓷碧綠長裙同仙氣飄逸披帛。',
      en: 'Women’s Tang-style Ruqun Hanfu with sakura-pink sleeves, celadon skirt & flowing silk ribbon.',
    },
    outfitSpec: {
      outfitStyle: 'hanfuWomen',
      shirtColor: '#fadce4',
      shirtAccentColor: '#e88da8',
      shirtPattern: 'brocade',
      bowColor: '#d95b7a',
      shortsColor: '#b8ded0',
      skirtColor: '#9fd1c2',
      skirtPattern: 'brocade',
      sashColor: '#e06988',
      trimColor: '#f2c96b',
      capeColor: '#ffe8ef',
    },
  },
  outfit_world_china_women_ming: {
    id: 'outfit_world_china_women_ming',
    icon: '🧧',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'china',
    outfitGender: 'women',
    name: { 'zh-TW': '中國朱紅明制馬面裙', en: 'Crimson Ming Hanfu' },
    description: {
      'zh-TW': '中國女裝明制漢服！象牙織金交領上衣配華貴朱紅馬面長裙。',
      en: 'Women’s Ming-dynasty Hanfu pairing an ivory brocade top with a crimson gold-trimmed Mamian skirt.',
    },
    outfitSpec: {
      outfitStyle: 'hanfuWomen',
      shirtColor: '#fcf6ea',
      shirtAccentColor: '#d9a441',
      shirtPattern: 'brocade',
      bowColor: '#b8212b',
      shortsColor: '#b8212b',
      skirtColor: '#b8212b',
      skirtPattern: 'brocade',
      sashColor: '#d9a441',
      trimColor: '#e8be5a',
      capeColor: '#f7d8b5',
    },
  },

  // --- 日式和服 JAPANESE KIMONO ---
  outfit_world_japan_men_hakama: {
    id: 'outfit_world_japan_men_hakama',
    icon: '⛩️',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'japan',
    outfitGender: 'men',
    name: { 'zh-TW': '日本紺青紋付羽織袴', en: 'Indigo Montsuki Hakama' },
    description: {
      'zh-TW': '日本男裝正式和服！深紺青和服配羽織紐同銀灰條紋武士袴。',
      en: 'Men’s formal Japanese Montsuki Haori & Hakama in deep indigo with silver-slate pleats.',
    },
    outfitSpec: {
      outfitStyle: 'kimonoMen',
      shirtColor: '#1e2c45',
      shirtAccentColor: '#3f5a87',
      shirtPattern: 'kimono',
      bowColor: '#8d99ae',
      shortsColor: '#485263',
      skirtColor: '#485263',
      skirtPattern: 'stripes',
      sashColor: '#2b3a55',
      trimColor: '#e8d8b0',
    },
  },
  outfit_world_japan_men_yukata: {
    id: 'outfit_world_japan_men_yukata',
    icon: '🌊',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'japan',
    outfitGender: 'men',
    name: { 'zh-TW': '日本青海波夏祭浴衣', en: 'Seigaiha Wave Yukata' },
    description: {
      'zh-TW': '日本男裝祭典浴衣！清爽藍白青海波浪紋浴衣配暖金橙角帶。',
      en: 'Men’s summer festival Yukata patterned with traditional Seigaiha ocean waves & amber obi.',
    },
    outfitSpec: {
      outfitStyle: 'kimonoMen',
      shirtColor: '#2c5378',
      shirtAccentColor: '#dbe9f5',
      shirtPattern: 'kimono',
      bowColor: '#d98a2b',
      shortsColor: '#2c5378',
      skirtColor: '#2c5378',
      skirtPattern: 'kimono',
      sashColor: '#d98a2b',
      trimColor: '#f5e4c3',
    },
  },
  outfit_world_japan_women_furisode: {
    id: 'outfit_world_japan_women_furisode',
    icon: '🌺',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'japan',
    outfitGender: 'women',
    name: { 'zh-TW': '日本緋櫻振袖和服', en: 'Crimson Sakura Furisode' },
    description: {
      'zh-TW': '日本女裝華麗振袖！緋紅櫻花長振袖配金錦寬腰帶同背後大蝴蝶結。',
      en: 'Women’s ornate crimson sakura Furisode Kimono with sweeping sleeves & golden obi bow.',
    },
    outfitSpec: {
      outfitStyle: 'kimonoWomen',
      shirtColor: '#c92a42',
      shirtAccentColor: '#ffd1dc',
      shirtPattern: 'kimono',
      bowColor: '#e8b948',
      shortsColor: '#c92a42',
      skirtColor: '#c92a42',
      skirtPattern: 'kimono',
      sashColor: '#e8b948',
      trimColor: '#fff4d6',
    },
  },
  outfit_world_japan_women_yukata: {
    id: 'outfit_world_japan_women_yukata',
    icon: '🎐',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'japan',
    outfitGender: 'women',
    name: { 'zh-TW': '日本藤紫花火浴衣', en: 'Wisteria Summer Yukata' },
    description: {
      'zh-TW': '日本女裝夏日浴衣！溫柔藤紫櫻紋浴衣配桃粉緞面大腰帶，去睇花火一流！',
      en: 'Women’s gentle wisteria-lavender Yukata tied with a bright sakura-pink obi bow.',
    },
    outfitSpec: {
      outfitStyle: 'kimonoWomen',
      shirtColor: '#9c84c9',
      shirtAccentColor: '#f7e6ff',
      shirtPattern: 'kimono',
      bowColor: '#eb7da0',
      shortsColor: '#9c84c9',
      skirtColor: '#9c84c9',
      skirtPattern: 'kimono',
      sashColor: '#eb7da0',
      trimColor: '#ffe38f',
    },
  },

  // --- 非洲民族 AFRICAN TRADITIONAL ---
  outfit_world_africa_men_kente: {
    id: 'outfit_world_africa_men_kente',
    icon: '🌍',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'africa',
    outfitGender: 'men',
    name: { 'zh-TW': '非洲肯特彩紋王袍', en: 'Royal Kente Agbada' },
    description: {
      'zh-TW': '非洲男裝傳統禮袍！金黃翠綠紅黑肯特幾何織紋配斜披彩帶。',
      en: 'Men’s regal African Kente robe woven with vibrant gold, emerald & crimson geometric bands.',
    },
    outfitSpec: {
      outfitStyle: 'africanMen',
      shirtColor: '#e6a825',
      shirtAccentColor: '#1f7a4c',
      shirtPattern: 'kente',
      bowColor: '#c92a2a',
      shortsColor: '#e6a825',
      skirtColor: '#e6a825',
      skirtPattern: 'kente',
      sashColor: '#c92a2a',
      trimColor: '#f7d147',
    },
  },
  outfit_world_africa_men_dashiki: {
    id: 'outfit_world_africa_men_dashiki',
    icon: '🥁',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'africa',
    outfitGender: 'men',
    name: { 'zh-TW': '非洲赤陶達希基長衫', en: 'Terracotta Dashiki Robe' },
    description: {
      'zh-TW': '非洲男裝民族服！熱情赤陶橙幾何刺繡達希基長衫配金邊領口。',
      en: 'Men’s warm terracotta Dashiki tunic adorned with golden tribal embroidery.',
    },
    outfitSpec: {
      outfitStyle: 'africanMen',
      shirtColor: '#b84a27',
      shirtAccentColor: '#f2c12e',
      shirtPattern: 'kente',
      bowColor: '#1f7a4c',
      shortsColor: '#3d281e',
      skirtColor: '#b84a27',
      skirtPattern: 'kente',
      sashColor: '#1f7a4c',
      trimColor: '#f2c12e',
    },
  },
  outfit_world_africa_women_ankara: {
    id: 'outfit_world_africa_women_ankara',
    icon: '🌺',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'africa',
    outfitGender: 'women',
    name: { 'zh-TW': '非洲安卡拉豔彩長裙', en: 'Vibrant Ankara Gown' },
    description: {
      'zh-TW': '非洲女裝民族長裙！寶藍金橙安卡拉圖騰裙配三層彩珠頸環。',
      en: 'Women’s radiant royal-blue & gold Ankara dress paired with a triple-strand beaded collar.',
    },
    outfitSpec: {
      outfitStyle: 'africanWomen',
      shirtColor: '#1e4fa3',
      shirtAccentColor: '#f2b729',
      shirtPattern: 'kente',
      bowColor: '#d93829',
      shortsColor: '#1e4fa3',
      skirtColor: '#1e4fa3',
      skirtPattern: 'kente',
      sashColor: '#d93829',
      trimColor: '#f5c73d',
    },
  },
  outfit_world_africa_women_kente: {
    id: 'outfit_world_africa_women_kente',
    icon: '☀️',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'africa',
    outfitGender: 'women',
    name: { 'zh-TW': '非洲太陽肯特慶典裙', en: 'Sunburst Kente Dress' },
    description: {
      'zh-TW': '非洲女裝慶典盛裝！耀眼艷紅明黃肯特格紋裙配民族彩珠頸飾。',
      en: 'Women’s festive crimson-and-sunburst Kente celebration gown with beaded collar.',
    },
    outfitSpec: {
      outfitStyle: 'africanWomen',
      shirtColor: '#c92e2e',
      shirtAccentColor: '#f5c73d',
      shirtPattern: 'kente',
      bowColor: '#1f7a4c',
      shortsColor: '#c92e2e',
      skirtColor: '#c92e2e',
      skirtPattern: 'kente',
      sashColor: '#1f7a4c',
      trimColor: '#f5c73d',
    },
  },

  // --- 歐洲宮廷 EUROPEAN ROYAL COURT ---
  outfit_world_europe_men_prince: {
    id: 'outfit_world_europe_men_prince',
    icon: '👑',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'europe',
    outfitGender: 'men',
    name: { 'zh-TW': '歐洲宮廷藍金王子禮服', en: 'Royal Prince Court Uniform' },
    description: {
      'zh-TW': '歐洲宮廷男裝！皇家深藍雙排金鈕禮服配金色肩章、白蕾絲領結同紅絲絨披風！',
      en: 'Men’s European royal prince uniform with golden epaulettes, lace jabot & crimson velvet cape.',
    },
    outfitSpec: {
      outfitStyle: 'royalMen',
      shirtColor: '#1b3161',
      shirtAccentColor: '#e8c45a',
      shirtPattern: 'damask',
      bowColor: '#c92a3c',
      shortsColor: '#f5f2ea',
      sashColor: '#c92a3c',
      trimColor: '#f0cb60',
      capeColor: '#8f1d2c',
    },
  },
  outfit_world_europe_men_duke: {
    id: 'outfit_world_europe_men_duke',
    icon: '⚜️',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'europe',
    outfitGender: 'men',
    name: { 'zh-TW': '歐洲宮廷酒紅公爵禮服', en: 'Burgundy Duke Court Coat' },
    description: {
      'zh-TW': '歐洲宮廷男裝！貴氣酒紅暗花絲絨禮服配金勳帶同墨黑貴族披風。',
      en: 'Men’s aristocratic burgundy damask court coat with gold sash & midnight velvet cape.',
    },
    outfitSpec: {
      outfitStyle: 'royalMen',
      shirtColor: '#6b1829',
      shirtAccentColor: '#e6c05c',
      shirtPattern: 'damask',
      bowColor: '#e6c05c',
      shortsColor: '#1e1d24',
      sashColor: '#e6c05c',
      trimColor: '#f0cb60',
      capeColor: '#1f1e26',
    },
  },
  outfit_world_europe_women_princess: {
    id: 'outfit_world_europe_women_princess',
    icon: '👸',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'europe',
    outfitGender: 'women',
    name: { 'zh-TW': '歐洲宮廷香檳金公主裙', en: 'Champagne Rococo Ballgown' },
    description: {
      'zh-TW': '歐洲宮廷女裝！洛可可香檳金暗花大澎裙配泡泡袖、蕾絲馬甲同蝴蝶結。',
      en: 'Women’s Rococo champagne-gold court ballgown with puff sleeves, lace corset & satin bow.',
    },
    outfitSpec: {
      outfitStyle: 'royalWomen',
      shirtColor: '#f5e2b8',
      shirtAccentColor: '#d9a845',
      shirtPattern: 'damask',
      bowColor: '#d98ca3',
      shortsColor: '#f5e2b8',
      skirtColor: '#f5e2b8',
      skirtPattern: 'damask',
      sashColor: '#e08ca6',
      trimColor: '#fff9ed',
    },
  },
  outfit_world_europe_women_queen: {
    id: 'outfit_world_europe_women_queen',
    icon: '🌹',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'europe',
    outfitGender: 'women',
    name: { 'zh-TW': '歐洲宮廷玫瑰絲絨王后裙', en: 'Crimson Velvet Court Gown' },
    description: {
      'zh-TW': '歐洲宮廷女裝！華貴深玫瑰紅鎏金大禮裙配象牙蕾絲層疊裙襬。',
      en: 'Women’s majestic crimson-velvet palace gown with ivory lace tiers and gold bodice trim.',
    },
    outfitSpec: {
      outfitStyle: 'royalWomen',
      shirtColor: '#911b36',
      shirtAccentColor: '#ebd07f',
      shirtPattern: 'damask',
      bowColor: '#ebd07f',
      shortsColor: '#911b36',
      skirtColor: '#911b36',
      skirtPattern: 'damask',
      sashColor: '#e6c05c',
      trimColor: '#faf3e3',
    },
  },

  // --- 西部牛仔 WESTERN COWBOY / COWGIRL ---
  outfit_world_western_men_cowboy: {
    id: 'outfit_world_western_men_cowboy',
    icon: '🤠',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'western',
    outfitGender: 'men',
    name: { 'zh-TW': '西部牛仔警長皮背心裝', en: 'Frontier Sheriff Cowboy' },
    description: {
      'zh-TW': '西部男裝牛仔！紅格仔恤衫配焦糖皮背心、金星警長徽章、紅領巾同牛仔褲！',
      en: 'Men’s Wild West cowboy outfit with red plaid shirt, leather vest, sheriff star & denim jeans.',
    },
    outfitSpec: {
      outfitStyle: 'cowboyMen',
      shirtColor: '#f5efe6',
      shirtAccentColor: '#b8322c',
      shirtPattern: 'plaid',
      bowColor: '#c92a2a',
      shortsColor: '#2e4c73',
      vestColor: '#7a4a2a',
      sashColor: '#c92a2a',
      trimColor: '#e8b948',
    },
  },
  outfit_world_western_women_cowgirl: {
    id: 'outfit_world_western_women_cowgirl',
    icon: '🐎',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'western',
    outfitGender: 'women',
    name: { 'zh-TW': '西部女牛仔丹寧裙裝', en: 'Wild West Cowgirl Dress' },
    description: {
      'zh-TW': '西部女裝牛仔！格紋襯衫配麂皮背心、天藍三角領巾、大銅扣皮帶同丹寧裙！',
      en: 'Women’s frontier cowgirl set with plaid blouse, suede vest, sky-blue bandana & denim skirt.',
    },
    outfitSpec: {
      outfitStyle: 'cowboyWomen',
      shirtColor: '#fff7ee',
      shirtAccentColor: '#3a7ca5',
      shirtPattern: 'gingham',
      bowColor: '#3a86c9',
      shortsColor: '#2f527a',
      skirtColor: '#2f527a',
      skirtPattern: 'denim',
      vestColor: '#9c6239',
      sashColor: '#3a86c9',
      trimColor: '#e8b948',
    },
  },

  // --- 中東 MIDDLE EASTERN ---
  outfit_world_mideast_men_thobe: {
    id: 'outfit_world_mideast_men_thobe',
    icon: '🕌',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'middleEast',
    outfitGender: 'men',
    name: { 'zh-TW': '中東純白金邊長袍', en: 'White Thobe & Gold Bisht' },
    description: {
      'zh-TW': '中東男裝傳統盛裝！純白長袍配黑金邊 Bisht 外袍同紅白格頭巾頭箍！',
      en: 'Men’s Middle Eastern white Thobe layered with a gold-trimmed black Bisht & red-check Keffiyeh.',
    },
    outfitSpec: {
      outfitStyle: 'middleEastMen',
      shirtColor: '#faf8f2',
      shirtAccentColor: '#e8e2d5',
      shirtPattern: 'wool',
      bowColor: '#e3b84f',
      shortsColor: '#faf8f2',
      skirtColor: '#faf8f2',
      capeColor: '#1d1b22',
      sashColor: '#b8242e',
      trimColor: '#e8c45a',
      headWrapColor: '#ffffff',
      headWrapPattern: 'gingham',
    },
  },
  outfit_world_mideast_men_prince: {
    id: 'outfit_world_mideast_men_prince',
    icon: '🌙',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'middleEast',
    outfitGender: 'men',
    name: { 'zh-TW': '中東沙漠寶藍王子袍', en: 'Desert Sapphire Prince Robe' },
    description: {
      'zh-TW': '中東男裝皇室長袍！寶藍織金長袍配象牙金邊外袍同純白頭巾金箍。',
      en: 'Men’s sapphire-gold embroidered Arabian prince robe with ivory Bisht & white Keffiyeh.',
    },
    outfitSpec: {
      outfitStyle: 'middleEastMen',
      shirtColor: '#1c4278',
      shirtAccentColor: '#e8c45a',
      shirtPattern: 'brocade',
      bowColor: '#e8c45a',
      shortsColor: '#1c4278',
      skirtColor: '#1c4278',
      skirtPattern: 'brocade',
      capeColor: '#f2ead8',
      sashColor: '#e8c45a',
      trimColor: '#e8c45a',
      headWrapColor: '#fbfaf5',
      headWrapPattern: 'wool',
    },
  },
  outfit_world_mideast_women_princess: {
    id: 'outfit_world_mideast_women_princess',
    icon: '✨',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'middleEast',
    outfitGender: 'women',
    name: { 'zh-TW': '中東翡翠金幣公主裙', en: 'Emerald Arabian Princess Gown' },
    description: {
      'zh-TW': '中東女裝異域長裙！翡翠碧綠織金絲綢長裙配叮噹金幣腰鏈同輕盈薄紗披肩。',
      en: 'Women’s emerald-silk Arabian gown accented with a gold coin belt & sheer golden veil.',
    },
    outfitSpec: {
      outfitStyle: 'middleEastWomen',
      shirtColor: '#117a65',
      shirtAccentColor: '#f2c95c',
      shirtPattern: 'brocade',
      bowColor: '#f2c95c',
      shortsColor: '#117a65',
      skirtColor: '#117a65',
      skirtPattern: 'brocade',
      sashColor: '#f2c95c',
      trimColor: '#f2c95c',
      capeColor: '#f7df94',
    },
  },
  outfit_world_mideast_women_desert: {
    id: 'outfit_world_mideast_women_desert',
    icon: '🏜️',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'middleEast',
    outfitGender: 'women',
    name: { 'zh-TW': '中東夕陽紫金絲綢裙', en: 'Sunset Amethyst Caftan' },
    description: {
      'zh-TW': '中東女裝華貴長袍！夕陽紫紅金繡絲綢長裙配薄霧粉金絲紗披肩。',
      en: 'Women’s sunset-amethyst brocade Caftan draped with a shimmering rose-gold veil.',
    },
    outfitSpec: {
      outfitStyle: 'middleEastWomen',
      shirtColor: '#6d256e',
      shirtAccentColor: '#f2c14e',
      shirtPattern: 'brocade',
      bowColor: '#f2c14e',
      shortsColor: '#6d256e',
      skirtColor: '#6d256e',
      skirtPattern: 'brocade',
      sashColor: '#f2c14e',
      trimColor: '#f2c14e',
      capeColor: '#f5b8c8',
    },
  },

  // --- 更多各國民族服 MORE WORLD CULTURES (韓國 / 蘇格蘭 / 西班牙) ---
  outfit_world_korea_men_hanbok: {
    id: 'outfit_world_korea_men_hanbok',
    icon: '🇰🇷',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'otherWorld',
    outfitGender: 'men',
    name: { 'zh-TW': '韓國天青儒雅韓服', en: 'Sky-Blue Korean Hanbok' },
    description: {
      'zh-TW': '韓國男裝傳統韓服！清新天青交領上衣配象牙白長袍同海軍藍絲帶結。',
      en: 'Men’s traditional Korean Hanbok pairing a sky-blue jacket with an ivory robe & ribbon tie.',
    },
    outfitSpec: {
      outfitStyle: 'hanbokMen',
      shirtColor: '#76a8cc',
      shirtAccentColor: '#cde2f2',
      shirtPattern: 'brocade',
      bowColor: '#2d4b73',
      shortsColor: '#f4f1e8',
      skirtColor: '#f4f1e8',
      sashColor: '#2d4b73',
      trimColor: '#ffffff',
    },
  },
  outfit_world_korea_women_hanbok: {
    id: 'outfit_world_korea_women_hanbok',
    icon: '🇰🇷',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'otherWorld',
    outfitGender: 'women',
    name: { 'zh-TW': '韓國粉桃宮廷韓服', en: 'Peach Blossom Hanbok' },
    description: {
      'zh-TW': '韓國女裝經典韓服！象牙白短赤古里上衣配超蓬鬆粉桃紅鐘形大裙！',
      en: 'Women’s Korean Hanbok with a crisp ivory Jeogori top, ribbon tie & voluminous peach-pink Chima.',
    },
    outfitSpec: {
      outfitStyle: 'hanbokWomen',
      shirtColor: '#fcf8f2',
      shirtAccentColor: '#f2b8c6',
      shirtPattern: 'wool',
      bowColor: '#d9486b',
      shortsColor: '#f28ca6',
      skirtColor: '#f28ca6',
      skirtPattern: 'brocade',
      sashColor: '#d9486b',
      trimColor: '#f7d87c',
    },
  },
  outfit_world_scotland_men_kilt: {
    id: 'outfit_world_scotland_men_kilt',
    icon: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'otherWorld',
    outfitGender: 'men',
    name: { 'zh-TW': '蘇格蘭高地格紋短裙裝', en: 'Highland Tartan Kilt' },
    description: {
      'zh-TW': '蘇格蘭男裝民族服！墨綠禮服外套配經典紅綠格紋短裙 Kilt、斜披肩同毛皮囊袋！',
      en: 'Men’s Scottish Highland outfit with forest-green jacket, red tartan Kilt, shoulder plaid & sporran.',
    },
    outfitSpec: {
      outfitStyle: 'kiltMen',
      shirtColor: '#1f4232',
      shirtAccentColor: '#2e5e48',
      shirtPattern: 'wool',
      bowColor: '#a8222a',
      shortsColor: '#a8222a',
      skirtColor: '#a8222a',
      skirtPattern: 'tartan',
      sashColor: '#a8222a',
      trimColor: '#1b5e3c',
    },
  },
  outfit_world_spain_women_flamenco: {
    id: 'outfit_world_spain_women_flamenco',
    icon: '💃',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'otherWorld',
    outfitGender: 'women',
    name: { 'zh-TW': '西班牙烈焰佛朗明哥裙', en: 'Spanish Flamenco Dress' },
    description: {
      'zh-TW': '西班牙女裝舞裙！烈焰紅黑波點雙層荷葉大裙襬配胸前紅玫瑰花飾！',
      en: 'Women’s passionate red-and-black polka-dot Flamenco dance dress with ruffled tiers & rose.',
    },
    outfitSpec: {
      outfitStyle: 'flamencoWomen',
      shirtColor: '#c9182b',
      shirtAccentColor: '#1c181a',
      shirtPattern: 'polka',
      bowColor: '#1c181a',
      shortsColor: '#c9182b',
      skirtColor: '#c9182b',
      skirtPattern: 'polka',
      sashColor: '#1c181a',
      trimColor: '#1c181a',
    },
  },

  // --- 街頭 / 運動 STREETWEAR & SPORTS (黑人 Hip Hop / 瑜珈衫褲 / 籃球球衣) ---
  outfit_sport_hiphop_men_gold: {
    id: 'outfit_sport_hiphop_men_gold',
    icon: '🎤',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'streetSport',
    outfitGender: 'men',
    name: { 'zh-TW': '黑金 Hip-Hop 街頭饒舌裝', en: 'Gold Chain Hip-Hop Fit' },
    description: {
      'zh-TW': '型爆黑人 Hip-Hop 街頭風！寬鬆黑金衛衣配超粗閃亮金鏈大吊墜、闊腳褲同反戴鴨舌帽！',
      en: 'Oversized black-and-gold Hip-Hop hoodie, chunky gold chain medallion, baggy pants & backward snapback!',
    },
    outfitSpec: {
      outfitStyle: 'hiphop',
      shirtColor: '#1b1b22',
      shirtAccentColor: '#ffd24c',
      shirtPattern: 'wool',
      bowColor: '#ffd24c',
      shortsColor: '#2c303a',
      sashColor: '#1b1b22',
      trimColor: '#ffd24c',
      headWrapColor: '#1b1b22',
    },
  },
  outfit_sport_hiphop_men_crimson: {
    id: 'outfit_sport_hiphop_men_crimson',
    icon: '🎧',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'streetSport',
    outfitGender: 'men',
    name: { 'zh-TW': '紐約紅黑 Hip-Hop 潮牌裝', en: 'NYC Red Hip-Hop Set' },
    description: {
      'zh-TW': '東岸街頭 Hip-Hop 男裝！鮮紅寬鬆衛衣配粗金鏈、鬆身牛仔褲同紅黑反戴帽。',
      en: 'East-coast street Hip-Hop set with crimson oversized hoodie, gold chain, baggy denim & cap.',
    },
    outfitSpec: {
      outfitStyle: 'hiphop',
      shirtColor: '#c4232d',
      shirtAccentColor: '#ffffff',
      shirtPattern: 'stripes',
      bowColor: '#ffd24c',
      shortsColor: '#283d5c',
      sashColor: '#c4232d',
      trimColor: '#ffd24c',
      headWrapColor: '#1c1b20',
    },
  },
  outfit_sport_hiphop_women_street: {
    id: 'outfit_sport_hiphop_women_street',
    icon: '💿',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'streetSport',
    outfitGender: 'women',
    name: { 'zh-TW': '酷炫紫金 Hip-Hop 女團裝', en: 'Street Diva Hip-Hop Set' },
    description: {
      'zh-TW': '超型 Hip-Hop 女裝潮服！街頭紫黑寬鬆衛衣配閃亮金鏈大吊墜、闊腳工裝褲同反戴帽。',
      en: 'Bold women’s purple-and-gold Hip-Hop streetwear with gold medallion chain, baggy pants & snapback.',
    },
    outfitSpec: {
      outfitStyle: 'hiphop',
      shirtColor: '#562b7c',
      shirtAccentColor: '#f5cb5c',
      shirtPattern: 'wool',
      bowColor: '#f5cb5c',
      shortsColor: '#1e1d24',
      sashColor: '#562b7c',
      trimColor: '#f5cb5c',
      headWrapColor: '#562b7c',
    },
  },
  outfit_sport_yoga_women_lavender: {
    id: 'outfit_sport_yoga_women_lavender',
    icon: '🧘‍♀️',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'streetSport',
    outfitGender: 'women',
    name: { 'zh-TW': '薰衣草修身瑜珈衫褲', en: 'Lavender Yoga Set' },
    description: {
      'zh-TW': '柔霧薰衣草紫女裝瑜珈衫褲！貼身彈性運動背心配高腰修身瑜珈長褲，拉筋超舒服！',
      en: 'Women’s soft lavender athletic yoga tank paired with sleek high-waisted yoga leggings.',
    },
    outfitSpec: {
      outfitStyle: 'yoga',
      shirtColor: '#b79fd6',
      shirtAccentColor: '#d9ccf0',
      shirtPattern: 'wool',
      bowColor: '#ffffff',
      shortsColor: '#7a6399',
      sashColor: '#7a6399',
      trimColor: '#f7f4fc',
    },
  },
  outfit_sport_yoga_women_sage: {
    id: 'outfit_sport_yoga_women_sage',
    icon: '🌿',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'streetSport',
    outfitGender: 'women',
    name: { 'zh-TW': '鼠尾草綠瑜珈衫褲', en: 'Sage Green Yoga Wear' },
    description: {
      'zh-TW': '清新治癒鼠尾草綠女裝瑜珈套裝！修身運動上衣配貼身瑜珈褲，草地做瑜珈一流！',
      en: 'Women’s fresh sage-green yoga top and matching fitted stretch leggings for meadow workouts.',
    },
    outfitSpec: {
      outfitStyle: 'yoga',
      shirtColor: '#7ea892',
      shirtAccentColor: '#a8ccb9',
      shirtPattern: 'wool',
      bowColor: '#f2f7f4',
      shortsColor: '#4c705e',
      sashColor: '#4c705e',
      trimColor: '#f2f7f4',
    },
  },
  outfit_sport_yoga_men_charcoal: {
    id: 'outfit_sport_yoga_men_charcoal',
    icon: '🧘‍♂️',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'streetSport',
    outfitGender: 'men',
    name: { 'zh-TW': '炭灰男裝瑜珈運動套裝', en: 'Charcoal Men’s Yoga Set' },
    description: {
      'zh-TW': '簡約透氣男裝瑜珈衫褲！淺灰修身運動背心配深炭灰彈性運動長褲。',
      en: 'Men’s minimalist athletic yoga tank with sleek charcoal-grey fitted stretch leggings.',
    },
    outfitSpec: {
      outfitStyle: 'yoga',
      shirtColor: '#8d969e',
      shirtAccentColor: '#b5bdc4',
      shirtPattern: 'wool',
      bowColor: '#ffffff',
      shortsColor: '#2d3238',
      sashColor: '#2d3238',
      trimColor: '#dce3e8',
    },
  },
  outfit_sport_basketball_men_gold: {
    id: 'outfit_sport_basketball_men_gold',
    icon: '🏀',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'streetSport',
    outfitGender: 'men',
    name: { 'zh-TW': '紫金 24 號籃球球衣', en: 'Purple & Gold #24 Jersey' },
    description: {
      'zh-TW': '經典紫金傳奇男裝籃球球衣！無袖 24 號球衣配撞色籃球短褲，全場焦點！',
      en: 'Men’s iconic gold-and-purple #24 sleeveless basketball jersey with matching hoop shorts.',
    },
    outfitSpec: {
      outfitStyle: 'basketball',
      shirtColor: '#f5bc2c',
      shirtAccentColor: '#5c2d8a',
      shirtPattern: 'wool',
      bowColor: '#5c2d8a',
      shortsColor: '#f5bc2c',
      sashColor: '#5c2d8a',
      trimColor: '#5c2d8a',
      buttonColor: '24',
    },
  },
  outfit_sport_basketball_men_bulls: {
    id: 'outfit_sport_basketball_men_bulls',
    icon: '🏀',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'rare',
    cultureRegion: 'streetSport',
    outfitGender: 'men',
    name: { 'zh-TW': '烈焰紅黑 23 號籃球球衣', en: 'Crimson #23 Hoops Jersey' },
    description: {
      'zh-TW': '熱血紅黑傳奇男裝籃球球衣！23 號無袖球衣配黑白滾邊籃球褲，入樽必備！',
      en: 'Men’s classic crimson-and-black #23 basketball jersey with white trim & athletic shorts.',
    },
    outfitSpec: {
      outfitStyle: 'basketball',
      shirtColor: '#cc1d2a',
      shirtAccentColor: '#1a1a1f',
      shirtPattern: 'wool',
      bowColor: '#1a1a1f',
      shortsColor: '#cc1d2a',
      sashColor: '#1a1a1f',
      trimColor: '#ffffff',
      buttonColor: '23',
    },
  },
  outfit_sport_basketball_women_sky: {
    id: 'outfit_sport_basketball_women_sky',
    icon: '🏀',
    category: 'equipment',
    slot: 'outfit',
    rarity: 'special',
    cultureRegion: 'streetSport',
    outfitGender: 'women',
    name: { 'zh-TW': '晴空白藍 7 號女子籃球球衣', en: 'Sky-Blue #7 Hoops Jersey' },
    description: {
      'zh-TW': '清爽活力女裝籃球球衣！晴空藍白 7 號無袖球衣配撞色籃球短褲。',
      en: 'Women’s fresh sky-blue & white #7 sleeveless basketball jersey with matching hoop shorts.',
    },
    outfitSpec: {
      outfitStyle: 'basketball',
      shirtColor: '#3a9ad9',
      shirtAccentColor: '#ffffff',
      shirtPattern: 'wool',
      bowColor: '#1e4b7a',
      shortsColor: '#3a9ad9',
      sashColor: '#1e4b7a',
      trimColor: '#ffffff',
      buttonColor: '7',
    },
  },
};

/** Boutique-exclusive outfits sold at the village clothing stall. */
export const BOUTIQUE_OUTFIT_IDS: string[] = [
  'outfit_boutique_rose_coat',
  'outfit_boutique_sakura',
  'outfit_boutique_midnight',
  'outfit_world_india_men_sherwani',
  'outfit_world_india_men_kurta',
  'outfit_world_india_women_sari',
  'outfit_world_india_women_lehenga',
  'outfit_world_china_men_hanfu',
  'outfit_world_china_men_feiyu',
  'outfit_world_china_women_hanfu',
  'outfit_world_china_women_ming',
  'outfit_world_japan_men_hakama',
  'outfit_world_japan_men_yukata',
  'outfit_world_japan_women_furisode',
  'outfit_world_japan_women_yukata',
  'outfit_world_africa_men_kente',
  'outfit_world_africa_men_dashiki',
  'outfit_world_africa_women_ankara',
  'outfit_world_africa_women_kente',
  'outfit_world_europe_men_prince',
  'outfit_world_europe_men_duke',
  'outfit_world_europe_women_princess',
  'outfit_world_europe_women_queen',
  'outfit_world_western_men_cowboy',
  'outfit_world_western_women_cowgirl',
  'outfit_world_mideast_men_thobe',
  'outfit_world_mideast_men_prince',
  'outfit_world_mideast_women_princess',
  'outfit_world_mideast_women_desert',
  'outfit_world_korea_men_hanbok',
  'outfit_world_korea_women_hanbok',
  'outfit_world_scotland_men_kilt',
  'outfit_world_spain_women_flamenco',
  'outfit_sport_hiphop_men_gold',
  'outfit_sport_hiphop_men_crimson',
  'outfit_sport_hiphop_women_street',
  'outfit_sport_yoga_women_lavender',
  'outfit_sport_yoga_women_sage',
  'outfit_sport_yoga_men_charcoal',
  'outfit_sport_basketball_men_gold',
  'outfit_sport_basketball_men_bulls',
  'outfit_sport_basketball_women_sky',
];

/** Featured outfit picks highlighted by each rotating clothing stall shopkeeper. */
export const SHOPKEEPER_FEATURED_OUTFITS: Record<string, string[]> = {
  chloe: [
    'outfit_boutique_rose_coat',
    'outfit_world_europe_women_princess',
    'outfit_world_china_women_hanfu',
    'outfit_world_japan_women_furisode',
    'outfit_chloe',
  ],
  maple: [
    'outfit_boutique_sakura',
    'outfit_world_india_women_sari',
    'outfit_world_china_men_hanfu',
    'outfit_world_japan_men_hakama',
    'outfit_maple',
  ],
  velvet: [
    'outfit_boutique_midnight',
    'outfit_world_china_men_feiyu',
    'outfit_world_europe_men_prince',
    'outfit_world_mideast_men_thobe',
    'outfit_velvet',
  ],
};

export const BBQ_FOOD_TO_ITEM_ID: Record<BbqFoodId, string> = {
  marshmallow: 'food_bbq_marshmallow',
  sausage: 'food_bbq_sausage',
  corn: 'food_bbq_corn',
  carrot: 'food_bbq_carrot',
  sweetPotato: 'food_bbq_sweetPotato',
  fish: 'food_bbq_fish',
};

/** Starter items placed in every rabbit's backpack by default. */
export const STARTER_BACKPACK_ITEMS: string[] = [
  'head_sunglasses',
  'head_ribbon_bow',
  'head_beret',
  'bag_mini_backpack',
];

/** Rare unlockable items that can be discovered via fishing, stall, or chatting. */
export const RARE_UNLOCK_ITEM_IDS: string[] = [
  'head_crown',
  'head_duck_hat',
  'hand_carrot_wand',
];

export function getItemDef(itemId: string): ItemDefinition | undefined {
  return ITEMS[itemId];
}

export function getItemName(itemId: string, locale: Locale): string {
  return ITEMS[itemId]?.name[locale] ?? itemId;
}

export function getItemDescription(itemId: string, locale: Locale): string {
  return ITEMS[itemId]?.description[locale] ?? '';
}
