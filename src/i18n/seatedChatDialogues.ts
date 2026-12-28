import type { Locale } from './translations';

export type SeatedSpotKind =
  | 'plazaBench'
  | 'bbq'
  | 'swing'
  | 'seesaw'
  | 'spinner'
  | 'ferris'
  | 'bus'
  | 'cottageSofa'
  | 'cottageDining'
  | 'lobbySofa';

/**
 * Each exchange is a 2- or 3-turn back-and-forth conversation between seated bunnies:
 * - Turn 0: Bunny A starts (with `{other}` = Bunny B's name)
 * - Turn 1: Bunny B replies (with `{other}` = Bunny A's name)
 * - Turn 2 (optional): Bunny C chimes in (if 3+ bunnies sit together) or Bunny A wraps up!
 */
export type SeatedChatExchange = readonly string[];

export interface SeatedChatPack {
  spots: Record<SeatedSpotKind, readonly SeatedChatExchange[]>;
  /** Cozy general village chatter mixed into any sitting spot to keep chats fresh. */
  shared: readonly SeatedChatExchange[];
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
  },
};
