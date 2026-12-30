import type { Locale } from './translations';

export type HomeGatheringActivity = 'chat' | 'boardgame' | 'tryOn' | 'snacks';

export interface GatheringExchange {
  /** 2 to 4 turns spoken in order by participants. Supports {other}, {host}, {outfit}. */
  lines: string[];
  /** Optional expression hint per turn. */
  expressions?: Array<'happy' | 'surprised' | 'angry' | 'blush' | 'neutral'>;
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
}

export interface HomeGatheringLocalePack {
  hudPillPrefix: string;
  hudPillTooltip: string;
  arrivalToast: (homeName: string, activityTitle: string, icon: string) => string;
  activities: Record<HomeGatheringActivity, GatheringActivityCopy>;
}

export const HOME_GATHERING_ACTIVITIES: readonly HomeGatheringActivity[] = [
  'chat',
  'boardgame',
  'tryOn',
  'snacks',
] as const;

export const HOME_GATHERING_COPY: Record<Locale, HomeGatheringLocalePack> = {
  'zh-TW': {
    hudPillPrefix: '聚會中',
    hudPillTooltip: '點擊去聚會屋企門口睇下',
    arrivalToast: (homeName, activityTitle, icon) =>
      `嚟到「${homeName}」嘅${activityTitle}啦！入去一齊玩啦～ ${icon}✨`,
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
    },
  },
  en: {
    hudPillPrefix: 'Gathering',
    hudPillTooltip: 'Click to visit the gathering house',
    arrivalToast: (homeName, activityTitle, icon) =>
      `Arrived at ${homeName} for ${activityTitle}! Step inside to join~ ${icon}✨`,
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
    },
  },
};
