import type { DialogueScript } from './dialogues';

export const BATCH9_DIALOGUES_ZH: Record<string, DialogueScript[]> = {
  velvet: [
    {
      opening: [
        '我喺東南小屋張床度攬住個大咕𠱸，唔係偷懶呀，係「深層冥想」。🛏️',
        '……好啦，其實今日下晝啲陽光暖到，就算係黑裙兔都會想軟綿綿瞓一覺。',
      ],
      openingVariants: [
        [
          '頭先見到訓覺兔喺西面小屋瞓到好甜，我都忍唔住返東南小屋攤一陣。🛏️',
          '唔准周圍講我成日偷偷攬住公仔瞓呀，咁會破壞我冷酷嘅形象㗎！',
        ],
        [
          '東南小屋下晝靜到得返微風聲，喺張軟床度打個盹真係一流。🛏️',
          '如果你問起，我淨係合埋眼思考緊今晚要點樣襯衫啫，絕對冇發夢！',
        ],
      ],
      choices: [
        {
          label: '放心，你「冥想」個樣好可愛！',
          reply: [
            '邊、邊有人用「可愛」嚟形容冥想㗎……搞到我耳仔都熱晒啦。😳',
            '哼，下次你行到攰，我勉為其難借半張東南小屋嘅床俾你一齊抖下啦。',
          ],
        },
        {
          label: '不如陣間約埋訓覺兔一齊比拼？',
          reply: [
            '同訓覺兔鬥快瞓著？我應該未數到三就已經輸咗一半啦！😂',
            '不過三隻兔仔一齊喺小屋聽風聲，諗起都覺得好治癒、好舒服。',
          ],
        },
      ],
      farewellCloud: '東南小屋張床，係秘密基地。🛏️',
    },
    {
      opening: [
        '頭先去北面遊樂場跳彈床，每跳一下，粉紅兔頭頸飾對耳仔就掃到我塊面！🎀',
        '痕到我完全忍唔住喺半空「噗哧」笑出聲，好彩蠢蠢淨係顧住自己跳冇發現。',
      ],
      openingVariants: [
        [
          '你試過一邊跳彈床、一邊俾自己條頸飾瀡到笑出嚟未？好難維持型格㗎。🎀',
          '呢隻粉紅兔頭明明細細粒，對耳仔一彈起就專門揀我塊面最痕嗰度掃！',
        ],
        [
          '我本嚟想喺北面彈床跳出最優雅嘅弧線，結果俾條粉紅兔頭頸飾出賣晒。🎀',
          '跳高一寸就痕一下，搞到我落返地嗰陣嘴角根本放唔返落嚟！',
        ],
      ],
      choices: [
        {
          label: '我想睇你笑到飛起個樣喎！',
          reply: [
            '唔、唔好咁講啦！平時扮冷酷已經好辛苦，俾你讚兩句即刻破功㗎。🖤',
            '好啦，陣間陪我去跳多幾下彈床，我就特別准你睇我大笑一次！',
          ],
        },
        {
          label: '不如坐住鞦韆輕輕盪，冇咁痕？',
          reply: [
            '咦，呢個提議好聰明喎！輕輕盪鞦韆，條頸飾應該只會溫柔咁晃下晃下。✨',
            '咁你負責喺後面輕輕推我兩下，唔准推到太高嚇親我呀！',
          ],
        },
      ],
      farewellCloud: '頸飾一彈就掃面，好痕呀！🎀',
    },
    {
      opening: [
        '我啱啱去西面拳館偷練咗招「優雅功夫」（K），連沙包都俾我嚇咗一跳！🥊',
        '其實我淨係輕輕點咗一下，因為我怕出太大力會整皺我條無袖小黑裙。',
      ],
      openingVariants: [
        [
          '白色粗腳兔同啡色粗腳兔喺拳館練得好熱血，我都忍唔住上擂台擺咗個甫士。🥊',
          '你覺得著住小黑裙打功夫，係咪好似電影入面嗰啲神秘女俠？',
        ],
        [
          '頭先喺西面拳館拍咗兩下沙包，原來出拳嗰陣個節奏感幾似跳舞。🥊',
          '不過打完一陣隻手仔軟綿綿，好彩冇人睇到我偷偷搓手掌！',
        ],
      ],
      choices: [
        {
          label: '超似型格女俠！教我兩招！',
          reply: [
            '哼，眼光唔錯嘛！第一招叫「黑裙轉身輕拳」，重點係落腳要夠輕。✨',
            '第二招嘛……打完記得即刻整理好條粉紅頸飾，氣場先唔會散！',
          ],
        },
        {
          label: '兩位粗腳兔有冇讚你呀？',
          reply: [
            '啡色粗腳兔話我「心境夠靜」，白色粗腳兔仲問我要唔要報名做擂台顧問！😆',
            '其實有佢哋兩個喺度，連西面拳館都變得好有安全感、好得意。',
          ],
        },
      ],
      farewellCloud: '優雅功夫，一招就夠型！🥊',
    },
    {
      opening: [
        '黃昏街燈啱啱著起嗰陣，坐喺鮮藍色 Toyota Aygo 車頭位兜風真係好正。🚗',
        '車廂入面暖笠笠，望住窗外啲街燈拉成金色光線，心情即刻靜落嚟。',
      ],
      openingVariants: [
        [
          '你覺得搵大B定大B 2號揸鮮藍色 Toyota Aygo 會穩陣啲呀？🚗',
          '我頭先企喺車門隔離考慮咗好耐，最後決定……邊個肯開慢啲我就上邊個車！',
        ],
        [
          '鮮藍色車身配我一身小黑裙，影出嚟應該好似夜晚都市海報咁靚。🚗',
          '陣間天黑前，我想坐車兜晒成條村，順便喺車入面靜靜聽歌。',
        ],
      ],
      choices: [
        {
          label: '我嚟揸啦，保證平穩又浪漫！',
          reply: [
            '嘩……既然你咁有信心，我就將今日個副駕駛位交俾你啦。🖤',
            '記得轉彎唔好太急呀，我唔想一嘢挨咗落你膊頭……好啦，少少都得嘅。',
          ],
        },
        {
          label: '搵大B啦，佢鏡面抹到超乾淨！',
          reply: [
            '講起上嚟又係喎！大B 仲會好細心提大家扣好安全帶先開車。🚗',
            '不過大B 2號成日笑話自己先係賽車手，下次叫埋佢坐後座啦！',
          ],
        },
      ],
      farewellCloud: '鮮藍小車兜黃昏，最舒服。🚗',
    },
    {
      opening: [
        '我有時好想試下用耳仔直升機飛上天（F），但又驚陣風吹亂我條黑裙同頸飾。🚁',
        '喺半空望落去，巨B應該變到得手指公咁細，吊頸兔仲可能細到似粒糖！',
      ],
      openingVariants: [
        [
          '見到大伙兒個個喺廣場「呼呼呼」飛上天，我企喺下面其實有少少心動。🚁',
          '如果我飛起嗰陣條粉紅兔頭頸飾跟住轉圈圈，會唔會好似一粒發光陀螺呀？',
        ],
        [
          '你試過用耳仔飛到東南小屋屋頂上面未？頭先我偷偷練習咗一下「離地兩寸」。🚁',
          '雙腳離開草地嗰一刻好得意，個心好似突然變到好輕好輕！',
        ],
      ],
      choices: [
        {
          label: '我喺旁邊陪你一齊慢慢飛！',
          reply: [
            '有你飛喺我隔離擋住陣風，我即刻冇咁驚吹亂造型啦！✨',
            '講定先，如果我半空突然怕高，你一定要即刻伸隻手仔拖住我呀。',
          ],
        },
        {
          label: '飛起肯定係全村最優雅嘅直升機！',
          reply: [
            '嘻嘻，俾你講到我都想即刻起飛添！「黑裙號」準備就緒囉！🖤',
            '等我飛去東北池邊上空轉個圈，同下面啲鴨仔打聲招呼先！',
          ],
        },
      ],
      farewellCloud: '耳仔轉起，優雅飛上天！🚁',
    },
    {
      opening: [
        '下晝坐喺鴨仔池碼頭邊，同木咀兔一齊唔出聲望住水面，原來係一種享受。🦆',
        '我哋兩個坐足十分鐘，一句嘢都冇講，但起身嗰陣佢竟然對我點咗一下頭。',
      ],
      openingVariants: [
        [
          '鴨仔池啲水波紋喺陽光下閃下閃下，坐喺碼頭邊晃下隻腳仔好減壓。🦆',
          '木咀兔頭先就坐喺我隔籬三步遠，一齊望住啲鴨仔追住手套兔個袋。',
        ],
        [
          '你唔好以為我唔鍾意去水塘邊呀，其實靜靜聽住鴨仔「嘎嘎」聲好治癒。🦆',
          '特別係睇住手袋兔一邊護住小白耳、一邊同啲鴨仔講道理，笑死我！',
        ],
      ],
      choices: [
        {
          label: '呢種唔使講嘢嘅默契最難得。',
          reply: [
            '係呀，有啲朋友係要熱鬧傾偈，有啲就係坐埋一齊就已經好安心。🖤',
            '其實……同你一齊坐喺碼頭邊，我都覺得好自在、好溫暖。',
          ],
        },
        {
          label: '有冇幫手袋兔趕走啲為食鴨仔？',
          reply: [
            '我企起身擺咗個冷酷眼神，結果隻頭鴨竟然歪住頭望住我條粉紅頸飾！😂',
            '好彩最後手袋兔派咗少少餅乾碎，先成功和平解決呢場零食危機。',
          ],
        },
      ],
      farewellCloud: '碼頭邊靜靜吹風，最寫意。🦆',
    },
    {
      opening: [
        '我頭先幫婚B同結B喺東面教堂睇下花門同相機角度……唔係因為我恨結婚呀！💐',
        '只係作為全村最有美感嘅兔仔，點可以見住佢哋影相有少少歪咗吖嘛！',
      ],
      openingVariants: [
        [
          '東面教堂道花門今日特別靚，婚B同結B企喺紅地氈上面真係閃到我眼都盲。💐',
          '雖然我平時扮到對浪漫冇乜興趣，但見住佢哋咁幸福，我都忍唔住微笑。',
        ],
        [
          '婚B話想影多幾張自然啲嘅相，我即刻幫佢哋調好晒相機位置同燈光。💐',
          '結B仲問我要唔要做佢哋嘅專屬造型師……咳，咁大件事我要考慮下啦。',
        ],
      ],
      choices: [
        {
          label: '其實你心入面都好鍾意浪漫啦！',
          reply: [
            '唔、唔准拆穿我呀！邊個女仔會唔鍾意鮮花同閃閃燈光㗎……😳',
            '不過我嘅浪漫比較低調，兩個人喺花門下面靜靜影張相已經好夠。',
          ],
        },
        {
          label: '陣間不如我哋都喺花門影一張？',
          reply: [
            '咦？咁、咁突然嘅……等我整理好條小黑裙同粉紅頸飾先啦！✨',
            '影完唔准貼去廣場當眼處呀，你自己偷偷留返喺身邊睇就得喇。',
          ],
        },
      ],
      farewellCloud: '祝婚B結B日日都咁甜！💐',
    },
    {
      opening: [
        '我借咗花裙兔架花籃單車嚟踩，黑色裙配一籃七彩鮮花，出奇地好睇喎。🚲',
        '頭先經過 ROSE 隔離，佢仲舉起隻手仔話我今日係「復古法式女神」！',
      ],
      openingVariants: [
        [
          '平時我都係行極簡路線，但今日踩住花籃單車，覺得加少少花香味都唔錯。🚲',
          '花裙兔好大方咁喺個籃度多插咗兩朵粉紅小花，話同我條頸飾最襯。',
        ],
        [
          'ROSE 同花裙兔頭先拉住我討論咗成半個鐘，點樣將花籃單車襯出時尚感。🚲',
          '我本嚟仲驚太花巧，點知一踩起上嚟，陣風吹過真係好有電影feel！',
        ],
      ],
      choices: [
        {
          label: '下次載埋我去廣場兜個圈！',
          reply: [
            '好呀！我踩單車好穩陣㗎，你坐喺後面攬實少少唔好跌落嚟就得。🖤',
            '「叮叮～」聽到鐘仔聲，大家就知黑裙兔同你出發去散步囉！',
          ],
        },
        {
          label: '你同 ROSE 嘅眼光都超犀利！',
          reply: [
            'ROSE 真係好識欣賞細節，佢仲話下次要幫我同白雪雪兔搞場時裝騷。✨',
            '如果真係開騷，我一定要留定頭排最中間個位俾你坐！',
          ],
        },
      ],
      farewellCloud: '黑裙配花籃單車，剛剛好。🚲',
    },
    {
      opening: [
        '頭先 Say my name 想偷偷喺後面輕輕推我一下，點知俾我一個轉身避開咗！🌀',
        '我仲即場挑戰佢一齊去玩北面轉轉盤，睇下邊個暈咗先仲保持到冷酷表情。',
      ],
      openingVariants: [
        [
          'Say my name 成日以為自己鬼鬼祟祟好醒目，其實我對兔耳仔一早聽到佢腳步聲！🌀',
          '想玩推人突襲？我話晒都係著住黑裙嘅敏捷派，邊有咁易中招㗎。',
        ],
        [
          '北面遊樂場個轉轉盤真係考驗定力，頭先同 Say my name 玩到天旋地轉。🌀',
          '落返地嗰陣我雙腳其實有少少軟，但點都要企到筆直唔可以輸氣勢！',
        ],
      ],
      choices: [
        {
          label: '哈哈，最後到底係邊個贏呀？',
          reply: [
            '當然係我啦！……雖然我贏完之後即刻坐咗喺搖搖板上面回咗三分鐘氣。😆',
            'Say my name 仲笑住話下次要搵蠢蠢組隊再嚟挑戰我添！',
          ],
        },
        {
          label: '如果係我輕輕推你，會唔會嬲？',
          reply: [
            '你？你推我嘅話，我最多假裝嬲三秒，然後輕輕推返你一下囉。🖤',
            '不過唔准推得太大力呀，如果跌親我，你要負責攬住我哄返我㗎！',
          ],
        },
      ],
      farewellCloud: '轉轉盤勝負，黑裙兔勝出！🌀',
    },
    {
      opening: [
        '我行去聖誕兔個攤檔，絕對唔係為咗睇下自己有冇上「乖乖兔榮譽榜」呀！🎄',
        '我只係……幫白雪雪兔睇下有冇啲適合佢嘅白色小禮物啫，順便瞄一眼個榜！',
      ],
      openingVariants: [
        [
          '夜晚聖誕攤檔啲小燈泡著起嗰陣，照落我條小黑裙度有少少閃閃發光。🎄',
          '聖誕兔話我同白雪雪兔今年都係滿分乖……哼，咁係理所當然㗎啦！',
        ],
        [
          '我叫聖誕兔幫我用粉紅色禮物紙包咗份小驚喜，準備陣間靜靜送俾白雪雪兔。🎄',
          '順便啦……其實我都有偷偷留多一份細細嘅，唔知你陣間想唔想要呢？',
        ],
      ],
      choices: [
        {
          label: '梗係想要！你係最甜嘅黑裙兔！',
          reply: [
            '咳……講起上嚟，你今日都好值得上聖誕兔個乖乖榜呀。😳',
            '唔好咁快拆呀，返到屋企先拆，入面藏住我揀咗好耐嘅小小心意。',
          ],
        },
        {
          label: '白雪雪兔收到一定開心到跳起！',
          reply: [
            '係呀，佢平時成日陪我行廣場、講冷笑話，係時候到我送份驚喜俾佢啦。✨',
            '唔准提前爆我響口呀，我要睇住佢拆開禮物嗰一刻笑到見牙唔見眼！',
          ],
        },
      ],
      farewellCloud: '乖乖榜滿分，係基本實力！🎄',
    },
  ],
  poppy: [
    {
      opening: [
        '救命呀！東北池邊班鴨仔今日竟然排晒隊，似想圍攻我個小白耳手袋！🦆',
        '佢哋一聞到入面有紅蘿蔔曲奇同蜜糖餅乾碎，就「嘎嘎嘎」咁越行越埋！',
      ],
      openingVariants: [
        [
          '頭先我坐喺東北池邊打開小白耳想搵粒糖，點知三隻鴨仔即刻探晒頭過嚟！🦆',
          '我即刻舉高個袋，小白耳兩隻粉紅耳仔都嚇到輕輕彈咗一下！',
        ],
        [
          '東北池邊班鴨仔真係全村最精靈嘅美食家，每次我行過佢哋都會行注目禮。🦆',
          '我仲要叫蠢蠢過嚟幫我跳舞分散佢哋注意力，點知啲鴨仔照樣望實我個袋！',
        ],
      ],
      choices: [
        {
          label: '我幫你做保鑣，護送小白耳！',
          reply: [
            '耶！！有你做「小白耳專屬隊長」，啲為食鴨仔一定唔敢亂嚟啦！✨',
            '為咗答謝你，呢塊全袋最脆嘅紅蘿蔔曲奇，即刻獎俾你食！',
          ],
        },
        {
          label: '不如分少少餅乾碎俾佢哋啦？',
          reply: [
            '好主意！我專登喺袋邊細格收埋咗一小包鴨仔專用嘅無糖碎碎。🦆',
            '一撒落草地，佢哋即刻開開心心食，仲好似對住小白耳點頭講多謝添！',
          ],
        },
      ],
      farewellCloud: '小白耳零食防線，守住啦！🦆',
    },
    {
      opening: [
        '我去北面遊樂場盪鞦韆嗰陣，一定要將小白耳穩穩放喺大髀上面攬實！🎠',
        '跟住仲想玩搖搖板，但搵巨B一齊玩，我同小白耳差啲飛到上雲端呀！',
      ],
      openingVariants: [
        [
          '北面遊樂場個鞦韆越盪越高，小白耳對粉紅耳仔迎風飄起，好似想飛咁！🎠',
          '我成日一邊盪一邊同佢講：「唔使驚呀，手袋兔會捉實你㗎！」',
        ],
        [
          '頭先同吊頸兔一齊玩搖搖板，我哋兩個加埋小白耳都係咁輕飄飄。🎠',
          '結果兩邊竟然停喺正中間完全唔郁，好似一個超可愛嘅天秤！',
        ],
      ],
      choices: [
        {
          label: '不如由我坐你對面玩搖搖板？',
          reply: [
            '好呀好呀！我哋一上一下，記得我喺最高點嗰陣要停一秒俾我睇風景！✨',
            '如果我太興奮笑到差啲甩跌粒糖，你喺下面幫我接住呀！',
          ],
        },
        {
          label: '你真係當小白耳係真朋友咁錫！',
          reply: [
            '梗係啦！由我第一日著呢條蜜桃莓果燈芯絨裙，小白耳就一直陪住我。👜',
            '佢唔單止裝得滿零食，仲裝滿晒我喺兔仔王國嘅所有開心回憶！',
          ],
        },
      ],
      farewellCloud: '一上一下搖搖板，超好玩！🎠',
    },
    {
      opening: [
        '我諗到一個天才主意：將開篷觀光巴士頂層，變成「移動野餐茶會」！🚌',
        '黃昏吹住涼風、望住街燈著起，仲可以一路食士多啤梨糖一路睇風景！',
      ],
      openingVariants: [
        [
          '頭先我約咗白雪雪兔同黑裙兔，今晚去開篷巴士頂層開個迷你下午茶。🚌',
          '只要唔好揀會飛走嘅紙巾，坐喺上面邊搭車邊傾偈一定超夢幻！',
        ],
        [
          '你試過喺開篷觀光巴士頂層開野餐布未？我將小白耳入面塊布摺到啱啱好！🚌',
          '黃昏個天變成蜜桃色嗰陣，同我條裙真係襯到絕呀！',
        ],
      ],
      choices: [
        {
          label: '留返個頭排靚位俾我呀！',
          reply: [
            '一定！你坐最前面吹風兼幫大家睇路，我喺你隔離負責遞糖同曲奇！✨',
            '陣間巴士經過廣場嗰陣，我哋仲可以向下面嘅兔仔大聲揮手！',
          ],
        },
        {
          label: '小心啲糖喺轉彎嗰陣碌走呀！',
          reply: [
            '哈哈，放心！我已經準備好有蓋嘅迷你糖果盒，轉彎幾急都唔會走失！🍬',
            '萬一真係碌咗粒出去，就當係免費請經過嘅小蝴蝶食甜品啦！',
          ],
        },
      ],
      farewellCloud: '巴士頂層移動茶會，出發！🚌',
    },
    {
      opening: [
        '我頭先將三大籃野餐零食搬入鮮藍色 Toyota Aygo，準備同大家去郊遊！🚗',
        '點知大B同大B 2號喺車頭爭緊邊條路近啲，差啲連架車都未撻著！',
      ],
      openingVariants: [
        [
          '鮮藍色 Toyota Aygo 睇落細細架，原來車尾箱可以塞滿我所有野餐法寶！🚗',
          '野餐布、果汁、曲奇、仲有備用糖果罐——小白耳今日可以放假抖下啦！',
        ],
        [
          '每次見到大B同大B 2號企喺架藍色 Aygo 隔離，我都忍唔住想派兩粒糖俾佢哋。🚗',
          '佢哋一個話行池邊最靚，一個話行教堂最順，最後不如兩邊都兜晒佢！',
        ],
      ],
      choices: [
        {
          label: '梗係兩邊都兜晒，睇勻全村風景！',
          reply: [
            '係呀係呀！反正我哋咁多零食，兜幾耐都唔會肚餓！✨',
            '記得坐我隔離呀，我想同你一齊喺車窗邊數今日見到幾朵雲！',
          ],
        },
        {
          label: '有冇留多支果汁俾司機大哥？',
          reply: [
            '梗係有啦！我特登帶咗冰涼涼嘅紅蘿蔔蜜桃汁，等司機飲完精神爽利！🚗',
            '係喎，如果今日係你幫手揸車，我仲會多獎你兩粒彩虹糖添！',
          ],
        },
      ],
      farewellCloud: '藍色小車載滿零食，Go！🚗',
    },
    {
      opening: [
        '我啱啱喺西面拳館門口開咗個「臨時零食補給站」，幫練完功嘅朋友打氣！🥊',
        '白色粗腳兔、啡色粗腳兔同 ROSE 練到好投入，見我拎出熊仔糖即刻發光！',
      ],
      openingVariants: [
        [
          '我唔識打拳，但我係全村最專業嘅「賽後甜品補給員」！🥊',
          '啱啱放咗幾排能量果汁同莓果糖喺西面拳館擂台邊，大家即刻笑晒！',
        ],
        [
          '西面拳館入面「砰砰」聲好有型，我企喺門邊舉住小白耳幫佢哋加油！🥊',
          'ROSE 話打完沙包食一粒我嘅士多啤梨糖，體力即刻回復百分百！',
        ],
      ],
      choices: [
        {
          label: '有你咁嘅補給員，練功都開心啲！',
          reply: [
            '嘻嘻，最緊要大家操練完唔好攰親嘛！我袋入面仲有好多存貨㗎！✨',
            '你陣間如果都會去拳館出拳，記得行過嚟搵我領取「冠軍獎勵糖」！',
          ],
        },
        {
          label: '兩位粗腳兔食得最開心啦！',
          reply: [
            '係呀！佢哋仲話要請我上擂台「敲開場鐘」，因為我撳單車鐘好聽喎！😆',
            '「叮叮叮——」宣布休息時間到，大家一齊食曲奇囉！',
          ],
        },
      ],
      farewellCloud: '拳館補給站，甜度滿分！🥊',
    },
    {
      opening: [
        '尋晚喺小屋臨瞓前，我倒晒小白耳入面啲糖出嚟跟顏色排隊，超治癒！🌙',
        '本嚟想叫訓覺兔幫我試食邊隻味最甜，點知佢連包裝紙都未拆就瞓著咗！',
      ],
      openingVariants: [
        [
          '每晚返到東北小屋張床之前，我都會同小白耳一齊點算今日剩返幾多粒糖。🌙',
          '粉紅色放左邊、黃色放右邊、紫色放中間，排靚晒先捨得冚被瞓覺！',
        ],
        [
          '訓覺兔頭先話，聽住我講「士多啤梨、檸檬、蜜桃、莓果」好似聽催眠曲咁。🌙',
          '佢最後攬住個枕頭發夢，仲細細聲噏咗句「再嚟一粒……」，得意到爆！',
        ],
      ],
      choices: [
        {
          label: '你連執手袋都咁有儀式感！',
          reply: [
            '因為第二朝一打開見佢整整齊齊，成日嘅心情都會特別好㗎嘛！✨',
            '下次夜晚未瞓著，你可以過嚟小屋搵我，我一邊分糖一邊同你傾偈！',
          ],
        },
        {
          label: '記得刷完牙先好上床瞓呀！',
          reply: [
            '收到收到！我有乖乖帶迷你牙刷㗎，咁先可以一直笑到閃令令！🌙',
            '而且我幫小白耳留咗一粒唔甜嘅薄荷糖，聽朝起身食就最清新！',
          ],
        },
      ],
      farewellCloud: '分完糖糖，發個甜美夢！🌙',
    },
    {
      opening: [
        '我用耳仔直升機飛上天（F）嗰陣，總覺得小白耳對粉紅耳仔都幫緊我一齊轉！🚁',
        '喺半空揮手叫下面陽光廣場嘅花裙兔，佢抬起頭笑到好似一朵太陽花！',
      ],
      openingVariants: [
        [
          '一飛起上天（F），成個東北鴨仔池同廣場睇落好似一塊七彩野餐布！🚁',
          '我仲要緊緊攬實小白耳，如果唔係落起「彩虹糖雨」，大家就真係驚喜啦！',
        ],
        [
          '花裙兔話喺下面望我飛起，似一粒飛喺半空嘅蜜桃莓果小氣球！🚁',
          '呢個形容好得意喎，搞到我好想試下從天而降，去佢身邊開野餐！',
        ],
      ],
      choices: [
        {
          label: '如果真係落糖雨，我即刻張開嘴！',
          reply: [
            '哈哈，好危險㗎，不如我慢慢降落喺你面前，親手放落你手心啦！🍬',
            '係咪咁樣先最有驚喜、又唔怕整花粒糖嘅包裝紙呀？',
          ],
        },
        {
          label: '一齊飛去搵最好嘅秘密野餐草地！',
          reply: [
            '太好啦！喺高空睇邊度啲草最軟、陽光最暖，一睇就清清楚楚！✨',
            '準備好未？三、二、一，跟住我同小白耳一齊起飛去探險囉！',
          ],
        },
      ],
      farewellCloud: '小白耳陪我飛向晴空！🚁',
    },
    {
      opening: [
        '我幫婚B同結B準備咗十八袋粉紅絲帶喜糖，準備放喺東面教堂紅地氈旁邊！💒',
        '每袋入面都裝滿士多啤梨同蜜桃糖，代表全村十八隻兔仔嘅甜蜜祝福！',
      ],
      openingVariants: [
        [
          '東面教堂今日飄住陣陣花香，我同小白耳坐喺花門下面綁咗成朝喜糖絲帶！💒',
          '婚B話見到我啲小糖袋開心到眼濕濕，結B仲話要留一袋做永久紀念！',
        ],
        [
          '可以幫婚B同結B做「官方喜糖小天使」，係我同小白耳今年最榮幸嘅事！💒',
          '我連每張小卡片都畫咗一對細細嘅兔耳仔，希望每隻兔收到都會笑！',
        ],
      ],
      choices: [
        {
          label: '你咁有心，婚B結B一定好感動！',
          reply: [
            '見到佢哋喺紅地氈度拖住手笑，我就算綁多一百個蝴蝶結都願意！✨',
            '係喎，佢哋仲特登話要多留一袋最大份嘅，陣間送俾咁幫手嘅你！',
          ],
        },
        {
          label: '不如我幫你擺埋最後幾袋上去？',
          reply: [
            '唔該晒你呀！有你一齊擺，個喜糖桌即刻整齊到好似蛋糕店咁！💒',
            '擺完之後我哋一齊企喺花門下面偷食一粒備用糖，獎勵下自己！',
          ],
        },
      ],
      farewellCloud: '十八袋喜糖，滿滿祝福！💒',
    },
    {
      opening: [
        '頭先 Say my name 同木咀兔玩輕輕推人，仲扮想「偷走」小白耳入面粒曲奇！🥋',
        '我即刻使出自創絕招「功夫守護零食式」（K），佢哋兩個笑到坐咗喺地！',
      ],
      openingVariants: [
        [
          '你想唔想學我新發明嘅功夫（K）？叫「左護曲奇、右抱小白耳」！🥋',
          '頭先 Say my name 輕輕推咗我一下，我一擺出呢個姿勢，佢即刻舉手投降！',
        ],
        [
          '連平時最冷靜嘅木咀兔，頭先都俾我個護袋功夫甫士整到忍唔住眨咗幾下眼！🥋',
          '雖然招式睇落好搞笑，但只要為咗保護大家嘅零食，我就係最勇敢嘅！',
        ],
      ],
      choices: [
        {
          label: '快啲教我！我都想學點樣護食！',
          reply: [
            '好簡單！雙腳企穩、隻手擺喺胸口、然後大聲講「糖果係無辜嘅」！😆',
            '哈哈，你做得好神似呀！以後我哋就係「兔仔王國護糖雙俠」！',
          ],
        },
        {
          label: '其實你係想同大家一齊玩啦！',
          reply: [
            '俾你睇穿晒添！笑完之後，我梗係即刻每人派返兩粒糖俾佢哋啦！🍬',
            '同朋友仔互相輕輕推下、笑成一團，真係比食糖仲要甜！',
          ],
        },
      ],
      farewellCloud: '護糖雙俠，隨時出動！🥋',
    },
    {
      opening: [
        '我啱啱去聖誕攤檔，用三粒秘製莓果糖同聖誕兔交換咗個迷你金色蝴蝶結！🎁',
        '扣喺小白耳隻粉紅耳仔上面，佢即刻變身成為「聖誕限量版小白耳」！',
      ],
      openingVariants: [
        [
          '聖誕兔話每次見我行過攤檔，都覺得成條廣場香噴噴咁多咗陣糖果味！🎁',
          '佢仲偷偷俾我瞄咗一眼乖乖兔榮譽榜，小白耳個名竟然都寫喺我隔離！',
        ],
        [
          '我同聖誕兔有個小約定：只要佢有新口味絲帶，我就帶新口味糖果去交換！🎁',
          '今日佢幫小白耳綁好個金色蝴蝶結嗰陣，閃到我差啲唔捨得除返落嚟！',
        ],
      ],
      choices: [
        {
          label: '小白耳戴金色蝴蝶結超得意！',
          reply: [
            '係咪呢係咪呢！佢自己好似都好滿意，行路嗰陣搖得特別起勁！✨',
            '聖誕兔話，如果我哋陣間一齊影相，佢仲可以開大啲啲小燈泡幫我哋打燈！',
          ],
        },
        {
          label: '連小白耳都上榜，太搞笑啦！',
          reply: [
            '聖誕兔話小白耳成日幫大家裝膠布同紙巾，係全村最勤力嘅小手袋！👜',
            '睇嚟我都要繼續努力，同小白耳一齊做大家都鍾意嘅乖乖兔！',
          ],
        },
      ],
      farewellCloud: '金色蝴蝶結配小白耳，絕配！🎁',
    },
  ],
  noel: [
    {
      opening: [
        '我啱啱喺「乖乖兔榮譽榜」寫緊今日嘅紀錄，每一隻兔仔都搞笑又暖心！📜',
        '巨B寫住「行過會縮低頭避開我串燈」，吊頸兔寫住「幫我執返跌落嘅絲帶」！',
      ],
      openingVariants: [
        [
          '每日最開心嘅工作，就係拎起支金色筆，幫全村十八隻兔仔寫乖乖評語！📜',
          '木咀兔今日寫咗「對住禮物盒默默行禮三分鐘」，真係好有禮貌！',
        ],
        [
          '你估下我喺乖乖兔榮譽榜最新一頁，準備幫你寫啲咩特別讚美？📜',
          '因為呢度日日都係聖誕節，所以只要係好心嘅兔仔，每日都可以加星星！',
        ],
      ],
      choices: [
        {
          label: '寫我係「最鍾意搵聖誕兔傾偈」！',
          reply: [
            '嘩，呢句我一定要用最閃嘅金墨水寫大隻啲，再畫三粒星星喺隔離！✨',
            '係我嘅榮幸呀，有你成日過嚟陪我，我個攤檔先會咁有生氣！',
          ],
        },
        {
          label: '巨B同吊頸兔睇到一定會笑！',
          reply: [
            '係呀！吊頸兔每次行過都會企高隻腳仔睇自己又多咗幾粒閃閃貼紙。🎄',
            '巨B就話「其實我縮低頭係因為好驚整斷聖誕兔最心愛嘅小燈泡」，好感動！',
          ],
        },
      ],
      farewellCloud: '乖乖榜又多幾粒閃閃星！📜',
    },
    {
      opening: [
        '我平時要守住攤檔，好少機會行開——但真係好想試下坐鮮藍色 Toyota Aygo！🚗',
        '我成日幻想如果幫架車掛滿小燈泡，再搵大B或者大B 2號揸，就係「聖誕雪橇 2.0」！',
      ],
      openingVariants: [
        [
          '每次見到鮮藍色 Toyota Aygo 駛過廣場，我隻禮物耳仔都會興奮咁抖兩下！🚗',
          '大B 2號話如果有一日你切換嚟控制我，佢一定即刻借條車匙俾我試坐！',
        ],
        [
          '你話如果我坐上鮮藍色 Toyota Aygo 派禮物，會唔會快過馴鹿拉雪橇呀？🚗',
          '大B 話冇問題，佢仲肯幫我喺車尾箱留返個位擺滿紅白格仔禮物盒！',
        ],
      ],
      choices: [
        {
          label: '陣間我就帶你坐藍色小車兜風！',
          reply: [
            '真係㗎？！耶！！我一定會帶定迷你響鈴，一路兜風一路叮叮噹！🎄',
            '唔使兜太耐，兜一個圈返嚟攤檔就夠，我怕我太開心笑到唔記得落車！',
          ],
        },
        {
          label: '雪橇 2.0 一定要加個金色蝴蝶結！',
          reply: [
            '天才主意！喺車頭綁一個超級無敵大嘅金色蝴蝶結，遠遠都認得出！✨',
            '到時全條村見到我哋經過，一定會以為聖誕奇蹟提早降臨咗！',
          ],
        },
      ],
      farewellCloud: '夢想搭藍色雪橇 2.0 兜風！🚗',
    },
    {
      opening: [
        '如果有一日可以開一場「開篷觀光巴士聖誕巡遊」，諗起都覺得超熱鬧！🚌',
        '我企喺頂層一邊派迷你禮物盒，下面花裙兔同白雪雪兔喺街燈下向我揮手！',
      ],
      openingVariants: [
        [
          '夜晚見到開篷觀光巴士經過我個攤檔，我總會忍唔住幻想自己企喺頂層！🚌',
          '如果喺上面灑滿唔會整污糟嘅閃閃花瓣，再唱住聖誕歌，一定好夢幻！',
        ],
        [
          '花裙兔話如果我真係搞巴士巡遊，佢會幫架車插滿鮮花，白雪雪兔就負責伴舞！🚌',
          '呢個畫面係咪淨係聽都覺得成個廣場暖笠笠、好似過大節咁？',
        ],
      ],
      choices: [
        {
          label: '我幫你喺旁邊一齊派小禮物！',
          reply: [
            '太好啦！你係我嘅「首席聖誕巡遊副隊長」，我哋一左一右雙倍派發！✨',
            '記得每派一份都要大聲講句「今日都聖誕快樂呀」！',
          ],
        },
        {
          label: '小心唔好俾路邊樹枝勾到耳仔！',
          reply: [
            '哈哈，好細心嘅提醒！我會縮低少少頭，保護好我隻禮物紙耳仔同金蝴蝶結！🎁',
            '不過只要有你喺隔離幫我睇住路，我就完全唔使擔心啦！',
          ],
        },
      ],
      farewellCloud: '開篷巴士巡遊，日日過節！🚌',
    },
    {
      opening: [
        '我成日喺攤檔望住大家用耳仔直升機飛上天（F），好想知道係咩感覺呀！🚁',
        '如果有一日你切換控制我飛起，我隻用禮物紙包住嘅耳仔，轉起上嚟會唔會沙沙響？',
      ],
      openingVariants: [
        [
          '喺半空俯瞰我個聖誕禮物攤檔，應該會似一粒喺廣場發光嘅金色糖果！🚁',
          '我平時守住櫃枱唔敢亂走，淨係喺度想像自己飛過鴨仔池上空嘅樣子。',
        ],
        [
          '你試過飛到最高嗰陣望返落嚟未？啲小燈泡串係咪會連成一條好靚嘅光河？🚁',
          '下次得閒，不如你切換做我，帶我隻禮物耳仔去試一次高空飛行！',
        ],
      ],
      choices: [
        {
          label: '好呀，帶你飛去睇勻成條村！',
          reply: [
            '嘩，我已經急不及待啦！記得飛過鴨仔池嗰陣慢少少，等我同鴨仔揮手！✨',
            '返到攤檔之後，我一定要喺日記寫低「今日我真係識飛啦」！',
          ],
        },
        {
          label: '你隻禮物耳仔飛起肯定最搶眼！',
          reply: [
            '金色蝴蝶結喺半空閃下閃下，大家會唔會以為係一顆飛嚟飛去嘅聖誕星？🎄',
            '就算飛到幾高，我都一定會記得平安降落返嚟我最愛嘅禮物攤！',
          ],
        },
      ],
      farewellCloud: '禮物耳仔起飛，好似聖誕星！🚁',
    },
    {
      opening: [
        '今朝一早開攤檔，第一位客人竟然係啱啱喺西面小屋行出嚟嘅訓覺兔！☀️',
        '佢揉住對眼問我：「聖誕兔，你有冇賣用禮物紙包住嘅『一嚿軟綿綿白雲枕頭』？」',
      ],
      openingVariants: [
        [
          '朝早陽光灑落聖誕攤檔，抹乾淨每一個禮物盒，就係我一日最美嘅開始。☀️',
          '頭先訓覺兔經過，仲話想許願以後每張床都可以似我個禮物盒咁暖笠笠！',
        ],
        [
          '下晝廣場有少少微風，吹到攤檔啲絲帶輕輕飄，連我都有啲想跟訓覺兔去打盹。☀️',
          '不過一諗起仲有朋友會過嚟揀禮物，我即刻拍拍塊面精神晒！',
        ],
      ],
      choices: [
        {
          label: '最後你有冇幫佢搵到雲朵枕頭？',
          reply: [
            '我將一疊最軟嘅白色綿紙輕輕揉圓，再綁個金色蝴蝶結送俾佢！🎁',
            '訓覺兔攬住佢笑得好甜，話呢個係佢收過最舒服嘅「限定版午睡雲」！',
          ],
        },
        {
          label: '你咁早開檔，得閒都要抖下呀！',
          reply: [
            '多謝你關心呀！見到你咁暖心，我飲杯空氣暖茶都已經充滿電啦！✨',
            '如果你見到我挨喺櫃枱邊偷偷合埋眼，記得輕輕叫醒我講句早晨！',
          ],
        },
      ],
      farewellCloud: '早安祝福，由攤檔開始！☀️',
    },
    {
      opening: [
        '白色粗腳兔同啡色粗腳兔頭先經過，話如果我學功夫（K），一定係「節日拳王」！🥊',
        '我即刻喺櫃枱後面偷偷練咗招「輕柔絲帶掌」，結果差啲自己綁住隻手仔！',
      ],
      openingVariants: [
        [
          '西面拳館成日傳嚟好有活力嘅打氣聲，我企喺攤檔聽住都會跟住打拍子。🥊',
          '兩位粗腳兔話，如果我戴住紅色拳套打沙包，成個畫面一定好似聖誕特輯！',
        ],
        [
          '我本嚟以為功夫（K）一定要好嚴肅，點知啡色粗腳兔話「溫柔都可以好有力」。🥊',
          '咁我每日用滿滿心意幫大家包禮物，算唔算係另一種「愛心神功」呀？',
        ],
      ],
      choices: [
        {
          label: '梗係算！你係「包禮物大宗師」！',
          reply: [
            '哈哈，呢個稱號好威水喎！我要即刻印喺我塊小名牌上面！✨',
            '「一摺一貼，全無皺紋！」以後邊個要包禮物，儘管放馬過嚟！',
          ],
        },
        {
          label: '小心唔好真係用絲帶綁住自己！',
          reply: [
            '講起上嚟，上年我真係試過太專心包禮物，結果將自己個蝴蝶結綁咗落檯腳！😆',
            '好彩當時兩位粗腳兔路過，好溫柔咁幫我解開咗個結！',
          ],
        },
      ],
      farewellCloud: '愛心包禮物神功，練成！🥊',
    },
    {
      opening: [
        '頭先蠢蠢同 Say my name 喺攤檔門口玩輕輕推人，結果「嘩啦」一聲撞冧晒啲盒！📦',
        '好彩全部都係裝飾用嘅空禮物盒，佢哋兩個即刻好似積木大師咁幫我砌返高！',
      ],
      openingVariants: [
        [
          '守攤檔最唔怕悶，因為蠢蠢同 Say my name 成日嚟呢度演搞笑喜劇！📦',
          '佢哋頭先唔小心推歪咗我個禮物塔，嚇到即刻雙手合十向我猛講對唔住。',
        ],
        [
          '蠢蠢話我堆禮物盒砌到似城堡，佢哋想幫我加個「超級歪斜瞭望台」。📦',
          '我笑到眼水都飆出嚟，其實只要大家冇跌親，盒仔再砌過就得啦！',
        ],
      ],
      choices: [
        {
          label: '你真係全村最溫柔嘅老闆！',
          reply: [
            '因為聖誕精神就係包容同開心嘛！見佢哋兩個急急腳執返盒個樣咁可愛。🎄',
            '砌完之後我仲一人送咗粒閃閃貼紙俾佢哋，獎勵佢哋肯自己執手尾！',
          ],
        },
        {
          label: '下次我嚟幫手砌一座最高嘅！',
          reply: [
            '好呀！我哋一齊疊到接近小燈泡串咁高，影出嚟一定超壯觀！✨',
            '不過記得疊最底嗰層要放穩啲，唔係陣間俾微風吹一吹又變「多米諾」啦！',
          ],
        },
      ],
      farewellCloud: '盒仔砌返好，笑容更燦爛！📦',
    },
    {
      opening: [
        '我特登幫婚B同結B準備咗一份「雙倍金色蝴蝶結」大禮物盒，好想送去東面教堂！💍',
        '但係我行唔開攤檔，唔知你可唔可以幫我帶住呢份祝福，行過花門交俾佢哋？',
      ],
      openingVariants: [
        [
          '見住婚B同結B喺東面教堂影相影得咁sweet，我都想送一份最特別嘅驚喜！💍',
          '呢個盒入面裝咗兩對會發光嘅迷你小燈泡，代表佢哋以後日日都咁閃亮！',
        ],
        [
          '我用咗足足半個鐘先綁好呢個雙層金色蝴蝶結，希望婚B同結B會鍾意。💍',
          '如果佢哋肯喺教堂部相機前面拎住呢個盒影張相，我一定開心到飛起！',
        ],
      ],
      choices: [
        {
          label: '交俾我！「聖誕特派專員」出發！',
          reply: [
            '太唔該你啦！記得講聲「聖誕兔祝你哋每日都係情人節加聖誕節」！✨',
            '你行完返嚟記得同我講，佢哋拆開個盒嗰陣係咪笑得好燦爛呀！',
          ],
        },
        {
          label: '不如入面再加張我哋一齊簽嘅卡？',
          reply: [
            '好主意！我即刻拎張紅白金邊心意卡出嚟，左邊我寫，右邊留俾你！🎄',
            '集齊我哋兩個嘅祝福，呢份禮物肯定係全村獨一無二！',
          ],
        },
      ],
      farewellCloud: '祝福速遞，送去東面教堂！💍',
    },
    {
      opening: [
        '頭先 ROSE 同黑裙兔過嚟參觀我個攤檔，話我啲紅配金禮物紙好有「高級定製感」！✨',
        '跟住手袋兔仲從小白耳入面塞咗兩粒蜜桃糖俾我，今日真係好似開咗個小派對！',
      ],
      openingVariants: [
        [
          '黑裙兔話下次可以試下出「黑白極簡禮物盒」，ROSE 就話要加多啲粉紅亮片！✨',
          '手袋兔企喺隔離一邊點頭、一邊派糖，我覺得我個攤檔隨時可以變時裝店！',
        ],
        [
          '雖然我每日都企喺呢度，但有 ROSE、黑裙兔同手袋兔輪流嚟探我，一點都唔孤單。✨',
          '佢哋三個各有各嘅特色，聚埋一齊令我個小小聖誕攤檔閃亮咗十倍！',
        ],
      ],
      choices: [
        {
          label: '你個攤檔真係全村最有人氣！',
          reply: [
            '全靠大家成日帶住好心情過嚟行街呀！我只係負責點亮啲小燈泡。🎄',
            '而且你過嚟嗰陣，我覺得啲小燈泡仲特別閃多幾下添！',
          ],
        },
        {
          label: '不如真係出個限量版新包裝？',
          reply: [
            '好呀！黑金配俾黑裙兔、粉閃配俾 ROSE、蜜桃格仔就俾手袋兔！🎁',
            '咁你呢？你最鍾意咩顏色，我即刻為你設計一款「專屬包裝紙」！',
          ],
        },
      ],
      farewellCloud: '朋友嚟探班，比過節更暖！✨',
    },
    {
      opening: [
        '夜晚陣陣西南面 BBQ 營火香飄過嚟——香腸、牛油粟米、蜜糖紅蘿蔔同煨番薯！🌭',
        '我一邊守住攤檔聞住陣香，一邊仲偷偷幻想緊聽日去北面遊樂場玩彈床同轉轉盤！',
      ],
      openingVariants: [
        [
          '聞唔聞到西南面飄過嚟嘅烤香腸同蜜糖紅蘿蔔味？我個肚仔已經「咕嚕」響！🌭',
          '加上頭先見大家喺北面遊樂場玩搖搖板笑到咁大聲，我都好想試一次呀！',
        ],
        [
          '夜晚嘅兔仔王國真係好神奇：一邊係暖暖嘅 BBQ 營火，一邊係閃閃嘅聖誕燈飾。🌭',
          '如果可以左手拎條牛油粟米、右手拎條蜜糖番薯，坐喺彈床邊吹風就完美啦！',
        ],
      ],
      choices: [
        {
          label: '等我陣間去 BBQ 幫你打包返嚟！',
          reply: [
            '嘩，你真係對我最好呀！香腸要微焦、粟米要多牛油，唔該晒你！✨',
            '為咗回禮，我會留定攤檔最靚嗰個小燈籠，夜晚陪你行路返屋企！',
          ],
        },
        {
          label: '下次切換做你，帶你玩勻遊樂場！',
          reply: [
            '一言為定！我要先跳彈床、再玩搖搖板、最後去 BBQ 營火邊食大餐！🎄',
            '不過玩到幾開心都好，玩完我都一定會返嚟攤檔繼續等住見你！',
          ],
        },
      ],
      farewellCloud: 'BBQ 陣香飄過，好想食呀！🌭',
    },
  ],
};

export const BATCH9_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  velvet: [
    {
      opening: [
        'Hugging a giant pillow on the SE cottage bed isn’t slacking—it’s "deep meditation." 🛏️',
        '...Okay, fine. The afternoon sun was so warm even I wanted a soft, cozy nap.',
      ],
      openingVariants: [
        [
          'I spotted Sleepy snoozing so sweetly in the west cottage, I had to lie down in mine too. 🛏️',
          'Don’t tell anyone I secretly hug plushies to sleep—it would ruin my cool image!',
        ],
        [
          'The SE cottage is so quiet in the afternoon, just a gentle breeze—perfect for a doze. 🛏️',
          'If anyone asks, I’m just closing my eyes to plan tonight’s outfit. Definitely not dreaming!',
        ],
      ],
      choices: [
        {
          label: 'Don’t worry, you look adorable "meditating"!',
          reply: [
            'W-who calls meditation "adorable"...? Now my ears are getting all warm. 😳',
            'Hmph. Next time you’re tired, I suppose I can share half the SE cottage bed with you.',
          ],
        },
        {
          label: 'Challenge Sleepy to a nap contest later?',
          reply: [
            'Race Sleepy to fall asleep? I’d lose before we even counted to three! 😂',
            'Still, three bunnies listening to the breeze together sounds wonderfully cozy.',
          ],
        },
      ],
      farewellCloud: 'SE cottage bed: secret cozy base. 🛏️',
    },
    {
      opening: [
        'Every time I bounced on the north trampoline, my pink bunny necklace’s ears tickled my cheek! 🎀',
        'It tickled so much I giggled mid-air—luckily Silly was too busy jumping to notice.',
      ],
      openingVariants: [
        [
          'Ever tried keeping a cool face while your own necklace tickles you on a trampoline? 🎀',
          'This tiny pink bunny charm somehow aims straight for the ticklish spot on my cheek!',
        ],
        [
          'I wanted to pull off the most graceful bounce, and my pink charm totally betrayed me. 🎀',
          'One inch higher, one bigger tickle—I couldn’t stop smiling when I landed!',
        ],
      ],
      choices: [
        {
          label: 'I want to see you laugh out loud!',
          reply: [
            'H-hey, don’t say that! Staying aloof is hard work, and one compliment breaks my cover. 🖤',
            'Fine, come bounce on the trampoline with me later and I’ll grant you one big laugh!',
          ],
        },
        {
          label: 'Try the swings gently instead—less tickly?',
          reply: [
            'Ooh, clever! A gentle swing will just make the charm sway softly instead of poking me. ✨',
            'You’re in charge of giving me light pushes from behind—not too high, okay?',
          ],
        },
      ],
      farewellCloud: 'Ticklish pink charm ears! 🎀',
    },
    {
      opening: [
        'I snuck into the west Boxing Gym to practice a "stylish Kung Fu" move (K)—the bag jumped! 🥊',
        'Okay, I only tapped it lightly. I couldn’t risk wrinkling my sleeveless little black dress.',
      ],
      openingVariants: [
        [
          'White and Brown Chubby-Legs looked so intense, I had to strike a pose in the ring too. 🥊',
          'Tell me—doing Kung Fu in a little black dress feels like a mysterious movie hero, right?',
        ],
        [
          'I tapped the punching bag a couple times in the west gym. The rhythm feels just like dancing! 🥊',
          'My paws felt a little tingly after—good thing nobody caught me rubbing them secretly!',
        ],
      ],
      choices: [
        {
          label: 'Total chic action hero! Teach me a move!',
          reply: [
            'Hmph, sharp taste! Move one: "Black-Dress Spin Tap"—keep your footwork whisper-light. ✨',
            'Move two: immediately straighten your pink necklace so your aura stays flawless!',
          ],
        },
        {
          label: 'Did the Chubby-Legs duo approve?',
          reply: [
            'Brown Chubby-Legs praised my calm focus, and White asked if I’d be a ring advisor! 😆',
            'Honestly, having those two around makes the Boxing Gym feel surprisingly sweet.',
          ],
        },
      ],
      farewellCloud: 'Graceful Kung Fu—one sleek tap! 🥊',
    },
    {
      opening: [
        'Riding shotgun in the bright blue Toyota Aygo right as the dusk street lamps blink on is bliss. 🚗',
        'It’s cozy inside, and watching the warm lamps stretch into golden streaks calms my whole mind.',
      ],
      openingVariants: [
        [
          'Who’s the steadier driver for the bright blue Toyota Aygo—Big B or Big B #2? 🚗',
          'I stood by the door debating forever, then decided: whoever drives slower gets my vote!',
        ],
        [
          'That bright blue paint next to my little black dress looks straight out of a city poster. 🚗',
          'Before dark, I want to cruise around the whole village and quietly listen to tunes.',
        ],
      ],
      choices: [
        {
          label: 'Let me drive—smooth and scenic!',
          reply: [
            'Oh? Since you’re that confident, I’ll happily trust you with today’s passenger seat. 🖤',
            'Take the turns gently so I don’t lean onto your shoulder... well, maybe a tiny bit is fine.',
          ],
        },
        {
          label: 'Big B—he polishes every mirror spotless!',
          reply: [
            'True! Big B always reminds everyone to buckle up before pulling out too. 🚗',
            'Big B #2 loves calling himself a race driver, so let’s put him in the backseat next time!',
          ],
        },
      ],
      farewellCloud: 'Dusk cruise in the blue Aygo. 🚗',
    },
    {
      opening: [
        'I’d love to try ear-helicopter flying (F), though I worry the wind will whirl my necklace! 🚁',
        'From up high, Giant B must look thumb-sized, and Mini B might look like a tiny candy drop!',
      ],
      openingVariants: [
        [
          'Seeing everyone lift off across the plaza makes my paws itch to try flying too. 🚁',
          'If my pink bunny charm spins right along with my ears, will I look like a glowing top?',
        ],
        [
          'Have you ever hovered over the SE cottage roof? I secretly practiced lifting two inches off the grass. 🚁',
          'That tiny moment when my paws left the ground made my whole heart feel feather-light!',
        ],
      ],
      choices: [
        {
          label: 'I’ll fly right beside you, nice and slow!',
          reply: [
            'If you’re next to me blocking the breeze, I won’t worry about my look at all! ✨',
            'Deal—if I get nervous up high, promise you’ll reach out and hold my paw right away.',
          ],
        },
        {
          label: 'You’d be the sleekest chopper in town!',
          reply: [
            'Hehe, now you’re making me want to take off right now! "Velvet Express," ready for liftoff! 🖤',
            'I’ll loop over the NE pond and wave down at all the ducks first!',
          ],
        },
      ],
      farewellCloud: 'Ears spinning—sleek takeoff! 🚁',
    },
    {
      opening: [
        'Sitting on the duck pond pier with Muzui in total silence turned out to be so relaxing. 🦆',
        'We didn’t say a single word for ten minutes, and when we stood up, he gave me one tiny nod.',
      ],
      openingVariants: [
        [
          'The afternoon ripples sparkle so nicely; dangling my paws off the pond pier melts stress away. 🦆',
          'Muzui sat three steps over, and we quietly watched the ducks chase after Poppy’s bag.',
        ],
        [
          'Don’t think I avoid the pond—listening to soft duck quacks by the pier is actually super soothing. 🦆',
          'Especially watching Poppy shield Snowy-Ears while reasoning with a crowd of hungry ducks!',
        ],
      ],
      choices: [
        {
          label: 'Quiet understanding like that is rare.',
          reply: [
            'Exactly. Some friends are for lively chats, others just feel peaceful to sit beside. 🖤',
            'Honestly... sitting quietly on the pier with you feels just as warm and easy.',
          ],
        },
        {
          label: 'Did you shoo the snack-hungry ducks away?',
          reply: [
            'I stood up and flashed my coolest glare—and the lead duck just tilted its head at my charm! 😂',
            'Good thing Poppy tossed a few crumbs to resolve the snack standoff peacefully.',
          ],
        },
      ],
      farewellCloud: 'Quiet pier breeze hits just right. 🦆',
    },
    {
      opening: [
        'I helped Bride B and Groom B check the chapel floral arch and camera angle—not ‘cause I’m sappy! 💐',
        'As the bunny with the sharpest eye in the village, I simply couldn’t let a photo be crooked!',
      ],
      openingVariants: [
        [
          'The east Wedding Chapel arch looks gorgeous today—Bride B and Groom B on the red carpet are dazzling. 💐',
          'Even if I pretend romance isn’t my thing, seeing them that happy always makes me smile.',
        ],
        [
          'Bride B wanted candid snapshots, so I lined up the photo camera and lighting just right. 💐',
          'Groom B asked if I’d be their official stylist... ahem, I’ll have to think about that.',
        ],
      ],
      choices: [
        {
          label: 'Admit it—you’re a secret romantic!',
          reply: [
            'H-hey, don’t expose me! Who wouldn’t love fresh flowers and twinkling lights...? 😳',
            'My kind of romance is just quiet—one sweet photo under the floral arch is plenty.',
          ],
        },
        {
          label: 'Want to snap a quick photo there ourselves?',
          reply: [
            'W-what, right now? At least let me smooth my little black dress and pink charm first! ✨',
            'Just don’t post it in the middle of the plaza—keep it tucked safely for yourself, okay?',
          ],
        },
      ],
      farewellCloud: 'Wishing Bride & Groom B sweet days! 💐',
    },
    {
      opening: [
        'I borrowed Floral’s flower-basket bike—black dress plus bright blooms looks surprisingly chic! 🚲',
        'ROSE waved as I pedaled past and declared me today’s "vintage Parisian icon"!',
      ],
      openingVariants: [
        [
          'I usually stick to pure minimalism, yet a tiny whiff of flowers while biking feels lovely. 🚲',
          'Floral sweetly tucked two extra pink blossoms in the basket to match my necklace charm.',
        ],
        [
          'ROSE and Floral spent half an hour chatting with me about styling a flower-basket bike. 🚲',
          'I worried it’d be too bright, yet once the breeze caught my dress, it felt like a film scene!',
        ],
      ],
      choices: [
        {
          label: 'Give me a spin around the plaza next!',
          reply: [
            'Sure! I’m a steady rider—just hop on back and hold on tight so you don’t slip off. 🖤',
            'Ring-ring! One chime and everyone will know Velvet and you are cruising through!',
          ],
        },
        {
          label: 'You and ROSE both have amazing taste!',
          reply: [
            'ROSE really catches every detail—she even wants to host a fashion show with Snowy and me. ✨',
            'If it happens, I’m saving the very best front-row center seat just for you!',
          ],
        },
      ],
      farewellCloud: 'Black dress, flower bike—perfect. 🚲',
    },
    {
      opening: [
        'Say my name tried sneaking up for a playful shove, and I dodged with a sleek spin! 🌀',
        'Then I challenged them to the north spinner to see who could keep a cool face longest.',
      ],
      openingVariants: [
        [
          'Say my name thinks they’re sneaky, yet my bunny ears picked up their footsteps right away! 🌀',
          'A surprise shove? Please—this little black dress is built for agile dodges.',
        ],
        [
          'The north playground spinner is a serious test of poise—Say my name and I spun like tops. 🌀',
          'My paws felt wobbly stepping off, yet I stood tall so I wouldn’t lose my cool!',
        ],
      ],
      choices: [
        {
          label: 'Haha, so who actually won?',
          reply: [
            'Me, obviously! ...Even if I did sit on the seesaw catching my breath for three minutes after. 😆',
            'Say my name already vowed to team up with Silly for a rematch next time!',
          ],
        },
        {
          label: 'Would you get mad if I gave you a tiny nudge?',
          reply: [
            'You? I’d pretend to glare for three seconds, then gently nudge you right back. 🖤',
            'Just don’t push too hard—if I tumble, you’re on hug-and-comfort duty!',
          ],
        },
      ],
      farewellCloud: 'Spinner showdown: Velvet wins! 🌀',
    },
    {
      opening: [
        'I did NOT walk over to Noel’s stall just to check if I made the Good Bunny Honor Roll! 🎄',
        'I was just... picking a tiny white gift for Snowy. And maybe sneaking one peek at the roll!',
      ],
      openingVariants: [
        [
          'At night, Noel’s fairy lights make my little black dress shimmer ever so softly. 🎄',
          'Noel said Snowy and I both scored top marks for being good... hmph, as expected!',
        ],
        [
          'I asked Noel to wrap a tiny surprise in pink paper for me to give Snowy later. 🎄',
          'Oh, and... I might have tucked away one extra small box, in case you’d like it.',
        ],
      ],
      choices: [
        {
          label: 'Of course! You’re the sweetest bunny!',
          reply: [
            'Ahem... speaking of which, you definitely belong on Noel’s Honor Roll today too. 😳',
            'Wait till you get home to open it—I spent ages picking out that little surprise.',
          ],
        },
        {
          label: 'Snowy is going to jump for joy!',
          reply: [
            'Right? She always strolls the plaza with me and tells silly jokes—it’s my turn to treat her. ✨',
            'Don’t spoil the secret! I want to catch her biggest grin when she unwraps it!',
          ],
        },
      ],
      farewellCloud: 'Honor Roll perfection—naturally! 🎄',
    },
  ],
  poppy: [
    {
      opening: [
        'Help! The NE pond ducks lined up in formation like they’re planning a heist on Snowy-Ears! 🦆',
        'One whiff of carrot cookies and honey crumbs inside, and they waddled closer quacking away!',
      ],
      openingVariants: [
        [
          'I opened Snowy-Ears by the NE pond bank for one candy, and three ducks poked their heads right in! 🦆',
          'I lifted the bag up high—even Snowy-Ears’ pink ears bounced in surprise!',
        ],
        [
          'The NE pond ducks are the sharpest foodies in the village; they salute whenever I stroll by. 🦆',
          'I asked Silly to dance as a distraction, yet every single duck kept staring at my bag!',
        ],
      ],
      choices: [
        {
          label: 'I’ll be your official Snowy-Ears bodyguard!',
          reply: [
            'Yay!! With you as Captain of Snack Security, those cheeky ducks won’t stand a chance! ✨',
            'Here’s the crunchiest carrot cookie in the whole bag as your instant reward!',
          ],
        },
        {
          label: 'Maybe toss them a tiny pinch of crumbs?',
          reply: [
            'Smart! I keep a tiny side pocket of duck-safe unsweetened crumbs just in case. 🦆',
            'The second I scattered them, they munched happily and nodded right at Snowy-Ears!',
          ],
        },
      ],
      farewellCloud: 'Snack defense line held strong! 🦆',
    },
    {
      opening: [
        'Whenever I ride the north swings, I tuck Snowy-Ears snug right on my lap! 🎠',
        'Then I tried the seesaw with Giant B—Snowy-Ears and I practically launched into the clouds!',
      ],
      openingVariants: [
        [
          'The higher the north swing goes, the more Snowy-Ears’ pink ears flutter like little wings! 🎠',
          'I always whisper, "Don’t worry, Snowy-Ears, Poppy’s holding on super tight!"',
        ],
        [
          'Earlier Mini B and I rode the seesaw—even with Snowy-Ears, we’re both so feather-light! 🎠',
          'We froze right in the exact middle like the world’s cutest little balance scale!',
        ],
      ],
      choices: [
        {
          label: 'Let me hop on the seesaw across from you!',
          reply: [
            'Yes, please! Up and down we go—pause at the very top so I can wave at the village! ✨',
            'If I giggle so hard a candy hops out, promise you’ll catch it down below!',
          ],
        },
        {
          label: 'You really treasure Snowy-Ears like a bestie!',
          reply: [
            'Of course! Ever since my first day in this peach-and-berry corduroy dress, she’s been with me. 👜',
            'She doesn’t just hold candies—she holds every happy memory in Rabbit Kingdom!',
          ],
        },
      ],
      farewellCloud: 'Up and down—seesaw fun! 🎠',
    },
    {
      opening: [
        'Genius idea: let’s turn the open-top tour bus deck into a "Picnic Tea Party on Wheels"! 🚌',
        'Dusk breeze, glowing street lamps, strawberry candies, and scenery rolling right by!',
      ],
      openingVariants: [
        [
          'I invited Snowy and Velvet for a mini afternoon tea on top of the open-top tour bus tonight. 🚌',
          'As long as we skip napkins that might fly away, chatting up there will be pure magic!',
        ],
        [
          'Ever spread a picnic cloth on a tour bus? I folded the one inside Snowy-Ears to fit just right! 🚌',
          'When the dusk sky turns peach, it matches my corduroy dress to perfection!',
        ],
      ],
      choices: [
        {
          label: 'Save me a front-row seat up top!',
          reply: [
            'You bet! You’re our lookout in the breeze, and I’ll sit right beside you passing cookies! ✨',
            'When we cruise past the plaza, we can wave like royalty to everyone below!',
          ],
        },
        {
          label: 'Watch out for candies rolling on turns!',
          reply: [
            'Haha, no worries! I packed a snap-lid candy tin so not a single drop escapes! 🍬',
            'And if one ever does roll away, consider it a free treat for a lucky butterfly!',
          ],
        },
      ],
      farewellCloud: 'Tour-bus tea party, rolling out! 🚌',
    },
    {
      opening: [
        'I loaded three whole picnic baskets into the bright blue Toyota Aygo for a village outing! 🚗',
        'Then Big B and Big B #2 debated the shortest route so long we barely even started the engine!',
      ],
      openingVariants: [
        [
          'The bright blue Toyota Aygo looks tiny, yet its trunk fits every single picnic gadget I own! 🚗',
          'Blanket, juice, cookies, spare candy jars—Snowy-Ears finally gets a day off!',
        ],
        [
          'Whenever I see Big B and Big B #2 by the blue Aygo, I have to hand them both a candy. 🚗',
          'One votes for the pond road, one votes for the chapel—let’s just loop past both!',
        ],
      ],
      choices: [
        {
          label: 'Definitely loop past both for the best view!',
          reply: [
            'Yay! With this many snacks aboard, we could cruise all afternoon and never get hungry! ✨',
            'Sit beside me so we can count funny-shaped clouds out the window together!',
          ],
        },
        {
          label: 'Did you pack extra juice for the driver?',
          reply: [
            'You know it! Chilled carrot-peach juice to keep our driver refreshed and smiling! 🚗',
            'Oh, and if you take the wheel today, I’ll toss in two bonus rainbow drops!',
          ],
        },
      ],
      farewellCloud: 'Blue Aygo packed with snacks—go! 🚗',
    },
    {
      opening: [
        'I set up a "Pop-Up Snack Bar" by the west Boxing Gym to cheer on everyone training! 🥊',
        'White Chubby-Legs, Brown Chubby-Legs, and ROSE lit right up when I pulled out gummy bears!',
      ],
      openingVariants: [
        [
          'I can’t throw a punch, yet I’m the village’s #1 "Post-Workout Treat Coordinator"! 🥊',
          'I lined up cold juice and berry candies by the west gym ring and everyone grinned ear to ear!',
        ],
        [
          'The "thump-thump" inside the Boxing Gym sounds so cool—I cheered while waving Snowy-Ears! 🥊',
          'ROSE said one strawberry candy after punching the bag restores a full hundred percent energy!',
        ],
      ],
      choices: [
        {
          label: 'Training is way more fun with you there!',
          reply: [
            'Hehe, nobody should finish practice tired and hungry! My bag still has tons left! ✨',
            'If you throw a few punches later, swing by for your "Champion’s Candy Prize"!',
          ],
        },
        {
          label: 'The Chubby-Legs duo must’ve loved that!',
          reply: [
            'They even invited me into the ring to ring the bell, just because they like my bike chime! 😆',
            'Ding-ding-ding! Break time is officially declared—cookies for everyone!',
          ],
        },
      ],
      farewellCloud: 'Gym snack bar: 100% sweet! 🥊',
    },
    {
      opening: [
        'Before hopping into bed last night, I emptied Snowy-Ears and sorted every candy by color! 🌙',
        'I asked Sleepy to taste-test the sweetest one, and he fell asleep before even unwrapping it!',
      ],
      openingVariants: [
        [
          'Every night before climbing into the NE cottage bed, Snowy-Ears and I count our leftover sweets. 🌙',
          'Pink on the left, yellow on the right, berry in the middle—so cozy and neat!',
        ],
        [
          'Sleepy said hearing me read "strawberry, lemon, peach, berry" sounded like a lullaby. 🌙',
          'He hugged his pillow and mumbled "one more..." in his sleep—the cutest thing ever!',
        ],
      ],
      choices: [
        {
          label: 'Even your bag-packing has cozy ritual!',
          reply: [
            'Opening a tidy bag the next morning starts the whole day on such a bright note! ✨',
            'Next time you can’t sleep, drop by the cottage and chat while I sort candies!',
          ],
        },
        {
          label: 'Don’t forget to brush your teeth after!',
          reply: [
            'Aye-aye! I always pack a mini toothbrush so my smile stays sparkly clean! 🌙',
            'Plus I saved one tiny fresh mint for tomorrow morning’s wake-up stroll!',
          ],
        },
      ],
      farewellCloud: 'Candies sorted—sweetest dreams! 🌙',
    },
    {
      opening: [
        'When I ear-helicopter fly (F), I swear Snowy-Ears’ pink ears spin to give me extra lift! 🚁',
        'I waved down at Floral on the sunny plaza, and she grinned up like a bright little sunflower!',
      ],
      openingVariants: [
        [
          'From up in the sky (F), the whole NE pond and plaza look like a giant patchwork picnic blanket! 🚁',
          'I hug Snowy-Ears extra tight—if a "rainbow candy rain" started, what a surprise that’d be!',
        ],
        [
          'Floral said when I fly overhead, I look like a drifting peach-and-berry balloon! 🚁',
          'That’s so sweet—now I want to float right down beside her for a surprise picnic!',
        ],
      ],
      choices: [
        {
          label: 'If it rains candy, I’m catching them all!',
          reply: [
            'Haha, too risky! Better I land softly right in front of you and drop one in your palm! 🍬',
            'That way it’s still a sweet surprise, and no shiny wrappers get crumpled!',
          ],
        },
        {
          label: 'Let’s scout the coziest secret picnic spot!',
          reply: [
            'Oh yes! From up high we can spot the softest grass and sunniest patch right away! ✨',
            'Ready? Three, two, one—follow Snowy-Ears and me into the blue sky!',
          ],
        },
      ],
      farewellCloud: 'Soaring high with Snowy-Ears! 🚁',
    },
    {
      opening: [
        'I packed eighteen pink-ribboned candy favor bags for Bride B and Groom B by the red carpet! 💒',
        'Each one has strawberry and peach sweets—one sweet wish for every bunny in the village!',
      ],
      openingVariants: [
        [
          'The east Wedding Chapel smelled like fresh blooms while Snowy-Ears and I tied ribbons all morning! 💒',
          'Bride B teared up seeing the tiny bags, and Groom B vowed to keep one forever!',
        ],
        [
          'Being Bride B and Groom B’s "Official Candy Favor Angel" is my proudest job all year! 💒',
          'I even doodled tiny bunny ears on every tag so everyone smiles the second they open one!',
        ],
      ],
      choices: [
        {
          label: 'So thoughtful—they must be over the moon!',
          reply: [
            'Seeing them hold paws on the red carpet, I’d gladly tie a hundred more bows! ✨',
            'Oh, and they asked me to set aside the biggest bag just for you as a thank-you!',
          ],
        },
        {
          label: 'Let me help arrange the last few bags!',
          reply: [
            'Thank you! With your help, the favor table looks as neat as a fairy-tale bakery! 💒',
            'Once we’re done, let’s sneak one spare candy under the floral arch as our treat!',
          ],
        },
      ],
      farewellCloud: 'Eighteen favor bags of joy! 💒',
    },
    {
      opening: [
        'Say my name and Muzui gave me a playful shove and joked about "swiping" a cookie from Snowy-Ears! 🥋',
        'So I unveiled my secret Kung Fu stance (K): "Guard the Cookie Bag"—they laughed till they sat down!',
      ],
      openingVariants: [
        [
          'Want to learn my new Kung Fu move (K)? "Left Paw Cookie, Right Paw Snowy-Ears!" 🥋',
          'When Say my name nudged me, I struck the pose and they surrendered on the spot!',
        ],
        [
          'Even super-calm Muzui blinked twice at my silly snack-guarding Kung Fu stance! 🥋',
          'It might look goofy, yet when it comes to protecting everyone’s treats, I’m fearless!',
        ],
      ],
      choices: [
        {
          label: 'Teach me! I need snack-guarding skills!',
          reply: [
            'Easy! Plant both paws wide, guard your chest, and shout, "The candies are innocent!" 😆',
            'Haha, spot on! From today on, we’re the "Rabbit Kingdom Cookie Guardians"!',
          ],
        },
        {
          label: 'You just wanted to play along with them!',
          reply: [
            'Caught me! Right after we finished laughing, I handed them two candies each anyway! 🍬',
            'Playful nudges and giggles with friends are even sweeter than strawberry drops!',
          ],
        },
      ],
      farewellCloud: 'Cookie Guardians, standing by! 🥋',
    },
    {
      opening: [
        'I stopped by Noel’s stall and traded three secret berry candies for a tiny spare gold bow! 🎁',
        'I clipped it onto Snowy-Ears’ pink ear—now she’s "Limited-Edition Holiday Snowy-Ears"!',
      ],
      openingVariants: [
        [
          'Noel said whenever I stroll past his stall, the whole plaza suddenly smells like sweet candy! 🎁',
          'He even let me peek at the Good Bunny Honor Roll—Snowy-Ears is listed right next to me!',
        ],
        [
          'Noel and I have a deal: whenever he gets new ribbons, I bring new candy flavors to trade! 🎁',
          'That tiny gold bow sparkles so brightly on Snowy-Ears I never want to take it off!',
        ],
      ],
      choices: [
        {
          label: 'Snowy-Ears looks adorable in that gold bow!',
          reply: [
            'Doesn’t she?! She seems so proud—she’s bouncing extra cheerfully when I walk! ✨',
            'Noel said if we take a photo later, he’ll turn up the fairy lights just for us!',
          ],
        },
        {
          label: 'Even Snowy-Ears made the Honor Roll?!',
          reply: [
            'Noel says Snowy-Ears works so hard carrying band-aids and tissues for everyone! 👜',
            'Guess I’ll have to keep up and stay just as sweet as my favorite bunny bag!',
          ],
        },
      ],
      farewellCloud: 'Gold bow on Snowy-Ears—pure magic! 🎁',
    },
  ],
  noel: [
    {
      opening: [
        'I’m updating the Good Bunny Honor Roll—every single bunny’s note is hilarious and sweet! 📜',
        'Giant B: "ducks under my fairy lights." Mini B: "picks up every ribbon I drop!"',
      ],
      openingVariants: [
        [
          'My favorite daily task is grabbing my gold pen and writing notes for all eighteen bunnies! 📜',
          'Muzui’s entry today: "silently saluted a gift box for three full minutes." So polite!',
        ],
        [
          'Guess what special praise I’m about to write on the newest page just for you? 📜',
          'Since every day is Christmas here, kind bunnies earn shiny new stars every single day!',
        ],
      ],
      choices: [
        {
          label: 'Write "Loves chatting with Noel most"!',
          reply: [
            'Aww, I’m writing that extra big in my sparkliest gold ink, with three bonus stars! ✨',
            'Having you stop by to chat is what keeps my gift stall feeling so alive!',
          ],
        },
        {
          label: 'Giant B and Mini B will grin reading that!',
          reply: [
            'Oh yes! Mini B always stands on tiptoe to count how many new stickers she earned. 🎄',
            'And Giant B said he ducks so carefully because he’d hate to snap my favorite lights!',
          ],
        },
      ],
      farewellCloud: 'Fresh gold stars on the Honor Roll! 📜',
    },
    {
      opening: [
        'I usually stay right at my stall—yet I’d love to ride in the bright blue Toyota Aygo someday! 🚗',
        'Wrap it in fairy lights with Big B or Big B #2 driving, and boom—"Santa’s Sleigh 2.0"!',
      ],
      openingVariants: [
        [
          'Every time the bright blue Toyota Aygo rolls past the plaza, my wrapped ear perks right up! 🚗',
          'Big B #2 promised if you ever switch to control me, he’ll hand over the keys right away!',
        ],
        [
          'Think delivering gifts in the bright blue Toyota Aygo is faster than a reindeer sleigh? 🚗',
          'Big B said he’ll gladly save the whole trunk for my red-and-white plaid gift boxes!',
        ],
      ],
      choices: [
        {
          label: 'Let’s take the blue Aygo for a spin soon!',
          reply: [
            'Really?! Yay!! I’ll bring my mini jingle bells so we chime all around the village! 🎄',
            'Just one quick loop back to the stall—otherwise I’ll grin so wide I’ll forget to hop out!',
          ],
        },
        {
          label: 'Sleigh 2.0 definitely needs a huge gold bow!',
          reply: [
            'Genius! One gigantic sparkling gold bow right on the hood so everyone spots us! ✨',
            'The whole village will think a Christmas miracle just rolled right down the street!',
          ],
        },
      ],
      farewellCloud: 'Dreaming of Sleigh 2.0 rides! 🚗',
    },
    {
      opening: [
        'Imagine hosting an "Open-Top Tour Bus Christmas Parade"—how festive would that be! 🚌',
        'I’d toss mini gift boxes from up top while Floral and Snowy wave beneath the street lamps!',
      ],
      openingVariants: [
        [
          'Watching the open-top tour bus glide past at night, I always picture myself on the top deck! 🚌',
          'Tossing tiny biodegradable confetti petals and singing jingle bells—pure magic!',
        ],
        [
          'Floral offered to decorate the bus with flowers, and Snowy promised to dance along below! 🚌',
          'Doesn’t just picturing it make the whole plaza feel like the coziest holiday ever?',
        ],
      ],
      choices: [
        {
          label: 'I’ll help you toss mini gifts up top!',
          reply: [
            'Hooray! You’re officially my Chief Parade Co-Captain—double the gifts, double the cheer! ✨',
            'Just remember to shout "Merry Christmas today!" with every single box!',
          ],
        },
        {
          label: 'Watch out for low tree branches overhead!',
          reply: [
            'Haha, great call! I’ll duck my gift-wrapped ear and gold bow safely down! 🎁',
            'With you right beside me keeping watch, I won’t have a single worry!',
          ],
        },
      ],
      farewellCloud: 'Tour-bus parade of holiday cheer! 🚌',
    },
    {
      opening: [
        'Watching everyone ear-helicopter fly (F) from my stall, I always wonder what it feels like! 🚁',
        'If you switch to control me and lift off, will my gift-wrapped ear rustle as it spins?',
      ],
      openingVariants: [
        [
          'From way up in the sky, my gift stall must look like a glowing golden candy in the plaza! 🚁',
          'Since I stay behind the counter, I love imagining soaring right over the duck pond.',
        ],
        [
          'Have you looked straight down from the highest point? Do the fairy lights form a river of gold? 🚁',
          'Next time you’re free, switch to me and take my wrapped ear on its very first flight!',
        ],
      ],
      choices: [
        {
          label: 'Deal! Let’s fly over the whole village!',
          reply: [
            'Oh, I can’t wait! Slow down a tiny bit over the duck pond so I can wave at the ducks! ✨',
            'Back at the stall, I’m writing "Today I really flew!" straight into my journal!',
          ],
        },
        {
          label: 'Your wrapped ear would sparkle in the sky!',
          reply: [
            'My gold bow twinkling overhead—everyone might think I’m a zooming Christmas star! 🎄',
            'No matter how high I fly, I’ll always glide happily right back to my stall!',
          ],
        },
      ],
      farewellCloud: 'Wrapped ear soaring like a star! 🚁',
    },
    {
      opening: [
        'Opening the stall this morning, my very first visitor was Sleepy strolling from the west cottage! ☀️',
        'He rubbed his eyes and asked, "Noel, do you sell a gift-wrapped fluffy cloud pillow?"',
      ],
      openingVariants: [
        [
          'Morning sunlight on the stall while dusting every gift box—my favorite way to start the day. ☀️',
          'Sleepy wished every bed in the village could feel as snug as one of my cozy boxes!',
        ],
        [
          'The afternoon breeze gently sways my ribbons—almost making me want to nap like Sleepy. ☀️',
          'Then I think of friends dropping by to browse gifts, and I perk right back up!',
        ],
      ],
      choices: [
        {
          label: 'Did you find him a cloud pillow?',
          reply: [
            'I fluffed up my softest white tissue paper into a round puff and tied a gold bow on it! 🎁',
            'Sleepy hugged it and called it his "Limited-Edition Nap Cloud"—my heart melted!',
          ],
        },
        {
          label: 'Take a quick breather when you can!',
          reply: [
            'Thank you! Just hearing that recharges me better than a whole mug of warm cocoa! ✨',
            'If you catch me resting my chin on the counter, gently tap me and say good morning!',
          ],
        },
      ],
      farewellCloud: 'Morning cheer starts right here! ☀️',
    },
    {
      opening: [
        'White and Brown Chubby-Legs walked by saying I’d be a "Festive Boxing Champ" at Kung Fu (K)! 🥊',
        'I secretly tried a gentle "Ribbon Chop" behind the counter—and nearly tied my own paws!',
      ],
      openingVariants: [
        [
          'Such lively cheers drift over from the west Boxing Gym—I tap my paws right along to the beat. 🥊',
          'The Chubby-Legs duo said me wearing red gloves on a punching bag would be peak holiday special!',
        ],
        [
          'I thought Kung Fu (K) had to be fierce, yet Brown Chubby-Legs said gentleness is strong too. 🥊',
          'So wrapping every gift with full-hearted care counts as my own "Kindness Kung Fu," right?',
        ],
      ],
      choices: [
        {
          label: 'Totally! You’re the "Wrapping Grandmaster"!',
          reply: [
            'Haha, what a grand title! I’m engraving that right onto my little name badge! ✨',
            '"One fold, one tape, zero creases!" Bring me any tricky gift box you’ve got!',
          ],
        },
        {
          label: 'Careful not to ribbon-tie yourself for real!',
          reply: [
            'Funny story—last year I got so focused I accidentally tied my bow to the table leg! 😆',
            'Good thing the Chubby-Legs duo wandered past and gently untied me!',
          ],
        },
      ],
      farewellCloud: 'Kindness Wrapping Kung Fu mastered! 🥊',
    },
    {
      opening: [
        'Silly and Say my name did a playful shove by my stall and tumbled the whole box tower! 📦',
        'Good thing they were empty display boxes—those two rebuilt it like master block builders!',
      ],
      openingVariants: [
        [
          'Never a dull moment here—Silly and Say my name put on a free comedy show right out front! 📦',
          'When they nudged my gift tower crooked, both froze and apologized a million times.',
        ],
        [
          'Silly said my stacked boxes looked like a castle that needed a "super-tilted watchtower." 📦',
          'I laughed so hard! As long as nobody got bumped, boxes can always be stacked right back up!',
        ],
      ],
      choices: [
        {
          label: 'You’re the gentlest shopkeeper in town!',
          reply: [
            'Holiday spirit is all about patience and smiles! Plus they looked so cute tidying up. 🎄',
            'Afterward I gave them each a sparkly sticker for being such great helpers!',
          ],
        },
        {
          label: 'Let’s stack an even taller tower next time!',
          reply: [
            'Yes! Right up near the fairy lights—it’ll look like a dazzling holiday skyscraper! ✨',
            'Just keep the bottom row nice and steady so a breeze doesn’t turn it into dominoes!',
          ],
        },
      ],
      farewellCloud: 'Boxes stacked, smiles even brighter! 📦',
    },
    {
      opening: [
        'I made a huge "Double Gold Bow" gift box for Bride B and Groom B at the east Wedding Chapel! 💍',
        'Since I can’t leave the stall, could you carry this surprise under the floral arch for me?',
      ],
      openingVariants: [
        [
          'Bride B and Groom B look so sweet taking chapel photos—I wanted to send a special surprise! 💍',
          'Inside are two tiny glowing fairy lights, wishing them bright, sparkling days ahead!',
        ],
        [
          'It took a full half-hour to tie this double gold bow just right for Bride B and Groom B. 💍',
          'If they snap one photo holding it by the chapel camera, I’ll be over the moon!',
        ],
      ],
      choices: [
        {
          label: 'On it! "Holiday Express" heading out!',
          reply: [
            'Thank you so much! Tell them "Noel wishes you Valentine’s plus Christmas every day!" ✨',
            'Come back and tell me how big they smiled when they opened it!',
          ],
        },
        {
          label: 'Let’s tuck in a card signed by both of us!',
          reply: [
            'Lovely idea! Here’s a red-and-gold card—my note on the left, yours on the right! 🎄',
            'With both our wishes inside, this gift is truly one of a kind!',
          ],
        },
      ],
      farewellCloud: 'Blessings bound for the chapel! 💍',
    },
    {
      opening: [
        'ROSE and Velvet stopped by and called my red-and-gold wrap "pure holiday haute couture"! ✨',
        'Then Poppy popped two peach candies out of Snowy-Ears for me—today felt like a tiny party!',
      ],
      openingVariants: [
        [
          'Velvet suggested a "monochrome black-and-white box," and ROSE voted for extra pink sparkle! ✨',
          'Poppy nodded along handing out candies—my little stall nearly turned into a boutique!',
        ],
        [
          'Even staying here every day, I’m never lonely with ROSE, Velvet, and Poppy dropping by. ✨',
          'Each of them brings their own charm, making my stall glow ten times brighter!',
        ],
      ],
      choices: [
        {
          label: 'Your stall is the coziest hangout spot!',
          reply: [
            'All thanks to everyone bringing such cheerful energy! I just switch on the lights. 🎄',
            'And honestly, the fairy lights seem to twinkle a little extra whenever you visit!',
          ],
        },
        {
          label: 'You should launch that limited wrap line!',
          reply: [
            'Deal! Black-and-gold for Velvet, pink sparkle for ROSE, peach plaid for Poppy! 🎁',
            'What’s your favorite color? I’ll design a custom signature wrap just for you!',
          ],
        },
      ],
      farewellCloud: 'Friends stopping by: best gift ever! ✨',
    },
    {
      opening: [
        'The SW BBQ campfire scent is drifting over—sausage, butter corn, honey carrot, sweet potato! 🌭',
        'I’m sniffing the yummy breeze while daydreaming about the north trampoline and spinner!',
      ],
      openingVariants: [
        [
          'Smell those grilled sausages and honey carrots from the southwest? My tummy just rumbled! 🌭',
          'Plus hearing everyone laugh on the north seesaw makes me want to sneak over for one turn!',
        ],
        [
          'Rabbit Kingdom nights are pure magic: warm BBQ campfire on one side, fairy lights on the other. 🌭',
          'Butter corn in one paw, sweet potato in the other, watching the trampoline—perfection!',
        ],
      ],
      choices: [
        {
          label: 'I’ll bring you back a BBQ plate soon!',
          reply: [
            'Oh, you’re the absolute sweetest! Slightly crispy sausage and extra-buttery corn, please! ✨',
            'In return, I’ll save my prettiest tiny lantern to light your walk home tonight!',
          ],
        },
        {
          label: 'Next time I control you, playground tour!',
          reply: [
            'Promise! Trampoline first, seesaw second, then a cozy BBQ feast by the campfire! 🎄',
            'No matter how fun it gets, I’ll always hop right back to the stall to wait for you!',
          ],
        },
      ],
      farewellCloud: 'Yummy BBQ breeze drifting by! 🌭',
    },
  ],
};

export const BATCH9_LINES_ZH: Record<string, string[]> = {
  velvet: [
    '東南小屋張床好軟，我喺度冥想。',
    '唔好話我偷懶，我思考緊襯衫啫！',
    '跳彈床嗰陣，頸飾耳仔掃到好痕！',
    '粉紅兔頭細細粒，點解咁識揀位掃？',
    '喺半空忍笑忍到面都紅晒啦。',
    '輕輕盪鞦韆，頸飾晃下晃下好靚。',
    '著小黑裙去拳館，似唔似神秘女俠？',
    '頭先輕輕拍兩下沙包，幾似跳舞。',
    '唔可以出太大力，驚整皺條黑裙。',
    '兩位粗腳兔讚我出拳心境夠靜！',
    '黃昏坐鮮藍 Aygo 兜風最舒服。🚗',
    '大B定大B 2號揸車穩陣啲呢？',
    '鮮藍色車身配小黑裙，好似海報。',
    '想試下耳仔飛，但驚吹亂條頸飾。',
    '飛上天睇巨B，會唔會似手指公？',
    '頭先偷偷練咗「離地兩寸」起飛！',
    '同木咀兔喺碼頭靜靜坐足十分鐘。',
    '唔出聲都覺得好安心，真係難得。',
    '啲鴨仔竟然歪頭望我條粉紅頸飾！',
    '幫婚B結B睇花門，唔係我恨嫁呀！',
    '點可以見住佢哋影相有少少歪呢。',
    '見住婚B結B咁甜，我都忍唔住笑。',
    '黑裙配花籃單車，出奇地有型喎。🚲',
    '花裙兔插咗兩朵粉紅花襯我頸飾！',
    'ROSE 讚我今日係復古法式女神。',
    '想偷偷推我？我一轉身就避開啦！',
    '玩完轉轉盤隻腳軟，都要企筆直。',
    'Say my name 下次仲話要搵蠢蠢報仇。',
    '我冇特登去睇乖乖兔榮譽榜呀！',
    '順便幫白雪雪兔揀份白色小禮物啫。',
    '夜晚燈飾照落黑裙，有少少閃亮。✨',
    '其實我留咗份細細嘅禮物俾你。',
    '訓覺兔瞓到咁甜，我都想跟住攤。',
    '唔准爆我成日攬住大咕𠱸瞓覺呀！',
    '下晝陽光暖笠笠，耳仔都軟晒。',
    '喺我心入面，你都係滿分乖乖兔。',
    '想唔想一齊去花門下面影張相？',
    '轉彎唔好太急呀，我怕挨落你度。',
    '同你坐喺碼頭吹風，其實好自在。',
    '冷酷只係外表，對你就最溫柔。🖤',
  ],
  poppy: [
    '東北池邊班鴨仔又排隊望實個袋！',
    '佢哋一聞到紅蘿蔔曲奇就圍過嚟！',
    '快啲幫我做小白耳嘅零食保鑣啦！',
    '收埋咗一小包鴨仔專用無糖碎碎。',
    '盪鞦韆嗰陣要攬實小白耳先得！',
    '小白耳對粉紅耳仔迎風飄得好得意。',
    '同巨B玩搖搖板，差啲飛上雲端！',
    '同吊頸兔玩搖搖板，停喺正中間！',
    '開篷巴士頂層變身移動野餐茶會！',
    '黃昏蜜桃色天空，襯晒我條裙。🍑',
    '已經準備好有蓋嘅迷你糖果盒啦。',
    '鮮藍 Aygo 車尾箱塞滿三大籃零食！',
    '大B同大B 2號爭緊行邊條路近啲。',
    '帶咗冰涼涼嘅紅蘿蔔蜜桃汁俾司機。',
    '拳館門口開咗臨時零食補給站！🥊',
    'ROSE 話食粒糖即刻回復百分百！',
    '兩位粗腳兔想請我敲擂台開場鐘！',
    '臨瞓前幫啲糖跟顏色排隊好治癒。',
    '訓覺兔未拆包裝紙就已經瞓著咗！',
    '記得食完糖要乖乖刷牙先好瞓呀。',
    '耳仔飛上天，小白耳好似一齊轉！',
    '喺半空睇池邊，似塊七彩野餐布。',
    '花裙兔話我飛起似粒蜜桃小氣球！',
    '緊緊攬實個袋，唔係落彩虹糖雨！',
    '幫婚B結B綁咗十八袋粉紅喜糖！💒',
    '每袋喜糖都裝滿甜蜜祝福㗎！',
    '喜糖卡片畫咗一對細細嘅兔耳仔。',
    '自創絕招：功夫守護零食式！🥋',
    'Say my name 一見我擺甫士就投降！',
    '連木咀兔都俾我整到眨咗幾下眼。',
    '以後我哋係兔仔王國護糖雙俠！',
    '用三粒莓果糖換咗個金色蝴蝶結！',
    '小白耳變身聖誕限量版啦！🎁',
    '連小白耳個名都寫喺乖乖榜上面！',
    '聖誕兔話我行過就有陣糖果味。',
    '留返個巴士頭排靚位俾你坐呀！',
    '蠢蠢幫我跳舞，啲鴨仔照望個袋！',
    '有你陪我一齊數雲，最開心啦。',
    '明朝留咗粒清新薄荷糖俾自己。',
    '小白耳裝滿零食，亦裝滿開心！👜',
  ],
  noel: [
    '拎起支金色筆，更新乖乖兔榮譽榜！',
    '巨B驚整斷串燈，行過都會縮低頭。',
    '吊頸兔幫我執返跌落嘅小絲帶！',
    '木咀兔對住禮物盒默默行禮三分鐘！',
    '今日幫你加三粒最閃嘅金色星星！',
    '好想試下坐鮮藍 Aygo 兜個圈！🚗',
    '架藍車掛滿燈泡，就係雪橇 2.0！',
    '車頭一定要綁個超級大金蝴蝶結！',
    '大B 2號話切換做我就借車匙俾我！',
    '幻想緊開篷觀光巴士聖誕巡遊！🚌',
    '花裙兔話肯幫架巴士插滿鮮花！',
    '白雪雪兔負責喺街燈下伴舞呀！',
    '巡遊嗰陣記得叫「今日聖誕快樂」！',
    '好想知道耳仔直升機飛係咩感覺。',
    '我隻禮物耳仔轉起嚟會唔會沙沙響？',
    '喺半空睇攤檔，似唔似金色糖果？',
    '今朝第一位客人係可愛嘅訓覺兔！',
    '訓覺兔想買包住嘅白雲軟枕頭！',
    '用白色綿紙整咗個限定午睡雲俾佢。',
    '朝早抹乾淨啲禮物盒，心情最好。',
    '粗腳兔話我學功夫會係節日拳王！',
    '頭先偷偷練絲帶掌，差啲綁住自己。',
    '溫柔咁包禮物，都係愛心神功呀！',
    '蠢蠢同 Say my name 撞冧咗禮物塔！',
    '好彩全部係空盒，即刻砌返高啦！',
    '每人送粒貼紙，獎勵佢哋執手尾。',
    '幫婚B結B綁咗雙層金色蝴蝶結！💍',
    '大盒入面裝咗兩對發光小燈泡！',
    '祝婚B結B日日都係情人節加聖誕！',
    'ROSE 讚我啲禮物紙有高級定製感！',
    '黑裙兔提議出黑白極簡禮物盒！',
    '手袋兔塞咗兩粒蜜桃糖俾我食！',
    '朋友輪流嚟探班，一啲都唔孤單。',
    '聞到西南面 BBQ 烤香腸陣香啦！🌭',
    '仲有牛油粟米同蜜糖紅蘿蔔味添！',
    '守住攤檔，個肚仔忍唔住咕嚕響。',
    '好想偷偷去北面玩彈床同轉轉盤！',
    '下次切換做我，帶我去睇勻全村！',
    '玩完幾開心，我都會返嚟攤檔等你。',
    '見到你過嚟，啲小燈泡都特別閃！✨',
  ],
};

export const BATCH9_LINES_EN: Record<string, string[]> = {
  velvet: [
    'Hugging a pillow—call it deep meditation.',
    'Not slacking! Just planning tonight’s look.',
    'Trampoline hops make my charm tickle me!',
    'Those tiny pink ears always find my cheek.',
    'Giggled mid-air—hope nobody saw me!',
    'Gentle swings make my charm sway nicely.',
    'Little black dress at the gym: chic hero.',
    'Tapping the punching bag feels like dance.',
    'Can’t punch too hard—might wrinkle my dress!',
    'The Chubby-Legs duo praised my calm focus.',
    'Dusk rides in the blue Aygo feel so cozy. 🚗',
    'Big B or Big B #2—who drives smoother?',
    'Bright blue car plus black dress: iconic.',
    'Want to ear-fly, yet mind my necklace!',
    'Giant B must look tiny from up in the sky.',
    'Secretly practiced hovering two inches up!',
    'Ten quiet minutes on the pier with Muzui.',
    'Easy silence is the rarest kind of cozy.',
    'A duck just tilted its head at my charm!',
    'Checking the chapel arch—not being sappy!',
    'I simply cannot allow a crooked photo.',
    'Bride and Groom B are dazzlingly sweet.',
    'Black dress on a flower bike—so chic! 🚲',
    'Floral added two pink blooms for my charm.',
    'ROSE called me a vintage Parisian icon!',
    'Nice try shoving—I spun right out of it!',
    'Dizzy off the spinner, still standing tall.',
    'Say my name wants a rematch with Silly.',
    'I didn’t peek at the Honor Roll! ...Maybe.',
    'Just picking a tiny white gift for Snowy.',
    'Fairy lights make my black dress shimmer. ✨',
    'I tucked away one tiny surprise for you.',
    'Sleepy makes napping look way too tempting.',
    'Don’t tell anyone I hug plushies to sleep!',
    'Warm afternoon sun melts my cool pose.',
    'You definitely top the Honor Roll to me.',
    'Want to snap a quick photo under the arch?',
    'Cool outside, softest heart just for you. 🖤',
  ],
  poppy: [
    'The NE pond ducks are eyeing my bag again!',
    'One whiff of carrot cookies and they march!',
    'Be my official Snowy-Ears snack bodyguard!',
    'I keep duck-safe crumbs in a side pocket.',
    'Always tuck Snowy-Ears snug on the swings!',
    'Snowy-Ears’ pink ears flutter in the wind.',
    'Giant B launched me high on the seesaw!',
    'Mini B and I balanced dead-center!',
    'Tour-bus top deck: tea party on wheels!',
    'Peach dusk sky matches my dress today. 🍑',
    'Snap-lid candy tin packed—no rolling drops!',
    'Three picnic baskets fit in the blue Aygo!',
    'Big B and Big B #2 are debating the route.',
    'Packed chilled carrot-peach juice for us!',
    'Pop-up snack bar open at the Boxing Gym! 🥊',
    'ROSE says one candy restores full energy!',
    'The Chubby-Legs duo love my bike chime!',
    'Sorting candies by color before bedtime.',
    'Sleepy dozed off before unwrapping a sweet!',
    'Always brush your teeth after candy time!',
    'Snowy-Ears helps me spin when ear-flying!',
    'The pond looks like a picnic cloth above.',
    'Floral says I fly like a peach balloon!',
    'Hugging my bag tight—no candy rain today!',
    'Eighteen pink-ribboned wedding favor bags! 💒',
    'Every favor bag holds a sweet wish inside.',
    'Doodled tiny bunny ears on every gift tag!',
    'New move: Kung Fu Guard the Cookie Bag! 🥋',
    'Say my name surrendered to my silly stance!',
    'Even calm Muzui blinked at my cookie pose.',
    'Traded three berry candies for a gold bow!',
    'Limited-edition holiday Snowy-Ears! 🎁',
    'Even Snowy-Ears made the Honor Roll list!',
    'Noel says I smell like sweet berry drops.',
    'Silly danced—the ducks still watched my bag!',
    'Snowy-Ears holds snacks and happy memories! 👜',
  ],
  noel: [
    'Gold pen ready for the Honor Roll! 📜',
    'Giant B always ducks under my lights.',
    'Mini B picks up every ribbon I drop!',
    'Muzui saluted a gift box for three minutes!',
    'Adding three sparkly stars just for you!',
    'Dreaming of riding the bright blue Aygo! 🚗',
    'Fairy lights on the Aygo: Sleigh 2.0!',
    'It definitely needs a giant hood gold bow!',
    'Big B #2 promised to lend me the keys!',
    'Imagining a tour-bus Christmas parade! 🚌',
    'Floral offered to cover the bus in blooms!',
    'Snowy promised to dance under the lamps!',
    'Wonder what ear-helicopter flying feels like?',
    'Will my wrapped ear rustle as it spins?',
    'Does my stall look like glowing candy above?',
    'Sleepy was my very first visitor today!',
    'He asked for a gift-wrapped cloud pillow!',
    'Made him a tissue-paper nap cloud with a bow.',
    'Dusting gift boxes starts the morning bright.',
    'Festive Boxing Champ? What a fun title!',
    'Nearly tied my own paws practicing Kung Fu!',
    'Wrapping with care is Kindness Kung Fu!',
    'Silly and Say my name tumbled my box tower!',
    'Empty display boxes—right back up they go!',
    'Sparkly stickers for tidying up so fast!',
    'Double gold bow for Bride and Groom B! 💍',
    'Two glowing mini lights tucked right inside!',
    'ROSE called my wrap holiday haute couture!',
    'Velvet suggested a monochrome gift box!',
    'Poppy slipped me two sweet peach candies!',
    'Never lonely with friends visiting the stall.',
    'Smell those SW BBQ sausages drifting over! 🌭',
    'Butter corn and honey carrots—my tummy growls!',
    'Daydreaming of the trampoline and spinner!',
    'Switch to me sometime for a village tour!',
    'My fairy lights twinkle extra for you! ✨',
  ],
};
