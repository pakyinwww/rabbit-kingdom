import type { Locale } from './translations';

export type SeatedSpotKind =
  | 'plazaBench'
  | 'bbq'
  | 'swing'
  | 'seesaw'
  | 'spinner'
  | 'ferris'
  | 'hotAirBalloon'
  | 'hotAirBalloonDocked'
  | 'hotAirBalloonNight'
  | 'bus'
  | 'cottageSofa'
  | 'cottageDining'
  | 'lobbySofa'
  | 'res256Japandi'
  | 'res256Nordic'
  | 'picnic';

/**
 * Each exchange is a 2- to 4-turn back-and-forth conversation between seated bunnies:
 * - Turn 0: Bunny A starts (with `{other}` = Bunny B's name)
 * - Turn 1: Bunny B replies (with `{other}` = Bunny A's name)
 * - Turn 2 (optional): Bunny C chimes in (if 3+ bunnies sit together) or Bunny A replies!
 * - Turn 3 (optional): Bunny B (or A) wraps up!
 */
export type SeatedChatExchange = readonly string[];

export interface CharacterScopedExchange {
  /** Required rabbit IDs that must be present in the group (1 ID = solo lead + any companion, 2 IDs = specific pair). */
  readonly requiredIds: readonly [string] | readonly [string, string];
  /** Turns where index 0 is spoken by requiredIds[0], index 1 by requiredIds[1] (or companion), etc. */
  readonly lines: SeatedChatExchange;
}

export interface SeatedChatPack {
  spots: Record<SeatedSpotKind, readonly SeatedChatExchange[]>;
  /** Cozy general village chatter mixed into any sitting spot to keep chats fresh. */
  shared: readonly SeatedChatExchange[];
  /** Optional character/pair-specific exchanges for hot air balloon flights. */
  balloonSpecials?: readonly CharacterScopedExchange[];
}

export const SEATED_CHAT_DIALOGUES: Record<Locale, SeatedChatPack> = {
  'zh-TW': {
    spots: {
      plazaBench: [
        [
          '{other}，今日廣場陣風好涼爽呀～ 🌤️',
          '係呀！坐喺木凳曬太陽最寫意～ ☀️',
          '我哋坐多陣先至行啦！ 🪑💛',
        ],
        [
          '好彩訓覺兔而家冇霸住成張木凳 😂',
          '哈哈，佢一瞓低我哋就冇位坐㗎啦！ 💤',
        ],
        [
          '{other}，你睇廣場啲兔仔行嚟行去幾開心！ 🐰',
          '喺度望住全村風景真係好治癒呀～ ✨',
          '仲可以順便偷聽下大家講咩八卦！ 👀',
        ],
        [
          '坐低唞下隻腳即刻鬆晒～ 🪑',
          '{other}你頭先行咗好多路呀？ 🌿',
          '係呀，兜咗個大圈終於可以坐低！ 💨',
        ],
        [
          '{other}，一陣我哋去唔去池塘睇鴨仔呀？ 🦆',
          '好呀！坐多兩分鐘一齊行過去～ 💛',
        ],
        [
          '呢張木凳嘅陽光角度啱啱好～ ☀️',
          '同{other}坐埋一齊吹水特別開心！ 🌸',
        ],
      ],
      bbq: [
        [
          '{other}，你串棉花糖好似就嚟燶啦！ 🔥',
          '哎呀！快啲轉一轉先，多謝提水！ 🍡',
          '微焦脆卜卜先至最好食㗎～ 😋',
        ],
        [
          '嘩～營火啲香味飄晒過嚟啦！ 🌽',
          '{other}你燒緊咩呀？分我一啖得唔得？ 🤤',
          '梗係得啦，一齊圍爐食最開心！ 🔥💛',
        ],
        [
          '啲煙係咪成日吹埋我呢邊㗎… 💨',
          '哈哈，{other}你坐過嚟少少避下煙啦！ 😂',
        ],
        [
          '冬天坐喺營火隔離真係暖笠笠～ ✨',
          '係呀！一邊燒嘢食一邊同{other}傾偈最正！ 🍠',
          '食完呢串再燒條腸仔先！ 🌭',
        ],
        [
          '{other}，你覺得牛油粟米定番薯好食啲？ 🌽',
          '小朋友先做選擇，我兩樣都要燒！ 😆',
        ],
        [
          '燒得咁香，小心引晒全村兔仔過嚟搶食～ 🐰',
          '越多人坐埋一齊燒先越熱鬧呀！ 🔥✨',
        ],
      ],
      swing: [
        [
          '{other}！鬥高呀，睇下邊個盪得高啲！ 🌤️',
          '嚟呀！我唔會輸畀你㗎～ 💨',
          '一、二、三——一齊發力呀！ 🚀',
        ],
        [
          '盪千秋陣風吹到我兩隻耳仔飛起晒！ 🐰',
          '哈哈，{other}你隻耳仔飄得好得意呀！ 😂',
        ],
        [
          '{other}，你敢唔敢盪到轉個 360 度大圈？ 🌀',
          '唔好啦我會頭暈呀！！定係試下先？ 😆',
          '坐穩呀，一齊飛上雲層啦！ ☁️✨',
        ],
        [
          '隔離有人一齊盪千秋零舍好玩～ 💛',
          '係呀！跟住{other}個節奏一齊搖好舒服～ 🌿',
        ],
        [
          '嘩！盪到最高點見到成條村呀！ 🏡',
          '係咪好靚呢？再盪高少少睇遠啲！ ✨',
        ],
      ],
      seesaw: [
        [
          '{other}，準備好未？我落去你就要飛起啦！ ⚖️',
          '嚟啦嚟啦！唔好突然彈我太高呀～ 😆',
          '嘻嘻，高高低低超好玩呀！ ✨',
        ],
        [
          '喂{other}！不如我哋試下平衡停喺半空？ ⚖️',
          '好呀，唔好郁住…就快平啦！ 🐰',
          '哎呀歪咗少少，再嚟過！ 😂',
        ],
        [
          '好彩對面係{other}，唔係大B壓落嚟 😂',
          '哈哈，大B一坐落嚟我哋實飛上太空！ 🚀',
        ],
        [
          '一上一下陣風好爽呀～ 🌤️',
          '同{other}玩搖搖板幾耐都唔會悶！ 💛',
        ],
        [
          '高過頭啦！我喺上面睇到你個頭頂呀！ 👀',
          '等陣輪到我升上去望返{other}啦！ 💨',
        ],
      ],
      spinner: [
        [
          '{other}坐實呀！個氹氹轉越轉越快啦！ 🎠',
          '嘩——成個公園喺度轉緊呀！！ 🌀',
          '抓緊扶手唔好飛咗出去呀！ 😆',
        ],
        [
          '一齊坐氹氹轉好似旋轉木馬咁浪漫～ ✨',
          '如果唔轉到頭暈就更浪漫啦{other} 😂',
        ],
        [
          '{other}！你睇唔睇到邊邊係北面呀？ 😵‍💫',
          '睇唔清啦，全部小屋都變晒彩虹啦！ 🌈',
        ],
        [
          '慢慢轉吹下風其實好寫意喎～ 🌤️',
          '係呀！同{other}一齊轉圈圈特別開心～ 💛',
          '千祈唔好叫人幫我哋加速住呀！ 😂',
        ],
        [
          '喂{other}，你隻耳仔被離心力吹歪咗啦！ 🐰',
          '你都係呀哈哈，兩隻兔都變風車啦！ 💨',
        ],
      ],
      ferris: [
        [
          '嘩{other}！上到咁高望落去全村好似積木呀！ 🎡',
          '你睇下面架鮮藍車細到好似玩具車咁！ 🚗✨',
          '呢個車廂風景真係無敵呀～ 💛',
        ],
        [
          '坐摩天輪最頂嗰陣係咪特別靜呢？ ☁️',
          '係呀，同{other}喺半空吹風好浪漫～ 💕',
        ],
        [
          '{other}你畏唔畏高㗎？唔好望下面呀 😂',
          '有{other}坐喺隔離陪住我一啲都唔驚！ 🐰✨',
        ],
        [
          '喺呢度一眼望晒池塘、廣場同五間小屋呀！ 🏡',
          '連鴨仔游水都隱約見到添！ 🦆',
          '一陣落返地面我哋再慢慢逛下啦～ 🌸',
        ],
        [
          '聽講大B曾經喺最高點向蠢蠢求婚喎！ 💍',
          '哈哈，結果落返地面蠢蠢竟然唔記得咗！ 😂',
        ],
        [
          '車廂搖下搖下好舒服呀～ 🎡',
          '真係想同{other}再多轉多一個圈！ ✨',
        ],
      ],
      hotAirBalloonDocked: [
        [
          '{other}快啲企穩呀！個大氣球準備點火升空啦！ 🎈🔥',
          '好期待呀！喺個藤籃入面望上去，個七彩氣球大到好誇張！ 🌈',
          '我企呢個角落位視野最正，一陣一齊睇全村風景！ 👀✨',
        ],
        [
          '嘩{other}，呢個藤籃原來咁寬敞，企幾隻兔仔都唔會迫喎！ 🐰🎈',
          '係呀，仲好穩陣！唔知一陣會飛得高唔高過摩天輪呢？ 🎡',
          '肯定高過啦！準備好就隨時起飛囉～ 🚀💛',
        ],
        [
          '{other}你坐過熱氣球未呀？我心口卜卜跳好興奮呀！ 💓🎈',
          '唔使緊張呀，等陣慢慢升上天吹住微風就會超舒服！ 🌬️✨',
          '有{other}同大家一齊坐，緊張都變晒開心啦～ 🐰💛',
        ],
        [
          '頭先爬入個藤籃差啲勾到隻長耳仔 😂🎈',
          '哈哈{other}你跳入嚟嗰下仲轉咗個圈添，超搞笑！ 😆',
          '坐穩啦坐穩啦，一陣點火就會「呼」一聲升起！ 🔥✨',
        ],
        [
          '{other}，你估我哋一陣飛過廣場，下面啲兔仔會唔會抬頭望我哋？ 👀',
          '一定會呀！到時我哋喺上面大力向佢哋揮手打招呼～ 👋🎈',
          '仲可以順便睇下邊隻兔仔又喺度偷懶！ 😂',
        ],
        [
          '哇～隔離個熱氣球已經飄緊喺天上面啦！ 🎈☁️',
          '快啲輪到我哋升空啦{other}！我要喺雲朵隔離打卡～ 📸✨',
        ],
      ],
      hotAirBalloon: [
        [
          '嘩{other}！熱氣球升到咁高，下面啲兔仔細粒到好似芝麻咁！ 🎈👀',
          '哈哈係呀！連廣場張木凳同五間小屋都變成模型仔！ 🏡✨',
          '喺天上面望晒成個兔仔王國，真係超震撼呀～ 💛',
        ],
        [
          '呼呼——頭頂個火爐噴火好暖笠笠喎！ 🔥🎈',
          '{other}小心唔好企咁高，一陣焫親對長耳仔呀！ 🐰😆',
          '放心啦，我縮低少少就啱啱好～暖到好舒服！ ✨',
        ],
        [
          '{other}你睇隔離！我哋啱啱飄到同摩天輪一樣高呀！ 🎡🎈',
          '快啲向摩天輪車廂入面啲兔仔揮手打招呼先～ 👋✨',
          '哈哈佢哋好似都有望住我哋揮返手喎！ 🐰💛',
        ],
        [
          '哇！有舊白雪雪嘅棉花糖雲飄埋嚟我哋個藤籃啦！ ☁️🎈',
          '伸隻手仔出去好似摸到咁軟綿綿～ {other}你試下！ 🐾',
          '嘩哈哈，個氣球吹到舊雲轉晒圈飛走咗呀！ 🌀😂',
        ],
        [
          '{other}⋯⋯我偷偷望咗一下腳底，有少少腳軟添 🙈💦',
          '唔使驚呀！捉實個藤籃邊，望住遠處個大湖同藍天就唔驚㗎啦～ 🎈💛',
          '有你哋喺隔離陪住我，好似真係定好多喎！ 🐰✨',
        ],
        [
          '高空陣微風吹過嚟，吹到我兩隻耳仔飄下飄下好涼爽～ 🌬️🐰',
          '{other}你隻耳仔而家好似兩支小風向標咁呀！ 😂',
          '呢個高度吹風簡直係全村最寫意嘅享受！ 🌤️',
        ],
        [
          '喺度望落去，大湖同芬蘭極光玻璃屋睇得一清二楚呀！ 🌊❄️',
          '連巨B屋後面個台式夜市檔口都見到喎，{other}！ 🎯🧋',
          '一陣落咗地我哋順便行過去飲杯黑糖珍珠奶茶啦！ ✨',
        ],
        [
          '{other}企埋嚟少少！趁背景有雲朵同摩天輪影張高空合照先～ 📸🎈',
          '好呀！我要舉起兩隻手仔擺個勝利手勢 ✌️🐰',
          '三、二、一——笑！呢張肯定係全村最靚明信片！ ✨',
        ],
        [
          '喂{other}！隔離嗰個彩色熱氣球好似越飛越高喎！ 🎈🏁',
          '唔可以輸呀！快啲點多把火睇下邊個先掂到白雲～ 🔥😆',
          '哈哈我哋唔係坐觀光熱氣球咩，點解變咗空中賽車㗎！ 😂',
        ],
        [
          '如果而家手上面有杯暖笠笠珍珠奶茶或者蛋糕就無敵啦 🧋🍰',
          '{other}你真係去到半空都掛住食嘢喎！ 😆',
          '一邊吹住高空微風一邊嘆茶，諗起都開心呀～ 🎈💛',
        ],
        [
          '喺藤籃入面飄飄下好靜好治癒，成個世界都慢落嚟咁 ✨🎈',
          '係呀，同{other}一齊睇住下面啲兔仔周圍行好溫馨～ 🏡',
          '好想永遠停留喺呢片天空上面呀！ ☁️💕',
        ],
        [
          '你估下面吊頸兔村長抬頭見到我哋會講咩呢？ 👑👀',
          '佢實大叫「上面啲兔仔坐穩呀唔好喺天空搗蛋」啦！ 😂',
          '哈哈{other}你學得超似呀！希望訓覺兔唔好喺藤籃瞓著～ 💤🎈',
        ],
        [
          '咦{other}！你睇下面公路架車仔行得好慢好可愛呀！ 🚗👀',
          '喺廿幾米高望落去，成條環村路好似玩具賽道咁！ ✨',
          '坐熱氣球環遊全村，比坐觀光巴士仲正添呀！ 🎈💛',
        ],
        [
          '個藤籃郁下郁下好似空中搖籃咁舒服～ 🎈',
          '同{other}同埋大家一齊迫喺同一個籃度升空先最熱鬧！ 🐰🐰✨',
          '落返地面之前要再好好記住今日呢片天空呀！ 🌤️💛',
        ],
        [
          '{other}，你覺得我哋飛過教堂屋頂嗰陣，婚B結B見唔見到我哋？ ⛪👀',
          '哈哈好彩佢哋飛唔上嚟問我哋攞人情！ 🧧😂',
          '喺高空先係全村最安全嘅避人情勝地呀！ 🎈✨',
        ],
        [
          '哇～頭先陣風吹過，好似聞到 BBQ 營火嘅香味飄上嚟喎！ 🔥🌽',
          '{other}你個鼻咁靈㗎？飛咁高都聞到燒棉花糖！ 🍡😆',
          '落返地之後不如我哋一齊去營火燒嘢食啦！ 💛',
        ],
      ],
      hotAirBalloonNight: [
        [
          '嘩{other}！夜晚搭熱氣球原來咁夢幻，成個氣球發晒暖光呀！ 🌙🎈✨',
          '低頭望落去全村啲暖黃色街燈閃令令，似足童話小鎮！ 💡🏡',
          '抬頭仲見到滿天星星同北極光，真係靚到唔捨得眨眼～ 🌌💛',
        ],
        [
          '{other}你睇頭頂片北極光！好似綠色同紫色絲帶喺氣球上面飄呀！ 🌌✨',
          '喺半空睇極光比喺地面睇仲近仲壯觀呀！ 🎈💚',
          '呢一刻真係全兔仔王國最浪漫嘅夜景～ 🌙💕',
        ],
        [
          '夜晚個藤籃底仲著晒暖黃色小燈，照到大家毛茸茸好可愛呀！ 💡🐰',
          '係呀{other}，仲有頭頂個火爐一噴火，成個氣球似盞空中大燈籠！ 🔥🏮',
          '下面啲兔仔抬頭望上嚟一定覺得我哋超閃耀！ ✨🎈',
        ],
        [
          '{other}你望向大湖嗰邊！啲極光玻璃屋著晒燈好似水晶球咁呀！ ❄️🌊',
          '係喎！倒影喺湖面閃下閃下，好似兩片星空連埋一齊～ 🌟',
          '一陣落返地不如一齊去湖邊散下步啦！ 🌙💛',
        ],
        [
          '夜晚高空陣晚風涼浸浸，吹落塊面度好舒服呀～ 🌙🌬️',
          '有火爐喺頭頂暖住，完全唔會凍親呀{other}！ 🔥✨',
          '一邊吹晚風一邊同你哋喺天上面傾計，好幸福！ 🎈💕',
        ],
        [
          '嘩！夜晚嘅摩天輪著晒彩燈轉緊，同我哋個發光熱氣球絕配呀！ 🎡✨',
          '{other}快啲擺個 pose，趁背景有發光摩天輪同星空影相！ 📸🌙',
          '影好啦！今晚呢張星空合照一定要貼喺客廳牆上面～ 💛',
        ],
        [
          '唔知一陣飛過市中心嗰陣，下面會唔會突然放煙花呢？ 🎆👀',
          '如果喺熱氣球上面近距離睇煙花，肯定震撼到嘩嘩聲呀{other}！ ✨🎈',
          '我哋一齊許個願，希望今晚睇到最燦爛嘅煙花！ 🌠💛',
        ],
        [
          '夜晚成條村靜靜地，淨係聽到風聲同火爐「呼呼」聲好治癒～ 🌙🔥',
          '係呀，同{other}喺星星下面慢慢飄，咩煩惱都唔記得晒！ ⭐🎈',
          '下次夜晚一定要再約埋大家一齊升空呀！ 🐰💕',
        ],
      ],
      bus: [
        [
          '各位乘客坐穩啦，兔兔觀光巴士出發！ 🚌',
          '{other}今次帶我哋去邊度兜風呀？ 🌤️',
          '環遊成個兔仔王國，風景包你滿意！ ✨',
        ],
        [
          '坐開篷巴士吹風真係超爽呀～ 💨',
          '係呀！喺車上同{other}傾偈特別有旅行feel！ 🚌💛',
        ],
        [
          '{other}，小心前面啲街燈呀唔好撞親！ 😂',
          '放心啦，我揸車手勢好穩陣㗎～ 🚦',
          '但係頭先轉彎我都差啲碌過隔離位喎！ 😆',
        ],
        [
          '呢架粉彩觀光巴士啲位好軟熟喎～ 💺',
          '下次叫埋全村兔仔一齊上車遊車河啦！ 🐰✨',
        ],
        [
          '{other}你睇窗外！啱啱經過廣場同公園呀！ 🏡',
          '喺巴士上面睇風景高少少特別靚！ 🌸',
        ],
        [
          '叮叮～下一站去邊度好呢？ 🚌',
          '去 BBQ 廣場或者摩天輪落車都正呀！ 🎡',
        ],
      ],
      cottageSofa: [
        [
          '{other}，張梳化係咪軟到唔想企起身呢？ 🛋️',
          '係呀！一坐落去即刻想攤成個下晝～ 💛',
          '仲有電視睇，真係人生一大享受！ 📺✨',
        ],
        [
          '電視個兔仔化粧教學好似好實用喎 💄',
          '哈哈，{other}你係咪都想學下搽胭脂呀？ 🌸',
          '搽完應該會可愛多十倍！ 🐰✨',
        ],
        [
          '喺客廳坐埋一齊傾偈好溫馨呀～ 🏡',
          '出面幾大風都好，入到屋就暖笠笠！ ☕',
        ],
        [
          '{other}，你估 ROSE 喺部 MacBook 度打緊咩？ 💻',
          '可能喺度寫緊兔仔王國日報或者睇網購啦 😂',
        ],
        [
          '坐喺梳化真係好易眼瞓呀… 🛋️',
          '千祈唔好畀訓覺兔傳染呀{other}！ 💤😆',
        ],
        [
          '{other}，一陣我哋去唔去廚房搵嘢食呀？ 🥕',
          '好提議！睇完呢段節目就過去～ 🍽️',
        ],
      ],
      cottageDining: [
        [
          '{other}，今日枱面啲餸好香呀！ 🍽️',
          '係呀，每一樣都熱辣辣好好味～ 😋',
          '一齊圍埋餐枱食飯最幸福！ 💛',
        ],
        [
          '大B 2號喺廚房煮嘢食真係有一手！ 👩‍🍳',
          '係呀，{other}你快啲試下碗紅蘿蔔濃湯！ 🥕✨',
        ],
        [
          '{other}，幫我遞少少沙律過嚟得唔得？ 🥗',
          '嚟啦～小心唔好整污糟條裙同啲毛呀！ 🐰',
          '多謝{other}！仲要多件香草麵包～ 🥖',
        ],
        [
          '平時喺出面玩到肚餓，返嚟坐低食最開心！ 🍽️',
          '係呀，同{other}一邊食一邊吹水可以食多兩碗！ 😆',
        ],
        [
          '呢張餐枱坐滿兔仔好似開家庭派對咁～ 🎉',
          '每日最期待就係同大家坐埋一齊開飯！ 🏡💛',
        ],
        [
          '{other}食飽未呀？仲有甜品留肚喎～ 🍰',
          '講起甜品我第二個胃即刻開咗！ ✨',
        ],
      ],
      lobbySofa: [
        [
          '嘩{other}，256 大廈個大堂梳化好高級呀！ ✨',
          '坐落去好似五星級酒店咁舒服～ 🛋️',
          '喺度嘆下冷氣傾下偈真係一流！ 💛',
        ],
        [
          '{other}，你覺得呢度嘅雲石茶几靚唔靚？ 🏛️',
          '超有氣派！連啲蘭花都擺得好優雅呀～ 🌸',
        ],
        [
          '喺大堂坐一陣等朋友好似好有型咁 😎',
          '哈哈，我哋似唔似大老闆喺度傾大生意呀{other}？ 💼✨',
        ],
        [
          '頭先前台個禮賓鈴「叮」一聲好清脆喎 🔔',
          '係呀！皓皓兔雖然返兼職，但次次入嚟都見到佢咁勤力駐守喺度～ 🐰💛',
        ],
        [
          '{other}，你同皓皓兔爹哋媽咪同佢哥哥都好熟呀嘛？ 🐰',
          '梗係啦！全村兔仔都識佢哋一家，佢媽咪仲係創村大佬嘅表親添～ 👑✨',
          '怪不得皓皓兔喺 256 前台咁有禮貌又淡定！ 🏢💛',
        ],
        [
          '{other}，喺外面逛完返嚟坐低唞下好寫意～ 🌿',
          '係呀，同你坐喺大堂傾計時間過得特別快！ ✨',
        ],
      ],
      res256Japandi: [
        [
          '{other}，聽住隔離部黑膠機播 Lo-Fi 音樂，個人即刻放鬆晒～ 💿🌿',
          '係呀！仲聞到對面榻榻米陣宇治抹茶香添～ 🍵✨',
          '喺 4/F 呢度坐成個下晝都唔會悶！ 💛',
        ],
        [
          '{other}，你覺得和室個盆景同風鈴係咪好有京都 feel？ 🎋🎐',
          '超治癒！連張原木低床都好似日式溫泉旅館咁舒服～ 🛏️☁️',
        ],
        [
          '一陣我哋去榻榻米嗰邊親手點多碗抹茶配櫻餅好唔好，{other}？ 🍵🌸',
          '好呀！飲完茶順便借書架本書坐喺度慢慢睇～ 📖✨',
        ],
        [
          '{other}，住喺 256 四樓又靜又暖，真係世外桃源咁～ 🌿',
          '同你坐喺張麻布梳化吹水，時間好似慢咗落嚟咁！ 🛋️💛',
        ],
      ],
      res256Nordic: [
        [
          '{other}！快啲拎起手掣，我哋雙打 Super Bunny 衝爆高分榜！ 🎮🔥',
          '嚟呀嚟呀！輸咗嗰個負責落 8/F 買楊枝甘露請客！ 🍮😆',
          '成交！睇我呢招連跳食晒啲金紅蘿蔔！ 🥕✨',
        ],
        [
          '哈哈 {other}，你聽到隔離部滾筒洗衣機轉到嗡嗡聲未？ 🧺😂',
          '聽到呀！邊個合租室友成日洗完衫唔記得晾㗎～ 🐰💨',
        ],
        [
          '{other}，前面部復古兔仔街機勁好玩，你破到我紀錄未呀？ 🕹️🌟',
          '一陣打完呢局電視遊戲就去挑戰你個 3/F 街機王寶座！ 🏆🔥',
        ],
        [
          '張芥末黃梳化配薄餅同汽水真係無敵，{other}！ 🍕🛋️',
          '仲有隔離張掛滿小燈泡嘅雙層碌架床，今晚開通宵派對都得呀！ ✨🎉',
        ],
      ],
      picnic: [
        [
          '{other}，呢件士多啤梨忌廉三文治超好食呀！快啲試一啖！ 🍓🥪',
          '嘩真係好香甜！個忌廉仲滑嘟嘟添～ 😋',
          '我仲沖咗蜜糖花茶，一人斟一杯啦！ 🫖✨',
        ],
        [
          '大家抬頭睇下！上面舊白雲好似一隻肥嘟嘟嘅兔仔呀～ ☁️🐰',
          '哈哈真係似喎{other}！隻耳仔仲長過巨B添！ 😂',
          '坐喺草地望住個天吹水真係最寫意～ 🌤️💛',
        ],
        [
          '喂…邊個偷食咗碟上面最後一粒士多啤梨？！ 🍓👀',
          '唔係我呀{other}！我頭先仲飲緊茶咋！ 🫖💦',
          '哈哈大家唔好搵啦，個野餐籃入面仲有成盒呀！ 🧺🍓',
        ],
        [
          '塊格仔野餐墊鋪喺草地上面好有feel呀～ 🧺🌸',
          '係呀！仲有微風吹過，耳仔涼浸浸好舒服～ 🌿✨',
          '{other}，下次野餐我哋整埋紅蘿蔔蛋糕嚟好唔好？ 🥕🍰',
          '舉雙手雙腳贊成！！ 🐾💛',
        ],
        [
          '{other}，你頭先有冇見到有兩隻兔仔喺河邊一齊撐船？ 🚣',
          '有呀！佢哋划到起晒水花，好搞笑呀哈哈！ 💦😂',
          '等陣野餐完我哋都可以去撐下船喎～ ⛵✨',
        ],
        [
          '呢粒粉紅色馬卡龍脆卜卜又唔會太甜，好味到暈～ 🍬💕',
          '留返一粒俾{other}啦，睇佢望到眼甘甘！ 😆',
          '多謝晒～一齊野餐分嘢食最開心！ 🧺💛',
        ],
        [
          '聞唔聞到陣香味呀？好似係 BBQ 爐嗰邊飄過嚟嘅！ 🔥🌽',
          '哈哈，一邊野餐食甜品一邊聞住 BBQ 香，雙重享受～ 🤤',
          '唔知木咀兔今日有冇又救緊啲燶咗嘅腸仔呢 😂',
        ],
        [
          '{other}，坐喺草地上面傾計真係好放鬆呀～ 🌼',
          '係呀，乜嘢煩惱都唔記得晒！淨係想食三文治同飲茶～ 🥪🫖',
          '今日要慢慢嘆，坐夠先至起身！ ☀️🐰',
        ],
        [
          '唔知訓覺兔而家係咪又喺廣場張木凳度瞓緊覺呢？ 💤',
          '八成係啦哈哈！如果佢嚟野餐一定食兩啖就瞓著喺塊墊度！ 😂🧺',
          '幫佢留件三文治先，陣間見佢醒咗送俾佢～ 🥪💛',
        ],
        [
          '{other}，你平時最鍾意兔仔王國邊個角落呀？ 🌸',
          '我最鍾意呢片草地，望到池塘又望到熱氣球飛過！ 🎈🌊',
          '同班好朋友坐埋一齊，去到邊度都係最靚嘅風景～ 💕✨',
        ],
        [
          '小心唔好整瀉杯果茶呀～隻草地有啲軟淋淋！ 🫖🌿',
          '放心啦{other}，我扶實個茶壺！乾杯～ 🥂✨',
          '乾杯！！祝全村兔仔日日開心有靚紅蘿蔔食！ 🥕🎉',
        ],
        [
          '嘩～有隻蝴蝶飛過我哋個野餐籃呀！ 🦋🧺',
          '佢一定係聞到士多啤梨同花茶陣香味啦～ 🍓🌸',
          '連蝴蝶都想加入我哋嘅草地野餐派對！ ✨🐰',
        ],
      ],
    },
    shared: [
      [
        '你頭先有冇去 256 大廈搵皓皓兔呀？佢件紅斗篷同間條背心都好可愛！ 🏢🐰',
        '有呀！我順便仲問候咗佢爹哋媽咪同佢哥哥添，佢媽咪係創村大佬表親嘛～ 👑💛',
      ],
      [
        '{other}，今日喺兔仔王國玩得開唔開心呀？ 🐰',
        '超開心呀！尤其是而家可以坐埋一齊傾偈～ 💛',
      ],
      [
        '你頭先有冇見到吊頸兔村長巡村呀？ 👑',
        '有呀！佢細細粒行得仲快過我哋添 😂',
      ],
      [
        '{other}，今日最想食啲咩好嘢呀？ 🥕',
        '想食脆卜卜紅蘿蔔蛋糕加暖笠笠花茶！ 🍰🍵',
        '聽落好正呀，一陣一齊去搵嚟食！ ✨',
      ],
      [
        '同{other}坐埋一齊乜都唔做都覺得好幸福～ 🌸',
        '係呀，兔仔王國最正就係有班好朋友陪住！ 💛',
      ],
      [
        '唔知婚B同結B今日又問咗幾多隻兔攞人情呢 🧧',
        '哈哈，我頭先行過教堂差啲又被佢哋截住！ 😂',
      ],
    ],
    balloonSpecials: [
      {
        requiredIds: ['heartie', 'willow'],
        lines: [
          '蠢蠢！熱氣球升到咁高，仲浪漫過摩天輪最頂喎～ 🎈💕',
          '嘻嘻係呀大B！不過今次你求婚嘅話我實記得㗎～ 💍✨',
          '真㗎？！咁我而家喺白雲隔離再講多一次我鍾意你！ 💖☁️',
        ],
      },
      {
        requiredIds: ['bride', 'groom'],
        lines: [
          '結B你睇下面咁多隻兔仔，如果喺熱氣球撒喜帖係咪超有氣派？ 💌🎈',
          '好提議呀婚B！順便喺天空派利是封叫大家記住封人情～ 🧧😂',
          '哈哈喺雲層上面辦空中婚禮一定全村轟動！ 💍✨',
        ],
      },
      {
        requiredIds: ['barnaby'],
        lines: [
          '喂{other}，我企喺藤籃入面會唔會太高頂到頭頂條繩呀？ 🐰🎈',
          '哈哈巨B你對長耳仔差少少就掂到火爐架啦，縮低少少呀！ 😂🔥',
          '好彩呢個藤籃夠闊落，巨B都可以舒舒服服睇高空風景～ ✨',
        ],
      },
      {
        requiredIds: ['bluebell'],
        lines: [
          '呼哈～個熱氣球搖下搖下好似天空大床咁，搞到我好眼瞓呀{other}⋯⋯ 💤🎈',
          '訓覺兔唔好喺廿米高空瞓著呀！！起碼睇埋下面啲風景先～ 😆👀',
          '唔怕啦⋯⋯我合埋眼感受下高空微風啫⋯⋯呼～ ☁️😴',
        ],
      },
      {
        requiredIds: ['bean'],
        lines: [
          '身為村長，喺熱氣球上面高空巡視兔仔王國特別有效率！ 👑🎈',
          '吊頸兔村長企近啲籃邊先望到下面呀，需唔需要我抱高你少少？ 😂👀',
          '哼！我踮起腳尖就一眼望晒全村啦！全村秩序良好！ 👑✨',
        ],
      },
      {
        requiredIds: ['maple', 'velvet'],
        lines: [
          '黑裙兔，喺熱氣球高空配埋藍天白雲影時尚大片係咪無敵？ 🌺📸',
          '梗係啦花裙兔！我哋兩個造型企喺藤籃邊直頭似雜誌封面！ 🖤✨',
          '快啲趁個陽光角度最靚連拍十張先！ 🎈💃',
        ],
      },
      {
        requiredIds: ['ribbonWhite', 'ribbonTan'],
        lines: [
          '啡色粗腳兔！我哋兩個一齊坐熱氣球個藤籃依然好穩陣喎～ 🎈🐰',
          '係呀白色粗腳兔！粗腳站得特別實，吹大風都唔怕搖！ 💪✨',
          '一齊舉高隻手感受下高空陣風啦！ 🌬️💛',
        ],
      },
      {
        requiredIds: ['noel'],
        lines: [
          '哈哈{other}！坐熱氣球飛喺屋頂上面，令我諗起聖誕夜派禮物呀！ 🎄🎈',
          '聖誕兔你唔好突然想由熱氣球跳落煙囪呀！ 😂',
          '放心啦，今日純粹同大家嘆下高空靚景，禮物留返聖誕派～ 🎁✨',
        ],
      },
      {
        requiredIds: ['aiba'],
        lines: [
          '{other}你聽唔聽到？喺高空唱歌啲歌聲好似飄晒去成條村呀！ 🎤🎈',
          '相葉雅兔喺熱氣球開空中演唱會，下面啲兔仔一定拍爛手掌！ 👏✨',
          '好呀！等我唱首輕快嘅歌送畀白雲同大家聽～ 🎶☁️',
        ],
      },
    ],
  },
  en: {
    spots: {
      plazaBench: [
        [
          'The plaza breeze feels so lovely today, {other}~ 🌤️',
          'Right? Sitting on this wooden bench in the sun is pure bliss~ ☀️',
          'Let’s stay seated a little longer! 🪑💛',
        ],
        [
          'Good thing Sleepy isn’t hogging the whole bench right now 😂',
          'Haha, once she lies down there’s zero room left! 💤',
        ],
        [
          'Look at everyone hopping across the plaza, {other}! 🐰',
          'People-watching from this bench is so cozy~ ✨',
          'Best front-row seats in Rabbit Kingdom! 👀',
        ],
        [
          'Phew, resting my paws on this bench feels amazing~ 🪑',
          'Walked a big loop around the village, {other}? 🌿',
          'Yep, finally time to chill together! 💨',
        ],
        [
          'Want to visit the duck pond later, {other}? 🦆',
          'Sounds great! Let’s enjoy the breeze a bit more first~ 💛',
        ],
        [
          'The sunlight hits this bench at the exact right angle~ ☀️',
          'Everything’s nicer when chatting with {other}! 🌸',
        ],
      ],
      bbq: [
        [
          '{other}, your marshmallow is about to toast golden! 🔥',
          'Ooh! Spinning it right now, thanks for the heads-up! 🍡',
          'Slightly crispy on the outside is the best way~ 😋',
        ],
        [
          'Mmm, this campfire smells incredible! 🌽',
          'What’re you roasting, {other}? Save me a bite! 🤤',
          'Of course! Campfire snacks taste twice as good shared! 🔥💛',
        ],
        [
          'Why does the smoke always drift right toward my nose… 💨',
          'Haha, scoot over a little closer to me, {other}! 😂',
        ],
        [
          'Sitting by the firepit keeps my fur so toasty~ ✨',
          'Roasting snacks and chatting with {other} is unbeatable! 🍠',
          'I’m roasting buttered corn next! 🌽',
        ],
        [
          'Sweet potato or sizzling sausage, {other}? 🔥',
          'Why choose when we can roast both! 😆',
        ],
        [
          'Smells so good the whole village might come running~ 🐰',
          'The more bunnies around the campfire, the merrier! 🔥✨',
        ],
      ],
      swing: [
        [
          'Race you to the sky, {other}! Who can swing higher? 🌤️',
          'You’re on! I won’t lose this one~ 💨',
          'One, two, three—kick together! 🚀',
        ],
        [
          'The wind is making both my ears flap like wings! 🐰',
          'Haha, your ears look adorable flying back, {other}! 😂',
        ],
        [
          'Dare to try a full 360° loop, {other}? 🌀',
          'Wait, I’ll get dizzy!! …Okay maybe just one! 😆',
          'Hold tight, up into the clouds we go! ☁️✨',
        ],
        [
          'Swinging side-by-side is way more fun than solo~ 💛',
          'Totally! Matching rhythms with {other} feels so relaxing~ 🌿',
        ],
        [
          'Whoa! At the peak I can see the whole village! 🏡',
          'Let’s swing a tiny bit higher for an even better view! ✨',
        ],
      ],
      seesaw: [
        [
          'Ready, {other}? Going down so you shoot right up! ⚖️',
          'Bring it on! Just don’t launch me into orbit~ 😆',
          'Hehe, up and down is so much fun! ✨',
        ],
        [
          'Hey {other}, let’s try balancing right in the middle! ⚖️',
          'Ooh yes, don’t move… almost level! 🐰',
          'Oops tilted a tiny bit—let’s try again! 😂',
        ],
        [
          'Glad it’s {other} across from me and not Giant B 😂',
          'Haha, Giant B would launch us straight to the moon! 🚀',
        ],
        [
          'The breeze on the way up feels so refreshing~ 🌤️',
          'Playing seesaw with {other} never gets old! 💛',
        ],
        [
          'Way up high! I can see the top of your head from here! 👀',
          'My turn to bounce up above {other} next! 💨',
        ],
      ],
      spinner: [
        [
          'Hold on tight, {other}! We’re spinning faster! 🎠',
          'Whoa—the whole park is swirling around us!! 🌀',
          'Don’t let go of the handrail! 😆',
        ],
        [
          'A gentle spin on the merry-go-round feels so dreamy~ ✨',
          'As long as nobody cranks it to turbo speed, {other} 😂',
        ],
        [
          '{other}, can you even tell which way is north anymore? 😵‍💫',
          'Nope, every cottage just blurred into pastel stripes! 🌈',
        ],
        [
          'Spinning slowly in the breeze is actually super chill~ 🌤️',
          'Right? Going round and round with {other} is lovely~ 💛',
        ],
        [
          'Haha {other}, the spin is blowing your ears sideways! 🐰',
          'Yours too! We look like two fuzzy pinwheels! 💨',
        ],
      ],
      ferris: [
        [
          'Whoa {other}! The whole village looks like miniatures from up here! 🎡',
          'Look down—the blue Aygo looks like a tiny toy car! 🚗✨',
          'Best panoramic view in the entire kingdom~ 💛',
        ],
        [
          'Isn’t it so peaceful right at the very top? ☁️',
          'Yes! Floating in the sky with {other} feels magical~ 💕',
        ],
        [
          'Not scared of heights, are you, {other}? 😂',
          'Not a bit with {other} sitting right beside me! 🐰✨',
        ],
        [
          'You can spot the pond, plaza, and all five cottages at once! 🏡',
          'I can even see the little ducks paddling below! 🦆',
          'Let’s stroll around down there after we land~ 🌸',
        ],
        [
          'Heard Giant B once proposed to Chun Chun right at the top! 💍',
          'Haha, and Chun Chun forgot the second they reached the bottom! 😂',
        ],
        [
          'This capsule sways so gently in the breeze~ 🎡',
          'I wouldn’t mind going around one more time with {other}! ✨',
        ],
      ],
      hotAirBalloonDocked: [
        [
          'Hold on tight, {other}! The burner’s about to fire up for takeoff! 🎈🔥',
          'So excited!! Looking straight up at this giant colorful balloon is unreal! 🌈',
          'I’ve got the best corner view—let’s take in the whole kingdom together! 👀✨',
        ],
        [
          'Whoa {other}, this wicker basket is way roomier than it looked from outside! 🐰🎈',
          'Right? And super sturdy too! Think we’ll float higher than the Ferris wheel? 🎡',
          'For sure! Ready for liftoff whenever the flame roars~ 🚀💛',
        ],
        [
          'First balloon ride, {other}? My bunny heart is thumping with excitement! 💓🎈',
          'Don’t worry—once we drift up into the breeze it feels super peaceful! 🌬️✨',
          'Having {other} and everyone in the basket makes it pure fun~ 🐰💛',
        ],
        [
          'Haha I nearly snagged my ear hopping over the wicker rim 😂🎈',
          'That mid-air twirl you did jumping in was iconic though, {other}! 😆',
          'All aboard—get ready for that cozy warm whoosh up into the sky! 🔥✨',
        ],
        [
          'Think everyone in the plaza will look up when we float past, {other}? 👀',
          'Definitely! Let’s wave like royalty from up in the clouds~ 👋🎈',
          'Plus we’ll spot whoever’s sneaking naps down below! 😂',
        ],
        [
          'Look—the balloon next to us is already drifting across the sky! 🎈☁️',
          'Our turn next, {other}! Save me a spot for sky photos~ 📸✨',
        ],
      ],
      hotAirBalloon: [
        [
          'Whoa {other}! We’re so high up—everyone down in the village looks tiny! 🎈👀',
          'Haha right?! Even the five cottages and plaza bench look like toys! 🏡✨',
          'Seeing all of Rabbit Kingdom from the sky is breathtaking~ 💛',
        ],
        [
          'Fwoosh—the burner overhead feels so cozy and toasty! 🔥🎈',
          'Careful not to hop too high, {other}, or you’ll toast your bunny ears! 🐰😆',
          'Haha don’t worry, I’ll duck a little—so warm up here! ✨',
        ],
        [
          'Look over there, {other}! We’re floating right beside the Ferris wheel! 🎡🎈',
          'Let’s wave at the bunnies riding in the capsules across from us~ 👋✨',
          'Aww, I think they’re waving right back at us! 🐰💛',
        ],
        [
          'Ooh! A fluffy marshmallow cloud is drifting straight past our basket! ☁️🎈',
          'It looks soft enough to pet—reach out and try, {other}! 🐾',
          'Haha our balloon breeze just sent that cloud spinning sideways! 🌀😂',
        ],
        [
          'Psst {other}… I peeked straight down and my paws got a tiny bit wobbly 🙈💦',
          'Hold onto the wicker rim and look out at the horizon with me—you’ve got this! 🎈💛',
          'Having you guys in the basket makes the sky feel way cozier! 🐰✨',
        ],
        [
          'The sky breeze up here is ruffling my ears in the nicest way~ 🌬️🐰',
          'Haha {other}, your ears are fluttering like twin little flags! 😂',
          'Nothing beats catching a gentle breeze floating above the clouds! 🌤️',
        ],
        [
          'You can see the Big Lake and the Aurora Glass Igloos crystal clear from up here! 🌊❄️',
          'And Giant B’s backyard night market stalls too, {other}! 🎯🧋',
          'Let’s grab brown-sugar boba together right after we land! ✨',
        ],
        [
          'Squeeze in closer, {other}! Let’s snap a sky photo with the Ferris wheel behind us~ 📸🎈',
          'Yes!! Both paws up for a big bunny peace sign ✌️🐰',
          'Three, two, one—cheese! Instant Rabbit Kingdom postcard! ✨',
        ],
        [
          'Hey {other}, the colorful balloon next to us is climbing higher than ours! 🎈🏁',
          'No way! One more burst of the burner—let’s reach the clouds first! 🔥😆',
          'Haha how did a relaxing balloon cruise turn into a sky race?! 😂',
        ],
        [
          'Imagine sipping boba or eating carrot cake right here in the wicker basket 🧋🍰',
          'Leave it to {other} to dream about snacks even 25 meters in the air! 😆',
          'Sky views plus tasty treats sounds like bunny paradise to me~ 🎈💛',
        ],
        [
          'Drifting quietly in the sky makes the whole world feel peaceful and slow ✨🎈',
          'I love watching all our village friends strolling down below with {other}~ 🏡',
          'Wish we could stay floating up in this dreamy sky forever! ☁️💕',
        ],
        [
          'What do you bet Mini B says if he looks up and spots us right now? 👑👀',
          'Probably “Hold onto the basket up there, no sky mischief!” 😂',
          'Spot-on impression, {other}! Just make sure Sleepy doesn’t nap over the rim~ 💤🎈',
        ],
        [
          'Look down at the ring road, {other}—the cars look like tiny wind-up toys! 🚗👀',
          'From twenty meters up, the whole loop looks like a miniature race track! ✨',
          'A hot air balloon tour beats even the open-top tour bus! 🎈💛',
        ],
        [
          'This wicker basket sways like a cozy cradle in the clouds~ 🎈',
          'Sharing a hot air balloon basket with {other} and friends is the best! 🐰🐰✨',
          'Let’s soak in every second of this view before we float back down! 🌤️💛',
        ],
        [
          'Think Bride B and Groom B can spot us drifting over the chapel roof, {other}? ⛪👀',
          'Haha good thing they can’t float up here asking for red packets! 🧧😂',
          'Safest red-packet-free zone in all of Rabbit Kingdom! 🎈✨',
        ],
        [
          'Wait—did a whiff of campfire BBQ just float all the way up here?! 🔥🌽',
          'How sharp is your bunny nose, {other}? Smelling toasted marshmallows in the clouds! 🍡😆',
          'Let’s head straight to the campfire after we touch down! 💛',
        ],
      ],
      hotAirBalloonNight: [
        [
          'Whoa {other}! Night balloon flights are pure magic—the whole envelope glows! 🌙🎈✨',
          'Look at all those warm golden street lamps sparkling across the village! 💡🏡',
          'And stars plus the Northern Lights right overhead—I never want to land~ 🌌💛',
        ],
        [
          'Look up at the aurora, {other}! Glowing ribbons dancing right above our balloon! 🌌✨',
          'Seeing the Northern Lights from mid-air feels like we could touch them! 🎈💚',
          'Most romantic night view in all of Rabbit Kingdom~ 🌙💕',
        ],
        [
          'The warm floor lights in our basket make everyone’s fur glow so cozy! 💡🐰',
          'And every burner puff turns our balloon into a giant floating lantern, {other}! 🔥🏮',
          'Bet we look like shooting stars to everyone watching down below! ✨🎈',
        ],
        [
          'Look over toward the Big Lake, {other}—the Aurora Igloos glow like snow globes! ❄️🌊',
          'And their reflection shimmers on the water like a second starry sky~ 🌟',
          'Let’s stroll by the lake together once we land! 🌙💛',
        ],
        [
          'The night breeze up here feels so crisp and refreshing~ 🌙🌬️',
          'And the overhead burner keeps us nice and toasty, {other}! 🔥✨',
          'Floating under the stars chatting with friends is pure bliss! 🎈💕',
        ],
        [
          'Look at the lit-up Ferris wheel spinning next to our glowing balloon! 🎡✨',
          'Strike a pose, {other}! Starry sky plus glowing Ferris wheel photo time! 📸🌙',
          'Perfection! This starry snapshot belongs on the cottage wall~ 💛',
        ],
        [
          'Think anyone down in town center will launch fireworks as we drift over? 🎆👀',
          'Watching fireworks burst right beside our basket would be epic, {other}! ✨🎈',
          'Fingers crossed for a surprise sky firework show tonight! 🌠💛',
        ],
        [
          'Everything’s so quiet at night—just the breeze and the warm burner whoosh~ 🌙🔥',
          'Drifting under the stars with {other} melts every worry away! ⭐🎈',
          'Let’s promise to take another night flight together soon! 🐰💕',
        ],
      ],
      bus: [
        [
          'All aboard the Bunny Tour Bus—hold onto your ears! 🚌',
          'Where are we cruising to today, {other}? 🌤️',
          'Scenic tour around all of Rabbit Kingdom! ✨',
        ],
        [
          'Riding an open-top bus in the breeze feels awesome~ 💨',
          'Chatting on board with {other} feels like a real vacation! 🚌💛',
        ],
        [
          'Watch out for those lampposts ahead, {other}! 😂',
          'Relax, my driving is super smooth—mostly! 🚦',
          'Wait, I almost slid across the bench on that last turn! 😆',
        ],
        [
          'These pastel tour bus benches are so cushiony~ 💺',
          'We should invite the whole rabbit family aboard next time! 🐰✨',
        ],
        [
          'Look out the side, {other}! Passing the plaza and park! 🏡',
          'Everything looks extra charming from the bus deck! 🌸',
        ],
        [
          'Ding-ding~ Which stop should we hop off at next? 🚌',
          'Either the BBQ firepit or the Ferris wheel sounds great! 🎡',
        ],
      ],
      cottageSofa: [
        [
          'Is this sofa so plush you never want to stand up, {other}? 🛋️',
          'Totally! One sit and my whole afternoon is booked~ 💛',
          'Cozy cushions plus TV—pure bunny paradise! 📺✨',
        ],
        [
          'That Bunny Makeup Tutorial on TV actually has great tips 💄',
          'Haha, thinking of trying rosy blush too, {other}? 🌸',
          'Instant ten-times cuteness boost! 🐰✨',
        ],
        [
          'Lounging together in the living room is so warm and cozy~ 🏡',
          'Nothing beats relaxing indoors with a friend! ☕',
        ],
        [
          'Wonder what Rose is typing on that MacBook, {other}? 💻',
          'Probably writing the Rabbit Kingdom Gazette—or carrot shopping 😂',
        ],
        [
          'This sofa is dangerously comfy… getting sleepy~ 🛋️',
          'Hey, don’t catch Sleepy’s nap habit, {other}! 💤😆',
        ],
        [
          'Should we check the kitchen for snacks soon, {other}? 🥕',
          'Yes! Right after this TV segment finishes~ 🍽️',
        ],
      ],
      cottageDining: [
        [
          'Everything on the table smells heavenly today, {other}! 🍽️',
          'Right? Every single dish is warm and delicious~ 😋',
          'Sharing a meal around the table is the coziest! 💛',
        ],
        [
          'Giant B No. 2 really knows how to cook up a feast! 👩‍🍳',
          'Try the creamy carrot soup, {other}—it’s amazing! 🥕✨',
        ],
        [
          'Could you pass the fresh garden salad, {other}? 🥗',
          'Here you go—watch out not to drip on your fur! 🐰',
          'Thanks {other}! And one warm herb roll too~ 🥖',
        ],
        [
          'After playing outside all day, dinner tastes twice as good! 🍽️',
          'Chatting with {other} at the table makes me want seconds! 😆',
        ],
        [
          'Having bunnies all around the table feels like a cozy party~ 🎉',
          'Best part of the day is eating together! 🏡💛',
        ],
        [
          'Save room for dessert, {other}—cake is coming! 🍰',
          'My dessert tummy just magically opened up! ✨',
        ],
      ],
      lobbySofa: [
        [
          'Whoa {other}, the 256 Lobby sofas feel so fancy! ✨',
          'Like lounging in a five-star bunny hotel~ 🛋️',
          'So classy sitting here and chatting! 💛',
        ],
        [
          'Aren’t these marble tables and orchids gorgeous, {other}? 🏛️',
          'Super chic! Best lounge spot in the whole kingdom~ 🌸',
        ],
        [
          'Sitting here makes me feel like a VIP bunny 😎',
          'Haha, do we look like big bosses discussing carrot deals, {other}? 💼✨',
        ],
        [
          'That concierge desk bell sounds so crisp when it rings 🔔',
          'Right? HaoHao is officially part-time, yet he’s always stationed right there working so hard~ 🐰💛',
        ],
        [
          '{other}, you know HaoHao’s parents and brother too, right? 🐰',
          'Of course! Every bunny in the village knows his family—and his mom is Founder Wang’s cousin! 👑✨',
          'No wonder HaoHao runs the 256 front desk like a total pro! 🏢💛',
        ],
        [
          'Nice to take a quiet lounge break after exploring outside~ 🌿',
          'Time flies whenever I’m chatting with you here! ✨',
        ],
      ],
      res256Japandi: [
        [
          'Listen to that vinyl turntable spinning warm lo-fi beats, {other}~ 💿🌿',
          'Pure zen! Plus you can smell fresh Uji matcha from the Tatami room~ 🍵✨',
          'I could lounge on this 4/F linen sofa all afternoon! 💛',
        ],
        [
          'Doesn’t the bonsai bench and glass wind chime feel just like Kyoto, {other}? 🎋🎐',
          'So calming! Even that low cedar platform bed feels like a cozy ryokan~ 🛏️☁️',
        ],
        [
          'Want to whisk a fresh bowl of matcha and share sakura mochi on the Tatami, {other}? 🍵🌸',
          'Yes please! Then let’s pick a book off the MUJI oak shelf and chill~ 📖✨',
        ],
        [
          '4/F is so peaceful and sunlit—like a hidden bunny sanctuary, {other}~ 🌿',
          'Sitting beside you here makes time slow right down! 🛋️💛',
        ],
      ],
      res256Nordic: [
        [
          'Grab controller two, {other}! Let’s crush Super Bunny Co-Op together! 🎮🔥',
          'You’re on! Loser takes the lift to 8/F for mango pomelo sago! 🍮😆',
          'Deal! Watch me grab every single golden carrot coin! 🥕✨',
        ],
        [
          'Haha {other}, hear the front-load washer spinning away over there? 🧺😂',
          'Totally! Whose laundry has been tumbling since this morning?! 🐰💨',
        ],
        [
          'Have you tried beating my high score on the 3/F Mini Arcade yet, {other}? 🕹️🌟',
          'Right after this match, I’m claiming that arcade crown! 🏆🔥',
        ],
        [
          'Mustard sofa plus pizza and soda is peak roommate life, {other}! 🍕🛋️',
          'And those fairy lights on the pine bunk bed? Best loft in 256! ✨🎉',
        ],
      ],
      picnic: [
        [
          '{other}, these strawberry cream sandwiches are heavenly! Try one! 🍓🥪',
          'Ooh so sweet and fluffy! The cream melts right away~ 😋',
          'I brewed honey flower tea too—let me pour everyone a cup! 🫖✨',
        ],
        [
          'Look up everyone! That fluffy cloud looks just like a chubby bunny~ ☁️🐰',
          'Haha it really does, {other}! Its ears are even bigger than Barnaby’s! 😂',
          'Cloud-watching and chatting on the grass is pure bliss~ 🌤️💛',
        ],
        [
          'Hey… who snuck the very last strawberry off the plate?! 🍓👀',
          'Not me, {other}! I was busy sipping my tea! 🫖💦',
          'Haha don’t worry, there’s a whole extra box tucked in the picnic basket! 🧺🍓',
        ],
        [
          'This checkered blanket looks so cozy out on the sunny lawn~ 🧺🌸',
          'Right? And the breeze feels amazing on my ears~ 🌿✨',
          '{other}, should we bring homemade carrot cake to our next picnic? 🥕🍰',
          'All paws up in favor!! 🐾💛',
        ],
        [
          '{other}, did you spot two bunnies rowing a boat together earlier? 🚣',
          'Yes! They were splashing water everywhere—so adorable haha! 💦😂',
          'Maybe we should go for a boat ride after our picnic~ ⛵✨',
        ],
        [
          'These pink macarons are crisp outside and chewy inside—so dreamy~ 🍬💕',
          'Save one for {other}, look at those sparkling eyes! 😆',
          'Thank you~ Sharing treats at a picnic is the best! 🧺💛',
        ],
        [
          'Do you smell that? The BBQ grill aroma is drifting right over here! 🔥🌽',
          'Haha, eating picnic pastries while smelling campfire corn—double treat~ 🤤',
          'Wonder if Tiny Muzui is rescuing burnt sausages again today 😂',
        ],
        [
          '{other}, sitting on the grass chatting like this is so relaxing~ 🌼',
          'Total zen! All I need is sandwiches, tea, and good bunny company~ 🥪🫖',
          'Let’s linger here as long as we want! ☀️🐰',
        ],
        [
          'Bet Sleepy Rabbit is snoozing on the plaza bench right now~ 💤',
          'Definitely haha! If she came to the picnic she’d nap right on the blanket! 😂🧺',
          'Let’s save her a sandwich for when she wakes up~ 🥪💛',
        ],
        [
          '{other}, what’s your favorite cozy spot in Rabbit Kingdom? 🌸',
          'Right here on the meadow—you can see the pond and hot air balloons drifting by! 🎈🌊',
          'Anywhere feels like the best view when we’re picnicking together~ 💕✨',
        ],
        [
          'Careful not to tip the tea cups on the soft grass! 🫖🌿',
          'Got the teapot steady, {other}! Cheers everyone~ 🥂✨',
          'Cheers!! To endless sunny days and crunchy carrots! 🥕🎉',
        ],
        [
          'Ooh, a little butterfly just fluttered past our picnic basket! 🦋🧺',
          'It must have smelled the strawberries and flower tea~ 🍓🌸',
          'Even the butterflies want to join our meadow picnic party! ✨🐰',
        ],
      ],
    },
    shared: [
      [
        'Did you visit HaoHao at 256 Residence today? Both his red cape and striped tank are so cute! 🏢🐰',
        'Yep! I asked after his parents and brother too—his mom is Founder Wang’s cousin after all~ 👑💛',
      ],
      [
        'Having fun in Rabbit Kingdom today, {other}? 🐰',
        'So much fun! Especially sitting together and chatting~ 💛',
      ],
      [
        'Did you see Chief Bean patrolling the village earlier? 👑',
        'Yes! Tiny paws, super fast patrol speed 😂',
      ],
      [
        'What snack are you craving most right now, {other}? 🥕',
        'Crispy carrot cake and a warm cup of floral tea! 🍰🍵',
        'Ooh, count me in—let’s hunt some down later! ✨',
      ],
      [
        'Even doing nothing feels cozy when sitting with {other}~ 🌸',
        'Best part of Rabbit Kingdom is hanging out with friends! 💛',
      ],
      [
        'Wonder how many bunnies Bride & Groom asked for red packets today 🧧',
        'Haha, they nearly ambushed me near the chapel earlier! 😂',
      ],
    ],
    balloonSpecials: [
      {
        requiredIds: ['heartie', 'willow'],
        lines: [
          'Silly! Floating this high in a balloon is even dreamier than the Ferris wheel~ 🎈💕',
          'Hehe right, Big B? And this time I promise I’ll remember if you propose~ 💍✨',
          'Really?! Then let me say it again right here among the clouds—I adore you! 💖☁️',
        ],
      },
      {
        requiredIds: ['bride', 'groom'],
        lines: [
          'Groom B, imagine dropping wedding invitations from up here over the whole village! 💌🎈',
          'Genius, Bride B! Plus empty red envelopes floating down as a gentle reminder~ 🧧😂',
          'Haha a sky wedding in the clouds would be the talk of Rabbit Kingdom! 💍✨',
        ],
      },
      {
        requiredIds: ['barnaby'],
        lines: [
          'Hey {other}, are my tall ears getting close to the ropes up here? 🐰🎈',
          'Haha duck a tiny bit, Giant B—your ear tips almost tickled the burner frame! 😂🔥',
          'Good thing this basket is extra spacious so even Giant B gets a comfy view~ ✨',
        ],
      },
      {
        requiredIds: ['bluebell'],
        lines: [
          'Yaaawn~ This swaying basket feels like a floating bed in the clouds, {other}… 💤🎈',
          'Hey Sleepy, don’t fall asleep twenty meters in the air!! Enjoy the view first~ 😆👀',
          'Relax… I’m just closing my eyes to listen to the sky breeze… zzz~ ☁️😴',
        ],
      },
      {
        requiredIds: ['bean'],
        lines: [
          'Aerial village patrol from a hot air balloon is peak Chief efficiency! 👑🎈',
          'Mini B, want a tiny boost so you can see right over the wicker rim? 😂👀',
          'Hmph! One tiptoe and I can inspect the whole kingdom—everything’s in order! 👑✨',
        ],
      },
      {
        requiredIds: ['maple', 'velvet'],
        lines: [
          'Velvet, blue sky plus fluffy clouds—ultimate fashion photoshoot backdrop, right? 🌺📸',
          'Totally, Floral! Our outfits beside this wicker rim are pure magazine cover vibes! 🖤✨',
          'Quick, snap ten angles while the sunlight is glowing! 🎈💃',
        ],
      },
      {
        requiredIds: ['ribbonWhite', 'ribbonTan'],
        lines: [
          'Brown Chubby-Legs! Even with both of us aboard, this basket barely tilts~ 🎈🐰',
          'Right, White Chubby-Legs! Sturdy paws mean rock-solid balance in the sky breeze! 💪✨',
          'Paws up—let’s soak in the wind together! 🌬️💛',
        ],
      },
      {
        requiredIds: ['noel'],
        lines: [
          'Haha {other}! Drifting over all the rooftops feels just like Christmas Eve delivery! 🎄🎈',
          'Noel, please don’t try jumping down a chimney from a hot air balloon! 😂',
          'Don’t worry—today’s purely sightseeing, presents can wait for Christmas~ 🎁✨',
        ],
      },
      {
        requiredIds: ['aiba'],
        lines: [
          'Hear that, {other}? Singing up here carries all the way across Rabbit Kingdom! 🎤🎈',
          'A sky concert by Aiba-tu! Everyone down below is going to cheer! 👏✨',
          'Alright, dedicating this breezy tune to the clouds and our basket crew~ 🎶☁️',
        ],
      },
    ],
  },
};
