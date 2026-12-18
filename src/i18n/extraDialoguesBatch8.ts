import type { DialogueScript } from './dialogues';

export const BATCH8_DIALOGUES_ZH: Record<string, DialogueScript[]> = {
  ribbonTan: [
    {
      opening: [
        '今朝天未光我就去咗北面遊樂場跳彈床，練緊粗腳門嘅「輕功落地」。🤸',
        '雙腳踩落彈床唔出聲，先至算真正掌控到自己嘅重心㗎。',
      ],
      openingVariants: [
        [
          '你試過清晨喺彈床上面紮馬未呀？微風吹過隻耳仔好爽㗎！🤸',
          '頭先同白色粗腳兔練咗陣，點知蠢蠢一彈上嚟差啲撞甩我條頸帶。',
        ],
        [
          '好多兔仔以為彈床淨係用嚟玩，其實佢係練下盤平衡嘅寶地。🤸',
          '唔好睇我條薄荷綠波點頸帶細細條，跳到半空佢都會幫我測風向！',
        ],
      ],
      choices: [
        {
          label: '我同你一齊跳，試下輕功！',
          reply: [
            '好有膽識！記住口訣：吸氣升空、耳仔放鬆、落腳似棉花糖！✨',
            '嘩，你落地真係零聲音喎，睇嚟粗腳門又要多一個天才弟子啦！',
          ],
        },
        {
          label: '蠢蠢頭先有冇跌親呀？',
          reply: [
            '冇事呀，佢彈落彈床再轉咗兩個圈，仲以為自己練緊新招。😆',
            '不過睇見佢笑到見牙唔見眼，我同白色粗腳兔都跟住破功笑咗。',
          ],
        },
      ],
      farewellCloud: '輕功落地，心似棉花糖！🤸',
    },
    {
      opening: [
        '今日西面拳館個擂台唔打架，我開咗一場「靜心呼吸茶會」。🍵',
        '其實唔使成日出拳踢腳，靜靜哋坐喺軟墊度抖返口氣，都係功夫。',
      ],
      openingVariants: [
        [
          '頭先我鋪好塊擂台墊，諗住叫大家入拳館打坐，結果訓覺兔秒速瞓著。🍵',
          '連白雪雪兔都話，呢度嘅寧靜氣場比小屋張床仲易入眠呀。',
        ],
        [
          '行過西面拳館係咪覺得今日特別靜呢？因為我將佢變咗做午休道場。🍵',
          '連平時掛喺度嘅沙包我都放佢半日假，等佢唔使成日捱打啦。',
        ],
      ],
      choices: [
        {
          label: '留個位俾我坐埋一份！',
          reply: [
            '梗係好啦！擂台正中間最通風，坐低跟住我一吸一呼。🌿',
            '唔使擔心訓覺兔嘅鼻鼾聲，你當佢係大自然嘅白噪音就啱㗎啦！',
          ],
        },
        {
          label: '掌門人你唔會坐到瞓著呀嘛？',
          reply: [
            '咳咳……師父合埋眼係「內觀修煉」，絕對唔係恰眼瞓！😌',
            '不過如果陣間你聽到我輕輕打呼嚕，唔好搖醒我，幫我蓋條毛巾啦。',
          ],
        },
      ],
      farewellCloud: '擂台靜坐，抖氣都係功。🍵',
    },
    {
      opening: [
        '啱啱企喺鴨仔池碼頭望住塊水面，平靜到好似一塊大鏡咁。🦆',
        '我想教啲鴨仔點樣心如止水，點知佢哋淨係問我有冇麵包碎。',
      ],
      openingVariants: [
        [
          '你有冇試過企喺碼頭邊數自己嘅倒影？我就日日都嚟照下條頸帶。🦆',
          '頭先吊頸兔行過唔小心濺起啲水花，結果我哋兩個一齊笑咗好耐。',
        ],
        [
          '鴨仔池係全村最考驗定力嘅地方——望住啲水波紋，時間好似慢咗。🦆',
          '雖然啲鴨仔依然唔肯報名我個太極班，但佢哋游水嘅姿態好優雅。',
        ],
      ],
      choices: [
        {
          label: '啲鴨仔係咪好難捉摸？',
          reply: [
            '何止難捉摸，佢哋直頭係隱世高人——永遠只喺自己開心嘅時候游過嚟。🦆',
            '或者我應該唔好教佢哋功夫，改為向佢哋學下點樣無憂無慮咁飄！',
          ],
        },
        {
          label: '一齊喺碼頭吹陣風好冇？',
          reply: [
            '正合我意！呢度嘅風帶少少水氣，吹到我啲焦糖色毛毛好舒服。🌊',
            '唔使急住講嘢，靜靜哋聽住鴨仔「呱呱」聲都好治癒㗎。',
          ],
        },
      ],
      farewellCloud: '水面平靜，鴨仔最自在。🦆',
    },
    {
      opening: [
        '唔好笑我呀，我頭先偷偷地去試玩北面遊樂場條粉紅滑梯。🛝',
        '我想研究點樣以最從容嘅掌門人姿態瀡落嚟，結果「咻」一聲衝過龍！',
      ],
      openingVariants: [
        [
          '粉紅滑梯嘅坡度其實好講究，瀡落去嗰陣要靠雙腳微微收力先停得穩。🛝',
          '頭先巨B喺隔離幫我計時，連黑裙兔都忍唔住偷笑咗一聲！',
        ],
        [
          '習武之人要勇於面對任何挑戰——包括一條又滑又粉紅嘅長滑梯。🛝',
          '最緊要係瀡到底嗰陣表情要淡定，假裝一切盡在掌握之中。',
        ],
      ],
      choices: [
        {
          label: '掌門人，你瀡嗰陣有冇叫呀？',
          reply: [
            '我叫嗰聲「呀——」其實係粗腳門嘅提氣戰吼，唔係驚！😆',
            '唔信你陣間自己瀡一次，睇下你忍唔忍得住唔「咻」出聲！',
          ],
        },
        {
          label: '聽落好好玩，一齊再去瀡！',
          reply: [
            '好呀！今次我哋比賽邊個落地嘅時候擺嘅姿勢最似大俠！✨',
            '不過記得唔好瀡太快，陣間吹亂晒我條薄荷綠波點頸帶就唔型啦。',
          ],
        },
      ],
      farewellCloud: '粉紅滑梯，瀡出大俠風範！🛝',
    },
    {
      opening: [
        '人人都鐘意鬥踩單車快，我就鐘意喺陽光廣場練「花籃單車慢踩法」。🚲',
        '踩得越慢而架車唔會跌，代表你嘅核心力量越強大呀！',
      ],
      openingVariants: [
        [
          '頭先借咗架花籃單車喺廣場練平衡，手袋兔企喺隔離幫我打氣。🚲',
          '我用足三分鐘先踩到十步距離，啲花瓣喺個籃度都冇震跌一塊！',
        ],
        [
          '你想唔想見識下粗腳門最新研發嘅「龜速單車修行」？🚲',
          '其實踩慢啲仲有個好處——可以清楚睇到廣場上面每隻兔仔嘅笑臉。',
        ],
      ],
      choices: [
        {
          label: '我同你比賽邊個踩得最慢！',
          reply: [
            '接戰！規矩係雙腳唔准掂地，誰先出界或者加速就當輸！🚲',
            '輸嗰個要負責幫對方去 BBQ 爐拎條暖笠笠嘅蜜糖紅蘿蔔喎。',
          ],
        },
        {
          label: '你係咪怕踩太快吹亂條頸帶？',
          reply: [
            '哈哈，被你一眼睇穿咗！呢條薄荷綠絲帶係我全身唯一嘅裝備。🎀',
            '保持優雅慢速，既可以修心，又可以確保蝴蝶結紋風不動嘛！',
          ],
        },
      ],
      farewellCloud: '慢踩單車，風景更入心。🚲',
    },
    {
      opening: [
        '頭先結B同婚B請我去東面婚禮教堂，教佢哋點樣行紅地氈先唔會緊張。💒',
        '我話佢哋知，只要跟住我練功嘅「沉肩墜肘步」，保證穩如泰山！',
      ],
      openingVariants: [
        [
          '東面教堂條紅地氈又長又軟，行上去嗰陣特別容易唔小心行太快。💒',
          '頭先花裙兔喺兩邊灑花瓣，我示範咗一次慢動作進場，大家拍爛手掌！',
        ],
        [
          '雖然我係武林中人，但行過教堂個花門嗰陣，心情都會變得好溫柔。💒',
          '結B一開始緊張到同手同腳，練咗三次呼吸之後即刻自然返晒。',
        ],
      ],
      choices: [
        {
          label: '掌門人你做埋婚禮儀態顧問？',
          reply: [
            '哈哈，其實行紅地氈同上擂台好似——最重要都係望住對面最信任嘅人。✨',
            '不過婚禮唔使出拳，只需要記住對住部影相機笑到最甜就得啦！',
          ],
        },
        {
          label: '有冇喺花門下面影返張合照？',
          reply: [
            '有呀！白色粗腳兔本來想喺後面踢飛腳，好彩俾我及時拉住佢。📸',
            '最後我哋個個企到筆直，張相睇落似足一班超乖嘅伴郎團！',
          ],
        },
      ],
      farewellCloud: '紅地氈上，步步都係祝福。💒',
    },
    {
      opening: [
        '頭先行過聖誕禮物檔，聖誕兔望住我條薄荷綠波點頸帶讚不絕口。🎁',
        '佢仲話要同我交換「蝴蝶結秘笈」，我用功夫結換佢個聖誕禮物結！',
      ],
      openingVariants: [
        [
          '聖誕兔真係全村最識綁絲帶嘅高手，佢三兩下手勢就包好個大盒。🎁',
          '我請教佢點樣令蝴蝶結全日都咁挺身，佢話秘訣係加少少「節日魔法」。',
        ],
        [
          '今日同聖誕兔喺檔口傾咗好耐偈，原來我哋兩個都係絲帶愛好者。🎁',
          '佢仲送咗一小截金色絲帶俾我，話可以喺特別日子綁喺耳仔度。',
        ],
      ],
      choices: [
        {
          label: '你想唔想試下換條新色頸帶？',
          reply: [
            '哎呀，唔換啦！呢條薄荷綠波點係我同焦糖毛毛嘅黃金配搭。🎀',
            '不過過時過節，我都可以考慮喺條絲帶上面夾粒細細粒嘅星星！',
          ],
        },
        {
          label: '聖誕兔有冇想學兩招粗腳拳？',
          reply: [
            '有呀！佢話學識馬步之後，搬一大疊聖誕禮物盒會穩陣好多。🎁',
            '我已經約咗佢聽朝喺檔口隔離上堂「禮物搬運基礎課」啦！',
          ],
        },
      ],
      farewellCloud: '絲帶結緣，心意最珍貴。🎁',
    },
    {
      opening: [
        '唔好以為做掌門人就要日操夜操，西面小屋張床其實係我嘅秘密基地。🛏️',
        '每日下午瞓足二十分鐘午覺，下晝出拳嘅精氣神會即刻翻倍㗎！',
      ],
      openingVariants: [
        [
          '頭先返西面小屋抖一陣，撞到木咀兔擘大對眼望住個天花板發呆。🛏️',
          '我問佢諗緊咩，佢諗咗半分鐘先話自己數緊有幾多隻棉花糖飄過。',
        ],
        [
          '西面小屋離拳館最近，練完功行幾步就可以攤喺張軟綿綿嘅床度。🛏️',
          '太陽從窗口斜斜哋照入嚟，暖到連我對粗腳掌都忍唔住伸直晒。',
        ],
      ],
      choices: [
        {
          label: '你午睡會唔會除低條頸帶？',
          reply: [
            '唔會呀，只係會輕輕拉鬆少少個結，等自己訓得再舒服啲。🎀',
            '一醒返即刻一拉「啪」一聲整理好，三秒鐘恢復掌門人威嚴！',
          ],
        },
        {
          label: '我都覺得而家有啲眼瞓呀……',
          reply: [
            '咁就要聽師父話，千祈唔好死頂！去小屋張床度躺返十分鐘啦。🛏️',
            '休息唔係偷懶，係為咗儲夠力氣繼續同大家喺王國玩得更開心！',
          ],
        },
      ],
      farewellCloud: '充夠電先，再練好功夫。🛏️',
    },
    {
      opening: [
        '黃昏去西南面 BBQ 營火烤蜜糖紅蘿蔔，係我每日最期待嘅耐性訓練。🥕',
        '火太猛會燶，太急反轉又唔夠入味，要慢慢掃蜜糖先至會閃令令！',
      ],
      openingVariants: [
        [
          '頭先喺營火邊幫大B同大B 2號一齊睇火，陣牛油粟米香飄到成條街都係。🌽',
          '大B 2號每十秒就問一次熟未，睇嚟佢仲要多啲上我嘅定力課！',
        ],
        [
          'BBQ 營火嘅火光跳下跳下，睇住佢就覺得成日嘅疲勞都融化晒。🥕',
          '我仲順便烤咗幾條香腸同紅蘿蔔，準備分俾陣間行過嘅朋友食。',
        ],
      ],
      choices: [
        {
          label: '掌門人烤嘅紅蘿蔔一定好甜！',
          reply: [
            '呢支用咗「左右均勻旋轉功」烤足五分鐘，外面微脆裡面多汁！🥕',
            '第一啖梗係俾你試下先啦，記住吹凍少少，唔好辣親條脷呀！',
          ],
        },
        {
          label: '我幫你一齊掃蜜糖同牛油！',
          reply: [
            '太好啦！你負責幫粟米掃牛油，我負責睇實啲紅蘿蔔嘅火候。🌽',
            '兩隻兔仔拍住上，連營火都燒得特別暖、特別有默契呀！',
          ],
        },
      ],
      farewellCloud: '慢火細烤，甜味自然嚟。🥕',
    },
    {
      opening: [
        '夜晚街燈著晒之後，我偶爾會用耳仔直升機飛上半空巡下村。🚁',
        '由高空望落去，成個兔兔王國暖笠笠咁發光，覺得自己要好好守護呢度。',
      ],
      openingVariants: [
        [
          '頭先喺半空練習空中收功，見到 Say my name 同 ROSE 喺下面吹風。🚁',
          '其實按 F 飛上天唔止好玩，換個角度睇世界，好多煩惱會變到好細粒。',
        ],
        [
          '雖然我平時腳踏實地，但夜晚用耳仔飛過廣場上空，感覺真係好自由。🚁',
          '我仲特別小心避開聖誕檔口啲串燈，唔好唔小心撞到佢哋晃來晃去。',
        ],
      ],
      choices: [
        {
          label: '一齊飛上天睇下夜景好冇？',
          reply: [
            '好主意！記得雙耳用力轉動，跟實我條薄荷綠絲帶嘅方向飛！✨',
            '飛到教堂頂樓附近，可以將成個鴨仔池嘅倒影一次過收晒入眼底！',
          ],
        },
        {
          label: '耳仔飛會唔會同練功夫撞到？',
          reply: [
            '唔會㗎！地上出拳叫武藝，天上飛翔叫逍遙，兩樣合埋先係完美！🥋',
            '最緊要係落地之前收一收勢，唔好唔小心一屁股坐落人哋草地。',
          ],
        },
      ],
      farewellCloud: '晚風巡村，守護每盞燈。🚁',
    },
  ],
  shaggy: [
    {
      opening: [
        '你知唔知點解我每日都要比大家早起三個鐘？因為要梳順我成身嘅長毛。🪮',
        '從頭頂梳到腳掌，仲要順便整理好我隻招牌垂右耳，一啲都唔馬虎㗎！',
      ],
      openingVariants: [
        [
          '今朝喺東北小屋對住塊鏡梳毛，花裙兔行過仲以為我拍緊洗頭水廣告。🪮',
          '連白雪雪兔都摸咗我一吓，話我啲毛軟到似啱啱出爐嘅雲朵！',
        ],
        [
          '打理一頭優雅嘅長毛係一種藝術——梳太大力會打結，太輕又唔夠蓬鬆。🪮',
          '最後再將我個深藍白格仔蝴蝶結綁到正中，今日嘅主角就正式誕生！',
        ],
      ],
      choices: [
        {
          label: '俾我摸一下，睇下有幾軟！',
          reply: [
            '只准輕輕摸三秒鐘呀，唔好整亂我三個鐘嘅心血結晶！✨',
            '點呀？係咪覺得成個人即刻治癒晒？記住，呢個係限量版兔仔手感！',
          ],
        },
        {
          label: '三個鐘咁耐，你唔會悶呀嘛？',
          reply: [
            '點會悶呢！我一路梳毛一路喺腦入面哼新歌，時間好快就過。🎵',
            '有時仲會對住塊鏡練習微笑角度，確保邊一面影過嚟都咁上鏡！',
          ],
        },
      ],
      farewellCloud: '毛毛蓬鬆，今日又係主角。🪮',
    },
    {
      opening: [
        '噓——行細聲啲，我頭先喺西南面 BBQ 營火邊偷偷作緊一首新歌。🎵',
        '你聽唔聽到烤腸「滋滋」聲同棉花糖融化嘅聲音？佢哋係我嘅節拍器！',
      ],
      openingVariants: [
        [
          '唔好周圍講呀，其實我本筆記簿入面寫滿晒喺營火邊作嘅浪漫情歌。🎵',
          '頭先手袋兔行過好似聽到兩句副歌，搞到我塊面差啲紅到似營火！',
        ],
        [
          '黃昏嘅 BBQ 區最有靈感——少少炭火香、少少微風，仲有滿天彩霞。🎵',
          '呢首歌暫時叫《微風與格仔蝴蝶結》，聽落係咪已經好有畫面感？',
        ],
      ],
      choices: [
        {
          label: '哼兩句俾我聽下啦！',
          reply: [
            '咳咳……「啦啦啦～晚風輕輕吹過垂右耳，棉花糖甜過你微笑～」🎵',
            '點呀，有冇啲心跳加速嘅感覺？不過而家只係 demo，唔准笑我！',
          ],
        },
        {
          label: '你啲歌係咪成日寫嘢食？',
          reply: [
            '哎呀，肚餓嘅時候靈感特別容易飄去蜜糖紅蘿蔔同牛油粟米度嘛！😆',
            '其實用美食寫歌都好浪漫㗎，代表我想同最鍾意嘅人一齊食好嘢！',
          ],
        },
      ],
      farewellCloud: '營火微風，藏住我首新歌。🎵',
    },
    {
      opening: [
        '頭先我去北面遊樂場玩彈床，幻想緊自己喺半空拍緊慢動作 MV。🎬',
        '每一次跳起，我隻垂右耳同格仔蝴蝶結都會隨風飄起，畫面簡直滿分！',
      ],
      openingVariants: [
        [
          '你試過喺彈床最高點張開雙手未？嗰一秒真係覺得全場焦點都喺我度。🎬',
          '唯一美中不足係蠢蠢突然喺隔離彈到好高，仲對住我做鬼臉搶鏡！',
        ],
        [
          '雖然我平時行路慢慢咁好斯文，但偶爾上彈床跳兩下都幾解壓。🎬',
          '不過一落地我就要即刻甩甩頭，唔好俾啲長毛遮住我迷人嘅雙眼！',
        ],
      ],
      choices: [
        {
          label: '我幫你喺下面配浪漫 BGM！',
          reply: [
            '太懂我啦！我要啲溫柔嘅結他聲，等我跳起嗰陣更有電影感。🎸',
            '準備好未？三、二、一——跳！記得捕捉我最瀟灑嘅落地姿勢！',
          ],
        },
        {
          label: '蠢蠢搶鏡嗰陣肯定好好笑！',
          reply: [
            '老實講，我喺半空見到佢個搞笑樣，自己都忍唔住破功笑咗出聲。😆',
            '結果原本嘅深情 MV 變成咗喜劇片，不過同朋友一齊開心仲重要啦！',
          ],
        },
      ],
      farewellCloud: '半空慢鏡，垂耳飄呀飄。🎬',
    },
    {
      opening: [
        '頭先坐大B揸嗰架鮮藍色 Toyota Aygo 兜風，我即刻入咗戲。🚗',
        '挨喺車窗邊望住啲樹影閃過，腦入面自動播起咗日落公路主題曲！',
      ],
      openingVariants: [
        [
          '架藍色 Aygo 細細架但好舒服，坐喺隔離位吹住陣微風好寫意。🚗',
          '我叫大B揸慢少少，因為揸太快我隻垂右耳會向後吹到似隻飛機翼！',
        ],
        [
          '陽光灑喺藍色車身上面閃閃發亮，簡直係最適合拍片尾彩蛋嘅道具。🚗',
          '雖然我成隻兔咁大隻，坐入去前座要縮一縮對長腳，但依然好優雅！',
        ],
      ],
      choices: [
        {
          label: '下次兜風預埋我坐後座！',
          reply: [
            '梗係預埋你！你可以負責幫我哋點歌，我負責望住窗外擺 pose。🚗',
            '最好係黃昏時候出發，由廣場慢慢兜去鴨仔池，睇住街燈一盞盞著！',
          ],
        },
        {
          label: '大B有冇笑你咁有戲？',
          reply: [
            '佢一啲都冇笑我，仲好配合咁特登揀咗條最多花瓣嘅路慢慢揸！💛',
            '大B真係全村最溫柔嘅司機，同佢坐車特別有安全感。',
          ],
        },
      ],
      farewellCloud: '藍色小車，載住公路浪漫。🚗',
    },
    {
      opening: [
        '頭先唔小心行入西面拳館，見到白色粗腳兔同啡色粗腳兔練緊對打。🥊',
        '我為咗避開陣拳風、保護我啲剛梳好嘅長毛，結果跳咗一段華爾滋出嚟！',
      ],
      openingVariants: [
        [
          '拳館嗰度好熱血呀，不過我啲毛太長，打沙包肯定會搞到成頭亂晒。🥊',
          '頭先啡色粗腳兔仲問我要唔要學兩招，我話我已經掌握咗「優雅閃避術」！',
        ],
        [
          '喺拳館擂台隔離，我都一樣可以保持我嘅紳士風度同格仔蝴蝶結！🥊',
          '佢哋兩兄弟出拳「呼呼」聲，我就喺旁邊幫佢哋打拍子同拍手掌。',
        ],
      ],
      choices: [
        {
          label: '「優雅閃避術」聽落好勁喎！',
          reply: [
            '秘訣就係向左轉半圈、撥一撥毛、再拋出一個從容嘅眼神！✨',
            '雖然完全冇攻擊力，但係喺氣勢同美感方面，我係絕對滿分㗎！',
          ],
        },
        {
          label: '你其實係驚整亂個髮型啦！',
          reply: [
            '被你拆穿咗！三個鐘梳返嚟嘅毛毛，點可以輕易俾一陣拳風破壞！😤',
            '不過如果有人需要幫手遞毛巾同加油，我一定第一個衝入拳館！',
          ],
        },
      ],
      farewellCloud: '閃避都要優雅，毛不能亂。🥊',
    },
    {
      opening: [
        '我要正式投訴！頭先行過聖誕禮物檔，聖誕兔竟然攞條大絲帶想包起我！🎁',
        '佢話企喺度唔郁嘅時候，我睇落似足一隻特大號毛公仔啤啤熊獎品！',
      ],
      openingVariants: [
        [
          '連聖誕兔都差啲搞錯我係大熊仔，仲問我要唔要幫我貼張「限量禮物」貼紙。🎁',
          '隔離隻吊頸兔喺度忍笑忍到成個人震晒，真係激死我呢隻帥氣大兔！',
        ],
        [
          '我企喺聖誕禮物檔前面純粹係想欣賞串燈，點知俾人當成櫥窗大啤啤熊。🎁',
          '我隻垂右耳咁長、條尾又圓又白，究竟邊一忽似熊仔呀？！',
        ],
      ],
      choices: [
        {
          label: '因為你真係好可愛好好攬嘛！',
          reply: [
            '哼……聽到你咁講，我條氣即刻順咗一半啦。🎀',
            '好啦好啦，下次如果你想搵隻兔仔攬下，唔使去禮物檔抽獎，直接搵我！',
          ],
        },
        {
          label: '聖誕兔肯定係想幫你加靚絲帶！',
          reply: [
            '其實佢揀嗰條金色絲帶，配我個深藍白格仔蝴蝶結又幾襯喎。✨',
            '不過前提係佢要大聲承認我係「兔兔界大明星 ROSE」，唔係啤啤熊！',
          ],
        },
      ],
      farewellCloud: '我係大兔 ROSE，唔係大熊！🎁',
    },
    {
      opening: [
        '頭先唔應該逞強去玩北面遊樂場個轉轉盤，而家成個世界仲轉緊圈……🌀',
        '不過我冇頭暈㗎！我只係提前進入咗「滿天星光閃爍」嘅電影濾鏡模式！',
      ],
      openingVariants: [
        [
          '轉轉盤嘅離心力實在太誇張，我條深藍白格仔蝴蝶結差啲轉咗去背後！🌀',
          '黑裙兔喺隔離望住我行路左搖右擺，笑到連平時嘅冷酷形象都冇埋。',
        ],
        [
          '本來諗住喺轉轉盤上面同搖搖板隔離拍段旋轉鏡頭，點知轉得太快啦。🌀',
          '而家望住你，你頭頂好似有三隻可愛嘅小星星圍住轉緊咁呀！',
        ],
      ],
      choices: [
        {
          label: '坐低飲啖水，抖返順條氣先！',
          reply: [
            '多謝你咁細心……扶住我隻毛茸茸嘅手，感覺個地球終於停返落嚟。💛',
            '下次我都係乖乖地坐搖搖板算啦，起碼可以慢慢一上一下咁傾偈！',
          ],
        },
        {
          label: '你咁樣都幾有喜劇主角 feel 喎！',
          reply: [
            '喂！我行嘅明明係溫柔浪漫路線，點可以變成暈陀陀喜劇角色呀！😆',
            '不過如果你睇得咁開心，偶爾幫你客串一次搞笑主角都唔係唔得嘅。',
          ],
        },
      ],
      farewellCloud: '轉轉盤好暈，星星轉不停。🌀',
    },
    {
      opening: [
        '黃昏搭開篷觀光巴士頂層，係我舉辦「迷你日落演唱會」嘅秘密場地。🚌',
        '車一開動，晚風吹過耳邊，我輕輕哼起情歌，連巨B都跟住點頭打拍子！',
      ],
      openingVariants: [
        [
          '頭先喺開篷巴士上層遇到婚B同結B，我即興送咗首甜蜜小調俾佢哋。🚌',
          '佢哋聽完即刻拍手，話遲啲教堂影紀念相嗰陣一定要請我做駐唱嘉賓！',
        ],
        [
          '坐喺巴士頂層迎住黃昏嘅金光，覺得自己真係開緊全國巡迴演出咁。🚌',
          '雖然觀眾暫時得幾隻行過嘅兔仔同幾朵雲，但我依然唱到好投入㗎！',
        ],
      ],
      choices: [
        {
          label: '我要預訂下次巴士頭等飛！',
          reply: [
            'VIP 座位已經為你留好啦，免費入場，仲附送我嘅專屬微笑一個！🎟️',
            '你可以隨便點歌，無論係輕快民謠定係深情情歌，ROSE 都奉陪到底！',
          ],
        },
        {
          label: '陣風吹埋嚟，聽唔聽得清你唱呀？',
          reply: [
            '哈哈，有一半歌詞應該俾陣風帶走咗去鴨仔池，送俾啲鴨仔聽啦！🎵',
            '不過浪漫嘅嘢唔使字字聽清，感受到嗰份溫柔嘅旋律就夠㗎啦！',
          ],
        },
      ],
      farewellCloud: '巴士頂層，唱俾晚風聽。🚌',
    },
    {
      opening: [
        '夜晚坐喺東南小屋盞暖燈下面寫新歌，點知卡咗關——搵唔到啱嘅押韻！🕯️',
        '我想寫「格仔蝴蝶結」同「烤棉花糖」，點知諗咗半個鐘都接唔落去。',
      ],
      openingVariants: [
        [
          '創作人嘅煩惱你明唔明呀？頭先喺東南小屋張床邊問木咀兔有咩靈感。🕯️',
          '佢望住我隻垂右耳諗咗好耐，最後講咗一句「好似一塊大餅乾」，唉！',
        ],
        [
          '夜晚嘅東南小屋好寧靜，連訓覺兔都已經喺隔離攬住個枕頭發緊甜夢。🕯️',
          '我唔想吵醒佢，只好對住張寫字紙輕輕咬住支筆，等靈感之神降臨。',
        ],
      ],
      choices: [
        {
          label: '不如寫「同你一齊最甜蜜」？',
          reply: [
            '嘩！！呢句又簡單又直接，即刻令成首歌嘅感覺暖晒出嚟！✨',
            '我決定將你嘅名寫喺「特別鳴謝作詞人」嗰一欄，唔准推辭呀！',
          ],
        },
        {
          label: '卡關就唔好夾硬諗，出去散下步！',
          reply: [
            '講得啱！或者行出去廣場睇下街燈、吹下夜風，靈感就會自己飛過嚟。🌙',
            '陪我行一圈好冇？同你傾偈往往比對住張白紙有用十倍㗎！',
          ],
        },
      ],
      farewellCloud: '燈下寫歌，靈感等你俾。🕯️',
    },
    {
      opening: [
        '頭先喺陽光廣場，Say my name 輕輕推咗我一吓，我即刻戲精上身！🎭',
        '我轉咗兩個圈先慢慢單膝跪地，仲講咗句「哎呀，我嘅心俾陣風撞歪咗」！',
      ],
      openingVariants: [
        [
          '唔好睇我大隻，其實我內心係個好鍾意演浪漫喜劇嘅文藝大兔。🎭',
          '頭先大B 2號喺廣場輕輕拍我一吓，我差啲順勢表演一個慢動作暈低！',
        ],
        [
          '陽光咁好，喺廣場上面點可以唔製造少少戲劇性嘅瞬間呢？🎭',
          '就算只係俾朋友玩耍咁輕輕推一吓，都要交足一百分嘅表情同動作！',
        ],
      ],
      choices: [
        {
          label: '（輕輕推你一吓）試下你反應！',
          reply: [
            '呀——！呢股溫柔嘅衝擊力，竟然令我隻垂右耳都輕輕晃咗三下！🌹',
            '哈哈，俾你逗笑咗添！好彩廣場塊草地夠軟，跌落去都唔怕痛！',
          ],
        },
        {
          label: '全村最佳男主角非你莫屬！',
          reply: [
            '多謝各位評審！我要多謝我個格仔蝴蝶結、我把梳，仲有最捧場嘅你！🏆',
            '如果你得閒，隨時都可以過嚟同我對戲，保證場場都咁好笑！',
          ],
        },
      ],
      farewellCloud: '廣場對戲，場場都係好戲！🎭',
    },
  ],
  heartie: [
    {
      opening: [
        '早晨呀！我啱啱完成咗今日第一轉「村莊代客泊車」巡邏任務！🅿️',
        '頭先見到架鮮藍色 Toyota Aygo 俾人隨手泊咗喺北面遊樂場門口，我幫佢揸返入停車場啦。',
      ],
      openingVariants: [
        [
          '大家玩得開心成日唔記得泊好架車，不過唔緊要，有我大B喺度幫手執手尾。🅿️',
          '頭先倒車嗰陣，蠢蠢同吊頸兔仲企喺隔離扮雪糕筒幫我睇位，鬼咁可愛！',
        ],
        [
          '每次見到架藍色 Aygo 整整齊齊泊返喺格仔入面，我個心就覺得好安樂。🅿️',
          '拉返好手掣、抹一抹塊擋風玻璃，下一個想兜風嘅朋友就可以舒服出發！',
        ],
      ],
      choices: [
        {
          label: '你係全村最靠得住嘅泊車專員！',
          reply: [
            '哈哈，多謝誇獎！其實我好鍾意幫大家打點呢啲細微嘅事。💛',
            '下次你去玩唔得閒泊車，直接交條鎖匙俾我，保證免費兼且泊到筆直！',
          ],
        },
        {
          label: '蠢蠢同吊頸兔有冇指錯路？',
          reply: [
            '佢哋一個叫「左少少」、一個叫「右少少」，最後我都係靠自己直覺！😆',
            '不過見佢哋咁落力幫手，我完事之後都一人請咗粒糖獎勵佢哋！',
          ],
        },
      ],
      farewellCloud: '車泊整齊，大家玩得放心！🅿️',
    },
    {
      opening: [
        '陣間下晝我要開開篷觀光巴士兜風，而家檢查緊啲座位同安全帶。🚌',
        '數返齊人先：巨B坐後排最闊落，訓覺兔同木咀兔我就安排佢哋坐中間唔好吹親風。',
      ],
      openingVariants: [
        [
          '開巴士前一定要檢查清楚四條車胎同喇叭，確保每一程都穩穩陣陣。🚌',
          '「嗶嗶！」聽落好響亮呀，陣間經過花叢記得提醒大家影靚相！',
        ],
        [
          '好多兔仔最鍾意坐開篷巴士頂層睇風景，我就最鍾意揸住架車載大家去玩。🚌',
          '我會特登喺轉彎位減慢車速，等大家唔會搖到跌咗手上嘅零食！',
        ],
      ],
      choices: [
        {
          label: '我幫你一齊點名數人數！',
          reply: [
            '太好啦，有你做我個副車長，我就更加放心睇實前面條路！🚌',
            '記得幫我留意下訓覺兔有冇喺車站就已經瞓著咗，唔好漏低佢呀！',
          ],
        },
        {
          label: '記得預留司機隔離個位俾我！',
          reply: [
            '梗係留俾你啦！你可以一邊睇我揸車，一邊幫我睇下路邊有冇好風景。✨',
            '仲可以順便幫我睇住條心心衛衣抽繩，唔好俾佢鉤到個波棍！',
          ],
        },
      ],
      farewellCloud: '巴士出發，全程穩穩陣陣！🚌',
    },
    {
      opening: [
        '頭先行過西面拳館，啡色粗腳兔同白色粗腳兔邀我試下閃避軟綿綿嘅海綿拳。🥊',
        '佢哋以為我左眼睇唔到會慢半拍，點知我靠聽風聲同直覺，連續避開咗五下！',
      ],
      openingVariants: [
        [
          '雖然我左眼盲咗，得返一隻眼睇世界，但我對耳仔同直覺反而練到超準。🥊',
          '頭先喺拳館擂台試玩咗陣，兩位粗腳門師父仲話想收我做榮譽弟子添！',
        ],
        [
          '好多新朋友會擔心我行路睇唔清，其實我對成個兔兔王國嘅路熟過自己手掌。🥊',
          '喺拳館連沙包擺動嘅方向，我聽聲都可以估到八九成準㗎！',
        ],
      ],
      choices: [
        {
          label: '你嘅直覺真係好犀利呀！',
          reply: [
            '可能係因為成日要照顧大家，所以特別留意身邊每一點細微動靜啦。💛',
            '有時少咗一隻眼睇嘢，反而令我更懂得用心去感受身邊嘅朋友！',
          ],
        },
        {
          label: '你唔怕唔小心整污糟件白衛衣？',
          reply: [
            '放心啦，佢哋用嘅係超乾淨嘅棉花拳套，而且我反應夠快冇俾佢哋掂到！✨',
            '就算真係沾到少少塵，拍兩下咪一樣係全村最暖嘅米白色心心衛衣囉！',
          ],
        },
      ],
      farewellCloud: '一隻眼加直覺，一樣照住你！🥊',
    },
    {
      opening: [
        '頭先我去咗東北小屋同東南小屋幫大家拍鬆啲枕頭、摺好啲被鋪。🛏️',
        '花裙兔同白雪雪兔仲搬咗幾張曬過太陽、香噴噴嘅暖被過嚟幫手呀！',
      ],
      openingVariants: [
        [
          '玩到夜晚返到小屋，如果見到張床整整齊齊又暖笠笠，嗰種感覺真係好幸福。🛏️',
          '所以我得閒就會幫大家整理下房間，順便檢查下啲窗有冇關好唔好入風。',
        ],
        [
          '東北小屋向住太陽，張被鋪曬完之後有陣好舒服嘅青草同陽光味。🛏️',
          '我連自己條牛仔短褲都唔理，直接趴喺床邊幫大家把啲被角拉到最直！',
        ],
      ],
      choices: [
        {
          label: '你真係全村最體貼嘅大哥哥！',
          reply: [
            '唔使客氣啦，見到大家訓得甜，我就覺得自己呢身力氣用得最值得。💛',
            '你今晚返小屋休息嘅時候，記得揀最靠窗嗰張床，我特登留咗俾你！',
          ],
        },
        {
          label: '你自己都要記得留時間休息呀！',
          reply: [
            '嘿嘿，俾你捉到我成日顧住人唔顧自己添！多謝你關心我。✨',
            '陣間忙完呢轉，我就返小屋著住件心心衛衣攤喺度恰半個鐘！',
          ],
        },
      ],
      farewellCloud: '被鋪暖笠笠，今晚發好夢。🛏️',
    },
    {
      opening: [
        '頭先我去東面婚禮教堂做咗半日攝影助理，幫結B整理領帶、幫婚B鋪好頭紗。📸',
        '最搞笑係我準備㩒快門嗰陣，ROSE 竟然偷偷喺花門後面擺咗個深情側面！',
      ],
      openingVariants: [
        [
          '企喺教堂部影相機後面，睇住大家喺花門下面笑得咁開心，我都好感動。📸',
          '我只係用一隻眼對住個取景器，其實剛剛好唔使瞇埋另一隻眼，超方便！',
        ],
        [
          '東面教堂條紅地氈今日特別光鮮，我仲特登幫手掃走咗幾片吹入嚟嘅樹葉。📸',
          '幫新郎新娘影完相之後，我都好想同你喺花門下面影返張大哥哥紀念照！',
        ],
      ],
      choices: [
        {
          label: '你用一隻眼影相反而係優勢！',
          reply: [
            '哈哈，係咪好聰明呢？其他兔仔影相仲要辛苦瞇埋隻眼，我就天生自動對焦！📸',
            '以後全村有任何開心時刻，儘管叫我過嚟幫大家記錄低！',
          ],
        },
        {
          label: 'ROSE 最後有冇入到鏡呀？',
          reply: [
            '有呀！佢隻垂右耳喺花門旁邊露咗出嚟，睇落似足一隻浪漫嘅婚禮精靈！😆',
            '結B同婚B睇完張相仲話好鐘意，要將佢洗大掛喺小屋牆上！',
          ],
        },
      ],
      farewellCloud: '咔嚓！留住最甜嘅笑容。📸',
    },
    {
      opening: [
        '頭先喺北面遊樂場幫吊頸兔推鞦韆，推到佢笑聲成個廣場都聽到。🎠',
        '跟住我又企喺粉紅滑梯下面，準備好雙手接住每次衝落嚟嘅蠢蠢！',
      ],
      openingVariants: [
        [
          '北面遊樂場係全村最有活力嘅地方，我每次行過都忍唔住留低睇住大家玩。🎠',
          '確保個個盪鞦韆唔會太高、玩滑梯唔會撞親，呢啲就係大哥哥嘅日常！',
        ],
        [
          '吊頸兔成日話我推鞦韆嘅力度剛剛好，既唔會太快嚇親佢，又可以吹到涼風。🎠',
          '唯一麻煩係彎低身嗰陣，我兩條長帽繩成日掃到佢塊面，搞到佢好痕！',
        ],
      ],
      choices: [
        {
          label: '大B，可唔可以都推我盪鞦韆？',
          reply: [
            '梗係可以啦！無論你幾大隻，喺大哥哥心目中都可以放心做個細路仔！💛',
            '坐穩啲、捉實兩條繩，我要輕輕推你上雲端啦——一、二、三！',
          ],
        },
        {
          label: '你企喺度照顧大家一定好攰！',
          reply: [
            '一啲都唔攰呀，聽到大家嘅笑聲就好似幫我充咗滿格電咁！⚡',
            '不過如果陣間你去玩粉紅滑梯，我都會一樣企喺下面張開雙手接住你！',
          ],
        },
      ],
      farewellCloud: '放心去玩，大哥哥接住你！🎠',
    },
    {
      opening: [
        '頭先手套兔唔記得咗自己架花籃單車泊咗喺邊，我就按 F 用耳仔飛上天幫佢搵！🚁',
        '由半空一眼望落去，原來架單車乖乖地泊咗喺鴨仔池碼頭隔離睇緊風景。',
      ],
      openingVariants: [
        [
          '做代客泊車唔止要識揸車，有時仲要用耳仔直升機做埋空中搜救！🚁',
          '頭先飛過廣場同鴨仔池，順便幫手袋兔搵返佢心愛嘅花籃單車，好有成功感！',
        ],
        [
          '飛上半空嗰陣，我兩條長長嘅衛衣抽繩喺下面飄來飄去，似足直升機尾翼！🚁',
          '好彩條牛仔短褲夠輕便，飛起上嚟一啲都唔會論盡。',
        ],
      ],
      choices: [
        {
          label: '手袋兔搵返架車一定好開心！',
          reply: [
            '佢開心到即刻喺小白耳入面拎咗兩粒蜜桃糖塞入我手掌度！🍑',
            '我留返一粒最甜嘅俾你，陣間行過記得搵我拎呀！',
          ],
        },
        {
          label: '你飛上去睇風景係咪好正？',
          reply: [
            '超正！成個兔兔王國似足一個可愛嘅玩具模型村，每間小屋都好溫馨。🚁',
            '下次你唔見咗嘢，或者純粹想搵人陪你一齊飛，隨時叫我大B！',
          ],
        },
      ],
      farewellCloud: '耳仔起飛，咩都幫你搵返！🚁',
    },
    {
      opening: [
        '頭先去聖誕禮物檔幫聖誕兔搬一大疊禮物盒，點知大B 2號都過嚟幫手！🎁',
        '我哋兩個一齊搬盒，路過嘅兔仔仲以為自己睇到雙重殘影添！',
      ],
      openingVariants: [
        [
          '聖誕兔一個人看住咁大個檔口好辛苦，我得閒就會過嚟幫佢疊高啲大禮物盒。🎁',
          '有埋大B 2號做我嘅「雙胞胎搬運拍檔」，唔使十分鐘就搞掂晒！',
        ],
        [
          '搬重嘢千祈唔好只靠腰力，要好似粗腳兔講咁蹲低紮馬先唔會傷親。🎁',
          '睇見個檔口整整齊齊、啲串燈閃閃發亮，心入面真係覺得好有節日氣氛！',
        ],
      ],
      choices: [
        {
          label: '你同大B 2號拍住上好有默契！',
          reply: [
            '係呀，雖然佢著住粉紅帽我著住心心衛衣，但想幫大家嘅心係一模一樣嘅！💛',
            '聖誕兔仲話下次要請我哋兩個飲熱朱古力配烤棉花糖添！',
          ],
        },
        {
          label: '有冇唔小心將你當成禮物包埋？',
          reply: [
            '哈哈，我係搬禮物嗰個，ROSE 先係差啲俾人包起做啤啤熊嗰個嘛！😆',
            '不過如果送個「大B 免費代客泊車券」當聖誕禮物，你會唔會想要？',
          ],
        },
      ],
      farewellCloud: '有需要搬嘢，隨時叫大B！🎁',
    },
    {
      opening: [
        '夜晚街燈著晒，西南面 BBQ 營火仲有少少餘溫，我幫大家烤緊宵夜香腸同番薯。🍠',
        '我仲特登留低咗最後兩串棉花糖，一串俾黑裙兔，一串俾 Say my name！',
      ],
      openingVariants: [
        [
          '玩到夜深人靜最容易肚餓，所以我特登留喺 BBQ 爐邊睇住啲暖笠笠嘅宵夜。🍠',
          '烤腸嘅香氣配埋微涼嘅晚風，喺街燈下面同朋友分嘢食真係最寫意！',
        ],
        [
          '著住件米白色心心針織衛衣坐喺營火隔離，真係暖到入心入肺。🍠',
          '我仲順便烤咗條蜜糖紅蘿蔔，準備陣間送俾仲巡緊村嘅朋友食！',
        ],
      ],
      choices: [
        {
          label: '我都好想食串暖笠笠嘅烤腸！',
          reply: [
            '梗係有你份啦！呢串烤到外皮脆卜卜、入面多汁，啱啱好唔會太燶！🌭',
            '坐埋嚟營火邊慢慢食，唔使急，今晚大哥哥陪你一齊守夜！',
          ],
        },
        {
          label: '你咁晚仲唔返小屋瞓呀？',
          reply: [
            '等最後一位朋友食飽、確認營火安全熄晒之後，我就返小屋瞓覺啦。🌙',
            '大哥哥習慣咗做最後一個熄燈嘅人，咁大家先可以睡得最安穩嘛！',
          ],
        },
      ],
      farewellCloud: '食飽暖笠笠，夜晚唔怕凍！🍠',
    },
    {
      opening: [
        '下晝嘅陽光灑喺廣場上面暖洋洋，你行咗咁耐，有冇需要嚟個大哥哥抱抱充下電？❤️',
        '你數下我件米白色針織衛衣上面啲心心，每一粒都代表住一份送俾你嘅祝福！',
      ],
      openingVariants: [
        [
          '有時喺兔兔王國玩得太投入，會唔記得停低抖返口氣、望下個藍天。❤️',
          '如果你覺得攰，隨時可以過嚟靠住我呢件暖笠笠嘅心心衛衣，咩都唔使講！',
        ],
        [
          '我雖然行路唔算最快，但係只要你需要一個傾訴對象，我永遠都會喺廣場等你。❤️',
          '記住呀，你唔需要每日都好勁、好完美，開開心心做自己就已經足夠好！',
        ],
      ],
      choices: [
        {
          label: '（攬住大B）充夠電啦，多謝你！',
          reply: [
            '哈哈，好溫暖呀！感覺唔止你充夠電，連我都即刻能量滿格返晒！❤️',
            '準備好就繼續去玩啦，無論幾時需要再充電，大B嘅懷抱免費開放！',
          ],
        },
        {
          label: '你件衛衣究竟有幾多粒心心呀？',
          reply: [
            '上次我試過數，數到一半就俾吊頸兔拉走條帽繩，結果唔記得晒！😄',
            '不如你幫我當佢係無限粒啦——就好似我想守護大家嘅心意一樣！',
          ],
        },
      ],
      farewellCloud: '隨時過嚟，大B陪你充電！❤️',
    },
  ],
};

export const BATCH8_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  ribbonTan: [
    {
      opening: [
        'I hopped to the north trampoline before dawn to practice Chubby-Legs "Cloud Landing." 🤸',
        'Touching down without a single sound is the true mark of mastering your balance.',
      ],
      openingVariants: [
        [
          'Ever held a horse stance on a trampoline at sunrise? The breeze feels amazing! 🤸',
          'White Chubby-Legs and I were training until Silly bounced up and nearly untied my bow.',
        ],
        [
          'Most bunnies think the trampoline is just for play, yet it is prime stance training. 🤸',
          'Even my little mint-teal polka-dot ribbon helps me measure the wind in midair!',
        ],
      ],
      choices: [
        {
          label: "Let's bounce and try Cloud Landing!",
          reply: [
            'Bold spirit! Remember: inhale going up, relax your ears, land like a marshmallow! ✨',
            'Whoa, not a single squeak! Looks like our dojo just gained a new prodigy!',
          ],
        },
        {
          label: 'Did Silly tumble when he bounced?',
          reply: [
            'Not at all! He flipped twice on the springs and thought he invented a new move. 😆',
            'Seeing that huge grin made both White Chubby-Legs and me burst out laughing.',
          ],
        },
      ],
      farewellCloud: 'Soft landing, marshmallow heart! 🤸',
    },
    {
      opening: [
        'No sparring in the west Boxing Gym ring today—I hosted a quiet breathing tea circle. 🍵',
        'You do not always need punches and kicks; sitting softly to catch your breath is Kung Fu too.',
      ],
      openingVariants: [
        [
          'I set up the ring mat for calm meditation, and Sleepy snoozed off in one second flat. 🍵',
          'Even Snowy swore the peaceful vibe here beats a cozy cottage bed for napping.',
        ],
        [
          'Notice how quiet the west Boxing Gym feels today? It is officially a naptime dojo. 🍵',
          'I even gave the hanging punching bags the afternoon off so they can rest.',
        ],
      ],
      choices: [
        {
          label: 'Save me a spot on the ring mat!',
          reply: [
            'Of course! Center of the ring catches the best breeze—sit and breathe with me. 🌿',
            'Do not mind Sleepy’s tiny snores; just treat them like gentle nature white noise!',
          ],
        },
        {
          label: 'Grandmaster, are you sure you won’t snooze?',
          reply: [
            'Ahem... when a master closes his eyes, it is "inner focus," definitely not dozing! 😌',
            'Though if you hear soft purring later, please do not wake me—just drape a towel over me.',
          ],
        },
      ],
      farewellCloud: 'Calm breaths in the quiet ring. 🍵',
    },
    {
      opening: [
        'Just stood on the duck pond pier gazing at water as still as a giant mirror. 🦆',
        'I tried teaching the ducks calm stillness, and they only asked if I brought crumbs.',
      ],
      openingVariants: [
        [
          'Ever check your reflection from the pond pier? I come daily to inspect my ribbon. 🦆',
          'Mini B splashed by accidentally a moment ago, and we both laughed for ages.',
        ],
        [
          'The duck pond is the ultimate test of focus—every ripple makes time slow down. 🦆',
          'The ducks still refuse to join my tai chi class, yet their gliding is pure grace.',
        ],
      ],
      choices: [
        {
          label: 'Are the ducks really that hard to teach?',
          reply: [
            'They are hidden grandmasters—they only drift over whenever they feel like it. 🦆',
            'Maybe I should stop teaching them Kung Fu and learn their carefree floating instead!',
          ],
        },
        {
          label: 'Want to enjoy the pier breeze together?',
          reply: [
            'My exact wish! The cool mist here makes my caramel-tan fur feel wonderful. 🌊',
            'No need to rush into words—just listening to soft quacks is pure healing.',
          ],
        },
      ],
      farewellCloud: 'Still water, carefree ducks. 🦆',
    },
    {
      opening: [
        'Promise not to laugh—I just snuck onto the north playground’s pink slide. 🛝',
        'I wanted to glide down with serene Grandmaster poise, and instead zoomed right past!',
      ],
      openingVariants: [
        [
          'The pink slide’s slope is trickier than it looks; you must tuck your paws to brake smoothly. 🛝',
          'Giant B timed me from the side, and even Velvet let out a tiny giggle!',
        ],
        [
          'A martial artist faces every challenge bravely—including a shiny, slippery pink slide. 🛝',
          'The secret is keeping a calm face at the bottom, pretending it was all planned.',
        ],
      ],
      choices: [
        {
          label: 'Grandmaster, did you yell on the way down?',
          reply: [
            'That loud "wheee!" was an ancient Chubby-Legs battle cry, definitely not fear! 😆',
            'Try sliding down yourself later and see if you can stay totally quiet!',
          ],
        },
        {
          label: "Sounds fun—let's go again together!",
          reply: [
            'Yes! This round, we see who strikes the coolest hero pose at the bottom! ✨',
            'Just not too fast, or the wind will tangle my mint-teal polka-dot ribbon.',
          ],
        },
      ],
      farewellCloud: 'Pink slide with pure hero poise! 🛝',
    },
    {
      opening: [
        'Everyone loves racing bikes fast, so I practice "slow-cycling" on the flower-basket bike. 🚲',
        'The slower you pedal across the sunny plaza without tipping, the stronger your core!',
      ],
      openingVariants: [
        [
          'Borrowed the flower-basket bike for balance drills while Poppy cheered beside me. 🚲',
          'It took three full minutes to roll ten steps, and not a single petal rattled loose!',
        ],
        [
          'Care to witness the Chubby-Legs Dojo’s newest "turtle-speed cycling" discipline? 🚲',
          'Cruising slowly has a bonus too—you spot every single bunny’s smile along the way.',
        ],
      ],
      choices: [
        {
          label: 'I challenge you to a slow bike race!',
          reply: [
            'Accepted! Paws stay off the grass—first bunny to wobble out or speed up loses! 🚲',
            'The loser fetches a warm honey carrot straight from the SW BBQ campfire.',
          ],
        },
        {
          label: 'Are you just protecting your neck ribbon?',
          reply: [
            'Haha, caught me! This mint-teal bow is literally the only thing I wear. 🎀',
            'Staying slow and steady trains the spirit AND keeps my bow crisp and neat!',
          ],
        },
      ],
      farewellCloud: 'Pedal slow, take in the view. 🚲',
    },
    {
      opening: [
        'Groom B and Bride B asked me to the east Wedding Chapel to coach their red-carpet walk. 💒',
        'I told them our steady martial-arts stride keeps nervous paws calm as a mountain!',
      ],
      openingVariants: [
        [
          'The chapel’s red carpet is so plush and long that it is easy to accidentally rush. 💒',
          'Floral tossed petals while I demonstrated a slow-motion walk—everyone applauded!',
        ],
        [
          'Even for a Kung Fu bunny, stepping under the chapel floral arch makes my heart soften. 💒',
          'Groom B started off stiff as a board, then relaxed right away after three deep breaths.',
        ],
      ],
      choices: [
        {
          label: 'Grandmaster turned wedding coach?',
          reply: [
            'Walking the aisle is like stepping in the ring—keep your eyes on who you trust most. ✨',
            'Only here there are no punches, just big bright smiles for the photo camera!',
          ],
        },
        {
          label: 'Did you snap a photo under the arch?',
          reply: [
            'We did! White Chubby-Legs nearly threw a flying kick in back, but I caught him. 📸',
            'In the end we all stood super straight like the politest groomsmen in history!',
          ],
        },
      ],
      farewellCloud: 'Steady steps of wedding joy. 💒',
    },
    {
      opening: [
        'Stopped by the Christmas gift stall, and Noel could not stop praising my polka-dot ribbon. 🎁',
        'We traded secret bow techniques—my dojo knot in exchange for a festive gift bow!',
      ],
      openingVariants: [
        [
          'Noel is the undisputed ribbon master of this village, wrapping huge boxes in seconds. 🎁',
          'I asked how his bows stay so perky all day, and he smiled: "A pinch of holiday magic."',
        ],
        [
          'Had the nicest chat with Noel at the stall—turns out we are both ribbon fans. 🎁',
          'He even gifted me a tiny strip of gold ribbon to wear on extra special days.',
        ],
      ],
      choices: [
        {
          label: 'Ever tempted to switch ribbon colors?',
          reply: [
            'Oh, never! Mint-teal polka dots and caramel fur are my signature golden duo. 🎀',
            'Though during holidays, I might clip a tiny sparkling star right onto the knot!',
          ],
        },
        {
          label: 'Did Noel want to learn any Kung Fu?',
          reply: [
            'He did! He said a solid horse stance would make stacking tall gift boxes way easier. 🎁',
            'We already scheduled a morning "Gift-Lifting Fundamentals" lesson by the stall!',
          ],
        },
      ],
      farewellCloud: 'Ribbons tied with kind cheer. 🎁',
    },
    {
      opening: [
        'Do not think a Grandmaster trains nonstop—the west cottage bed is my secret hideout. 🛏️',
        'One twenty-minute afternoon nap doubles my focus and energy for evening practice!',
      ],
      openingVariants: [
        [
          'Popped into the west cottage to rest and found Muzui staring blankly at the ceiling. 🛏️',
          'I asked what he was thinking; thirty seconds later he said, "Counting floating marshmallows."',
        ],
        [
          'The west cottage sits closest to the gym, so a fluffy bed is always just hops away. 🛏️',
          'When warm afternoon sun slants through the window, my chubby paws stretch right out.',
        ],
      ],
      choices: [
        {
          label: 'Do you take your ribbon off to nap?',
          reply: [
            'Nope, I just loosen the knot a tiny bit so I can snooze extra comfortably. 🎀',
            'The second I wake up—one crisp tug, and Grandmaster dignity returns in three seconds!',
          ],
        },
        {
          label: 'Now you’ve got me feeling sleepy too...',
          reply: [
            'Then listen to your master and do not fight it! Go curl up in a cottage bed for ten. 🛏️',
            'Resting is never lazy—it recharges you for even more fun around the kingdom!',
          ],
        },
      ],
      farewellCloud: 'Rest up well, train bright later. 🛏️',
    },
    {
      opening: [
        'Grilling honey carrots at the SW BBQ campfire at dusk is my favorite patience drill. 🥕',
        'Too hot and they char; flip too fast and they stay bland—brush slow till they shine!',
      ],
      openingVariants: [
        [
          'Just tended the embers with Big B and Big B #2—butter corn scent filled the whole lane. 🌽',
          'Big B #2 asked "done yet?" every ten seconds; he clearly needs my patience class!',
        ],
        [
          'Watching the BBQ campfire flicker melts away every bit of tiredness from the day. 🥕',
          'I threw a few extra sausages and carrots on too, for any friends strolling past.',
        ],
      ],
      choices: [
        {
          label: 'Your grilled carrots must taste amazing!',
          reply: [
            'Turned smoothly for five full minutes—lightly crisp outside, juicy inside! 🥕',
            'First bite is all yours, of course. Just blow gently so you do not burn your tongue!',
          ],
        },
        {
          label: "Let me help brush the honey and butter!",
          reply: [
            'Awesome! You handle buttering the corn while I watch the carrots over the glow. 🌽',
            'Two bunnies cooking together makes the campfire feel twice as warm and cozy!',
          ],
        },
      ],
      farewellCloud: 'Slow fire brings out the sweet. 🥕',
    },
    {
      opening: [
        'Once the night street lamps glow, I sometimes use ear-helicopter flying to patrol above. 🚁',
        'Seeing the whole village sparkle warmly below reminds me why I love protecting it.',
      ],
      openingVariants: [
        [
          'Practiced a midair cool-down earlier and spotted Say my name and ROSE strolling below. 🚁',
          'Pressing F to fly is not just fun—a high view shrinks every tiny worry right down.',
        ],
        [
          'I usually stay grounded, yet gliding past the lit plaza at night feels so freeing. 🚁',
          'I always steer carefully around Noel’s stall fairy lights so I never bump them.',
        ],
      ],
      choices: [
        {
          label: "Let's fly up and see the night view!",
          reply: [
            'Count me in! Spin those ears and follow my mint-teal ribbon into the sky! ✨',
            'Hover near the chapel roof and you can see the whole glowing duck pond at once!',
          ],
        },
        {
          label: 'Does flying mix well with Kung Fu?',
          reply: [
            'Perfectly! Punches on land are skill; gliding in the sky is pure freedom! 🥋',
            'Just steady yourself before landing so you do not plop onto someone’s soft lawn.',
          ],
        },
      ],
      farewellCloud: 'Night patrol under glowing lamps. 🚁',
    },
  ],
  shaggy: [
    {
      opening: [
        'Ever wonder why I wake up three hours before everyone else? Brushing all this shaggy fur. 🪮',
        'From crown to paws, plus styling my signature floppy right ear—zero shortcuts allowed!',
      ],
      openingVariants: [
        [
          'Brushed my fur by the NE cottage mirror today; Floral thought I was filming a shampoo ad. 🪮',
          'Snowy patted my fluff and said I felt softer than a freshly baked cloud!',
        ],
        [
          'Caring for elegant long fur is an art—too hard and it tangles, too light and it flops. 🪮',
          'One final adjustment to my navy-white gingham bow, and today’s leading star is ready!',
        ],
      ],
      choices: [
        {
          label: 'Let me pet you to test the fluff!',
          reply: [
            'You get three gentle seconds—do not mess up three hours of hard artistic labor! ✨',
            'Well? Instantly healed, right? Remember, that is limited-edition bunny softness!',
          ],
        },
        {
          label: 'Don’t you get bored brushing for three hours?',
          reply: [
            'Never! I hum brand-new songs in my head the whole time, so the hours fly by. 🎵',
            'Sometimes I practice my smile angles in the mirror too—gotta stay camera-ready!',
          ],
        },
      ],
      farewellCloud: 'Fluffy, brushed, and ready to shine. 🪮',
    },
    {
      opening: [
        'Shhh—walk softly. I was just secretly writing a new song beside the SW BBQ campfire. 🎵',
        'Hear the sausages sizzle and marshmallows pop? That is my cozy acoustic drumbeat!',
      ],
      openingVariants: [
        [
          'Keep it on the down-low, okay? My notebook is packed with romantic campfire ballads. 🎵',
          'Poppy walked past earlier and almost caught my chorus—I blushed brighter than the embers!',
        ],
        [
          'Dusk at the BBQ area is pure inspiration—soft woodsmoke, gentle breeze, golden sky. 🎵',
          'Working title: "Breeze and Gingham Bow." Pretty cinematic already, right?',
        ],
      ],
      choices: [
        {
          label: 'Hum a couple lines for me!',
          reply: [
            'Ahem... "La la la~ dusk breeze brushes my floppy ear, sweeter than marshmallows near~" 🎵',
            'Well, did your heart skip a beat? It is just a rough demo, so no laughing!',
          ],
        },
        {
          label: 'Do your songs always mention snacks?',
          reply: [
            'Hey, when I am hungry, my lyrics naturally drift toward honey carrots and corn! 😆',
            'Besides, writing about food is romantic—it means I want to share snacks with you!',
          ],
        },
      ],
      farewellCloud: 'Campfire breeze, secret new song. 🎵',
    },
    {
      opening: [
        'Just hopped onto the north trampoline and pictured myself filming a slow-motion music video. 🎬',
        'Every bounce makes my floppy right ear and gingham bow float—absolute cinema!',
      ],
      openingVariants: [
        [
          'Ever spread your paws at the very peak of a jump? Feels like the whole spotlight hits you. 🎬',
          'Only tiny hiccup: Silly bounced way higher right beside me and photobombed with silly faces!',
        ],
        [
          'I usually stroll nice and gracefully, yet a few bounces on the trampoline feel great. 🎬',
          'I just have to shake my head right after landing so my fluff does not hide my eyes!',
        ],
      ],
      choices: [
        {
          label: "I'll hum the romantic BGM from below!",
          reply: [
            'You totally get me! Give me soft acoustic guitar vibes for maximum movie magic. 🎸',
            'Ready? Three, two, one—jump! Catch my most dashing midair landing!',
          ],
        },
        {
          label: 'Silly photobombing must have been hilarious!',
          reply: [
            'Honestly, seeing his goofy grin mid-bounce made me crack up and lose all poise. 😆',
            'My dreamy ballad turned into a comedy reel—but laughing with friends wins every time!',
          ],
        },
      ],
      farewellCloud: 'Slow-motion bounce, floppy ear. 🎬',
    },
    {
      opening: [
        'Rode passenger in the bright blue Toyota Aygo with Big B earlier, and went full movie mode. 🚗',
        'Leaning near the window as tree shadows drifted by, my sunset road-trip anthem queued itself!',
      ],
      openingVariants: [
        [
          'That bright blue Aygo is tiny yet so cozy—cruising with a gentle breeze feels dreamy. 🚗',
          'I asked Big B to drive slow, or my floppy right ear flaps backward like a tiny wing!',
        ],
        [
          'Sunlight sparkling on that blue paint makes it the ultimate end-credits getaway car. 🚗',
          'Sure, a big bunny like me has to tuck my paws in up front, yet I still looked dashing!',
        ],
      ],
      choices: [
        {
          label: 'Save me the backseat next ride!',
          reply: [
            'Consider it yours! You can be our DJ while I gaze wistfully out the window. 🚗',
            'Best at dusk—cruising from the plaza to the duck pond as every street lamp wakes up!',
          ],
        },
        {
          label: 'Did Big B tease you for being dramatic?',
          reply: [
            'Not even once! He even picked the lane with the most drifting petals just for the vibe! 💛',
            'Big B is the sweetest driver in town—every ride with him feels super safe.',
          ],
        },
      ],
      farewellCloud: 'Blue car cruising, pure romance. 🚗',
    },
    {
      opening: [
        'Accidentally wandered into the west Boxing Gym while the Chubby-Legs twins were sparring. 🥊',
        'To dodge the gust of wind and save my freshly brushed fur, I basically waltzed across the floor!',
      ],
      openingVariants: [
        [
          'The Boxing Gym is full of spirit, yet one punching bag would totally wreck my fluff. 🥊',
          'Brown Chubby-Legs offered a lesson, so I told him I already mastered "Graceful Dodging"!',
        ],
        [
          'Even beside a boxing ring, I refuse to lose my gentleman charm or crisp gingham bow! 🥊',
          'While the twins threw whooshing punches, I stayed safely back clapping to the rhythm.',
        ],
      ],
      choices: [
        {
          label: '"Graceful Dodging" sounds impressive!',
          reply: [
            'The secret is a half-twirl left, a gentle hair flip, and one calm, dreamy glance! ✨',
            'Zero attack power, sure—but in style and dramatic flair, I score a perfect ten!',
          ],
        },
        {
          label: 'Admit it, you just feared messy fur!',
          reply: [
            'Caught red-pawed! You cannot let one rogue punch ruin three hours of brushing! 😤',
            'Though if anyone needs a cheerleader holding a fresh towel, I am first in line!',
          ],
        },
      ],
      farewellCloud: 'Dodge with grace, keep fluff neat. 🥊',
    },
    {
      opening: [
        'I must file an official complaint! Noel nearly wrapped a giant ribbon around me at his stall! 🎁',
        'He claimed that when I stand still, I look just like a jumbo plush teddy-bear prize!',
      ],
      openingVariants: [
        [
          'Even Noel mistook me for a giant bear and offered to slap a "Limited Gift" tag on me. 🎁',
          'Mini B stood right beside us shaking with laughter—poor handsome bunny me!',
        ],
        [
          'I stopped at the Christmas gift stall just to admire the lights, not to be wrapped! 🎁',
          'My right ear is floppy and huge, my tail is a puff—what part of me says teddy bear?!',
        ],
      ],
      choices: [
        {
          label: 'Because you really are super huggable!',
          reply: [
            'Hmph... okay, hearing you say that melts half my outrage right away. 🎀',
            'Fine, next time you want a plush bunny hug, skip the raffle and come straight to me!',
          ],
        },
        {
          label: 'Noel just wanted to give you a shiny bow!',
          reply: [
            'Actually, that gold ribbon DID look pretty sharp next to my navy gingham bow. ✨',
            'Only if he loudly admits I am "Superstar Bunny ROSE" and NOT a teddy bear!',
          ],
        },
      ],
      farewellCloud: 'Bunny ROSE here, NOT a teddy bear! 🎁',
    },
    {
      opening: [
        'Should not have acted tough on the north playground spinner—the whole world is still twirling... 🌀',
        'I am NOT dizzy! I just unlocked an early "twinkling starry-night" movie filter!',
      ],
      openingVariants: [
        [
          'That spinner’s spin force is wild—my navy-white gingham bow nearly spun to my back! 🌀',
          'Velvet watched me wobble away and laughed so hard she dropped her cool persona.',
        ],
        [
          'Tried filming a dramatic spinning shot beside the seesaw, and maybe pushed too fast. 🌀',
          'Right now it looks like three adorable little stars are orbiting around your head!',
        ],
      ],
      choices: [
        {
          label: 'Sit down, sip water, catch your breath!',
          reply: [
            'Thank you for being so sweet... holding your paw finally stops the planet from spinning. 💛',
            'Next time I am sticking to the seesaw—nice, gentle ups and downs for chatting!',
          ],
        },
        {
          label: 'You make a great comedy lead too!',
          reply: [
            'Hey! My brand is gentle romance, not dizzy slapstick hero! 😆',
            'Still, if it makes you laugh that much, I might guest-star in a comedy for you.',
          ],
        },
      ],
      farewellCloud: 'Spinning world, twinkling stars. 🌀',
    },
    {
      opening: [
        'The top deck of the open-top tour bus at dusk is my secret "mini sunset concert" stage. 🚌',
        'Once we roll, the evening breeze joins in, and even Giant B nods along to my humming!',
      ],
      openingVariants: [
        [
          'Bumped into Bride B and Groom B upstairs on the tour bus and sang them a sweet tune. 🚌',
          'They clapped and said I have to be their resident singer at future chapel photos!',
        ],
        [
          'Sitting up top in golden dusk light feels like headlining a grand kingdom tour. 🚌',
          'Even if the crowd is just a few bunnies and drifting clouds, I sing from the heart!',
        ],
      ],
      choices: [
        {
          label: 'Reserve me a front-row bus ticket!',
          reply: [
            'VIP seat locked in! Free admission, plus one exclusive dazzling smile from me! 🎟️',
            'Request anything you like—breezy folk or dreamy ballad, ROSE has you covered!',
          ],
        },
        {
          label: 'Can anyone hear you over the breeze?',
          reply: [
            'Haha, half the lyrics probably blew straight over to the duck pond for the ducks! 🎵',
            'True romance is not about catching every word—just feeling the gentle melody!',
          ],
        },
      ],
      farewellCloud: 'Singing softly from the top deck. 🚌',
    },
    {
      opening: [
        'Writing a song under the warm SE cottage lamp tonight, and I hit total writer’s block! 🕯️',
        'I want to rhyme "gingham bow" and "toasted marshmallow," and I am completely stuck.',
      ],
      openingVariants: [
        [
          'Songwriter struggles are real! I asked Muzui beside the SE cottage bed for ideas. 🕯️',
          'He stared at my floppy ear for ages, then whispered, "Looks like a big biscuit." Sigh!',
        ],
        [
          'The SE cottage is so peaceful at night—Sleepy is already hugging a pillow fast asleep. 🕯️',
          'I do not want to wake him, so I am quietly nibbling my pen waiting for inspiration.',
        ],
      ],
      choices: [
        {
          label: 'How about "by your side, my heart’s aglow"?',
          reply: [
            'Whoa!! Simple, sweet, and it instantly lights up the entire chorus! ✨',
            'I am putting your name under "Special Guest Lyricist"—no arguing allowed!',
          ],
        },
        {
          label: 'Take a quick walk to clear your head!',
          reply: [
            'Wise advice! A stroll under the plaza street lamps might invite the melody right in. 🌙',
            'Walk with me? Chatting with you beats staring at blank paper ten times over!',
          ],
        },
      ],
      farewellCloud: 'Lamplight lyrics, inspired by you. 🕯️',
    },
    {
      opening: [
        'Say my name gave me a tiny playful shove on the sunny plaza, and my inner actor took over! 🎭',
        'I spun twice, dropped to one knee, and gasped, "Oh no, the breeze nudged my heart!"',
      ],
      openingVariants: [
        [
          'I may be a big shaggy bunny, yet inside I am a total rom-com drama star. 🎭',
          'Big B #2 tapped my shoulder earlier and I nearly pulled a slow-motion fainting scene!',
        ],
        [
          'With sunshine this bright on the plaza, you just have to add a dash of drama! 🎭',
          'Even a tiny friendly nudge deserves a full hundred-percent theatrical performance!',
        ],
      ],
      choices: [
        {
          label: '(Playfully nudge you) Show me your best!',
          reply: [
            'Gasp—! That gentle push sent my floppy right ear swaying three dramatic times! 🌹',
            'Haha, okay, you got me giggling! Good thing the plaza grass is super soft!',
          ],
        },
        {
          label: 'Best Leading Bunny award goes to you!',
          reply: [
            'Thank you, thank you! I thank my gingham bow, my trusty brush, and my #1 fan—you! 🏆',
            'Anytime you want to act out a silly scene together, I am always ready on cue!',
          ],
        },
      ],
      farewellCloud: 'Plaza rom-com, always in scene! 🎭',
    },
  ],
  heartie: [
    {
      opening: [
        'Morning! Just wrapped up my first village valet patrol of the day! 🅿️',
        'Someone left the bright blue Toyota Aygo by the north playground, so I parked it back in the lot.',
      ],
      openingVariants: [
        [
          'Folks get busy playing and forget to park, which is totally fine—Big B has it covered. 🅿️',
          'While I backed up, Silly and Mini B pretended to be tiny traffic cones waving me in!',
        ],
        [
          'Seeing that blue Aygo tucked neatly inside its parking lines makes me feel so peaceful. 🅿️',
          'Handbrake up, windshield wiped—ready for the next bunny who wants a cozy cruise!',
        ],
      ],
      choices: [
        {
          label: 'Best, most reliable valet in town!',
          reply: [
            'Haha, thanks! Honestly, taking care of the little details makes my whole day. 💛',
            'Next time you dash off to play, toss me the keys—free valet, parked laser-straight!',
          ],
        },
        {
          label: 'Did Silly and Mini B give good directions?',
          reply: [
            'One yelled "left!" while the other yelled "right!" so I trusted my own instincts! 😆',
            'Still, they tried so hard that I gave them both a sweet candy afterward!',
          ],
        },
      ],
      farewellCloud: 'Parked neat, play worry-free! 🅿️',
    },
    {
      opening: [
        'Taking the open-top tour bus out this afternoon, so I am checking every seat and belt. 🚌',
        'Headcount check: Giant B gets the roomy back row; Sleepy and Muzui get sheltered middle seats.',
      ],
      openingVariants: [
        [
          'Always inspect all four tires and the horn before rolling—every ride must be smooth. 🚌',
          '"Beep beep!" Sounds crisp and cheerful—I will remind everyone to snap photos by the blooms!',
        ],
        [
          'Everyone loves sightseeing from the top deck, and I just love driving the whole crew around. 🚌',
          'I always take turns extra gently so nobody drops their favorite snacks!',
        ],
      ],
      choices: [
        {
          label: "I'll help you do the headcount!",
          reply: [
            'Awesome! Having you as co-captain lets me keep my full focus on the road! 🚌',
            'Please double-check that Sleepy did not snooze off at the bus stop—no bunny left behind!',
          ],
        },
        {
          label: 'Save me the seat right beside you!',
          reply: [
            'All yours! You can keep me company and point out any pretty sights along the route. ✨',
            'And help make sure my long hoodie drawstrings do not snag on the gearshift!',
          ],
        },
      ],
      farewellCloud: 'Tour bus rolling, smooth and safe! 🚌',
    },
    {
      opening: [
        'Visited the west Boxing Gym, and the Chubby-Legs twins let me test dodging soft foam taps. 🥊',
        'They thought my blind left eye might slow me down, yet I dodged five straight by sound alone!',
      ],
      openingVariants: [
        [
          'My left eye cannot see, so I have one good eye—yet my ears and instincts grew super sharp. 🥊',
          'After hopping around the gym ring, both Kung Fu twins offered to make me an honorary student!',
        ],
        [
          'New friends sometimes worry I might bump into things, but I know every lane here by heart. 🥊',
          'Even the punching bag’s gentle swing tells me its exact direction just from the sound!',
        ],
      ],
      choices: [
        {
          label: 'Your instincts are truly amazing!',
          reply: [
            'Guess it comes from always looking out for everyone and noticing every little detail. 💛',
            'Sometimes seeing with one eye teaches you to listen much closer with your heart!',
          ],
        },
        {
          label: 'Weren’t you worried about your cream hoodie?',
          reply: [
            'No worries—their foam gloves are spotless, plus I was too quick to get tapped! ✨',
            'Even a tiny speck of dust brushes right off my trusty knit heart hoodie!',
          ],
        },
      ],
      farewellCloud: 'One eye, sharp instincts, all heart! 🥊',
    },
    {
      opening: [
        'Just went through the NE and SE cottages fluffing pillows and tidying up the cozy beds. 🛏️',
        'Floral and Snowy even brought over fresh, sun-warmed blankets to help me out!',
      ],
      openingVariants: [
        [
          'Nothing beats coming home after a long day of play to a neat, warm, fluffy bed. 🛏️',
          'So I tidy the rooms whenever I can, and check that every window is latched tight.',
        ],
        [
          'The NE cottage catches so much sun that the blankets smell like fresh grass and warmth. 🛏️',
          'Even in my denim shorts, I hopped right around tucking every single corner neat!',
        ],
      ],
      choices: [
        {
          label: 'You are the sweetest big sibling ever!',
          reply: [
            'Aw, nothing to it! Knowing everyone sleeps soundly is the best reward I could ask for. 💛',
            'When you turn in tonight, grab the bed right by the window—I saved it for you!',
          ],
        },
        {
          label: 'Remember to save rest time for yourself too!',
          reply: [
            'Heh, caught me forgetting to take breaks again! Thank you for looking out for me. ✨',
            'Right after this round, I will curl up in my heart hoodie for a cozy half-hour nap!',
          ],
        },
      ],
      farewellCloud: 'Cozy beds waiting for sweet dreams. 🛏️',
    },
    {
      opening: [
        'Played photographer assistant at the east Wedding Chapel—fixing Groom B’s tie and Bride B’s veil. 📸',
        'Best part: right as I hit the shutter, ROSE snuck behind the floral arch striking a dreamy pose!',
      ],
      openingVariants: [
        [
          'Standing behind the chapel camera watching everyone beam under the arch warms my heart. 📸',
          'And having just one eye to look through the viewfinder? No squinting required—super handy!',
        ],
        [
          'The chapel’s red carpet is sparkling today; I even swept off a few stray drifted leaves. 📸',
          'Now that the couple is done, I would love to snap a fun photo with you under the arch too!',
        ],
      ],
      choices: [
        {
          label: 'One eye is actually a photography superpower!',
          reply: [
            'Haha, right? Everyone else squints one eye shut, while I come with built-in focus! 📸',
            'Whenever the village has a happy moment, call me over to capture it for keeps!',
          ],
        },
        {
          label: 'Did ROSE actually make it into the shot?',
          reply: [
            'Yep! Just his floppy right ear peeking past the blooms like a romantic wedding fairy! 😆',
            'Bride B and Groom B adored it so much they want to frame it on their cottage wall!',
          ],
        },
      ],
      farewellCloud: 'Click! Saving every bright smile. 📸',
    },
    {
      opening: [
        'Spent the morning pushing Mini B on the north playground swings—you could hear him giggling far away. 🎠',
        'Then I stood at the bottom of the pink slide, paws wide open to catch Silly every single zip!',
      ],
      openingVariants: [
        [
          'The north playground is always bursting with joy, so I love hanging around to keep watch. 🎠',
          'Making sure swings stay gentle and slide landings stay soft—classic big-sibling duty!',
        ],
        [
          'Mini B says my swing pushes are just right—never too scary, always plenty of breeze. 🎠',
          'Only hiccup is when I lean in and my long hoodie strings tickle his nose!',
        ],
      ],
      choices: [
        {
          label: 'Big B, will you push me on the swings too?',
          reply: [
            'You bet! No matter how big you are, you always get to feel carefree with Big B! 💛',
            'Hold those ropes tight—ready to soar gently toward the clouds? One, two, three!',
          ],
        },
        {
          label: 'Watching over everyone must be tiring!',
          reply: [
            'Not one bit! Hearing everybody laugh recharges my battery straight to full! ⚡',
            'And if you zoom down the pink slide next, I will be right there to catch you too!',
          ],
        },
      ],
      farewellCloud: 'Go play freely—Big B has you! 🎠',
    },
    {
      opening: [
        'Poppy forgot where she parked her flower-basket bike, so I pressed F to fly up and search! 🚁',
        'From the sky I spotted it right away—parked peacefully by the duck pond pier enjoying the view.',
      ],
      openingVariants: [
        [
          'Being the village valet means more than cars—sometimes it calls for ear-helicopter rescue! 🚁',
          'Glided across the plaza and pond, and reunited Poppy with her beloved flower-basket bike!',
        ],
        [
          'Up in the air, my two long hoodie drawstrings flutter behind me like little tail ribbons! 🚁',
          'Good thing denim shorts stay super light—zero trouble lifting off smoothly.',
        ],
      ],
      choices: [
        {
          label: 'Poppy must have been thrilled to get it back!',
          reply: [
            'She pulled two peach candies straight out of Snowy-Ears and pressed them into my paw! 🍑',
            'I saved the sweetest one for you—come grab it whenever you hop by!',
          ],
        },
        {
          label: 'Is the village view great from up there?',
          reply: [
            'Magical! The whole kingdom looks like a tiny, cozy storybook model village. 🚁',
            'Ever misplace something—or just want a flying buddy—give Big B a shout anytime!',
          ],
        },
      ],
      farewellCloud: 'Ears spinning, rescue on the way! 🚁',
    },
    {
      opening: [
        'Dropped by the Christmas gift stall to help Noel stack tall boxes, and Big B #2 showed up too! 🎁',
        'The two of us lifting side by side had passing bunnies blinking at double vision!',
      ],
      openingVariants: [
        [
          'Noel works so hard running that big stall, so I pop over to help with the heavy lifting. 🎁',
          'With Big B #2 as my "twin mover," we stacked every single box in under ten minutes!',
        ],
        [
          'Remember: bend your knees when lifting heavy stuff, just like the Chubby-Legs twins teach. 🎁',
          'Seeing the stall neat and those fairy lights glowing fills the whole plaza with cheer!',
        ],
      ],
      choices: [
        {
          label: 'You and Big B #2 make a great team!',
          reply: [
            'We really do! Pink cap or knit heart hoodie, we share the exact same helpful heart! 💛',
            'Noel even promised to treat us both to hot cocoa and marshmallows next time!',
          ],
        },
        {
          label: 'Did Noel try wrapping you as a gift?',
          reply: [
            'Haha, I am the mover—ROSE is the one who nearly got wrapped as a teddy bear! 😆',
            'Though if you want a "Free Big B Valet Pass" for Christmas, I will wrap it right up!',
          ],
        },
      ],
      farewellCloud: 'Need heavy lifting? Call Big B! 🎁',
    },
    {
      opening: [
        'Night street lamps are glowing, and the SW BBQ campfire still has embers—grilling midnight snacks! 🍠',
        'I saved the very last two toasted marshmallows—one for Velvet and one for Say my name!',
      ],
      openingVariants: [
        [
          'Late-night play always brings snack cravings, so I keep sausages and sweet potatoes warm here. 🍠',
          'Sizzling snacks and a cool breeze under the street lamps—nothing feels cozier!',
        ],
        [
          'Sitting by the embers in my cream knit heart hoodie keeps me warm right down to my paws. 🍠',
          'Tossed on a honey carrot too, ready for any friend still out on a late stroll!',
        ],
      ],
      choices: [
        {
          label: 'I would love a warm grilled sausage!',
          reply: [
            'Coming right up! Crisp on the outside, juicy inside, grilled just right! 🌭',
            'Pull up a spot by the fire and take your time—Big B is keeping watch tonight!',
          ],
        },
        {
          label: 'Aren’t you heading to bed soon?',
          reply: [
            'Right after the last friend eats and I make sure the embers are safely tucked out. 🌙',
            'Big siblings always like being the last one to turn out the lights so everyone rests easy!',
          ],
        },
      ],
      farewellCloud: 'Warm snacks for a cozy night! 🍠',
    },
    {
      opening: [
        'Afternoon sun is so warm on the plaza—walked a lot today? Need a big-sibling recharge hug? ❤️',
        'See all the little knit hearts on my cream hoodie? Every single one holds a wish for you!',
      ],
      openingVariants: [
        [
          'When you are having a blast in Rabbit Kingdom, it is easy to forget to pause and breathe. ❤️',
          'If you ever feel tired, lean right against my cozy heart hoodie—no words needed!',
        ],
        [
          'I may not walk the fastest, yet whenever you need a listener, I am right here on the plaza. ❤️',
          'Remember, you do not have to be perfect every day—just being your happy self is enough!',
        ],
      ],
      choices: [
        {
          label: '(Hug Big B) All recharged, thank you!',
          reply: [
            'Haha, so warm! Pretty sure you recharged my battery right back to full too! ❤️',
            'Go have the best adventure—Big B’s hugs are open 24/7 whenever you need a boost!',
          ],
        },
        {
          label: 'Just how many hearts are on your hoodie?',
          reply: [
            'Tried counting once, then Mini B tugged my drawstring halfway and I lost track! 😄',
            'Just picture infinity—that is about how much I care about everyone here!',
          ],
        },
      ],
      farewellCloud: 'Pop by anytime for a recharge! ❤️',
    },
  ],
};

export const BATCH8_LINES_ZH: Record<string, string[]> = {
  ribbonTan: [
    '今朝喺彈床練輕功，落腳零聲！🤸',
    '拳館擂台今日變咗靜心茶會。🍵',
    '鴨仔池碼頭水面平靜似塊鏡。🦆',
    '頭先瀡粉紅滑梯，其實好過癮！🛝',
    '花籃單車慢踩係高深平衡課。🚲',
    '行紅地氈同上擂台一樣要穩！💒',
    '同聖誕兔交換咗綁絲帶秘笈。🎁',
    '西面小屋午睡廿分鐘，最醒神！🛏️',
    '蜜糖紅蘿蔔要慢火慢慢掃蜜糖。🥕',
    '夜晚耳仔飛上天，巡村好寫意。🚁',
    '薄荷綠波點頸帶幫我測緊風向！🎀',
    '蠢蠢跳彈床差啲撞甩我個結。😆',
    '訓覺兔喺擂台墊度秒速瞓著。💤',
    '白雪雪兔話拳館氣場好易入眠。',
    '放沙包半日假，等佢抖返口氣。🥊',
    '鴨仔只喺開心嗰陣先游埋嚟。',
    '吊頸兔喺碼頭濺起一陣水花！💦',
    '巨B幫我計時瀡粉紅滑梯呀。',
    '黑裙兔頭先忍唔住偷笑咗一聲。',
    '手袋兔喺廣場幫我單車打氣！',
    '結B練完呼吸即刻唔再緊張。',
    '婚B同花裙兔灑嘅花瓣好靚。🌸',
    '木咀兔望住天花板數棉花糖。',
    '大B 2號烤粟米每十秒問熟未。🌽',
    '大B睇營火嘅手勢真係夠穩陣。',
    '半空見到 ROSE 同朋友吹夜風。',
    '避開聖誕檔串燈，唔好撞歪！✨',
    '地上出拳係武藝，天上係逍遙。🥋',
    '午睡輕輕拉鬆條頸帶就夠舒服。',
    '醒返一拉，三秒恢復掌門威嚴！',
    '牛油粟米陣香飄到過嚟啦。🌽',
    '烤香腸唔好心急，脆皮先好食！',
    '習武唔止練力，仲要練份從容。',
    '粗腳門弟子：記住笑住面對日頭。',
    '輕輕吸氣，成個廣場都靜晒。🌿',
    '按 K 練招前，記得先熱身呀！',
    '按 F 起飛，換個角度睇王國。',
    '輸咗慢踩比賽要請食紅蘿蔔！',
    '休息唔係偷懶，係為咗行更遠。',
    '有我在，粗腳門照住成條村！✨',
  ],
  shaggy: [
    '早起三個鐘，全為梳順啲長毛！🪮',
    '噓！我喺營火邊偷偷作緊新歌。🎵',
    '彈床慢動作跳起，似足拍 MV！🎬',
    '坐藍色 Aygo 兜風好有公路感。🚗',
    '喺拳館跳華爾滋閃避拳風！🥊',
    '聖誕兔差啲用絲帶包起我做熊！🎁',
    '轉轉盤轉到我見晒滿天星星。🌀',
    '開篷巴士頂層開日落演唱會！🚌',
    '東南小屋燈下寫歌卡住押韻。🕯️',
    '輕輕推我一吓，即刻戲精上身！🎭',
    '花裙兔以為我拍緊洗頭水廣告。',
    '白雪雪兔話我啲毛軟似雲朵！☁️',
    '只准摸三秒，唔好整亂我髮型！',
    '手袋兔好似偷聽到我首副歌。😳',
    '烤腸滋滋聲係我嘅天然節拍器。',
    '新歌暫名《微風與格仔蝴蝶結》。',
    '蠢蠢喺彈床隔離搶晒我鏡頭！😆',
    '大B揸車特登揀最多花瓣條路。💛',
    '揸太快隻垂右耳會變飛機翼！',
    '啡色粗腳兔問我學唔學功夫。',
    '白色粗腳兔出拳真係好有風！',
    '吊頸兔見我被當熊笑到震晒。😤',
    '黑裙兔睇我頭暈笑到破功！',
    '下次乖乖地坐搖搖板傾偈算。',
    '巨B喺巴士頂層跟住我打拍子！',
    '婚B同結B邀請我做駐唱嘉賓。💍',
    '木咀兔話我隻垂耳似大餅乾。🍪',
    '訓覺兔攬住枕頭發緊甜夢。💤',
    'Say my name 一推令我轉兩圈！',
    '大B 2號差啲睇到我慢動作暈低。',
    '烤棉花糖嘅甜味最易寫出情歌。',
    '深藍白格仔蝴蝶結絕不能歪！🎀',
    '蜜糖紅蘿蔔成日走入我歌詞度。',
    '半數歌詞俾晚風吹咗去鴨仔池。',
    '廣場草地夠軟，演暈低唔怕痛。',
    '限量版兔仔手感，唔係啤啤熊！',
    '想聽我哼歌？隨時過嚟 BBQ 區！',
    '夜晚散步最容易搵到新旋律。🌙',
    '頭等 VIP 巴士飛已為你留好。🎟️',
    '謝謝捧場，ROSE 隨時再登場！🌹',
  ],
  heartie: [
    '今朝巡村幫大家泊返好架車！🅿️',
    '檢查緊開篷巴士啲座位安全帶。🚌',
    '喺拳館靠聽聲連避五下海綿拳！🥊',
    '啱啱幫東北小屋拍鬆晒啲枕頭。🛏️',
    '喺教堂幫結B整理領帶好感動。📸',
    '幫吊頸兔推鞦韆，笑聲超響亮！🎠',
    '按 F 飛上天幫手袋兔搵返單車！🚁',
    '同大B 2號一齊去聖誕檔搬盒。🎁',
    '夜晚喺營火邊烤緊宵夜香腸！🌭',
    '行攰咗？過嚟攬住大B充下電！❤️',
    '鮮藍色 Aygo 泊返入格最安樂。',
    '蠢蠢同吊頸兔扮雪糕筒幫睇位。😆',
    '巨B坐巴士後排最闊落舒服。',
    '訓覺兔千祈唔好喺車站瞓著！',
    '木咀兔坐中間位唔怕吹親風。',
    '啡色粗腳兔話收我做榮譽弟子！',
    '白色粗腳兔用嘅拳套好軟熟。',
    '花裙兔同白雪雪兔搬晒暖被嚟。',
    '東南小屋張床已經拉到最直啦。',
    '一隻眼對取景器唔使瞇眼超正！',
    'ROSE 偷偷喺花門後面擺側面！🌹',
    '婚B條頭紗鋪好晒，靚到爆！💍',
    '企喺粉紅滑梯下面接住蠢蠢！🛝',
    '兩條長帽繩成日掃到人塊面。',
    '花籃單車原來泊咗喺鴨仔池邊。🚲',
    '飛起上嚟帽繩似直升機尾翼！',
    '手袋兔塞咗兩粒蜜桃糖俾我。🍑',
    '聖誕兔話下次請我哋飲熱朱！☕',
    '搬重嘢記得蹲低紮馬唔好傷腰。',
    '留咗串棉花糖俾黑裙兔食。🍡',
    'Say my name，宵夜番薯熟啦！🍠',
    '等大家熄燈瞓晒我先去休息。🌙',
    '衛衣啲心心每粒都係一份祝福。',
    '牛仔短褲夠輕便，飛天好輕鬆。',
    '左眼睇唔到，用心感受更清楚。✨',
    '轉彎慢少少，唔好搖跌零食呀。',
    '免費代客泊車券，隨時搵我拎！',
    '唔需要好完美，開心就已經夠。',
    '靠窗嗰張暖床特登留返俾你！',
    '大B嘅懷抱廿四小時免費開放！💛',
  ],
};

export const BATCH8_LINES_EN: Record<string, string[]> = {
  ribbonTan: [
    'Silent trampoline landing at dawn! 🤸',
    'Boxing ring is now a quiet tea circle. 🍵',
    'Duck pond pier water shines like glass. 🦆',
    'Okay, the pink slide was super fun! 🛝',
    'Slow-cycling trains deep core balance. 🚲',
    'Steady steps make the red carpet calm. 💒',
    'Swapped ribbon knot tips with Noel! 🎁',
    'West cottage naps double my energy. 🛏️',
    'Brush honey carrots slow over embers. 🥕',
    'Night ear-flying patrol feels peaceful. 🚁',
    'My mint ribbon measures midair wind! 🎀',
    'Silly almost bounced my bow right off! 😆',
    'Sleepy snoozed on the gym mat fast. 💤',
    'Gave the punching bags the day off. 🥊',
    'Ducks only drift over when they please.',
    'Mini B splashed water on the pier! 💦',
    'Giant B timed my pink slide zoom.',
    'Even Velvet giggled at my slide pose.',
    'Poppy cheered my slow bike drill!',
    'Deep breaths calmed Groom B right down.',
    'Floral tossed the prettiest petals. 🌸',
    'Muzui counts floating marshmallows.',
    'Big B #2 checks the corn every second. 🌽',
    'Big B tends the BBQ fire so steadily.',
    'Spotted ROSE strolling from the sky.',
    'Steer clear of Noel’s fairy lights! ✨',
    'Kung Fu on land, gliding in the sky. 🥋',
    'One crisp tug fixes my bow post-nap!',
    'Press K to train, press F to soar!',
    'Warm up before throwing any punches.',
    'Butter corn scent drifts this way! 🌽',
    'Slow-bike loser buys a honey carrot!',
    'Resting is how masters grow stronger.',
    'Chubby-Legs Dojo watches over all! ✨',
  ],
  shaggy: [
    'Three hours early just to brush fur! 🪮',
    'Shh! Secretly writing a BBQ ballad. 🎵',
    'Trampoline jumps feel like a slow MV! 🎬',
    'Blue Aygo rides scream road-trip movie. 🚗',
    'Waltzed past gym punches to save fur! 🥊',
    'Noel almost wrapped me as a bear! 🎁',
    'Spinner left me seeing twinkling stars. 🌀',
    'Sunset concert on the tour-bus deck! 🚌',
    'Writer’s block by the SE cottage lamp. 🕯️',
    'One tiny nudge and I am in scene! 🎭',
    'Floral thought I filmed a shampoo ad.',
    'Snowy says I am softer than a cloud! ☁️',
    'Three gentle pets max—save the fluff!',
    'Poppy almost heard my secret chorus! 😳',
    'Sizzling sausages are my drumbeat.',
    'New song: "Breeze and Gingham Bow."',
    'Silly totally photobombed my jump! 😆',
    'Big B picked the petaliest lane! 💛',
    'Go too fast and my ear turns wing!',
    'Brown Chubby-Legs offered a lesson.',
    'Mini B laughed at the bear mix-up! 😤',
    'Velvet giggled at my dizzy wobble.',
    'Sticking to gentle seesaw chats next.',
    'Giant B nodded along on the bus deck!',
    'Muzui called my ear a big biscuit. 🍪',
    'Sleepy is already hugging a pillow. 💤',
    'Say my name nudged me into a twirl!',
    'Marshmallows inspire the sweetest lines.',
    'Navy gingham bow must stay crisp! 🎀',
    'Half my lyrics blew to the ducks!',
    'Plaza grass is soft for fake faints.',
    'Limited-edition bunny, NOT a bear!',
    'VIP bus-concert seat saved for you! 🎟️',
    'ROSE is always ready for an encore! 🌹',
  ],
  heartie: [
    'Morning valet patrol: car parked neat! 🅿️',
    'Checking tour-bus seats before rollout. 🚌',
    'Dodged five foam taps by sound alone! 🥊',
    'Fluffed every NE cottage pillow fresh. 🛏️',
    'Helped fix Groom B’s tie at the chapel. 📸',
    'Pushed Mini B high on the swings! 🎠',
    'Flew up to spot Poppy’s missing bike! 🚁',
    'Stacked gift boxes with Big B #2! 🎁',
    'Grilling late-night BBQ sausages! 🌭',
    'Tired? Come grab a Big B recharge hug! ❤️',
    'Blue Aygo looks great back in its lot.',
    'Silly and Mini B played traffic cones! 😆',
    'Roomy back row saved for Giant B.',
    'Hope Sleepy did not nap at the stop!',
    'Muzui gets a cozy, sheltered bus seat.',
    'Both twins called me honorary student!',
    'Floral and Snowy brought warm blankets.',
    'SE cottage beds are tucked super neat.',
    'One eye fits the camera—no squinting!',
    'ROSE snuck behind the floral arch! 🌹',
    'Bride B’s veil looked truly radiant! 💍',
    'Catching Silly off the pink slide! 🛝',
    'My hoodie strings tickle everyone!',
    'Found the flower bike by the pond pier. 🚲',
    'Poppy gave me two sweet peach candies! 🍑',
    'Noel promised us hot cocoa next time! ☕',
    'Saved a marshmallow for Velvet! 🍡',
    'Say my name, your sweet potato is hot! 🍠',
    'Last to turn off the lights tonight. 🌙',
    'Every knit heart holds a wish for you.',
    'One eye, sharp instincts, full heart. ✨',
    'Free valet pass—ask me anytime!',
    'Saved the window bed just for you!',
    'Big B hugs are open 24/7 for free! 💛',
  ],
};
