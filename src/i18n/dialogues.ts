import type { Locale } from './translations';
import type { OpeningSeq } from './dialogueExpansionsZh';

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
  /** Optional alternative opening sequences (same tone/topic) picked randomly. */
  openingVariants?: Array<Array<string | DialogueLine>>;
  choices: DialogueChoice[];
  farewellCloud?: string;
}

/** Returns all opening sequences available for a script (primary + variants). */
export function getScriptOpenings(script: DialogueScript): Array<Array<string | DialogueLine>> {
  if (!script.openingVariants || script.openingVariants.length === 0) {
    return [script.opening];
  }
  return [script.opening, ...script.openingVariants];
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
    'gege:haohao': {
      opening: [
        '嘩！係哥哥呀！你今日唔係去咗 10/F 兼職整壽司或者幫大堂掃地咩？🐰',
        { speaker: 'player', text: '哈哈收工咪特登過嚟巡下細佬有冇偷懶囉～順便叮兩下你個鐘！😜🔔' },
        '喂呀唔准再亂撳 256 前台個鐘啦！不過……哥哥你掃地同整壽司都辛苦啦～ 💛',
      ],
      choices: [
        {
          label: '請細佬食我啱啱握嘅三文魚壽司 🍣',
          reply: [
            '哇真係㗎？！哥哥握嘅三文魚壽司係全村最好食㗎！🍣✨',
            '好啦原諒你頭先喺前台蝦我一次～嘻嘻！🐰💛',
          ],
        },
        {
          label: '一陣陪哥哥去公園散下步啦 🌳',
          reply: [
            '好呀！我好少機會離開 256 前台出嚟行，有哥哥帶我去公園玩最開心啦！🌳✨',
            '不過唔准推我落滑梯太快呀！😆',
          ],
        },
      ],
      farewellCloud: '哥哥一陣記得返嚟搵我玩呀～ 🐰💛',
    },
    'haohao:gege': {
      opening: [
        '咦？皓皓你竟然走咗出 256 前台透氣呀？啲包裹點算呀細佬～ 😜📦',
        { speaker: 'player', text: '我難得放假出嚟行下嘛！哥哥你今日唔好再喺大堂蝦我啦！😤' },
        '哈哈講笑咋～哥哥其實係最錫你嘅！一陣我掃完 256 大堂再請你食 10/F 壽司！🍣🧹',
      ],
      choices: [
        {
          label: '哥哥你做兼職壽司師傅好叻呀！🍣',
          reply: [
            '梗係啦！我戴上壽司頭巾握飯團不知幾有型～ 🍣🔪',
            '下次你上 10/F 搵我，哥哥免費請你食豪華三文魚拼盤！✨',
          ],
        },
        {
          label: '多謝你平時幫手打掃 256 Reception 🧹',
          reply: [
            '嘿嘿，幫細佬看住個靚靚大理石大堂，哥哥梗係落力掃到反光啦！🧹✨',
            '不過返去前台之後我仲係會忍唔住叮你個鐘㗎哈哈！🔔😜',
          ],
        },
      ],
      farewellCloud: '細佬玩開心啲，有事嗌哥哥！💙',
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
    'gege:haohao': {
      opening: [
        'Whoa, big bro! Aren’t you supposed to be making sushi on 10/F or sweeping 256 Lobby? 🐰',
        { speaker: 'player', text: 'Just got off shift—came to check if little bro is slacking off and maybe ring your bell! 😜🔔' },
        'Hey, no spamming the 256 reception bell! Still… thanks for working so hard, big bro~ 💛',
      ],
      choices: [
        {
          label: 'Treat HaoHao to fresh salmon sushi 🍣',
          reply: [
            'Ooh really?! Big bro’s handmade salmon nigiri is the best in the whole village! 🍣✨',
            'Okay, I forgive you for teasing me at reception earlier~ hehe! 🐰💛',
          ],
        },
        {
          label: 'Let’s go stroll in the park together 🌳',
          reply: [
            'Yay! I rarely get to leave the 256 desk—strolling the park with big bro is the best! 🌳✨',
            'Just don’t push me down the slide too fast! 😆',
          ],
        },
      ],
      farewellCloud: 'Come hang out again soon, big bro~ 🐰💛',
    },
    'haohao:gege': {
      opening: [
        'Whoa, HaoHao actually stepped outside 256 Reception! Who’s watching the parcels, little bro? 😜📦',
        { speaker: 'player', text: 'I’m allowed a break too! And stop teasing me at the desk, big bro! 😤' },
        'Haha just messing with you~ Big bro always looks out for you! Come to 10/F later for free sushi! 🍣🧹',
      ],
      choices: [
        {
          label: 'You’re an awesome part-time sushi chef! 🍣',
          reply: [
            'Right?! Once I tie on my hachimaki headband, my nigiri skills are unstoppable! 🍣🔪',
            'Visit 10/F anytime and I’ll whip up a deluxe salmon platter on the house! ✨',
          ],
        },
        {
          label: 'Thanks for always sweeping 256 Reception 🧹',
          reply: [
            'Heh, gotta keep little bro’s marble lobby sparkling clean! 🧹✨',
            'Fair warning though—I’m still gonna ding your reception bell next time! 🔔😜',
          ],
        },
      ],
      farewellCloud: 'Have fun, little bro—call big bro anytime! 💙',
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
      {
        opening: [
          '頭先我去北面公園望住個蹺蹺板諗咗好耐，如果我坐一邊，對面要坐幾多隻吊頸兔先至平到衡？😂',
          '我估至少要二十隻加埋一隻 ROSE 先夠秤！',
        ],
        choices: [
          {
            label: '一坐落去即刻變火箭發射台！🚀',
            reply: [
              '哈哈好似真係會彈飛晒全村細兔上天！',
              '都係乖乖地坐旁邊幫大家推千秋穩陣啲～',
            ],
          },
          {
            label: '我陪你坐對面試下平衡！',
            reply: [
              '有膽色！不過你要準備好喺半空睇風景呀哈哈！✨',
              '放心，我會輕輕力坐落去㗎～',
            ],
          },
        ],
        farewellCloud: '下次公園見啦朋友仔！☀️',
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
      {
        opening: [
          '（蹲喺草地邊數緊嘢）一朵、兩朵、三朵……啊！被你發現我喺度幫啲小花改名啦！🌸',
          '呢朵藍色叫阿藍，隔離嗰朵黃色叫阿蛋黃，係咪好聽呢？',
        ],
        choices: [
          {
            label: '你改名好有詩意呀～',
            reply: [
              '多謝你呀～（雖然面無表情但耳仔偷偷地郁咗兩下）',
              '下次你都可以揀一朵花，由你負責幫佢改名！🌼',
            ],
          },
          {
            label: '可以幫邊朵花改我個名嗎？',
            reply: [
              '好呀！嗰朵最大最精神嘅雛菊就叫你個名啦～✨',
              '每次我散步經過都會同佢打招呼！',
            ],
          },
        ],
        farewellCloud: '今日嘅花花都好精神～🌸',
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
      {
        opening: [
          '我啱啱做緊全村最嚴格嘅評測——「兔兔王國五大最舒服瞓覺位」！📋💤',
          '目前第一名係西邊小屋張床，第二名係BBQ爐旁邊暖笠笠嗰塊草地～',
        ],
        choices: [
          {
            label: '觀光巴士後座排第幾？🚌',
            reply: [
              '排第三！因為搖下搖下好似搖籃，仲有天然微風吹住～',
              '唯一缺點係司機太鍾意響咹，會嚇醒我！😂',
            ],
          },
          {
            label: '巨B個肚腩算唔算隱藏第一名？',
            reply: [
              '（雙眼發光！）嘩！！巨B個毛茸茸肚腩直頭係殿堂級五星枕頭！⭐',
              '決定啦，陣間就去問巨B借嚟靠十分鐘！',
            ],
          },
        ],
        farewellCloud: '繼續進行午睡評測…💤',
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
      {
        opening: [
          '你有冇留意到黃昏嗰陣，成個水塘都會映到金黃色？🌇✨',
          '每次企喺木橋邊吹風，我都覺得自己係童話繪本入面嘅女主角～',
        ],
        choices: [
          {
            label: '你本身就係繪本女主角啦！',
            reply: [
              '哎呀講到我都唔好意思啦～多謝你咁識哄兔仔開心！🌸',
              '咁呢本繪本嘅下一個章節，不如寫我哋一齊去野餐？',
            ],
          },
          {
            label: '去聖誕兔個攤睇燈飾都超浪漫！',
            reply: [
              '係喎！閃令令嘅燈飾襯我條復古花裙一定絕配！🎄✨',
              '陣間天黑前我就行過去打卡！',
            ],
          },
        ],
        farewellCloud: '水塘邊嘅微風最溫柔～🌸',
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
      {
        opening: [
          '我頭先企喺草地度抬頭望天，發覺舊白雲嘅形狀同我一模一樣！☁️',
          '如果我開耳仔直升機飛上去，其他兔仔係咪會搵我唔到呀？😂',
        ],
        choices: [
          {
            label: '你條紫色圍裙會出賣你㗎！💜',
            reply: [
              '哈哈又係喎！一舊戴住紫色圍裙嘅白雲，諗起都好得意～',
              '全村最優雅嘅「紫裙白雲號」！✨',
            ],
          },
          {
            label: '飛上去唔驚個天落雨咩？',
            reply: [
              '呀！！提得太好啦！萬一飛入雨雲淋濕晒我啲白毛就大件事！',
              '我都係留返喺乾爽嘅草地欣賞白雲算啦～🤍',
            ],
          },
        ],
        farewellCloud: '白雲同我都好軟綿綿～☁️',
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
      {
        opening: [
          '好消息好消息！我今朝終於背熟咗全村啲路啦！📍',
          '……等等，太陽升起嗰邊係BBQ場定係拳館嚟㗎？🤔',
        ],
        choices: [
          {
            label: '跟住香味行就搵到BBQ場啦！🔥',
            reply: [
              '嘩！你係天才咩？！用個鼻導航就唔使記東南西北啦！',
              '（用力聞一下）我聞到烤粟米嘅味道！出發！🌽',
            ],
          },
          {
            label: '唔怕迷路，行去邊都有朋友！',
            reply: [
              '講得太啱啦～反正兔兔王國咁細咁溫暖，點行都一定會撞到好朋友！💕',
              '決定以後放棄睇地圖，隨心漫步！',
            ],
          },
        ],
        farewellCloud: '跟住香味行一定冇錯～🌼',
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
      {
        opening: [
          '噓～我有個絕密大計劃：我想組織全村玩一次「超級捉迷藏」！👀',
          '以我嘅身型，隨便捐入一朵花後面就完全隱形，肯定攞冠軍！',
        ],
        choices: [
          {
            label: '唔准捐入聖誕禮物盒呀哈哈！🎁',
            reply: [
              '哎呀俾你估中我嘅終極藏身處添！😂',
              '好啦好啦，咁我改藏喺手袋兔個兔頭袋後面！',
            ],
          },
          {
            label: '你咁細粒，我哋搵唔到點算？',
            reply: [
              '放心啦，如果大家搵我超過三分鐘，我就會喺草叢度跳出嚟大嗌「驚喜」！✨',
              '到時一定要預你一齊玩呀！',
            ],
          },
        ],
        farewellCloud: '捉迷藏冠軍係我嘅！✨',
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
      {
        opening: [
          '我啱啱學識咗一個超得意嘅新技能——行路嗰陣令兩粒粉紅波波左右輪流彈起！🎀',
          '你覺得似唔似一隻行緊路嘅粉紅節拍器呀？',
        ],
        choices: [
          {
            label: '好似！幫大家散步打拍子♪',
            reply: [
              '一二一二、左彈右彈！全村兔仔可以跟住我個節奏一齊巡遊！🎉',
              '大B 2號樂隊隊長正式上任～',
            ],
          },
          {
            label: '跳彈床嗰陣會唔會彈到打結？',
            reply: [
              '哈哈試過一次差啲喺半空綁咗個蝴蝶結！',
              '好彩我轉兩個圈又甩返開，有驚無險～😂',
            ],
          },
        ],
        farewellCloud: '一二一二，波波節拍器～🎀',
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
      {
        opening: [
          '我打算喺兔兔王國舉辦第一屆「草地時裝週」，而家搵緊開場嘉賓！✨',
          '你覺得邊隻兔仔嘅造型最有潛質同我一齊行壓軸？',
        ],
        choices: [
          {
            label: '花裙兔或者黑裙兔都超靚！',
            reply: [
              '有眼光！花裙兔負責復古優雅，黑裙兔負責甜酷反差，我負責壓軸登場！😎',
              '全場門票肯定一秒搶光！',
            ],
          },
          {
            label: '叫巨B戴住光劍行壓軸！⚡',
            reply: [
              '嘩！！前衛科幻毛公仔風格？！呢個創意直頭可以上巴黎頭條！',
              '決定啦，陣間去問巨B傾下檔期～📸',
            ],
          },
        ],
        farewellCloud: '時裝週VIP位留俾你！✨',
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
      {
        opening: [
          '你知唔知今日邊個最有機會接到我個花球呀？💐',
          '我頭先練咗幾次拋花球，點知太大力差啲飛過咗個花拱門！😂',
        ],
        choices: [
          {
            label: '拋俾蠢蠢，佢肯定唔記得接！',
            reply: [
              '哈哈佢應該會接住之後問「咦？呢束係咪新出嘅草地零食？」😂',
              '不過蠢蠢接到肯定會開心足成個禮拜！',
            ],
          },
          {
            label: '拋俾聖誕兔，當交換禮物！🎁',
            reply: [
              '好主意喎！我送佢新娘花球，佢送我兩大盒神秘聖誕禮物～✨',
              '結B知道咗一定讚我精打細算！',
            ],
          },
        ],
        farewellCloud: '準備好接我個花球未呀？💐',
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
      {
        opening: [
          '我同婚B傾緊度蜜月去邊好，兔兔王國咁靚，其實留喺度都好似去旅行咁！✈️',
          '你覺得應該揸架鮮藍 Aygo 自駕遊，定係包起成架觀光巴士請全村一齊去？',
        ],
        choices: [
          {
            label: '包觀光巴士！全村一齊最熱鬧🚌',
            reply: [
              '講得啱！大家一齊吹住風唱住歌，仲可以順便沿途繼續收人情！😂',
              '婚B一定鍾意呢個熱鬧蜜月團～',
            ],
          },
          {
            label: '踩花籃單車慢遊水塘最浪漫🚲',
            reply: [
              '哇～我踩單車，婚B喺隔離聞花香，啲鴨仔幫我哋拍翼伴奏！🦆💕',
              '不過要小心唔好俾條婚紗捲入個車轆！',
            ],
          },
        ],
        farewellCloud: '度蜜月行程計劃中～💍',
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
      {
        opening: [
          '我啱啱領悟到一招全新嘅招式——「滑梯高速俯衝無影腳」！🛝🥋',
          '從粉紅滑梯頂瀡落嚟，落地嗰一秒擺個黃飛鴻甫士，型唔型先？',
        ],
        choices: [
          {
            label: '型到爆！但小心瀡得太快剎唔停😂',
            reply: [
              '哈哈頭先試過一次，直接衝咗去千秋下面打咗兩個觔斗！',
              '不過我順勢擺返個起手式，完全冇兔睇得出我失手！😎',
            ],
          },
          {
            label: '呢招係咪要用嚟打敗啡色粗腳兔？',
            reply: [
              '噓！保密呀！呢招係我嘅秘密武器，等佢喺擂台度嚇一跳！',
              '不過講真，佢可能已經喺彈床度練緊更勁嘅招啦～',
            ],
          },
        ],
        farewellCloud: '繼續研發新絕招！🥋',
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
      {
        opening: [
          '練武之兔除咗腳法要勁，平衡感都好緊要！🥋',
          '所以我頭先企喺彈床上面單腳紮馬，結果彈咗三下就變咗空中翻騰😂',
        ],
        choices: [
          {
            label: '呢個叫「醉兔彈床神功」啦！',
            reply: [
              '妙呀！！呢個名夠晒霸氣，即刻寫入粗腳門秘笈第一頁！✨',
              '明日就同白色粗腳兔一齊練！',
            ],
          },
          {
            label: '去水塘木橋邊紮馬穩陣啲～',
            reply: [
              '有道理！望住平靜嘅水面紮馬，心靜自然穩如泰山～',
              '多謝指點，我呢就去修煉！🦆',
            ],
          },
        ],
        farewellCloud: '心靜自然腳法穩！🥋',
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
      {
        opening: [
          '每次我去BBQ場坐低，陣營火風吹過嚟，我成身啲長毛都會飄到好似電影海報咁～🌹',
          '唯一煩惱係第二日會成身都係烤腸仔香味！😂',
        ],
        choices: [
          {
            label: '香噴噴烤腸味毛公仔，更搶手！',
            reply: [
              '哈哈結果次次行過公園，木咀兔同吊頸兔都跟住我聞！',
              'ROSE 由浪漫大兔變咗行走嘅BBQ招牌～🌭',
            ],
          },
          {
            label: '坐遠少少吹下草地花香啦～',
            reply: [
              '講得啱，我係 ROSE 嘛，身上應該係淡淡嘅青草同花香先襯我！✨',
              '陣間行去花叢邊散個步先～',
            ],
          },
        ],
        farewellCloud: '香噴噴咁散步去～🌹',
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
      {
        opening: [
          '你知唔知點解我成日幫大家揸返架亂泊嘅車返停車場呀？🅿️🚗',
          '因為見到每一架車都整整齊齊泊喺格仔入面，我個心就好似疊好晒衫咁舒服！',
        ],
        choices: [
          {
            label: '大B真係全村最靠得住嘅大哥！',
            reply: [
              '嘿嘿唔好咁講啦～大家玩得開心，我就負責做大家嘅安全後盾！❤️',
              '不過下次落車記得拉好手掣呀哈哈！',
            ],
          },
          {
            label: '唔好淨係做嘢，自己都要去玩！',
            reply: [
              '放心啦，我幫大家泊完車之後，就會偷偷地坐上千秋盪好高放鬆下～✨',
              '陣間一齊去公園玩呀！',
            ],
          },
        ],
        farewellCloud: '泊車專員大B隨時待命！🅿️',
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
      {
        opening: [
          '好多兔仔第一次見我着全黑裙，都以為我好高冷、唔鍾意講嘢～',
          '其實我係見到大B或者 ROSE 行過都忍唔住想衝過去抱抱嘅類型！😂',
        ],
        choices: [
          {
            label: '呢啲就係最迷人嘅反差萌啦！🖤',
            reply: [
              '嘻嘻係咪呢～外表酷酷黑裙，內心係軟綿綿粉紅棉花糖！🎀',
              '多謝你咁快就睇穿我嘅真正性格～',
            ],
          },
          {
            label: '不如陣間一齊去搵大家玩抱抱！',
            reply: [
              '好呀好呀！我最鍾意暖笠笠嘅毛公仔擁抱時間！✨',
              '不過唔好話俾 Say my name 聽我咁撒嬌，我要保持型格！',
            ],
          },
        ],
        farewellCloud: '外表高冷，內心超甜～🖤',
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
      {
        opening: [
          '我啱啱整理完我個兔頭手袋，你估我喺最底層搵返啲咩？👜',
          '一粒上星期收埋嘅檸檬糖、一片心形樹葉，仲有一張自己畫嘅野餐地圖！🗺️',
        ],
        choices: [
          {
            label: '地圖上邊度係最佳野餐位？🧺',
            reply: [
              '我畫咗個大星星喺水塘東北面草地——又睇到鴨仔，又唔會太曬！⭐',
              '下次我哋就照住呢張藏寶圖去開派對！',
            ],
          },
          {
            label: '你個袋真係兔兔版百寶袋！',
            reply: [
              '哈哈差隻竹蜻蜓就可以飛上天啦——不過我哋有耳仔直升機仲勁！🚁',
              '想搵零食隨時過嚟敲敲我個兔頭袋～✨',
            ],
          },
        ],
        farewellCloud: '照住藏寶圖去野餐～🗺️',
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
      {
        opening: [
          '噓～同你分享個聖誕兔店長嘅小秘密：我每晚都會幫大家寫一張「今日乖兔兔表揚名單」！📜🎄',
          '不過寫到最後，全村十八隻兔仔全部都攞滿分！',
        ],
        choices: [
          {
            label: '連鍾意推人嘅兔仔都滿分？😂',
            reply: [
              '哈哈毛公仔之間輕輕推一下其實係撒嬌嘛，所以全部計滿分！✨',
              '而且推完之後個個都會一齊笑住跳返起身～',
            ],
          },
          {
            label: '咁聖誕兔店長自己呢？',
            reply: [
              '咦？我未寫過自己個名喎……你覺得我值唔值一份禮物？🎁',
              '有你過嚟同我傾偈，已經係最棒嘅一百分禮物啦！🎄',
            ],
          },
        ],
        farewellCloud: '全村兔仔都係乖寶寶～🎄',
      },
    ],
    haohao: [
      {
        opening: [
          '哈囉！我係 256 Residence 嘅前台兼職皓皓兔～難得出嚟大堂外面行下！🐰🏢',
          '平時我都係企喺櫃檯後面守門口，原來村入面嘅草地同公園咁舒服㗎！✨',
        ],
        choices: [
          {
            label: '你哥哥成日喺 256 前台蝦你喎 😂',
            reply: [
              '哎呀俾你見到添！哥哥成日走過嚟叮我個前台鐘又扯我耳仔！😤🔔',
              '不過佢轉頭又會幫手掃乾淨成個大堂，仲請我食 10/F 壽司，其實好錫我㗎～ 💛',
            ],
          },
          {
            label: '一陣去公園玩定返 256 呀？',
            reply: [
              '我想喺村入面兜多陣風，再返 256 Residence 睇下有冇新包裹！📦✨',
              '隨時歡迎你返 256 大堂撳鐘搵我傾偈呀～ 🔔',
            ],
          },
        ],
        farewellCloud: '有需要隨時返 256 前台搵皓皓兔！🔔🐰',
      },
    ],
    gege: [
      {
        opening: [
          '哈囉！我係哥哥兔，皓皓兔嘅哥哥！💙🐰',
          '平時冇事我就鍾意喺公園行下散步，有時就落 256 Reception 掃下地……或者順便蝦下細佬皓皓！😜',
        ],
        choices: [
          {
            label: '聽講你有做兼職壽司師傅？🍣',
            reply: [
              '冇錯！256 大廈 10/F 間日式餐廳就係我兼職握壽司嘅主場！🍣🔪',
              '戴上頭巾之後我啲三文魚同吞拿魚壽司超受歡迎㗎，下次坐電梯上 10/F 搵我啦！✨',
            ],
          },
          {
            label: '唔好成日喺 256 前台欺負皓皓兔呀！😠',
            reply: [
              '哈哈我都係輕輕叮兩下佢個鐘、開下玩笑啫～細佬緊張起上嚟好可愛嘛！😜🔔',
              '我有幫佢打掃 256 大堂嘅雲石地補數㗎，掃到閃令令添！🧹✨',
            ],
          },
        ],
        farewellCloud: '去公園行多陣先，10/F 壽司檔見！🍣🌳',
      },
    ],
    aiba: [
      {
        opening: [
          '哈囉！你都出嚟散步呀？我係相葉雅兔，叫我「相葉ちゃん」就得啦，唔使咁見外呀～ 😊💚',
          '呢度啲兔仔同風景都好治癒，成日令我諗起拍《志村動物園》同《相葉學》嘅開心時光！🐰🌿',
        ],
        choices: [
          {
            label: '聽講你完全唔識單眼 Wink？試下睇下！😉',
            reply: [
              '哈哈俾你知咗添！我試下……（用力一眨，結果兩隻眼一齊合埋咗）😆💦',
              '哎呀又失敗咗！唔緊要啦，只要大家睇得開心笑得出，兩隻眼一齊眨都好呀哈哈～ 😄💚',
            ],
          },
          {
            label: '梁敏嬋好似超鍾意你，王柏然成日呷醋喎！😂',
            reply: [
              '梁敏嬋揮住綠色應援燈支持我真係超多謝佢！💚✨',
              '不過王柏然成日黑晒面……陣間我一定要邀請王柏然一齊打棒球同去我千葉老家「桂花樓」食炒飯做老友！⚾🍜',
            ],
          },
          {
            label: '你平時唔使拍節目會做啲咩？',
            reply: [
              '暫時冇任務同外景通告，我就最鍾意喺兔兔國周圍散步、同大家傾下偈！☀️',
              '如果有兔仔想打棒球、籃球或者一齊 BBQ，隨時叫我相葉ちゃん呀！⚾🏀',
            ],
          },
        ],
        farewellCloud: '今日同你傾偈好開心，繼續周圍散步先！😊💚',
      },
      {
        opening: [
          '咦，好耐冇見啦！今日喺兔兔國周圍行，空氣真係好清新呀～ 🌿☀️',
          '啱啱諗起我千葉老家「桂花樓」嘅春卷同炒飯，講講下都有啲肚餓添哈哈！🍜😄',
        ],
        choices: [
          {
            label: '你好親民完全冇明星架子喎！✨',
            reply: [
              '邊度有架子呀～我最鍾意同大家打成一片，一齊笑先係最開心嘅事！😄💚',
              '唯一唔好意思嘅係好似成日唔小心令王柏然呷醋……哈哈希望佢唔好介意啦！😅',
            ],
          },
          {
            label: '下次帶我去桂花樓食炒飯呀！🍜',
            reply: [
              '一言為定！！春卷、炒飯同麻婆豆腐全部包喺我身上！🥟🍜',
              '順便叫埋梁敏嬋同王柏然一齊去，大家一齊熱熱鬧鬧食飯最正！💚✨',
            ],
          },
        ],
        farewellCloud: '得閒再一齊散步打波呀～ 😊⚾💚',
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
      {
        opening: [
          'I was staring at the north park seesaw earlier—how many Mini Bs does it take to balance me? 😂',
          'My guess is at least twenty, plus one ROSE just to be safe!',
        ],
        choices: [
          {
            label: 'It would turn into a rocket launcher! 🚀',
            reply: [
              'Haha true, I might accidentally launch half the village into the clouds!',
              'Better stick to gently pushing everyone on the swings instead~',
            ],
          },
          {
            label: "I'll sit on the other side with you!",
            reply: [
              'Brave choice! Hope you are ready for a sky-high view haha! ✨',
              'Don’t worry, I promise to sit down extra gently~',
            ],
          },
        ],
        farewellCloud: 'See you at the park, buddy! ☀️',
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
      {
        opening: [
          '(crouching by the grass) One, two, three... oh! You caught me naming the wildflowers! 🌸',
          'This blue one is Blueberry, and that yellow one is Egg Yolk. Cute, right?',
        ],
        choices: [
          {
            label: 'Those names are so poetic~',
            reply: [
              'Thank you~ (face stays deadpan, but ears wiggle happily twice)',
              'Next time you can pick a flower and name it yourself! 🌼',
            ],
          },
          {
            label: 'Can you name a flower after me?',
            reply: [
              'Deal! That biggest, brightest daisy right there is officially named after you~ ✨',
              'I will say hello to it on every single stroll!',
            ],
          },
        ],
        farewellCloud: 'All the flowers look happy today~ 🌸',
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
      {
        opening: [
          'I am writing the ultimate village review: "Top 5 Napping Spots in Rabbit Kingdom"! 📋💤',
          'Number one is the west cottage bed, and number two is the warm grass by the BBQ fire~',
        ],
        choices: [
          {
            label: 'Where does the tour bus rank? 🚌',
            reply: [
              'Solid number three! The gentle rocking plus the breeze feels just like a cradle~',
              'Only downside: the driver loves honking and waking me up! 😂',
            ],
          },
          {
            label: 'Is Giant B’s tummy a secret #1?',
            reply: [
              '(eyes sparkle!) WHOA!! Giant B’s fluffy tummy is a five-star legendary pillow! ⭐',
              'Decided—I am going to borrow it for a ten-minute nap right now!',
            ],
          },
        ],
        farewellCloud: 'Continuing nap research... 💤',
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
      {
        opening: [
          'Have you noticed how the whole pond turns glowing gold right around dusk? 🌇✨',
          'Standing on the wooden pier in the breeze makes me feel like a storybook heroine~',
        ],
        choices: [
          {
            label: 'You already ARE a storybook heroine!',
            reply: [
              'Oh stop, you are making me blush~ You really know how to brighten a bunny’s day! 🌸',
              'Let’s make the next chapter of this storybook a cozy meadow picnic!',
            ],
          },
          {
            label: 'Noel’s fairy lights are super dreamy too!',
            reply: [
              'Ooh yes! Twinkling lights paired with my vintage floral dress would be magical! 🎄✨',
              'I will definitely stroll over for photos before sunset!',
            ],
          },
        ],
        farewellCloud: 'The pond breeze is so gentle~ 🌸',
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
      {
        opening: [
          'I looked up at the sky earlier and saw a fluffy white cloud shaped just like me! ☁️',
          'If I flew up with my ear helicopter, would everyone lose track of me? 😂',
        ],
        choices: [
          {
            label: 'Your lavender apron would give you away! 💜',
            reply: [
              'Haha true! A floating white cloud wearing a lavender pinafore sounds adorable~',
              'The fanciest cloud in the whole sky! ✨',
            ],
          },
          {
            label: 'Aren’t you scared of rain clouds?',
            reply: [
              'Gasp!! Great point! Getting my snow-white fur soaked in a rain cloud would be chaos!',
              'I will stay right here on the dry meadow and admire them from below~ 🤍',
            ],
          },
        ],
        farewellCloud: 'Soft and fluffy as a cloud~ ☁️',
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
      {
        opening: [
          'Big news! I finally memorized every single road in the whole village this morning! 📍',
          '...Wait a second. Is the sunrise side the BBQ campfire or the boxing gym? 🤔',
        ],
        choices: [
          {
            label: 'Just follow the BBQ smell! 🔥',
            reply: [
              'Whoa, genius!! Navigating by nose means zero need to remember east or west!',
              '*sniff sniff* I smell butter corn! Adventure awaits! 🌽',
            ],
          },
          {
            label: 'Every direction leads to a friend!',
            reply: [
              'Aww, so true~ Rabbit Kingdom is so cozy that you always bump into someone nice! 💕',
              'Official plan: toss the map and wander happily!',
            ],
          },
        ],
        farewellCloud: 'Following the yummy smell~ 🌼',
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
      {
        opening: [
          'Shh~ I have a top-secret plan: organizing a village-wide Mega Hide-and-Seek! 👀',
          'At my size, I just tuck behind one daisy and turn completely invisible—easy gold medal!',
        ],
        choices: [
          {
            label: 'No hiding inside Christmas gift boxes! 🎁',
            reply: [
              'Ack, you guessed my ultimate secret hiding spot right away! 😂',
              'Fine, fine—I will hide behind Poppy’s bunny bag instead!',
            ],
          },
          {
            label: 'What if we never find you?!',
            reply: [
              'Don’t worry! If nobody finds me in three minutes, I pop out and yell "SURPRISE!" ✨',
              'You definitely have to join the game!',
            ],
          },
        ],
        farewellCloud: 'Hide-and-seek champion incoming! ✨',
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
      {
        opening: [
          'I just mastered a super cute new skill—making my two pink pom-poms bounce left-right-left-right when I walk! 🎀',
          'Don’t I look like a cozy little walking metronome?',
        ],
        choices: [
          {
            label: 'Yes! Keep the beat for our walks ♪',
            reply: [
              'One-two, bounce-bounce! The whole bunny squad can march to my rhythm! 🎉',
              'Captain Big B #2 of the Cozy Parade is on duty~',
            ],
          },
          {
            label: 'Do they ever tangle on the trampoline?',
            reply: [
              'Haha once they almost tied themselves into a bow mid-air!',
              'Luckily two quick spins untangled them right away~ 😂',
            ],
          },
        ],
        farewellCloud: 'One-two, pom-pom beat~ 🎀',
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
      {
        opening: [
          'I am planning the very first Rabbit Kingdom Meadow Fashion Week—and casting our finale star! ✨',
          'Which bunny has the style power to close the runway alongside me?',
        ],
        choices: [
          {
            label: 'Floral or Velvet would slay it!',
            reply: [
              'Impeccable taste! Floral brings vintage charm, Velvet brings sweet-cool edge, and I close the show! 😎',
              'Front-row seats will sell out in one second!',
            ],
          },
          {
            label: 'Put Giant B on stage with his lightsaber! ⚡',
            reply: [
              'Whoa!! Avant-garde sci-fi plush couture?! That would make Paris headlines!',
              'Done—I am going to book Giant B right after this~ 📸',
            ],
          },
        ],
        farewellCloud: 'Saving you a VIP runway seat! ✨',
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
      {
        opening: [
          'Who do you think is most likely to catch my wedding bouquet today? 💐',
          'I practiced tossing it earlier and nearly launched it clean over the floral arch! 😂',
        ],
        choices: [
          {
            label: 'Toss it to Silly—they’ll forget to catch!',
            reply: [
              'Haha they would probably catch it and ask, "Ooh, is this a new meadow snack?" 😂',
              'Still, Silly would smile about it for a whole week!',
            ],
          },
          {
            label: 'Toss it to Noel as a gift exchange! 🎁',
            reply: [
              'Ooh clever! One bridal bouquet in exchange for two giant mystery Christmas boxes~ ✨',
              'Groom B will definitely applaud my smart trading!',
            ],
          },
        ],
        farewellCloud: 'Ready to catch my bouquet? 💐',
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
      {
        opening: [
          'Bride B and I are planning our honeymoon—though Rabbit Kingdom already feels like a dream resort! ✈️',
          'Should we take a road trip in the blue Aygo, or rent the whole tour bus for everyone?',
        ],
        choices: [
          {
            label: 'Tour bus! Bring the whole village 🚌',
            reply: [
              'Great call! Everyone singing in the breeze—and I can collect bonus red packets along the way! 😂',
              'Bride B will love a lively group honeymoon~',
            ],
          },
          {
            label: 'Bike ride by the pond is so romantic 🚲',
            reply: [
              'Aww~ me pedaling, Bride B smelling the flowers, and the duckies clapping their wings! 🦆💕',
              'Just gotta make sure her wedding gown stays clear of the wheels!',
            ],
          },
        ],
        farewellCloud: 'Honeymoon plans underway~ 💍',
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
      {
        opening: [
          'I just invented a brand-new signature move: the "Turbo Slide Shadowless Kick"! 🛝🥋',
          'Zoom down the pink slide, stick the landing, and snap straight into a Kung Fu stance—cool, right?',
        ],
        choices: [
          {
            label: 'Epic! Just watch your braking distance 😂',
            reply: [
              'Haha earlier I slid so fast I somersaulted right under the swings!',
              'Still popped straight back into my stance—nobody noticed a thing! 😎',
            ],
          },
          {
            label: 'Is this your secret move against your twin?',
            reply: [
              'Shh! Top secret! I am saving it to surprise Brown Chubby-Legs in the ring!',
              'Though honestly, they are probably training an even wilder move on the trampoline~',
            ],
          },
        ],
        farewellCloud: 'Inventing new Kung Fu moves! 🥋',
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
      {
        opening: [
          'A true martial artist needs balance just as much as mighty kicks! 🥋',
          'So I tried a one-legged horse stance on the trampoline—three bounces later I was doing mid-air flips 😂',
        ],
        choices: [
          {
            label: 'Call it "Bouncing Bunny Kung Fu"!',
            reply: [
              'Brilliant!! That name sounds legendary—writing it on page one of the dojo scroll! ✨',
              'Tomorrow White Chubby-Legs and I will drill it together!',
            ],
          },
          {
            label: 'Try balancing on the pond pier instead~',
            reply: [
              'Wise advice! Watching the calm water keeps the mind steady as a mountain~',
              'Thank you, friend—off to train by the pond! 🦆',
            ],
          },
        ],
        farewellCloud: 'Calm mind, steady kicks! 🥋',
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
      {
        opening: [
          'Whenever I sit by the BBQ fire, the warm breeze blows my shaggy fur like a movie poster~ 🌹',
          'The only catch is waking up the next day smelling 100% like grilled sausages! 😂',
        ],
        choices: [
          {
            label: 'Sausage-scented plushie = even more popular!',
            reply: [
              'Haha explains why Muzui and Mini B keep following me around the park sniffing!',
              'ROSE went from romantic bunny to walking BBQ billboard~ 🌭',
            ],
          },
          {
            label: 'Sit a bit back and soak up the flower scent~',
            reply: [
              'True! My name is ROSE—I should smell like fresh meadow blooms and sunshine! ✨',
              'Time for a breezy stroll past the flowerbeds~',
            ],
          },
        ],
        farewellCloud: 'Strolling off smelling cozy~ 🌹',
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
      {
        opening: [
          'Ever wonder why I always drive stray cars neatly back into the parking lot? 🅿️🚗',
          'Seeing every ride lined up inside the bays feels just as satisfying as folding warm laundry!',
        ],
        choices: [
          {
            label: 'Big B is the most reliable bunny in town!',
            reply: [
              'Hehe aw thanks~ Everyone goes out and has fun, and I keep the plaza tidy! ❤️',
              'Just remember to pull the handbrake next time haha!',
            ],
          },
          {
            label: 'Make sure you take play breaks too!',
            reply: [
              'Promise! Right after parking the car, I sneak onto the swings and soar super high~ ✨',
              'Come hang out at the park with me later!',
            ],
          },
        ],
        farewellCloud: 'Valet Big B, always on duty! 🅿️',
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
      {
        opening: [
          'A lot of bunnies see my all-black dress and think I am super mysterious and shy~',
          'Really, the second Big B or ROSE walks by, I want to sprint over for a giant hug! 😂',
        ],
        choices: [
          {
            label: 'That sweet-cool contrast is the best! 🖤',
            reply: [
              'Hehe right? Sleek black dress outside, fluffy pink marshmallow inside! 🎀',
              'Thanks for seeing right through my cool-bunny act~',
            ],
          },
          {
            label: 'Let’s go pass out hugs to everyone!',
            reply: [
              'Yes please! Warm plushie hug time is my favorite part of the day! ✨',
              'Just don’t tell Say my name—I have a stylish image to keep!',
            ],
          },
        ],
        farewellCloud: 'Cool outside, sweet inside~ 🖤',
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
      {
        opening: [
          'I just tidied out my bunny-head bag—guess what I found at the very bottom? 👜',
          'One lemon drop from last week, a heart-shaped leaf, and my hand-drawn picnic map! 🗺️',
        ],
        choices: [
          {
            label: 'Where is the #1 picnic spot on your map? 🧺',
            reply: [
              'I drew a giant gold star on the northeast pond bank—duck views plus gentle shade! ⭐',
              'Next time we will follow my treasure map straight there!',
            ],
          },
          {
            label: 'Your bag is basically a magic pocket!',
            reply: [
              'Haha all it’s missing is a flying gadget—and our ear helicopters are even better! 🚁',
              'Whenever you want a snack, just tap my bunny bag~ ✨',
            ],
          },
        ],
        farewellCloud: 'Following the picnic map~ 🗺️',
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
      {
        opening: [
          'Shh~ shopkeeper secret: every night I write a "Good Bunny Honor Roll" for the village! 📜🎄',
          'Somehow, all eighteen bunnies always end up with a perfect score!',
        ],
        choices: [
          {
            label: 'Even the bunnies who playfully shove? 😂',
            reply: [
              'Haha a soft plushie nudge is basically a playful hello, so it still gets full marks! ✨',
              'Besides, everyone always hops right back up giggling~',
            ],
          },
          {
            label: 'What about Shopkeeper Noel?',
            reply: [
              'Oh! I never actually wrote my own name down... do I earn a gift too? 🎁',
              'Honestly, you stopping by to chat is already a 100/10 present! 🎄',
            ],
          },
        ],
        farewellCloud: 'Every bunny is on the nice list~ 🎄',
      },
    ],
    haohao: [
      {
        opening: [
          'Hi there! I’m HaoHao from 256 Residence Reception—taking a rare stroll outside! 🐰🏢',
          'Usually I’m on duty behind the marble desk, so the sunny meadow and park feel amazing! ✨',
        ],
        choices: [
          {
            label: 'Your big bro loves teasing you at reception! 😂',
            reply: [
              'Aww you saw that?! GeGe keeps spamming my desk bell and tugging my ears! 😤🔔',
              'Still, he sweeps the whole lobby spotless afterward and makes me 10/F sushi—he’s a good big bro~ 💛',
            ],
          },
          {
            label: 'Hanging out or heading back to 256?',
            reply: [
              'I’ll enjoy the breeze a bit longer, then check on 256 Residence parcels! 📦✨',
              'Drop by the 256 desk and ring the bell anytime! 🔔',
            ],
          },
        ],
        farewellCloud: 'Visit HaoHao at 256 Reception anytime! 🔔🐰',
      },
    ],
    gege: [
      {
        opening: [
          'Hey! I’m GeGe, HaoHao’s older brother! 💙🐰',
          'When I’m off duty I like strolling around the park, sweeping 256 Reception… or playfully teasing little bro! 😜',
        ],
        choices: [
          {
            label: 'Heard you’re a part-time sushi chef! 🍣',
            reply: [
              'You bet! The 10/F Japanese restaurant in 256 Residence is my part-time sushi stage! 🍣🔪',
              'Take the elevator up to 10/F sometime and try my fresh salmon nigiri! ✨',
            ],
          },
          {
            label: 'Go easy on HaoHao at 256 Reception! 😠',
            reply: [
              'Haha I just ding his bell a couple times—he’s too funny when he gets flustered! 😜🔔',
              'I make up for it by sweeping the 256 lobby marble floor until it shines! 🧹✨',
            ],
          },
        ],
        farewellCloud: 'Gonna stroll the park—catch you at 10/F sushi bar! 🍣🌳',
      },
    ],
    aiba: [
      {
        opening: [
          'Hey there! Out for a stroll too? I’m Aiba-tu—just call me Aiba-chan, no need to be formal~ 😊💚',
          'Everyone and everything here is so heartwarming—it really reminds me of filming Shimura Zoo and Aiba Manabu! 🐰🌿',
        ],
        choices: [
          {
            label: 'Heard you can’t wink with one eye—show me! 😉',
            reply: [
              'Haha you heard about that?! Let me try… (*blinks BOTH eyes tightly shut*) 😆💦',
              'Oops, failed again! Oh well—as long as it makes everyone smile, blinking both eyes works too! 😄💚',
            ],
          },
          {
            label: 'Man Sim is your huge fan—and Pak Yin gets so jealous! 😂',
            reply: [
              'I’m truly touched whenever Man Sim cheers for me with her green glowstick! 💚✨',
              'Though Pak Yin looks pretty jealous… I should invite him to play baseball and grab fried rice at Keikarou so we can be buddies! ⚾🍜',
            ],
          },
          {
            label: 'What do you do when you’re off-duty from shoots?',
            reply: [
              'No quests or location shoots right now, so I love strolling around Rabbit Kingdom chatting with everyone! ☀️',
              'If anyone ever wants to play baseball, basketball, or hang out at the BBQ, count Aiba-chan in! ⚾🏀',
            ],
          },
        ],
        farewellCloud: 'So nice chatting with you—back to my sunny stroll! 😊💚',
      },
      {
        opening: [
          'Hey, great seeing you! The breeze around Rabbit Kingdom feels amazing today~ 🌿☀️',
          'Just thinking about spring rolls and fried rice from my family’s Chiba restaurant Keikarou is making me hungry haha! 🍜😄',
        ],
        choices: [
          {
            label: 'You’re so down-to-earth for a big star! ✨',
            reply: [
              'Aww thanks~ I just love hanging out and laughing together with everyone! 😄💚',
              'Only thing I feel bad about is accidentally making Pak Yin jealous… hope he doesn’t mind too much! 😅',
            ],
          },
          {
            label: 'Treat me to Keikarou fried rice someday! 🍜',
            reply: [
              'Deal!! Spring rolls, fried rice, and mapo tofu—my treat! 🥟🍜',
              'Let’s invite Man Sim and Pak Yin too—the more the merrier! 💚✨',
            ],
          },
        ],
        farewellCloud: 'Catch you later for a walk or some baseball~ 😊⚾💚',
      },
    ],
  },
};

export interface DialogueLookupResult {
  script: DialogueScript;
  isPairSpecial: boolean;
}

function applyDialogueExpansions(
  locale: Locale,
  baseVariants: Record<string, OpeningSeq[][]>,
  extraScripts: Record<string, DialogueScript[]>
): void {
  const target = RABBIT_DIALOGUES[locale];
  for (const [id, scripts] of Object.entries(target)) {
    const variantsForRabbit = baseVariants[id];
    if (variantsForRabbit) {
      for (let i = 0; i < Math.min(scripts.length, variantsForRabbit.length); i++) {
        const existing = scripts[i].openingVariants ?? [];
        scripts[i].openingVariants = [...existing, ...variantsForRabbit[i]];
      }
    }
    const extras = extraScripts[id];
    if (extras && extras.length > 0) {
      scripts.push(...extras);
    }
  }
}

let extraDialoguesLoaded = false;
function loadExtraDialoguesAsync(): void {
  if (extraDialoguesLoaded) return;
  extraDialoguesLoaded = true;
  void import('./extraDialoguesLoader').then((m) => {
    applyDialogueExpansions('zh-TW', m.BASE_OPENING_VARIANTS_ZH, m.EXTRA_RABBIT_DIALOGUES_ZH);
    applyDialogueExpansions('en', m.BASE_OPENING_VARIANTS_EN, m.EXTRA_RABBIT_DIALOGUES_EN);
    for (const batch of [
      m.BATCH1_DIALOGUES_ZH,
      m.BATCH2_DIALOGUES_ZH,
      m.BATCH3_DIALOGUES_ZH,
      m.BATCH4_DIALOGUES_ZH,
      m.BATCH5_DIALOGUES_ZH,
      m.BATCH6_DIALOGUES_ZH,
      m.BATCH7_DIALOGUES_ZH,
      m.BATCH8_DIALOGUES_ZH,
      m.BATCH9_DIALOGUES_ZH,
    ]) {
      applyDialogueExpansions('zh-TW', {}, batch);
    }
    for (const batch of [
      m.BATCH1_DIALOGUES_EN,
      m.BATCH2_DIALOGUES_EN,
      m.BATCH3_DIALOGUES_EN,
      m.BATCH4_DIALOGUES_EN,
      m.BATCH5_DIALOGUES_EN,
      m.BATCH6_DIALOGUES_EN,
      m.BATCH7_DIALOGUES_EN,
      m.BATCH8_DIALOGUES_EN,
      m.BATCH9_DIALOGUES_EN,
    ]) {
      applyDialogueExpansions('en', {}, batch);
    }
  });
}

if (typeof window !== 'undefined') {
  window.setTimeout(loadExtraDialoguesAsync, 120);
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
 * Returns the total number of distinct dialogue slots available for `playerId` -> `npcId`,
 * plus whether slot 0 is a special pair dialogue.
 */
export function getDialoguePoolInfo(
  locale: Locale,
  playerId: string,
  npcId: string,
  isNight = false
): { total: number; hasPairSpecial: boolean } {
  const pairKey = `${playerId}:${npcId}`;

  if (isNight) {
    const nightPair = NIGHT_PAIR_DIALOGUES[locale]?.[pairKey];
    const nightNpc = NIGHT_RABBIT_DIALOGUES[locale]?.[npcId] ?? [];
    if (nightPair || nightNpc.length > 0) {
      return {
        total: (nightPair ? 1 : 0) + nightNpc.length,
        hasPairSpecial: Boolean(nightPair),
      };
    }
  }

  const pairScript = PAIR_DIALOGUES[locale]?.[pairKey];
  const npcScripts = RABBIT_DIALOGUES[locale]?.[npcId] ?? [];
  const total = (pairScript ? 1 : 0) + npcScripts.length;
  return { total: Math.max(1, total), hasPairSpecial: Boolean(pairScript) };
}

/**
 * Picks a dialogue script for `playerId` talking to `npcId` by slot index.
 * At night, prefers special night-time dialogues if defined for the pair or NPC.
 * Otherwise slot 0 is the special pair dialogue if one exists, followed by
 * the NPC's individual personality scripts.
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
