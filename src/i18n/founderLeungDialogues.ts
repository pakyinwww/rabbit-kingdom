import type { Locale } from './translations';
import type { DialogueChoice, DialogueLine, DialogueScript } from './dialogues';

export type FounderLeungReaction = 'happy' | 'blush' | 'scold';

export interface FounderLeungDialogueChoice extends DialogueChoice {
  /** Optional 3D reaction triggered on 梁敏嬋 right when chosen. */
  reaction?: FounderLeungReaction;
}

export interface FounderLeungDialogueScript extends Omit<DialogueScript, 'choices'> {
  choices: FounderLeungDialogueChoice[];
}

export interface FounderLeungDialoguePack {
  badge: string;
  pairBadge: string;
  /** Personalized 1-on-1 conversations tailored to each individual rabbit. */
  perRabbit: Record<string, FounderLeungDialogueScript>;
  /** Shared balloon-field topics any rabbit can cycle through when pressing "傾多啲 / Chat more". */
  shared: FounderLeungDialogueScript[];
  /** Bonus night-time script when chatting with 梁敏嬋 at the balloon field after dark. */
  nightSpecial: FounderLeungDialogueScript;
}

const ZH_PACK: FounderLeungDialoguePack = {
  badge: '🎈 創村夫婦 · 汽球場閒聊',
  pairBadge: '🎈 梁敏嬋專屬對話',
  perRabbit: {
    barnaby: {
      opening: [
        '巨B！你都行過嚟汽球場睇熱氣球呀？今日個天咁藍好啱升空喎～🎈☀️',
        { speaker: 'player', text: '係呀梁敏嬋！你一個人喺度等緊邊個呀？' },
        '仲有邊個呀，咪等緊王柏然囉！話一齊坐熱氣球結果又唔知行咗去邊～😤🎈',
      ],
      choices: [
        {
          label: '你今日喺汽球場影相一定超靚！✨💖',
          reaction: 'blush',
          reply: [
            '哎呀～巨B你把口仲甜過王柏然呀！多謝你讚我～🥰💖',
            '一陣如果上到熱氣球，我喺高空同你揮手呀！👋🎈',
          ],
        },
        {
          label: '洗唔洗我幫你去廣場捉王柏然返嚟？😤',
          reaction: 'scold',
          reply: [
            '好呀巨B！你咁大隻，實一嘢就捉到佢返嚟！😂💢',
            '唔過算啦，等陣佢自己過嚟再俾我慢慢教訓佢哈哈～🎈',
          ],
        },
      ],
      farewellCloud: '巨B有空一齊坐熱氣球睇風景呀～🎈👋',
    },
    clover: {
      opening: [
        '木咀兔～你行到汽球場嚟散步呀？頭先喺度都聞到你 BBQ 爐啲香味喎！🍢🎈',
        { speaker: 'player', text: '嘿嘿梁敏嬋！我嚟望下熱氣球幾時降落，順便陪你等呀～' },
        '你真係好乖好細心呀～唔似某個人成日遲到要我企喺度呆等！☺️✨',
      ],
      choices: [
        {
          label: '等陣請你食我最新燒好嘅棉花糖！🍡',
          reaction: 'happy',
          reply: [
            '嘩真係㗎？！坐完熱氣球落嚟食棉花糖一定好幸福！🥰🍡',
            '木咀兔你簡直係兔兔王國最貼心嘅小廚神～💖',
          ],
        },
        {
          label: '王柏然成日遲到，要罰佢請飲茶！😤',
          reaction: 'scold',
          reply: [
            '講得好！！罰佢請食甜品加陪我行多三個鐘服裝檔！💢🛍️',
            '木咀兔你真係深得我心呀哈哈～😆🎈',
          ],
        },
      ],
      farewellCloud: '木咀兔記得留支棉花糖俾我呀～🍡👋',
    },
    bluebell: {
      opening: [
        '咦，訓覺兔你今日行到咁遠嚟汽球場，唔怕行到一半瞓著咩？😂🎈',
        { speaker: 'player', text: '呼哈～我聽講熱氣球上面啲風吹埋嚟好舒服，想上嚟睇下⋯⋯😪' },
        '哈哈喺熱氣球上面吹住微風的確好寫意！不過千祈唔好喺個籃入面瞓著呀！☁️✨',
      ],
      choices: [
        {
          label: '你企喺藍天下面好似仙女咁靚呀～🌸',
          reaction: 'blush',
          reply: [
            '嘩～訓覺兔連半夢半醒都咁識講嘢嘅！多謝你呀～🥰💖',
            '你行攰咗記得搵張長凳抖下，唔好仆親呀！',
          ],
        },
        {
          label: '王柏然再唔嚟我幫你用雷神披風叫佢！⚡',
          reaction: 'scold',
          reply: [
            '哈哈雷神訓覺兔出馬，王柏然實即刻飛奔過嚟！⚡😂',
            '不過唔好真係劈佢呀，我仲要佢陪我坐熱氣球影相㗎～📸',
          ],
        },
      ],
      farewellCloud: '訓覺兔行路小心唔好瞓著呀～💤👋',
    },
    maple: {
      opening: [
        '花裙兔！你今日條復古花裙配汽球場啲彩色熱氣球，襯到絕呀～🌺🎈',
        { speaker: 'player', text: '多謝梁敏嬋！你件白色通花衫都超有氣質呀～' },
        '嘻嘻被時尚達人讚真係特別開心！我哋一陣可以喺熱氣球前面影返張時尚大片！📸✨',
      ],
      choices: [
        {
          label: '一齊去服裝檔再睇下有冇靚裙？👗',
          reaction: 'happy',
          reply: [
            '梗係好啦！我朝早最鍾意去服裝檔試衫，有你一齊俾意見就仲好！🛍️💖',
            '等我坐完呢轉熱氣球再同你約實去行街～✨',
          ],
        },
        {
          label: '梁敏嬋你今日成個造型滿分呀！💖',
          reaction: 'blush',
          reply: [
            '哎呀～你咁講我會怕醜㗎！多謝花裙兔～🥰🌸',
            '你都要繼續著咁靚，令成條兔兔王國都閃閃發光！',
          ],
        },
      ],
      farewellCloud: '花裙兔下次一齊去服裝檔行街呀～👗👋',
    },
    plum: {
      opening: [
        '白雪雪兔～你今日行過嚟汽球場，遠睇好似一舊軟綿綿嘅白雲飄緊過嚟咁！☁️🤍',
        { speaker: 'player', text: '哈哈梁敏嬋你笑我呀！你喺度等熱氣球等咗好耐未呀？' },
        '等咗一陣啦～望住啲熱氣球慢慢升上天，心情其實都幾治癒嘅！🎈✨',
      ],
      choices: [
        {
          label: '多謝你同王柏然起咗咁靚嘅汽球場 💕',
          reaction: 'blush',
          reply: [
            '見到你哋每隻兔仔都玩得咁開心，我同王柏然就最滿足啦～🥰💛',
            '兔兔王國有你哋住喺度先會咁溫暖！🏡✨',
          ],
        },
        {
          label: '一陣我喺下面幫你睇實有冇靚氣球降落！👀',
          reaction: 'happy',
          reply: [
            '好呀好呀～士多啤梨日落嗰隻最靚，一見到降落即刻叫我呀！🍓🎈',
            '白雪雪兔你真係好幫得手！',
          ],
        },
      ],
      farewellCloud: '白雪雪兔要玩得開心啲呀～🤍👋',
    },
    willow: {
      opening: [
        '蠢蠢呀！你行嚟汽球場睇熱氣球，有冇叫埋大B一齊嚟呀？🎈💕',
        { speaker: 'player', text: '嘿嘿梁敏嬋！我行過嚟望下先，大B成日話要帶我去坐摩天輪～' },
        '嘩～大B對你真係超好喎！熱氣球同摩天輪一樣，喺高空望成條村都勁浪漫㗎！🎡✨',
      ],
      choices: [
        {
          label: '你同王柏然喺熱氣球上面先係最甜！💖',
          reaction: 'blush',
          reply: [
            '哎呀～講到我塊面都紅晒啦！佢唔遲到嘅時候的確幾甜嘅～🥰🎈',
            '你同大B都要繼續咁幸福呀蠢蠢！💛',
          ],
        },
        {
          label: '王柏然又遲到咩？唔好嬲啦我陪你傾偈～',
          reaction: 'happy',
          reply: [
            '有蠢蠢你陪我傾偈，我即刻冇咁嬲啦～☺️✨',
            '不過等陣佢過嚟我都係要照例念佢兩句先得哈哈！😆',
          ],
        },
      ],
      farewellCloud: '蠢蠢行路小心呀，祝你同大B甜甜蜜蜜～💕👋',
    },
    bean: {
      opening: [
        '呀！吊頸兔原來你企喺我隔離～你咁細粒真係得意到我想抱起你呀！🥰🎈',
        { speaker: 'player', text: '梁敏嬋你好呀！我跳高啲揮手你睇唔睇到我？' },
        '睇到呀睇到呀！你坐熱氣球嘅話要企近啲籃邊先望到下面啲靚景喎哈哈～👀✨',
      ],
      choices: [
        {
          label: '梁敏嬋你今日超靚，成個女神咁！✨',
          reaction: 'blush',
          reply: [
            '嘩～細粒兔仔把口都咁甜！多謝吊頸兔～🥰💖',
            '一陣坐熱氣球我可以抱住你睇高空風景添呀！🎈',
          ],
        },
        {
          label: '汽球場風大唔大？會唔會吹走我㗎？💨',
          reaction: 'happy',
          reply: [
            '哈哈唔會唔會！汽球場啲微風好溫柔嘅，好啱升空！☁️',
            '如果真係大風，你就捉實我條裙邊啦～✨',
          ],
        },
      ],
      farewellCloud: '吊頸兔好得意呀，下次再一齊玩～🎈👋',
    },
    peachy: {
      opening: [
        '大B 2 號！你拎住部復古相機過嚟汽球場，係咪想影熱氣球升空呀？📸🎈',
        { speaker: 'player', text: '係呀梁敏嬋！呢度啲光線超靚，影人影氣球都一流！' },
        '咁啱啦！等陣王柏然過嚟，你記得幫我哋影多幾張喺熱氣球前面嘅靚相呀～✨',
      ],
      choices: [
        {
          label: '梗係無問題！我而家先幫你影張單人女神相！📷',
          reaction: 'blush',
          reply: [
            '哇好呀好呀！等我擺好甫士先～記得影得我顯高啲呀哈哈！💃📸',
            '大B 2 號你影相技術全村第一，我最放心交俾你！💖',
          ],
        },
        {
          label: '王柏然遲到嘅樣我都要影低做證據！😂',
          reaction: 'scold',
          reply: [
            '哈哈呢個主意一流！！影低佢跑住過嚟求饒個樣！📸💢',
            '到時晒出嚟擺喺客廳提醒佢下次唔准遲到！😆',
          ],
        },
      ],
      farewellCloud: '大B 2 號影完靚相記得俾我睇呀～📸👋',
    },
    chloe: {
      opening: [
        'Say my name! 你行嚟汽球場都好似行緊紅地毯咁有台型喎～💃🎈',
        { speaker: 'player', text: '哈哈多謝梁敏嬋！你今日企喺汽球場中間都係全場焦點呀！' },
        '互相欣賞最開心啦！汽球場啲彩色熱氣球做背景，簡直係天然打卡位！✨📸',
      ],
      choices: [
        {
          label: '遲啲一齊喺汽球場行返場天橋騷？💅',
          reaction: 'happy',
          reply: [
            '哇呢個提議好正呀！熱氣球升空做背景一定好夢幻！🎈✨',
            '到時叫晒全村兔仔過嚟睇我哋行騷！💃💖',
          ],
        },
        {
          label: '梁敏嬋你件通花上衣配長裙超有仙氣！🌸',
          reaction: 'blush',
          reply: [
            '被紅地毯天后讚穿搭，今日真係開心到飛起呀～🥰✨',
            '多謝你呀 Say my name！💖',
          ],
        },
      ],
      farewellCloud: 'Say my name 繼續閃耀全場呀～✨👋',
    },
    bride: {
      opening: [
        '婚B！著住靚靚婚紗行過嚟汽球場，好夢幻呀～👰🎈',
        { speaker: 'player', text: '梁敏嬋！我想睇下同結B一齊坐熱氣球影婚紗相靚唔靚呀～' },
        '一定靚到爆燈啦！！喺高空望住成個兔兔王國同教堂，超級浪漫㗎！💍✨',
      ],
      choices: [
        {
          label: '創村夫婦先係我哋嘅恩愛榜樣呀！💕',
          reaction: 'blush',
          reply: [
            '哎呀～婚B你講到我好怕醜呀！多謝你～🥰💖',
            '你同結B都要日日咁甜甜蜜蜜，白頭到老呀！💍✨',
          ],
        },
        {
          label: '結B有時都會走咗去，王柏然都係咁咩？😂',
          reaction: 'scold',
          reply: [
            '係呀！！男人真係一樣，王柏然成日巡村巡到唔記得時間！😤🎈',
            '我哋兩位靚太一定要聯手管實佢哋先得哈哈！😆',
          ],
        },
      ],
      farewellCloud: '婚B記得帶結B一齊坐熱氣球影靚相呀～💍👋',
    },
    groom: {
      opening: [
        '結B新郎哥！你都行過嚟汽球場呀？今日套禮服依然咁精神喎～🤵🎈',
        { speaker: 'player', text: '多謝梁敏嬋！我嚟探下路，想安排同婚B坐熱氣球拍拖呀～' },
        '嘩你好有心思呀結B！王柏然如果學到你一半咁準時就好囉！👏✨',
      ],
      choices: [
        {
          label: '請問邊隻熱氣球睇風景最浪漫？🎈',
          reaction: 'happy',
          reply: [
            '揀士多啤梨日落或者粉藍嗰隻，配夕陽同星空最浪漫！🌅✨',
            '記得喺高空企埋啲影張合照，婚B一定超開心！📸',
          ],
        },
        {
          label: '梁敏嬋今日氣色超好，王柏然真有福氣！💖',
          reaction: 'blush',
          reply: [
            '哈哈結B你真係識講說話！難怪婚B咁錫你～🥰💕',
            '祝你哋一對新人永遠幸福快樂！',
          ],
        },
      ],
      farewellCloud: '結B加油準備浪漫熱氣球約會呀～🤵👋',
    },
    ribbonWhite: {
      opening: [
        '白色粗腳兔！你今日條蝴蝶結好靚呀，過嚟汽球場玩咩？🎀🎈',
        { speaker: 'player', text: '係呀梁敏嬋！見到你喺度等緊熱氣球，特登過嚟打招呼～' },
        '多謝你特登行過嚟呀！有你陪我傾陣偈，等熱氣球都無咁悶啦～☺️✨',
      ],
      choices: [
        {
          label: '梁敏嬋今日著得好靚好溫柔呀！🌸',
          reaction: 'blush',
          reply: [
            '多謝你呀白色粗腳兔～你講嘢好甜呀！🥰💖',
            '等陣一齊望下邊隻熱氣球最先降落好唔好？🎈',
          ],
        },
        {
          label: '上面望落兔兔王國係點樣㗎？☁️',
          reaction: 'happy',
          reply: [
            '從高空望落去，成個大湖、小屋同摩天輪好似童話模型咁靚！🏡✨',
            '你一定要試下坐一次呀！',
          ],
        },
      ],
      farewellCloud: '白色粗腳兔玩得開心啲呀～🎀👋',
    },
    ribbonTan: {
      opening: [
        '啡色粗腳兔～你都嚟汽球場睇熱氣球升空呀？🎈☀️',
        { speaker: 'player', text: '係呀梁敏嬋！我見你望住個天好似等咗好耐咁～' },
        '係囉～一面等熱氣球降落，一面等某個成日遲到嘅王柏然呀！😤🎈',
      ],
      choices: [
        {
          label: '唔好嬲啦，我陪你一齊睇住個天等！☁️',
          reaction: 'happy',
          reply: [
            '你真係好暖心呀啡色粗腳兔～☺️💛',
            '今日啲雲一舊舊咁好似棉花糖，望住都好治癒！',
          ],
        },
        {
          label: '王柏然嚟到記得要佢雙倍陪罪！😆',
          reaction: 'scold',
          reply: [
            '梗係啦！最少要講十句好聽說話先肯原諒佢！💢😂',
            '哈哈你真係幫得我手！',
          ],
        },
      ],
      farewellCloud: '啡色粗腳兔得閒一齊坐熱氣球呀～🎈👋',
    },
    shaggy: {
      opening: [
        'ROSE！你今日都係咁醒神有型，行過嚟汽球場吹下風呀？🌹🎈',
        { speaker: 'player', text: '係呀梁敏嬋！汽球場呢邊視野好開揚，好舒服呀～' },
        '係呀，每次嚟到呢度望住彩色熱氣球升起，成個人都開心晒！✨',
      ],
      choices: [
        {
          label: '梁敏嬋今日好有氣質，影相一定勁靚！📸',
          reaction: 'blush',
          reply: [
            '哎呀多謝 ROSE！聽到你讚我即刻想影多幾張相啦～🥰💖',
            '一陣有機會一齊合照呀！',
          ],
        },
        {
          label: '熱氣球會飛得好高㗎？驚唔驚呀？🎈',
          reaction: 'happy',
          reply: [
            '升得好穩好舒服㗎，唔會搖到驚，反而可以望晒成個兔兔王國！🌄✨',
            'ROSE 你咁大膽一定會愛上！',
          ],
        },
      ],
      farewellCloud: 'ROSE 繼續享受靚風景呀～🌹👋',
    },
    heartie: {
      opening: [
        '大B！你行過嚟汽球場，係咪又幫蠢蠢搵緊新嘅拍拖好去處呀？💖🎈',
        { speaker: 'player', text: '哈哈俾梁敏嬋你睇穿咗！熱氣球睇日落同夜景係咪好浪漫㗎？' },
        '超級浪漫㗎！！坐上熱氣球望住成條村同湖面閃閃發光，蠢蠢一定會鍾意到暈！✨💕',
      ],
      choices: [
        {
          label: '多謝梁敏嬋教路！我都想學你哋咁甜～',
          reaction: 'blush',
          reply: [
            '嘻嘻～最緊要準時出現唔好要女朋友呆等就滿分啦！🥰🎈',
            '大B你咁錫蠢蠢，實無問題嘅！💛',
          ],
        },
        {
          label: '不如陣間我幫你叫王柏然快啲過嚟？🏃',
          reaction: 'scold',
          reply: [
            '好呀大B！同佢講再唔嚟我一個人上熱氣球走人啦！😤🎈',
            '哈哈講笑啫，多謝你呀～',
          ],
        },
      ],
      farewellCloud: '大B同蠢蠢約會順利呀～💖👋',
    },
    velvet: {
      opening: [
        '黑裙兔！你今日條優雅黑裙依然咁高貴，過嚟汽球場欣賞風景呀？🖤🎈',
        { speaker: 'player', text: '係呀梁敏嬋，呢邊比廣場靜啲，望住熱氣球好舒服～' },
        '我都最鍾意汽球場呢種悠閒氣氛～如果某人準時少少就完美啦哈哈！☺️✨',
      ],
      choices: [
        {
          label: '你今日嘅穿搭同汽球場好夾呀～✨',
          reaction: 'blush',
          reply: [
            '多謝黑裙兔～你咁有品味都讚我，我超開心！🥰💖',
            '下次一齊去服裝檔交流下穿搭心得呀！👗',
          ],
        },
        {
          label: '高空睇落嚟邊個景點最靚？👀',
          reaction: 'happy',
          reply: [
            '大湖同玻璃屋嗰邊超靚，夜晚仲可以望到極光同煙花添！🌌🎆',
            '真係點睇都唔會厭！',
          ],
        },
      ],
      farewellCloud: '黑裙兔慢慢欣賞風景呀～🖤👋',
    },
    poppy: {
      opening: [
        '手袋兔！你今日又揹住個靚靚手袋嚟汽球場呀？👜🎈',
        { speaker: 'player', text: '係呀梁敏嬋！出街梗要配返個靚手袋先有儀式感～' },
        '講得太啱啦！！我都特登配好晒成套衫嚟坐熱氣球打卡㗎！✨📸',
      ],
      choices: [
        {
          label: '遲啲一齊去服裝檔掃貨買新衫！🛍️',
          reaction: 'happy',
          reply: [
            '好呀好呀！！一聽到減價或者買一送一我就最興奮㗎啦！🤩🛍️',
            '手袋兔你真係我嘅最佳行街拍檔！💖',
          ],
        },
        {
          label: '梁敏嬋你今日成身打扮滿分靚爆鏡！💖',
          reaction: 'blush',
          reply: [
            '嘻嘻～多謝手袋兔！你個手袋配你今日造型都係一百分呀！🥰👜',
          ],
        },
      ],
      farewellCloud: '手袋兔記得約我一齊行街呀～👜👋',
    },
    noel: {
      opening: [
        '聖誕兔！你過嚟汽球場，係咪想借熱氣球代替鹿車派禮物呀？🎄🎈',
        { speaker: 'player', text: '哈哈梁敏嬋呢個主意幾正喎！坐熱氣球從天而降派禮物！' },
        '嘩想像到全村兔仔望住個天等收禮物個樣，一定超開心超有節日氣氛！🎁✨',
      ],
      choices: [
        {
          label: '梁敏嬋你咁靚，送多份頭獎禮物俾你！🎁',
          reaction: 'blush',
          reply: [
            '嘩真係㗎？！多謝聖誕兔！我今日未到聖誕就收到咁甜嘅祝福啦～🥰💖',
            '你真係成條村最慷慨嘅兔仔！🎄',
          ],
        },
        {
          label: '睇實訓覺兔唔好偷走啲熱氣球呀哈哈！😂',
          reaction: 'happy',
          reply: [
            '哈哈係喎，佢夜晚最鍾意蒙面去聖誕檔！🥷✨',
            '放心啦，我喺汽球場幫你睇實晒！🎈',
          ],
        },
      ],
      farewellCloud: '聖誕兔辛苦晒呀，日日都咁有節日氣氛～🎄👋',
    },
    aiba: {
      opening: [
        '啊啊啊！！係相葉ちゃん！！兔兔國最陽光最親民嘅綠擔大明星！！😍💚✨',
        { speaker: 'player', text: '哈囉梁敏嬋！每次見到你揮綠色應援燈都好感動，多謝你咁支持我呀～ 😊💚' },
        '你又溫柔又有禮貌，件暗紋西裝配翡翠綠襟章超帥呀！！連你唔識單眼 Wink 兩隻眼一齊眨我都覺得超可愛！！💖📸',
      ],
      choices: [
        {
          label: '多謝你咁支持我！簽名同千葉桂花樓炒飯隨時請你同王柏然食～ ✍️🍜',
          reaction: 'blush',
          reply: [
            '哇啊啊去千葉桂花樓食炒飯同春卷？！多謝相葉ちゃん！！我要裱起你張簽名掛喺屋企最當眼嘅位！！🤩💚',
            '唔好理王柏然喺隔離呷醋黑晒面，佢只係見我對你心心眼酸溜溜啫哈哈！✨',
          ],
        },
        {
          label: '大家喺兔兔國相處得好開心，最怕令王柏然唔開心咋～ 😅',
          reaction: 'blush',
          reply: [
            '哈哈全村兔仔都咁鍾意你，得王柏然一個喺度偷偷呷醋啫！😂💚',
            '相葉ちゃん！趁王柏然未行過嚟，快啲同我影張自拍打卡呀？！📸😍',
          ],
        },
      ],
      farewellCloud: '相葉ちゃん！！永遠嘅頭號綠擔鐵粉支持你呀！！😍💚🌟',
    },
  },
  shared: [
    {
      opening: [
        '哈囉小兔仔～你都過嚟汽球場睇熱氣球呀？🎈✨',
        { speaker: 'player', text: '係呀梁敏嬋！你企喺度等緊邊隻熱氣球呀？' },
        '我等緊隻靚氣球降落，順便等埋王柏然個大頭蝦過嚟會合我囉～😤🎈',
      ],
      choices: [
        {
          label: '梁敏嬋你今日真係超靚呀！💖✨',
          reaction: 'blush',
          reply: [
            '哎呀～聽到你咁讚我，等車等氣球啲悶氣即刻無晒啦！🥰💖',
            '你把口咁甜，比王柏然識氹人一百倍呀～😆',
          ],
        },
        {
          label: '王柏然成日遲到，一陣要好好教訓佢！💢',
          reaction: 'scold',
          reply: [
            '係囉！！次次約好坐熱氣球都係我先到，等陣佢嚟到我一定念到佢投降！😤🎈',
            '唔過⋯⋯佢肯陪我睇風景我其實都係好開心嘅啦～☺️',
          ],
        },
      ],
      farewellCloud: '得閒一齊坐熱氣球睇風景呀～🎈👋',
    },
    {
      opening: [
        '呢度望住啲彩色熱氣球升上天，心情係咪即刻變好呢？☁️🎈',
        { speaker: 'player', text: '係呀！喺上面望落成個兔兔王國一定好壯觀！' },
        '冇錯！大湖、小屋、摩天輪同埋廣場啲兔仔全部都一覽無遺㗎～🌄✨',
      ],
      choices: [
        {
          label: '你最鍾意喺高空睇邊度呀？👀',
          reaction: 'happy',
          reply: [
            '我最鍾意望住大湖閃閃發光，同埋夜晚玻璃屋嗰邊嘅極光！🌌✨',
            '每睇一次都覺得起咗兔兔王國真係好幸福～🏡💛',
          ],
        },
        {
          label: '一陣我可唔可以同你坐同一隻熱氣球？🎈',
          reaction: 'happy',
          reply: [
            '梗係歡迎啦！最緊要預留兩個相連位俾我同王柏然企埋一齊影相哈哈～📸',
            '多啲兔仔一齊升空仲熱鬧呀！✨',
          ],
        },
      ],
      farewellCloud: '記得試下坐熱氣球望下成條村呀～🎈👋',
    },
    {
      opening: [
        '頭先我望住個天發咗陣呆，覺唔覺得兔兔王國嘅天氣特別治癒呀？☀️✨',
        { speaker: 'player', text: '係呀！朝早有陽光，夜晚仲有星空同極光添！' },
        '係呢～所以我唔係去服裝檔行街，就最鍾意喺汽球場呢度吹風等升空！🎈🌸',
      ],
      choices: [
        {
          label: '你有冇去服裝檔買新衫呀？👗',
          reaction: 'happy',
          reply: [
            '有呀！我成日忍唔住試好多套新衫，特別係見到減價同買一送一嘅時候！🛍️✨',
            '下次見到我喺服裝檔記得過嚟幫我揀衫呀！',
          ],
        },
        {
          label: '你企喺汽球場中間好似畫入面嘅主角！🖼️',
          reaction: 'blush',
          reply: [
            '嘩～你咁識講說話，講到我都怕醜啦！🥰💕',
            '多謝你呀小兔仔，今日心情滿分！✨',
          ],
        },
      ],
      farewellCloud: '小兔仔今日都要開開心心呀～🌸👋',
    },
  ],
  nightSpecial: {
    opening: [
      '夜晚嘅汽球場燈光好浪漫呀，望住星空同極光真係唔捨得走～🌙✨',
      { speaker: 'player', text: '係呀梁敏嬋！王柏然今晚又喺邊度呀？' },
      '哼，佢多數匿咗喺隔離間玻璃屋度，等陣一定又扮型跨過道木欄跑過嚟搵我！😤🎈',
    ],
    choices: [
      {
        label: '哈哈佢跨欄個樣好似電影主角咁喎！😂',
        reaction: 'scold',
        reply: [
          '仲講！！好地地有路唔行係要跨欄扮東莞仔，唔驚拗柴咩！😂💢',
          '不過⋯⋯佢趕住過嚟陪我坐熱氣球睇煙花，我都幾受落嘅～🥰🎆',
        ],
      },
      {
        label: '今晚星空配梁敏嬋你，靚過煙花呀！🌌💖',
        reaction: 'blush',
        reply: [
          '哎呀～夜晚講啲咁甜嘅說話，我會心心眼㗎嘛！🥰✨',
          '如果一陣有煙花放，記得一齊抬頭欣賞呀！🎆🎈',
        ],
      },
    ],
    farewellCloud: '晚安呀小兔仔，今晚一齊睇星空同煙花啦～🌙👋',
  },
};

const EN_PACK: FounderLeungDialoguePack = {
  badge: '🎈 Co-Founder · Balloon Field Chat',
  pairBadge: '🎈 Man Sim Special Chat',
  perRabbit: {
    barnaby: {
      opening: [
        'Giant B! Strolling over to the balloon field too? The sky is gorgeous for a flight today~ 🎈☀️',
        { speaker: 'player', text: 'Hey Man Sim! Who are you waiting for out here?' },
        'Who else—Pak Yin! Promised me a hot air balloon ride and wandered off again~ 😤🎈',
      ],
      choices: [
        {
          label: 'You look radiant out here—photos will be amazing! ✨💖',
          reaction: 'blush',
          reply: [
            'Aww~ Giant B, you are way smoother than Pak Yin! Thank you~ 🥰💖',
            'Once we lift off, I will wave down at you from the sky! 👋🎈',
          ],
        },
        {
          label: 'Want me to go fetch Pak Yin from the plaza? 😤',
          reaction: 'scold',
          reply: [
            'Haha yes please! Big fluffy bunny like you could scoop him right up! 😂💢',
            'Actually, let him hurry over himself so I can scold him properly first~ 🎈',
          ],
        },
      ],
      farewellCloud: 'Come ride a hot air balloon soon, Giant B~ 🎈👋',
    },
    clover: {
      opening: [
        'Muzui~ Taking a stroll to the balloon field? I could smell your delicious BBQ all the way here! 🍢🎈',
        { speaker: 'player', text: 'Hehe Man Sim! Just checking when the balloons land—and keeping you company~' },
        'You are always so thoughtful~ Unlike a certain someone who always keeps me waiting! ☺️✨',
      ],
      choices: [
        {
          label: 'I will save you a freshly toasted marshmallow! 🍡',
          reaction: 'happy',
          reply: [
            'Ooh really?! A sweet marshmallow right after a balloon ride sounds like heaven! 🥰🍡',
            'You really are Rabbit Kingdom\'s sweetest little chef~ 💖',
          ],
        },
        {
          label: 'Make Pak Yin treat you to dessert for being late! 😤',
          reaction: 'scold',
          reply: [
            'Brilliant idea!! Dessert AND three extra hours of boutique shopping! 💢🛍️',
            'Muzui, you totally get me~ 😆🎈',
          ],
        },
      ],
      farewellCloud: 'Save me a marshmallow, Muzui~ 🍡👋',
    },
    bluebell: {
      opening: [
        'Whoa, Sleepy! You walked all the way to the balloon field without napping halfway? 😂🎈',
        { speaker: 'player', text: 'Yaaawn~ I heard the breeze up in a hot air balloon is super cozy... 😪' },
        'It really is so dreamy up there! Just promise you will not fall asleep in the basket! ☁️✨',
      ],
      choices: [
        {
          label: 'You look like a fairy under the blue sky~ 🌸',
          reaction: 'blush',
          reply: [
            'Oh my~ Even half-asleep you have the sweetest compliments! Thank you~ 🥰💖',
            'Take a cozy rest on a bench if you get sleepy!',
          ],
        },
        {
          label: 'Shall I summon Pak Yin with my Thor scarf? ⚡',
          reaction: 'scold',
          reply: [
            'Haha if Thor-Sleepy steps in, Pak Yin will sprint over at lightning speed! ⚡😂',
            'Just do not zap him—I still need him for our balloon photos~ 📸',
          ],
        },
      ],
      farewellCloud: 'Try not to nod off on the walk back, Sleepy~ 💤👋',
    },
    maple: {
      opening: [
        'Floral! Your vintage floral dress looks stunning against all these colorful balloons~ 🌺🎈',
        { speaker: 'player', text: 'Thank you Man Sim! Your white eyelet blouse looks so elegant too~' },
        'Hehe getting complimented by our village fashionista makes my day! We should do a photoshoot here! 📸✨',
      ],
      choices: [
        {
          label: 'Let\'s browse the clothing boutique together later! 👗',
          reaction: 'happy',
          reply: [
            'Yes!! I love trying on outfits in the morning—having your styling tips will be even better! 🛍️💖',
            'Right after this balloon flight, it\'s a date~ ✨',
          ],
        },
        {
          label: 'Your whole outfit today is an easy 10 out of 10! 💖',
          reaction: 'blush',
          reply: [
            'Aww stop, you are making me blush! Thank you, Floral~ 🥰🌸',
            'Keep bringing that gorgeous style to Rabbit Kingdom!',
          ],
        },
      ],
      farewellCloud: 'Let\'s go boutique shopping soon, Floral~ 👗👋',
    },
    plum: {
      opening: [
        'Snowy~ Walking up to the balloon field, you look like a fluffy little cloud floating over! ☁️🤍',
        { speaker: 'player', text: 'Haha Man Sim! Have you been waiting long for a balloon?' },
        'Just a little while~ Watching the balloons drift into the sky is honestly so soothing! 🎈✨',
      ],
      choices: [
        {
          label: 'Thank you both for building such a lovely balloon field 💕',
          reaction: 'blush',
          reply: [
            'Seeing every bunny so happy here means the world to Pak Yin and me~ 🥰💛',
            'You all make Rabbit Kingdom feel so warm and alive! 🏡✨',
          ],
        },
        {
          label: 'I will help watch for the prettiest balloon landing! 👀',
          reaction: 'happy',
          reply: [
            'Yay! Strawberry Sunset is my favorite—give me a shout as soon as it touches down! 🍓🎈',
            'You are such a sweet helper, Snowy!',
          ],
        },
      ],
      farewellCloud: 'Have the happiest day, Snowy~ 🤍👋',
    },
    willow: {
      opening: [
        'Silly! Coming to watch the hot air balloons—did Big B tag along with you? 🎈💕',
        { speaker: 'player', text: 'Hehe Man Sim! I came to peek first—Big B keeps talking about the Ferris wheel~' },
        'Aww, Big B adores you! Both the Ferris wheel and hot air balloons have the most romantic sky views! 🎡✨',
      ],
      choices: [
        {
          label: 'You and Pak Yin in a balloon are the sweetest couple! 💖',
          reaction: 'blush',
          reply: [
            'Oh stop, my cheeks are turning pink! Well... he IS sweet when he is on time~ 🥰🎈',
            'Wishing you and Big B endless happy moments too! 💛',
          ],
        },
        {
          label: 'Pak Yin late again? I will chat with you while you wait~',
          reaction: 'happy',
          reply: [
            'Chatting with you already puts me in a much better mood~ ☺️✨',
            'Though I am still going to tease him the second he gets here haha! 😆',
          ],
        },
      ],
      farewellCloud: 'Watch your step and stay sweet with Big B, Silly~ 💕👋',
    },
    bean: {
      opening: [
        'Oh! Mini B, you are right beside me—you are so tiny and adorable I want to scoop you up! 🥰🎈',
        { speaker: 'player', text: 'Hi Man Sim! Can you see me waving if I hop really high?' },
        'I see you, I see you! When you ride a balloon, stand right by the rim for the best view haha~ 👀✨',
      ],
      choices: [
        {
          label: 'Man Sim, you look super pretty today—like a goddess! ✨',
          reaction: 'blush',
          reply: [
            'Aww~ Such big sweet words from the tiniest bunny! Thank you, Mini B~ 🥰💖',
            'I would happily lift you up to see the view on a balloon ride! 🎈',
          ],
        },
        {
          label: 'Is it windy here? I hope I do not blow away! 💨',
          reaction: 'happy',
          reply: [
            'Haha no worries! The balloon field breeze is super gentle today! ☁️',
            'And if a gust comes, just hold onto my skirt~ ✨',
          ],
        },
      ],
      farewellCloud: 'Stay adorable, Mini B—see you soon~ 🎈👋',
    },
    peachy: {
      opening: [
        'Big B #2! Bringing your vintage camera to the balloon field—snapping balloon takeoffs? 📸🎈',
        { speaker: 'player', text: 'Yep Man Sim! The lighting here is amazing for portraits and balloons!' },
        'Perfect timing! When Pak Yin gets here, please snap some nice photos of us by the balloons~ ✨',
      ],
      choices: [
        {
          label: 'Of course! Let me take a solo portrait of you first! 📷',
          reaction: 'blush',
          reply: [
            'Ooh yes please! Let me strike a pose—make sure the angle is extra flattering haha! 💃📸',
            'You are the #1 photographer in Rabbit Kingdom, I trust you completely! 💖',
          ],
        },
        {
          label: 'I will also snap Pak Yin\'s guilty face when he arrives late! 😂',
          reaction: 'scold',
          reply: [
            'Haha YES!! Capture him sprinting over and apologizing! 📸💢',
            'We will frame it in the living room as a reminder to be punctual! 😆',
          ],
        },
      ],
      farewellCloud: 'Show me the photos later, Big B #2~ 📸👋',
    },
    chloe: {
      opening: [
        'Say my name! You walk into the balloon field with full red-carpet star power~ 💃🎈',
        { speaker: 'player', text: 'Haha thanks Man Sim! You are the real spotlight here today!' },
        'Icons supporting icons! Colorful hot air balloons make the ultimate photo backdrop! ✨📸',
      ],
      choices: [
        {
          label: 'We should host a sky-high runway show here! 💅',
          reaction: 'happy',
          reply: [
            'Ooh I love that idea! Balloons rising in the background would look so dreamy! 🎈✨',
            'Every bunny in the village would be front row! 💃💖',
          ],
        },
        {
          label: 'Your eyelet blouse and skirt look effortlessly chic! 🌸',
          reaction: 'blush',
          reply: [
            'A fashion compliment from our runway queen—I am floating on cloud nine~ 🥰✨',
            'Thank you, Say my name! 💖',
          ],
        },
      ],
      farewellCloud: 'Keep shining bright, Say my name~ ✨👋',
    },
    bride: {
      opening: [
        'Bride B! Visiting the balloon field in your wedding gown looks straight out of a fairytale~ 👰🎈',
        { speaker: 'player', text: 'Man Sim! I wanted to see if Groom B and I should take balloon wedding photos~' },
        'YES! Floating above the chapel and village in a hot air balloon would be breathtaking! 💍✨',
      ],
      choices: [
        {
          label: 'You and Pak Yin are our favorite couple goals! 💕',
          reaction: 'blush',
          reply: [
            'Aww Bride B, you are making me blush! Thank you so much~ 🥰💖',
            'Wishing you and Groom B a lifetime of sweetness! 💍✨',
          ],
        },
        {
          label: 'Groom B wanders off too—is Pak Yin the same? 😂',
          reaction: 'scold',
          reply: [
            'YES!! Pak Yin gets distracted patrolling the plaza and forgets the time! 😤🎈',
            'We fabulous wives have to keep them in line haha! 😆',
          ],
        },
      ],
      farewellCloud: 'Bring Groom B for balloon photos soon, Bride B~ 💍👋',
    },
    groom: {
      opening: [
        'Groom B! Looking sharp in your suit out here at the balloon field~ 🤵🎈',
        { speaker: 'player', text: 'Thanks Man Sim! Scouting a romantic hot air balloon date for Bride B~' },
        'How thoughtful of you! If only Pak Yin were half as punctual as you! 👏✨',
      ],
      choices: [
        {
          label: 'Which balloon has the most romantic view? 🎈',
          reaction: 'happy',
          reply: [
            'Try Strawberry Sunset or the pastel sky balloon—stunning at sunset or under the stars! 🌅✨',
            'Stand close together for a selfie up top, Bride B will adore it! 📸',
          ],
        },
        {
          label: 'You look radiant today—Pak Yin is one lucky guy! 💖',
          reaction: 'blush',
          reply: [
            'Haha what a smooth talker! No wonder Bride B adores you~ 🥰💕',
            'Have the most magical newlywed date!',
          ],
        },
      ],
      farewellCloud: 'Good luck planning the balloon date, Groom B~ 🤵👋',
    },
    ribbonWhite: {
      opening: [
        'White Chubby-Legs! Your bow looks so cute today—visiting the balloon field? 🎀🎈',
        { speaker: 'player', text: 'Yep Man Sim! I saw you waiting here and came over to say hi~' },
        'How sweet of you! Waiting for a balloon is way more fun with company~ ☺️✨',
      ],
      choices: [
        {
          label: 'Your outfit looks so pretty and graceful today! 🌸',
          reaction: 'blush',
          reply: [
            'Thank you so much~ You have the sweetest heart! 🥰💖',
            'Let\'s see which colorful balloon touches down next! 🎈',
          ],
        },
        {
          label: 'What does Rabbit Kingdom look like from up high? ☁️',
          reaction: 'happy',
          reply: [
            'Like a cozy storybook miniature—the lake, cottages, and Ferris wheel all sparkle! 🏡✨',
            'You definitely have to take a ride!',
          ],
        },
      ],
      farewellCloud: 'Have a wonderful time exploring, cutie~ 🎀👋',
    },
    ribbonTan: {
      opening: [
        'Brown Chubby-Legs~ Came over to watch the hot air balloons take off? 🎈☀️',
        { speaker: 'player', text: 'Yes Man Sim! You looked like you have been gazing at the sky for a while~' },
        'Waiting for a balloon to land—and waiting for Pak Yin to finally show up! 😤🎈',
      ],
      choices: [
        {
          label: 'Don\'t be mad—I will watch the clouds with you! ☁️',
          reaction: 'happy',
          reply: [
            'Aww you are so warm and comforting~ ☺️💛',
            'The clouds really do look like fluffy marshmallows today!',
          ],
        },
        {
          label: 'Make Pak Yin apologize twice when he arrives! 😆',
          reaction: 'scold',
          reply: [
            'At least ten sweet compliments before I let him off the hook! 💢😂',
            'Haha thanks for having my back!',
          ],
        },
      ],
      farewellCloud: 'Come ride a balloon with us sometime~ 🎈👋',
    },
    shaggy: {
      opening: [
        'ROSE! Looking cool and breezy as ever—stopping by the balloon field for fresh air? 🌹🎈',
        { speaker: 'player', text: 'Yep Man Sim! The open view out here feels awesome~' },
        'Right? Watching the colorful balloons rise into the sky instantly lifts my spirits! ✨',
      ],
      choices: [
        {
          label: 'You look super photogenic out here today! 📸',
          reaction: 'blush',
          reply: [
            'Aww thank you ROSE! Now I definitely want to snap a few extra photos~ 🥰💖',
            'Let\'s take a picture together sometime!',
          ],
        },
        {
          label: 'Do the balloons fly really high? Is it scary? 🎈',
          reaction: 'happy',
          reply: [
            'Super smooth and gentle! Not scary at all—just breathtaking views of the whole kingdom! 🌄✨',
            'A bold bunny like you will love it!',
          ],
        },
      ],
      farewellCloud: 'Enjoy the breeze and views, ROSE~ 🌹👋',
    },
    heartie: {
      opening: [
        'Big B! Scouting another romantic date spot for Silly out here at the balloon field? 💖🎈',
        { speaker: 'player', text: 'Haha you caught me, Man Sim! Are balloon rides really romantic?' },
        'SO romantic!! Floating over the shimmering lake together—Silly will be over the moon! ✨💕',
      ],
      choices: [
        {
          label: 'Thanks for the tip! Hope we are as sweet as you two~',
          reaction: 'blush',
          reply: [
            'Hehe~ Just show up on time and never keep her waiting, and you get an A+! 🥰🎈',
            'You take such good care of Silly, it will be magical! 💛',
          ],
        },
        {
          label: 'Want me to remind Pak Yin to hurry over? 🏃',
          reaction: 'scold',
          reply: [
            'Yes please! Tell him I am boarding the next balloon without him if he is late! 😤🎈',
            'Haha just kidding, thanks Big B~',
          ],
        },
      ],
      farewellCloud: 'Good luck on your date with Silly, Big B~ 💖👋',
    },
    velvet: {
      opening: [
        'Velvet! Your black dress looks so classy as always—enjoying the balloon field views? 🖤🎈',
        { speaker: 'player', text: 'Yes Man Sim, it is so peaceful out here watching the balloons drift~' },
        'I love the calm vibe here too—if only a certain someone were more punctual haha! ☺️✨',
      ],
      choices: [
        {
          label: 'Your style matches the dreamy scenery perfectly~ ✨',
          reaction: 'blush',
          reply: [
            'Thank you, Velvet~ A compliment from someone with your taste makes me so happy! 🥰💖',
            'Let\'s swap fashion tips at the boutique sometime! 👗',
          ],
        },
        {
          label: 'What is the prettiest landmark from the sky? 👀',
          reaction: 'happy',
          reply: [
            'The big lake and the glass igloos—and at night, the aurora and fireworks! 🌌🎆',
            'I never get tired of seeing it!',
          ],
        },
      ],
      farewellCloud: 'Enjoy the peaceful views, Velvet~ 🖤👋',
    },
    poppy: {
      opening: [
        'Poppy! Bringing your stylish handbag along to the balloon field too? 👜🎈',
        { speaker: 'player', text: 'Of course Man Sim! Every outing deserves the perfect bag~' },
        'Spoken like a true fashionista!! I picked out my whole outfit just for balloon photos too! ✨📸',
      ],
      choices: [
        {
          label: 'Let\'s go on a boutique shopping spree together! 🛍️',
          reaction: 'happy',
          reply: [
            'Count me in!! Especially if there is a sale or buy-one-get-one deal! 🤩🛍️',
            'Poppy, you are my favorite shopping buddy! 💖',
          ],
        },
        {
          label: 'Your whole look today is dazzling! 💖',
          reaction: 'blush',
          reply: [
            'Hehe~ Thank you, Poppy! Your handbag completes your outfit to perfection too! 🥰👜',
          ],
        },
      ],
      farewellCloud: 'Save me a spot for our next shopping trip, Poppy~ 👜👋',
    },
    noel: {
      opening: [
        'Noel! Visiting the balloon field—thinking of delivering gifts by hot air balloon instead of a sleigh? 🎄🎈',
        { speaker: 'player', text: 'Haha Man Sim, that actually sounds awesome! Gifts floating down from the sky!' },
        'Imagine every bunny looking up in wonder—that would be the most magical holiday ever! 🎁✨',
      ],
      choices: [
        {
          label: 'Since you look so lovely, you get the grand-prize gift! 🎁',
          reaction: 'blush',
          reply: [
            'Ooh really?! Thank you, Noel! Already feeling the holiday magic today~ 🥰💖',
            'You are the most generous bunny in the village! 🎄',
          ],
        },
        {
          label: 'Keep an eye out so Sleepy doesn\'t borrow a balloon haha! 😂',
          reaction: 'happy',
          reply: [
            'Haha true, our little masked gift-bandit! 🥷✨',
            'Don\'t worry, I am guarding the balloon field right here! 🎈',
          ],
        },
      ],
      farewellCloud: 'Keep spreading that festive cheer, Noel~ 🎄👋',
    },
    aiba: {
      opening: [
        'OMG!! IT’S AIBA-CHAN!! The warmest, sunniest emerald-green superstar in all of Rabbit Kingdom!! 😍💚✨',
        { speaker: 'player', text: 'Hi Man Sim! Seeing you wave your green glowstick always cheers me up—thank you so much! 😊💚' },
        'You’re so humble and kind, and that dark ribbed blazer with the emerald star pin looks SO sharp!! Even when you blink both eyes trying to wink it’s adorable!! 💖📸',
      ],
      choices: [
        {
          label: 'Thank you for cheering! Autograph & Keikarou fried rice for you and Pak Yin anytime~ ✍️🍜',
          reaction: 'blush',
          reply: [
            'KYAAA!! Fried rice and spring rolls at your Chiba family restaurant?! Thank you, Aiba-chan!! I’m framing this autograph on my wall!! 🤩💚',
            'Ignore Pak Yin getting jealous over there—he’s just sulking because I’m starstruck haha! ✨',
          ],
        },
        {
          label: 'Everyone here is so friendly—I just hope Pak Yin isn’t mad at me~ 😅',
          reaction: 'blush',
          reply: [
            'Haha literally every bunny loves you—only Pak Yin is secretly sulking with jealousy! 😂💚',
            'Quick, Aiba-chan, take a selfie with me before Pak Yin walks over!! 📸😍',
          ],
        },
      ],
      farewellCloud: 'Aiba-chan!! Forever your #1 green-team fangirl!! 😍💚🌟',
    },
  },
  shared: [
    {
      opening: [
        'Hello little bunny~ Did you come to the balloon field to watch the hot air balloons too? 🎈✨',
        { speaker: 'player', text: 'Yes Man Sim! Which balloon are you waiting for?' },
        'Waiting for a pretty balloon to touch down—and waiting for Pak Yin to finally show up! 😤🎈',
      ],
      choices: [
        {
          label: 'You look super gorgeous today, Man Sim! 💖✨',
          reaction: 'blush',
          reply: [
            'Aww~ Hearing that melts away all the waiting boredom instantly! 🥰💖',
            'You are a hundred times smoother than Pak Yin~ 😆',
          ],
        },
        {
          label: 'Pak Yin is late again—scold him good when he gets here! 💢',
          reaction: 'scold',
          reply: [
            'Right?! I am always here first—just wait until he walks over! 😤🎈',
            'Still... as long as he enjoys the view with me, I am secretly happy~ ☺️',
          ],
        },
      ],
      farewellCloud: 'Come enjoy a hot air balloon ride soon~ 🎈👋',
    },
    {
      opening: [
        'Doesn\'t watching colorful hot air balloons float upward instantly brighten your day? ☁️🎈',
        { speaker: 'player', text: 'Totally! The view of Rabbit Kingdom from up there must be incredible!' },
        'It really is! You can see the lake, cottages, Ferris wheel, and everybunny below~ 🌄✨',
      ],
      choices: [
        {
          label: 'What is your favorite view from the basket? 👀',
          reaction: 'happy',
          reply: [
            'The sparkling lake by day, and the aurora over the glass igloos at night! 🌌✨',
            'Every flight reminds me how lucky we are to build Rabbit Kingdom~ 🏡💛',
          ],
        },
        {
          label: 'Can I ride in the same balloon with you later? 🎈',
          reaction: 'happy',
          reply: [
            'Of course! Just leave two side-by-side spots so Pak Yin and I can take photos together haha~ 📸',
            'The more bunnies aboard, the merrier! ✨',
          ],
        },
      ],
      farewellCloud: 'Definitely try a balloon flight over the village~ 🎈👋',
    },
    {
      opening: [
        'I was just daydreaming under the sky—isn\'t the weather in Rabbit Kingdom so healing? ☀️✨',
        { speaker: 'player', text: 'Yes! Sunny skies by day, and stars plus aurora at night!' },
        'That is why whenever I am not browsing the boutique, I love relaxing right here at the balloon field! 🎈🌸',
      ],
      choices: [
        {
          label: 'Picked out any cute new outfits at the boutique? 👗',
          reaction: 'happy',
          reply: [
            'Always! I can never resist trying on new outfits—especially during a buy-one-get-one sale! 🛍️✨',
            'Come help me pick outfits next time you see me there!',
          ],
        },
        {
          label: 'Standing here, you look like the star of a painting! 🖼️',
          reaction: 'blush',
          reply: [
            'Oh my~ You really know how to make me blush! 🥰💕',
            'Thank you, little bunny—you just made my whole day! ✨',
          ],
        },
      ],
      farewellCloud: 'Have a joyful day around the village~ 🌸👋',
    },
  ],
  nightSpecial: {
    opening: [
      'The balloon field lights look so romantic at night—with the stars and aurora overhead~ 🌙✨',
      { speaker: 'player', text: 'It\'s magical, Man Sim! Where is Pak Yin tonight?' },
      'Hmph, probably hiding in the glass igloo next door—watch him vault over the wooden fence to show off! 😤🎈',
    ],
    choices: [
      {
        label: 'Haha his fence vault looks straight out of an action movie! 😂',
        reaction: 'scold',
        reply: [
          'Don\'t encourage him!! There is a perfectly good path—what if he twists an ankle! 😂💢',
          'Though... seeing him rush over to watch fireworks with me is pretty sweet~ 🥰🎆',
        ],
      },
      {
        label: 'You outshine both the stars and the fireworks tonight! 🌌💖',
        reaction: 'blush',
        reply: [
          'Aww~ Saying sweet things under the starlight gives me instant heart-eyes! 🥰✨',
          'If fireworks go off soon, make sure to look up and enjoy them too! 🎆🎈',
        ],
      },
    ],
    farewellCloud: 'Goodnight, little bunny—enjoy the stars and fireworks~ 🌙👋',
  },
};

export const FOUNDER_LEUNG_DIALOGUES: Record<Locale, FounderLeungDialoguePack> = {
  'zh-TW': ZH_PACK,
  en: EN_PACK,
};

export function getFounderLeungDialoguePoolInfo(
  locale: Locale,
  playerId: string,
  isNight: boolean
): { total: number; hasPersonalSpecial: boolean } {
  const pack = FOUNDER_LEUNG_DIALOGUES[locale];
  const hasPersonalSpecial = Boolean(pack.perRabbit[playerId]);
  const total = (hasPersonalSpecial ? 1 : 0) + (isNight ? 1 : 0) + pack.shared.length;
  return { total, hasPersonalSpecial };
}

export function getFounderLeungDialogueScript(
  locale: Locale,
  playerId: string,
  chatIndex: number,
  isNight: boolean
): { script: FounderLeungDialogueScript; isPersonalSpecial: boolean } {
  const pack = FOUNDER_LEUNG_DIALOGUES[locale];
  const pool: Array<{ script: FounderLeungDialogueScript; isPersonalSpecial: boolean }> = [];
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

export function normalizeFounderLeungLine(line: string | DialogueLine): DialogueLine {
  if (typeof line === 'string') {
    return { speaker: 'npc', text: line };
  }
  return line;
}
