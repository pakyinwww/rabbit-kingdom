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
  | 'ribbon';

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
};

/** Boutique-exclusive outfits sold at the village clothing stall. */
export const BOUTIQUE_OUTFIT_IDS: string[] = [
  'outfit_boutique_rose_coat',
  'outfit_boutique_sakura',
  'outfit_boutique_midnight',
];

/** Featured outfit picks highlighted by each rotating clothing stall shopkeeper. */
export const SHOPKEEPER_FEATURED_OUTFITS: Record<string, string[]> = {
  chloe: ['outfit_boutique_rose_coat', 'outfit_chloe'],
  maple: ['outfit_boutique_sakura', 'outfit_maple'],
  velvet: ['outfit_boutique_midnight', 'outfit_velvet'],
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
