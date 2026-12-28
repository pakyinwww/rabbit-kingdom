import type { Locale } from './translations';
import type { DialogueLine } from './dialogues';
import type { ReceptionistSeason } from '../world/Apartment256LobbyInterior';

export interface LobbyReceptionChoice {
  id: string;
  label: string;
  reply: Array<string | DialogueLine>;
  /** When set, picking this choice switches 皓皓兔's seasonal costume live! */
  switchToSeason?: ReceptionistSeason;
}

export interface LobbyReceptionDialoguePack {
  badge: string;
  openings: Array<Array<string | DialogueLine>>;
  choices: LobbyReceptionChoice[];
  switchToSummerChoice: LobbyReceptionChoice;
  switchToWinterChoice: LobbyReceptionChoice;
  idleLines: string[];
  farewells: string[];
  moreLabel: string;
  goodbyeLabel: string;
}

export const LOBBY_RECEPTION_DIALOGUES: Record<Locale, LobbyReceptionDialoguePack> = {
  'zh-TW': {
    badge: '🏢 256 Residence 前台 · 皓皓兔',
    openings: [
      [
        '叮噹～歡迎光臨 256 Residence！我係前台兼職皓皓兔！🔔🐰',
        { speaker: 'player', text: '咦係皓皓兔呀！你爹哋媽咪同你哥哥最近好唔好呀？' },
        '多謝關心呀～佢哋全部都好好！成條村嘅兔仔都同我屋企人咁熟，真係好開心～✨',
      ],
      [
        '哈囉～歡迎返到 256 Residence 大堂！有咩可以幫到你呀？🏢💛',
        { speaker: 'player', text: '皓皓兔你又喺度返工呀？次次嚟都見到你企定喺櫃檯後面！' },
        '哈哈雖然我係兼職，但我幾乎長期駐守喺 256 大堂㗎～有事隨時撳鐘搵我就得！🔔',
      ],
      [
        '歡迎光臨 256 Residence！今日大堂冷氣夠唔夠涼呀？❄️✨',
        { speaker: 'player', text: '好舒服呀！上次見到你媽咪同哥哥，佢哋仲話你喺 256 做前台好叻仔！' },
        '嘻嘻真係㗎？媽咪同創村大佬（王柏然）係表親，我梗係要幫 256 Residence 守好門口唔失禮啦！🐰💼',
      ],
    ],
    choices: [
      {
        id: 'partTime',
        label: '你唔係返兼職咩？點解次次都見到你駐守喺度？😂',
        reply: [
          '哈哈俾你發現咗添！名義上我係 256 Residence 嘅兼職前台……😅',
          '不過我太鍾意呢個大理石大堂同埋成日有街坊兔仔行過嚟打招呼，不知不覺就變咗「長期駐場兼職」啦！🏢✨',
          { speaker: 'player', text: '全村最敬業嘅兼職非你莫屬呀皓皓兔！👏' },
          '多謝誇獎～只要 256 Residence 開門，我就一定會企喺呢張腳踏上面同大家揮手！🐰🔔',
        ],
      },
      {
        id: 'family',
        label: '問候你爹哋媽咪、哥哥同表親創村大佬 👑',
        reply: [
          '好呀我一陣收工即刻幫你轉告佢哋！成個兔仔王國啲兔仔全部都識我爹哋媽咪同埋我哥哥，個個都好照應我哋一家～💛',
          { speaker: 'player', text: '梗係啦！聽講你媽咪仲係創村大佬王柏然嘅表親添喎！✨' },
          '係呀～媽咪係創村大佬嘅表姐／表妹嚟㗎！創村大佬平時出巡經過 256 門口，仲成日會問候我返兼職辛唔辛苦添！👑🐰',
          '不過就算有親戚關係，我喺 256 前台都係靠實力認真做嘢㗎！💼💪',
        ],
      },
      {
        id: 'parcels',
        label: '幫我睇下 256 Residence 有冇我嘅快遞包裹 📦',
        reply: [
          '即刻幫你喺電腦查下先～滴滴答答……💻✨',
          '咦，有一箱超脆紅蘿蔔乾同埋一盒棉花糖！不過寫住要喺大堂梳化歎住冷氣一齊分嚟食喎～🥕🛋️',
          { speaker: 'player', text: '哈哈好呀，一陣請埋你一份！' },
          '耶！多謝你呀～有包裹或者訪客，隨時再嚟前台搵皓皓兔啦！📦🐰',
        ],
      },
      {
        id: 'bookRestaurant',
        label: '幫我預約樓上嘅餐廳 🍽️',
        reply: [
          '冇問題！即刻喺 256 禮賓電腦幫你登記 VIP 訂座～💻✨',
          '我哋樓上有兩間超人氣餐廳：10/F 日式餐廳（壽司・壽喜燒，有時我哥哥仲會喺度兼職握壽司㗎！🍣）同 9/F 中東餐廳（芥花籽油王同花生油王成日喺度歎薄荷茶！🫖）',
          { speaker: 'player', text: '兩間我都想試呀！幫我留張靚位啦皓皓兔～' },
          '搞掂！兩間餐廳嘅 VIP 靚位都幫你留好晒啦！行去左邊搭電梯直上 10/F 或者 9/F 就食得，祝你食得開心！🛎️🍽️',
        ],
      },
      {
        id: 'whyRestaurantWithResidence',
        label: '點解 256 住宅大廈可以同餐廳起埋一齊㗎？🤔',
        reply: [
          '噓……呢個係 256 Residence 嘅最高機密，唔好講俾外人知呀！🤫🐰',
          '其實當初起樓嗰陣，設計師本來想畫一個巨型公共廚房，點知畫畫下太肚餓，唔小心將成層畫咗做日式壽司店同中東餐廳！😳📐',
          '而且因為住喺樓上嘅兔仔成日半夜發夢食宵夜，管理處索性批准「睡衣直落電梯食壽司烤肉」條例——咁就唔怕訓覺兔夢遊行出街凍親啦！🍣🍢💤',
          '最神奇嘅係，大樓通風管會將 10/F 壽喜燒香同 9/F 烤肉味循環吹返落大堂當天然香薰……聽講咁樣樓價仲升咗三倍添！🤣🏢✨',
        ],
      },
    ],
    switchToSummerChoice: {
      id: 'switchSummer',
      label: '換夏季間條背心裝睇下 ☀️',
      switchToSeason: 'summer',
      reply: [
        '好呀～等我除低件紅斗篷，即刻換上我套夏季制服！✨',
        '嗒噠！灰白間條無袖背心、胸口粒木鈕扣，配埋啡色燈芯絨短褲——係咪好清爽呢？☀️🐰',
        { speaker: 'player', text: '好精神呀皓皓兔！燈芯絨短褲配木鈕扣超可愛！👏' },
        '夏天喺 256 大堂企前台著呢套最舒服啦～隨時想轉返冬季紅斗篷再話我知呀！',
      ],
    },
    switchToWinterChoice: {
      id: 'switchWinter',
      label: '換冬季紅斗篷裝睇下 ❄️',
      switchToSeason: 'winter',
      reply: [
        '好呀～即刻披返我件最鍾意嘅冬季紅色小斗篷！✨',
        '嗒噠！白毛毛領、紅繩配白波波球，入面襯返米白恤衫加深藍短褲——暖笠笠又好有精神！❄️❤️',
        { speaker: 'player', text: '件紅斗篷配白波波超搶眼呀！好有 256 禮賓部氣勢！✨' },
        '多謝讚賞～冬天大堂開門有風吹入嚟，著住紅斗篷駐守前台就一點都唔凍啦！🐰🔔',
      ],
    },
    idleLines: [
      '歡迎光臨 256 Residence！我係兼職前台皓皓兔～🔔🏢',
      '雖然係兼職，但我每日都準時駐守喺 256 前台㗎！🐰✨',
      '成村兔仔都識我爹哋媽咪同哥哥，個個行入嚟都會同我打招呼～💛',
      '媽咪係創村大佬嘅表親，我喺 256 前台一定要做得妥妥當當！👑💼',
      '大堂梳化好舒服㗎，行過嚟坐低唞下啦～🛋️🌸',
      '我仲有冬季紅斗篷同夏季間條背心兩套制服，隨時可以換俾你睇呀！❄️☀️',
    ],
    farewells: [
      '拜拜～有咩需要隨時返嚟 256 前台搵皓皓兔！🔔🐰',
      '我會繼續喺 256 前台駐守㗎，得閒再嚟傾偈呀～✨',
      '幫我同村入面其他兔仔問好呀，我爹哋媽咪同哥哥都會好開心！💛',
    ],
    moreLabel: '繼續同皓皓兔傾偈 💬',
    goodbyeLabel: '辛苦晒皓皓兔，遲啲見！👋',
  },
  en: {
    badge: '🏢 256 Residence Reception · HaoHao',
    openings: [
      [
        'Ding! Welcome to 256 Residence! I’m HaoHao, your part-time receptionist! 🔔🐰',
        { speaker: 'player', text: 'Hey HaoHao! How are your parents and your brother doing lately?' },
        'Thanks for asking—they’re all doing great! Every bunny in the village knows my family so well, it makes me so happy~ ✨',
      ],
      [
        'Hello~ Welcome to the 256 Residence Lobby! How can I help you today? 🏢💛',
        { speaker: 'player', text: 'On duty again, HaoHao? You’re behind the front desk every single time I visit!' },
        'Haha, I’m officially part-time, yet somehow I’m always stationed right here at 256! Ring the bell anytime~ 🔔',
      ],
      [
        'Welcome to 256 Residence! Nice and cool inside the lobby, right? ❄️✨',
        { speaker: 'player', text: 'Super cozy! I saw your mom and brother earlier—they said you’re the best receptionist here!' },
        'Aw really? Since my mom is Founder Wang’s cousin, I’ve gotta keep the 256 front desk running in top shape! 🐰💼',
      ],
    ],
    choices: [
      {
        id: 'partTime',
        label: 'Aren’t you part-time? Why are you ALWAYS here? 😂',
        reply: [
          'Haha, caught me! Technically I’m a part-time worker at 256 Residence... 😅',
          'But I love this marble lobby and waving to all the village bunnies so much that I basically stay stationed here all the time! 🏢✨',
          { speaker: 'player', text: 'Most dedicated part-timer in all of Rabbit Kingdom! 👏' },
          'Hehe thank you~ Whenever 256 Residence is open, you’ll find me right here on my step stool! 🐰🔔',
        ],
      },
      {
        id: 'family',
        label: 'Say hi to your parents, brother & cousin Founder Wang 👑',
        reply: [
          'Will do right after my shift! Every rabbit in the kingdom knows my parents and my brother—everyone is always so sweet to our family~ 💛',
          { speaker: 'player', text: 'Of course! And your mom is Founder Wang’s cousin too, right? ✨' },
          'Yep! My mom is Founder Wang’s cousin! Whenever the Founder patrols past 256, he always checks in to see how my part-time shift is going! 👑🐰',
          'Even with family ties, I still give 100% at the 256 front desk every day! 💼💪',
        ],
      },
      {
        id: 'parcels',
        label: 'Any bunny parcels waiting at 256 Residence? 📦',
        reply: [
          'Let me check the concierge monitor—clickety clack... 💻✨',
          'Ooh, there’s a box of crispy dried carrots and marshmallows! The note says it’s meant to be shared on the lobby sofa~ 🥕🛋️',
          { speaker: 'player', text: 'Haha deal—I’ll save some for you at the desk!' },
          'Yay! Thank you~ Stop by HaoHao’s desk anytime you need help with parcels or visitors! 📦🐰',
        ],
      },
      {
        id: 'bookRestaurant',
        label: 'Reserve an upstairs restaurant for me 🍽️',
        reply: [
          'Right away! Logging your VIP reservation on the 256 concierge computer~ 💻✨',
          'We have two hit restaurants upstairs: 10/F Japanese Restaurant (Sushi & Sukiyaki—my big bro GeGe even works part-time as the sushi chef! 🍣) and 9/F Middle Eastern Restaurant (the Oil Kings’ favorite spot! 🫖)',
          { speaker: 'player', text: 'I want to try both! Please hold a great table for me, HaoHao~' },
          'All booked! Your VIP seats on both 10/F and 9/F are confirmed—just hop in the elevator on the left and enjoy your feast! 🛎️🍽️',
        ],
      },
      {
        id: 'whyRestaurantWithResidence',
        label: 'Why are restaurants inside the 256 residential tower?! 🤔',
        reply: [
          'Shh… that’s 256 Residence’s top-secret blueprint lore—keep it quiet! 🤫🐰',
          'Originally the architect meant to draw a normal communal kitchen, but got way too hungry mid-sketch and accidentally drew an entire sushi bar and a Middle Eastern majlis! 😳📐',
          'Plus, upstairs bunnies kept sleepwalking for midnight snacks, so building management passed the "Pajama Elevator Dining Act"—so sleepy bunnies never catch a cold going outside! 🍣🍢💤',
          'Best part? The AC ducts pipe sukiyaki and kebab aromas downstairs as natural lobby perfume… supposedly it tripled the building’s value! 🤣🏢✨',
        ],
      },
    ],
    switchToSummerChoice: {
      id: 'switchSummer',
      label: 'Switch to Summer Striped Tank ☀️',
      switchToSeason: 'summer',
      reply: [
        'Sure thing~ Let me slip off my red cape and put on my summer uniform! ✨',
        'Ta-da! Sleeveless blue-grey striped tank with my wooden button, plus brown corduroy shorts—so breezy! ☀️🐰',
        { speaker: 'player', text: 'Looking sharp, HaoHao! That wooden button and corduroy combo is adorable! 👏' },
        'Best outfit for warm days behind the 256 desk~ Tell me anytime if you want to see my winter red cape again!',
      ],
    },
    switchToWinterChoice: {
      id: 'switchWinter',
      label: 'Switch to Winter Red Cape ❄️',
      switchToSeason: 'winter',
      reply: [
        'Coming right up~ Let me put on my favorite cozy winter red cape! ✨',
        'Ta-da! Fluffy white collar puffs, red ties with white pom-poms, cream shirt and dark navy shorts—super toasty! ❄️❤️',
        { speaker: 'player', text: 'That red cape with white pom-poms looks so dapper at 256 Reception! ✨' },
        'Thanks! Keeps me nice and warm whenever the lobby glass doors open on chilly days! 🐰🔔',
      ],
    },
    idleLines: [
      'Welcome to 256 Residence! HaoHao on part-time reception duty~ 🔔🏢',
      'Officially part-time, yet always stationed right here at 256! 🐰✨',
      'Every bunny in the village knows my parents and brother—so many friendly hellos! 💛',
      'My mom is Founder Wang’s cousin, so I keep 256 Lobby spotless! 👑💼',
      'Feel free to relax on the cream velvet lounge sofas~ 🛋️🌸',
      'I have both a winter red cape and a summer striped tank—ask me to switch anytime! ❄️☀️',
    ],
    farewells: [
      'Bye-bye~ Ring the bell anytime you need HaoHao at 256 Reception! 🔔🐰',
      'I’ll be stationed right here at the 256 front desk—come chat again soon~ ✨',
      'Say hi to everyone outside for me—my parents and brother send their love too! 💛',
    ],
    moreLabel: 'Keep chatting with HaoHao 💬',
    goodbyeLabel: 'Thanks HaoHao, see you soon! 👋',
  },
};
