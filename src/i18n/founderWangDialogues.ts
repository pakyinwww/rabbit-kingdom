import type { Locale } from './translations';
import type { DialogueChoice, DialogueLine, DialogueScript } from './dialogues';

export interface FounderDialogueChoice extends DialogueChoice {
  /** Optional playful kick-to-say-hi reaction triggered on 王柏然 right when chosen! */
  triggersKick?: boolean;
}

export interface FounderDialogueScript extends Omit<DialogueScript, 'choices'> {
  choices: FounderDialogueChoice[];
}

export interface FounderDialoguePack {
  badge: string;
  pairBadge: string;
  /** Personalized 1-on-1 conversations tailored to each individual rabbit! */
  perRabbit: Record<string, FounderDialogueScript>;
  /** Shared patrol topics any rabbit can cycle through when pressing "傾多啲 / Chat more". */
  shared: FounderDialogueScript[];
  /** Bonus night-time patrol script when chatting with 王柏然 after dark. */
  nightSpecial: FounderDialogueScript;
  /** Quick 2-line spontaneous cloud exchanges when 王柏然 walks past an NPC rabbit. */
  npcPassingChats: Array<{ rabbitLine: string; founderLine: string }>;
}

const ZH_PACK: FounderDialoguePack = {
  badge: '🌼 創村夫婦 · 巡村閒聊',
  pairBadge: '🌼 王柏然專屬對話',
  perRabbit: {
    barnaby: {
      opening: [
        '嘩巨B！每次嚟巡村都覺得你又大隻咗少少喎～😂🌼',
        { speaker: 'player', text: '嘿嘿王柏然！我有好好幫你睇住兔兔王國㗎！' },
        '靠晒你啦巨B！不過你夜晚拎住把光劍行嚟行去，遠睇好似 Jedi 巡更咁型！✨',
      ],
      choices: [
        {
          label: '我幫你睇住個擂台，無人敢搞事！🥊',
          reply: [
            '好嘢呀巨B！不過上次臭腳門踢館你要記得捂住個鼻呀哈哈～😂',
            '下次巡村我請你去 BBQ 食最大條香腸！🌭✨',
          ],
        },
        {
          label: '照例踢你一腳 Say Hi 先！🥾😆',
          triggersKick: true,
          reply: [
            '哎呀！！巨B你隻腳咁大隻，輕力少少呀喂！！😵💥',
            '痛死我啦⋯⋯好啦收到你嘅巨型 Say Hi 啦哈哈！😂🌼',
          ],
        },
      ],
      farewellCloud: '巨B繼續睇實條村呀！下次見～👋🌼',
    },
    clover: {
      opening: [
        '木咀兔呀！頭先經過 BBQ 爐聞到超香，係咪又係你幫手換新鮮食材？🍢🌼',
        { speaker: 'player', text: '梗係啦王柏然！我最唔睇得啲嘢燒燶㗎嘛～' },
        '全靠你咁細心，條村嘅街坊先日日有好嘢食！仲聽講你抓賊超犀利添！👏',
      ],
      choices: [
        {
          label: '訓覺兔一偷聖誕禮物我就即刻追佢！💨',
          reply: [
            '哈哈木咀兔你簡直係兔村小警長！🚔🐰',
            '有你睇住聖誕檔同 BBQ 爐，我巡村安心晒～🌼✨',
          ],
        },
        {
          label: '王柏然不如一陣一齊去燒棉花糖？🍡',
          reply: [
            '好主意呀！不過燒完我應該會俾大家再踢多幾腳 Say Hi 哈哈～😂',
            '幫我留支唔會燶嘅棉花糖呀木咀兔！✨',
          ],
        },
      ],
      farewellCloud: '木咀兔辛苦晒～BBQ 靠你啦！🍢👋',
    },
    bluebell: {
      opening: [
        '咦？訓覺兔你今日居然醒緊，冇瞓喺廣場張木凳度咩？😂🌼',
        { speaker: 'player', text: '聽到王柏然嚟巡村，我特登擘大眼起身打招呼㗎⋯⋯呼哈～😪' },
        '真係俾面喎！唔好掛住夜晚蒙面去聖誕檔偷禮物就得啦哈哈～🥷✨',
      ],
      choices: [
        {
          label: '我條紅格頸巾先係最勁嘅雷神披風！⚡',
          reply: [
            '係係係！Whosoever holds this pajama～雷神訓覺兔我點敢惹你呀！⚡😂',
            '千祈唔好召喚閃電劈我副花花太陽眼鏡呀！🌼💦',
          ],
        },
        {
          label: '同你 Say 完 Hi 我返木凳瞓覺先 💤',
          reply: [
            '去啦去啦～廣場張木凳陽光咁舒服，最啱你訓晏覺！☀️',
            '記得訓之前輕輕踢我一腳當 Say Hi 就好啦哈哈～😪🌼',
          ],
        },
      ],
      farewellCloud: '訓覺兔發個好夢呀～💤👋',
    },
    maple: {
      opening: [
        '花裙兔！你今日條復古花裙配陽光草地真係好有氣質喎～🌺🌼',
        { speaker: 'player', text: '多謝王柏然！你副黃色花花太陽眼鏡都好搶鏡呀～' },
        '哈哈我哋兩個今日都係「花花系列」穿搭！喺紅地毯行 Catwalk 實贏晒！😎✨',
      ],
      choices: [
        {
          label: '遲啲邀請王柏然嚟服裝檔行下街？👗',
          reply: [
            '好呀！睇下有無新款黑色厚褸或者再誇張啲嘅太陽眼鏡可以試戴！🧥🌼',
            '不過婚B唔好以為我同你搶紅地毯鏡頭就得哈哈～📸',
          ],
        },
        {
          label: '踢一腳 Say Hi 順便讚你今日夠型！🥾✨',
          triggersKick: true,
          reply: [
            '哎呀！！一邊讚我一邊踢我咁反差㗎咩？！😂🦵',
            '好啦花裙兔夠優雅，呢腳我收貨啦！🌼',
          ],
        },
      ],
      farewellCloud: '花裙兔行騷加油呀～🌺👋',
    },
    plum: {
      opening: [
        '白雪雪兔！你今日依然咁雪白仙氣，行過廣場都自帶閃光燈咁喎～🤍✨',
        { speaker: 'player', text: '王柏然你把口咁甜，今日巡村係咪心情特別好呀？' },
        '返到自己同老婆一齊創辦嘅兔兔王國，見到大家咁開心，心情梗係超好啦！🏡🌼',
      ],
      choices: [
        {
          label: '多謝創村夫婦起咗咁治癒嘅兔村 💕',
          reply: [
            '見到你哋每隻兔仔住得咁開心，我同老婆都好欣慰呀～💛',
            '記得得閒去村長辦公室望下我哋幅合照呀！🖼️✨',
          ],
        },
        {
          label: '王柏然下次巡村要睇我行 Catwalk 呀！💃',
          reply: [
            '一定捧場！我坐頭排戴住花花眼鏡幫你拍手！👏🌼',
            '記得叫大B 2 號幫我哋影張合照！📸',
          ],
        },
      ],
      farewellCloud: '白雪雪兔繼續咁開心呀～🤍👋',
    },
    willow: {
      opening: [
        '蠢蠢呀！今日行路有冇再甩手跌嘢呀？😂🌼',
        { speaker: 'player', text: '喂王柏然唔好笑我啦！我今日行得好穩陣㗎！' },
        '哈哈講笑啫～仲聽講大B對你超級好，成日想同你一齊坐摩天輪睇風景添！🎡💕',
      ],
      choices: [
        {
          label: '大B成日鬼鬼祟祟唔知搞咩驚喜 🙈',
          reply: [
            '噓——我呢個創村大佬幫佢守秘密，總之同佢坐摩天輪實有好事發生！💍✨',
            '你哋幸福，成條兔村都甜晒呀！💛',
          ],
        },
        {
          label: '唔理啦先踢創村大佬一腳 Say Hi！🥾😜',
          triggersKick: true,
          reply: [
            '哎呀！！蠢蠢你平時成日跣腳，點解踢我嗰下咁準㗎？！😂💥',
            '好啦好啦 Say Hi 收到！你行路小心唔好再仆親呀～🌼',
          ],
        },
      ],
      farewellCloud: '蠢蠢同大B要繼續甜甜蜜蜜呀～🎡👋',
    },
    bean: {
      opening: [
        '咦？邊度傳嚟把聲？……哦！！原來係吊頸兔喺我鞋頭前面！！😂🌼',
        { speaker: 'player', text: '王柏然你低頭望下先得㗎！我跳高晒手揮緊你呀！！' },
        '哈哈對唔住呀吊頸兔，你細粒得太得意啦，我巡村行路要特別睇實地下先得！👀✨',
      ],
      choices: [
        {
          label: '我細粒但踢腳 Say Hi 一樣好有力㗎！🥾',
          triggersKick: true,
          reply: [
            '哎呀！！哇你踢我隻鞋頭都幾痛喎迷你高手！！😂💥',
            '果然係兔村隱藏大佬，失敬失敬！🌼',
          ],
        },
        {
          label: '王柏然可唔可以蹲低同我影張相？📸',
          reply: [
            '完全冇問題！等我蹲低少少，一齊戴住笑容望鏡頭～✌️🌼',
            '你咁細粒擺喺我件黑色厚褸前面實勁可愛！',
          ],
        },
      ],
      farewellCloud: '吊頸兔行路小心唔好被風吹走呀～👋🌼',
    },
    peachy: {
      opening: [
        '大B 2 號！你部復古相機今日影咗幾多張靚相呀？📸🌼',
        { speaker: 'player', text: '影咗好多呀王柏然！頭先你巡村俾大家圍住轉圈我都有偷影～' },
        '吓？！嗰啲我頭暈加被踢嘅黑歷史千祈唔好登去兔兔雜誌封面呀喂！！😂💦',
      ],
      choices: [
        {
          label: '影得你副花花眼鏡超型，實係頭條！📷✨',
          reply: [
            '咁講我又幾受落喎～記得幫我執靚少少個角度哈哈！😎🌼',
            '順便幫我影多幾張全村大合照留念呀！',
          ],
        },
        {
          label: '影完相照規矩踢一腳 Say Hi！🥾📸',
          triggersKick: true,
          reply: [
            '哎呀！！邊影相邊踢我，你手腳好協調喎大B 2 號！！😵💥',
            '哢嚓一聲加痛一聲，呢個打招呼好難忘⋯⋯😂',
          ],
        },
      ],
      farewellCloud: '大B 2 號記得晒相俾我睇呀～📸👋',
    },
    chloe: {
      opening: [
        'Say my name! 你今日條花花裙配白毛毛領依然全場最搶眼喎！😎🌼',
        { speaker: 'player', text: '算你識貨呀王柏然！你叫啱我個名就加你十分！' },
        '創村大佬點會唔記得 Say my name 呀！紅地毯天后名不虛傳～✨',
      ],
      choices: [
        {
          label: '王柏然評分：我行 Catwalk 幾多分？💅',
          reply: [
            '滿分一百分，我俾你一百零一分！多嗰一分係俾你夠自信！🌟',
            '不過小心婚B喺後面嬲嬲豬搶返條紅地毯呀哈哈～😂',
          ],
        },
        {
          label: '大叫多次 Say my name 再收我一腳 Hi！🥾',
          triggersKick: true,
          reply: [
            'Say my na——哎呀！！踢得好準喎天后大人！！😵💥',
            '哈哈收到了！Say my name 果然霸氣十足！🌼',
          ],
        },
      ],
      farewellCloud: 'Say my name 繼續閃耀紅地毯呀～✨👋',
    },
    bride: {
      opening: [
        '婚B！！今日條婚紗依然靚到發光呀～新婚生活開唔開心呀？👰✨',
        { speaker: 'player', text: '多謝創村大佬王柏然！不過成日有人喺我紅地毯行 Catwalk 搶鏡囉！😤' },
        '哈哈因為你同結B個教堂花拱門太靚啦，全村都忍唔住想嚟打卡！💐🌼',
      ],
      choices: [
        {
          label: '王柏然嚟巡村記得封返封人情利是 🧧',
          reply: [
            '吓？！連創村大佬都要交人情㗎？！哈哈好啦好啦下次帶大封啲嚟！🧧😂',
            '祝你同結B永結同心，日日都咁甜！💍✨',
          ],
        },
        {
          label: '陣間一齊喺教堂門口影大合照好唔好？📸',
          reply: [
            '好呀！我戴住副花花太陽眼鏡企隔離幫襯你哋一對新人～🌼👰🤵',
            '記得叫結B咪再偷走去擂台啦哈哈！',
          ],
        },
      ],
      farewellCloud: '婚B新婚快樂呀～下次帶人情嚟！💍👋',
    },
    groom: {
      opening: [
        '結B新郎哥！套銀灰禮服燙得咁挺，今日係咪又忙住同婚B影相呀？🤵✨',
        { speaker: 'player', text: '係呀王柏然！仲要四圍問村民收人情，忙到甩轆～🧧' },
        '辛苦晒新郎哥啦！創村夫婦同你哋一對新人一樣，最緊要錫老婆就包無錯！💛🌼',
      ],
      choices: [
        {
          label: '請教創村大佬：點先可以氹老婆最開心？💡',
          reply: [
            '秘訣好簡單：影相企埋啲、讚佢靚、同埋永遠唔好唔記得佢講過嘅嘢！😎✨',
            '仲有陪佢一齊打造夢想中嘅兔兔王國！🏡💕',
          ],
        },
        {
          label: '新郎哥代表全家踢你一腳 Say Hi！🥾😄',
          triggersKick: true,
          reply: [
            '哎呀！！結B你唔係應該派利是咩點解派飛腳㗎？！😂💥',
            '哈哈收到晒啦新郎哥，祝你哋甜甜蜜蜜！🌼',
          ],
        },
      ],
      farewellCloud: '結B繼續錫晒婚B呀～🤵👋',
    },
    ribbonWhite: {
      opening: [
        '白色粗腳兔！兔兔王國嘅功夫英雄！拳館擂台全靠你守住㗎！🥋🌼',
        { speaker: 'player', text: '王柏然過獎啦！有臭腳門敢嚟搞事，我一腳無影腿踢走佢哋！' },
        '犀利呀！不過陣間你同我 Say Hi 嗰陣，可唔可以收返一半功力呀……我條小腿好脆弱㗎！😂💦',
      ],
      choices: [
        {
          label: '放心！對創村大佬我會用溫柔輕腳！🥾✨',
          triggersKick: true,
          reply: [
            '哎呀！！喂呀呢個叫溫柔輕腳？！差啲踢飛我上天呀！！😵💥',
            '唔怪得臭腳門都唔夠你打⋯⋯哈哈多謝你守護兔村啦英雄！🥋🌼',
          ],
        },
        {
          label: '王柏然得閒不如嚟拳館切磋兩招？🥊',
          reply: [
            '我就唔好啦，我留返啲力氣行路巡村算數哈哈～😂',
            '喺擂台下面戴住花花眼鏡幫你打氣就最啱我！🌼👏',
          ],
        },
      ],
      farewellCloud: '白色粗腳兔繼續保護兔兔王國呀！🥋👋',
    },
    ribbonTan: {
      opening: [
        '啡色粗腳兔！上次踢館你掟朵香花去救場嗰招真係神級配合喎！🌸🥋',
        { speaker: 'player', text: '哈哈我同白色粗腳兔雙劍合璧嘛！王柏然今日巡村點呀？' },
        '條村咁安全又咁歡樂，全靠你哋兩兄妹同全村一齊打理！🌼✨',
      ],
      choices: [
        {
          label: '不如送多朵香花俾你防身？🌸',
          reply: [
            '哈哈好呀！再配埋我副黃色花花太陽眼鏡，簡直係花花滿載！🌼🌸',
            '多謝你呀啡色粗腳兔～',
          ],
        },
        {
          label: '用無影腳同創村大佬 Say 個 Hi！🥾😆',
          triggersKick: true,
          reply: [
            '哎呀！！粗腳兔一族嘅腳力真係名不虛傳呀！！😵💥',
            '好痛但好親切⋯⋯Hi 返你啦啡色粗腳兔！😂🌼',
          ],
        },
      ],
      farewellCloud: '啡色粗腳兔練功加油呀～🌸👋',
    },
    shaggy: {
      opening: [
        'ROSE 呀！你隻垂落嚟嘅右耳仔今日依然咁得意、咁治癒～💛🌼',
        { speaker: 'player', text: '王柏然你終於又嚟巡村啦～大家等你好耐㗎！' },
        '聽到你咁講好開心呀！ROSE 行過嚟我都覺得成個廣場暖晒～☀️',
      ],
      choices: [
        {
          label: '王柏然件黑色厚褸又暖又型喎 🧥',
          reply: [
            '係咪呢！著住出嚟行山同巡村都一流，防風又舒服～😎',
            '下次帶多件毛茸茸嘅畀你試下襯你個海軍藍格仔煲呔！🎀',
          ],
        },
        {
          label: '輕輕踢一腳當俾你一個大擁抱 Say Hi！🥾💕',
          triggersKick: true,
          reply: [
            '哎呀！哈哈 ROSE 你連踢人都特別溫柔可愛～😂🌼',
            '收到你嘅暖笠笠 Say Hi 啦！',
          ],
        },
      ],
      farewellCloud: 'ROSE 繼續開開心心曬太陽呀～☀️👋',
    },
    heartie: {
      opening: [
        '大B！兔村第一大忙人！又修路燈又幫手泊車，真係全能管家喎～🔧🌼',
        { speaker: 'player', text: '哈哈應該嘅王柏然！睇好條村係我嘅使命嘛～' },
        '你咁可靠，創村夫婦真係要頒個「全年最佳村民獎」俾你先得！🏆✨',
      ],
      choices: [
        {
          label: '其實我最近喺摩天輪諗緊件人生大事……💍',
          reply: [
            '哇！！大B你終於準備向蠢蠢求婚啦？！創村大佬全力支持你！！🎉💍',
            '放心去馬，全村兔仔都會幫你見證最浪漫嗰一刻！🎡✨',
          ],
        },
        {
          label: '街燈全部修好晒！順便踢你 Say Hi！🥾🔧',
          triggersKick: true,
          reply: [
            '哎呀！！修路燈個力氣唔使用喺我隻腳度呀大B！！😂💥',
            '哈哈多謝你咁用心照顧兔村啦！🌼',
          ],
        },
      ],
      farewellCloud: '大B加油！祝你同蠢蠢大成功呀～💍👋',
    },
    velvet: {
      opening: [
        '黑裙兔！你件小黑裙配你嗰種高冷氣場，喺廣場企定定都已經好有型啦～🖤🌼',
        { speaker: 'player', text: '王柏然你副黃花太陽眼鏡都幾反差萌呀，唔錯。' },
        '哈哈多謝黑裙兔難得開金口讚我！平時見到你喺隔離淡定食花生睇戲真係好搞笑～😂✨',
      ],
      choices: [
        {
          label: '陣間你俾全村圍住踢，我喺隔離幫你睇住 🖤',
          reply: [
            '喂唔係應該幫手攔住佢哋咩點解係喺隔離睇戲呀？！😂💦',
            '好啦夠晒黑裙兔風格，我服咗你！🌼',
          ],
        },
        {
          label: '高冷咁踢你一腳當 Say Hi。🥾🖤',
          triggersKick: true,
          reply: [
            '哎呀！！高冷一腳但威力一啲都唔低喎！！😵💥',
            '好啦收到黑裙兔嘅酷炫打招呼！😂',
          ],
        },
      ],
      farewellCloud: '黑裙兔繼續保持高冷時尚呀～🖤👋',
    },
    poppy: {
      opening: [
        '手袋兔！你個白色兔仔手袋今日又裝咗咩寶貝喺入面呀？👜🌼',
        { speaker: 'player', text: '裝滿晒靚靚飾物同零食呀王柏然！你今日嚟巡村好精神喎～' },
        '因為一出嚟就見到大家咁有活力嘛！你條紅裙配粉紅耳仔手袋真係點睇都靚！✨',
      ],
      choices: [
        {
          label: '下次巡村幫我揀下邊款手袋最襯？👜✨',
          reply: [
            '冇問題！雖然我覺得你而家呢個兔頭手袋已經係滿分經典！🌟',
            '行紅地毯實搶晒鏡呀！📸',
          ],
        },
        {
          label: '拎住手袋優雅咁踢你一腳 Say Hi！🥾💅',
          triggersKick: true,
          reply: [
            '哎呀！！連踢腳都可以保持手袋唔郁，真係時尚高手！！😂💥',
            '收到晒手袋兔嘅優雅 Say Hi 啦！🌼',
          ],
        },
      ],
      farewellCloud: '手袋兔行街開心啲呀～👜👋',
    },
    noel: {
      opening: [
        '聖誕兔！老遠已經聞到你個聖誕檔陣熱紅酒香味啦，超治癒～🍷🎄',
        { speaker: 'player', text: '王柏然你巡村行到攰就過嚟飲杯熱紅酒暖下身啦～' },
        '多謝聖誕兔呀！仲希望最近冇車同巴士再唔小心撞爛你個檔口啦哈哈！🚌💦',
      ],
      choices: [
        {
          label: '請創村大佬免費飲一杯特調熱紅酒！🍷✨',
          reply: [
            '嘩正呀！呢杯熱紅酒加埋兔村陽光，簡直係人間天堂～😋🍷',
            '多謝聖誕兔！你個檔口係全村最溫馨嘅角落！🎄💛',
          ],
        },
        {
          label: '今日休檔五秒，過嚟踢你 Say Hi！🥾🎄',
          triggersKick: true,
          reply: [
            '哎呀！！聖誕節式熱情飛腳呀呢招！！😂💥',
            '好暖（兼好痛）嘅 Say Hi，多謝晒聖誕兔！🌼',
          ],
        },
      ],
      farewellCloud: '聖誕兔生意興隆呀～記得小心馬路！🎄👋',
    },
    aiba: {
      opening: [
        '……哦，係「相葉雅兔」呀。你又親民又陽光，搞到全村兔仔都鍾意你，最慘係梁敏嬋仲買咗支綠色應援燈成日望住你心心眼呀！！😤💚',
        { speaker: 'player', text: '哎呀王柏然唔好呷醋啦！梁敏嬋只係鍾意睇我啲節目啫，我請你哋兩個一齊去桂花樓食炒飯呀～ 😅🍜' },
        '可惡……你連單眼 Wink 都唔識、成日兩隻眼一齊眨，但偏偏咁有禮貌咁好人，搞到我呷醋都唔好意思鬧你呀！！😣💦',
      ],
      choices: [
        {
          label: '不如我哋一齊打棒球做老友啦王柏然！⚾😊',
          reply: [
            '哼……講到打棒球我又唔會輸俾你嘅！⚾😤',
            '……不過陣間唔好行咁近梁敏嬋放電得唔得呀，我真係會呷醋㗎！😂💦',
          ],
        },
        {
          label: '跟返兔兔國傳統，輕輕踢你一腳當 Say Hi！🥾😄',
          triggersKick: true,
          reply: [
            '哎呀！！喂！你連踢人都笑得咁陽光治癒，點解可以咁犯規㗎？！😵💥',
            '好啦好啦……收貨啦，但綠色應援燈我要沒收梁敏嬋嗰支！！😤💚',
          ],
        },
      ],
      farewellCloud: '喂！唔好再咁陽光咁親民電暈梁敏嬋呀！😤👋',
    },
  },
  shared: [
    {
      opening: [
        '哈囉呀！難得巡村撞到你，不如停低傾兩句？🌼😎',
        { speaker: 'player', text: '好呀王柏然！你久唔久先出嚟巡村一次，大家都好掛住你！' },
        '哈哈我成日都掛住兔兔王國㗎！今日村入面有冇咩新鮮事發生呀？🏡',
      ],
      openingVariants: [
        [
          '巡村途中休息一陣～兔仔你今日喺村入面玩得開唔開心呀？🌼✨',
          { speaker: 'player', text: '超開心呀王柏然！呢度每日都有好多搞笑嘢發生～' },
        ],
      ],
      choices: [
        {
          label: '點解你每次巡村大家都係踢你 Say Hi 㗎？😂',
          reply: [
            '我都好想知呀！！第一次嚟巡村諗住揮個手，點知大家團住我轉完圈就一人一腳！😵🦵',
            '不過咁多年都慣咗啦，當係兔兔王國專屬嘅熱情擁抱囉哈哈！🌼💛',
          ],
        },
        {
          label: '創村夫婦當初點解會起兔兔王國呀？🏡💕',
          reply: [
            '因為我同老婆最鍾意每一隻毛公仔兔仔，想俾你哋有一個永遠有陽光、草地、BBQ 同摩天輪嘅幸福家園！☀️🎡',
            '見到大家住喺自己間小屋咁開心，就覺得一切都超值得！💛✨',
          ],
        },
        {
          label: '趁而家再補踢你一腳 Say Hi！🥾😆',
          triggersKick: true,
          reply: [
            '哎呀！！講講吓嘢偷襲我呀喂！！😂💥',
            '好啦好啦，你份熱情 Say Hi 我全數收低！🌼',
          ],
        },
      ],
      farewellCloud: '下次巡村再同你慢慢傾呀！👋🌼',
    },
    {
      opening: [
        '點呀，我今日呢身黑色厚褸配黃色花花太陽眼鏡，巡村 Look 過唔過關？🌼🧥',
        { speaker: 'player', text: '遠遠一望就認得出係王柏然啦！成條村得你戴花花眼鏡咁搶眼！' },
      ],
      choices: [
        {
          label: '副花花眼鏡好可愛，借我戴下得唔得？🌼',
          reply: [
            '哈哈你戴上去一定超萌！不過你對兔耳咁長，戴完可能會變咗花花兔巨星喎！🐰✨',
            '下次我買多幾副迷你版返嚟送俾大家一齊戴！😎',
          ],
        },
        {
          label: '夠晒型！一陣行過教堂實多人望 📸',
          reply: [
            '哈哈唔好搶走結B同婚B風頭就得，陣間婚B會鬧人㗎！👰😂',
            '我就低調巡下村、睇下池塘啲鴨仔算啦～🦆',
          ],
        },
      ],
      farewellCloud: '花花眼鏡巡村模式繼續！😎🌼',
    },
    {
      opening: [
        '頭先行過池塘見到啲雀仔飛嚟飛去，聽講佢哋成日搶大家手上面啲麵包？🦆🍞',
        { speaker: 'player', text: '係呀王柏然！仲會飛過嚟啄頭㗎，超曳！' },
        '哈哈連池塘啲雀仔都咁有性格，唔愧係兔兔王國嘅生態圈！😂🌿',
      ],
      choices: [
        {
          label: '不過釣到魚拎去 BBQ 燒超好食！🐟🔥',
          reply: [
            '真係？！下次我巡村帶埋碗白飯過嚟黐餐得唔得呀哈哈！🍚🐟',
            '記得唔好俾啲魚燒燶呀～',
          ],
        },
        {
          label: '北邊遊樂場個氹氹轉同千秋都超好玩！🎡',
          reply: [
            '見到你哋玩千秋玩到 360 度翻筋斗我都睇到呆咗！😂✨',
            '記得玩完氹氹轉頭暈要坐低抖下呀！',
          ],
        },
      ],
      farewellCloud: '大家玩得開心最緊要～🏡👋',
    },
  ],
  nightSpecial: {
    opening: [
      '晚上好呀兔仔！夜晚嘅兔兔王國亮晒街燈真係好浪漫喎～🌙✨',
      { speaker: 'player', text: '王柏然，天都黑晒你仲戴住副花花太陽眼鏡巡村睇唔睇到路㗎？😂' },
      '咳咳⋯⋯呢個叫偶像包袱！夜晚戴太陽眼鏡先夠型嘛！🌼😎',
    ],
    choices: [
      {
        label: '小心唔好行路踢到石頭呀創村大佬！🏮',
        reply: [
          '放心，大B把街燈全部修得光猛晒，連草地都睇得一清二楚！💡',
          '我主要係擔心訓覺兔夜晚戴住面罩衝出嚟嚇親我哈哈～🥷',
        ],
      },
      {
        label: '夜晚都要踢一腳 Say Good Evening！🥾🌙',
        triggersKick: true,
        reply: [
          '哎呀！！天黑睇唔清仲被你偷踢一腳！！😵💥',
          'Good Evening 呀兔仔，早啲返小屋訓覺啦～🌙🌼',
        ],
      },
    ],
    farewellCloud: '晚安呀兔仔！夜晚巡村完我就返去啦～🌙👋',
  },
  npcPassingChats: [
    {
      rabbitLine: '王柏然今日巡村好精神喎！🌼✨',
      founderLine: '哈哈係呀！見到大家咁精靈我就開心～😎',
    },
    {
      rabbitLine: '創村大佬！今日去唔去 BBQ 呀？🍢',
      founderLine: '巡完村有時間就嚟黐餐啦哈哈！🔥',
    },
    {
      rabbitLine: '副黃花太陽眼鏡今日都超型呀！🌼',
      founderLine: '多謝欣賞！巡村指定裝備嚟㗎～😎✨',
    },
    {
      rabbitLine: '王柏然小心呀，陣間大家又圍住你轉圈！🌀',
      founderLine: '唔好提啦，我已經做好頭暈嘅心理準備！😂',
    },
  ],
};

const EN_PACK: FounderDialoguePack = {
  badge: '🌼 Co-Founder · Village Patrol Chat',
  pairBadge: '🌼 Special Chat with Pak Yin',
  perRabbit: {
    barnaby: {
      opening: [
        'Whoa Barnaby! Every time I patrol the village you look even bigger and fluffier! 😂🌼',
        { speaker: 'player', text: 'Hehe, Pak Yin! I have been keeping watch over Rabbit Kingdom for you!' },
        'We count on you, big guy! Walking around with that glowing lightsaber at night looks epic! ✨',
      ],
      choices: [
        {
          label: 'I guard the boxing ring—nobody dares make trouble! 🥊',
          reply: [
            'Awesome job, Barnaby! Just remember to hold your nose if the Stinky-Foot Sect returns! 😂',
            'Next patrol, biggest BBQ sausage is on me! 🌭✨',
          ],
        },
        {
          label: 'Time for a giant friendly kick to say hi! 🥾😆',
          triggersKick: true,
          reply: [
            'OW!! Barnaby, your feet are huge—take it easy!! 😵💥',
            'Okay, okay, giant greeting received loud and clear! 😂🌼',
          ],
        },
      ],
      farewellCloud: 'Keep guarding the village, Barnaby! See ya~ 👋🌼',
    },
    clover: {
      opening: [
        'Clover! The BBQ pit smells amazing today—did you swap in fresh food again? 🍢🌼',
        { speaker: 'player', text: 'Of course, Pak Yin! I cannot let anybunny eat burnt snacks~' },
        'Thanks for taking such great care of everyone—and for catching sneaky gift thieves too! 👏',
      ],
      choices: [
        {
          label: 'If Bluebell sneaks a gift, I chase her right down! 💨',
          reply: [
            'Haha, Clover the mini village sheriff! 🚔🐰',
            'Knowing you are around makes my patrol worry-free~ 🌼✨',
          ],
        },
        {
          label: 'Want to roast marshmallows together later? 🍡',
          reply: [
            'Count me in! Just save me a golden non-burnt one, Clover! ✨',
            'Hopefully my shins survive the village greeting first haha! 😂',
          ],
        },
      ],
      farewellCloud: 'Thanks for everything, Clover! 🍢👋',
    },
    bluebell: {
      opening: [
        'Wait—Bluebell is actually awake and not napping on the sunny plaza bench?! 😂🌼',
        { speaker: 'player', text: 'I woke up just to say hi for your patrol, Pak Yin... *yawn* 😪' },
        'What an honor! Just promise not to sneak off with Christmas stall gifts tonight, okay? 🥷✨',
      ],
      choices: [
        {
          label: 'My red scarf holds the mighty power of Shawl! ⚡',
          reply: [
            'Yes yes—Whosoever holds this pajama! I would never mess with Thor Bunny! ⚡😂',
            'Please do not zap my yellow flower sunglasses with lightning! 🌼💦',
          ],
        },
        {
          label: 'Said hi! Heading back to the bench for a nap 💤',
          reply: [
            'Have the coziest sunny nap ever, Bluebell! ☀️',
            'Go gentle with your hi-kick before bedtime, alright? 😪🌼',
          ],
        },
      ],
      farewellCloud: 'Sweet dreams, Bluebell~ 💤👋',
    },
    maple: {
      opening: [
        'Maple! Your vintage floral dress looks stunning in the meadow sunshine today~ 🌺🌼',
        { speaker: 'player', text: 'Thank you, Pak Yin! Your yellow flower sunglasses are super stylish too~' },
        'Haha, we are both rocking the flower theme today! Total runway icons! 😎✨',
      ],
      choices: [
        {
          label: 'Come browse the boutique clothing stall later? 👗',
          reply: [
            'I would love to! Maybe I can find another fun pair of shades or a jacket! 🧥🌼',
            'Just promise Bride B we will not hog her red carpet! 📸',
          ],
        },
        {
          label: 'Stylish kick to say hi! 🥾✨',
          triggersKick: true,
          reply: [
            'OW!! Complimenting me and kicking me in the same breath?! 😂🦵',
            'Very graceful kick though—message received, Maple! 🌼',
          ],
        },
      ],
      farewellCloud: 'Keep rocking that floral style, Maple~ 🌺👋',
    },
    plum: {
      opening: [
        'Plum! Looking snowy-white and graceful as ever out here in the plaza~ 🤍✨',
        { speaker: 'player', text: 'You are in such a cheerful mood on patrol today, Pak Yin!' },
        'Visiting the Rabbit Kingdom my wife and I founded and seeing everyone so happy always makes my day! 🏡🌼',
      ],
      choices: [
        {
          label: 'Thank you both for building such a cozy home 💕',
          reply: [
            'Seeing everybunny enjoying their cottages and the meadow means the world to us~ 💛',
            'Visit our portrait in the Chief Office anytime! 🖼️✨',
          ],
        },
        {
          label: 'Watch my next red-carpet catwalk, okay? 💃',
          reply: [
            'Front-row seats! I will be cheering in my yellow flower shades! 👏🌼',
            'Make sure Big B #2 snaps a group photo! 📸',
          ],
        },
      ],
      farewellCloud: 'Stay happy and radiant, Plum~ 🤍👋',
    },
    willow: {
      opening: [
        'Willow! Managed to keep your balance without dropping anything today? 😂🌼',
        { speaker: 'player', text: 'Hey, do not tease me, Pak Yin! I am being extra careful today!' },
        'Just kidding~ I hear Big B has been super sweet to you around the Ferris wheel lately! 🎡💕',
      ],
      choices: [
        {
          label: 'Big B has been acting mysteriously excited lately 🙈',
          reply: [
            'Shhh—co-founder secret! Just say yes to a Ferris wheel ride with him soon! 💍✨',
            'You two make the whole village smile! 💛',
          ],
        },
        {
          label: 'Watch this super steady kick-greeting! 🥾😜',
          triggersKick: true,
          reply: [
            'OW!! Wait—how do you trip over grass but land a 10/10 shin kick?! 😂💥',
            'Hi right back, Willow! Stay safe out there~ 🌼',
          ],
        },
      ],
      farewellCloud: 'Wishing you and Big B all the sweetness~ 🎡👋',
    },
    bean: {
      opening: [
        'Huh? Who is talking? ...Oh!! Bean, you are right down by my sneakers!! 😂🌼',
        { speaker: 'player', text: 'Look down, Pak Yin! I am jumping and waving right here!!' },
        'Haha sorry little Bean! You are so adorably tiny I have to watch every step on patrol! 👀✨',
      ],
      choices: [
        {
          label: 'Tiny bunny, mighty hi-kick! 🥾',
          triggersKick: true,
          reply: [
            'OW!! Hey, that little sneaker kick actually packed a punch!! 😂💥',
            'Never underestimate the pocket-sized boss of Rabbit Kingdom! 🌼',
          ],
        },
        {
          label: 'Crouch down for a selfie with me? 📸',
          reply: [
            'You got it! Let me crouch right down—big smiles! ✌️🌼',
            'Best co-founder and tiniest villager photo ever!',
          ],
        },
      ],
      farewellCloud: 'Hold on tight in the breeze, little Bean~ 👋🌼',
    },
    peachy: {
      opening: [
        'Big B #2! How many paparazzi shots did your retro camera grab today? 📸🌼',
        { speaker: 'player', text: 'Tons, Pak Yin! I even caught you getting circled and dizzy in the plaza~' },
        'Wait—please do not put my dizzy getting-kicked face on the front page of Bunny Vogue!! 😂💦',
      ],
      choices: [
        {
          label: 'Your flower shades look iconic—instant cover shot! 📷✨',
          reply: [
            'Alright, I can live with that—just pick my best angle! 😎🌼',
            'Snap a few shots of the whole village for me too!',
          ],
        },
        {
          label: 'Photo snapped—now here is my hi-kick! 🥾📸',
          triggersKick: true,
          reply: [
            'OW!! Snapping photos and kicking at the same time?! Pro multitasking!! 😵💥',
            'Click plus ouch—definitely a memorable hello! 😂',
          ],
        },
      ],
      farewellCloud: 'Show me the prints next time, Big B #2~ 📸👋',
    },
    chloe: {
      opening: [
        'Say my name! Looking runway-ready in that fluffy white collar and floral skirt! 😎🌼',
        { speaker: 'player', text: 'Ten out of ten for remembering my name, Pak Yin!' },
        'How could a co-founder ever forget the red-carpet queen, Say my name? ✨',
      ],
      choices: [
        {
          label: 'Rate my catwalk strut out of 100! 💅',
          reply: [
            '101 out of 100! Extra point for unstoppable superstar confidence! 🌟',
            'Just watch out for Bride B reclaiming her wedding carpet! 😂',
          ],
        },
        {
          label: 'Say my name one more time—and catch this hi-kick! 🥾',
          triggersKick: true,
          reply: [
            'Say my na—OW!! Bullseye from the runway star!! 😵💥',
            'Message received, icon! 🌼',
          ],
        },
      ],
      farewellCloud: 'Keep shining on the runway, Say my name~ ✨👋',
    },
    bride: {
      opening: [
        'Bride B!! Your wedding gown is practically glowing in the sun—how is married life? 👰✨',
        { speaker: 'player', text: 'Wonderful, Pak Yin! Though bunnies keep doing catwalks on my red carpet! 😤' },
        'Haha, that is only because your floral wedding arch is the prettiest spot in the whole kingdom! 💐🌼',
      ],
      choices: [
        {
          label: 'Do not forget a wedding red packet on patrol! 🧧',
          reply: [
            'Haha even the co-founder has to pay wedding tribute?! Deal—bringing a big one next time! 🧧😂',
            'Wishing you and Groom B endless happiness! 💍✨',
          ],
        },
        {
          label: 'Join us for a group photo at the chapel later? 📸',
          reply: [
            'I would love to! Flower shades ready to celebrate the happy couple~ 🌼👰🤵',
            'Just keep Groom B from wandering off to the boxing ring! 😂',
          ],
        },
      ],
      farewellCloud: 'Happy wedding days, Bride B~ 💍👋',
    },
    groom: {
      opening: [
        'Groom B! Looking sharp in that silver tuxedo—busy taking wedding portraits today? 🤵✨',
        { speaker: 'player', text: 'Super busy, Pak Yin! Collecting red packets from every corner of the village~ 🧧' },
        'Keep up the great work! One tip from the founding couple: spoil your bride and life stays golden! 💛🌼',
      ],
      choices: [
        {
          label: 'Any co-founder tips for keeping a happy marriage? 💡',
          reply: [
            'Easy: stand close for photos, always compliment her, and build a cozy Rabbit Kingdom together! 😎✨',
            'You two are already acing it! 🏡💕',
          ],
        },
        {
          label: 'A celebratory groom hi-kick for you! 🥾😄',
          triggersKick: true,
          reply: [
            'OW!! Hey, grooms are supposed to hand out candy, not shin kicks!! 😂💥',
            'Haha, hi right back, Groom B! 🌼',
          ],
        },
      ],
      farewellCloud: 'Take great care of Bride B, Groom B~ 🤵👋',
    },
    ribbonWhite: {
      opening: [
        'White Thick-Foot! Champion defender of the Rabbit Kingdom boxing ring! 🥋🌼',
        { speaker: 'player', text: 'Just doing my duty, Pak Yin! No Stinky-Foot Sect can touch our village!' },
        'Heroic stuff! Just... please dial down your martial arts power when you kick me to say hi! 😂💦',
      ],
      choices: [
        {
          label: 'Promise—a super gentle greeting kick for the founder! 🥾✨',
          triggersKick: true,
          reply: [
            'OW!! THAT was gentle?! Nearly launched me into orbit!! 😵💥',
            'No wonder the Stinky-Foot Sect fled—thanks for protecting the village, champ! 🥋🌼',
          ],
        },
        {
          label: 'Care to spar a round at the boxing gym? 🥊',
          reply: [
            'I will happily pass and save my legs for patrolling haha! 😂',
            'I make a much better ringside cheerleader in my flower shades! 🌼👏',
          ],
        },
      ],
      farewellCloud: 'Keep defending Rabbit Kingdom, hero! 🥋👋',
    },
    ribbonTan: {
      opening: [
        'Tan Thick-Foot! That mid-air fragrant flower toss during the dojo raid was legendary! 🌸🥋',
        { speaker: 'player', text: 'Best duo teamwork ever! How is the village looking on patrol, Pak Yin?' },
        'Safe, joyful, and lively—thanks to you two martial arts stars and the whole village! 🌼✨',
      ],
      choices: [
        {
          label: 'Want a lucky fragrant flower for your patrol? 🌸',
          reply: [
            'Yes please! Paired with my yellow flower shades, maximum floral power! 🌼🌸',
            'Thank you, Tan Thick-Foot~',
          ],
        },
        {
          label: 'Shadowless kick to say hi! 🥾😆',
          triggersKick: true,
          reply: [
            'OW!! The Thick-Foot kick power is no joke!! 😵💥',
            'Ouch—and hello right back! 😂🌼',
          ],
        },
      ],
      farewellCloud: 'Keep training hard, Tan Thick-Foot~ 🌸👋',
    },
    shaggy: {
      opening: [
        'ROSE! Your floppy right ear looks extra cozy and adorable in the sunshine today~ 💛🌼',
        { speaker: 'player', text: 'So happy to see you out on patrol again, Pak Yin!' },
        'Always makes me smile seeing you—the whole plaza feels warmer whenever you stroll by! ☀️',
      ],
      choices: [
        {
          label: 'Your black winter jacket looks super cozy and stylish 🧥',
          reply: [
            'Right? Perfect for breezy meadow patrols and outdoor walks~ 😎',
            'Your navy gingham bow looks super sharp too! 🎀',
          ],
        },
        {
          label: 'A gentle floppy-ear hi-kick for you! 🥾💕',
          triggersKick: true,
          reply: [
            'Ouch—haha ROSE, even your kicks are super sweet and gentle! 😂🌼',
            'Warmest greeting received!',
          ],
        },
      ],
      farewellCloud: 'Enjoy the sunshine, ROSE~ ☀️👋',
    },
    heartie: {
      opening: [
        'Big B! The busiest all-star in Rabbit Kingdom—fixing lamps AND valet parking! 🔧🌼',
        { speaker: 'player', text: 'Happy to help, Pak Yin! Keeping our village shining is my favorite job~' },
        'Honestly, we owe you a "Villager of the Year" trophy! 🏆✨',
      ],
      choices: [
        {
          label: 'Actually... I am planning a big Ferris wheel surprise... 💍',
          reply: [
            'WHOA!! Proposing to Willow?! Co-founder gives you 1000% blessing!! 🎉💍',
            'Go for it—every bunny in the village will be cheering for you two! 🎡✨',
          ],
        },
        {
          label: 'All lamps fixed! Here is a wrench-strong hi-kick! 🥾🔧',
          triggersKick: true,
          reply: [
            'OW!! Save that wrench strength for the lampposts, Big B!! 😂💥',
            'Haha, thank you for taking such great care of the village! 🌼',
          ],
        },
      ],
      farewellCloud: 'Good luck with Willow, Big B~ 💍👋',
    },
    velvet: {
      opening: [
        'Velvet! Effortless black-dress icon—just standing in the plaza looks like a fashion shoot~ 🖤🌼',
        { speaker: 'player', text: 'Not bad yourself, Pak Yin. Those yellow flower shades have real character.' },
        'High praise from Velvet! Watching you chill calmly on the sidelines during village chaos always cracks me up! 😂✨',
      ],
      choices: [
        {
          label: 'I will watch from the sidelines when they kick you 🖤',
          reply: [
            'Wait—shouldn\'t you rescue me instead of grabbing popcorn?! 😂💦',
            'Classic Velvet. Respect! 🌼',
          ],
        },
        {
          label: 'One cool, composed kick to say hi. 🥾🖤',
          triggersKick: true,
          reply: [
            'OW!! Calm face, surprisingly fierce kick!! 😵💥',
            'Coolest hello of the day—thanks, Velvet! 😂',
          ],
        },
      ],
      farewellCloud: 'Stay effortlessly chic, Velvet~ 🖤👋',
    },
    poppy: {
      opening: [
        'Poppy! What cute treasures are packed inside your bunny handbag today? 👜🌼',
        { speaker: 'player', text: 'Snacks and fashion accessories, Pak Yin! Glad to catch you on patrol~' },
        'Your crimson dress and bunny-ear bag are always a 10/10 combo! ✨',
      ],
      choices: [
        {
          label: 'Help me pick a new bag outfit next patrol? 👜✨',
          reply: [
            'Deal! Though your signature bunny handbag is already unbeatable! 🌟',
            'Total red-carpet showstopper! 📸',
          ],
        },
        {
          label: 'An elegant handbag-balanced hi-kick! 🥾💅',
          triggersKick: true,
          reply: [
            'OW!! Your handbag did not even wobble during that kick—pure skill!! 😂💥',
            'Hi right back, Poppy! 🌼',
          ],
        },
      ],
      farewellCloud: 'Have fun shopping and strolling, Poppy~ 👜👋',
    },
    noel: {
      opening: [
        'Noel! I could smell your warm mulled wine from all the way down the lane—so cozy~ 🍷🎄',
        { speaker: 'player', text: 'Stop by my Christmas stall anytime during patrol for a warm mug, Pak Yin!' },
        'Thank you, Noel! And fingers crossed no cars or buses bump into your stall today! 🚌💦',
      ],
      choices: [
        {
          label: 'One complimentary mug of festive mulled wine! 🍷✨',
          reply: [
            'Mmm, heavenly! Warm mulled wine plus meadow sunshine is pure bliss~ 😋🍷',
            'Your stall is the coziest corner in all of Rabbit Kingdom! 🎄💛',
          ],
        },
        {
          label: 'Quick festive kick to say hi! 🥾🎄',
          triggersKick: true,
          reply: [
            'OW!! Holiday cheer delivered straight to my shin!! 😂💥',
            'Warmest (and sharpest) hello ever—thanks, Noel! 🌼',
          ],
        },
      ],
      farewellCloud: 'Wishing your stall cozy crowds, Noel~ 🎄👋',
    },
    aiba: {
      opening: [
        '…Oh, it’s Aiba-tu. You’re SO sunny and approachable that every bunny adores you—and worst of all, Man Sim bought a green glowstick and gets heart-eyes whenever you walk by!! 😤💚',
        { speaker: 'player', text: 'Aww don’t be jealous, Pak Yin! Man Sim just likes my shows—let me treat you both to fried rice at Keikarou~ 😅🍜' },
        'Ugh… you can’t even wink without shutting both eyes, yet you’re so genuinely nice that I can’t even stay mad while being jealous!! 😣💦',
      ],
      choices: [
        {
          label: 'Let’s play baseball together and be buddies, Pak Yin! ⚾😊',
          reply: [
            'Hmph… well, I’m definitely not losing to you at baseball! ⚾😤',
            '…Just please don’t smile so brightly right next to Man Sim, okay? I get seriously jealous! 😂💦',
          ],
        },
        {
          label: 'Following Rabbit Kingdom tradition—gentle hi-kick! 🥾😄',
          triggersKick: true,
          reply: [
            'OW!! How is even your hi-kick so wholesome and sunny?! That’s totally unfair!! 😵💥',
            'Fine, fine… we’re cool—but I’m still confiscating Man Sim’s green glowstick!! 😤💚',
          ],
        },
      ],
      farewellCloud: 'Hey! Stop being so charming around Man Sim! 😤👋',
    },
  },
  shared: [
    {
      opening: [
        'Hey there! Nice running into you on patrol—got a minute to chat? 🌼😎',
        { speaker: 'player', text: 'Sure, Pak Yin! You only drop by now and then, so everyone misses you!' },
        'Aww, I miss Rabbit Kingdom all the time! Anything fun happening around the village today? 🏡',
      ],
      openingVariants: [
        [
          'Taking a quick breather on patrol~ How is your day in the village going? 🌼✨',
          { speaker: 'player', text: 'Super fun, Pak Yin! Something hilarious happens here every day~' },
        ],
      ],
      choices: [
        {
          label: 'Why does everyone always kick you to say hi? 😂',
          reply: [
            'I still wonder that myself!! First time I came to wave hello, everybunny circled me and kicked my shins! 😵🦵',
            'Now I just call it Rabbit Kingdom\'s signature enthusiastic hug haha! 🌼💛',
          ],
        },
        {
          label: 'What inspired you two to found Rabbit Kingdom? 🏡💕',
          reply: [
            'My wife and I adore every single plush bunny—we wanted a sunny meadow full of cottages, BBQ, and a Ferris wheel just for you! ☀️🎡',
            'Seeing everyone living happily here makes it all worth it! 💛✨',
          ],
        },
        {
          label: 'Sneak in one more friendly hi-kick! 🥾😆',
          triggersKick: true,
          reply: [
            'OW!! Mid-conversation ambush kick?! 😂💥',
            'Alright, alright—your enthusiastic hello is officially logged! 🌼',
          ],
        },
      ],
      farewellCloud: 'Let us chat more next patrol! 👋🌼',
    },
    {
      opening: [
        'So, how is my patrol outfit—black winter jacket plus yellow flower sunglasses? 🌼🧥',
        { speaker: 'player', text: 'We can spot you from across the whole meadow in those flower shades!' },
      ],
      choices: [
        {
          label: 'Those flower shades are cute—can I borrow them? 🌼',
          reply: [
            'Haha, you would look adorable in them! Instant bunny superstar vibes! 🐰✨',
            'Maybe I should bring mini pairs for everybunny next patrol! 😎',
          ],
        },
        {
          label: 'Super cool! Everyone at the chapel will notice 📸',
          reply: [
            'Haha let us not steal Bride B and Groom B\'s spotlight or we will get scolded! 👰😂',
            'I will stick to a chill stroll past the duck pond~ 🦆',
          ],
        },
      ],
      farewellCloud: 'Flower-shades patrol mode continues! 😎🌼',
    },
    {
      opening: [
        'I saw the pond birds swooping around earlier—still snatching bread right out of paws? 🦆🍞',
        { speaker: 'player', text: 'Yes!! They even peck our heads sometimes—so cheeky!' },
        'Haha even the birds in Rabbit Kingdom have main-character energy! 😂🌿',
      ],
      choices: [
        {
          label: 'Fresh pond fish on the BBQ grill is delicious though! 🐟🔥',
          reply: [
            'Ooh really?! Save me a plate on my next village patrol! 🍚🐟',
            'Just watch out for campfire flare-ups~',
          ],
        },
        {
          label: 'The swings and spinner in the north park are a blast! 🎡',
          reply: [
            'I saw bunnies doing full 360-degree swing loops—wild!! 😂✨',
            'Take a breather if the spinner makes you dizzy!',
          ],
        },
      ],
      farewellCloud: 'Have tons of fun in the village~ 🏡👋',
    },
  ],
  nightSpecial: {
    opening: [
      'Good evening! Rabbit Kingdom looks so magical at night with all the street lamps glowing~ 🌙✨',
      { speaker: 'player', text: 'Pak Yin, can you even see in the dark wearing sunglasses at night? 😂' },
      'Ahem... style never sleeps! Flower sunglasses after sunset is peak cool! 🌼😎',
    ],
    choices: [
      {
        label: 'Watch your step on the stepping stones, founder! 🏮',
        reply: [
          'No worries—Big B keeps every lamppost shining bright! 💡',
          'I am only watching out for bandit Bluebell sneaking around in the dark haha~ 🥷',
        ],
      },
      {
        label: 'Even at night—one kick to say good evening! 🥾🌙',
        triggersKick: true,
        reply: [
          'OW!! Sneak attack in the moonlight!! 😵💥',
          'Good evening to you too—get some cozy rest later~ 🌙🌼',
        ],
      },
    ],
    farewellCloud: 'Goodnight! Wrapping up my night patrol soon~ 🌙👋',
  },
  npcPassingChats: [
    {
      rabbitLine: 'Looking sharp on patrol today, Pak Yin! 🌼✨',
      founderLine: 'Haha thanks! Great seeing everybunny so lively~ 😎',
    },
    {
      rabbitLine: 'Co-founder! Joining us for BBQ later? 🍢',
      founderLine: 'Save me a skewer once patrol wraps up! 🔥',
    },
    {
      rabbitLine: 'Those yellow flower shades never miss! 🌼',
      founderLine: 'Official village patrol uniform right here~ 😎✨',
    },
    {
      rabbitLine: 'Watch out—everybunny is about to circle you again! 🌀',
      founderLine: 'Don\'t remind me, I am bracing for dizziness already! 😂',
    },
  ],
};

export const FOUNDER_WANG_DIALOGUES: Record<Locale, FounderDialoguePack> = {
  'zh-TW': ZH_PACK,
  en: EN_PACK,
};

export function getFounderDialoguePoolInfo(
  locale: Locale,
  playerId: string,
  isNight: boolean
): { total: number; hasPersonalSpecial: boolean } {
  const pack = FOUNDER_WANG_DIALOGUES[locale];
  const hasPersonalSpecial = Boolean(pack.perRabbit[playerId]);
  const total = (hasPersonalSpecial ? 1 : 0) + (isNight ? 1 : 0) + pack.shared.length;
  return { total, hasPersonalSpecial };
}

export function getFounderDialogueScript(
  locale: Locale,
  playerId: string,
  chatIndex: number,
  isNight: boolean
): { script: FounderDialogueScript; isPersonalSpecial: boolean } {
  const pack = FOUNDER_WANG_DIALOGUES[locale];
  const pool: Array<{ script: FounderDialogueScript; isPersonalSpecial: boolean }> = [];
  const personal = pack.perRabbit[playerId];
  if (personal) {
    pool.push({ script: personal, isPersonalSpecial: true });
  }
  if (isNight) {
    pool.push({ script: pack.nightSpecial, isPersonalSpecial: false });
  }
  for (const s of pack.shared) {
    pool.push({ script: s, isPersonalSpecial: false });
  }
  const idx = ((chatIndex % pool.length) + pool.length) % pool.length;
  return pool[idx];
}

export function normalizeFounderLine(line: string | DialogueLine): DialogueLine {
  if (typeof line === 'string') {
    return { speaker: 'npc', text: line };
  }
  return line;
}
