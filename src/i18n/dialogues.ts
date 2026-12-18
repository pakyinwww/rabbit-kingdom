import type { Locale } from './translations';

export type DialogueSpeaker = 'npc' | 'player';

export interface DialogueLine {
  speaker: DialogueSpeaker;
  text: string;
}

export interface DialogueChoice {
  label: string;
  reply: Array<string | DialogueLine>;
}

export interface DialogueScript {
  opening: Array<string | DialogueLine>;
  choices: DialogueChoice[];
  farewellCloud?: string;
}

export function normalizeLine(line: string | DialogueLine): DialogueLine {
  if (typeof line === 'string') {
    return { speaker: 'npc', text: line };
  }
  return line;
}

/**
 * Special relationship-aware conversations when a specific player rabbit
 * talks to a specific NPC rabbit (`${playerId}:${npcId}`).
 */
export const PAIR_DIALOGUES: Record<Locale, Record<string, DialogueScript>> = {
  'zh-TW': {
    'barnaby:bean': {
      opening: [
        '嘩！！巨B你唔好企咁近呀，你隻腳掌大過我成個人！！',
        { speaker: 'player', text: '哈哈對唔住呀吊頸兔，我已經行得好輕力㗎啦～' },
        '你行一步等於我跑十步！不如你順便揹我上膊頭睇風景？',
      ],
      choices: [
        {
          label: '好呀，跳上我膊頭啦！',
          reply: [
            '耶！！全村最高觀景台——巨B膊頭號正式起航！✨',
            '喂～喺上面望落去，連花裙兔都變到好細粒呀哈哈！',
          ],
        },
        {
          label: '我幫你擋風，唔怕吹走！',
          reply: [
            '好感動呀～有巨B做我嘅巨型擋風牆，打八號風球都唔怕！💨',
            '下次去BBQ我幫你霸定最大嗰張櫈！',
          ],
        },
      ],
      farewellCloud: '巨B下次再揹我兜風呀！✨',
    },
    'bean:barnaby': {
      opening: [
        '咦？邊個喺我腳邊講嘢？……哦！原來係吊頸兔！！😂',
        { speaker: 'player', text: '喂！向下望呀！我喺呢度揮晒手啦！！' },
        '哈哈唔好意思，頭先啲草高過你少少，我以為係一粒識跳嘅花生～',
      ],
      choices: [
        {
          label: '我係全村隱藏Boss嚟㗎！',
          reply: [
            '失敬失敬！迷你Boss大人，請受巨B一拜！🙇‍♂️',
            '不如一陣我哋組隊去拳館，你負責偷襲腳趾尾！',
          ],
        },
        {
          label: '快啲請我食棉花糖賠罪！',
          reply: [
            '冇問題！一粒棉花糖夠你食三日三夜啦哈哈～🍡',
            '去BBQ爐搵我，我燒粒金黃色嘅俾你！',
          ],
        },
      ],
      farewellCloud: '行路會睇實腳下㗎啦～😂',
    },
    'bride:groom': {
      opening: [
        '婚B！！你條婚紗今日閃到我對眼都快盲啦～✨',
        { speaker: 'player', text: '識講嘢呀結B！不過今晚邊個洗碗你記唔記得？' },
        '吓……唔係話上擂台打贏先算咩？！我已經偷偷地練緊閃避㗎啦！💦',
      ],
      choices: [
        {
          label: '乖乖地去收人情啦新郎哥 🧧',
          reply: [
            '遵命老婆大人！PayMe、FPS、紅蘿蔔全部收齊！🧧',
            '收完人情今晚請全村去BBQ慶祝！',
          ],
        },
        {
          label: '陣間教堂門口再影過相 📸',
          reply: [
            '好呀好呀！我整理好個銀灰煲呔先，保證影到最型！💍',
            '今次唔准趁影相嗰陣偷推我落地呀哈哈～',
          ],
        },
      ],
      farewellCloud: '婚B今日最靚！💍✨',
    },
    'groom:bride': {
      opening: [
        '結B你終於行過嚟啦～你睇下你條袋巾，又歪咗少少啦！',
        { speaker: 'player', text: '哎呀頭先追住人收人情跑得太急嘛～' },
        '哈哈辛苦你啦新郎哥！不過講好咗㗎，結婚蛋糕最大嚿係我嘅！🎂',
      ],
      choices: [
        {
          label: '成個蛋糕都讓晒俾你！🎂',
          reply: [
            '嘩～今日嘅結B特別甜呀！咁我勉為其難分返一啖俾你啦～💕',
            '唔好俾其他兔見到我哋放閃呀，佢哋會起哄㗎！',
          ],
        },
        {
          label: '一陣去擂台分勝負先！🥊',
          reply: [
            '好膽色！我除低塊頭紗就同你切磋！🥊💐',
            '輸咗嗰個要揹住對方行草地一圈呀！',
          ],
        },
      ],
      farewellCloud: '結B唔好走咁遠呀～💍',
    },
    'heartie:peachy': {
      opening: [
        '咦！正版大B！！終於撞到你啦～',
        { speaker: 'player', text: '大B 2號！你頂粉紅耳仔帽今日都好精神喎！' },
        '梗係啦！不過成村兔成日認錯我哋兩個，話我哋似孖生咁～',
      ],
      choices: [
        {
          label: '你頂帽咁搶眼點會認錯！',
          reply: [
            '哈哈係咪呢～仲有兩粒粉紅波波做防偽標誌！🎀',
            '不如我哋組成「大小B天團」，去巴士度開演唱會！',
          ],
        },
        {
          label: '一齊去開耳仔直升機啦！🚁',
          reply: [
            '好呀！我戴住帽飛起上嚟特別有氣勢！🚁',
            '三、二、一，睇下邊個飛得高過屋頂！',
          ],
        },
      ],
      farewellCloud: '大小B天團出發！✨',
    },
    'peachy:heartie': {
      opening: [
        '大B 2號！你粒粉紅波波又喺度搖下搖下，搞到我都想拉一下😂',
        { speaker: 'player', text: '唔准拉呀大B！拉甩咗我會唔開心㗎！' },
        '講笑咋～你件間條衫配粉紅帽真係好暖好可愛，同我件心心冷衫一樣咁治癒！❤️',
      ],
      choices: [
        {
          label: '我哋兩個都係全村暖爐擔當！',
          reply: [
            '冇錯！冬天邊隻兔凍，過嚟攬住我哋兩個就即刻回暖！🔥',
            '陣間去BBQ爐邊坐，雙重暖笠笠～',
          ],
        },
        {
          label: '借我戴一日你件心心冷衫？',
          reply: [
            '好呀！不過你要借你頂粉紅耳仔帽俾我試戴下～',
            '換完衫之後肯定連巨B都分唔出邊個係邊個哈哈！',
          ],
        },
      ],
      farewellCloud: '大B 2號得閒一齊玩！❤️',
    },
    'ribbonWhite:ribbonTan': {
      opening: [
        '白色粗腳兔！你今日紮馬紮得夠唔夠穩呀？🥋',
        { speaker: 'player', text: '笑話！我今朝已經踢咗三百下無影腳熱身啦！' },
        '好氣勢！拳館個沙包剛剛換咗新嘅，夠唔夠膽一齊去試下腳感？🥊',
      ],
      choices: [
        {
          label: '擂台見！睇我粗腳無影腳！🦵',
          reply: [
            '正合我意！粗腳門掌門人唔會留手㗎！🥋💥',
            '打完邊個輸咗就請對方食十條燒紅蘿蔔！',
          ],
        },
        {
          label: '今日休戰，一齊曬太陽先～',
          reply: [
            '哈哈都好，習武之兔都要識得勞逸結合嘛～☀️',
            '唔著衫淨係綁絲帶曬太陽真係全村最爽！',
          ],
        },
      ],
      farewellCloud: '粗腳門永不言敗！🥋',
    },
    'ribbonTan:ribbonWhite': {
      opening: [
        '啡色粗腳兔！你條薄荷綠波點絲帶今日綁得好整齊喎～',
        { speaker: 'player', text: '多謝師兄！你條橙色波點都一樣咁搶眼！' },
        '講返正經先，你頭先招飛腳個收勢慢咗0.1秒，要加操啦！🥋',
      ],
      choices: [
        {
          label: '即刻再踢十下俾你睇！🦵',
          reply: [
            '好！睇招——哈呀！！💥',
            '嘩今次有風聲呀！粗腳門後繼有兔啦！',
          ],
        },
        {
          label: '練完去踩單車放鬆下雙腳～',
          reply: [
            '粗腳踩單車快過跑車呀哈哈！🚲💨',
            '陣間我坐花籃定你坐花籃？算啦我哋兩個都太重😂',
          ],
        },
      ],
      farewellCloud: '下次再切磋呀孖公仔！🥊',
    },
    'bluebell:willow': {
      opening: [
        '咦？訓覺兔！！你居然冇喺張床度？！☀️',
        { speaker: 'player', text: '蠢蠢……我行咗五步已經想返去瞓啦……' },
        '哈哈我頭先本來想叫醒你去玩千秋，點知行到一半唔記得自己要去邊……',
      ],
      choices: [
        {
          label: '不如我哋一齊原地坐低放空',
          reply: [
            '好主意喎！你負責瞓覺，我負責唔記得發生咩事！✨',
            '我哋兩個真係全村最chill組合～',
          ],
        },
        {
          label: '有冇零食先？有我就清醒！',
          reply: [
            '我袋入面好似有紅蘿蔔餅……咦？我今朝係咪已經食咗？😂',
            '唔緊要！去BBQ場搵食一定唔會錯！',
          ],
        },
      ],
      farewellCloud: '訓覺兔唔好企喺度瞓着呀～💤',
    },
    'willow:bluebell': {
      opening: [
        'zZz……咦？蠢蠢你朵藍花好似又歪咗少少……💤',
        { speaker: 'player', text: '真係㗎？！邊一邊歪咗？左邊定右邊？' },
        '唔知呀……我太眼瞓睇唔清……不如你陪我入小屋瞓個午覺先再照鏡啦～🛏️',
      ],
      choices: [
        {
          label: '好呀，一齊去數紅蘿蔔瞓覺！',
          reply: [
            '一隻紅蘿蔔…兩隻紅蘿蔔…zZz…🥕',
            '蠢蠢記得幫我蓋好條紅格仔被仔呀～',
          ],
        },
        {
          label: '唔好啦，去玩彈床提下神！',
          reply: [
            '彈床？！彈到半空我都可以繼續閉眼瞓覺㗎……💤',
            '好啦好啦陪你跳三下就返去攤抖！',
          ],
        },
      ],
      farewellCloud: 'zZz…陣間見…💤',
    },
    'maple:chloe': {
      opening: [
        '花裙兔！你今日條復古花裙配陽光，成個時裝雜誌封面咁呀！✨',
        { speaker: 'player', text: 'Say my name 你件黑衫配白毛領先至係全村最型嘛！' },
        '哈哈我哋兩個企埋一齊，條草地即刻變成巴黎時裝週伸展台！💃',
      ],
      choices: [
        {
          label: '一齊去水塘邊影文青相！📸',
          reply: [
            '好呀！啲鴨仔喺後面做背景一定超靚！🦆✨',
            '記得幫我影低白毛領飄起嗰一瞬間！',
          ],
        },
        {
          label: '邊個嘅造型今日攞第一？',
          reply: [
            '梗係並列第一啦！一個優雅復古，一個型格潮爆～😎',
            'You\'re goddamn right！我哋兩個都係100分！',
          ],
        },
      ],
      farewellCloud: '時裝總監走先啦～✨',
    },
    'plum:velvet': {
      opening: [
        '白雪雪兔！你今日依然白到發光喎～完全冇沾到一粒泥！',
        { speaker: 'player', text: '黑裙兔！你條黑裙先唔怕污糟，我都好羨慕呀～' },
        '哈哈我哋兩個一黑一白企埋一齊，好似黑白芝麻湯圓咁得意！🖤🤍',
      ],
      choices: [
        {
          label: '小心唔好行近BBQ爐呀！',
          reply: [
            '放心啦，我幫你擋住啲煙，保證你繼續白雪雪！✨',
            '你條粉紅兔頭頸飾今日都好搶鏡呀～',
          ],
        },
        {
          label: '一齊轉個圈鬥靚！',
          reply: [
            '好呀！我條黑裙一轉就飄起，仲掃到我塊面好痕哈哈～',
            '黑白兔雙人舞，全村拍爛手掌！👏',
          ],
        },
      ],
      farewellCloud: '黑白組合下次再約！🖤🤍',
    },
  },
  en: {
    'barnaby:bean': {
      opening: [
        'Whoa!! Giant B, careful—your paw is literally bigger than my whole house!!',
        { speaker: 'player', text: 'Haha sorry Mini B! I am tiptoeing as softly as I can~' },
        'One step for you is ten sprints for me! Can I ride on your shoulder to see the view?',
      ],
      choices: [
        {
          label: 'Hop on up, tiny buddy!',
          reply: [
            'Yay!! The Giant B Observation Tower is officially open! ✨',
            'Whoa, even Floral looks tiny from up here!',
          ],
        },
        {
          label: "I'll block the wind for you!",
          reply: [
            'Aww, having Giant B as my personal windbreak feels super safe! 💨',
            "Next BBQ, I'll save you the biggest wooden stool!",
          ],
        },
      ],
      farewellCloud: 'Shoulder rides anytime, Giant B! ✨',
    },
    'bean:barnaby': {
      opening: [
        'Huh? Who is talking down by my boots?... Oh! Hey Mini B!! 😂',
        { speaker: 'player', text: "Hey! Look down! I've been waving for ten seconds!!" },
        'Haha my bad! The clover was taller than you, I thought you were a hopping peanut~',
      ],
      choices: [
        {
          label: "I'm the village's secret boss!",
          reply: [
            'My deepest apologies, Tiny Boss! Giant B salutes you! 🙇‍♂️',
            'Team up at the boxing gym later—you handle ankle ambushes!',
          ],
        },
        {
          label: 'Pay up with a marshmallow!',
          reply: [
            'Deal! One marshmallow will feed you for a whole week haha~ 🍡',
            "Meet me at the campfire, I'll toast a golden one for you!",
          ],
        },
      ],
      farewellCloud: "I'll watch my step, promise~ 😂",
    },
    'bride:groom': {
      opening: [
        'Bride B!! Your wedding gown is sparkling so bright I need sunglasses~ ✨',
        { speaker: 'player', text: 'Smooth talker, Groom B! Still remember who does dishes tonight?' },
        "Wait... wasn't that decided in the boxing ring?! I've been secretly practicing dodging! 💦",
      ],
      choices: [
        {
          label: 'Go collect red packets first 🧧',
          reply: [
            'Yes, dear! Cash, PayMe, or carrots—nothing escapes me! 🧧',
            "Once we're funded, BBQ feast for the whole village!",
          ],
        },
        {
          label: 'Chapel photo rematch later 📸',
          reply: [
            'Deal! Let me straighten my bow tie so I look extra sharp! 💍',
            "Just don't playfully shove me during the countdown haha~",
          ],
        },
      ],
      farewellCloud: 'Prettiest bride in the kingdom! 💍✨',
    },
    'groom:bride': {
      opening: [
        'There you are, Groom B~ Look, your pocket square is crooked again!',
        { speaker: 'player', text: 'Haha I was sprinting after guests for wedding red packets~' },
        "Okay okay, you're working hard! Still, I get the biggest slice of wedding cake! 🎂",
      ],
      choices: [
        {
          label: 'You can have the whole cake! 🎂',
          reply: [
            "Aww~ Groom B is extra sweet today! Fine, I'll share one bite~ 💕",
            "Shh, don't let the other bunnies see us being mushy!",
          ],
        },
        {
          label: 'Settle it in the boxing ring! 🥊',
          reply: [
            'Bold move! Let me tuck my veil and show you my right hook! 🥊💐',
            'Loser gives the winner a piggyback lap around the meadow!',
          ],
        },
      ],
      farewellCloud: "Don't wander too far, Groom B~ 💍",
    },
    'heartie:peachy': {
      opening: [
        'Ooh! Original Big B! Finally bumped into you~',
        { speaker: 'player', text: 'Big B #2! Your pink bunny hood looks extra bouncy today!' },
        'Hehe right? Half the village still mixes us up like we are twins~',
      ],
      choices: [
        {
          label: 'Your pink pom-poms are iconic!',
          reply: [
            'Haha true! Two fluffy pink pom-poms as my official trademark! 🎀',
            'We should form the "Big B Duo" and sing on the tour bus!',
          ],
        },
        {
          label: "Let's race ear-helicopters! 🚁",
          reply: [
            'Ooh yes! Hooded helicopter mode looks SO cool in the sky! 🚁',
            'Three, two, one—first one over the cottage roof wins!',
          ],
        },
      ],
      farewellCloud: 'Big B Duo, roll out! ✨',
    },
    'peachy:heartie': {
      opening: [
        'Big B #2! Your pink pom-poms keep bobbing—makes me want to boop them 😂',
        { speaker: 'player', text: 'No tugging, Big B! They are strictly decorative!' },
        'Just teasing~ Your stripes and hood are super cozy, just like my heart knit sweater! ❤️',
      ],
      choices: [
        {
          label: "We're the coziest bunnies here!",
          reply: [
            '100%! If anyone gets chilly, one hug from us warms them right up! 🔥',
            "Let's grab stools by the campfire later~",
          ],
        },
        {
          label: 'Trade outfits for a day?',
          reply: [
            'Ooh yes! If we swap, even Giant B will get totally confused haha!',
            'Deal—just keep my drawstrings neat!',
          ],
        },
      ],
      farewellCloud: 'See ya around, Big B #2! ❤️',
    },
    'ribbonWhite:ribbonTan': {
      opening: [
        'White Chubby-Legs! Is your horse stance rock-solid today?! 🥋',
        { speaker: 'player', text: 'Please! I did 300 Shadowless Kicks before sunrise!' },
        'That is the spirit! The gym just hung a fresh punching bag—wanna test it? 🥊',
      ],
      choices: [
        {
          label: 'See you in the ring! 🦵',
          reply: [
            'Bring it on! The Chubby-Legs Grandmaster never holds back! 🥋💥',
            'Loser buys ten honey carrots at the BBQ!',
          ],
        },
        {
          label: "Let's sunbathe first, master~",
          reply: [
            'Haha wise! True martial artists know when to chill in the sun~ ☀️',
            'Just a bow and sunshine—pure bliss!',
          ],
        },
      ],
      farewellCloud: 'Chubby-Legs Dojo forever! 🥋',
    },
    'ribbonTan:ribbonWhite': {
      opening: [
        'Brown Chubby-Legs! Your mint polka-dot bow is tied extra crisp today~',
        { speaker: 'player', text: 'Thanks, twin! Your orange dots are popping too!' },
        'Now seriously—your last flying kick recovery was 0.1 seconds slow! More drills! 🥋',
      ],
      choices: [
        {
          label: 'Watch ten more right now! 🦵',
          reply: [
            'HI-YAH!! Now THAT had wind power! 💥',
            'The future of Chubby-Legs Kung Fu is bright!',
          ],
        },
        {
          label: 'Cool down with a bike ride?',
          reply: [
            'Chubby-leg pedal power beats the sports car haha! 🚲💨',
            "Let's race around the meadow loop!",
          ],
        },
      ],
      farewellCloud: 'Spar again soon, twin! 🥊',
    },
    'bluebell:willow': {
      opening: [
        "Wait—Sleepy?! You're actually out of bed?! ☀️",
        { speaker: 'player', text: 'Silly... I walked five steps and already need a nap...' },
        'Haha I was going to invite you to the swings, then forgot where I was walking...',
      ],
      choices: [
        {
          label: "Let's just sit and zone out",
          reply: [
            'Brilliant plan! You nap, I forget what day it is! ✨',
            'Most relaxed duo in Rabbit Kingdom~',
          ],
        },
        {
          label: 'Got any snacks to wake me up?',
          reply: [
            'I think I had carrot crackers... wait, did I already eat them? 😂',
            "No worries, let's wander toward the BBQ smell!",
          ],
        },
      ],
      farewellCloud: "Don't fall asleep standing up~ 💤",
    },
    'willow:bluebell': {
      opening: [
        'zZz... hey Silly, your blue flower looks a tiny bit crooked... 💤',
        { speaker: 'player', text: 'Wait really?! Left or right?!' },
        "Too sleepy to tell... come take a quick nap in the cottage and we'll check later~ 🛏️",
      ],
      choices: [
        {
          label: "Let's count carrots and nap!",
          reply: [
            'One carrot... two carrots... zZz... 🥕',
            'Tuck my gingham scarf in for me, okay~',
          ],
        },
        {
          label: 'Trampoline first to wake up!',
          reply: [
            'Trampoline?! I can nap mid-air too, you know... 💤',
            'Okay fine, three bounces and then bedtime!',
          ],
        },
      ],
      farewellCloud: 'zZz... see you later... 💤',
    },
    'maple:chloe': {
      opening: [
        'Floral! That vintage floral dress in the sunlight is pure magazine cover! ✨',
        { speaker: 'player', text: 'Say my name, your white fur collar is the trendiest piece in town!' },
        'Haha when we stand together, this meadow becomes Paris Fashion Week! 💃',
      ],
      choices: [
        {
          label: 'Photoshoot by the duck pond! 📸',
          reply: [
            'YES! The little ducks in the background will look iconic! 🦆✨',
            'Catch my fur collar catching the breeze!',
          ],
        },
        {
          label: 'Who wins Best Dressed today?',
          reply: [
            'A tie for #1, obviously! Vintage elegance meets chic edge~ 😎',
            "You're goddamn right we're both 10/10!",
          ],
        },
      ],
      farewellCloud: 'Fashion director signing off~ ✨',
    },
    'plum:velvet': {
      opening: [
        'Snowy! Still glowing spotless white—not a single speck of grass!',
        { speaker: 'player', text: 'Velvet! Your little black dress never shows stains—so lucky~' },
        'Haha standing side by side, we look like a cute black-and-white mochi pair! 🖤🤍',
      ],
      choices: [
        {
          label: 'Stay away from the BBQ smoke!',
          reply: [
            "I'll shield you from the soot so you stay snow-white! ✨",
            'And thanks for noticing my pink bunny charm~',
          ],
        },
        {
          label: 'Synchronized dress twirl!',
          reply: [
            'Wheee~ my black dress floats up and my bunny charm tickles my cheek haha!',
            'Best monochrome duo in the village! 👏',
          ],
        },
      ],
      farewellCloud: 'Monochrome squad, see you soon! 🖤🤍',
    },
  },
};

/**
 * Rich multi-topic interactive conversations for every single rabbit in the village.
 */
export const RABBIT_DIALOGUES: Record<Locale, Record<string, DialogueScript[]>> = {
  'zh-TW': {
    barnaby: [
      {
        opening: [
          '哈囉朋友仔！我頭先離開張辦公椅出嚟草地散下步，啲陽光好舒服呀～',
          '話時話，你覺得我係肥定係純粹毛多？老實答我！',
        ],
        choices: [
          {
            label: '絕對係毛多，超軟熟！✨',
            reply: [
              '哈哈識貨！！果然係真正嘅毛公仔專家！',
              '下次你凍嘅時候隨便過嚟攬我，免費暖爐任用～',
            ],
          },
          {
            label: '係有份量嘅王者氣場！👑',
            reply: [
              '講得好！兩粒大木鈕加埋寬厚身型，張辦公椅王座非我莫屬！',
              '行啦，巨B帶你巡視下王國！',
            ],
          },
          {
            label: '唔講呢啲，去唔去BBQ？🔥',
            reply: [
              '哎呀講起BBQ我個肚即刻咕咕聲！',
              '我最鍾意食蜜糖紅蘿蔔同脆皮腸仔，一陣爐邊見！🥕🌭',
            ],
          },
        ],
        farewellCloud: '巨B繼續出巡啦～☀️',
      },
      {
        opening: [
          '我啱啱試過坐入架鮮藍 Toyota Aygo，發覺我一坐低就填滿晒成個司機位😂',
          '不過好處係急煞車都完全唔會郁，安全感滿分！',
        ],
        choices: [
          {
            label: '下次載我兜一圈啦！🚗',
            reply: [
              '冇問題！或者我哋改搭觀光巴士，夠位俾成村兔一齊吹風！🚌',
              '坐穩啲呀，巨B老司機隨時開車！',
            ],
          },
          {
            label: '不如試下開耳仔直升機？🚁',
            reply: [
              '我咁大隻飛起上嚟，螺旋槳要轉到冒煙先得㗎哈哈！🚁',
              '不過為咗睇全村風景，拼咗啦！',
            ],
          },
        ],
        farewellCloud: '記得留位俾巨B呀！🚗',
      },
    ],
    clover: [
      {
        opening: [
          '……（望住天空發呆三秒）……哦！你好呀！',
          '我唔係木咀呆咗呀，我係喺度思考點解啲花開得咁靚～🌸',
        ],
        choices: [
          {
            label: '你條碎花裙仲靚過啲花！',
            reply: [
              '（耳仔輕輕紅咗一下）……多謝你呀！呢條碎花裙配麻布背心係我最愛～',
              '雖然我表情淡淡定，其實我心入面開心到跳緊舞㗎！✨',
            ],
          },
          {
            label: '行咁慢會唔會攰呀？',
            reply: [
              '對腳仔短係咁㗎啦，行兩步抖三分鐘先至係慢活哲學～',
              '唔使急，最緊要睇清楚草地每一朵小花！',
            ],
          },
        ],
        farewellCloud: '慢慢行，唔好趕呀～🌸',
      },
      {
        opening: [
          '細細聲話你知，我雖然細粒，但係食起BBQ上嚟可以食贏巨B㗎！',
          '啲棉花糖燒到外脆內軟，我一次過可以食五串！🍡',
        ],
        choices: [
          {
            label: '咁厲害！一齊去燒！🔥',
            reply: [
              '好呀！你幫我睇住支叉，我驚太重舉唔起哈哈～',
              '燒好第一粒就分你一半！',
            ],
          },
          {
            label: '食完記得去公園玩滑梯！🛝',
            reply: [
              '粉紅滑梯超好玩！我細粒瀡落嚟特別快，咻一聲就到底！',
              '陣間公園見呀～',
            ],
          },
        ],
        farewellCloud: '心入面好開心～✨',
      },
    ],
    bluebell: [
      {
        opening: [
          '哈欠……你好呀……我啱啱行咗十步，體力已經跌到剩返 15%……💤',
          '你搵我有咩事呀？如果係講緊邊度有舒服嘅床，我即刻精神晒！',
        ],
        choices: [
          {
            label: '小屋入面張床好軟呀！🛏️',
            reply: [
              '真係㗎？！我而家即刻過去霸位……唔好話俾蠢蠢聽呀！',
              '蓋住我條紅格仔巾瞓個靚覺，人生圓滿啦～💤',
            ],
          },
          {
            label: '有香噴噴燒粟米食喎！🌽',
            reply: [
              '（耳仔即刻豎直！）牛油粟米？！咁……我延遲十分鐘先瞓！',
              '食飽先瞓覺會發甜夢㗎～😋',
            ],
          },
          {
            label: '小心唔好俾人推落地呀！⚡',
            reply: [
              '嘿嘿，如果有人夠膽推我，我條紅格仔巾會召喚雷神之力㗎！⚡',
              '所以大家最好乖乖地俾我安靜瞓覺～',
            ],
          },
        ],
        farewellCloud: 'zZz…五分鐘後見…💤',
      },
      {
        opening: [
          '我頭先發咗個夢，夢見全條村變成一個巨型枕頭，連條水塘都係牛奶做嘅……',
          '醒咗之後有少少失望，不過見到你又開心返啦～',
        ],
        choices: [
          {
            label: '草地軟綿綿都似枕頭呀！',
            reply: [
              '又係喎！陽光曬到草地暖笠笠，隨時攤低都好舒服～☀️',
              '不如你都一齊攤五分鐘？',
            ],
          },
          {
            label: '醒神啲，去搭觀光巴士啦！🚌',
            reply: [
              '坐後座吹住風打瞌睡？呢個提議我舉晒雙耳贊成！🚌💤',
              '到站記得叫醒我呀～',
            ],
          },
        ],
        farewellCloud: '暖笠笠好適合午睡…💤',
      },
    ],
    maple: [
      {
        opening: [
          '日安呀～今日嘅陽光啱啱好，照落我條復古花裙度特別有氣質！✨',
          '你覺得我今日呢個造型值幾多分呀？',
        ],
        choices: [
          {
            label: '100分滿分再加10分！💯',
            reply: [
              '哎呀你好識欣賞呀～呢條暗色碎花裙係限量版嚟㗎！',
              '送你一個優雅轉圈做回禮～✨',
            ],
          },
          {
            label: '去水塘邊影相一定超靚！🦆',
            reply: [
              '我啱啱先喺水塘木橋邊影完一輯，啲鴨仔仲排隊望住我添！',
              '下次你幫我揸機，我擺個最靚嘅甫士！📸',
            ],
          },
        ],
        farewellCloud: '保持優雅，陣間見～🌸',
      },
      {
        opening: [
          '頭先見到西邊拳館又好熱鬧，啲兔仔打到飛晒毛出嚟😂',
          '好彩我企得遠，唔係整皺我條花裙就慘啦！',
        ],
        choices: [
          {
            label: '你唔會想上擂台玩下咩？',
            reply: [
              '我？我係走文青氣質路線㗎～除非有人踩爛我啲花！😤',
              '哈哈講笑咋，我最鍾意都係同大家和平散步！',
            ],
          },
          {
            label: '不如去盪千秋吹下風～',
            reply: [
              '盪千秋嗰陣裙擺飄起，畫面肯定好治癒！✨',
              '行啦，我哋一齊去北面公園！',
            ],
          },
        ],
        farewellCloud: '今日都要靚靚仔仔～✨',
      },
    ],
    plum: [
      {
        opening: [
          '你好呀！企近少少唔緊要，只要你對腳仔冇沾到泥就得啦～😂',
          '要做全村最白雪雪嘅兔仔，每日保養真係好唔容易㗎！',
        ],
        choices: [
          {
            label: '你啲白毛真係閃令令！✨',
            reply: [
              '多謝讚賞！秘訣就係日日曬溫和陽光，同埋離個BBQ煙囪遠三步！',
              '再配埋我條淡紫色圍裙，乾乾淨淨最治癒～💜',
            ],
          },
          {
            label: '我袋入面有濕紙巾借你！',
            reply: [
              '嘩！！你係天使咩？！即刻成為我最好嘅朋友！💕',
              '以後出街玩我一定第一個搵你！',
            ],
          },
        ],
        farewellCloud: '保持白雪雪～🤍',
      },
      {
        opening: [
          '我其實好想去試下燒番薯，但又驚啲炭灰飄落我條紫色圍裙度……',
          '點算好呢，又想食又驚污糟！😣',
        ],
        choices: [
          {
            label: '我幫你燒好再拎過嚟！🍠',
            reply: [
              '真係㗎？！咁我坐喺草地乾淨位等你，唔該晒你呀！✨',
              '記得揀條最甜最熱辣辣嘅！',
            ],
          },
          {
            label: '污糟少少返屋企拍拍就冇事！',
            reply: [
              '講得又啱喎！毛公仔最緊要玩得開心，拍兩下又白返晒！',
              '好！今日豁出去玩啦！🎉',
            ],
          },
        ],
        farewellCloud: '今日都要乾淨開心～💜',
      },
    ],
    willow: [
      {
        opening: [
          '咦？你好呀！我頭先好似有句好重要嘅說話想同你講……',
          '……等我諗三秒……咦，係咩嚟㗎呢？算啦！總之見到你好開心！😄',
        ],
        choices: [
          {
            label: '你朵藍花今日好靚喎！🌼',
            reply: [
              '係咩？！頭先風吹過我仲驚佢飛走咗添～',
              '摸一摸——仲喺度！安心晒！✨',
            ],
          },
          {
            label: '考下你：1+1等於幾多？',
            reply: [
              '呢題我識！！等於……三條紅蘿蔔！🥕🥕🥕',
              '咦？點解你笑嘅？唔係多一條先開心啲咩？😂',
            ],
          },
        ],
        farewellCloud: '咦？我本身要去邊話？🌼',
      },
      {
        opening: [
          '我頭先望住水塘啲鴨仔望咗好耐，點解佢哋唔使郁腳都可以飄喺水面呀？',
          '如果我戴住游泳圈落去，會唔會變咗一隻鴨仔兔？🦆',
        ],
        choices: [
          {
            label: '你係陸地最可愛嘅蠢蠢兔！',
            reply: [
              '嘿嘿多謝～雖然大家都叫我蠢蠢，其實我係大智若愚㗎！',
              '（轉咗個圈差啲暈低）哇～草地喺度轉呀！✨',
            ],
          },
          {
            label: '不如去玩轉轉盤仲過癮！🎠',
            reply: [
              '好呀好呀！轉到分唔清東西南北先最刺激！🌀',
              '我而家即刻行去……咦，公園喺左邊定右邊？',
            ],
          },
        ],
        farewellCloud: '原地轉圈最開心～🌀',
      },
    ],
    bean: [
      {
        opening: [
          '喂——！喺呢度呀！向下望多十度！！👋',
          '我雖然得手掌咁大隻，但係我嘅聲音同跳躍力都係巨人級數㗎！',
        ],
        choices: [
          {
            label: '迷你兔仔超可愛！想捧喺手心！',
            reply: [
              '嘿嘿可以呀～不過要輕手啲，唔好當我係壓力波咁捏我！😂',
              '坐喺手掌心睇風景其實係 VIP 座位嚟㗎！✨',
            ],
          },
          {
            label: '點解大家叫你吊頸兔㗎？',
            reply: [
              '噓～以前我係鎖匙扣掛飾嘛，日日吊住喺書包搖下搖下！',
              '而家嚟到兔兔王國終於自由落地啦，可以周圍狂跳！🎉',
            ],
          },
        ],
        farewellCloud: '迷你兔兔繼續冒險！✨',
      },
      {
        opening: [
          '我啱啱發現單車前面個花籃啱啱好裝得落我成隻兔！🚲',
          '仲有啲花陪住我，好似坐緊頭等艙咁舒服～',
        ],
        choices: [
          {
            label: '下次我踩單車載你兜風！',
            reply: [
              '一言為定！！不過唔好轉彎太急，費事我飛咗落草叢變隱藏道具！😂',
              '叮噹叮噹，迷你兔號出發！🔔',
            ],
          },
          {
            label: '彈床彈起你會唔會飛上月球？',
            reply: [
              '試過一次！差啲同隻耳仔直升機擦身而過呀哈哈！🚀',
              '細粒嘅特權就係彈得特別高！',
            ],
          },
        ],
        farewellCloud: '小心唔好踩親我呀～😂',
      },
    ],
    peachy: [
      {
        opening: [
          '哈囉！你睇我頂粉紅兔仔帽，兔兔戴住兔仔帽係咪雙重可愛呢？🎀',
          '兩粒粉紅波波行路仲會一彈一彈㗎！',
        ],
        choices: [
          {
            label: '好治癒！可以摸下粒波波嗎？',
            reply: [
              '輕輕掂一下就准你啦～唔好大力拉呀，拉實條繩我會變肉粽㗎😂',
              '暖笠笠係咪好舒服呢～',
            ],
          },
          {
            label: '你同大B邊個先係大B？',
            reply: [
              '大B着心心冷衫，我係大B 2號着間條加粉紅帽！',
              '我哋兩個一齊出現嘅時候，治癒度即刻乘以二！✨',
            ],
          },
        ],
        farewellCloud: '粉紅波波搖呀搖～🎀',
      },
      {
        opening: [
          '今日微風吹過嚟好涼爽，好彩我戴住毛毛帽完全唔怕凍～',
          '你有冇打算去BBQ場燒棉花糖呀？我想燒到金黃色！🍡',
        ],
        choices: [
          {
            label: '一陣爐邊一齊燒！🔥',
            reply: [
              '耶！記住唔好企太近火，燒燶我對粉紅帽耳就大件事啦！',
              '我帶定好心情過去等你～',
            ],
          },
          {
            label: '去公園玩蹺蹺板先啦！',
            reply: [
              '好呀！我哋一上一下，玩完再食嘢仲開胃！✨',
              '北面公園見！',
            ],
          },
        ],
        farewellCloud: '暖笠笠好開心～🎀',
      },
    ],
    chloe: [
      {
        opening: [
          '企定先——Say my name！😎',
          '記唔記得我叫咩名？答中先准同全村時裝總監傾偈！',
        ],
        choices: [
          {
            label: 'Say my name！😎',
            reply: [
              "You're goddamn right！！哈哈你果然記性好！",
              '黑長袖配白毛領加碎花裙，呢套穿搭全村冇第二隻兔駕馭到！✨',
            ],
          },
          {
            label: '全村最潮嘅時裝總監！',
            reply: [
              '哎呀呢個稱呼我好受落喎～加你十分品味分！💯',
              '得閒一齊行草地 catwalk 啦！',
            ],
          },
        ],
        farewellCloud: "You're goddamn right! 😎",
      },
      {
        opening: [
          '我頭先經過教堂紅地氈，發覺條紅地氈好適合行時裝騷！',
          '不過婚B望住我個眼神好似話「唔准搶我風頭」，所以我好識做行返出嚟😂',
        ],
        choices: [
          {
            label: '你去到邊度都係主場啦！',
            reply: [
              '哈哈識講嘢！條草地陽光咁靚，隨便企都係雜誌大片！📸',
              '陣間記得叫埋我影大合照～',
            ],
          },
          {
            label: '去BBQ場幫手品評下食材？',
            reply: [
              '好呀！連燒烤叉都要攞得有型先得！🔥😎',
              '走啦，香噴噴嗰邊！',
            ],
          },
        ],
        farewellCloud: '保持型格！✨',
      },
    ],
    bride: [
      {
        opening: [
          '歡迎嚟到兔兔婚禮現場！✨你睇我條白色緞面婚紗閃唔閃呀？',
          '話時話，你今日有冇帶人情利是過嚟先？🧧',
        ],
        choices: [
          {
            label: '封咗封大利是俾你哋！🧧',
            reply: [
              '嘩～多謝晒！！祝你日日開心、紅蘿蔔食極都有！💍✨',
              '陣間教堂紅地氈一定要企C位同我哋合照呀！📸',
            ],
          },
          {
            label: '用十條蜜糖紅蘿蔔頂數得唔得？🥕',
            reply: [
              '哈哈好啦好啦！睇喺你咁有誠意份上，勉為其難收紅蘿蔔人情！',
              '今晚BBQ順便燒埋佢～🔥',
            ],
          },
          {
            label: '新娘今日靚到發光！💐',
            reply: [
              '多謝你呀～頭上粒珍珠我都擦咗好耐㗎！✨',
              '小心唔好踩到我塊頭紗，陣間拋花球記得接住呀！',
            ],
          },
        ],
        farewellCloud: '教堂影相記得搵我～📸💍',
      },
      {
        opening: [
          '結B成日話佢着銀灰西裝全村最型，但明明我條婚紗先係全場焦點嘛！',
          '今晚我哋約咗去拳館打返場，贏咗嗰個唔使洗碗！🥊',
        ],
        choices: [
          {
            label: '我撐婚B贏！必勝！💪',
            reply: [
              '有眼光！！新娘嘅花球連環拳唔係講笑㗎！💐🥊',
              '陣間去擂台邊幫我打氣呀！',
            ],
          },
          {
            label: '兩公婆和和氣氣一齊洗啦～',
            reply: [
              '哈哈講得又啱～咁打完拳一齊洗碗，順便當飯後運動！💕',
              '多謝你做和事佬呀～',
            ],
          },
        ],
        farewellCloud: '記得嚟教堂打卡呀！💐',
      },
    ],
    groom: [
      {
        opening: [
          '你好你好！多謝蒞臨我同婚B嘅盛大婚禮！🎩💍',
          '我件銀灰西裝襯唔襯？順便問聲，人情係俾現金定轉數快呀？🧧',
        ],
        choices: [
          {
            label: '即刻轉數快過數！📱🧧',
            reply: [
              '多謝晒老闆！！人情簿已經幫你寫咗個超大個「VIP」字！✨',
              '今晚BBQ燒烤場任食任飲，我請客！🔥',
            ],
          },
          {
            label: '新郎哥今日好帥氣！',
            reply: [
              '哈哈多謝！我今朝熨咗件西裝半個鐘，連跳起都唔會皺！',
              '不過講真，最靚都係我隔離嘅婚B啦～💍',
            ],
          },
        ],
        farewellCloud: 'PayMe / FPS 全歡迎！🧧',
      },
      {
        opening: [
          '細細聲問你，如果陣間喺拳擊擂台唔小心贏咗婚B，我係咪會冇飯食？💦',
          '輸咗又要洗碗，贏咗又驚佢嬲，新郎哥好難做呀哈哈！😂',
        ],
        choices: [
          {
            label: '讓一讓新娘最穩陣啦！',
            reply: [
              '師兄果然係過來人！洗碗好過跪紅蘿蔔嘛～😂',
              '多謝指點迷津！',
            ],
          },
          {
            label: '全力以赴先係尊重對手！🥊',
            reply: [
              '有道理！咁我出七成功力，打場精彩嘅世紀夫妻大戰！💥',
              '記得嚟擂台邊睇戲呀！',
            ],
          },
        ],
        farewellCloud: '新郎哥繼續迎賓啦！💍',
      },
    ],
    ribbonWhite: [
      {
        opening: [
          '哈呀！朋友仔，睇你步履輕盈，係咪都有練過幾手功夫呀？🥋',
          '我係粗腳門大弟子——白色粗腳兔！我條橙色波點絲帶係武林標誌！',
        ],
        choices: [
          {
            label: '教我一招佛山無影腳！🦵',
            reply: [
              '好！記住口訣：腳要粗、下盤穩、起跳要高，喺半空連踢十腳！💥',
              '按 K 鍵就可以練功夫，一齊發揚粗腳神功啦！🥋',
            ],
          },
          {
            label: '唔著衫淨係綁絲帶唔凍咩？',
            reply: [
              '習武之兔氣血旺盛，加上一身濃密白毛，冬天都暖笠笠！🔥',
              '仲可以減少風阻，飛腳快多兩成！💨',
            ],
          },
        ],
        farewellCloud: '每日三百下無影腳！🥋',
      },
      {
        opening: [
          '拳館個沙包俾我同啡色粗腳兔踢爆咗三個，館長而家見到我哋都驚😂',
          '你得閒過嚟西邊拳館參觀下啦，有標準擂台㗎！🥊',
        ],
        choices: [
          {
            label: '一定過嚟睇你哋切磋！',
            reply: [
              '好！到時睇我使出絕招「粗腳旋風踢」！🌪️🦵',
              '企穩啲呀，拳風好勁㗎！',
            ],
          },
          {
            label: '練完功夫記得食嘢補充體力！',
            reply: [
              '講得啱！練完即刻去BBQ食兩條脆皮腸仔，長多啲肌肉！🌭',
              '多謝關心呀朋友！',
            ],
          },
        ],
        farewellCloud: '拳館見！🥊',
      },
    ],
    ribbonTan: [
      {
        opening: [
          '承讓承讓！粗腳門掌門人——啡色粗腳兔在此！🥋',
          '薄荷綠波點絲帶配一身焦糖毛，既清新又有宗師風範，係咪好型？',
        ],
        choices: [
          {
            label: '宗師！請收我為徒！🙇',
            reply: [
              '哈哈好說好說！入門第一課：每日繞草地跑三圈，再跳上彈床練輕功！',
              '練成之後，全村冇隻兔推得郁你！💪',
            ],
          },
          {
            label: '你同白色粗腳兔邊個勁啲？',
            reply: [
              '我哋係孖公仔，功力不相伯仲！今日佢快啲，聽日我狠啲～',
              '總之喺擂台上一定打到叮叮噹噹！🔔🥊',
            ],
          },
        ],
        farewellCloud: '紮馬要穩，飲多啲水～🥋',
      },
      {
        opening: [
          '其實除咗練功夫之外，我都好鍾意喺陽光草地靜靜地曬太陽～☀️',
          '靜如處兔，動如飛腳，呢啲先叫武學最高境界！',
        ],
        choices: [
          {
            label: '好有哲理呀掌門人！',
            reply: [
              '哈哈過獎過獎～不如一齊去水塘邊打坐五分鐘？',
              '順便聽下鴨仔叫，修身養性！🦆',
            ],
          },
          {
            label: '陣間一齊搭巴士兜風？🚌',
            reply: [
              '好呀！坐巴士嗰陣我喺心入面默念拳譜，一舉兩得！🚌🥋',
              '出發記得叫埋我！',
            ],
          },
        ],
        farewellCloud: '武運昌隆！🥋✨',
      },
    ],
    shaggy: [
      {
        opening: [
          'Yo～ROSE 登場！自帶溫柔 BGM～🌹',
          '你睇我隻垂落嚟嘅右耳仔，係咪好有文藝大哥哥感覺呀？',
        ],
        choices: [
          {
            label: '垂耳加格仔煲呔超紳士！',
            reply: [
              '多謝誇獎～呢條深藍格仔蝴蝶結係我精心挑選㗎！🎀',
              '雖然行路慢少少，但大毛球就要從容優雅嘛～',
            ],
          },
          {
            label: '你啲毛好似泰迪熊呀！',
            reply: [
              '喂！！我係兔仔唔係熊仔呀！！😂（激動到隻垂耳都彈起咗一下）',
              '好啦好啦，睇喺你話我毛茸茸好攬份上，原諒你啦～',
            ],
          },
        ],
        farewellCloud: 'ROSE 優雅退場～🌹',
      },
      {
        opening: [
          '同你講個小秘密：我啲長毛每日要梳足三個鐘先唔會打結😂',
          '所以每次坐鮮藍 Aygo 開天窗吹大風，落車都要重新梳過！',
        ],
        choices: [
          {
            label: '吹亂咗都有凌亂美呀！✨',
            reply: [
              '哎呀你真識講嘢！咁以後坐 Aygo 吹風我都唔怕啦！🚗💨',
              '大毛球吹風特別清爽～',
            ],
          },
          {
            label: '我幫你順返啲毛毛～',
            reply: [
              '嘩好舒服呀～差啲好似訓覺兔咁原地瞓着添！😌',
              '多謝你呀朋友仔！',
            ],
          },
        ],
        farewellCloud: '記得保持毛毛順滑～🌹',
      },
    ],
    heartie: [
      {
        opening: [
          '嗨呀！我係正版大B～❤️你睇我件米白色心心冷衫，係咪好暖好治癒？',
          '胸口啲小紅心全部都係送俾好朋友嘅！',
        ],
        choices: [
          {
            label: '心心冷衫配牛仔褲超潮！✨',
            reply: [
              '多謝你呀～而且兩條長帽繩行路嗰陣飄來飄去，好有動感㗎！',
              '不過成日有頑皮兔想偷拉我條帽繩😂',
            ],
          },
          {
            label: '一隻眼睇世界會唔會唔方便？',
            reply: [
              '完全唔會呀！一隻眼一樣睇到晒全村嘅陽光、花海同好朋友～✨',
              '而且我直覺超準，邊度有好食嘅BBQ我隔住條村都聞到！🔥',
            ],
          },
        ],
        farewellCloud: '送你一粒大心心～❤️',
      },
      {
        opening: [
          '今日好猶豫呀：究竟入小屋瞓個懶覺好，定係去草地開耳仔直升機好呢？',
          '不如你幫我揀一個啦！',
        ],
        choices: [
          {
            label: '開耳仔直升機飛上天！🚁',
            reply: [
              '好！一於飛上天空俯瞰成個兔兔王國！🚁✨',
              '喺上面望落去，每間小屋都好似童話積木咁靚！',
            ],
          },
          {
            label: '先去BBQ食飽再入屋瞓！🔥🛏️',
            reply: [
              '哇呢個係完美行程！！食飽燒棉花糖再攤上床，幸福度爆燈！',
              '聽你話，即刻出發！',
            ],
          },
        ],
        farewellCloud: '今日心情超好！❤️',
      },
    ],
    velvet: [
      {
        opening: [
          '你好呀～有冇留意到我條頸飾係一隻粉紅色兔頭呀？🎀',
          '每次我跳起嗰陣，佢對細耳仔就會掃到我塊面，痕到我忍唔住笑😂',
        ],
        choices: [
          {
            label: '黑裙配粉紅兔飾好有型！🖤',
            reply: [
              '係咪呢～酷酷嘅小黑裙加一點點可愛粉紅，反差萌滿分！✨',
              '數下我成身夾埋有幾多隻兔耳仔？哈哈，四隻呀！',
            ],
          },
          {
            label: '轉個圈俾我睇下條裙～',
            reply: [
              '好呀！睇住——咻✨裙擺飄起嘅感覺好似跳緊芭蕾舞！',
              '今日草地啲風都好配合我嘅節奏～',
            ],
          },
        ],
        farewellCloud: '黑裙轉圈圈～🖤✨',
      },
      {
        opening: [
          '我好鍾意東南面小屋附近嘅草地，安靜得嚟又睇得見成個村莊～',
          '得閒過嚟坐低傾下偈，唔好成日淨係顧住揸車飛嚟飛去呀！',
        ],
        choices: [
          {
            label: '好呀，下次帶埋零食過嚟！',
            reply: [
              '太好啦！我最鍾意食香甜嘅燒番薯同棉花糖～🍠🍡',
              '我喺草地等你呀！',
            ],
          },
          {
            label: '一齊去公園玩彈床啦！',
            reply: [
              '哈哈上彈床我條兔頭頸飾肯定掃到我笑足全程！🤸‍♀️',
              '走啦，去試下彈得有幾高！',
            ],
          },
        ],
        farewellCloud: '下次再搵我傾偈呀～🖤',
      },
    ],
    poppy: [
      {
        opening: [
          '哈囉！！你睇我個白色兔頭手袋，連個袋都有對粉紅耳仔㗎！👜✨',
          '估下我個袋入面而家裝咗幾多粒糖？估中有獎！',
        ],
        choices: [
          {
            label: '估有十粒彩虹糖！🍬',
            reply: [
              '叮叮叮！差唔多估中——其實有十二粒，仲有兩條迷你紅蘿蔔餅！',
              '分你兩粒士多啤梨味嘅，食完甜到入心～🍓🍬',
            ],
          },
          {
            label: '係咪裝滿晒野餐好嘢？🧺',
            reply: [
              '俾你睇穿晒添！三文治、糖果、果汁全部收埋喺兔頭袋入面！',
              '隨時可以開野餐派對，記得預你一份！🎉',
            ],
          },
        ],
        farewellCloud: '揹好手袋去野餐啦～👜',
      },
      {
        opening: [
          '一身黑毛配蜜桃粉紅同酒紅裙，係咪好似去緊下午茶派對呢？☕',
          '我啱啱喺水塘邊睇鴨仔，佢哋好似都想睇我個兔頭手袋入面有咩食😂',
        ],
        choices: [
          {
            label: '鴨仔都識揀最有品味嘅兔！',
            reply: [
              '哈哈講得太啱啦！啲鴨仔仲跟住我行咗三步添🦆',
              '下次一齊去水塘邊開下午茶會啦～',
            ],
          },
          {
            label: '去搭觀光巴士兜風啦！🚌',
            reply: [
              '好主意！我個袋咁多零食，坐巴士嗰陣可以請全車兔食！🚌🍬',
              '做全村最受歡迎乘客！',
            ],
          },
        ],
        farewellCloud: '有糖隨時搵我拎呀～🍬',
      },
    ],
    noel: [
      {
        opening: [
          'Ho Ho Ho～聖誕快樂呀朋友仔！🎄✨',
          '歡迎光臨兔兔王國聖誕禮物攤！唔理幾月幾號，呢度日日都係聖誕節！',
        ],
        choices: [
          {
            label: '我想揀份神秘聖誕禮物！🎁',
            reply: [
              '好呀！呢份用金色絲帶包住嘅禮物送俾你——入面裝滿「全村最治癒嘅好運」！✨',
              '仲附送聖誕兔嘅大大微笑一個～🎄',
            ],
          },
          {
            label: '你隻耳仔點解包成禮物咁？🎀',
            reply: [
              '哈哈！我自己綁個金色蝴蝶結上去㗎，話晒我係聖誕兔，成隻兔都係禮物嘛！',
              '係咪好有節日氣氛呢？🔔',
            ],
          },
        ],
        farewellCloud: '聖誕快樂！日日開心～🎄',
      },
      {
        opening: [
          '我每日都守住呢個聖誕小攤等大家過嚟玩，睇住成村兔仔跳跳下好治癒～',
          '如果行攰咗，隨時返嚟我呢度睇下閃令令嘅聖誕燈飾休息下！✨',
        ],
        choices: [
          {
            label: '辛苦晒聖誕兔店長！',
            reply: [
              '唔辛苦唔辛苦！見到大家開開心心就係我最好嘅聖誕禮物啦～🎁',
              '記得去BBQ爐邊食多啲好嘢呀！',
            ],
          },
          {
            label: '你唔會想離開檔口去玩咩？',
            reply: [
              '嘿嘿，如果你點擊切換控制我，我就可以即刻放假出去跑草地、揸車同玩滑梯㗎！🚗🛝',
              '到時記得帶我兜風呀！',
            ],
          },
        ],
        farewellCloud: '禮物攤永遠歡迎你～🎁',
      },
    ],
  },
  en: {
    barnaby: [
      {
        opening: [
          'Hey there, friend! Took a little break from my office chair to enjoy the sunny meadow~',
          'Be honest with me: am I chubby, or am I just extra, gloriously fluffy?',
        ],
        choices: [
          {
            label: '100% pure extra fluff! ✨',
            reply: [
              'Haha, a true plushie connoisseur! I knew you had great taste!',
              'Whenever you need a cozy hug or a windbreak, Giant B is on duty~',
            ],
          },
          {
            label: 'Pure royal chair-king energy! 👑',
            reply: [
              'Now that is what I like to hear! Big wooden buttons, big presence!',
              'Come on, let us patrol the kingdom together!',
            ],
          },
          {
            label: 'Never mind—want some BBQ? 🔥',
            reply: [
              'Ooh, just hearing "BBQ" made my tummy rumble!',
              'Save me a honey carrot and a crispy sausage by the fire! 🥕🌭',
            ],
          },
        ],
        farewellCloud: 'Giant B patrolling the meadow~ ☀️',
      },
      {
        opening: [
          'I tried sitting in the bright blue Toyota Aygo earlier and filled up the entire seat 😂',
          'On the bright side, zero sliding around during sharp turns—maximum safety!',
        ],
        choices: [
          {
            label: 'Take me for a spin sometime! 🚗',
            reply: [
              'Deal! Or we can hop on the tour bus so the whole bunny squad fits! 🚌',
              'Buckle up, Captain Giant B is ready!',
            ],
          },
          {
            label: 'Try ear-helicopter mode? 🚁',
            reply: [
              'At my size, my ears have to spin at turbo speed to lift off haha! 🚁',
              'Totally worth it for the rooftop view though!',
            ],
          },
        ],
        farewellCloud: 'Save a seat for Giant B! 🚗',
      },
    ],
    clover: [
      {
        opening: [
          '... (stares peacefully at the clouds for 3 seconds) ...Oh! Hello there!',
          "I wasn't zoned out—I was deeply contemplating how pretty these wildflowers are~ 🌸",
        ],
        choices: [
          {
            label: 'Your floral dress is prettier!',
            reply: [
              '(ears blush ever so slightly) ...Thank you! My floral dress and linen vest are my favorite~',
              'My face stays calm, but inside I am doing happy bunny hops! ✨',
            ],
          },
          {
            label: 'Do those tiny paws get tired?',
            reply: [
              'Two hops forward, three minutes of resting—that is the art of slow living~',
              'No rush at all when the grass is this soft!',
            ],
          },
        ],
        farewellCloud: 'Take it slow and enjoy the flowers~ 🌸',
      },
      {
        opening: [
          'Little secret: I may be petite, but I can out-eat Giant B at the BBQ campfire!',
          'Golden toasted marshmallows? I can easily polish off five skewers! 🍡',
        ],
        choices: [
          {
            label: "Let's go roast some right now! 🔥",
            reply: [
              'Yay! Help me hold the skewer if it gets too heavy haha~',
              'I will share the very first golden marshmallow with you!',
            ],
          },
          {
            label: 'Hit the pink slide after! 🛝',
            reply: [
              'Ooh yes! Being small makes me zoom down that pink chute extra fast!',
              'See you at the north playground~',
            ],
          },
        ],
        farewellCloud: 'Quietly super happy~ ✨',
      },
    ],
    bluebell: [
      {
        opening: [
          '*yawn*... Hey friend... I walked ten whole steps and my battery is down to 15%... 💤',
          'Unless you are telling me where the softest bed is, I might nap right here!',
        ],
        choices: [
          {
            label: 'The cottage bed is super soft! 🛏️',
            reply: [
              'Really?! Calling dibs right now... shh, do not tell Silly!',
              'With my red gingham scarf as a blanket, life is complete~ 💤',
            ],
          },
          {
            label: 'Fresh butter corn at the BBQ! 🌽',
            reply: [
              '(ears perk straight up!) Butter corn?! Okay... nap postponed by ten minutes!',
              'A full tummy guarantees sweeter carrot dreams~ 😋',
            ],
          },
          {
            label: 'Watch out for playful shoves! ⚡',
            reply: [
              'Hehe, anyone who shoves me awakens the Thunder Scarf of Thor! ⚡',
              'So everybody better let me snooze in peace~',
            ],
          },
        ],
        farewellCloud: 'zZz... see you in 5 minutes... 💤',
      },
      {
        opening: [
          'I dreamed the whole village turned into one giant pillow, and the pond was warm milk...',
          'A tiny bit sad to wake up, but seeing you cheered me right back up~',
        ],
        choices: [
          {
            label: 'The sunny grass is pillow-soft!',
            reply: [
              'True! Warm sunshine + soft meadow = instant outdoor bed~ ☀️',
              'Care to lie down for five minutes too?',
            ],
          },
          {
            label: 'Wake up with a tour bus ride! 🚌',
            reply: [
              'Napping in the back seat with a gentle breeze? Both ears up for that! 🚌💤',
              'Just wake me up at the BBQ stop~',
            ],
          },
        ],
        farewellCloud: 'Perfect weather for a nap... 💤',
      },
    ],
    maple: [
      {
        opening: [
          'Good day~ The afternoon sun makes my vintage floral dress look simply radiant! ✨',
          'Be honest—what score does today’s outfit deserve?',
        ],
        choices: [
          {
            label: '110 out of 100! 💯',
            reply: [
              'Oh, you have such a refined eye! This dark floral print is limited edition~',
              'Accept one graceful twirl as my thank-you! ✨',
            ],
          },
          {
            label: 'Pond photoshoot time! 🦆',
            reply: [
              'I just posed on the wooden pier—the duckies lined up to watch!',
              'Next time be my photographer and catch my best angle! 📸',
            ],
          },
        ],
        farewellCloud: 'Stay graceful, see you soon~ 🌸',
      },
      {
        opening: [
          'The west boxing gym sounded super lively earlier—fluff flying everywhere! 😂',
          'Good thing I kept my distance, I cannot risk wrinkling my dress!',
        ],
        choices: [
          {
            label: 'Ever tempted to try the ring?',
            reply: [
              'Me? I am strictly an elegance bunny—unless someone steps on my flowers! 😤',
              'Haha just kidding, peaceful strolls are my favorite!',
            ],
          },
          {
            label: 'Let us try the park swings~',
            reply: [
              'Swinging in the breeze with my dress floating? Pure storybook magic! ✨',
              'Lead the way to the north park!',
            ],
          },
        ],
        farewellCloud: 'Looking fabulous all day~ ✨',
      },
    ],
    plum: [
      {
        opening: [
          'Hello! You can come closer—as long as your paws are completely mud-free! 😂',
          'Staying the whitest, fluffiest bunny in the kingdom takes serious dedication!',
        ],
        choices: [
          {
            label: 'Your white fur is sparkling! ✨',
            reply: [
              'Thank you! My secret is gentle sunshine and standing 3 steps back from BBQ smoke!',
              'Paired with my lavender pinafore, spotless perfection~ 💜',
            ],
          },
          {
            label: 'I brought wet wipes just in case!',
            reply: [
              'Whoa!! Are you an angel?! Instant best-friend status unlocked! 💕',
              'I am definitely inviting you on every adventure!',
            ],
          },
        ],
        farewellCloud: 'Staying snowy-clean~ 🤍',
      },
      {
        opening: [
          'I really want a roasted sweet potato, but what if soot drifts onto my lavender apron...',
          'The eternal dilemma: tasty snacks versus spotless fur! 😣',
        ],
        choices: [
          {
            label: "I'll roast one and bring it over! 🍠",
            reply: [
              'Really?! You are the sweetest! I will wait on the cleanest patch of grass! ✨',
              'Pick the warmest, sweetest one for me!',
            ],
          },
          {
            label: 'One quick shake and fluff is clean!',
            reply: [
              'You know what, you are right! Plushies are meant to have fun!',
              'Alright, today I am diving straight into adventure! 🎉',
            ],
          },
        ],
        farewellCloud: 'Clean, cozy, and happy~ 💜',
      },
    ],
    willow: [
      {
        opening: [
          'Oh! Hi friend! I had something super important to tell you a second ago...',
          '...give me three seconds... nope, totally forgot! Either way, yay for seeing you! 😄',
        ],
        choices: [
          {
            label: 'Your blue flower looks cute! 🌼',
            reply: [
              'Really?! The breeze blew earlier and I worried it flew off~',
              '*pat pat* Still right there! Phew! ✨',
            ],
          },
          {
            label: 'Pop quiz: what is 1 + 1?',
            reply: [
              'Ooh I know this one!! It equals... three carrots! 🥕🥕🥕',
              'Wait why are you laughing? One bonus carrot makes everyone happier! 😂',
            ],
          },
        ],
        farewellCloud: 'Wait... where was I going? 🌼',
      },
      {
        opening: [
          'I watched the pond ducks for ages—how do they float without even kicking?!',
          'If I wear a floatie, do I become a duck-bunny? 🦆',
        ],
        choices: [
          {
            label: 'You are the cutest Silly bunny!',
            reply: [
              'Hehe thanks~ Everyone calls me Silly, but I am secretly a cheerful genius!',
              '*spins in a circle* Whoa~ the meadow is spinning too! ✨',
            ],
          },
          {
            label: 'Try the park spinner instead! 🎠',
            reply: [
              'YES! Spinning until left becomes right is the best! 🌀',
              'Heading there now... wait, is the park left or right?',
            ],
          },
        ],
        farewellCloud: 'Spinning in circles is fun~ 🌀',
      },
    ],
    bean: [
      {
        opening: [
          'Heyyy!! Down here! Tilt your gaze ten degrees lower!! 👋',
          'I may be palm-sized, but my voice and hops are giant-tier!',
        ],
        choices: [
          {
            label: 'So tiny and cute! Palm rides!',
            reply: [
              'Hehe okay~ just hold me gently, do not squish me like a stress ball! 😂',
              'Riding in a palm is basically first-class sightseeing! ✨',
            ],
          },
          {
            label: 'How do you hop so high?!',
            reply: [
              'Compressed plushie spring power! Less weight means turbo liftoff! 🚀',
              'Watch me clear a whole daisy bush in one hop!',
            ],
          },
        ],
        farewellCloud: 'Micro bunny on patrol! ✨',
      },
      {
        opening: [
          'Just discovered I fit PERFECTLY inside the bicycle’s front flower basket! 🚲',
          'Surrounded by flowers—it feels like a VIP carriage~',
        ],
        choices: [
          {
            label: "I'll pedal you around sometime!",
            reply: [
              'Deal!! Just take turns gently so I do not launch into a flowerbed! 😂',
              'Ring-ring, Mini B Express departing! 🔔',
            ],
          },
          {
            label: 'What happens on the trampoline?',
            reply: [
              'Tried it once! Almost high-fived a flying helicopter bunny! 🚀',
              'Tiny size = maximum bounce!',
            ],
          },
        ],
        farewellCloud: "Don't step on me~ 😂",
      },
    ],
    peachy: [
      {
        opening: [
          'Hiya! Look at my pink bunny-ear hood—a bunny wearing bunny ears is double cute, right? 🎀',
          'And my two pink pom-poms bounce with every step!',
        ],
        choices: [
          {
            label: 'So cozy! Can I boop a pom-pom?',
            reply: [
              'One gentle boop allowed~ just do not pull the strings or I turn into a dumpling! 😂',
              'Super soft and snuggly, right~',
            ],
          },
          {
            label: 'Wait, Big B or Big B #2?',
            reply: [
              'Big B wears the heart sweater; I am Big B #2 with stripes and the pink hood!',
              'Together we double the village coziness! ✨',
            ],
          },
        ],
        farewellCloud: 'Pink pom-poms bouncing along~ 🎀',
      },
      {
        opening: [
          'That breeze feels lovely, and my fleece hood keeps my ears toasty warm~',
          'Heading to the BBQ later? I want to toast a golden marshmallow! 🍡',
        ],
        choices: [
          {
            label: 'Meet you by the campfire! 🔥',
            reply: [
              'Yay! I will stay careful so my pink hood ears do not get toasty too!',
              'See you at the BBQ!',
            ],
          },
          {
            label: 'Seesaw at the park first!',
            reply: [
              'Ooh yes! Up and down to work up an appetite! ✨',
              'Catch you at the north playground!',
            ],
          },
        ],
        farewellCloud: 'Snug as a plushie in a hood~ 🎀',
      },
    ],
    chloe: [
      {
        opening: [
          'Hold it right there—Say my name! 😎',
          'Remember it? Only true fans get to chat with the village fashion director!',
        ],
        choices: [
          {
            label: 'Say my name! 😎',
            reply: [
              "You're goddamn right!! Haha, sharp memory!",
              'Black knit, white fur collar, floral skirt—unmatched meadow couture! ✨',
            ],
          },
          {
            label: 'The trendiest bunny in town!',
            reply: [
              'Ooh I like that title—plus ten style points for you! 💯',
              'Walk the meadow runway with me anytime!',
            ],
          },
        ],
        farewellCloud: "You're goddamn right! 😎",
      },
      {
        opening: [
          'Walked past the chapel red carpet earlier—total fashion-show vibes!',
          'Bride B gave me a look like "hands off my spotlight," so I gracefully strutted out 😂',
        ],
        choices: [
          {
            label: 'Everywhere you go is a runway!',
            reply: [
              'Haha facts! With lighting like this, every step is a photoshoot! 📸',
              'Grab me for the next group photo~',
            ],
          },
          {
            label: 'Critique the BBQ menu with me?',
            reply: [
              'Deal! Even holding a roasting skewer requires impeccable posture! 🔥😎',
              'Lead the way to the campfire!',
            ],
          },
        ],
        farewellCloud: 'Stay stylish! ✨',
      },
    ],
    bride: [
      {
        opening: [
          'Welcome to our bunny wedding! ✨ Look how my satin gown sparkles in the sun!',
          'Quick question—did you bring a wedding red packet today? 🧧',
        ],
        choices: [
          {
            label: 'Here is a giant red packet! 🧧',
            reply: [
              'Aww thank you!! Wishing you endless sunshine and crunchy carrots! 💍✨',
              'Definitely jump onto the chapel red carpet for a photo with us! 📸',
            ],
          },
          {
            label: 'Will ten honey carrots do? 🥕',
            reply: [
              'Haha deal! For a friend this thoughtful, carrot red packets are accepted!',
              'We will roast them at the BBQ celebration tonight~ 🔥',
            ],
          },
          {
            label: 'You look radiant, Bride B! 💐',
            reply: [
              'Thank you so much~ I polished my pearl bow all morning! ✨',
              'Watch out for my veil—and get ready to catch the bouquet!',
            ],
          },
        ],
        farewellCloud: 'Come take chapel photos! 📸💍',
      },
      {
        opening: [
          'Groom B thinks his silver tux steals the show, when obviously my gown is the star!',
          'We scheduled a boxing ring match later—winner skips dish duty! 🥊',
        ],
        choices: [
          {
            label: 'Cheering for Bride B! 💪',
            reply: [
              'Smart pick!! Nobody survives my Bouquet Flurry Punch! 💐🥊',
              'Come cheer ringside!',
            ],
          },
          {
            label: 'Wash the dishes together~',
            reply: [
              'Haha fair point~ post-match dishwashing counts as newlywed bonding! 💕',
              'Thanks for being the peacemaker~',
            ],
          },
        ],
        farewellCloud: 'See you under the wedding arch! 💐',
      },
    ],
    groom: [
      {
        opening: [
          'Welcome, welcome! Thanks for celebrating with Bride B and me! 🎩💍',
          'Silver tux looking crisp? Also—cash or PayMe for the wedding gift? 🧧',
        ],
        choices: [
          {
            label: 'Sent via PayMe! 📱🧧',
            reply: [
              'Much appreciated, VIP guest!! Your name is starred in our guestbook! ✨',
              'Tonight’s BBQ feast is officially on the newlyweds! 🔥',
            ],
          },
          {
            label: 'Looking super sharp, Groom B!',
            reply: [
              'Haha thanks! Pressed this tux for half an hour—wrinkle-free even mid-hop!',
              'Still, Bride B easily outshines me today~ 💍',
            ],
          },
        ],
        farewellCloud: 'Cash, PayMe, or carrots welcome! 🧧',
      },
      {
        opening: [
          'Between us—if I accidentally beat Bride B in the boxing ring, am I in trouble? 💦',
          'Lose and I wash dishes; win and I sleep on the couch! Tough call 😂',
        ],
        choices: [
          {
            label: 'Let the bride win, trust me!',
            reply: [
              'Spoken like a wise sage! Washing dishes beats a grumpy bride~ 😂',
              'Thanks for the life-saving advice!',
            ],
          },
          {
            label: 'Give it 100% out of respect! 🥊',
            reply: [
              'True! I will give a clean 70% for an epic newlywed showdown! 💥',
              'Come watch ringside!',
            ],
          },
        ],
        farewellCloud: 'Groom B back on host duty! 💍',
      },
    ],
    ribbonWhite: [
      {
        opening: [
          'HI-YAH! Light footwork, friend—have you trained in Kung Fu too? 🥋',
          'I am White Chubby-Legs! This orange polka-dot bow is our dojo’s pride!',
        ],
        choices: [
          {
            label: 'Teach me the Shadowless Kick! 🦵',
            reply: [
              'Listen close: sturdy stance, mega leap, ten rapid kicks mid-air! 💥',
              'Press K anytime to practice Kung Fu with us! 🥋',
            ],
          },
          {
            label: 'Not chilly in just a bow?',
            reply: [
              'Martial arts spirit plus thick white fluff keeps me warm all year! 🔥',
              'Plus less wind drag = 20% faster flying kicks! 💨',
            ],
          },
        ],
        farewellCloud: '300 kicks a day! 🥋',
      },
      {
        opening: [
          'Brown Chubby-Legs and I already busted three punching bags at the gym 😂',
          'Drop by the west boxing gym anytime—we have a proper ring!',
        ],
        choices: [
          {
            label: "I'll come watch you spar!",
            reply: [
              'Awesome! Watch out for my Chubby-Leg Hurricane Kick! 🌪️🦵',
              'Hold onto your ears—the wind is fierce!',
            ],
          },
          {
            label: 'Refuel at the BBQ after!',
            reply: [
              'Good call! Two grilled sausages after training = peak gains! 🌭',
              'Thanks for looking out, friend!',
            ],
          },
        ],
        farewellCloud: 'See you at the gym! 🥊',
      },
    ],
    ribbonTan: [
      {
        opening: [
          'Greetings! Grandmaster of the Chubby-Legs Dojo—Brown Chubby-Legs at your service! 🥋',
          'Mint polka-dot bow + caramel fluff: refreshing AND formidable, right?',
        ],
        choices: [
          {
            label: 'Master, accept me as a student! 🙇',
            reply: [
              'Haha gladly! Lesson one: three laps around the meadow and trampoline jumps!',
              'Soon nobody in the village will be able to budge you! 💪',
            ],
          },
          {
            label: 'Who is stronger—you or your twin?',
            reply: [
              'We are evenly matched! Some days White is faster, other days I strike harder~',
              'Either way, the ring bell always means a great show! 🔔🥊',
            ],
          },
        ],
        farewellCloud: 'Stay hydrated and keep training~ 🥋',
      },
      {
        opening: [
          'Between Kung Fu sessions, I love quietly soaking up the meadow sunshine~ ☀️',
          'Calm as a plushie, swift as a flying kick—that is true mastery!',
        ],
        choices: [
          {
            label: 'So philosophical, Grandmaster!',
            reply: [
              'Haha you flatter me~ Care to meditate by the duck pond for five minutes?',
              'Duck quacks are surprisingly zen! 🦆',
            ],
          },
          {
            label: 'Hop on the tour bus later? 🚌',
            reply: [
              'Sure! I can mentally rehearse forms while enjoying the breeze! 🚌🥋',
              'Call me when it boards!',
            ],
          },
        ],
        farewellCloud: 'Peace and Kung Fu! 🥋✨',
      },
    ],
    shaggy: [
      {
        opening: [
          'Yo~ ROSE has arrived with gentle main-character BGM~ 🌹',
          'Notice my signature floppy right ear? Effortlessly cool, right?',
        ],
        choices: [
          {
            label: 'Floppy ear + gingham bow = classy!',
            reply: [
              'Why thank you~ Picked this navy gingham bow myself! 🎀',
              'I stroll slow, because big fluffy bunnies never need to rush~',
            ],
          },
          {
            label: 'You look like a giant teddy bear!',
            reply: [
              'HEY!! I am 100% bunny, NOT a bear!! 😂 (floppy ear perks up in shock)',
              'Okay fine, since you meant extra huggable, I forgive you~',
            ],
          },
        ],
        farewellCloud: 'ROSE strolling off in style~ 🌹',
      },
      {
        opening: [
          'Little secret: brushing all this shaggy fur takes three whole hours 😂',
          'Every time I ride the bright blue Aygo with the sunroof open, I have to start all over again!',
        ],
        choices: [
          {
            label: 'Wind-swept fluff looks awesome! ✨',
            reply: [
              'Ooh, tousled chic! Guess I am hopping back in the Aygo then! 🚗💨',
              'Breezy fluff feels super refreshing~',
            ],
          },
          {
            label: 'Let me smooth your fur a bit~',
            reply: [
              'Mmm so relaxing~ almost drifted off like Sleepy right here! 😌',
              'Thanks a bunch, friend!',
            ],
          },
        ],
        farewellCloud: 'Keep the fluff smooth~ 🌹',
      },
    ],
    heartie: [
      {
        opening: [
          'Hey there! Original Big B here~ ❤️ Cozy cream heart-knit sweater, softest in town!',
          'Every little heart on my chest is for my friends!',
        ],
        choices: [
          {
            label: 'Heart knit + denim shorts = chic! ✨',
            reply: [
              'Thanks~ My long hoodie strings love swaying when I hop around!',
              'Just gotta watch out for cheeky bunnies trying to tug them 😂',
            ],
          },
          {
            label: 'Is seeing with one eye tough?',
            reply: [
              'Not at all! One eye still catches every ray of sunshine and every friend~ ✨',
              'Plus my instincts are razor-sharp—I can smell BBQ from across the village! 🔥',
            ],
          },
        ],
        farewellCloud: 'Sending a big heart your way~ ❤️',
      },
      {
        opening: [
          'Tough choice today: cozy nap inside a cottage, or ear-helicopter flight over the roofs?',
          'Help me pick!',
        ],
        choices: [
          {
            label: 'Ear-helicopter takeoff! 🚁',
            reply: [
              'Yes! Let us soar above the whole Rabbit Kingdom! 🚁✨',
              'From up there, the cottages look like storybook toys!',
            ],
          },
          {
            label: 'BBQ first, then cottage nap! 🔥🛏️',
            reply: [
              'Ooh, peak cozy itinerary!! Toasted marshmallows followed by a plush bed!',
              'I am sold—heading out now!',
            ],
          },
        ],
        farewellCloud: 'Feeling super cozy today! ❤️',
      },
    ],
    velvet: [
      {
        opening: [
          'Hiya~ Spot the little pink bunny charm on my necklace? 🎀',
          'Every time I hop, its tiny ears tickle my cheek and make me giggle 😂',
        ],
        choices: [
          {
            label: 'Black dress + pink charm is iconic! 🖤',
            reply: [
              'Right? Sleek little black dress with a pop of sweet pink! ✨',
              'Bonus trivia: I have four bunny ears total if you count my necklace!',
            ],
          },
          {
            label: 'Give us a little dress twirl~',
            reply: [
              'Watch this—whoosh ✨ Feels like doing ballet on the grass!',
              'Even the breeze is dancing along today~',
            ],
          },
        ],
        farewellCloud: 'Twirling in my black dress~ 🖤✨',
      },
      {
        opening: [
          'I love hanging out near the southeast cottage—peaceful, with a great view of everyone~',
          'Drop by and chat anytime instead of zooming past in the car!',
        ],
        choices: [
          {
            label: 'Next time I will bring snacks!',
            reply: [
              'Yes please! Sweet potatoes and marshmallows are my weakness~ 🍠🍡',
              'I will save you a sunny spot on the grass!',
            ],
          },
          {
            label: 'Let us try the trampoline!',
            reply: [
              'Haha my bunny necklace will tickle me non-stop up there! 🤸‍♀️',
              'Let us see how high we can bounce!',
            ],
          },
        ],
        farewellCloud: 'Chat again soon~ 🖤',
      },
    ],
    poppy: [
      {
        opening: [
          'Hello!! Check out my white bunny-head bag—even my bag has pink ears! 👜✨',
          'Guess how many candies are hidden inside? Prize if you get close!',
        ],
        choices: [
          {
            label: 'Ten rainbow candies! 🍬',
            reply: [
              'Ding ding! Super close—actually twelve, plus two mini carrot cookies!',
              'Here, have two strawberry ones on me~ 🍓🍬',
            ],
          },
          {
            label: 'Packed for a full picnic? 🧺',
            reply: [
              'Caught me! Sandwiches, sweets, and juice all tucked inside!',
              'Picnic party anytime—you are officially invited! 🎉',
            ],
          },
        ],
        farewellCloud: 'Bag packed, picnic ready~ 👜',
      },
      {
        opening: [
          'Black fur with a peach-and-berry dress—ready for an afternoon tea party! ☕',
          'The pond ducks kept peeking at my bunny bag like they knew I had snacks 😂',
        ],
        choices: [
          {
            label: 'Even ducks recognize great style!',
            reply: [
              'Haha so true! Two duckies even waddled right behind me 🦆',
              'Let us host a tea party by the pond soon~',
            ],
          },
          {
            label: 'Bring snacks on the tour bus! 🚌',
            reply: [
              'Genius! I will hand out candies to every bunny on board! 🚌🍬',
              'Instant favorite passenger!',
            ],
          },
        ],
        farewellCloud: 'Ask me for candy anytime~ 🍬',
      },
    ],
    noel: [
      {
        opening: [
          'Ho Ho Ho~ Merry Christmas, friend! 🎄✨',
          'Welcome to the Rabbit Kingdom Gift Stall! Every day is Christmas morning here!',
        ],
        choices: [
          {
            label: 'I would love a mystery gift! 🎁',
            reply: [
              'Here you go—wrapped in gold ribbon, packed with "maximum cozy village luck"! ✨',
              'Plus one complimentary festive smile from Noel~ 🎄',
            ],
          },
          {
            label: 'Why is your ear gift-wrapped? 🎀',
            reply: [
              'Haha I tied that gold bow myself! As the Christmas bunny, I AM the present!',
              'Pretty festive, right? 🔔',
            ],
          },
        ],
        farewellCloud: 'Merry Christmas every day~ 🎄',
      },
      {
        opening: [
          'I love minding the festive stall and watching all the bunnies hop across the plaza~',
          'If your paws get tired, swing by the fairy lights anytime for a cozy rest! ✨',
        ],
        choices: [
          {
            label: 'Thanks for running the stall!',
            reply: [
              'My pleasure! Seeing everyone smile is the best gift I could ask for~ 🎁',
              'Go grab something tasty at the BBQ for me!',
            ],
          },
          {
            label: 'Ever want a day off to explore?',
            reply: [
              'Hehe, if you click to switch to me, I get an instant holiday to drive cars and ride slides! 🚗🛝',
              'Take me for a spin sometime!',
            ],
          },
        ],
        farewellCloud: 'The gift stall is always open~ 🎁',
      },
    ],
  },
};

export interface DialogueLookupResult {
  script: DialogueScript;
  isPairSpecial: boolean;
}

/**
 * Special night-time pair conversations (e.g. Jedi Giant B meeting Burglar Sleepy Bunny).
 */
export const NIGHT_PAIR_DIALOGUES: Record<Locale, Record<string, DialogueScript>> = {
  'zh-TW': {
    'barnaby:bluebell': {
      opening: [
        '（電筒光「叮」一聲照到巨B隻大腳掌）……咦？點解有嚿藍色發光嘅嘢喺頭頂？！💦',
        { speaker: 'player', text: '嗡嗡——企喺度！絕地巨B已經鎖定你啦！你塊面做咩蒙住塊黑布？！' },
        '咳咳！我唔係訓覺兔！我係路過幫大家檢查紅蘿蔔有冇過期嘅「神秘蒙面檢查員」！🔦',
      ],
      choices: [
        {
          label: '你條紅格仔巾已經出賣咗你啦！😂',
          reply: [
            '呀！！失策呀！下次要連條頸巾都換埋黑色！😫',
            '好啦我自首……我其實淨係想偷兩粒棉花糖返去當宵夜咋嘛……🍡',
          ],
        },
        {
          label: '舉起雙耳！同我一齊去BBQ！🔥',
          reply: [
            '（即刻舉高電筒）遵命絕地大人！原來有正大光明嘅宵夜食！✨',
            '咁我唔使躡手躡腳啦，用我支電筒幫你照住條路過去！🔦',
          ],
        },
      ],
      farewellCloud: '下、下次我會換條黑頸巾……💦',
    },
    'bluebell:barnaby': {
      opening: [
        '嗡嗡——原力話我知，前面有隻鬼鬼祟祟、拎住電筒嘅蒙面兔！⚡',
        { speaker: 'player', text: '噓……細細聲呀巨B！我係夢遊緊，唔小心蒙咗面又拎咗支電筒咋！' },
        '哈哈夢遊都會自己綁蝴蝶結喺後腦勺呀？訓覺兔，你係咪又想去BBQ爐邊搵宵夜？😂',
      ],
      choices: [
        {
          label: '分你一半「戰利品」，當睇唔到？',
          reply: [
            '絕地武士係唔會受賄嘅……除非係蜜糖燒紅蘿蔔加雙份棉花糖！🥕🍡',
            '咳咳，為咗維護宇宙和平，我就陪你去「巡視」下個BBQ爐啦！',
          ],
        },
        {
          label: '（用電筒照一下巨B）我係光劍好朋友！',
          reply: [
            '嘩！你支黃色電筒配我把藍色光劍，我哋係咪可以開夜間迪士高？！✨🔦',
            '嗡嗡——絕地巨B同怪盜訓覺，今夜限定聯乘！',
          ],
        },
      ],
      farewellCloud: '願原力同宵夜與你同在！⚡',
    },
  },
  en: {
    'barnaby:bluebell': {
      opening: [
        '*flashlight beam hits Giant B’s giant paw* ...Uh, why is there a glowing blue sword above my head?! 💦',
        { speaker: 'player', text: 'Vwoom! Halt! Jedi Giant B has spotted you! Why are you wearing a bandit mask?!' },
        'Ahem! I am NOT Sleepy! I am the mysterious Midnight Carrot Freshness Inspector! 🔦',
      ],
      choices: [
        {
          label: 'Your red gingham scarf gave you away! 😂',
          reply: [
            'Gah!! Foiled again! Next time I’m wearing a black scarf too! 😫',
            'Okay fine, I confess... I just wanted two tiny marshmallows for a midnight snack... 🍡',
          ],
        },
        {
          label: 'Paws up! March to the BBQ with me! 🔥',
          reply: [
            '*drops the sneaky crouch* Yes, Master Jedi! Wait—free legal midnight snacks?! ✨',
            "I'll light the way with my flashlight! Lead on! 🔦",
          ],
        },
      ],
      farewellCloud: 'N-next time I’ll hide the scarf... 💦',
    },
    'bluebell:barnaby': {
      opening: [
        'Vwoom! The Force tells me a very sneaky masked bunny with a flashlight is right here! ⚡',
        { speaker: 'player', text: 'Shhh! Giant B! I’m just sleepwalking... and accidentally put on a mask!' },
        'Haha sleepwalking with a neatly tied knot in the back? Sneaking off for midnight BBQ again, Sleepy? 😂',
      ],
      choices: [
        {
          label: 'Split the loot 50/50 and look away?',
          reply: [
            'A Jedi never accepts bribes... unless it is honey carrots and double marshmallows! 🥕🍡',
            'Ahem, for galactic peace, I shall escort you to inspect the BBQ pit!',
          ],
        },
        {
          label: '*shines flashlight* My saber is yellow!',
          reply: [
            'Whoa! Yellow flashlight plus blue lightsaber—midnight disco party?! ✨🔦',
            'Vwoom! Jedi Giant B and Phantom Thief Sleepy, limited-edition team-up!',
          ],
        },
      ],
      farewellCloud: 'May the Force and snacks be with you! ⚡',
    },
  },
};

/**
 * Night-time individual conversations for rabbits with special midnight modes.
 */
export const NIGHT_RABBIT_DIALOGUES: Record<Locale, Record<string, DialogueScript[]>> = {
  'zh-TW': {
    barnaby: [
      {
        opening: [
          '嗡嗡——歡迎嚟到夜晚嘅兔兔王國！睇下我把新買嘅星球大戰光劍型唔型？✨',
          '我頭先練咗半個鐘揮劍，而家正式宣布自己係「絕地巨B大師」！⚡',
        ],
        choices: [
          {
            label: '超型呀！願原力與你同在！',
            reply: [
              '哈哈多謝欣賞！嗡嗡——（霸氣揮咗兩下，差啲掃跌自己粒木鈕）',
              '有我喺度守夜，全村兔兔都可以安心發甜夢！',
            ],
          },
          {
            label: '小心唔好照醒瞓緊覺嘅兔！',
            reply: [
              '放心啦，我已經較細咗少少亮度——不過訓覺兔今晚好似特別精神，仲周圍鬼鬼祟祟咁喎！',
              '一陣我去巡下佢係咪又偷食宵夜！🔦',
            ],
          },
        ],
        farewellCloud: '絕地巨B繼續夜巡！⚡',
      },
      {
        opening: [
          '其實把光劍除咗打敗黑暗勢力，仲有一個超實用功能——',
          '就係半夜去廚房搵嘢食嗰陣完全唔怕撞親隻大腳趾！😂',
        ],
        choices: [
          {
            label: '借我揮兩下試下好唔好？',
            reply: [
              '好呀！記住要配埋「嗡——咻——」嘅音效先有氣勢㗎！',
              '如果見到訓覺兔蒙住面行過，記得大嗌「企喺度」！',
            ],
          },
          {
            label: '可唔可以用光劍燒棉花糖？🍡',
            reply: [
              '嘩！天才提議！！「0.1秒極速焦糖棉花糖」！',
              '不過會唔會一嘢變咗炭……都係返BBQ爐穩陣啲哈哈！',
            ],
          },
        ],
        farewellCloud: '嗡嗡——願原力與你同在！✨',
      },
    ],
    bluebell: [
      {
        opening: [
          '噓……唔好咁大聲！你冇見到我！你淨係見到一團拎住電筒嘅空氣……🔦',
          '（拉高少少塊黑面巾）朝早我瞓足十二個鐘，就係為咗今晚嘅「神秘宵夜行動」！😈',
        ],
        choices: [
          {
            label: '你今晚打算偷啲咩呀？',
            reply: [
              '唔係「偷」，係「借用」村長……呀唔係，BBQ爐邊剩低嘅蜜糖紅蘿蔔同棉花糖！🥕🍡',
              '仲有順便借隻木咀兔嘅軟綿綿枕頭瞓下～',
            ],
          },
          {
            label: '前面有絕地巨B巡緊邏喎！',
            reply: [
              '吓？！巨B拎住把光劍行緊過嚟？！💦',
              '好彩你提醒我！一陣撞到佢我就即刻閉眼扮夢遊！zZz……',
            ],
          },
        ],
        farewellCloud: '噓…躡手躡腳走先…🔦',
      },
      {
        opening: [
          '（電筒左右掃射）安全、安全……咦？！你企喺我後面幾耐呀？！嚇死隻兔啦！💦',
          '好彩我蒙咗面，你應該唔知我係訓覺兔……係咪呀？',
        ],
        choices: [
          {
            label: '完全認唔出！請問閣下係？',
            reply: [
              '嘿嘿，我係風度翩翩嘅「怪盜訓覺」！專偷全村最香甜嘅零食……同埋最舒服嘅午睡時間！😈',
              '見你咁醒目，陣間分返粒棉花糖俾你做掩口費！',
            ],
          },
          {
            label: '我其實一眼就認得你啦😂',
            reply: [
              '呀？！唔通係因為我條藍衫上面嗰三粒灰鈕，定係我個哈欠聲出賣咗我？！😫',
              '唔理啦！反正你唔准話俾巨B聽呀！🔦',
            ],
          },
        ],
        farewellCloud: '記得保密呀……🔦😈',
      },
    ],
  },
  en: {
    barnaby: [
      {
        opening: [
          'Vwoom! Welcome to Rabbit Kingdom after dark! Check out my brand-new Star Wars lightsaber! ✨',
          'I practiced for thirty whole minutes—I am officially Jedi Master Giant B! ⚡',
        ],
        choices: [
          {
            label: 'So cool! May the Force be with you!',
            reply: [
              'Haha thank you! Vwoom—*dramatically swings it and nearly pops a wooden button*',
              'With me on night watch, every bunny can sleep soundly!',
            ],
          },
          {
            label: "Don't wake up the sleeping bunnies!",
            reply: [
              "Don't worry, I dimmed it slightly—though Sleepy looks unusually awake and sneaky tonight!",
              "I'm going to patrol and see if they're raiding the snacks! 🔦",
            ],
          },
        ],
        farewellCloud: 'Jedi Giant B, back on patrol! ⚡',
      },
      {
        opening: [
          'Besides defeating the dark side, a lightsaber has one super practical perk—',
          'Zero stubbed giant toes during midnight kitchen trips! 😂',
        ],
        choices: [
          {
            label: 'Can I swing it for a second?',
            reply: [
              'Sure! Just remember to make the "vwoom-bzz!" sound effects for full power!',
              'And if you see a masked Sleepy bunny sneaking by, yell "Halt!"',
            ],
          },
          {
            label: 'Can it roast marshmallows? 🍡',
            reply: [
              'Ooh, genius! Instant 0.1-second caramelized marshmallows!',
              '...Wait, or instant charcoal. Better stick to the campfire haha!',
            ],
          },
        ],
        farewellCloud: 'Vwoom! May the Force be with you! ✨',
      },
    ],
    bluebell: [
      {
        opening: [
          "Shhh! Keep it down! You didn't see me! I am merely a floating flashlight in the dark... 🔦",
          '*pulls up black bandana* I napped for 12 hours just to prepare for Operation Midnight Snack! 😈',
        ],
        choices: [
          {
            label: 'What are you sneaking to steal?',
            reply: [
              'Not "stealing"—tactically borrowing leftover honey carrots and marshmallows from the BBQ! 🥕🍡',
              'And maybe borrowing the fluffiest pillow in the village~',
            ],
          },
          {
            label: 'Jedi Giant B is patrolling nearby!',
            reply: [
              'What?! Giant B has a lightsaber out there?! 💦',
              'Thanks for the heads-up! If we bump into each other, I am instantly pretending to sleepwalk! zZz...',
            ],
          },
        ],
        farewellCloud: 'Shh... tiptoeing away... 🔦',
      },
      {
        opening: [
          '*sweeps flashlight left and right* Clear, clear... YIKES! How long were you standing there?! 💦',
          "Good thing I'm masked, so you have NO idea I'm Sleepy... right?",
        ],
        choices: [
          {
            label: 'Totally fooled! Who might you be?',
            reply: [
              'Hehe, I am Phantom Thief Sleepy! Stealer of tasty snacks... and the coziest naps! 😈',
              "Since you're so cool, I'll slip you a marshmallow to keep it quiet!",
            ],
          },
          {
            label: 'I recognized you immediately 😂',
            reply: [
              'Gah?! Was it my three grey buttons or my huge yawn that gave me away?! 😫',
              "Whatever! Just don't tell Giant B! 🔦",
            ],
          },
        ],
        farewellCloud: 'Keep it a secret... 🔦😈',
      },
    ],
  },
};

/**
 * Picks a dialogue script for `playerId` talking to `npcId`.
 * At night, prefers special night-time dialogues if defined for the pair or NPC.
 * Otherwise prefers a special pair dialogue on the first chat (index 0) if one exists,
 * then cycles through the NPC's individual personality scripts.
 */
export function getDialogueScript(
  locale: Locale,
  playerId: string,
  npcId: string,
  chatCount: number,
  isNight = false
): DialogueLookupResult {
  const pairKey = `${playerId}:${npcId}`;

  if (isNight) {
    const nightPair = NIGHT_PAIR_DIALOGUES[locale]?.[pairKey];
    const nightNpc = NIGHT_RABBIT_DIALOGUES[locale]?.[npcId] ?? [];
    if (nightPair || nightNpc.length > 0) {
      if (nightPair) {
        const total = 1 + nightNpc.length;
        const slot = chatCount % total;
        if (slot === 0) {
          return { script: nightPair, isPairSpecial: true };
        }
        return { script: nightNpc[(slot - 1) % nightNpc.length], isPairSpecial: false };
      }
      return { script: nightNpc[chatCount % nightNpc.length], isPairSpecial: false };
    }
  }

  const pairScript = PAIR_DIALOGUES[locale]?.[pairKey];
  const npcScripts = RABBIT_DIALOGUES[locale]?.[npcId] ?? [];

  if (pairScript) {
    const total = 1 + npcScripts.length;
    const slot = chatCount % total;
    if (slot === 0) {
      return { script: pairScript, isPairSpecial: true };
    }
    return { script: npcScripts[(slot - 1) % npcScripts.length], isPairSpecial: false };
  }

  if (npcScripts.length > 0) {
    return { script: npcScripts[chatCount % npcScripts.length], isPairSpecial: false };
  }

  // Safe fallback
  return {
    isPairSpecial: false,
    script:
      locale === 'zh-TW'
        ? {
            opening: ['你好呀朋友！今日兔兔王國天氣好好呀～☀️'],
            choices: [
              { label: '一齊去草地玩啦！', reply: ['好呀！跳高高出發！✨'] },
            ],
            farewellCloud: '陣間見呀～✨',
          }
        : {
            opening: ['Hello friend! Lovely sunny day in Rabbit Kingdom~ ☀️'],
            choices: [
              { label: "Let's play in the meadow!", reply: ['Yay! Hop hop away! ✨'] },
            ],
            farewellCloud: 'See you around~ ✨',
          },
  };
}
