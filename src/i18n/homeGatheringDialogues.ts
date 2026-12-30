import type { Locale } from './translations';

export type HomeGatheringActivity =
  | 'chat'
  | 'boardgame'
  | 'tryOn'
  | 'snacks'
  | 'hotpot'
  | 'mahjong'
  | 'karaoke'
  | 'movie';

export interface GatheringExchange {
  /** 2 to 4 turns spoken in order by participants. Supports {other}, {host}, {outfit}, {target}. */
  lines: string[];
  /** Optional expression hint per turn. */
  expressions?: Array<'happy' | 'surprised' | 'angry' | 'blush' | 'neutral'>;
  /** Optional absent rabbit ID this gossip targets (only plays when that rabbit is NOT in the room!). */
  targetId?: string;
}

export interface GatheringActivityCopy {
  icon: string;
  badgeText: string;
  shortTitle: string;
  doorStatusPrefix: string;
  joinPrompt: string;
  leavePrompt: string;
  joinedStatus: string;
  secondaryActionPrompt?: string;
  headingLines: string[];
  welcomeLines: string[];
  farewellLines: string[];
  exchanges: GatheringExchange[];
  /** Extra lines spoken by friends when someone (NPC or player) tries on a new outfit! */
  tryOnModelLines?: string[];
  tryOnReactionLines?: string[];
  /** Extra lines spoken right when dice are rolled in a boardgame! */
  boardGameRollLines?: string[];
  boardGameReactLines?: string[];
  /** Generic interactive action & reaction lines (hotpot dip, mahjong tile play, karaoke sing, movie switch). */
  actionLines?: string[];
  actionReactLines?: string[];
}

export interface HomeGatheringLocalePack {
  hudPillPrefix: string;
  hudPillTooltip: string;
  arrivalToast: (homeName: string, activityTitle: string, icon: string) => string;
  /** Juicy behind-their-back gossip & playful smack-talk about absent rabbits during any gathering! */
  gossipExchanges: GatheringExchange[];
  activities: Record<HomeGatheringActivity, GatheringActivityCopy>;
}

export const HOME_GATHERING_ACTIVITIES: readonly HomeGatheringActivity[] = [
  'chat',
  'boardgame',
  'tryOn',
  'snacks',
  'hotpot',
  'mahjong',
  'karaoke',
  'movie',
] as const;

export const HOME_GATHERING_COPY: Record<Locale, HomeGatheringLocalePack> = {
  'zh-TW': {
    hudPillPrefix: '聚會中',
    hudPillTooltip: '點擊去聚會屋企門口睇下',
    arrivalToast: (homeName, activityTitle, icon) =>
      `嚟到「${homeName}」嘅${activityTitle}啦！入去一齊玩啦～ ${icon}✨`,
    gossipExchanges: [
      {
        targetId: 'barnaby',
        lines: [
          '講起八卦… 巨B 成日話自己唔係肥只係毛多，但我上次見佢坐入架藍色 Aygo，架車差啲彈起！😂',
          '哈哈細聲啲呀{other}！佢連張辦公椅都當皇座咁霸住，行兩步就話要做完今日運動啦！🪑',
          '不過講真，佢個肚腩軟綿綿，凍天攬住又真係幾好瞓嘅～ 🤭✨',
        ],
        expressions: ['blush', 'happy', 'happy'],
      },
      {
        targetId: 'bluebell',
        lines: [
          '你哋知唔知呀？訓覺兔琴日又偷偷哋摸入人哋屋企張床瞓覺，仲畀屋主追住趕出門口！😱🛏️',
          '佢連企喺廣場都瞓得著，仲試過夢遊偷禮物添！真係成條村最厚面皮嘅睡神！😂',
          '好彩今日佢冇嚟{host}屋企，唔係一陣連你張床都俾佢霸埋呀！💤👀',
        ],
        expressions: ['surprised', 'angry', 'blush'],
      },
      {
        targetId: 'willow',
        lines: [
          '我頭先喺廣場見到蠢蠢行平路都可以自己左腳絆右腳，成個人碌咗兩個圈！🤣',
          '真係笑死！佢上次幫聖誕攤檔執嘢，執一舊跌兩舊，搞到周圍飛晒！🙈',
          '噓～ 雖然佢傻更更成日甩漏，但其實蠢得幾可愛嘅，唔好俾佢聽到我哋笑佢呀！🤭💛',
        ],
        expressions: ['happy', 'surprised', 'blush'],
      },
      {
        targetId: 'velvet',
        lines: [
          '喂你哋有冇發覺黑裙兔成日扮好型好冷酷，轉頭就靜雞雞匿埋喺角落頭食煙仔？👀🚬',
          '我見到呀{other}！每次有人行近佢即刻擺返副高冷樣，扮到自己喺度欣賞風景咁！😏',
          '哈哈原來酷姐都有偷懶發呆嘅一面，下次要當場拆穿佢！🤭✨',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        targetId: 'chloe',
        lines: [
          '講真，Say my name 間衫檔啲衫係好靚，但佢每次介紹都誇張到好似巴黎時裝週咁！👗😆',
          '係呀{other}！我上次只係望咗條裙兩眼，佢即刻衝過嚟叫我上紅地毯行 catwalk！💃',
          '不過佢品味又真係幾好，唔怪得大家一邊話佢誇張一邊又忍唔住去幫襯哈哈！🛍️',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        targetId: 'bride',
        lines: [
          '婚B 同結B 真係閃到我對眼就快盲啦！行十步就要影一次結婚相！📸😎',
          '係咪呢{other}！喺教堂影完又去摩天輪影，每次行過都要戴返副太陽眼鏡防閃光！🕶️😂',
          '好彩今日呢度清靜啲，唔使被迫喺隔離做免費攝影師哈哈！🤭💛',
        ],
        expressions: ['angry', 'happy', 'blush'],
      },
      {
        targetId: 'groom',
        lines: [
          '結B 成日著住套禮服喺村度行嚟行去，我懷疑佢沖涼係咪都唔捨得除條煲呔！🎀😂',
          '哈哈{other}你唔知咩？佢上次話連發夢都要同婚B 講誓詞，肉麻到我啲耳毛都豎起！🙈',
          '不過佢對婚B 又真係好溫柔嘅… 講完壞話都要公道補返一句哈哈！💕',
        ],
        expressions: ['happy', 'surprised', 'blush'],
      },
      {
        targetId: 'ribbonWhite',
        lines: [
          '白色粗腳兔上次話佢對腳唔係粗，係「純粹練功夫練出嚟嘅爆炸肌肉」喎！😂🦵',
          '哈哈佢同啡色粗腳兔一齊跑過嚟嗰陣，我連個地都覺得震緊呀{other}！🏃‍♂️',
          '噓細聲啲呀！畀佢哋聽到一陣拉我哋去武館對打就大鑊啦！😱🤭',
        ],
        expressions: ['happy', 'surprised', 'blush'],
      },
      {
        targetId: 'ribbonTan',
        lines: [
          '我成日分唔清啡色粗腳兔係去練功夫定去搵嘢食，每次都衝到好似趕火車咁！😆',
          '佢仲成日炫耀自己踢腿幾有力量，結果上次踢歪咗差啲撞落燈柱度！🤣',
          '哈哈千祈唔好話係我爆佢料呀{other}，如果唔係佢實嬲到跳起！🤫✨',
        ],
        expressions: ['blush', 'happy', 'surprised'],
      },
      {
        targetId: 'heartie',
        lines: [
          '大B 真係戲劇化到爆！上次見佢喺摩天輪求婚搞到成條村都知，平日仲拎住個士巴拿周圍扮工程師！🔧😂',
          '最搞笑係每次BBQ一有食物出爐，佢跑得快過架跑車！一啖清晒成串棉花糖！🍢',
          '不過佢又真係好義氣嘅，燈柱爛咗佢第一個衝去整… 雖然整完有時仲係歪歪哋哈哈！🤭',
        ],
        expressions: ['surprised', 'happy', 'blush'],
      },
      {
        targetId: 'peachy',
        lines: [
          '大B 2 號成日話自己食量細，點知我親眼見佢喺夜市一口氣飲兩杯珍珠奶茶加三個紅蘿蔔批！🧋👀',
          '唔怪得次次派對啲甜品消失得特別快啦{other}！原來真兇係佢！😲🧁',
          '下次開甜品局要將最好食嗰嚿收埋喺廚房先得哈哈！🤫😆',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        targetId: 'poppy',
        lines: [
          '手袋兔出門口揀個手袋都要照鏡揀半個鐘，行路仲要特登將個袋擺喺最當眼位！👜✨',
          '我上次問佢個袋入面裝咗啲咩，佢竟然答我：「裝住我嘅優雅同三粒紅蘿蔔糖」！😂',
          '哈哈好彩佢唔喺度，唔係又要俾佢上堂教我哋點樣襯袋啦！🤭',
        ],
        expressions: ['blush', 'happy', 'happy'],
      },
      {
        targetId: 'noel',
        lines: [
          '聖誕兔真係好執著，無論春夏秋冬、出大太陽定落雪，佢都堅持賣熱紅酒同戴聖誕帽！🎄🍷',
          '哈哈{other}我上次七月大熱天行過佢檔口，佢仲熱情問我要唔要嚟杯滾燙香料紅酒！🥵😂',
          '不過佢沖嗰杯又真係幾好飲嘅，就是太有節日氣氛到我成日以為聽日就聖誕節！🎅',
        ],
        expressions: ['surprised', 'happy', 'blush'],
      },
      {
        targetId: 'clover',
        lines: [
          '木咀兔平日永遠一副面無表情嘅 poker face，你估佢真係乜都冇諗咩？👀',
          '唔係呀{other}！其實佢內心吐槽得仲毒過我哋，只係塊面完全睇唔出啫！😂',
          '下次見到佢呆呆哋企喺度，肯定又喺心入面幫全村兔仔打緊分數！🤭📝',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        targetId: 'plum',
        lines: [
          '白雪雪兔有超嚴重潔癖！上次踩中一粒草屑，佢企喺原地梳咗十分鐘腳毛！❄️😂',
          '怪不得佢行過泥地都會自動踮起腳尖跳過去啦{other}！好似跳緊芭蕾舞咁！🩰',
          '不過佢身毛又真係白到反光，企喺佢隔離顯得我隻毛灰咗一度添！😆',
        ],
        expressions: ['happy', 'surprised', 'blush'],
      },
      {
        targetId: 'aiba',
        lines: [
          '我上次經過相葉雅兔間屋，聽到佢對住塊鏡練咗成個鐘空氣結他，仲自己配埋歡呼聲！🎸😂',
          '哈哈唔怪得佢開 Band Show 嗰陣啲動作咁流暢啦{other}，原來私下咁自戀咁落力！🤘',
          '噓～ 佢偶像包袱好重㗎，千祈唔好提我哋偷聽到佢對鏡耍帥呀！🤫✨',
        ],
        expressions: ['blush', 'happy', 'surprised'],
      },
      {
        targetId: 'founderWang',
        lines: [
          '講起恐怖故事… 你哋有冇試過食王柏然煮嘅暗黑料理？！上次有隻兔仔食完塊面扭曲到變咗抽象畫！😱🍳',
          '千祈唔好提呀{other}！我隔住條街聞到佢間廚房陣味都想即刻掩鼻逃走！🤢💨',
          '所以話喺{host}屋企聚會最安全，起碼唔使冒生命危險試菜哈哈！😂',
        ],
        expressions: ['surprised', 'angry', 'happy'],
      },
      {
        targetId: 'founderLeung',
        lines: [
          '前日見到梁敏嬋巡邏嗰陣一腳飛踢啲違規攤檔，霸氣到我隻耳仔都嚇到縮埋！🥋😲',
          '係呀{other}，佢平日睇落笑咪咪，但一發威連大B 都唔敢講多句！😂',
          '我哋今日喺室內靜靜哋講八卦就最穩陣，千祈唔好喺街亂擺檔呀！🤫🏠',
        ],
        expressions: ['surprised', 'blush', 'happy'],
      },
      // --- Dynamic general gossip targeting ANY absent rabbit ({target})! ---
      {
        lines: [
          '靜靜話你知呀{other}… 我琴日見到{target}自己一個企喺摩天輪下面影咗成廿張自拍！📸🤭',
          '真係定假呀？！仲以為{target}平日好低調添，原來咁貪靚！😲',
          '噓～ 唔好講出去呀，一陣撞返{target}佢肯定會面紅到耳仔尖！😂✨',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        lines: [
          '唔知點解，我覺得{target}最近行路特別神氣，係咪偷偷哋執到稀有寶箱呀？👀✨',
          '有可能喎{other}！我頭先仲見到{target}同隻鴨仔喺池邊講咗十分鐘秘密！🦆',
          '哈哈下次一定要逼供問清楚{target}收埋咗啲咩好嘢！😏',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        lines: [
          '喂我一定要吐下槽！上次BBQ，{target}明明話唔肚餓，結果一個人掃咗四串燒粟米！🌽😤',
          '唔係呀嘛{other}？！難怪我行埋去嗰陣塊鐵板已經空晒啦！😱',
          '下次燒烤一定要睇緊{target}隻手，唔好俾佢再偷食啦哈哈！😂🔥',
        ],
        expressions: ['angry', 'surprised', 'happy'],
      },
      {
        lines: [
          '你哋有冇聽過{target}沖涼嗰陣唱歌？走音走到連池塘啲鴨仔都游開晒！🚿😂',
          '哈哈好慘呀{target}！不過講真，佢唱得咁投入又幾搞笑嘅～ 🎶🤭',
          '噓！陣間出到街見到{target}要忍住唔好笑出聲呀{other}！😆',
        ],
        expressions: ['happy', 'blush', 'happy'],
      },
      {
        lines: [
          '上次同{target}玩遊戲，佢輸咗一鋪竟然賴話「今日風太大吹歪咗啲運氣」！🌬️😂',
          '乜喺室內都有風吹歪運氣咩？！{target}啲藉口真係全村最離譜！🤣',
          '哈哈所以今日冇叫{target}嚟係明智決定？講笑啫，下次叫埋佢嚟笑多兩轉！🤭',
        ],
        expressions: ['surprised', 'happy', 'blush'],
      },
      {
        lines: [
          '頭先我同{target}打招呼，佢竟然行過咗完全冇理我，原來掛住睇住玻璃反光整理耳仔！🪞😤',
          '哈哈{target}太過份啦！成日以為自己係全村偶像咁款！😂',
          '等下次我哋見到{target}，一齊故意唔望佢睇佢點反應！😏✨',
        ],
        expressions: ['angry', 'happy', 'blush'],
      },
      {
        lines: [
          '八卦一則！聽講{target}屋企張床下面收埋咗成箱紅蘿蔔脆片唔肯同人分享！🥕👀',
          '嘩！{target}咁孤寒㗎咩？！平日仲問我哋攞零食食添！😲',
          '一陣散場不如一齊去{target}屋企門口敲門「探訪」下啦哈哈！😈🏠',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        lines: [
          '我懷疑{target}坐過山車或者摩天輪嗰陣其實好驚，每次升到最高都偷偷合埋雙眼！🎡🤭',
          '但佢落嚟嗰陣仲要死撐話「一點都唔高，好小兒科啫」！😂',
          '哈哈好彩佢唔喺呢間屋，唔係俾我哋踢爆實即刻變面紅兔！🙈',
        ],
        expressions: ['blush', 'happy', 'happy'],
      },
    ],
    activities: {
      chat: {
        icon: '☕',
        badgeText: '☕ 吹水聚會',
        shortTitle: '茶話吹水聚會',
        doorStatusPrefix: '🎉 聚會中（嘆茶吹水 ☕）：',
        joinPrompt: '按 E 一齊坐低嘆茶吹水 ☕',
        leavePrompt: '按 E 起身離開聚會 🐾',
        joinedStatus: '同班兔友圍埋嘆住熱茶講村莊八卦，好寫意～ ☕💬',
        headingLines: [
          '約咗去「{hostHome}」嘆茶吹水，快啲行先！☕🏠',
          '今日去「{hostHome}」gathering 傾計，帶定八卦去！💬✨',
          '等我行過去「{hostHome}」同大家圍爐吹下水～ 🐰☕',
        ],
        welcomeLines: [
          '歡迎嚟我屋企！快啲坐低飲杯熱茶先～ ☕✨',
          '齊人啦齊人啦！今日一定要傾到唔捨得走！💬🏠',
          '茶壺啱啱泡好，大家隨便坐唔使客氣呀！🫖💛',
        ],
        farewellLines: [
          '今日吹水吹得好開心，下次再約過！☕👋',
          '多謝招待呀！返出去行下先，下次去我屋企坐～ 🏠✨',
          '傾到唔記得時間添，聽日再聚呀大家！🐰💕',
        ],
        exchanges: [
          {
            lines: [
              '{other}，你頭先喺廣場見到未？訓覺兔行行下差啲企喺度瞓著！😂',
              '哈哈我見到呀！仲有人見到佢偷偷哋想入人屋企張床瞓添！🛏️',
              '唔怪得今日{host}間屋咁暖，連我都想賴死唔走啦～ ☕✨',
            ],
            expressions: ['happy', 'happy', 'blush'],
          },
          {
            lines: [
              '{host}你間屋佈置得好靚好溫馨呀！點襯出嚟㗎？🏠✨',
              '係咪呀～ 我特登揀咗呢張地毯配窗邊陽光㗎！☀️',
              '下次我屋企裝修都要請教你呀{other}！💛',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              '話說今日個天咁靚，一陣散場要唔要一齊去坐摩天輪？🎡',
              '好提議呀{other}！順便去夜市買杯珍珠奶茶飲～ 🧋',
              '舉腳贊成！飲完呢杯花茶就出發！🐾✨',
            ],
            expressions: ['happy', 'happy', 'happy'],
          },
          {
            lines: [
              '呢壺熱茶好香呀，係紅蘿蔔蜜糖味定玫瑰花味？🫖🌸',
              '係我秘製嘅蜂蜜紅蘿蔔花茶！飲完毛毛會特別軟綿綿～ ✨',
              '哇怪不得{other}對耳仔今日睇落特別蓬鬆！🐰💕',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              '你哋覺唔覺得最近村入面啲BBQ越燒越香？🔥',
              '梗係啦，每次行過都被啲棉花糖同燒粟米香味吸引住！🌽🍢',
              '傾完計一陣不如順手去搶兩串食哈哈！😋',
            ],
            expressions: ['happy', 'happy', 'happy'],
          },
          {
            lines: [
              '有時幾隻兔仔聚埋一間屋靜靜哋傾下計，真係最幸福嘅事～ 💛',
              '同意！出面再熱鬧，都唔夠同朋友仔圍埋嘆茶咁治癒 ☕✨',
              '乾杯！祝兔仔王國日日都咁開心！🥂🐰',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
        ],
      },
      boardgame: {
        icon: '🎲',
        badgeText: '🎲 Boardgame中',
        shortTitle: 'Boardgame 大戰',
        doorStatusPrefix: '🎉 聚會中（玩 Boardgame 🎲）：',
        joinPrompt: '按 E 一齊玩 Boardgame 🎲',
        leavePrompt: '按 E 結束呢局離開 🐾',
        joinedStatus: '同班兔友激戰緊兔國大富翁，小心唔好踩中人哋塊地呀！🎲🔥',
        secondaryActionPrompt: '按 F / 點擊 擲骰仔 🎲',
        headingLines: [
          '去「{hostHome}」開 Boardgame 局啦！今日我一定要贏！🎲🔥',
          '「{hostHome}」組咗局玩大富翁，快啲過去霸位先！🏠🎲',
          '聽講「{hostHome}」有 Boardgame 玩，我帶定好運氣去！🍀✨',
        ],
        welcomeLines: [
          '棋盤擺好晒啦！各位選手請就座，開局！🎲🏠',
          '今日玩兔國大富翁，輸咗嗰個請飲珍珠奶茶呀！🧋😆',
          '嚟啦嚟啦，骰仔已經準備好，睇下邊個係兔國股神！🎲✨',
        ],
        farewellLines: [
          '呢局 Boardgame 太刺激啦！下次一定要復仇！🎲🔥',
          '哈哈好彩最後冇破產，下次再戰呀大家！😆👋',
          '玩到停唔到添，返去研究下必勝攻略先！🧠✨',
        ],
        boardGameRollLines: [
          '睇我神之右手——擲個大六出嚟！！🎲✨',
          '拜託唔好踩中{other}間豪華酒店呀… 擲！🙏🎲',
          '輪到我啦！行六步直接起屋！🏠🎲',
          '我個手氣今日無敵㗎，睇招！🎲🔥',
        ],
        boardGameReactLines: [
          '哇！真係擲中六點？！你係咪練過呀{other}！😲🎲',
          '哈哈中正我塊紅蘿蔔黃金地段！交租交租～ 💰😆',
          '唔好呀！！再中機會卡我就要破產啦！😱',
          '呢步棋行得好靚喎{other}，高手高手！👏✨',
          '輪到我抽卡——竟然係「全體兔仔派紅蘿蔔」卡！🥕🎉',
        ],
        exchanges: [
          {
            lines: [
              '等等{other}！你啱啱踩中我喺摩天輪隔離間大屋，承惠五條紅蘿蔔！🥕💰',
              '乜咁貴㗎？！可唔可以分期付款或者用棉花糖抵債呀？😭',
              '哈哈規則就係規則，唔好想賴賬呀！🎲😆',
            ],
            expressions: ['happy', 'surprised', 'happy'],
          },
          {
            lines: [
              '呢隻卡牌遊戲好燒腦呀，邊個偷偷留咗張「+4」喺手？👀🃏',
              '我冇呀我好乖㗎…（默默將張卡收埋啲）😇',
              '{other}你對耳仔郁得咁快，明顯係講緊大話啦！😂',
            ],
            expressions: ['surprised', 'blush', 'happy'],
          },
          {
            lines: [
              '如果下一鋪擲到雙數，我就買埋BBQ廣場塊地！🔥🎲',
              '你已經買咗半條村啦{other}，俾條生路大家行好唔好！😆',
              '呢啲叫眼光獨到！兔國地產大亨就係我！👑✨',
            ],
            expressions: ['happy', 'surprised', 'happy'],
          },
          {
            lines: [
              '喂{host}，你張機會卡寫住咩呀？點解你笑得咁奸嘅？😏',
              '寫住「每位玩家送你一塊紅蘿蔔餅」！多謝各位老細～ 🍪✨',
              '唔公平呀！！下鋪我要搶返頭位！🔥🎲',
            ],
            expressions: ['surprised', 'happy', 'angry'],
          },
          {
            lines: [
              '玩 Boardgame 最開心就係大家一齊嗌破產一齊笑！🎲💛',
              '係呀，贏輸唔重要，最緊要係{other}頭先個驚訝樣太好笑😂',
              '喂！快啲再開多局，今次我一定反杯！🔥',
            ],
            expressions: ['happy', 'happy', 'surprised'],
          },
        ],
      },
      tryOn: {
        icon: '👗',
        badgeText: '👗 試衫派對',
        shortTitle: '試衫扮靚派對',
        doorStatusPrefix: '🎉 聚會中（試衫派對 👗）：',
        joinPrompt: '按 E 一齊企鏡前試靚衫 👗',
        leavePrompt: '按 E 換返原本套衫 🐾',
        joinedStatus: '企喺全身鏡前試緊靚衫擺 Pose，班兔友拍晒手掌！👗✨',
        secondaryActionPrompt: '按 F / 點擊 換下一套試 👗',
        headingLines: [
          '去「{hostHome}」開試衫派對！聽講有好多靚衫試呀！👗✨',
          '約咗姊妹兄弟去「{hostHome}」襯下新造型！鏡前見～ 🪞💃',
          '今日去「{hostHome}」試新衫，一定要襯出全村最型Look！✨🏠',
        ],
        welcomeLines: [
          '衣架同大鏡都擺好晒啦！快啲揀件靚衫試下！👗🪞',
          '歡迎嚟私人時裝間！今日隨便試、隨便擺 Pose！✨💃',
          '我準備咗好多世界各地嘅靚衫，輪流試俾大家評分呀！🌟',
        ],
        farewellLines: [
          '試咗咁多套衫好過癮呀！下次再去衫檔掃貨！👗🛍️',
          '今日搵到好多穿搭靈感，多謝大家幫我俾意見！✨👋',
          '影咗好多靚 Pose，下次再一齊開造型派對呀！💃💕',
        ],
        tryOnModelLines: [
          '登登登櫈！呢套「{outfit}」點睇呀大家？👗✨',
          '轉個圈先～ 我著「{outfit}」係咪好有巨星氣場呢？💃🪞',
          '試下呢件「{outfit}」！好似專登為我度身訂造咁喎～ ✨',
          '各位評審請俾分！「{outfit}」襯唔襯我對耳仔呀？🐰💖',
        ],
        tryOnReactionLines: [
          '哇！！「{outfit}」超襯你呀{other}，即刻顯得耳仔特別修長！👏✨',
          '呢套太靚啦！直接可以上教堂紅地毯行 catwalk 啦！💃🌟',
          '100分滿分！轉多半個圈俾我睇下背面～ 😍🪞',
          '好有氣質呀{other}！一陣輪到我都想試下呢個風格！👗💕',
          '咦呢個配色好搶眼喎，企喺草地實係全場焦點！✨👏',
        ],
        exchanges: [
          {
            lines: [
              '喺屋企同朋友一齊試衫真係好玩過自己一個照鏡好多！🪞✨',
              '梗係啦，有{other}同大家幫手俾意見，點襯都唔會失手！👗',
              '下一位快啲上場啦，我要幫你影時尚大片！📸💃',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              '{host}你個衣櫃點解收埋咁多民族服同華麗禮服嘅？😮✨',
              '哈哈平時行 Say my name 衫檔儲落㗎嘛，今日特登拎出嚟同大家開心share！🛍️',
              '太大方啦！我每件都想試一次呀！🤩👗',
            ],
            expressions: ['surprised', 'happy', 'happy'],
          },
          {
            lines: [
              '原來試衫都可以咁減壓，換完新衫成隻兔心情都靚晒！💖',
              '係咪呢{other}～ 著起靚衫連行路都會自動行貓步！💃✨',
              '一陣行出街大家會唔會認唔出我哋呀哈哈！😆',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
        ],
      },
      snacks: {
        icon: '🧁',
        badgeText: '🧁 甜品派對',
        shortTitle: '甜品零食派對',
        doorStatusPrefix: '🎉 聚會中（開甜品派對 🧁）：',
        joinPrompt: '按 E 一齊食甜品零食 🧁',
        leavePrompt: '按 E 食飽起身 🐾',
        joinedStatus: '同班兔友圍住食士多啤梨蛋糕同紅蘿蔔餅，超滿足～ 🧁🍓',
        headingLines: [
          '聽講「{hostHome}」開甜品派對！我個肚已經準備好啦！🧁😋',
          '去「{hostHome}」食蛋糕零食 gathering，唔可以遲到！🍓🏠',
          '聞到香味啦！快啲去「{hostHome}」搶頭啖士多啤梨蛋糕！🎂✨',
        ],
        welcomeLines: [
          '蛋糕同零食全部擺上枱啦！大家唔使客氣，開餐！🎂🧁',
          '新鮮出爐紅蘿蔔批同士多啤梨蛋糕，任食唔嬲呀！🍓✨',
          '開派對點可以冇甜品呢～ 快啲坐低一齊食！😋🏠',
        ],
        farewellLines: [
          '食到個肚圓碌碌啦～ 多謝款待！🧁😋',
          '啲士多啤梨蛋糕太好食啦，下次帶我自己焗嘅餅嚟交換！🍪👋',
          '超滿足嘅甜品聚會，出去散下步消消滯先！🐾✨',
        ],
        exchanges: [
          {
            lines: [
              '呢嚿士多啤梨蛋糕啲忌廉好滑呀！入口即溶～ 🍓🎂',
              '快啲食呀{other}，陣間俾大B見到一啖清晒㗎啦哈哈！😋',
              '唔准搶！粒最大嘅士多啤梨我一早睇中咗㗎！👀🍓',
            ],
            expressions: ['happy', 'happy', 'surprised'],
          },
          {
            lines: [
              '咔嚓咔嚓～ 呢碗紅蘿蔔脆片越食越上癮喎！🥕✨',
              '配埋呢杯蜜桃果汁真係絕配！{host}你太識揀零食啦！🍹💛',
              '大家鍾意就食多啲啦，廚房仲有一大盒！🧁🏠',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              '食甜品真係會令人即刻變開心，煩惱全消！🧁💕',
              '同意{other}！尤其係同成班兔友圍埋一齊分享，好食十倍！🐰✨',
              '為咗呢餐，我聽日先再諗減肥嘅事哈哈！😆🎂',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
        ],
      },
      hotpot: {
        icon: '🍲',
        badgeText: '🍲 打邊爐中',
        shortTitle: '打邊爐派對',
        doorStatusPrefix: '🎉 聚會中（打邊爐 🍲）：',
        joinPrompt: '按 E 一齊圍爐打邊爐 🍲',
        leavePrompt: '按 E 食飽離開個爐 🐾',
        joinedStatus: '圍住滾燙鴛鴦鍋狂淥肥牛同牛丸，香到成間屋都係味～ 🍲🔥',
        secondaryActionPrompt: '按 F / 點擊 淥肥牛加料 🍲',
        headingLines: [
          '今晚去「{hostHome}」打邊爐！我帶埋特濃沙爹醬去！🍲🔥',
          '「{hostHome}」開鴛鴦鍋打邊爐呀，快啲去霸個近爐靚位！🥩🏠',
          '聞到陣麻辣湯底香味啦！衝去「{hostHome}」開餐！🌶️✨',
        ],
        welcomeLines: [
          '鴛鴦鍋滾起啦！一邊麻辣一邊蕃茄豚骨，快啲落料！🍲🔥',
          '肥牛、響鈴、手打牛丸全部準備好！大家唔使客氣，開淥！🥩✨',
          '歡迎嚟打邊爐！記得響鈴淥三秒就夠，唔好煮淋呀！😋🏠',
        ],
        farewellLines: [
          '打完邊爐成身暖笠笠，仲有陣好香嘅火鍋味添！🍲👋',
          '啲手打牛丸彈牙到不得了，下次再約過一齊淥！🥩✨',
          '食到扶牆走啦哈哈～ 多謝招待！🐰💛',
        ],
        actionLines: [
          '落一碟雪花肥牛！三、二、一，啱啱熟最嫩滑！🥩🔥',
          '響鈴落湯數三秒即夾，半脆半吸湯先係王道！✨🍲',
          '加多幾粒手打彈牙牛丸同芝士腸入鍋先！🍢😋',
          '幫大家落埋啲甜粟米同生菜清一清油膩～ 🌽🥬',
        ],
        actionReactLines: [
          '喂{other}！嗰嚿肥牛我盯咗好耐㗎，留返塊俾我呀！😂🥩',
          '嘩呢鍋湯越滾越香！{other}你手勢真係專業打邊爐達人！👏🍲',
          '辣到我對耳仔都紅晒啦！快啲遞杯凍竹蔗茅根俾我！🌶️😆',
          '唔該晒{other}！幫我撈埋粒魚蛋上嚟呀～ 😋✨',
        ],
        exchanges: [
          {
            lines: [
              '打邊爐最講究個混醬！蒜蓉、蔥花、豉油加少少辣椒仔先係靈魂！🌶️🥣',
              '錯啦{other}！加兩匙花生醬同沙爹醬先係無敵配搭！😋',
              '唔使拗啦，兩碗都撈晒，一邊點一款咪得囉哈哈！🍲✨',
            ],
            expressions: ['happy', 'surprised', 'happy'],
          },
          {
            lines: [
              '等等！我頭先落嗰粒芝士竹輪去咗邊呀？！👀🍲',
              '（嚼嚼嚼）咦… 我以為係無主孤魂咪幫你消滅咗囉～ 😇',
              '{other}！！罰你幫我淥三塊肥牛賠罪！😂🔥',
            ],
            expressions: ['surprised', 'blush', 'angry'],
          },
          {
            lines: [
              '{host}你個蕃茄紅蘿蔔湯底好鮮甜呀，飲兩碗都唔夠！🍅🥕',
              '梗係啦，我朝早就開始慢慢熬㗎，仲特登加咗村口鮮甜粟米！🌽✨',
              '簡直好飲過五星級餐廳，下次一定要教我整！💛🍲',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
        ],
      },
      mahjong: {
        icon: '🀄',
        badgeText: '🀄 打麻雀中',
        shortTitle: '雀局打麻雀',
        doorStatusPrefix: '🎉 聚會中（開枱打麻雀 🀄）：',
        joinPrompt: '按 E 上枱開雀局 🀄',
        leavePrompt: '按 E 散枱起身 🐾',
        joinedStatus: '同班兔友劈啪劈啪砌緊麻雀，手氣旺到隨時自摸食糊！🀄✨',
        secondaryActionPrompt: '按 F / 點擊 摸牌打出 🀄',
        headingLines: [
          '「{hostHome}」三缺一開雀局！我即刻飛奔過去頂上！🀄🔥',
          '去「{hostHome}」打返八圈麻雀！今日一定要食鋪大三元！🏠🀄',
          '聽講「{hostHome}」開枱啦，帶定好運氣去摸牌！🍀✨',
        ],
        welcomeLines: [
          '牌砌好晒啦！各位雀神請入座，東風東局開始！🀄🏠',
          '齊腳啦齊腳啦！今日打紅蘿蔔籌碼，唔准走數呀！🥕😆',
          '開枱開枱！洗牌聲一響，全村最開心就係呢度！🀄✨',
        ],
        farewellLines: [
          '今日呢八圈打得好過癮，聽日再戰過！🀄👋',
          '哈哈多謝各位雀友手下留情，贏咗幾條紅蘿蔔返屋企！🥕✨',
          '打完麻雀個腦特別醒神，下次我做莊！🐰🔥',
        ],
        actionLines: [
          '啪！打隻「紅中」！邊個要就儘管碰呀！🀄🔥',
          '摸牌手感好滑… 嘩！自摸清一色！俾錢俾錢～ ✨🀄',
          '碰！！「發財」歸我啦，聽緊叫糊唔好亂打呀！😎🀄',
          '呢隻「白板」應該好安全掛… 輕輕打出去先！🙏🀄',
        ],
        actionReactLines: [
          '截糊！！{other}你啱啱出銃俾我啦！哈哈多謝晒！😆🀄',
          '唔好呀！！我爭一隻就食大四喜㗎啦{other}！😱',
          '哇{other}你今日係咪食咗幸運草，連莊三鋪都仲自摸？！😲✨',
          '好險好險，頭先差啲就忍唔住打你想要嗰隻牌！😅👏',
        ],
        exchanges: [
          {
            lines: [
              '咦{other}，你摸完牌笑到對耳仔都企直晒，係咪叫緊大牌呀？👀🀄',
              '邊有呀～ 我啲牌爛到喊呀，隨便打下啫… 😇',
              '信你一成雙目失明！大家睇緊佢，千祈唔好打萬子！😂',
            ],
            expressions: ['surprised', 'blush', 'happy'],
          },
          {
            lines: [
              '碰完再槓！再槓上開花！{host}你張雀枱係咪有魔法㗎？✨🀄',
              '哈哈我張翡翠麻雀枱專旺屋主同好朋友㗎嘛！💚🏠',
              '唔公平呀，輪到我轉下運，我要搬張凳轉個風水方向！😆',
            ],
            expressions: ['happy', 'blush', 'surprised'],
          },
          {
            lines: [
              '最鍾意聽麻雀牌劈啪劈啪撞埋一齊嘅聲音，超治癒～ 🀄💛',
              '係呀，一邊打牌一邊講下笑，輸咗紅蘿蔔都一樣咁開心！🥕✨',
              '快啲洗牌開下一局，今次我要一鋪反敗為勝！🔥',
            ],
            expressions: ['happy', 'happy', 'happy'],
          },
        ],
      },
      karaoke: {
        icon: '🎤',
        badgeText: '🎤 屋企唱K',
        shortTitle: '屋企唱K派對',
        doorStatusPrefix: '🎉 聚會中（屋企唱K 🎤）：',
        joinPrompt: '按 E 上台拎咪唱K 🎤',
        leavePrompt: '按 E 交返支咪落台 🐾',
        joinedStatus: '企喺閃閃舞台燈下拎咪高歌，成班兔友揮手做粉絲應援！🎤✨',
        secondaryActionPrompt: '按 F / 點擊 切歌飆高音 🎤',
        headingLines: [
          '去「{hostHome}」開唱K派對！今日我要做兔國歌王！🎤✨',
          '「{hostHome}」裝好晒霓虹波同K歌機啦，快啲去點歌！🎶🏠',
          '已經開好聲啦！衝去「{hostHome}」唱返首高音金曲！🎵🔥',
        ],
        welcomeLines: [
          '咪高峰試好音啦！點歌單擺晒喺度，邊個搶頭炷香先？🎤✨',
          '歡迎嚟兔國私人K房！今晚盡情飆高音唔怕嘈到人！🎶🏠',
          '閃燈開好啦！大家揮起雙手幫台上歌星打氣呀！🌟💃',
        ],
        farewellLines: [
          '唱到把聲都沙晒但係超減壓！下次再一齊開演唱會！🎤👋',
          '頭先首大合唱真係好聽過唱片，多謝大家捧場！🎶💕',
          'Encore 留返下次啦！返屋企飲杯蜜糖水潤下喉先～ 🍯✨',
        ],
        actionLines: [
          '「兔仔王國～ 閃耀星空下～♪」大家一齊拍手呀！！🎤✨',
          '切歌！下一首係超燃搖滾金曲《極速紅蘿蔔》！！🎸🔥',
          '呢段高音我準備好啦——「啦啦啦啦啦——！！🎶🌟」',
          '點返首溫柔情歌《摩天輪下的星光》，送俾在座各位兔友～ 🎡💖',
        ],
        actionReactLines: [
          '嘩！！{other}你把聲靚到可以出唱片啦！Encore！！👏🎤',
          '呢個高音直衝雲霄！我對耳仔都震到起雞皮啦！🤩🎶',
          '全場揮手應援！！{other}我係你頭號忠實粉絲呀！！✨💖',
          '好聽到我想即刻幫你伴舞！下一首我哋一齊合唱啦！💃🎵',
        ],
        exchanges: [
          {
            lines: [
              '邊個一口氣插咗六首歌喺點歌清單頭位呀？！👀🎤',
              '嘿嘿唔小心手快撳多咗幾下嘛，每首都係經典金曲嚟㗎！🎶😇',
              '好啦原諒你{other}，不過副歌一定要分半支咪俾大家一齊唱！😂✨',
            ],
            expressions: ['surprised', 'blush', 'happy'],
          },
          {
            lines: [
              '{host}你盞旋轉迪斯可燈波好有氣氛呀，好似真係去咗紅館開騷！🌟🎤',
              '哈哈特登掛上去㗎！等每隻兔仔企上嚟都覺得自己係超級巨星！✨',
              '今晚全場大合唱肯定會成為村莊傳說！🎵💛',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              '唱K最爽就係唔使理唱得準唔準，最緊要夠投入夠熱血！🔥🎤',
              '同意{other}！一齊嗌爆副歌嗰下咩壓力都飛走晒！🎶😆',
              '嚟啦嚟啦，下一首全員大合唱預備！3、2、1！🌟',
            ],
            expressions: ['happy', 'happy', 'happy'],
          },
        ],
      },
      movie: {
        icon: '🎬',
        badgeText: '🎬 屋企睇戲',
        shortTitle: '家庭影院之夜',
        doorStatusPrefix: '🎉 聚會中（家庭影院睇戲 🎬）：',
        joinPrompt: '按 E 坐低食爆谷睇戲 🎬',
        leavePrompt: '按 E 起身離座 🐾',
        joinedStatus: '同班兔友攬住大桶焦糖爆谷睇投影大銀幕，超寫意～ 🎬🍿',
        secondaryActionPrompt: '按 F / 點擊 轉睇下一套戲 🎬',
        headingLines: [
          '「{hostHome}」開家庭影院放映會！快啲去拎焦糖爆谷！🎬🍿',
          '去「{hostHome}」睇大銀幕電影，聽講今晚播動作大片！🏠🎥',
          '帶定軟綿綿咕𠱸去「{hostHome}」煲戲啦～ 🎬✨',
        ],
        welcomeLines: [
          '投影機對好焦啦！焦糖爆谷同汽水放晒前面，好戲開場！🎬🍿',
          '歡迎光臨兔國私人戲院！請各位觀眾就座，唔准劇透呀！🎥✨',
          '燈光暗少少、銀幕亮起嚟，一齊享受電影之夜啦！🌟🏠',
        ],
        farewellLines: [
          '套戲個結局好精彩呀！行返出去再慢慢討論劇情！🎬👋',
          '爆谷食晒、好戲睇完，今晚真係超滿足～ 🍿✨',
          '下次放映會我要推薦一套超爆笑喜劇！😆🎥',
        ],
        actionLines: [
          '轉台！睇下呢套《功夫兔俠大戰臭臭怪》——超燃打鬥場面！🥋🎬',
          '換套太空科幻片《星際紅蘿蔔號》，畫面好震撼呀！🚀🥕',
          '轉去溫馨愛情片《摩天輪之戀》，準備定紙巾感動下～ 🎡💖',
          '重播經典喜劇《訓覺兔夢遊仙境》，睇幾多次都笑到肚痛！😂🎬',
        ],
        actionReactLines: [
          '嘩！！呢幕特技好勁呀！{other}快啲遞桶爆谷過嚟！🍿😲',
          '唔好劇透呀{other}！我未睇過呢套㗎，好緊張呀！！👀🎬',
          '嗚嗚呢段好感動呀，個主角對耳仔垂落嚟嗰下我忍唔住啦～ 🥺💖',
          '哈哈呢套揀得太正啦{other}！全場笑到停唔到！😆👏',
        ],
        exchanges: [
          {
            lines: [
              '噓～ 好戲開始啦！不過焦糖爆谷好脆，我盡量細聲啲咬… 🍿🤫',
              '咔嚓咔嚓——哈哈{other}你咬爆谷大聲過電影配樂啦！😂',
              '邊個叫{host}焗啲焦糖爆谷咁香脆喎，完全停唔到口！😋🎬',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
          {
            lines: [
              '咦主角行入去條暗巷會唔會有伏筆呀？我好緊張呀！😲🎥',
              '放心啦，睇佢戴住條紅領巾就知一陣會使出無敵兔仔飛踢！🥋✨',
              '哇真係俾你估中咗！{other}你簡直係兔國影評人！👏🎬',
            ],
            expressions: ['surprised', 'happy', 'happy'],
          },
          {
            lines: [
              '同成班朋友窩喺屋企睇投影戲，真係比去大戲院仲舒服！🎬💛',
              '係呀，想笑就大聲笑、想轉戲就即刻轉，仲有無限續桶爆谷！🍿✨',
              '下次一定要搞個通宵馬拉松放映會！🐰🌙',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
        ],
      },
    },
  },
  en: {
    hudPillPrefix: 'Gathering',
    hudPillTooltip: 'Click to visit the gathering house',
    arrivalToast: (homeName, activityTitle, icon) =>
      `Arrived at ${homeName} for ${activityTitle}! Step inside to join~ ${icon}✨`,
    gossipExchanges: [
      {
        targetId: 'barnaby',
        lines: [
          'Okay don’t tell anyone, but Giant B swears he’s "just fluffy"—yet the blue Aygo practically sank when he hopped in! 😂',
          'Haha keep your voice down, {other}! He guards that office chair like a royal throne too! 🪑',
          'Still, his giant plush belly is basically the coziest winter heater in the village~ 🤭✨',
        ],
        expressions: ['blush', 'happy', 'happy'],
      },
      {
        targetId: 'bluebell',
        lines: [
          'Did you hear? Sleepy snuck into a neighbor’s bed AGAIN yesterday and got chased right out the door! 😱🛏️',
          'That bunny can fall asleep standing up AND sleepwalk-steal gifts! Total menace! 😂',
          'Good thing he isn’t at {host}’s place today or your bed would already be occupied! 💤👀',
        ],
        expressions: ['surprised', 'angry', 'blush'],
      },
      {
        targetId: 'willow',
        lines: [
          'I just saw Silly trip over completely flat grass in the plaza and do two full plushie somersaults! 🤣',
          'Classic Silly! Last time he helped tidy the Christmas stall, he dropped two boxes for every one he picked up! 🙈',
          'Shhh—he’s a total klutz, but honestly it’s kinda adorable… just don’t let him catch us laughing! 🤭💛',
        ],
        expressions: ['happy', 'surprised', 'blush'],
      },
      {
        targetId: 'velvet',
        lines: [
          'Ever notice how Velvet acts super cool and mysterious, then sneaks behind the stalls for a secret smoke break? 👀🚬',
          'YES {other}! The second anyone walks by, she strikes a dramatic pose pretending she’s "admiring the clouds"! 😏',
          'Haha even the coolest bunny in the village has goofy habits—we should tease her next time! 🤭✨',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        targetId: 'chloe',
        lines: [
          'Say My Name’s clothes are gorgeous, sure, but she hypes every scarf like it’s Paris Fashion Week! 👗😆',
          'Tell me about it, {other}! I glanced at one dress and she nearly shoved me onto a red carpet! 💃',
          'Okay fine, her styling IS fire—no wonder we all complain and still shop there every week! 🛍️',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        targetId: 'bride',
        lines: [
          'Bride B and Groom B are so lovey-dovey my eyes need sunglasses whenever they walk past! 📸😎',
          'Right, {other}?! Chapel photos, Ferris wheel photos—they stop for a photoshoot every ten hops! 🕶️😂',
          'Thank goodness it’s peaceful in here—nobody’s making us hold their bouquet right now! 🤭💛',
        ],
        expressions: ['angry', 'happy', 'blush'],
      },
      {
        targetId: 'groom',
        lines: [
          'Groom B wears that tuxedo EVERYWHERE—I swear he refuses to take his bow tie off even in the bath! 🎀😂',
          'Haha {other}, he told me he practices wedding vows in his sleep! Way too cheesy for my ears! 🙈',
          'Still, he treats Bride B like royalty… gotta say one nice thing after roasting him! 💕',
        ],
        expressions: ['happy', 'surprised', 'blush'],
      },
      {
        targetId: 'ribbonWhite',
        lines: [
          'White Chubby-Legs insisted his legs aren’t thick—they’re "100% explosive kung-fu muscle"! 😂🦵',
          'Haha when both Chubby-Legs sprint past together, I swear the ground actually rumbles, {other}! 🏃‍♂️',
          'Shhh! If they overhear us they’ll drag us to the boxing gym for sparring! 😱🤭',
        ],
        expressions: ['happy', 'surprised', 'blush'],
      },
      {
        targetId: 'ribbonTan',
        lines: [
          'I can never tell if Brown Chubby-Legs is training or chasing snacks—he sprints like he’s late for a train! 😆',
          'And he bragged about his high kick so much he nearly whacked a lamppost last week! 🤣',
          'Don’t tell him I spilled that, {other}, or his ears will steam with outrage! 🤫✨',
        ],
        expressions: ['blush', 'happy', 'surprised'],
      },
      {
        targetId: 'heartie',
        lines: [
          'Big B is SO dramatic! Proposing on the Ferris wheel, waving a wrench around like the village chief engineer! 🔧😂',
          'And the moment BBQ food hits the grill, he moves faster than the sports car—whole marshmallow gone in one bite! 🍢',
          'Okay, he DOES fix every broken lamp… even if they still lean slightly crooked afterward! 🤭',
        ],
        expressions: ['surprised', 'happy', 'blush'],
      },
      {
        targetId: 'peachy',
        lines: [
          'Big B #2 claims to have a "tiny appetite", yet I caught them downing two boba teas and three carrot pies! 🧋👀',
          'No wonder party cupcakes vanish in five seconds flat, {other}! We found the culprit! 😲🧁',
          'Next snack party we’re hiding the best cake slice in the kitchen first! 🤫😆',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        targetId: 'poppy',
        lines: [
          'Poppy spends thirty minutes picking a handbag just to walk five steps to the plaza! 👜✨',
          'I asked what’s even inside and she proudly said: "Pure elegance and three carrot candies!" 😂',
          'Good thing she’s not here right now or we’d be sitting through a fashion lecture! 🤭',
        ],
        expressions: ['blush', 'happy', 'happy'],
      },
      {
        targetId: 'noel',
        lines: [
          'Noel is unstoppable—blazing summer sun or winter snow, she’s out there in a Santa hat serving piping-hot mulled wine! 🎄🍷',
          'Haha {other}, I walked past on a scorching afternoon and she still offered me a steaming spiced mug! 🥵😂',
          'Still tastes amazing though—she’s got me thinking Christmas is tomorrow every single week! 🎅',
        ],
        expressions: ['surprised', 'happy', 'blush'],
      },
      {
        targetId: 'clover',
        lines: [
          'Muzui walks around with that totally blank poker face—do you think nothing’s going on in there? 👀',
          'No way, {other}! Muzui is silently roasting EVERY bunny in the village behind that deadpan stare! 😂',
          'Next time you see Muzui staring quietly, guaranteed they’re grading our outfits out of ten! 🤭📝',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        targetId: 'plum',
        lines: [
          'Snowy is SUCH a neat freak! One speck of grass touched her paw and she brushed her fur for ten minutes straight! ❄️😂',
          'That explains why she tiptoes over dirt paths like a ballerina, {other}! 🩰',
          'Gotta admit though, her fur gleams so bright it makes mine look dusty by comparison! 😆',
        ],
        expressions: ['happy', 'surprised', 'blush'],
      },
      {
        targetId: 'aiba',
        lines: [
          'I walked past Aiba-tu’s house and caught him doing an hour of air guitar in the mirror with fake crowd cheers! 🎸😂',
          'Haha no wonder his Band Show moves are so slick, {other}—he’s a total rockstar diva in private! 🤘',
          'Shhh! Protect his idol image—never tell him we heard his secret mirror concert! 🤫✨',
        ],
        expressions: ['blush', 'happy', 'surprised'],
      },
      {
        targetId: 'founderWang',
        lines: [
          'Want a horror story? Someone actually ate Pak Yin’s mystery cooking—their face twisted into modern art! 😱🍳',
          'Don’t even remind me, {other}! You can smell that kitchen from across the plaza—instant nose-pinch! 🤢💨',
          'Hanging out at {host}’s place is SO much safer—zero culinary danger here! 😂',
        ],
        expressions: ['surprised', 'angry', 'happy'],
      },
      {
        targetId: 'founderLeung',
        lines: [
          'Saw Man Sim send an unruly stall flying with a single kung-fu kick on patrol—my ears nearly folded flat! 🥋😲',
          'For real, {other}! All smiles one second, total martial-arts boss the next—even Big B behaves around her! 😂',
          'Definitely safest to spill our village tea indoors where nobody’s breaking any rules! 🤫🏠',
        ],
        expressions: ['surprised', 'blush', 'happy'],
      },
      // --- Dynamic general gossip targeting ANY absent rabbit ({target})! ---
      {
        lines: [
          'Psst, {other}… I caught {target} taking twenty dramatic selfies under the Ferris wheel yesterday! 📸🤭',
          'No way!! {target} always pretends to be super chill—secretly a total camera hog! 😲',
          'Shhh don’t say a word, or {target}’s ears will blush bright pink! 😂✨',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        lines: [
          'Have you noticed {target} strutting extra proudly lately? Bet they found a secret treasure chest! 👀✨',
          'Ooh maybe, {other}! I also saw {target} whispering secrets to the pond ducks for ten minutes straight! 🦆',
          'Haha next time we bump into {target}, we’re demanding the full story! 😏',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        lines: [
          'I need to vent! At the last BBQ, {target} swore they weren’t hungry—then inhaled FOUR grilled corns! 🌽😤',
          'Seriously, {other}?! No wonder the grill was completely empty by the time I got there! 😱',
          'Next BBQ we’re assigning someone to guard the skewers from {target}! 😂🔥',
        ],
        expressions: ['angry', 'surprised', 'happy'],
      },
      {
        lines: [
          'Have you ever heard {target} singing in the shower? So off-key even the pond ducks paddled away! 🚿😂',
          'Haha poor {target}! Though honestly the sheer confidence makes it kind of legendary~ 🎶🤭',
          'Just try not to burst out laughing next time we see {target} outside, {other}! 😆',
        ],
        expressions: ['happy', 'blush', 'happy'],
      },
      {
        lines: [
          'Last time {target} lost a game, they blamed it on "strong wind ruining their luck"! 🌬️😂',
          'Strong wind… INDOORS?! {target} has the wildest excuses in the entire kingdom! 🤣',
          'Haha we’ll invite {target} next round just to hear what excuse comes out next! 🤭',
        ],
        expressions: ['surprised', 'happy', 'blush'],
      },
      {
        lines: [
          'I waved at {target} earlier and they walked right past—too busy fixing their ears in a shop window! 🪞😤',
          'Haha classic {target}! Acting like a VIP celebrity on a casual Tuesday! 😂',
          'Next time we spot {target}, let’s dramatically pretend not to notice them back! 😏✨',
        ],
        expressions: ['angry', 'happy', 'blush'],
      },
      {
        lines: [
          'Hot village tea! Word is {target} hides a giant stash of carrot crisps under their bed and never shares! 🥕👀',
          'Whoa! {target} always snacks on OUR treats while hoarding a secret vault?! 😲',
          'After this hangout, let’s pay a surprise "friendly visit" to {target}’s front door! 😈🏠',
        ],
        expressions: ['blush', 'surprised', 'happy'],
      },
      {
        lines: [
          'I swear {target} secretly squeezes their eyes shut at the top of the Ferris wheel! 🎡🤭',
          'And then hops off bragging "Pfft, barely even high at all!" 😂',
          'Good thing {target} isn’t in this room—if we exposed that, they’d melt from embarrassment! 🙈',
        ],
        expressions: ['blush', 'happy', 'happy'],
      },
    ],
    activities: {
      chat: {
        icon: '☕',
        badgeText: '☕ Tea & Chat',
        shortTitle: 'Cozy Tea & Chat',
        doorStatusPrefix: '🎉 Gathering (Tea & Chat ☕): ',
        joinPrompt: 'Press E — Join the Tea & Chat ☕',
        leavePrompt: 'Press E — Stand Up 🐾',
        joinedStatus: 'Sipping warm tea and trading cozy village stories with friends~ ☕💬',
        headingLines: [
          'Heading to {hostHome} for tea and village gossip! ☕🏠',
          'Friends are gathering at {hostHome} to chat—count me in! 💬✨',
          'On my way to {hostHome} for a cozy hangout~ 🐰☕',
        ],
        welcomeLines: [
          'Welcome in, everyone! Grab a cushion and a warm cup of tea~ ☕✨',
          'The whole crew is here! Let’s catch up properly! 💬🏠',
          'Fresh pot of honey-carrot tea is ready—make yourselves at home! 🫖💛',
        ],
        farewellLines: [
          'Such a cozy chat today—let’s do this again soon! ☕👋',
          'Thanks for hosting! Next hangout is at my place~ 🏠✨',
          'Lost track of time chatting with you all! See you outside! 🐰💕',
        ],
        exchanges: [
          {
            lines: [
              '{other}, did you see Sleepy Bunny almost fall asleep standing in the plaza?! 😂',
              'Haha yes! And someone caught him sneaking toward a neighbor’s bed again! 🛏️',
              'Honestly {host}’s room is so cozy I barely want to leave either~ ☕✨',
            ],
            expressions: ['happy', 'happy', 'blush'],
          },
          {
            lines: [
              '{host}, your house decor is SO cute! Where did you get the inspiration? 🏠✨',
              'Aww thanks~ I matched this rug with the afternoon sunlight! ☀️',
              'Next time I redecorate I’m definitely asking {other} and you for tips! 💛',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              'The sky is gorgeous today—anyone up for the Ferris wheel after this? 🎡',
              'Count me in, {other}! Let’s grab boba tea on the way too~ 🧋',
              'All paws up! One last sip of tea and we roll! 🐾✨',
            ],
            expressions: ['happy', 'happy', 'happy'],
          },
          {
            lines: [
              'Nothing beats crowding into a cozy room and chatting with friends~ 💛',
              'So true! The whole village is fun, but tea nights hit different ☕✨',
              'Cheers to Rabbit Kingdom! 🥂🐰',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
        ],
      },
      boardgame: {
        icon: '🎲',
        badgeText: '🎲 Board Games',
        shortTitle: 'Board Game Night',
        doorStatusPrefix: '🎉 Gathering (Board Game Night 🎲): ',
        joinPrompt: 'Press E — Join the Board Game 🎲',
        leavePrompt: 'Press E — Leave Table 🐾',
        joinedStatus: 'Playing Rabbit Kingdom Monopoly with friends—watch out for rent! 🎲🔥',
        secondaryActionPrompt: 'Press F / Click — Roll Dice 🎲',
        headingLines: [
          'Board game night at {hostHome}! I’m winning tonight! 🎲🔥',
          'Heading to {hostHome} to claim the best seat at the game table! 🏠🎲',
          'Bringing my luckiest paws to {hostHome} for board games! 🍀✨',
        ],
        welcomeLines: [
          'Board’s all set! Pick your bunny meeple and let’s roll! 🎲🏠',
          'Rabbit Kingdom Monopoly time—last place buys everyone boba! 🧋😆',
          'Dice are hot! Let’s see who becomes the village tycoon today! 🎲✨',
        ],
        farewellLines: [
          'What a wild game! I demand a rematch next time! 🎲🔥',
          'Phew, survived without going bankrupt—GG everyone! 😆👋',
          'That was way too fun! Going home to study new strategies! 🧠✨',
        ],
        boardGameRollLines: [
          'Come on lucky paws—give me a double six!! 🎲✨',
          'Please skip {other}’s luxury hotel… rolling! 🙏🎲',
          'My turn! Six spaces straight to victory! 🏠🎲',
          'Watch this legendary dice roll! 🎲🔥',
        ],
        boardGameReactLines: [
          'Whoa! Another six?! {other}, are those dice loaded?! 😲🎲',
          'Haha right onto my golden carrot avenue! Pay up~ 💰😆',
          'Nooo!! One more Chance card and I’m totally broke! 😱',
          'Smooth move, {other}! Didn’t see that coming! 👏✨',
          'Ooh! Chance card says "Free carrots for every bunny!" 🥕🎉',
        ],
        exchanges: [
          {
            lines: [
              'Hold it, {other}! You landed on my Ferris-Wheel suite—five carrots rent! 🥕💰',
              'Five whole carrots?! Do you accept marshmallows as collateral? 😭',
              'Haha rules are rules—pay the bunny landlord! 🎲😆',
            ],
            expressions: ['happy', 'surprised', 'happy'],
          },
          {
            lines: [
              'Wait… who’s secretly holding a Draw +4 card right now? 👀🃏',
              'Not me, I’m completely innocent… (hides cards behind ears) 😇',
              '{other}, your ears twitch every time you bluff! 😂',
            ],
            expressions: ['surprised', 'blush', 'happy'],
          },
          {
            lines: [
              'Hey {host}, what did your Chance card say? Why are you grinning like that? 😏',
              '"Every player owes you one carrot biscuit!" Thank you kindly~ 🍪✨',
              'No fair!! I’m taking the lead next turn! 🔥🎲',
            ],
            expressions: ['surprised', 'happy', 'angry'],
          },
          {
            lines: [
              'Board game nights are the best when everyone is laughing and groaning! 🎲💛',
              'Totally! {other}’s face on that last roll was priceless 😂',
              'Shuffle the deck—one more round! 🔥',
            ],
            expressions: ['happy', 'happy', 'surprised'],
          },
        ],
      },
      tryOn: {
        icon: '👗',
        badgeText: '👗 Try-On Party',
        shortTitle: 'Outfit Try-On Party',
        doorStatusPrefix: '🎉 Gathering (Outfit Try-On 👗): ',
        joinPrompt: 'Press E — Try On Outfits Together 👗',
        leavePrompt: 'Press E — Change Back 🐾',
        joinedStatus: 'Modeling fabulous outfits by the full-length mirror while friends cheer! 👗✨',
        secondaryActionPrompt: 'Press F / Click — Try Next Outfit 👗',
        headingLines: [
          'Outfit try-on party at {hostHome}! Time to get glam! 👗✨',
          'Heading to {hostHome} to test new looks with friends! 🪞💃',
          'Fashion hangout at {hostHome}—let’s find our cutest outfits! ✨🏠',
        ],
        welcomeLines: [
          'Clothing rack and mirror are ready! Pick a look and strike a pose! 👗🪞',
          'Welcome to our private style studio—try on anything you like! ✨💃',
          'Brought out my whole world-costume collection—runway time! 🌟',
        ],
        farewellLines: [
          'Trying on outfits together was SO much fun! 👗🛍️',
          'Got tons of styling ideas—thanks for the fashion advice! ✨👋',
          'Best dress-up party ever! Let’s do another soon! 💃💕',
        ],
        tryOnModelLines: [
          'Ta-da! How does "{outfit}" look on me, everyone? 👗✨',
          'Little twirl~ "{outfit}" is giving main-character energy, right? 💃🪞',
          'Trying on "{outfit}"! Feels custom-tailored for my fluff~ ✨',
          'Judges, give me a score! Does "{outfit}" match my ears? 🐰💖',
        ],
        tryOnReactionLines: [
          'Whoa!! "{outfit}" looks stunning on you, {other}! 10/10! 👏✨',
          'Iconic!! Take that look straight to the red carpet! 💃🌟',
          'Do another spin so we can see the back~ 😍🪞',
          'So stylish, {other}! I’m trying something like that next! 👗💕',
          'Those colors pop so much—total village trendsetter! ✨👏',
        ],
        exchanges: [
          {
            lines: [
              'Trying on outfits with friends is ten times more fun than solo mirror checks! 🪞✨',
              'Right? With {other} hyping every look, everything feels runway-ready! 👗',
              'Who’s up next at the mirror? I’m ready to cheer! 📸💃',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              '{host}, how do you have so many gorgeous outfits tucked away?! 😮✨',
              'Haha lots of trips to Say My Name’s boutique—happy to share with everyone! 🛍️',
              'Best host ever! I want to try every single hanger! 🤩👗',
            ],
            expressions: ['surprised', 'happy', 'happy'],
          },
          {
            lines: [
              'Instant mood boost whenever a cute outfit clicks! 💖',
              'So true, {other}~ Makes you wanna strut everywhere! 💃✨',
              'Careful, nobody in the village will recognize us after this makeover! 😆',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
        ],
      },
      snacks: {
        icon: '🧁',
        badgeText: '🧁 Dessert Party',
        shortTitle: 'Dessert & Snack Party',
        doorStatusPrefix: '🎉 Gathering (Dessert Party 🧁): ',
        joinPrompt: 'Press E — Join the Dessert Party 🧁',
        leavePrompt: 'Press E — Stand Up 🐾',
        joinedStatus: 'Sharing strawberry cake and crunchy carrot biscuits with friends~ 🧁🍓',
        headingLines: [
          'Dessert party at {hostHome}! My sweet tooth is ready! 🧁😋',
          'Heading to {hostHome} for cake and snacks—save me a slice! 🍓🏠',
          'Smells like fresh cake at {hostHome}! Count me in! 🎂✨',
        ],
        welcomeLines: [
          'Cake, cupcakes, and snacks are all out—dig in, everyone! 🎂🧁',
          'Fresh strawberry cake and carrot biscuits for the whole crew! 🍓✨',
          'No proper bunny hangout without sweets—grab a cushion! 😋🏠',
        ],
        farewellLines: [
          'So full and so happy—thank you for the treats! 🧁😋',
          'That strawberry cake was dreamy! Next time I’ll bake too! 🍪👋',
          'Best snack party ever—time for a light stroll outside! 🐾✨',
        ],
        exchanges: [
          {
            lines: [
              'The whipped cream on this strawberry cake melts in your mouth~ 🍓🎂',
              'Eat fast, {other}, before Big B discovers there’s cake here! 😋',
              'Hands off! I already called dibs on the biggest berry! 👀🍓',
            ],
            expressions: ['happy', 'happy', 'surprised'],
          },
          {
            lines: [
              'Crunch crunch~ These carrot crisps are dangerously addictive! 🥕✨',
              'Paired with peach juice—{host}, you’re a five-star snack host! 🍹💛',
              'Help yourselves, there’s a whole extra box in the back! 🧁🏠',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              'Sweet treats really melt every worry away! 🧁💕',
              'Especially shared in a cozy circle with {other} and everyone! 🐰✨',
              'Diet starts tomorrow… or maybe next month! 😆🎂',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
        ],
      },
      hotpot: {
        icon: '🍲',
        badgeText: '🍲 Hot Pot',
        shortTitle: 'Hot Pot Feast',
        doorStatusPrefix: '🎉 Gathering (Hot Pot Feast 🍲): ',
        joinPrompt: 'Press E — Join the Hot Pot Feast 🍲',
        leavePrompt: 'Press E — Stand Up 🐾',
        joinedStatus: 'Swishing sliced beef and bouncy meatballs in a steaming yin-yang hot pot~ 🍲🔥',
        secondaryActionPrompt: 'Press F / Click — Dip & Add Ingredients 🍲',
        headingLines: [
          'Hot pot night at {hostHome}! Bringing my secret dipping sauce! 🍲🔥',
          'Yin-yang hot pot is bubbling at {hostHome}—saving the best seat! 🥩🏠',
          'Smells like spicy broth at {hostHome}! Count me in! 🌶️✨',
        ],
        welcomeLines: [
          'The yin-yang broth is boiling—spicy red and creamy tomato! Dig in! 🍲🔥',
          'Beef rolls, meatballs, and crisp veggies are ready—grab your chopsticks! 🥩✨',
          'Welcome to hot pot night! Three-second swish is the golden rule! 😋🏠',
        ],
        farewellLines: [
          'So warm and cozy after hot pot—and my fur smells delicious! 🍲👋',
          'Those handmade meatballs were unreal! Next pot is on me! 🥩✨',
          'Rolling out of here happily stuffed—thanks for hosting! 🐰💛',
        ],
        actionLines: [
          'Dropping in prime beef slices—three, two, one, melt-in-your-mouth perfection! 🥩🔥',
          'Quick three-second dip for the tofu rolls—crispy and juicy! ✨🍲',
          'Tossing in extra bouncy meatballs and cheese sausages! 🍢😋',
          'Adding sweet corn and leafy greens to keep the broth fresh~ 🌽🥬',
        ],
        actionReactLines: [
          'Hey {other}! I was eyeing that beef slice—save one for me! 😂🥩',
          'Whoa it smells amazing! {other} is a true hot pot master! 👏🍲',
          'Spicy side got my ears glowing red—pass the iced tea! 🌶️😆',
          'Thanks {other}! Scoop me up a fishball too please~ 😋✨',
        ],
        exchanges: [
          {
            lines: [
              'The secret to great hot pot is garlic, scallion, and chili oil dipping sauce! 🌶️🥣',
              'No way, {other}! Peanut sesame sauce is the undisputed champion! 😋',
              'Why argue when we can mix two bowls and dip into both? Haha! 🍲✨',
            ],
            expressions: ['happy', 'surprised', 'happy'],
          },
          {
            lines: [
              'Wait—where did the cheese fishcake I just dropped in go?! 👀🍲',
              '(Munch munch) Oh… I thought it was unclaimed so I rescued it~ 😇',
              '{other}!! You owe me three swished beef rolls as compensation! 😂🔥',
            ],
            expressions: ['surprised', 'blush', 'angry'],
          },
          {
            lines: [
              '{host}, your tomato-carrot broth is so rich and sweet! 🍅🥕',
              'Simmered it all morning with fresh village sweet corn! 🌽✨',
              'Five-star restaurant quality—teach me your recipe sometime! 💛🍲',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
        ],
      },
      mahjong: {
        icon: '🀄',
        badgeText: '🀄 Mahjong',
        shortTitle: 'Mahjong Night',
        doorStatusPrefix: '🎉 Gathering (Mahjong Night 🀄): ',
        joinPrompt: 'Press E — Join the Mahjong Table 🀄',
        leavePrompt: 'Press E — Leave Table 🐾',
        joinedStatus: 'Clacking jade tiles around the mahjong table—one tile away from a big win! 🀄✨',
        secondaryActionPrompt: 'Press F / Click — Draw & Play Tile 🀄',
        headingLines: [
          '{hostHome} needs a fourth for Mahjong—I’m on my way! 🀄🔥',
          'Mahjong night at {hostHome}! Going for a Pure Suit win tonight! 🏠🀄',
          'Bringing my lucky paws to {hostHome} for a few rounds of Mahjong! 🍀✨',
        ],
        welcomeLines: [
          'Tile walls are stacked! Take your seats—East Round begins! 🀄🏠',
          'Full table! Playing for carrot chips tonight—no backing out! 🥕😆',
          'Let the tile clacking begin! Best sound in Rabbit Kingdom! 🀄✨',
        ],
        farewellLines: [
          'What a thrilling eight rounds—rematch tomorrow! 🀄👋',
          'Haha walked away with a pocket full of carrot chips! 🥕✨',
          'Best Mahjong crew ever—I’m dealer next time! 🐰🔥',
        ],
        actionLines: [
          'Slam! Red Dragon discarded—who dares to Pong?! 🀄🔥',
          'Smooth draw… BOOM! Self-drawn Pure Suit! Pay the winner~ ✨🀄',
          'PONG!! Green Dragon is mine—careful what you discard next! 😎🀄',
          'Surely this White Dragon is safe… gently setting it down! 🙏🀄',
        ],
        actionReactLines: [
          'WIN!! {other}, you just fed me my winning tile! Thank you kindly! 😆🀄',
          'Nooo!! I was ONE tile away from Four Big Winds, {other}! 😱',
          'Whoa {other}, three dealer wins in a row?! Are you a Mahjong sage?! 😲✨',
          'Phew! Almost discarded the exact tile you needed! 😅👏',
        ],
        exchanges: [
          {
            lines: [
              'Hey {other}, your ears perked straight up—are you waiting on a huge hand? 👀🀄',
              'Who, me? My tiles are terrible, totally harmless… 😇',
              'Nice bluff! Nobody discard Characters—watch {other} like a hawk! 😂',
            ],
            expressions: ['surprised', 'blush', 'happy'],
          },
          {
            lines: [
              'Pong, Kong, and win off the replacement tile! Is {host}’s table enchanted?! ✨🀄',
              'Haha my emerald felt table always brings cozy luck to friends! 💚🏠',
              'Time to spin my cushion around for better feng shui! 😆',
            ],
            expressions: ['happy', 'blush', 'surprised'],
          },
          {
            lines: [
              'The clack-clack of shuffling Mahjong tiles is strangely soothing~ 🀄💛',
              'Right? Even when I lose carrot chips, laughing together makes it worth it! 🥕✨',
              'Shuffle ’em up—next round is my comeback! 🔥',
            ],
            expressions: ['happy', 'happy', 'happy'],
          },
        ],
      },
      karaoke: {
        icon: '🎤',
        badgeText: '🎤 Karaoke',
        shortTitle: 'Home Karaoke Party',
        doorStatusPrefix: '🎉 Gathering (Home Karaoke 🎤): ',
        joinPrompt: 'Press E — Grab the Mic & Sing 🎤',
        leavePrompt: 'Press E — Pass the Mic 🐾',
        joinedStatus: 'Belting hit songs under the spinning disco ball while friends cheer! 🎤✨',
        secondaryActionPrompt: 'Press F / Click — Switch Song & High Note 🎤',
        headingLines: [
          'Karaoke party at {hostHome}! Warming up my golden vocals! 🎤✨',
          'Disco ball and karaoke mic are up at {hostHome}—let’s sing! 🎶🏠',
          'Heading to {hostHome} to queue up my favorite power ballads! 🎵🔥',
        ],
        welcomeLines: [
          'Mic check one-two! Song queue is open—who’s taking the stage first? 🎤✨',
          'Welcome to our private bunny KTV! Belt those high notes freely! 🎶🏠',
          'Disco lights are spinning—wave your paws for our lead star! 🌟💃',
        ],
        farewellLines: [
          'Sang my heart out—instant stress relief! Encore next time! 🎤👋',
          'That group chorus sounded straight off a hit album! 🎶💕',
          'Going home for warm honey tea after all those high notes~ 🍯✨',
        ],
        actionLines: [
          '"Under the Rabbit Kingdom stars~♪" Clap along, everyone!! 🎤✨',
          'Next track! Rock anthem "Turbo Carrot Rush" — turn it up!! 🎸🔥',
          'Here comes the legendary high note— "Laaa-la-la-laaa!! 🎶🌟"',
          'Switching to a sweet ballad, "Ferris Wheel Moonlight"—for my besties~ 🎡💖',
        ],
        actionReactLines: [
          'WHOA!! {other}, you sound like a superstar! ENCORE!! 👏🎤',
          'That high note nearly lifted the roof! Goosebumps!! 🤩🎶',
          'Waving paws in the front row!! {other}, I’m your #1 fan!! ✨💖',
          'Too good—I’m jumping in for a duet on the next chorus! 💃🎵',
        ],
        exchanges: [
          {
            lines: [
              'Hey, who queued six songs in a row at the top of the playlist?! 👀🎤',
              'Hehe my paw slipped a tiny bit—they’re all certified bangers! 🎶😇',
              'Fine, {other}, but we’re all shouting the chorus together! 😂✨',
            ],
            expressions: ['surprised', 'blush', 'happy'],
          },
          {
            lines: [
              '{host}, that spinning disco ball makes this feel like a stadium concert! 🌟🎤',
              'Haha hung it up special so every bunny gets their spotlight moment! ✨',
              'Tonight’s finale duet is going down in village history! 🎵💛',
            ],
            expressions: ['happy', 'blush', 'happy'],
          },
          {
            lines: [
              'Karaoke isn’t about pitch perfection—it’s about 100% heart and hype! 🔥🎤',
              'Preach, {other}! Belting the chorus with friends fixes everything! 🎶😆',
              'Alright crew, full-room singalong in 3, 2, 1! 🌟',
            ],
            expressions: ['happy', 'happy', 'happy'],
          },
        ],
      },
      movie: {
        icon: '🎬',
        badgeText: '🎬 Movie Night',
        shortTitle: 'Home Cinema Night',
        doorStatusPrefix: '🎉 Gathering (Movie Night 🎬): ',
        joinPrompt: 'Press E — Watch Movie & Popcorn 🎬',
        leavePrompt: 'Press E — Stand Up 🐾',
        joinedStatus: 'Crunching caramel popcorn in front of the glowing home cinema screen~ 🎬🍿',
        secondaryActionPrompt: 'Press F / Click — Switch Movie 🎬',
        headingLines: [
          'Home cinema night at {hostHome}! Save me some caramel popcorn! 🎬🍿',
          'Heading to {hostHome} for a cozy projector movie marathon! 🏠🎥',
          'Grabbing my fluffiest pillow for movie night at {hostHome}~ 🎬✨',
        ],
        welcomeLines: [
          'Projector is focused and popcorn buckets are full—showtime! 🎬🍿',
          'Welcome to Bunny Home Cinema! Grab a cushion—no spoilers! 🎥✨',
          'Lights low, screen bright—let’s enjoy movie night together! 🌟🏠',
        ],
        farewellLines: [
          'That plot twist at the end!! Let’s talk theories on the walk back! 🎬👋',
          'Popcorn finished, awesome movie watched—10/10 night~ 🍿✨',
          'Next movie night I’m bringing a classic bunny comedy! 😆🎥',
        ],
        actionLines: [
          'Switching to "Kung-Fu Bunny vs. Stink Monster"—epic action scene! 🥋🎬',
          'Putting on sci-fi hit "Space Carrot Odyssey"—look at those stars! 🚀🥕',
          'Cozy romance time: "Love on the Ferris Wheel"—grab tissues~ 🎡💖',
          'Classic comedy "Sleepy Bunny’s Dreamland"—gets me every time! 😂🎬',
        ],
        actionReactLines: [
          'WHOA!! Look at those special effects! {other}, pass the popcorn! 🍿😲',
          'Shhh no spoilers, {other}! I haven’t seen this ending yet!! 👀🎬',
          'Aww that scene when the bunny’s ears droop gets me every time~ 🥺💖',
          'Haha awesome pick, {other}! Whole room is cracking up! 😆👏',
        ],
        exchanges: [
          {
            lines: [
              'Shhh movie’s starting! I’ll try to crunch this caramel popcorn quietly… 🍿🤫',
              'CRUNCH CRUNCH—haha {other}, you’re louder than the soundtrack! 😂',
              'Blame {host} for making the crunchiest caramel popcorn in the village! 😋🎬',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
          {
            lines: [
              'Ooh don’t walk into that dark alley—something’s about to jump out! 😲🎥',
              'Relax, they’re wearing the red scarf—flying bunny kick incoming in 3… 2… 🥋✨',
              'Whoa you called it! {other} is a certified film critic! 👏🎬',
            ],
            expressions: ['surprised', 'happy', 'happy'],
          },
          {
            lines: [
              'Cozy floor cushions + home projector beats a crowded theater any day! 🎬💛',
              'Right? Laugh as loud as we want and unlimited popcorn refills! 🍿✨',
              'Next time we’re doing a full trilogy marathon! 🐰🌙',
            ],
            expressions: ['blush', 'happy', 'happy'],
          },
        ],
      },
    },
  },
};
