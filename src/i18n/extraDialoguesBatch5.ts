import type { DialogueScript } from './dialogues';

/**
 * Batch 5 extra interactive dialogue scripts (zh-TW, Hong Kong Cantonese)
 * for maple, plum, and willow.
 * 10 fresh scripts per rabbit (30 total), each with 3 total openings
 * (opening + 2 openingVariants).
 */
export const BATCH5_DIALOGUES_ZH: Record<string, DialogueScript[]> = {
  maple: [
    {
      opening: [
        '黃昏企喺水塘條木碼頭影相，水面金閃閃好似鋪咗一層碎金咁靚！🌇',
        '最得意係有兩隻鴨仔特登排到左右對稱游過嚟，好似幫我做免費背景模特兒～',
      ],
      openingVariants: [
        [
          '（拎住裙角望向水面）你睇下日落嗰陣個水塘倒影，連我條暗秋花裙都閃閃發光！',
          '頭先結B同婚B喺遠處仲幫我拍手，話呢張相直頭可以印做村莊明信片～✨',
        ],
        [
          '黃昏係全村最魔幻嘅影相時間，企喺木碼頭邊轉個半身，成張相即刻變油畫！📸',
          '不過啲鴨仔好識搶鏡，我一數三，佢哋就齊齊點頭同我一齊入鏡🦆',
        ],
      ],
      choices: [
        {
          label: '我幫你同啲鴨仔影張大合照！',
          reply: [
            '好呀！記住要由低少少角度影，咁先影到裙擺同成片金色水面～✨',
            '等陣我請啲鴨仔食幾粒碎餅乾，多謝佢哋做我今晚嘅最佳配角！',
          ],
        },
        {
          label: '鴨仔都識得欣賞你條復古花裙～',
          reply: [
            '哈哈佢哋嘅審美眼光果然一流！暗秋碎花配夕陽真係點影都唔會輸🍁',
            '下次黃昏我哋再約埋 Say my name 同黑裙兔一齊嚟木碼頭打卡啦！',
          ],
        },
      ],
      farewellCloud: '黃昏木碼頭等你影相！🌇',
    },
    {
      opening: [
        '頭先我着住條復古花裙去北面公園玩粉紅滑梯，滑落嚟嗰下裙擺飄到好似蝴蝶翼！🦋',
        '吊頸兔同 ROSE 喺下面拍晒手，仲話我連瀡滑梯都瀡到好似行緊時裝騷～',
      ],
      openingVariants: [
        [
          '邊個話着優雅長裙唔可以玩韆鞦同粉紅滑梯呀？只要姿態擺得好就滿分！✨',
          '我頭先盪韆鞦盪到半空，陣微風吹起我對白耳仔，感覺好似飛入咗繪本世界～',
        ],
        [
          '（輕輕整理裙擺）北面公園張粉紅滑梯其實好襯我條暗秋花裙，一粉一復古超特別！',
          'ROSE 頭先仲幫我計時，話我落地嗰下定格甫士簡直零瑕疵～🌸',
        ],
      ],
      choices: [
        {
          label: '下轉一齊盪韆鞦睇邊個高啲！',
          reply: [
            '冇問題呀！不過我會保持微笑同對腳微微併攏，就算飛高啲都要夠優雅～✨',
            '陣間搵吊頸兔幫我哋喺下面數拍子，一齊盪到望見廣場屋頂！',
          ],
        },
        {
          label: '瀡滑梯都唔起皺，好犀利喎！',
          reply: [
            '嘿嘿，呢個係我練咗好耐嘅秘密：落地前要輕輕托住裙邊再轉半個圈！',
            '下次你想學呢招優雅落地術，我可以免費開班教你㗎～',
          ],
        },
      ],
      farewellCloud: '優雅瀡滑梯大成功！✨',
    },
    {
      opening: [
        '我好鍾意去西南邊 BBQ 營火燒棉花糖，但係又好驚啲煙味痴落我條花裙度！🔥',
        '所以我發明咗「優雅兩步距離燒烤法」——手臂伸直、眼神溫柔、完全唔會燻親～',
      ],
      openingVariants: [
        [
          '頭先大B遞咗支蜜糖紅蘿蔔俾我燒，我即刻企去上風位擺好最靚側面！🥕',
          '燒到啲棉花糖金黃微脆，陣香甜味飄過嚟，比香水仲要治癒～✨',
        ],
        [
          '（嗅一嗅袖口）好彩頭先企得啱風向，我條暗秋花裙仲係淡淡花香，零煙味！',
          '不過大B喺旁邊笑我，話我燒塊棉花糖好似主持緊高級晚宴咁認真😂',
        ],
      ],
      choices: [
        {
          label: '幫我燒一粒金黃棉花糖啦！',
          reply: [
            '包喺我身上！我要慢慢轉動支竹籤，確保每一面都均勻焦香先交俾你～',
            '陣間配埋一條熱辣辣蜜糖紅蘿蔔，保證係全村最精緻嘅宵夜！✨',
          ],
        },
        {
          label: '你連燒烤都可以咁有氣質！',
          reply: [
            '多謝誇獎呀～無論去到邊度，保持輕鬆優雅嘅心情就係最好嘅配飾！',
            '下次圍住營火傾偈，我帶條格仔野餐布過嚟一齊歎茶～',
          ],
        },
      ],
      farewellCloud: '上風位優雅燒棉花糖～',
    },
    {
      opening: [
        '頭先我挨住廣場嗰架鮮藍色 Toyota Aygo 影咗輯復古公路大片，型到不得了！🚗',
        '大B 2號同手袋兔喺旁邊做導演，係咁叫我「望向遠方、想像緊自己去海邊度假」！',
      ],
      openingVariants: [
        [
          '鮮藍色車身配我條暗秋碎花裙，撞色效果竟然意外地夾，好似歐洲經典電影海報！✨',
          '手袋兔仲借咗個小巧手袋俾我拎住，即刻成個造型升級做封面人物～👜',
        ],
        [
          '（撥一撥耳仔）你有冇覺得架鮮藍 Toyota Aygo 其實係全村最搶眼嘅流動影樓？',
          '頭先我靠喺車門邊微笑，大B 2號話個畫面靚到似賣緊度假明信片！📸',
        ],
      ],
      choices: [
        {
          label: '下次一齊拍張雙人公路海報！',
          reply: [
            '正呀！你坐喺車頭邊負責酷酷咁望鏡頭，我喺隔離轉個圈揚起裙擺～✨',
            '拍完即刻擺去廣場同大家分享，片名就叫《兔兔夏日大冒險》！',
          ],
        },
        {
          label: '手袋兔做造型師一定好專業！',
          reply: [
            '係呀！佢連我隻手拎手袋要高幾多公分都幫我微調，專業到我差啲以為自己出道！',
            '下次約埋你，等佢幫我哋設計全套復古出遊穿搭啦～',
          ],
        },
      ],
      farewellCloud: '鮮藍Aygo影大片好正！',
    },
    {
      opening: [
        '唔好以為我只會去花拱門影相呀，頭先我特登去咗西邊拳館影一輯「柔中帶剛」寫真！🥊',
        '企喺擂台邊挨住個沙包，暗秋花裙配熱血拳館，反差感簡直一百昏！📸',
      ],
      openingVariants: [
        [
          '白色粗腳兔同啡色粗腳兔頭先喺西邊拳館幫我做背景保鏢，個氣勢勁到爆！✨',
          '我企喺中間優雅咁舉起隻手微微擺甫士，啲雜誌封面都係咁樣構圖㗎～',
        ],
        [
          '（輕輕拍一拍手）原來西邊拳館嘅燈光打落擂台好有戲劇感，好似舞台聚光燈咁！',
          '雖然我一拳都冇打落沙包度，但係單憑眼神已經贏咗全場焦點啦～',
        ],
      ],
      choices: [
        {
          label: '反差萌寫真一定好受歡迎！',
          reply: [
            '係咪呢！優雅唔代表唔可以有型，間中轉換下場景先會有新驚喜～✨',
            '白色粗腳兔仲問我幾時幫佢哋影一輯「粗腳時尚特輯」添！',
          ],
        },
        {
          label: '有冇順便試下打兩下沙包？',
          reply: [
            '我輕輕掂咗一下，個沙包完全冇郁，反而我自己向後彈咗半步哈哈！😂',
            '睇嚟打拳都係交返俾佢哋，我專心做拳館攝影總監好過啦～',
          ],
        },
      ],
      farewellCloud: '拳館時尚大片拍完啦！',
    },
    {
      opening: [
        '你有冇試過㩒 F 開耳仔直升機飛上半空？我頭先一升空，條復古花裙即刻綻放成把花傘！🚁',
        '巨B喺下面抬頭望住我，話我好似一朵識飛嘅蒲公英喺藍天飄過～✨',
      ],
      openingVariants: [
        [
          '（開心地摸下耳仔）開耳仔直升機嗰陣，對白耳仔轉到「呼呼」聲，喺高處望落村好夢幻！',
          '最緊要係降落嗰下要慢慢收翼，咁裙擺先會輕輕飄落嚟，唔會亂晒大龍～',
        ],
        [
          '我頭先試飛到水塘上空，望見自己個小小倒影喺水面漂浮，感覺好似做咗仙子！',
          '巨B仲喺草地幫我指揮降落方向，搞到我好似揸緊一架復古花瓣飛機～',
        ],
      ],
      choices: [
        {
          label: '一齊飛上天影張空中合照！',
          reply: [
            '好主意！我哋一左一右停喺廣場上空，以成條兔兔王國做背景～✨',
            '不過要記住睇實前方，唔好邊笑邊轉到飛去撞咗樹頂呀！',
          ],
        },
        {
          label: '蒲公英仙子呢個稱號好襯你！',
          reply: [
            '聽見都覺得好浪漫呀～我決定以後每次飛上天都係「花裙航空頭等艙」起飛！',
            '隨時歡迎你買飛搭順風耳仔直升機，免費包送夕陽靚景～',
          ],
        },
      ],
      farewellCloud: '花裙航空準備起飛啦！',
    },
    {
      opening: [
        '我頭先喺陽光廣場睇大家㩒 K 練功夫，點知睇睇下俾我改編成一套「優雅絲帶舞」！✨',
        '黑裙兔同 Say my name 跟住我一齊出招，出掌變轉腕、踢腿變點腳，靚到成場人都望住！',
      ],
      openingVariants: [
        [
          '其實練功夫同跳古典舞好似，都要企得直、節奏穩，仲要有自信嘅眼神！',
          '頭先 Say my name 話我嗰招「花瓣旋風轉」睇落好溫柔，其實轉得快到見唔到裙角～',
        ],
        [
          '（優雅地揮一揮手）哼哈！唔係呀，應該係輕輕咁——「呼～轉圈～定格！」',
          '黑裙兔話下次聖誕晚會，我哋三個可以上台表演呢套功夫舞蹈混合騷！✨',
        ],
      ],
      choices: [
        {
          label: '我想報名學你套花瓣功夫舞！',
          reply: [
            '好呀！第一課好簡單：企直微笑，跟住將每個功夫動作放慢少少加個轉身～',
            '你咁聰明，實好快就成為我哋功夫舞團嘅首席拍檔！✨',
          ],
        },
        {
          label: '喺廣場表演一定全場爆滿！',
          reply: [
            '到時我哋留返最前排貴賓席俾你，仲要記得幫我哋大聲歡呼拍手！',
            '等我去再加多兩招優雅謝幕禮，保證驚艷全條村～',
          ],
        },
      ],
      farewellCloud: '花瓣功夫舞陣間再練！',
    },
    {
      opening: [
        '今朝太陽剛升起，我喺東南小屋幫張床鋪整返平，仲執咗幾塊靚靚落葉放喺窗邊！🍁',
        '點知我行開去沖杯花茶，返嚟發現訓覺兔已經差啲捲入張被鋪度做主角瞓覺！😂',
      ],
      openingVariants: [
        [
          '東南小屋朝早啲陽光斜斜咁照落張床，暖笠笠又柔和，直頭係家居雜誌嘅夢幻角落！☀️',
          '我頭先擺好個瓷杯準備影相，訓覺兔迷迷糊糊行過嚟問我呢度係咪五星級午睡房～',
        ],
        [
          '（輕輕微笑）就算係簡簡單單嘅小屋日常，只要加少少心思執企理，心情都會即刻變好！',
          '今朝我喺窗台邊曬太陽邊飲茶，聽住外面啲雀仔聲，真係舒服到唔想出門～',
        ],
      ],
      choices: [
        {
          label: '你連佈置小屋都咁有品味！',
          reply: [
            '多謝呀～我覺得靚嘅角落唔需要好多裝飾，陽光同好心情就夠晒數！✨',
            '下次你行到攰，隨時入東南小屋一齊歎杯熱花茶休息下～',
          ],
        },
        {
          label: '訓覺兔肯定係全村最忠實試睡員！',
          reply: [
            '哈哈佢仲邊合埋眼邊俾咗張床「十粒星滿分」，話連被單都聞到陽光味！',
            '我最後都係忍唔住幫佢輕輕冚好被，再躡手躡腳行出嚟搵你傾偈～',
          ],
        },
      ],
      farewellCloud: '東南小屋等你歎花茶～',
    },
    {
      opening: [
        '夜晚街燈一著，東邊婚禮教堂條紅地氈會變得好似鋪滿星光咁夢幻！✨',
        '我頭先約咗婚B同白雪雪兔一齊嚟行夜光紅地氈，三個人影出嚟好似童話故事封面～',
      ],
      openingVariants: [
        [
          '（望住暖黃街燈）白晝嘅婚禮教堂好清新，但係夜晚燈光下條紅地氈先至最有電影感！',
          '白雪雪兔企喺我隔離仲識得自然反光，直頭係全村最貼心嘅天然打光師😂',
        ],
        [
          '夜晚嘅兔兔王國特別安靜，只有街燈同紅地氈靜靜地發亮，行上去心情都變柔和～',
          '婚B話佢最鍾意呢個鐘數過嚟散步，因為可以一次過望見繁星同花拱門！',
        ],
      ],
      choices: [
        {
          label: '夜光紅地氈散步聽落好浪漫！',
          reply: [
            '係呀，陣間天再黑少少，我哋一齊慢慢行一轉，感受下夜晚嘅微風～✨',
            '記住行慢少少，等街燈幫我哋拉出長長嘅優雅影子！',
          ],
        },
        {
          label: '白雪雪兔真係自帶反光板喎！',
          reply: [
            '哈哈佢自己都好自豪㗎！不過我哋應承咗佢全程唔會踢起一粒塵，保護佢身白毛～',
            '夜晚影相有佢喺身邊，連閃光燈都可以慳返唔使開！',
          ],
        },
      ],
      farewellCloud: '街燈下紅地氈好夢幻✨',
    },
    {
      opening: [
        '頭先我玩北面公園個轉轉盤轉到有啲暈，落嚟嗰陣仲俾蠢蠢唔小心輕輕推咗一下！',
        '好彩我即刻順勢轉多一個華麗芭蕾圈企穩，木咀兔喺隔離即刻舉起手指話「十分滿分」！✨',
      ],
      openingVariants: [
        [
          '（忍唔住笑）原來平時練咁多轉圈真係有用！就算俾朋友玩下輕輕一推，都可以變身舞台動作！',
          '蠢蠢頭先仲以為我係特登表演雜技，喺旁邊學我轉圈結果自己轉去咗花叢邊😂',
        ],
        [
          '北面公園個轉轉盤其實好好玩，只要捉實扶手、微笑望向前方，就唔會驚失儀啦！',
          '不過落轉轉盤嗰兩秒一定要企穩，如果唔係就等於幫大家表演即興圓舞曲～',
        ],
      ],
      choices: [
        {
          label: '你嘅優雅應變能力真係無敵！',
          reply: [
            '嘿嘿，我嘅座右銘係：就算差啲失平衡，都要當佢係排練好嘅舞步！✨',
            '下次你唔小心推到我，記住要順手接住我隻手一齊謝幕呀～',
          ],
        },
        {
          label: '木咀兔俾十分好難得㗎喎！',
          reply: [
            '係呀！平時佢淨係酷酷咁點下頭，頭先居然認真舉晒兩隻手讚好，搞到我好開心！',
            '下次我哋再約齊大家去轉轉盤挑戰最優雅落地獎～',
          ],
        },
      ],
      farewellCloud: '華麗轉身永遠滿分！✨',
    },
  ],

  plum: [
    {
      opening: [
        '我好想食西南邊 BBQ 營火啲煨番薯、牛油粟米同香腸，但係我超驚俾炭灰燻黑！🍠',
        '好彩大B同巨B超好人，我企喺五步外嘅乾淨上風位揮手，佢哋就負責做「無煙速遞員」！',
      ],
      openingVariants: [
        [
          '（緊緊護住條灰紫色圍裙）陣烤香腸同牛油粟米味香到我流口水，但我一定要守住防灰防線！',
          '大B頭先話要幫我拎個大紙板擋煙，雖然好搞笑，但我真係好感動～😂',
        ],
        [
          'BBQ 營火係全村最香嘅地方，亦都係我呢身奶白毛最大嘅考驗！🔥',
          '我已經喺袋入面備好三包濕紙巾，食完煨番薯即刻抹嘴，保證零醬汁殘留～',
        ],
      ],
      choices: [
        {
          label: '我幫你做專屬燒烤速遞員！',
          reply: [
            '哇太好啦！我要一條微焦牛油粟米，仲要記住唔好帶住煙霧跑過嚟呀～🌽',
            '作為回報，我送你一包檸檬香味嘅頂級濕紙巾，保證抹完香噴噴！✨',
          ],
        },
        {
          label: '煨番薯真係抵擋唔住誘惑～',
          reply: [
            '係呀！擘開仲出緊熱氣嗰下最幸福，只要小心啲唔好掂到黑炭皮就完美！',
            '陣間我哋坐喺乾淨石凳度一人一半，一邊吹風一邊慢慢歎～',
          ],
        },
      ],
      farewellCloud: '無煙速遞員麻煩晒你！',
    },
    {
      opening: [
        '每次去北面公園玩搖搖板同彈床之前，我都會先做一次「三秒防塵檢驗」！✨',
        '頭先同吊頸兔玩搖搖板，白色粗腳兔仲好貼心咁幫我用乾布抹乾淨張凳先俾我坐～',
      ],
      openingVariants: [
        [
          '（拎出濕紙巾輕輕一抹）你睇下，張搖搖板抹完立立令，坐上去連啡色格仔衫都唔怕整污糟！',
          '跳彈床嗰陣我都好放心，因為白色粗腳兔幫我彈走晒上面啲細細粒草碎啦～',
        ],
        [
          '北面公園其實好乾淨，但係我喺草地行過去嗰陣總係會躡手躡腳，好似跳緊芭蕾舞！',
          '吊頸兔笑我跳彈床跳得最高，原來係因為我驚隻腳沾到泥塵～😂',
        ],
      ],
      choices: [
        {
          label: '你真係全村最細心嘅清潔隊長！',
          reply: [
            '嘻嘻，多謝認可！其實我只係想大家玩得開心之餘，又可以保持乾乾淨淨～🤍',
            '下次你去玩彈床前，隨時叫我幫你做一秒閃電除塵！',
          ],
        },
        {
          label: '一齊玩搖搖板肯定好輕鬆！',
          reply: [
            '好呀！我哋兩邊輕輕一上一下，唔好彈太急，咁我對白耳仔就可以優雅飄起～',
            '記住落嚟嗰陣踩返去乾爽草地，唔好踩中泥氹呀！',
          ],
        },
      ],
      farewellCloud: '彈床防塵檢驗滿分！✨',
    },
    {
      opening: [
        '唔好以為我唔敢入西邊拳館呀，我頭先特登帶咗一疊摺到方方正正嘅純白毛巾做後勤隊長！🥊',
        '啡色粗腳兔同大B 2號打完沙包即刻有香噴噴濕紙巾抹面，佢哋讚我係全館最重要嘅拍檔！',
      ],
      openingVariants: [
        [
          '（整理手腕上嘅摺巾）打拳流晒汗最需要乾淨毛巾，所以西邊拳館點可以少咗我呢？',
          '我企喺擂台角落一邊幫佢哋加油，一邊順手幫個沙包拍走少少灰塵～✨',
        ],
        [
          '西邊拳館啲氣氛好熱血！我雖然唔打拳，但我幫大B 2號抹乾張休息凳抹到反光！',
          '啡色粗腳兔話有我喺度，連個拳館都多咗陣淡淡嘅薰衣草肥皂香～💜',
        ],
      ],
      choices: [
        {
          label: '最佳後勤隊長非你莫屬！',
          reply: [
            '好開心呀～原來保持整潔都可以幫到打拳嘅朋友，感覺自己都變咗半個冠軍！✨',
            '下次你去拳館運動，記住嚟搵我領取 VIP 冰涼濕紙巾一條！',
          ],
        },
        {
          label: '你連沙包都順便抹埋咁好笑？',
          reply: [
            '哈哈忍唔住嘛！見到邊度有少少灰塵我就手痕想拍走佢～😂',
            '個沙包而家靚到可以當鏡照，大B 2號都話唔捨得打落去！',
          ],
        },
      ],
      farewellCloud: '純白毛巾隨時為你候命',
    },
    {
      opening: [
        '廣場嗰架鮮藍色 Toyota Aygo 抹得立立令，我頭先忍唔住借佢個車頭蓋當鏡照！🚗',
        '點知照照下檢查我個啡色格仔衣領有冇歪，俾 Say my name 撞正笑咗我成分鐘！😂',
      ],
      openingVariants: [
        [
          '（對住空氣照一照耳仔）架鮮藍 Toyota Aygo 反光效果好到連我邊條白毛翹起都睇得一清二楚！',
          'Say my name 話以後我哋出門唔使帶細鏡，直接行去車頭蓋集合就得～✨',
        ],
        [
          '我最欣賞乾乾淨淨、冇一粒塵嘅車身！每次行過架鮮藍 Toyota Aygo 我都會忍唔住讚兩句！',
          '不過我一定唔會用隻手直接摸，免得留低指紋破壞咗佢完美嘅反光～',
        ],
      ],
      choices: [
        {
          label: '我幫你睇下耳仔有冇歪啦～',
          reply: [
            '哇多謝你！點呀，左右對唔對稱？條灰紫色圍裙嘅蝴蝶結有冇鬆到？💜',
            '有你做我嘅流動儀容顧問，我安心晒，可以昂首闊步去散步啦！',
          ],
        },
        {
          label: '架車平時一定係你偷偷幫手抹！',
          reply: [
            '噓……其實有時見到車頭有塊落葉，我會用枝小羽毛輕輕掃走佢啦～🍃',
            '保持成條兔兔王國閃閃發亮，係我每日最微小但最開心嘅任務！',
          ],
        },
      ],
      farewellCloud: '立立令反光最令人開心',
    },
    {
      opening: [
        '我搭開篷觀光巴士最鍾意坐上層第一排，但係坐低之前一定要先用迷你黏毛轆掃一掃張凳！🚌',
        '木咀兔同黑裙兔每次都默默等我完成呢套「登車儀式」，然後先齊齊坐低吹風～✨',
      ],
      openingVariants: [
        [
          '開篷觀光巴士陣微風好清爽，吹到我啲白毛蓬鬆鬆，但係我會祈禱千祈唔好吹啲花粉過嚟！',
          '黑裙兔坐喺我隔離仲搞笑，話如果真係有花瓣飄落嚟，就當係佢幫我擋住一半～',
        ],
        [
          '（從袋拎出小扇子）搭巴士兜風真係好寫意，喺上層望落去，成條村乾乾淨淨似個模型！',
          '木咀兔話我坐車個樣好似一位巡視整潔度嘅溫柔小市長～',
        ],
      ],
      choices: [
        {
          label: '下班巴士留個乾淨位俾我！',
          reply: [
            '冇問題！我會提早用濕紙巾同黏毛轆幫你準備好全車最 spotless 嘅寶座～✨',
            '陣間我哋一齊喺上層吹住涼風，睇晒成條村嘅靚景！',
          ],
        },
        {
          label: '小市長呢個稱號好襯你呀！',
          reply: [
            '哈哈如果我真係做市長，第一條規定就係：每日免費派發香噴噴濕紙巾同泡泡浴！',
            '第二條就係：全村泥氹都要掛上可愛提醒牌，叫大家跳住過～',
          ],
        },
      ],
      farewellCloud: '巴士頭等潔淨座留俾你',
    },
    {
      opening: [
        '我啱啱幫架花籃單車畫咗一張「零泥氹終極路線圖」，由東北小屋一路踩到陽光廣場！🚲',
        '花裙兔睇完大讚好，因為條路線既乾淨又會經過最多靚花叢，影相踩車一舉兩得～🌸',
      ],
      openingVariants: [
        [
          '踩花籃單車最怕唔小心碌過濕濕哋嘅草地，濺到兩粒泥點落我條灰紫色圍裙！',
          '所以我每朝都會巡一次路，邊條路最乾爽平順，我閉埋眼都背得出嚟～✨',
        ],
        [
          '（輕輕拍一拍單車花籃）花籃入面啲花雖然好靚，但我特登揀晒唔會甩花粉嗰啲，咁就唔怕染黃！',
          '花裙兔話同我一齊踩單車最安心，因為連鞋底都唔會沾到半點泥～',
        ],
      ],
      choices: [
        {
          label: '借你張零泥氹地圖參考下！',
          reply: [
            '梗係得啦！我仲喺上面畫晒星星記號，標明邊度風大、邊度有遮陰石凳～✨',
            '下次我哋可以一齊沿住條五星級乾淨路線慢慢踩去水塘邊！',
          ],
        },
        {
          label: '你連花粉都揀過，太專業啦！',
          reply: [
            '嘿嘿，奶白色毛兔仔嘅生存智慧嘛！既要靚又要白雪雪，缺一不可～🤍',
            '你隨時可以坐上嚟，我叮叮噹噹載你去廣場兜個乾淨圈！',
          ],
        },
      ],
      farewellCloud: '零泥氹單車之旅出發！',
    },
    {
      opening: [
        '我今日發現咗一個改變兔生嘅秘密：只要㩒 F 開耳仔直升機離地兩吋飄住行，就永遠唔會整污糟隻腳！🚁',
        '蠢蠢喺隔離睇到目瞪口呆，仲問我係咪學識咗唔使行路嘅魔法～✨',
      ],
      openingVariants: [
        [
          '（興奮地拍拍手）離地浮起少少之後，就算下面有落葉定係濕草地，我都可以優雅飄過去！',
          '唯一缺點係轉得太耐對耳仔會有少少痠，要搵張乾淨長凳降落唞唞氣～',
        ],
        [
          '我頭先試過用耳仔直升機喺東北小屋門口低空飛行，連一粒塵都冇踩到，簡直係天才發明！',
          '蠢蠢即刻跟住我飛，結果佢唔小心飛高咗三倍，喺上面向我大聲揮手😂',
        ],
      ],
      choices: [
        {
          label: '呢招離地防污術真係好天才！',
          reply: [
            '係咪呢！我覺得自己可以寫一本《白毛兔仔的優雅懸浮指南》啦～🤍',
            '下次落完微雨，我哋就一齊開耳仔直升機去廣場集合，零泥點！',
          ],
        },
        {
          label: '小心飛太低掃到啲草呀！',
          reply: [
            '多謝提醒！我已經計好數，保持離地半呎係最安全又唔會俾雀仔嚇親嘅高度～',
            '陣間我飛過去搵你，你記得幫我睇實下面有冇乾淨落腳點呀！',
          ],
        },
      ],
      farewellCloud: '懸浮防污模式啟動啦！',
    },
    {
      opening: [
        '我頭先行過聖誕兔個禮物檔，見到啲雪白包裝紙同銀色絲帶，靚到我企喺度欣賞咗好耐！🎀',
        '手套兔仲幫我攞起三條絲帶對比，話「呢條米白、呢條純白、而你係最可愛嘅奶油白」！🤍',
      ],
      openingVariants: [
        [
          '（雙眼發光）聖誕兔檔口嘅包裝紙摺得好似新熨好咁平，連我呢個整潔控都覺得超治癒！✨',
          '手袋兔頭先話，聖誕兔啲蝴蝶結工整到好似用尺量過一樣～',
        ],
        [
          '我問聖誕兔啲白色絲帶會唔會好易整污糟，佢好溫柔咁話只要用心愛惜就會永遠閃亮！',
          '聽完佢咁講，我覺得自己每日認真擦毛梳毛真係一件好浪漫嘅事～',
        ],
      ],
      choices: [
        {
          label: '奶油白聽落又軟又好食！',
          reply: [
            '喂呀！我係用嚟欣賞同輕輕摸嘅奶油白，唔係甜品店嘅忌廉呀～😂',
            '不過如果你讚我可愛，我可以考慮喺聖誕節包份靚禮物送俾你！',
          ],
        },
        {
          label: '一齊去幫聖誕兔整理絲帶啦！',
          reply: [
            '好呀！我最鍾意將啲絲帶由淺色排到深色，整齊到令人心情大好～✨',
            '順便問下佢今年有冇出新款淡紫色包裝紙，配我條圍裙一定好靚！',
          ],
        },
      ],
      farewellCloud: '聖誕檔口絲帶好治癒～',
    },
    {
      opening: [
        '今朝太陽咁好，我將東北小屋同西邊小屋啲被鋪都攞出嚟曬到香噴噴、軟綿綿！☀️',
        '訓覺兔同 ROSE 聞到陣太陽味即刻飛奔過嚟，話呢個係全村最幸福嘅味道～',
      ],
      openingVariants: [
        [
          '（深深吸一口氣）你聞下，曬過太陽嘅純白棉被真係有一種神奇嘅暖笠笠清香！✨',
          '我幫每張枕頭都輕輕拍鬆，訓覺兔一挨落去即刻話「我宣佈今日唔起身啦」😂',
        ],
        [
          '我每日最鍾意嘅時刻之一，就係下午陽光暖烘烘嗰陣，同 ROSE 喺屋企旁邊整理被單！',
          '摸落去爽爽脆脆冇半點濕氣，夜晚攬住瞓覺肯定會發好甜嘅夢～',
        ],
      ],
      choices: [
        {
          label: '曬完太陽嘅被鋪真係好吸引！',
          reply: [
            '係呀！陣間太陽落山前我會幫你留一張最鬆軟嘅枕頭，等你隨時嚟打個盹～💜',
            '不過記住上床之前要拍乾淨隻腳仔，唔好帶草碎上去呀！',
          ],
        },
        {
          label: '訓覺兔肯定即刻舉手報名午睡！',
          reply: [
            '佢仲快過我講完句嘢就已經蓋好半張被啦，真係全村睡眠速度冠軍！😂',
            '等佢瞓醒我哋再一齊去廣場曬下黃昏太陽～',
          ],
        },
      ],
      farewellCloud: '太陽味棉被等你嚟歎☀️',
    },
    {
      opening: [
        '頭先我喺東邊婚禮教堂條紅地氈旁邊，發明咗一招超溫柔嘅功夫（K）「輕風除塵掌」！✨',
        '輕輕一揮手，地氈上面啲碎花瓣會依然整齊，但係細細粒灰塵就會乖乖飛走～',
      ],
      openingVariants: [
        [
          '（輕輕向前推出雙掌）呼——你睇，連婚B同結B都讚我呢招幫條紅地氈保持到閃閃發亮！',
          '以前我覺得功夫好大力會揚起灰塵，原來放輕一百倍之後就可以用嚟做清潔～',
        ],
        [
          '婚禮教堂咁神聖又靚，我一定要確保婚B嘅白紗同我啲白毛一樣零污漬！🤍',
          '頭先結B仲跟住我一齊練「輕風除塵掌」，兩隻兔對住空氣慢慢揮手，畫面好搞笑😂',
        ],
      ],
      choices: [
        {
          label: '呢招溫柔功夫好有創意呀！',
          reply: [
            '多謝誇獎！如果大家想學，我可以開班授徒，叫「白雪雪潔淨太極班」～✨',
            '每日朝早練五分鐘，既可以強身健體，又可以幫成條村掃走灰塵！',
          ],
        },
        {
          label: '婚B同結B一定好感激你！',
          reply: [
            '見到佢哋喺乾淨嘅紅地氈上笑得咁開心，我都覺得自己心入面暖笠笠～💜',
            '陣間我再巡多一轉花拱門，確保今日一切都完美無瑕！',
          ],
        },
      ],
      farewellCloud: '輕風除塵掌練成啦！✨',
    },
  ],

  willow: [
    {
      opening: [
        '頭先黃昏我企喺水塘木碼頭數鴨仔：一、二、三……咦！有隻潛咗落水之後，變成咗五隻？！🦆',
        '我問花裙兔同木咀兔，啲鴨仔係咪一潛入水就會「啵」一聲分裂變多一隻㗎？🤔',
      ],
      openingVariants: [
        [
          '（皺住眉頭數手指）明明頭先只有四隻鴨仔游過木碼頭，點解轉個頭又多咗一隻？',
          '木咀兔好認真咁同我講「可能係鴨仔開緊秘密派對」，我而家更加好奇啦！✨',
        ],
        [
          '水塘啲鴨仔真係全村最難數嘅算術題！我每次數到「三」，佢哋就齊齊調頭游！😂',
          '花裙兔叫我數佢哋個尾唔好數個頭，點知我望望下又掛住睇夕陽唔記得數到幾多～',
        ],
      ],
      choices: [
        {
          label: '其實係隔離有新鴨仔游咗過嚟！',
          reply: [
            '哦——原來唔係潛水變魔術呀！哈哈怪唔之得我點數都唔同數目啦！😄',
            '咁我而家再去木碼頭數多一次，今次如果數到十隻，我請佢哋食麵包碎！',
          ],
        },
        {
          label: '一齊幫每隻鴨仔改個名再數！',
          reply: [
            '天才主意！第一隻叫阿嘎、第二隻叫阿呱、第三隻叫……咦點解全部都似阿嘎？🤔',
            '算啦哈哈，總之全部都係好朋友，一齊叫佢哋「阿嘎家族」就最易記！',
          ],
        },
      ],
      farewellCloud: '鴨仔一隻兩隻又忘記啦',
    },
    {
      opening: [
        '我啱啱喺北面公園做咗個好偉大嘅科學實驗：瀡完粉紅滑梯即刻去玩轉轉盤！✨',
        '結果我發現——向左轉十個圈會頭暈，但係向右轉十個圈……咦，點解變得更加暈呀？！😂',
      ],
      openingVariants: [
        [
          '（暈陀陀咁揮手）北面公園張粉紅滑梯好得意，每次瀡落嚟我個肚仔都會「咯咯」笑咁痕！',
          '吊頸兔喺下面大叫「再嚟一次」，我話好呀，結果行行下竟然爬錯咗去隔離個轉轉盤～',
        ],
        [
          '我頭先諗住試下喺轉轉盤度數天上有幾多舊雲，點知轉到最後全部雲都連成咗一條棉花糖！☁️',
          '吊頸兔話我落轉轉盤行路個樣好似一隻開心嘅小企鵝左右搖擺～',
        ],
      ],
      choices: [
        {
          label: '停低深呼吸，就會冇咁暈啦！',
          reply: [
            '呼——吸——呼——咦，你由三隻兔仔變返做一隻啦！呢招好神奇喎！😄',
            '多謝你呀！等我歇多兩秒，陣間我哋一齊慢慢瀡一次粉紅滑梯～',
          ],
        },
        {
          label: '棉花糖白雲聽落好好味喎！',
          reply: [
            '係咪呢！下次我哋一齊喺轉轉盤轉三個圈，再一齊舉起手扮咬舊雲～✨',
            '不過記住唔好真係轉足十個圈，唔係又唔記得邊邊係出口啦！',
          ],
        },
      ],
      farewellCloud: '轉完左圈再轉右圈～😄',
    },
    {
      opening: [
        '大件事呀！我頭先喺西南邊 BBQ 營火燒緊一粒棉花糖，轉個頭佢竟然神奇消失咗！🔥',
        '我仲以為俾陣營火煙偷食咗，點知大B同巨B指住我嘴角笑到跌落草地……原來我自己食咗！😂',
      ],
      openingVariants: [
        [
          '（抹一抹嘴角）怪唔之得我頭先覺得個口甜甜哋啦！我以為係空氣特別香甜添！',
          '巨B話佢從來未見過有兔仔自己食完自己條蜜糖紅蘿蔔，仲要認真報案搵失物～🥕',
        ],
        [
          '西南邊 BBQ 營火有個好神奇嘅魔法：我每次拎住支竹籤諗住再燒多三秒，一眨眼就淨返支空籤！',
          '大B好人到即刻再遞咗粒大棉花糖俾我，仲叫我「今次要一邊望住一邊食」～✨',
        ],
      ],
      choices: [
        {
          label: '破案啦！真兇就係你自己個肚仔！',
          reply: [
            '哈哈蠢蠢偵探社今次竟然捉到自己！好彩我個肚仔話佢係因為太好味先忍唔住！😄',
            '為咗慶祝破案成功，陣間我哋一齊去燒多兩粒棉花糖啦！',
          ],
        },
        {
          label: '下次我幫你睇實粒棉花糖！',
          reply: [
            '好呀！如果我唔記得又咬咗落去，你要大聲提醒我「係你自己食㗎，唔好搵煙霧算帳」！',
            '有你做美食守護員，我以後肯定唔會再鬧失蹤案啦～✨',
          ],
        },
      ],
      farewellCloud: '棉花糖去咗我肚仔度～',
    },
    {
      opening: [
        '我頭先坐喺北面公園張搖搖板度等咗十分鐘，以為佢會好似飛機咁載我飛上雲！☁️',
        '跟住白色粗腳兔話要搵人坐對面先識郁，佢一坐低——「嗖」一聲我真係差啲飛上天呀！😂',
      ],
      openingVariants: [
        [
          '（開心地跳兩下）頭先我同白色粗腳兔、啡色粗腳兔一齊玩彈床，我想跳上去摘一舊白雲帶返屋企！',
          '雖然未掂到雲，但係我喺半空見到成條村變到細細粒，好似玩具盒咁好玩～✨',
        ],
        [
          '我決定將北面公園張搖搖板改名叫「蠢蠢牌唔會飛太遠嘅火箭」！🚀',
          '啡色粗腳兔喺隔離計時，我坐喺最高點嗰陣仲順便幫全村數咗有幾多棵樹（雖然數漏咗一半）～',
        ],
      ],
      choices: [
        {
          label: '下次我坐對面同你玩搖搖板！',
          reply: [
            '太好啦！我哋一齊喊「三、二、一、起飛」，輪流上到最高點睇風景～✨',
            '我保證我唔會喺中途突然見到蝴蝶就跳走㗎……應該唔會掛！😄',
          ],
        },
        {
          label: '摘唔到雲，不如用棉花糖頂住先！',
          reply: [
            '對唔住呀！呢個諗法太聰明啦！軟綿綿又白雪雪，根本就係迷你白雲～',
            '而且棉花糖仲唔會飄走，真係比天上舊雲乖好多！',
          ],
        },
      ],
      farewellCloud: '搖搖板火箭準備起飛！',
    },
    {
      opening: [
        '我頭先行入西邊拳館，見到個大沙包掛喺度，就很有禮貌咁同佢講咗聲「你好呀」！🥊',
        '跟住我㩒 K 輕輕篤咗佢一下，點知佢擺返過嚟「啵」一聲撞返我個鼻，嚇到我跳起！😂',
      ],
      openingVariants: [
        [
          '（摸住個鼻哥）原來西邊拳館個沙包識得還手㗎！大B 2號喺隔離笑到連拳套都差啲甩咗！',
          '我以為佢想同我玩拍手遊戲，所以又輕輕篤多佢一下，佢又「啵」返我一下，幾有禮貌喎～',
        ],
        [
          '西邊拳館好大好型呀！我爬上擂台諗住學大家打功夫，點知淨係打咗一招「向四方鞠躬」！',
          '大B 2號讚我係全館最有禮貌嘅拳手，仲教我打完沙包要記得企後少少～✨',
        ],
      ],
      choices: [
        {
          label: '沙包其實係同你打緊招呼呀！',
          reply: [
            '哇我就知佢係好朋友！下次我去西邊拳館，我要帶朵細花送俾佢……雖然佢冇手拎～😄',
            '我就放喺佢旁邊，再輕輕同佢「啵」一下額頭做見面禮！',
          ],
        },
        {
          label: '最有禮貌拳手呢個稱號好啱你！',
          reply: [
            '多謝！我決定以後每次出功夫之前都要先問對方「唔好意思，我可以輕輕篤你一下嗎？」',
            '咁樣肯定會成為全村最和平嘅拳王！✨',
          ],
        },
      ],
      farewellCloud: '沙包朋友下次再啵一下',
    },
    {
      opening: [
        '我頭先不停撳架花籃單車個鈴鐺「叮鈴鈴、叮鈴鈴」，因為聽落好似一首超開心嘅歌！🚲',
        '但係唱完之後我突然呆咗……咦，呢架單車係我頭先踩過嚟，定係佢本來就泊喺呢度㗎？🤔',
      ],
      openingVariants: [
        [
          '（歪住個頭）叮鈴鈴！ROSE 同手袋兔頭先聽到鈴鐺聲以為有雪糕車，跑過嚟結果淨係見到我！😂',
          '我即刻邀請佢哋一齊合奏「叮鈴鈴交響曲」，花籃入面啲花好似都跟住節奏搖擺～',
        ],
        [
          '我覺得架花籃單車好叻，我行到去邊好似都見到佢，可能佢暗中鍾意跟住我一齊探險！',
          '手袋兔偷偷同我講：「其實係你一直喺廣場繞緊同一個圈呀蠢蠢～」😄',
        ],
      ],
      choices: [
        {
          label: '花籃單車係屬於全村大家嘅！',
          reply: [
            '哦——咁我即係冇踩錯人哋架車啦，好彩！✨',
            '陣間我哋一齊踩去廣場轉個圈，你負責踩踏板，我負責不停叮鈴鈴配樂！',
          ],
        },
        {
          label: '叮鈴鈴交響曲我想聽現場版！',
          reply: [
            '好呀！曲目叫《紅蘿蔔掉進水塘裡》，歌詞只有「叮鈴、叮鈴、嘩——」！',
            'ROSE 同手袋兔已經係頭號粉絲，你而家係二號VIP觀眾啦～😄',
          ],
        },
      ],
      farewellCloud: '叮鈴鈴～開心單車歌！',
    },
    {
      opening: [
        '我頭先行過東邊婚禮教堂，見到條長長嘅紅地氈，仲以為係一條超級大條嘅士多啤梨軟糖！🍓',
        '好彩我未彎低腰聞，婚B同結B就走過嚟笑住同我打招呼，我即刻大聲祝佢哋「生日快樂」！😂',
      ],
      openingVariants: [
        [
          '（尷尬又開心地笑）啊係喎，唔係生日係結婚！我頭先即刻改口講咗十次「永遠開心」！✨',
          '東邊婚禮教堂個花拱門靚到好似彩虹咁，企喺下面我差啲唔記得自己叫咩名～',
        ],
        [
          '我好鍾意東邊婚禮教堂條紅地氈，踩上去好有儀式感，好似自己變咗紅蘿蔔國王！',
          '結B仲借咗部教堂相機俾我睇，話頭先影到我望住花拱門發呆個樣好似一幅可愛畫～📸',
        ],
      ],
      choices: [
        {
          label: '祝佢哋開心就一定唔會錯！',
          reply: [
            '係咪呢！無論係結婚、生日定係普通星期三，最緊要都係開心！😄',
            '下次我再去婚禮教堂，我會先喺心入面默念三次「係恭喜結婚，唔係吹蠟燭」！',
          ],
        },
        {
          label: '紅地氈的確好似士多啤梨色！',
          reply: [
            '我就話唔係得我一個人覺得似啦！好彩我夠忍得住冇試下咬一啖～',
            '陣間我哋去 BBQ 場搵真正可以食嘅嘢，唔好再對住地氈流口水啦！',
          ],
        },
      ],
      farewellCloud: '恭喜婚B結B永遠開心！',
    },
    {
      opening: [
        '我頭先跑去聖誕兔個禮物檔，話我有一個超級無敵重要嘅聖誕願望要講俾佢聽！🎄',
        '點知一望見檔口啲閃閃燈飾，我即刻唔記得咗……結果許咗個願話要「三件開心事加牛油粟米」！🌽',
      ],
      openingVariants: [
        [
          '（摸住後尾枕）白雪雪兔頭先好落力咁幫我估我原本想許咩願，估咗十樣我都話「好像係又好像唔係」！',
          '聖誕兔反而笑得好溫柔，話「三件開心事加牛油粟米」係佢今年聽過最正嘅願望～✨',
        ],
        [
          '聖誕兔個檔口啲燈泡好似一粒粒會發光嘅糖果，我每次行埋去個腦就會自動變白！',
          '好彩聖誕兔幫我抄低咗喺張紙仔度，話到時怕我連自己許過願都唔記得～😂',
        ],
      ],
      choices: [
        {
          label: '呢個願望其實好完美喎！',
          reply: [
            '真係㗎？咁第一件開心事就係今日撞到你傾偈，仲淨返兩件同埋一條牛油粟米！😄',
            '如果牛油粟米太大條，我分一半俾你一齊食，開心即刻變雙倍！',
          ],
        },
        {
          label: '下次寫喺樹葉上面就唔會忘記！',
          reply: [
            '好主意！不過如果我唔記得張樹葉擺咗喺邊點算？……不如寫喺我頭頂朵藍花旁邊！🌸',
            '咁樣每個朋友見到都可以順便幫我讀返出嚟提醒我～',
          ],
        },
      ],
      farewellCloud: '三件開心事加牛油粟米',
    },
    {
      opening: [
        '昨晚我搭開篷觀光巴士兜風，發現路邊啲街燈一直跟住架車一閃一閃咁跑！💡',
        '我喺上層大聲同黑裙兔同 Say my name 講：「快睇！啲街燈同我哋鬥緊快呀！」🚌',
      ],
      openingVariants: [
        [
          '（興奮地揮動雙手）夜晚搭開篷觀光巴士好似坐住一架飛船穿梭喺星星同街燈之間！✨',
          'Say my name 喺下面向我揮手，我揮返轉頭揮得太投入，差啲唔記得架車轉咗彎～',
        ],
        [
          '昨晚我喺巴士上層諗咗好耐：到底係架車行得快，定係啲街燈識得排隊向後跑呢？🤔',
          '黑裙兔溫柔咁話「不如我哋下次一齊再搭多轉慢慢研究」，佢真係好好人呀～',
        ],
      ],
      choices: [
        {
          label: '夜晚嘅街燈真係好似會發光嘅星星！',
          reply: [
            '係呀！一盞接一盞，好似幫我哋照住條路返去搵 BBQ 同好朋友～✨',
            '今晚天黑我哋再一齊搭多轉，睇下最後係巴士贏定街燈贏！',
          ],
        },
        {
          label: '佢哋企喺原地幫大家照路㗎～',
          reply: [
            '哦——原來啲街燈咁乖，企足成晚都唔走開！怪唔之得我次次都會搵到返屋企嘅路！😄',
            '下次行過街燈下面，我要同佢哋輕輕講聲「辛苦晒，多謝你」！',
          ],
        },
      ],
      farewellCloud: '街燈同巴士鬥快出發！',
    },
    {
      opening: [
        '頭先我入屋企搵枕頭午睡，點知唔記得東南小屋定西邊小屋先係我張床！🛌',
        '我抱住個枕頭想同訓覺兔交換，結果佢唔小心喺夢入面輕輕推咗我一下，我即刻喺草地碌咗個圈！😂',
      ],
      openingVariants: [
        [
          '（開心地拍拍牛仔短褲）頭先俾人輕輕一推碌落草地，原來草地軟綿綿咁，碌起上嚟好似包壽司咁好玩！',
          '訓覺兔瞓醒之後問我做乜喺門口笑到碌地，我仲已經唔記得咗原本想搵邊張枕頭～',
        ],
        [
          '我覺得我嘅超能力就係「每張床都好似係我第一次瞓咁新鮮」！✨',
          '頭先訓覺兔話只要我喺自己個枕頭下面放一塊樹葉就唔會認錯，問題係我唔記得係邊隻顏色嘅樹葉～🍃',
        ],
      ],
      choices: [
        {
          label: '咁你成日都有驚喜都幾幸福呀！',
          reply: [
            '係咪呢！唔記得煩惱、次次都好似新探險，每日都係滿滿嘅開心紅利！😄',
            '陣間如果你都想試下碌草地變兔仔壽司，記住叫埋我一齊玩呀！',
          ],
        },
        {
          label: '我幫你記住你張床喺邊啦！',
          reply: [
            '哇多謝你呀！咁你就係我嘅「蠢蠢專用超級記憶小幫手」啦～✨',
            '不過如果我陣間又問你「我頭先搵你記乜嘢話」，你唔好笑我太耐呀！',
          ],
        },
      ],
      farewellCloud: '碌個圈變開心兔仔壽司',
    },
  ],
};

/**
 * Batch 5 extra interactive dialogue scripts (en) — exact mirror of BATCH5_DIALOGUES_ZH.
 */
export const BATCH5_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  maple: [
    {
      opening: [
        'Taking photos on the pond wooden pier at dusk is pure magic—the water glows like spun gold! 🌇',
        'Even better, two ducks swam past in perfect symmetry like my free background models~',
      ],
      openingVariants: [
        [
          '(Holds her hem, gazing at the water) Look at the sunset reflection—even my dark autumn-floral dress sparkles!',
          'Groom B and Bride B cheered from afar and said this shot belongs on a village postcard~ ✨',
        ],
        [
          'Dusk is the dreamiest hour for photos; one half-turn on the wooden pier turns the whole scene into a painting! 📸',
          'Those ducks love the spotlight too—the moment I counted to three, they both nodded right into the frame 🦆',
        ],
      ],
      choices: [
        {
          label: 'Let me snap a group photo with the ducks!',
          reply: [
            'Yes, please! Shoot from a tiny bit lower so you catch my skirt flare and all that golden water~ ✨',
            'I will toss the ducks a few crumb treats afterward for being tonight’s finest co-stars!',
          ],
        },
        {
          label: 'Even the ducks admire your vintage dress~',
          reply: [
            'Haha, their taste in fashion is clearly top-tier! Autumn florals and sunset light never miss 🍁',
            'Next dusk, let’s invite Say my name and Velvet down to the pier for a full shoot!',
          ],
        },
      ],
      farewellCloud: 'Meet me at the pier at dusk! 🌇',
    },
    {
      opening: [
        'I just rode the pink slide at the north playground in my vintage floral dress—my skirt fluttered like butterfly wings! 🦋',
        'Mini B and ROSE clapped at the bottom and said I even turn sliding into a runway show~',
      ],
      openingVariants: [
        [
          'Who says you cannot ride the swings and pink slide in an elegant dress? Good posture gets full marks! ✨',
          'When I swung up high, the breeze lifted my white ears and I felt like I had flown into a storybook~',
        ],
        [
          '(Smooths her skirt gently) That pink slide pairs surprisingly well with dark autumn florals—sweet meets vintage!',
          'ROSE even timed my landing and declared my freeze-frame pose completely flawless~ 🌸',
        ],
      ],
      choices: [
        {
          label: 'Let’s see who can swing higher next!',
          reply: [
            'You are on! I will still keep a calm smile and neat paws—graceful even up in the sky~ ✨',
            'We can ask Mini B to count the beat from below until we can see the plaza rooftops!',
          ],
        },
        {
          label: 'Zero wrinkles after a slide—impressive!',
          reply: [
            'Hehe, that is my long-practiced secret: lift the hem lightly right before landing and add a half-twirl!',
            'If you ever want to learn my graceful landing technique, I will gladly teach you for free~',
          ],
        },
      ],
      farewellCloud: 'Graceful slide landing achieved! ✨',
    },
    {
      opening: [
        'I adore roasting marshmallows at the SW BBQ campfire, yet I worry about smoke clinging to my floral dress! 🔥',
        'So I invented the "Elegant Two-Step Roast"—arm extended, gentle smile, and completely smoke-free~',
      ],
      openingVariants: [
        [
          'Big B just handed me a honey carrot to roast, so I immediately stepped upwind and struck my best side profile! 🥕',
          'Once a marshmallow turns crisp and golden, that sweet toasted scent is even lovelier than perfume~ ✨',
        ],
        [
          '(Sniffs her sleeve) Phew, I picked the exact right breeze—my vintage dress still smells like soft petals, zero smoke!',
          'Though Big B laughed beside me and said I roast marshmallows like I am hosting a fancy gala 😂',
        ],
      ],
      choices: [
        {
          label: 'Roast a golden marshmallow for me too!',
          reply: [
            'Leave it to me! I will turn the skewer slowly so every side is evenly toasted before handing it over~',
            'Pair it with a warm honey carrot and you have the daintiest late-night treat in the village! ✨',
          ],
        },
        {
          label: 'You even make a BBQ look classy!',
          reply: [
            'Thank you~ Wherever you go, a relaxed and graceful mood is always the prettiest accessory!',
            'Next time we chat by the campfire, I will bring a checkered picnic cloth so we can sip tea too~',
          ],
        },
      ],
      farewellCloud: 'Upwind marshmallow roasting~',
    },
    {
      opening: [
        'I just leaned against the bright blue Toyota Aygo in the plaza for a vintage road-trip photoshoot—so chic! 🚗',
        'Big B #2 and Poppy directed from the side, calling out, "Gaze into the distance like you are off to the seaside!"',
      ],
      openingVariants: [
        [
          'That bright blue paint next to my dark autumn-floral dress creates the loveliest contrast—like a classic European film poster! ✨',
          'Poppy even lent me a tiny handbag to hold, instantly upgrading the whole look to magazine-cover level~ 👜',
        ],
        [
          '(Tucks an ear back) Don’t you think the bright blue Toyota Aygo is secretly the village’s most stylish photo studio?',
          'I gave one gentle smile by the door and Big B #2 said it looked straight off a holiday postcard! 📸',
        ],
      ],
      choices: [
        {
          label: 'Let’s shoot a duo road-trip poster next!',
          reply: [
            'Ooh, yes! You lean by the hood with a cool gaze at the lens while I twirl my skirt beside you~ ✨',
            'Then we will share it across the plaza under the title "Bunny Summer Escape"!',
          ],
        },
        {
          label: 'Poppy must be such a pro stylist!',
          reply: [
            'She truly is! She even adjusted how many inches high I held the bag—I almost felt like a movie star!',
            'Next time, bring yourself along and she can style a matching vintage outing look for both of us~',
          ],
        },
      ],
      farewellCloud: 'Bright blue Aygo photoshoot! 🚗',
    },
    {
      opening: [
        'Don’t think I only pose under floral arches—I just visited the west Boxing Gym for a "soft meets strong" editorial! 🥊',
        'Standing beside the ring and leaning on a punching bag in my autumn-floral dress gave 100/10 contrast! 📸',
      ],
      openingVariants: [
        [
          'White Chubby-Legs and Brown Chubby-Legs even stood in the background as my bodyguards—such dramatic energy! ✨',
          'I stood right in the center with one graceful raised paw; real magazine covers are framed just like that~',
        ],
        [
          '(Claps lightly) Who knew the west Boxing Gym lighting over the ring feels just like a theater spotlight?',
          'I didn’t throw a single punch at the bag, yet one confident gaze stole the entire show~',
        ],
      ],
      choices: [
        {
          label: 'That contrast shoot will be a huge hit!',
          reply: [
            'Right?! Elegance can still look bold—switching up the scenery always sparks fresh surprises~ ✨',
            'White Chubby-Legs even asked when I will photograph a "Chubby-Legs Fashion Special" for them!',
          ],
        },
        {
          label: 'Did you try tapping the punching bag?',
          reply: [
            'I gave it one tiny tap—the bag didn’t budge an inch, while I bounced half a step backward, haha! 😂',
            'Looks like boxing is best left to them; I will happily stay the gym’s creative director~',
          ],
        },
      ],
      farewellCloud: 'Gym fashion shoot wrapped! 📸',
    },
    {
      opening: [
        'Have you tried pressing F for ear-helicopter flying? The second I lifted off, my floral skirt opened like a blooming umbrella! 🚁',
        'Giant B looked up from below and said I looked like a floating dandelion drifting across the blue sky~ ✨',
      ],
      openingVariants: [
        [
          '(Pats her ears happily) When my white ears spin with a gentle whoosh, the whole village looks like a dream from up high!',
          'The trick is slowing down softly as you land so your skirt settles neatly instead of tangling~',
        ],
        [
          'I hovered above the duck pond earlier and saw my tiny reflection floating on the water—just like a little fairy!',
          'Giant B even waved me in like runway crew on the grass, making me feel like a vintage petal airplane~',
        ],
      ],
      choices: [
        {
          label: 'Let’s take a mid-air photo together!',
          reply: [
            'Brilliant idea! We can hover side by side above the plaza with all of Rabbit Kingdom below us~ ✨',
            'Just keep an eye ahead so we don’t giggle ourselves straight into a treetop!',
          ],
        },
        {
          label: 'Dandelion fairy suits you so well!',
          reply: [
            'Oh, that sounds so romantic~ From now on, every flight I take is "Floral Airlines First Class"!',
            'You are welcome aboard anytime—complimentary sunset views included~',
          ],
        },
      ],
      farewellCloud: 'Floral Airlines ready for takeoff!',
    },
    {
      opening: [
        'While watching everyone practice kung fu (K) in the sunny plaza, I remixed the moves into an "Elegant Ribbon Dance"! ✨',
        'Velvet and Say my name joined right in—palm strikes became wrist turns, kicks became toe-taps, and everyone watched in awe!',
      ],
      openingVariants: [
        [
          'Kung fu and classical dance are actually quite alike: tall posture, steady rhythm, and a confident gaze!',
          'Say my name said my "Petal Whirlwind Spin" looks gentle, even though my skirt blurs when I spin fast~',
        ],
        [
          '(Sweeps a paw gracefully) Hi-yah! Wait, no—make it softly like: "Whoosh~ twirl~ strike a pose!"',
          'Velvet said the three of us should perform this kung-fu-dance mashup at the next holiday party! ✨',
        ],
      ],
      choices: [
        {
          label: 'Sign me up for Petal Kung Fu Dance!',
          reply: [
            'Gladly! Lesson one is simple: stand tall, smile, and add a graceful spin to each gentle move~',
            'You are a quick learner—you will be our troupe’s star partner in no time! ✨',
          ],
        },
        {
          label: 'A plaza show would pack the whole crowd!',
          reply: [
            'We will save the very front VIP seat just for you, so remember to cheer loudly!',
            'Let me go polish two extra fancy curtain-call bows to dazzle the entire village~',
          ],
        },
      ],
      farewellCloud: 'Petal dance rehearsal later! ✨',
    },
    {
      opening: [
        'At sunrise I smoothed the bed in the southeast cottage and arranged a few pretty autumn leaves along the windowsill! 🍁',
        'Then I stepped away to brew floral tea—and returned to find Sleepy nearly curled right inside the blanket as the star! 😂',
      ],
      openingVariants: [
        [
          'Morning sunlight slants so warmly across the southeast cottage bed; it looks straight out of a cozy home magazine! ☀️',
          'I set down my teacup for a photo, and Sleepy wandered over half-asleep asking if this was a five-star nap suite~',
        ],
        [
          '(Smiles warmly) Even a quiet cottage morning lifts my spirits right away when everything is tidied with a little care!',
          'Sipping tea by the sunlit window while listening to the birds outside almost made me stay in all day~',
        ],
      ],
      choices: [
        {
          label: 'You have such great taste in decorating!',
          reply: [
            'Thank you~ A lovely corner does not need much—just warm sunshine and a happy heart! ✨',
            'Whenever your paws feel tired, pop by the southeast cottage for a cozy cup of tea anytime~',
          ],
        },
        {
          label: 'Sleepy is the village’s #1 bed tester!',
          reply: [
            'Haha, he gave the bed "ten stars out of five" with his eyes shut and said the sheets smelled like sunshine!',
            'In the end I gently tucked him in and tiptoed back outside to chat with you~',
          ],
        },
      ],
      farewellCloud: 'Floral tea awaits in SE cottage~',
    },
    {
      opening: [
        'Once the night street lamps switch on, the east Wedding Chapel’s red carpet looks like it is sprinkled with starlight! ✨',
        'I strolled down it with Bride B and Snowy earlier, and the three of us looked like a storybook cover~',
      ],
      openingVariants: [
        [
          '(Gazes at a warm street lamp) The chapel feels fresh by day, but under evening lamps the red carpet is pure cinema!',
          'Snowy standing beside me naturally bounces the light too—truly the sweetest built-in reflector in town 😂',
        ],
        [
          'Rabbit Kingdom grows so peaceful at night, with only the street lamps and red carpet softly glowing~',
          'Bride B says this is her favorite hour to stroll because she can see the stars and floral arch together!',
        ],
      ],
      choices: [
        {
          label: 'A starlit red-carpet walk sounds lovely!',
          reply: [
            'It truly is! When it gets a bit darker, let’s stroll slowly and enjoy the cool evening breeze~ ✨',
            'Remember to walk gently so the lamps stretch out long, elegant shadows behind us!',
          ],
        },
        {
          label: 'Snowy really is a walking reflector!',
          reply: [
            'Haha, she is quite proud of it! Of course, we promised not to kick up a single speck of dust near her fur~',
            'With her around for night photos, we don’t even need the camera flash!',
          ],
        },
      ],
      farewellCloud: 'Starlit red carpet feels dreamy ✨',
    },
    {
      opening: [
        'I got a little dizzy on the north playground spinner earlier, and Silly accidentally gave me a playful shove when I stepped off!',
        'Luckily I spun it right into a grand ballet pirouette, and Muzui instantly gave me a "10 out of 10"! ✨',
      ],
      openingVariants: [
        [
          '(Giggles softly) All those twirl practices really paid off! Even a playful nudge turns into a stage finale!',
          'Silly thought I was putting on an acrobatics show and tried copying me, spinning straight toward the flowers 😂',
        ],
        [
          'The north playground spinner is actually loads of fun—just hold the rail, smile ahead, and stay poised!',
          'Just be steady for those first two seconds stepping off, or you will start an impromptu waltz~',
        ],
      ],
      choices: [
        {
          label: 'Your graceful recovery is unbeatable!',
          reply: [
            'Hehe, my motto is: even if you wobble, pretend it was choreographed all along! ✨',
            'If you ever playfully nudge me, catch my paw so we can take a bow together~',
          ],
        },
        {
          label: 'A 10/10 from Muzui is super rare!',
          reply: [
            'I know! Usually he just gives a cool little nod, so seeing both paws raised made my whole day!',
            'Let’s gather everyone at the spinner next time for a "Most Graceful Landing" contest~',
          ],
        },
      ],
      farewellCloud: '10/10 graceful pirouette! ✨',
    },
  ],

  plum: [
    {
      opening: [
        'I really crave the roasted sweet potato, butter corn, and sausage at the SW BBQ campfire—yet I dread getting soot on my fur! 🍠',
        'Thank goodness Big B and Giant B are so sweet: I wave from five steps upwind, and they act as my "smoke-free couriers"!',
      ],
      openingVariants: [
        [
          '(Shields her dusty-lavender apron) That grilled sausage and butter corn smell divine, but I must hold the soot defense line!',
          'Big B offered to hold up a giant cardboard shield to block the smoke—silly, yet honestly so touching~ 😂',
        ],
        [
          'The BBQ campfire is the tastiest spot in the village, and the biggest test for my cream-white fur! 🔥',
          'I already packed three packs of wet wipes so I can dab right after my sweet potato with zero smudges~',
        ],
      ],
      choices: [
        {
          label: 'I will be your personal BBQ courier!',
          reply: [
            'Oh, hooray! I would love one lightly toasted butter corn—and please don’t sprint over trailing smoke~ 🌽',
            'In return, you get a pack of my deluxe lemon-scented wet wipes—guaranteed squeaky clean! ✨',
          ],
        },
        {
          label: 'Roasted sweet potato is hard to resist~',
          reply: [
            'Isn’t it? Breaking it open while it is steaming is pure bliss, as long as I dodge the charcoal skin!',
            'Let’s share one on a spotless stone bench later while enjoying the clean breeze~',
          ],
        },
      ],
      farewellCloud: 'Thanks, smoke-free BBQ courier!',
    },
    {
      opening: [
        'Before playing on the seesaw or trampoline at the north playground, I always run a "three-second dust check"! ✨',
        'Earlier with Mini B, White Chubby-Legs even wiped the seesaw seat clean with a dry cloth before I sat down~',
      ],
      openingVariants: [
        [
          '(Swipes a wet wipe gently) Look how gleaming the seesaw is now—my brown gingham blouse is totally safe!',
          'The trampoline feels spotless too, because White Chubby-Legs bounced every tiny blade of grass right off it~',
        ],
        [
          'The north playground is quite tidy, yet I still tiptoe across the grass like a tiny ballet dancer!',
          'Mini B teased that I jump highest on the trampoline just to avoid touching any dust below~ 😂',
        ],
      ],
      choices: [
        {
          label: 'You are the most thorough tidy-captain!',
          reply: [
            'Hehe, thank you! I just love when everyone can play happily and stay sparkling clean too~ 🤍',
            'Call me anytime before you jump on the trampoline for a one-second lightning dust-off!',
          ],
        },
        {
          label: 'A gentle seesaw ride sounds so relaxing!',
          reply: [
            'Yes! Let’s go softly up and down without bouncing too fast, so my white ears float neatly~',
            'Just step off onto the dry grass afterward and watch out for muddy puddles!',
          ],
        },
      ],
      farewellCloud: 'Trampoline dust check: 10/10! ✨',
    },
    {
      opening: [
        'Don’t think I avoid the west Boxing Gym—I just marched in as cornerman with a stack of crisp, snow-white towels! 🥊',
        'Brown Chubby-Legs and Big B #2 got fresh scented wet wipes after punching the bags and called me the gym’s MVP!',
      ],
      openingVariants: [
        [
          '(Adjusts a neatly folded towel) Working out calls for clean towels, so how could the west Boxing Gym manage without me?',
          'I cheer from the corner of the ring and gently brush off any stray dust from the punching bags too~ ✨',
        ],
        [
          'The energy in the west Boxing Gym is amazing! I don’t box, yet I polished the rest bench until it sparkled for Big B #2!',
          'Brown Chubby-Legs says the whole gym now smells lightly of lavender soap whenever I drop by~ 💜',
        ],
      ],
      choices: [
        {
          label: 'Best cornerman goes straight to you!',
          reply: [
            'Aww, thank you~ Helping my boxing friends stay fresh makes me feel like half a champion too! ✨',
            'Next time you train at the gym, come claim one VIP chilled wet wipe from me!',
          ],
        },
        {
          label: 'You even dusted the punching bags?',
          reply: [
            'Haha, I couldn’t help myself! Whenever I spot a speck of dust, my paws just itch to brush it away~ 😂',
            'The bag shines like a mirror now—Big B #2 says he almost feels bad punching it!',
          ],
        },
      ],
      farewellCloud: 'Crisp white towels on standby!',
    },
    {
      opening: [
        'The bright blue Toyota Aygo in the plaza is polished so shiny that I used its hood as a mirror earlier! 🚗',
        'I was checking whether my brown gingham collar was straight when Say my name caught me and giggled for a full minute! 😂',
      ],
      openingVariants: [
        [
          '(Checks her ears in the air) That bright blue Toyota Aygo reflects so clearly I can spot a single stray white fluff!',
          'Say my name joked that we don’t need pocket mirrors anymore—we can just meet at the car hood~ ✨',
        ],
        [
          'Nothing delights me more than a spotless, dust-free finish! I admire the bright blue Toyota Aygo every time I pass!',
          'Of course I never touch it with bare paws—no fingerprints allowed to ruin that perfect shine~',
        ],
      ],
      choices: [
        {
          label: 'Let me check if your ears are even~',
          reply: [
            'Oh, thank you! Well? Are both ears symmetrical? Is my lavender pinafore bow still neat? 💜',
            'With you as my traveling tidy-advisor, I feel totally ready to stroll in style!',
          ],
        },
        {
          label: 'I bet you secretly polish that car!',
          reply: [
            'Shh… if I ever spot a fallen leaf on the hood, I do gently sweep it off with a soft feather~ 🍃',
            'Keeping Rabbit Kingdom sparkling bright is my tiniest, happiest daily mission!',
          ],
        },
      ],
      farewellCloud: 'A spotless shine makes my day!',
    },
    {
      opening: [
        'I love the front row on the open-top tour bus, but before sitting down I always give the seat a quick pass with my mini lint roller! 🚌',
        'Muzui and Velvet patiently wait through my entire "boarding ritual" every single time before we enjoy the breeze~ ✨',
      ],
      openingVariants: [
        [
          'The open-top tour bus breeze makes my cream-white fur so fluffy—I just pray it doesn’t blow any pollen my way!',
          'Velvet sits beside me and jokes that if stray petals drift down, she will catch half of them for me~',
        ],
        [
          '(Pulls out a tiny hand-fan) Riding the upper deck is so relaxing—the whole village looks like a neat little toy town!',
          'Muzui said I look like a gentle little mayor inspecting the village’s cleanliness from above~',
        ],
      ],
      choices: [
        {
          label: 'Save me a spotless seat next ride!',
          reply: [
            'Consider it done! I will prepare the cleanest, lint-free throne on the bus with wet wipes and a roller~ ✨',
            'We will ride up top together, feel the cool wind, and take in the whole view!',
          ],
        },
        {
          label: 'Little mayor suits you perfectly!',
          reply: [
            'Haha, if I were mayor, rule one would be free scented wet wipes and bubble baths every day!',
            'Rule two: every mud puddle gets a cute little sign reminding everyone to hop right over it~',
          ],
        },
      ],
      farewellCloud: 'Spotless bus seat saved for you!',
    },
    {
      opening: [
        'I just drew an "Ultimate Zero-Puddle Route Map" for the flower-basket bike, from the northeast cottage straight to the sunny plaza! 🚲',
        'Floral loved it because it stays spotless and passes the prettiest blooms—cleanliness and photos in one ride~ 🌸',
      ],
      openingVariants: [
        [
          'My biggest fear on the flower-basket bike is rolling over damp grass and splashing two mud dots onto my lavender apron!',
          'So I scout every morning—I could tell you the driest, smoothest path with my eyes closed~ ✨',
        ],
        [
          '(Pats the bike basket gently) The flowers inside are gorgeous, and I carefully picked low-pollen ones so nothing stains yellow!',
          'Floral says cycling with me is the most relaxing because even our paws stay completely dust-free~',
        ],
      ],
      choices: [
        {
          label: 'Can I borrow your zero-puddle map?',
          reply: [
            'Of course! I even marked little stars for breezy spots and shady stone benches~ ✨',
            'Let’s cruise down that five-star spotless trail toward the duck pond together soon!',
          ],
        },
        {
          label: 'Even picking low-pollen blooms—pro!',
          reply: [
            'Hehe, classic cream-white bunny wisdom! Looking pretty and staying snow-white go paw in paw~ 🤍',
            'Hop on anytime and I will ring-a-ling you on a sparkling clean loop around the plaza!',
          ],
        },
      ],
      farewellCloud: 'Zero-puddle bike ride away! 🚲',
    },
    {
      opening: [
        'I discovered a life-changing secret today: if I press F and hover two inches up with ear-helicopter flying, my paws never get dirty! 🚁',
        'Silly stared in total amazement and asked if I had learned magic to skip walking forever~ ✨',
      ],
      openingVariants: [
        [
          '(Claps excitedly) Floating just above the ground lets me glide right past fallen leaves and damp grass effortlessly!',
          'The only catch is my ears get a tiny bit tired, so I still need a clean bench to land and rest~',
        ],
        [
          'I practiced low-altitude ear-helicopter hovering outside the northeast cottage—zero dust touched my paws, pure genius!',
          'Silly tried copying me right away, accidentally soared three times higher, and waved down happily 😂',
        ],
      ],
      choices: [
        {
          label: 'Hovering to dodge dirt is pure genius!',
          reply: [
            'Right?! I think I should publish "The White Bunny’s Guide to Graceful Hovering"~ 🤍',
            'After the next light drizzle, let’s both ear-helicopter straight to the plaza with zero mud!',
          ],
        },
        {
          label: 'Careful not to brush the grass tips!',
          reply: [
            'Good tip! I calculated that half a foot up is the safest height—clear of grass and below the birds~',
            'I will glide over to visit you soon; help me spot a nice clean landing patch!',
          ],
        },
      ],
      farewellCloud: 'Hover anti-dirt mode activated!',
    },
    {
      opening: [
        'I stopped by Noel’s Christmas gift stall earlier and admired the crisp snow-white tissue paper and silver ribbons forever! 🎀',
        'Poppy held three ribbons up to me and said, "That’s ivory, that’s pure white, and you are the cutest creamy-white!" 🤍',
      ],
      openingVariants: [
        [
          '(Eyes sparkling) The wrapping paper at Noel’s stall is folded as flat as fresh-ironed linen—pure bliss for a neat freak like me! ✨',
          'Poppy said Noel’s ribbon bows look so symmetrical you would swear he used a ruler~',
        ],
        [
          'I asked Noel if white ribbons get dirty easily, and he smiled and said anything cherished stays bright forever!',
          'Hearing that made my daily brushing routine feel wonderfully sweet and romantic~',
        ],
      ],
      choices: [
        {
          label: 'Creamy-white sounds soft and yummy!',
          reply: [
            'Hey now! I am "admire and gently pet" creamy-white, not bakery-frosting creamy-white~ 😂',
            'Still, since you called me cute, I might wrap a lovely little holiday gift for you!',
          ],
        },
        {
          label: 'Let’s help Noel sort his ribbons!',
          reply: [
            'Yes, please! Arranging ribbons from lightest to deepest shade makes my whole heart sing~ ✨',
            'Let’s also ask if he has new dusty-lavender paper to match my pinafore apron!',
          ],
        },
      ],
      farewellCloud: 'Noel’s ribbons are so soothing~',
    },
    {
      opening: [
        'The sunshine was so bright this morning that I aired out the blankets from the northeast and west cottages until they smelled like heaven! ☀️',
        'Sleepy and ROSE raced right over at the scent of sun-dried fluff and called it the happiest smell in the village~',
      ],
      openingVariants: [
        [
          '(Takes a deep, happy breath) Sniff that—blankets warmed by the sun have the most magical, cozy freshness! ✨',
          'I fluffed every pillow neatly, and the second Sleepy leaned on one he declared, "I am officially not getting up today" 😂',
        ],
        [
          'One of my favorite moments is tidying crisp bedsheets by the cottages with ROSE on a warm afternoon!',
          'They feel so airy and dry, guaranteed to bring the sweetest dreams once night falls~',
        ],
      ],
      choices: [
        {
          label: 'Sun-warmed blankets are irresistible!',
          reply: [
            'They really are! I will save the fluffiest pillow for you before sunset whenever you fancy a quick nap~ 💜',
            'Just remember to pat your paws clean before hopping in—no stray grass allowed!',
          ],
        },
        {
          label: 'Of course Sleepy signed up first!',
          reply: [
            'He was halfway under the blanket before I even finished my sentence—undisputed village nap champion! 😂',
            'Once he wakes up, we can all head to the plaza to catch the golden dusk sun~',
          ],
        },
      ],
      farewellCloud: 'Sun-fresh blankets await you ☀️',
    },
    {
      opening: [
        'Beside the east Wedding Chapel’s red carpet earlier, I invented an ultra-gentle kung fu (K) move: the "Breezy Dust-Sweep Palm"! ✨',
        'One soft whoosh keeps every decorative petal neatly in place while whisking stray specks of dust right away~',
      ],
      openingVariants: [
        [
          '(Pushes both palms out gently) Whoosh—see? Even Bride B and Groom B thanked me for keeping the red carpet gleaming!',
          'I used to think kung fu kicked up dust, until I learned dialing it down a hundred times turns it into cleaning art~',
        ],
        [
          'The Wedding Chapel is so precious and bright—I want Bride B’s veil and my white fur equally spotless! 🤍',
          'Groom B even practiced the "Breezy Dust-Sweep Palm" beside me; two bunnies waving slowly at the air looked hilarious 😂',
        ],
      ],
      choices: [
        {
          label: 'Such a creative gentle kung fu move!',
          reply: [
            'Thank you! Maybe I should start a class called "Snowy’s Sparkling Clean Tai Chi"~ ✨',
            'Five minutes every morning keeps you healthy and keeps the entire village dust-free!',
          ],
        },
        {
          label: 'Bride B and Groom B must appreciate it!',
          reply: [
            'Seeing them beam on a spotless red carpet makes my whole heart feel warm and cozy~ 💜',
            'I will do one more quick sweep past the floral arch to make sure today stays flawless!',
          ],
        },
      ],
      farewellCloud: 'Breezy Dust-Sweep mastered! ✨',
    },
  ],

  willow: [
    {
      opening: [
        'At dusk on the pond wooden pier I counted the ducks: one, two, three… wait! One dived under, and suddenly there were FIVE?! 🦆',
        'I asked Floral and Muzui if ducks go "pop!" underwater and multiply into extra ducks! 🤔',
      ],
      openingVariants: [
        [
          '(Frowns and counts on her paws) There were definitely only four ducks by the pier a second ago—how did another appear?',
          'Muzui told me very seriously, "Maybe they are hosting a secret party," so now I am even more curious! ✨',
        ],
        [
          'Pond ducks are the hardest math problem in the village! Every time I hit "three," they all turn around! 😂',
          'Floral told me to count their tails instead of heads, then I got distracted watching the sunset and lost my number~',
        ],
      ],
      choices: [
        {
          label: 'A new duck just swam over from nearby!',
          reply: [
            'Ohhh—so it wasn’t underwater magic! Haha, no wonder I kept getting a different total! 😄',
            'Let me dash back to the pier and count again—if I hit ten, I will share breadcrumbs with them!',
          ],
        },
        {
          label: 'Let’s name each duck before counting!',
          reply: [
            'Genius! Number one is Quacky, number two is Quackers, number three is… wait, why do they all sound like Quacky? 🤔',
            'Oh well, haha—they are all buddies, so "The Quacky Family" is way easier to remember!',
          ],
        },
      ],
      farewellCloud: 'One duck, two ducks… forgot again!',
    },
    {
      opening: [
        'I just ran a grand science experiment at the north playground: pink slide straight onto the spinner! ✨',
        'Turns out ten spins left makes you dizzy, and ten spins right… wait, why did it make me EVEN dizzier?! 😂',
      ],
      openingVariants: [
        [
          '(Waves wobbily) The north playground pink slide is so silly—my tummy gets the giggles every single time I zoom down!',
          'Mini B cheered "Again!" at the bottom, I said "Okay!", and somehow climbed right onto the spinner instead~',
        ],
        [
          'I tried counting the clouds while riding the spinner, and by the end they all swirled into one giant marshmallow! ☁️',
          'Mini B said I waddled off the spinner like a very happy little penguin~',
        ],
      ],
      choices: [
        {
          label: 'Take a deep breath and it’ll pass!',
          reply: [
            'In—out—in—whoa, you just turned from three bunnies back into one! That trick is magic! 😄',
            'Thanks! Give me two more seconds and we will zoom down the pink slide slowly together~',
          ],
        },
        {
          label: 'A giant marshmallow cloud sounds yum!',
          reply: [
            'Right?! Next time let’s do three gentle spins together and pretend to take a bite out of the sky~ ✨',
            'Just no full ten spins, or I will forget which way the exit is again!',
          ],
        },
      ],
      farewellCloud: 'Spin left, spin right—wheee! 😄',
    },
    {
      opening: [
        'Big mystery! I was roasting a marshmallow at the SW BBQ campfire, turned around, and it magically vanished! 🔥',
        'I thought the campfire smoke ate it—until Big B and Giant B pointed at my sticky smile laughing… I ate it myself! 😂',
      ],
      openingVariants: [
        [
          '(Wipes the corner of her mouth) No wonder my mouth tasted so sweet! I thought the air was just extra sugary today!',
          'Giant B said he has never seen a bunny eat her own honey carrot and then file a missing-snack report~ 🥕',
        ],
        [
          'The SW BBQ campfire has a funny spell: I think "three more seconds on this skewer," blink, and it is completely empty!',
          'Big B was so nice he handed me another big marshmallow and said, "Watch yourself eat it this time"~ ✨',
        ],
      ],
      choices: [
        {
          label: 'Case closed! Your own tummy did it!',
          reply: [
            'Haha, the Silly Detective Agency caught itself! Good thing my tummy says it was just too yummy to resist! 😄',
            'To celebrate solving the case, let’s go roast two more marshmallows together!',
          ],
        },
        {
          label: 'I will guard your next marshmallow!',
          reply: [
            'Yay! If I forget and nibble it again, shout "You ate it yourself—don’t blame the smoke!"',
            'With you as my snack guard, no marshmallow will ever go missing again~ ✨',
          ],
        },
      ],
      farewellCloud: 'Marshmallow found in my tummy~',
    },
    {
      opening: [
        'I sat on the north playground seesaw for ten whole minutes waiting for it to fly up to the clouds like a plane! ☁️',
        'Then White Chubby-Legs said someone needs to sit opposite—he plopped down and WHOOSH, I almost touched the sky! 😂',
      ],
      openingVariants: [
        [
          '(Hops twice happily) I bounced on the trampoline with White Chubby-Legs and Brown Chubby-Legs to try picking a fluffy cloud to keep!',
          'I didn’t quite reach it, yet the whole village looked like a tiny toy box from up there~ ✨',
        ],
        [
          'I am renaming the seesaw to the "Silly Doesn’t-Fly-Too-Far Rocket"! 🚀',
          'Brown Chubby-Legs timed me while I tried counting every tree from the top (I definitely skipped half of them)~',
        ],
      ],
      choices: [
        {
          label: 'I will ride the seesaw with you next!',
          reply: [
            'Hooray! We will yell "Three, two, one, liftoff!" and take turns seeing the sky view~ ✨',
            'I promise not to hop off mid-air if a butterfly floats by… well, probably not! 😄',
          ],
        },
        {
          label: 'Use a marshmallow as a mini cloud!',
          reply: [
            'Whoa, that idea is brilliant! Soft, squishy, and snow-white—it really IS a pocket cloud~',
            'Plus marshmallows never drift away, so they are way better behaved than sky clouds!',
          ],
        },
      ],
      farewellCloud: 'Seesaw rocket ready for liftoff!',
    },
    {
      opening: [
        'I walked into the west Boxing Gym, saw a big punching bag hanging there, and politely said, "Hello, friend!" 🥊',
        'Then I pressed K to give it a tiny poke, and it swung right back and went "boop!" on my nose—made me jump! 😂',
      ],
      openingVariants: [
        [
          '(Rubs her nose) Who knew the west Boxing Gym punching bag taps back! Big B #2 laughed so hard his gloves nearly slipped!',
          'I figured it wanted to play patty-cake, so I poked it again and it booped me again—so polite~',
        ],
        [
          'The west Boxing Gym looks so cool! I climbed into the ring to try kung fu, and ended up doing a "bow to all four corners"!',
          'Big B #2 crowned me the politest boxer in the gym and showed me how to step back after poking the bag~ ✨',
        ],
      ],
      choices: [
        {
          label: 'The bag was just saying hello back!',
          reply: [
            'Aha, I knew it was friendly! Next time I will bring it a little flower… even though it has no paws~ 😄',
            'I will set it beside the bag and trade one gentle forehead boop!',
          ],
        },
        {
          label: 'Politest boxer fits you so well!',
          reply: [
            'Thanks! Before every kung fu move, I will ask, "Excuse me, may I give you a tiny poke?"',
            'I am totally going to be the most peaceful champ in the village! ✨',
          ],
        },
      ],
      farewellCloud: 'See you for a boop, bag friend!',
    },
    {
      opening: [
        'I kept ringing the flower-basket bike bell "ding-a-ling, ding-a-ling!" because it sounded like such a cheerful song! 🚲',
        'Then I finished singing and froze… wait, did I ride this bike here, or was it already parked here? 🤔',
      ],
      openingVariants: [
        [
          '(Tilts her head) Ding-a-ling! ROSE and Poppy heard the bell, thought it was an ice-cream truck, and ran over to find just me! 😂',
          'So I invited them to jam on the "Ding-a-Ling Symphony"—even the basket flowers seemed to sway along~',
        ],
        [
          'That flower-basket bike is so clever; it seems to show up everywhere I go, like it secretly loves exploring with me!',
          'Poppy whispered, "Actually, Silly, you have just been walking in one big circle around the plaza"~ 😄',
        ],
      ],
      choices: [
        {
          label: 'The flower-basket bike is for everyone!',
          reply: [
            'Ohhh—so I didn’t accidentally borrow someone’s secret bike, phew! ✨',
            'Let’s cruise around the plaza together—you pedal, and I will provide nonstop ding-a-ling music!',
          ],
        },
        {
          label: 'I want a live Ding-a-Ling concert!',
          reply: [
            'Yes! Our hit song is "Carrot Splashed in the Pond," and the lyrics are "ding-ding, ding-ding, whoa!"',
            'ROSE and Poppy are fan club #1, and now you are VIP guest #2~ 😄',
          ],
        },
      ],
      farewellCloud: 'Ding-a-ling~ happy bike song! 🚲',
    },
    {
      opening: [
        'I wandered past the east Wedding Chapel, saw the long red carpet, and thought it was a giant strawberry fruit-rollup! 🍓',
        'Good thing I didn’t bend down to sniff—Bride B and Groom B walked over smiling, and I shouted "Happy Birthday!" 😂',
      ],
      openingVariants: [
        [
          '(Giggles sheepishly) Oops, wedding, not birthday! I quickly corrected myself with ten "Stay happy forever!" cheers! ✨',
          'The chapel’s floral arch is pretty as a rainbow—standing under it almost made me forget my own name~',
        ],
        [
          'Stepping onto the east Wedding Chapel red carpet feels so fancy, like I just became the Carrot Queen!',
          'Groom B even showed me a shot from the chapel camera of me daydreaming under the floral arch—so cute~ 📸',
        ],
      ],
      choices: [
        {
          label: 'Wishing them happiness is always right!',
          reply: [
            'True! Wedding, birthday, or a plain Wednesday—being happy is the best part! 😄',
            'Next time I visit the chapel, I will whisper "congrats on the wedding, no candles" three times first!',
          ],
        },
        {
          label: 'It really IS a yummy strawberry red!',
          reply: [
            'See, I am not the only one! Good thing I had the willpower not to take a tiny nibble~',
            'Let’s head to the BBQ for real snacks so we stop drooling at the carpet!',
          ],
        },
      ],
      farewellCloud: 'Happy forever, Bride & Groom B!',
    },
    {
      opening: [
        'I ran to Noel’s Christmas gift stall with a super-duper important holiday wish to tell him! 🎄',
        'Then the twinkling lights distracted me completely… so I wished for "three happy things plus butter corn"! 🌽',
      ],
      openingVariants: [
        [
          '(Scratches behind her ear) Snowy tried so hard to help me guess my original wish—ten guesses later I said, "Maybe? Sort of?"',
          'Noel just smiled warmly and said "three happy things plus butter corn" was his favorite wish all year~ ✨',
        ],
        [
          'The bulbs on Noel’s stall look like glowing little candies—every time I walk up, my brain turns fluffy white!',
          'Good thing Noel wrote my wish on a note in case I forget I even made one~ 😂',
        ],
      ],
      choices: [
        {
          label: 'Honestly, that wish is pretty perfect!',
          reply: [
            'Really? Then happy thing number one is chatting with you—two more plus one butter corn to go! 😄',
            'If the butter corn is huge, I will split it with you for double happiness!',
          ],
        },
        {
          label: 'Write it on a leaf next time!',
          reply: [
            'Ooh, smart! Wait—what if I forget where I put the leaf? Let’s tuck it right beside my blue head flower! 🌸',
            'Then any friend who walks by can read it back to remind me~',
          ],
        },
      ],
      farewellCloud: 'Three happy things + butter corn!',
    },
    {
      opening: [
        'I rode the open-top tour bus last night and noticed the street lamps blinking and racing right alongside us! 💡',
        'I called out from the top deck to Velvet and Say my name: "Look! The street lamps are racing the bus!" 🚌',
      ],
      openingVariants: [
        [
          '(Waves both paws excitedly) Riding the open-top tour bus at night feels like sailing a spaceship between stars and lamps! ✨',
          'Say my name waved from below, and I waved back so hard I forgot the bus was turning a corner~',
        ],
        [
          'I pondered all ride long: is the bus going fast, or do the street lamps line up and sprint backward? 🤔',
          'Velvet kindly said, "Let’s ride again sometime and investigate together"—she is the sweetest~',
        ],
      ],
      choices: [
        {
          label: 'Street lamps really look like stars!',
          reply: [
            'Yes! One after another, lighting our way back to the BBQ and all our buddies~ ✨',
            'Let’s hop on again tonight to see whether the bus or the lamps win!',
          ],
        },
        {
          label: 'They stand still to light our way~',
          reply: [
            'Ohhh—how sweet of them to stand there all night without leaving! No wonder I always find home! 😄',
            'Next time I pass a street lamp, I am going to whisper, "Thank you for shining!"',
          ],
        },
      ],
      farewellCloud: 'Racing the night street lamps! 💡',
    },
    {
      opening: [
        'I went inside to grab a pillow for a nap, then forgot whether my bed is in the southeast or west cottage! 🛌',
        'I tried swapping pillows with Sleepy, he gave me a tiny playful shove in his sleep, and I rolled into a giggling ball on the grass! 😂',
      ],
      openingVariants: [
        [
          '(Pats her dark denim shorts happily) Getting a gentle nudge onto the grass was actually awesome—rolling felt like being a bunny sushi roll!',
          'Sleepy woke up asking why I was laughing on the lawn, and I had already forgotten which pillow I wanted~',
        ],
        [
          'I think my superpower is that "every bed feels brand-new like my very first nap in it"! ✨',
          'Sleepy said to hide a leaf under my pillow so I remember—the catch is I forgot which color leaf I picked~ 🍃',
        ],
      ],
      choices: [
        {
          label: 'Constant surprises sound pretty nice!',
          reply: [
            'Right?! Forget worries, treat every day like a fresh adventure—pure bonus happiness! 😄',
            'Whenever you want to roll across the grass like bunny sushi, call me to join!',
          ],
        },
        {
          label: 'I will remember which bed is yours!',
          reply: [
            'Whoa, thank you! You are officially my "Silly’s Super Memory Helper"~ ✨',
            'Just don’t laugh too long if I ask what I asked you to remember five minutes later!',
          ],
        },
      ],
      farewellCloud: 'Rolling into happy bunny sushi~',
    },
  ],
};

export const BATCH5_LINES_ZH: Record<string, string[]> = {
  maple: [
    '復古花裙配陽光永不失手✨',
    '水塘木橋係我私人伸展台🌸',
    '輕輕轉圈裙擺似花開～',
    '今日光線影側面最顯優雅📸',
    '鴨仔排隊欣賞我條花裙🦆',
    '行路要保持繪本女主角姿態',
    '黑裙兔同我係優雅姊妹花🖤',
    'Say my name 都讚我好品味！',
    '唔好跑太快，會整皺裙擺～',
    '黃昏水塘金光襯晒我條裙🌇',
    '教堂花拱門影相超有氣氛💐',
    '花籃單車同復古風絕配🚲',
    '一對白耳仔軟綿綿好搶鏡～',
    '下午茶時間最需要儀式感☕',
    '拳館太激烈，我遠觀就好😂',
    '草地每一陣微風都好溫柔🍃',
    '聖誕攤燈飾影夜景一流🎄✨',
    '限量版暗色碎花獨一無二！',
    '無褲着連身裙夏天最涼爽～',
    '今日又影咗十張雜誌大片📸',
    '白雪雪兔企隔離好似反光板',
    '手套唔使戴，保持自然優雅',
    '盪千秋嗰陣裙擺飄得好靚！',
    '聞住花香散步心情滿分🌸',
    '婚禮大合照我擺四十五度角',
    '唔准踩爛我裙上面嘅花呀！',
    '坐觀光巴士都要坐得端莊🚌',
    '手袋兔茶會我一定準時到☕',
    '偶爾食粒棉花糖都唔怕肥🍡',
    '白毛配酒紅碎花好有秋意🍁',
    '行過廣場總有兔望住我笑✨',
    '太陽落山前要再影多一張🌇',
    '木咀兔改嘅花名好有詩意～',
    '今日造型輕鬆攞 120 分💯',
    '微風吹過，花裙輕輕搖擺♪',
    '夜晚路燈照落裙擺好夢幻✨',
    '大B嘅暖心微笑好有氣質❤️',
    'ROSE 唱歌時我負責伴舞💃',
    '保持優雅係花裙兔嘅日常～',
    '水塘倒影入面條裙都好靚🦆',
    '行慢少少先對得住靚風景🌿',
    '今日份優雅已經成功簽到✨',
    '誰想幫花裙兔揸機影相？📸',
    '優雅散步中，陣間見～🌸',
  ],
  plum: [
    '檢查一下：全身依然白雪雪🤍',
    '泥地退散！保持十步距離！',
    '淡紫色圍裙今日特別整齊💜',
    '邊個袋入面有濕紙巾借下？',
    '行遠少少個BBQ煙囪穩陣啲😂',
    '白到發光係我每日嘅堅持✨',
    '東北小屋門口最乾淨企理🏠',
    '同黑裙兔企埋似黑白湯圓🖤',
    '今朝梳咗三次毛先出門！',
    '草地乾爽，今日放心散步🌿',
    '好彩冇沾到黃色小花粉🌼',
    '天上舊白雲同我係孖生☁️',
    '落雨？咁我決定全日留屋企！',
    '夜晚路燈下我自帶反光效果💡',
    '咖啡格仔衫配紫圍裙超溫柔',
    '拍拍身就即刻回復 100% 白✨',
    '誰想請我食唔燻黑嘅番薯？🍠',
    '陽光曬落白毛有淡淡清香☀️',
    '唔好搵泥手同我擊掌呀！😂',
    '坐巴士前先檢查張櫈乾唔乾淨',
    '圍裙袋長期備有一條小白巾',
    '影大合照攝影師要減曝光📸',
    '花裙兔話我係天然反光板✨',
    '絕地巨B光劍照落我會發光⚡',
    '乾淨企理，心情自然靚晒💜',
    '水塘邊行路小心唔好濺到水🦆',
    '全村最講究衛生嘅毛公仔！',
    '吹完微風毛毛仲更蓬鬆☁️',
    '訓覺兔張床乾淨我就陪佢瞓🛏️',
    '紫色係最溫柔嘅治癒色💜',
    '今日零污漬紀錄順利保持！',
    '滑梯抹乾淨未？我先敢瀡🛝',
    '聖誕攤白燈飾同我好夾🎄✨',
    '白雪雪保養法：日日曬太陽☀️',
    '唔好喺我身邊踢起草碎呀！',
    '聞落去似啱啱洗完嘅毛巾～',
    '黑裙兔幫我擋煙最講義氣🖤',
    '手袋兔啲糖唔黏手我就食🍬',
    '行完草地返去再拍兩下毛～',
    '優雅又乾淨，白雪雪兔上線！',
    '唔好踩過嚟我剛掃好嘅草地😂',
    '白毛配粉紅耳仔內側好可愛',
    '今日都係乾乾淨淨嘅一日🤍',
    '白雪雪小夜燈隨時出動✨',
  ],
  willow: [
    '咦？我啱啱想講乜來着？🤔',
    '藍花仲喺頭頂！安心晒🌼',
    '左邊定右邊？轉個圈決定🌀',
    '1+1等於三條紅蘿蔔無誤🥕',
    '頭先同水塘個倒影揮咗手😂',
    '背熟晒路…但唔記得邊面北📍',
    '跟住BBQ香味行永遠唔迷路🔥',
    '訓覺兔又喺西邊小屋瞓緊💤',
    '一、二、咦有隻蝴蝶飛過🦋',
    '蠢蠢其實係大智若愚㗎！✨',
    '鴨仔唔郁腳點解唔會沉？🦆',
    '牛仔短褲配藍綠衫好精神～',
    '忘記煩惱就會每日都開心😄',
    '今日唔小心行咗三個大圈！',
    '轉轉盤轉到分唔清東南西北🎠',
    '頭先邊個推我？已經原諒咗😂',
    '如果跳高啲會唔會摸到雲？☁️',
    '咦？我隻左腳係邊一隻呀？',
    '袋入面啲餅好似今朝食咗…',
    '今日係婚禮定係生日會呀？💍',
    '花裙兔條裙轉起上嚟好暈✨',
    '數清楚：我有兩隻長耳仔！',
    '跟住朋友仔行就唔會行錯路',
    '草地軟綿綿，滾個圈好開心🌿',
    '水塘入面隻藍花兔好面善🦆',
    '彈床彈起嗰下我忘記咗重力！',
    '巨B好高，企喺下面唔曬太陽☀️',
    '聞到牛油粟米味即刻清醒🌽',
    '今日學咗新詞語…但唔記得咗',
    '原地轉圈係我嘅思考方式🌀',
    '聖誕兔話我今次都攞滿分🎄',
    '藍花歪咗記得幫我扶正呀🌼',
    '巴士兜圈同我平時行路一樣🚌',
    '吊頸兔太細粒我成日搵唔到😂',
    '唔記得要去邊，總之行住先！',
    '見到你就好開心，其他唔緊要😄',
    '如果我戴水泡係咪變鴨仔兔🦆',
    '天黑着燈之後啲路更認唔出✨',
    '黑裙兔夜晚行過嚇親我一跳🖤',
    '數雲數到第五舊又重新數☁️',
    '蠢蠢今日都係 100% 快樂！',
    '行到邊撞到邊隻兔都係驚喜✨',
    '咦？頭先我係咪已經行過呢度？',
    '繼續開開心心迷路去囉～🌼',
  ],
};

export const BATCH5_LINES_EN: Record<string, string[]> = {
  maple: [
    'Vintage floral dress + sunshine never misses ✨',
    'The wooden pond pier is my private runway 🌸',
    'One soft twirl and my skirt blooms~',
    'Side-profile lighting hits perfection today 📸',
    'Pond ducks lined up to admire my dress 🦆',
    'Walking with full storybook-heroine poise~',
    'Velvet and I are the elegance dream team 🖤',
    'Even Say my name praised my vintage taste!',
    'No sprinting—must keep this dress crisp~',
    'Golden dusk pond matches my autumn print 🌇',
    'Chapel floral arch is dreamy for photos 💐',
    'Flower-basket bike fits my vibe so well 🚲',
    'Fluffy white ears catch the soft light~',
    'Afternoon tea always deserves full style ☕',
    'Boxing gym is too wild—I watch from afar 😂',
    'Every breeze across the meadow feels sweet 🍃',
    'Christmas fairy lights make night photos glow 🎄',
    'Limited-edition dark floral, one of a kind!',
    'Breezy dress feels so cool in the sun~',
    'Already snapped ten magazine-worthy shots 📸',
    'Snowy makes the best natural light reflector ✨',
    'Swinging makes my floral skirt float~',
    'Strolling through flower scents = pure joy 🌸',
    'Forty-five degree angle for wedding photos!',
    'Please do not step on my skirt flowers!',
    'Even on the tour bus, posture stays poised 🚌',
    'Never missing Poppy’s fancy tea party ☕',
    'One marshmallow won’t hurt my elegance 🍡',
    'White fur + autumn floral = timeless 🍁',
    'Bunnies always smile when I stroll past ✨',
    'One more golden-hour snap before sunset 🌇',
    'Muzui’s flower names are surprisingly poetic~',
    'Today’s look easily scores 120 out of 100 💯',
    'Gentle wind swaying my floral hem ♪',
    'Street lamps make my dress glow at night ✨',
    'Strolling gracefully—see you soon~ 🌸',
  ],
  plum: [
    'Quick check: still 100% spotless white 🤍',
    'Mud puddles stay ten paces back, please!',
    'Lavender pinafore is extra crisp today 💜',
    'Anyone carrying emergency wet wipes?',
    'Staying upwind of the BBQ chimney 😂',
    'Glowing snow-white takes daily dedication ✨',
    'Northeast cottage porch is spotless 🏠',
    'Beside Velvet we look like cute mochi 🖤',
    'Brushed my fluff three times this morning!',
    'Nice dry grass—safe for a clean stroll 🌿',
    'Phew, zero yellow flower pollen stuck 🌼',
    'That puffy cloud overhead is my twin ☁️',
    'Rain forecast? I am staying cozy indoors!',
    'Street lamps make my white fur glow 💡',
    'Brown gingham + lavender = cozy perfection!',
    'Two quick pats and back to 100% snowy ✨',
    'Who will bring me a soot-free sweet potato? 🍠',
    'Sun-warmed white fur smells so fresh ☀️',
    'No muddy high-fives today, please! 😂',
    'Checking the bus seat is clean before sitting!',
    'Always keep a tiny hankie in my apron~',
    'Photographer, lower exposure for my glow 📸',
    'Floral says I am a natural photo reflector ✨',
    'Giant B’s lightsaber makes me glow blue ⚡',
    'Spotless fur instantly boosts my mood 💜',
    'Careful not to splash near the duck pond 🦆',
    'Tidiest little plushie in Rabbit Kingdom!',
    'A soft breeze makes my fluff extra puffy ☁️',
    'Clean cottage bed? I’ll join Sleepy’s nap 🛏️',
    'Dusty lavender is the calmest color 💜',
    'Zero-stain streak going strong today!',
    'Is the pink slide wiped clean first? 🛝',
    'White fairy lights match my fur so well 🎄',
    'Snowy secret: daily sunshine and gentle hops ☀️',
    'No kicking grass clippings near me, please!',
    'Nightlight Snowy reporting for duty ✨',
  ],
  willow: [
    'Wait... what was I just thinking about? 🤔',
    'Blue flower still on my head! Phew 🌼',
    'Left or right? Spin once to decide 🌀',
    '1 + 1 definitely equals three carrots 🥕',
    'Just waved at my own pond reflection 😂',
    'Memorized every road... forgot which is north 📍',
    'Follow the BBQ smell—never get lost 🔥',
    'Sleepy is napping in the west cottage again 💤',
    'One, two—wait, is that a tiny ladybug? 🐞',
    'Silly is secretly cheerful-genius mode ✨',
    'How do ducks float without sinking? 🦆',
    'Teal tunic + denim shorts feels snappy~',
    'Forget your worries, stay happy all day 😄',
    'Accidentally walked three giant loops today!',
    'Spinner makes east and west swap places 🎠',
    'Who shoved me earlier? Already forgave them 😂',
    'If I hop higher, can I boop a cloud? ☁️',
    'Wait... which paw is my left paw again?',
    'Pretty sure I already ate my pocket snacks...',
    'Is today a wedding or a birthday party? 💍',
    'Floral’s dress twirls make me dizzy ✨',
    'Double-checked: I have two fluffy ears!',
    'Following friends guarantees zero wrong turns~',
    'Rolling across soft grass is pure joy 🌿',
    'That blue-flower pond bunny looks familiar 🦆',
    'Trampoline made me forget how gravity works!',
    'Giant B makes great portable shade ☀️',
    'One whiff of butter corn wakes me right up 🌽',
    'Learned a cool word today... and forgot it!',
    'Spinning in place helps me think 🌀',
    'Noel says I got full marks again 🎄',
    'Tell me if my blue flower tilts sideways 🌼',
    'The tour bus loops just like my walks 🚌',
    'Mini B is so tiny I keep losing sight 😂',
    'No idea where I’m headed—still excited!',
    'Happily wandering in circles again~ 🌼',
  ],
};
