import type { DialogueScript } from './dialogues';

/**
 * Batch 1 extra interactive dialogue scripts (zh-TW, Hong Kong Cantonese)
 * for barnaby, clover, bluebell, maple, plum, and willow.
 * 5 fresh scripts per rabbit, each with 3 total openings (opening + 2 openingVariants).
 */
export const BATCH1_DIALOGUES_ZH: Record<string, DialogueScript[]> = {
  barnaby: [
    {
      opening: [
        '夜晚街燈一著，我就會變身「絕地武士巨B」，攞住支藍色光劍巡邏！⚔️',
        '不過支光劍冇聲，每次揮劍我都要自己用把口配音「嗡——嗡——」！',
      ],
      openingVariants: [
        [
          '（壓低把聲）噓……今晚有冇見到咩可疑人物？絕地巨B已經拎好藍色光劍待機！',
          '雖然音效係我用口「嗡嗡」聲配出嚟，但氣勢肯定有一百分！✨',
        ],
        [
          '其實我夜晚巡村好認真㗎，拎住支藍色光劍企喺廣場中間，型到爆！⚔️',
          '唯一煩惱係每次「嗡——嗡——」配音太耐，把聲都會有啲乾～',
        ],
      ],
      choices: [
        {
          label: '我幫你配音，你專心揮劍！',
          reply: [
            '好拍檔！有你做音效師，我支藍色光劍即刻勁十倍！⚔️✨',
            '陣間天黑一齊去廣場巡邏，順便捉下怪盜訓覺兔！',
          ],
        },
        {
          label: '絕地巨B會唔會太可愛呀？',
          reply: [
            '喂！呢個叫「毛茸茸原力」，敵人見到會忍唔住想攬我㗎！😂',
            '唔使打已經贏咗，呢啲咪係最高境界嘅和平！',
          ],
        },
      ],
      farewellCloud: '願毛毛原力同你同在！⚔️',
    },
    {
      opening: [
        '我頭先去北面公園試跳彈床，一腳踩落去，張彈床即刻「咿呀」叫咗一聲😂',
        '跟住我彈高咗半個人，成隻巨型毛公仔火箭咁，差啲望到屋頂！',
      ],
      openingVariants: [
        [
          '你有冇聽見頭先北面公園有一下好輕微嘅震動？哈哈，係我跳緊彈床呀！',
          '我一彈起陣間，成個人軟綿綿升空，感覺好似坐緊棉花糖火箭！🚀',
        ],
        [
          '北面公園張彈床真係好有毅力！我跳咗三下，佢仲撐得住我呢身毛量！',
          '不過我落返地嗰下，隔離棵草好似都跟住彈咗一彈😂',
        ],
      ],
      choices: [
        {
          label: '張彈床真係全村最辛苦！',
          reply: [
            '哈哈等陣我要過去拍拍佢講聲多謝，辛苦佢承受我嘅份量！😂',
            '下次我跳輕力啲，唔好真係彈穿去地底！',
          ],
        },
        {
          label: '一齊跳肯定彈到上雲！',
          reply: [
            '正呀！你喺對面準備好，我一落腳你就可以直飛去睇白雲！☁️',
            '記住開定耳仔直升機準備降落呀！',
          ],
        },
      ],
      farewellCloud: '彈床火箭準備發射！🚀',
    },
    {
      opening: [
        '我今朝特登抹到我件青綠色大褸兩粒大木鈕立立令，你睇係咪好閃呀？✨',
        '點知頭先蠢蠢行過，問我嗰兩粒係咪特大號朱古力曲奇餅！😂',
      ],
      openingVariants: [
        [
          '（得意咁拍拍胸口）我件青綠色大褸最靚嘅地方，就係呢兩粒巨型木鈕！',
          '上次蠢蠢望住佢哋吞口水，仲以為我掛住兩塊曲奇餅喺身添！',
        ],
        [
          '出門前嘅必做儀式：幫我件大褸兩粒大木鈕打蠟拋光！✨',
          '不過佢哋大到好似兩個細盾牌，應該真係擋得住微風㗎～',
        ],
      ],
      choices: [
        {
          label: '老實講真係有少少似曲奇！',
          reply: [
            '喂！你唔好跟住蠢蠢講啦，陣間佢真係衝過嚟咬一啖㗎！😂',
            '想食嘢我陣間帶你去BBQ場食燒粟米好過啦！',
          ],
        },
        {
          label: '呢兩粒木鈕係你嘅招牌！',
          reply: [
            '算你識貨！遠遠見到兩粒大木鈕行埋嚟，就知係巨B嚟罩大家啦！✨',
            '下次要唔要幫你件衫都拋下光？',
          ],
        },
      ],
      farewellCloud: '大木鈕閃令令出動！✨',
    },
    {
      opening: [
        '我頭先揹住吊頸兔喺廣場行咗個圈，佢企喺我膊頭開心到狂揮手！',
        '佢話呢個高度終於唔使淨係望住花叢，仲望得穿東邊教堂個花拱門！🌸',
      ],
      openingVariants: [
        [
          '今日開張「巨B流動觀景台」！第一位VIP乘客就係細細粒嘅吊頸兔！',
          '佢坐喺我膊頭睇全村風景，話比坐觀光巴士仲穩陣舒服～',
        ],
        [
          '吊頸兔平時行路成日俾啲草遮住視線，頭先我順手托佢上膊頭兜風！',
          '佢喺上面幫我指路，我哋好似巨型機械人同駕駛員咁！😂',
        ],
      ],
      choices: [
        {
          label: '下位VIP乘客可唔可以係我？',
          reply: [
            '當然可以！巨B觀景台免費開放，仲包唔會搖唔會暈！☀️',
            '不過你記得唔好扯我對耳仔當軚盤呀哈哈！',
          ],
        },
        {
          label: '你係全村最暖心嘅大哥哥！',
          reply: [
            '嘿嘿，大隻啲最有用嘅地方，就係可以托起大家睇更遠嘅風景嘛！✨',
            '見到大家笑得咁開心，我就算揹住行十圈都唔攰！',
          ],
        },
      ],
      farewellCloud: '流動觀景台隨時營業！☀️',
    },
    {
      opening: [
        '西南BBQ營火真係我嘅主場！我對大手掌一次過可以反三串蜜糖紅蘿蔔！🔥',
        '仲有牛油粟米同燒腸仔，陣香味飄到成條村啲兔都流晒口水～',
      ],
      openingVariants: [
        [
          '（聞一聞自己隻手）嗯～係蜜糖紅蘿蔔同牛油粟米嘅香味！',
          '我啱啱喺BBQ場幫大家睇火，大掌一揮就可以同時照顧三條串燒！🔥',
        ],
        [
          '如果你陣間肚餓，記住嚟西南BBQ爐搵「巨B大廚」開餐！',
          '今日啲燒腸仔脹卜卜，蜜糖紅蘿蔔仲搽咗雙倍蜜糖㗎！',
        ],
      ],
      choices: [
        {
          label: '我要預訂兩串牛油粟米！',
          reply: [
            '收到！雙倍牛油、少少焦邊，巨B大廚保證幫你燒到金黃香脆！🌽',
            '仲送你多一串蜜糖紅蘿蔔添！',
          ],
        },
        {
          label: '小心唔好燒燶你啲手毛呀！',
          reply: [
            '哈哈多謝提醒！我有特訓過「隔空翻串術」，毛毛一根都唔會少！🔥',
            '頂多係聞落有陣好香嘅BBQ味，變咗行走嘅燒烤兔～',
          ],
        },
      ],
      farewellCloud: 'BBQ開爐記得搵我！🔥',
    },
  ],
  clover: [
    {
      opening: [
        '大家都好鍾意開耳仔直升機周圍飛，但我覺得短腳慢慢行先至最好玩。',
        '行得慢，先會發現草地入面原來藏住咁多閃令令嘅細石仔同四葉草。🍀',
      ],
      openingVariants: [
        [
          '（低頭數住自己嘅腳步）一、二、三……我行十步，巨B可能先行咗一步。',
          '不過我唔急㗎，行得慢啲，連微風吹過草葉嘅聲音都聽得特別清楚。',
        ],
        [
          '頭先有人問我點解唔跑快啲……（淡定眨眼）條村又唔會走咗去。',
          '我呢對短腳專門用嚟享受慢活，仲啱啱執到一粒心形細石仔添。',
        ],
      ],
      choices: [
        {
          label: '我都想跟住你嘅節奏行！',
          reply: [
            '好呀，歡迎加入「慢步俱樂部」。唔使趕時間，見到咩得意就停低睇。🍀',
            '（輕輕點頭）你行得慢啲，成個人都會輕鬆好多。',
          ],
        },
        {
          label: '有冇搵到四葉草分我？',
          reply: [
            '暫時搵到十二塊三葉草，同埋一塊……少咗半瓣嘅二點五葉草。',
            '不過搵到四葉草嘅話，我第一個留俾你。✨',
          ],
        },
      ],
      farewellCloud: '慢慢行先睇到靚嘢。🍀',
    },
    {
      opening: [
        '我頭先去西邊拳館睇白色同啡色粗腳兔打拳，佢哋打到嘭嘭聲好激動。',
        '我坐喺擂台邊全程木咀望住，點知佢哋以為我係超級嚴格嘅功夫宗師。',
      ],
      openingVariants: [
        [
          '（面無表情）啱啱經過西邊拳館，入面好似打緊世界大戰咁熱鬧。',
          '我只係靜靜地企喺度眨咗兩下眼，粗腳兔就突然九十度鞠躬叫我「前輩」。',
        ],
        [
          '我唔明點解我去拳館睇比賽，大家會突然收聲變得咁緊張。',
          '我只係個樣天生木咀……其實我心入面係度諗緊陣間食咩。',
        ],
      ],
      choices: [
        {
          label: '你咁淡定，真係好似宗師！',
          reply: [
            '原來保持發呆嘅表情就可以令人肅然起敬……學到嘢。',
            '下次我應該可以免費入場做頭排評審。',
          ],
        },
        {
          label: '其實你當時係諗緊食咩？',
          reply: [
            '（誠實點頭）諗緊BBQ場條燒番薯，同埋佢哋個沙包睇落似唔似大麵包。',
            '噓，唔好講俾粗腳兔知呀。',
          ],
        },
      ],
      farewellCloud: '（淡定點頭）深藏不露。',
    },
    {
      opening: [
        '頭先行過聖誕兔嘅禮物檔，見到有一個大過我成個人嘅禮物盒。🎁',
        '我好想捐入去蓋返個蓋，喺入面靜靜地坐半個鐘放空。',
      ],
      openingVariants: [
        [
          '聖誕兔間禮物檔有好多靚靚禮物盒，但我最想要嘅係一個空紙盒。🎁',
          '大細啱啱好裝得落我，就可以變咗我嘅秘密移動小木屋。',
        ],
        [
          '（微微歪頭）如果我匿入聖誕兔個禮物盒度，有人打開會唔會嚇一跳？',
          '不過我唔會大叫，我只會靜靜地同佢講聲「你好」。',
        ],
      ],
      choices: [
        {
          label: '打開見到你肯定係最好嘅禮物！',
          reply: [
            '……（塊面微紅咗半秒，又回復木咀）多謝。',
            '咁我下次叫聖誕兔幫我綁條靚絲帶先捐入去。🎀',
          ],
        },
        {
          label: '入面夠唔夠位放埋枕頭？',
          reply: [
            '我度過啦，唔單止夠放枕頭，仲夠放三串棉花糖同訓覺兔半隻耳仔。',
            '真係完美嘅建築設計。',
          ],
        },
      ],
      farewellCloud: '想要個大禮物盒。🎁',
    },
    {
      opening: [
        '北面公園個轉轉盤，其他人一坐上去就想轉到飛起，我反而鍾意超慢速。',
        '一分鐘轉半個圈，好似坐喺一隻慢動作旋轉碟上面欣賞天空。',
      ],
      openingVariants: [
        [
          '我頭先坐喺轉轉盤度，用腳仔輕輕點地，每十秒移動一厘米。',
          '咁樣唔會頭暈，又可以360度慢慢睇晒全村嘅花花草草。',
        ],
        [
          '（平靜咁講）點解大家玩轉轉盤都一定要轉到暈陀陀呢？',
          '我覺得用龜速轉動，睇住太陽同屋仔慢慢滑過眼前，先至最治癒。',
        ],
      ],
      choices: [
        {
          label: '我幫你用0.1倍速推！',
          reply: [
            '好，專業。記住唔好突然加速，我條花裙唔想變降落傘。',
            '推完一圈我請你一齊睇雲。☁️',
          ],
        },
        {
          label: '好似飲茶嗰塊旋轉玻璃！',
          reply: [
            '（雙眼發亮咗一下）呢個比喻好貼切。咁我就係碟上面嗰隻細粒點心。',
            '木咀牌精緻點心，唔賣㗎。',
          ],
        },
      ],
      farewellCloud: '慢動作轉圈最舒服。',
    },
    {
      opening: [
        '趁婚B同結B唔喺東邊婚禮教堂，我頭先自己行咗一次條紅地氈。',
        '我幻想緊自己係去領「全村最冷靜兔兔大獎」，表情一百分。',
      ],
      openingVariants: [
        [
          '東邊婚禮教堂條紅地氈好軟熟，我頭先喺上面慢慢行咗個來回。',
          '雖然冇人拍手，但我心入面已經幫自己放咗好多彩帶。✨',
        ],
        [
          '（一本正經）頭先我去咗教堂紅地氈彩排——唔係結婚，係彩排行路。',
          '個花拱門好高，我企喺下面睇落特別有反差萌。',
        ],
      ],
      choices: [
        {
          label: '恭喜你拎到最冷靜大獎！',
          reply: [
            '（輕輕鞠躬）多謝大家，我冇咩特別感想，多謝阿藍同阿蛋黃。',
            '領獎之後我要去BBQ場慶祝。',
          ],
        },
        {
          label: '下次我喺兩邊幫你拍手！',
          reply: [
            '好呀，記住用禮貌又唔太嘈嘅節奏拍手。',
            '如果可以順便灑兩塊花瓣就更完美。🌸',
          ],
        },
      ],
      farewellCloud: '多謝大家（木咀鞠躬）。',
    },
  ],
  bluebell: [
    {
      opening: [
        '唔……一到夜晚我就會變身「怪盜訓覺兔」，拎住支電筒偷偷摸摸出動……🔦',
        '不過每次行到人哋屋企，我都唔記得要偷咩，結果淨係幫大家冚好張被……',
      ],
      openingVariants: [
        [
          '（打個細哈欠）噓……夜晚如果見到有支電筒喺草地晃下晃下，係怪盜訓覺兔嚟㗎。',
          '我唔偷嘢㗎，我係專門嚟偷走大家嘅失眠，順便睇下邊度張床軟啲。💤',
        ],
        [
          '做怪盜真係好辛苦，要挨夜又唔可以行得太嘈……🔦',
          '上次我偷偷地潛入廣場，結果自己喺街燈下面恰著咗。',
        ],
      ],
      choices: [
        {
          label: '你係全村最溫柔嘅怪盜！',
          reply: [
            '嘿嘿……多謝誇獎……今晚我就順路去幫你偷走所有煩惱啦。✨',
            '前提係我十點半之前冇瞓著先……💤',
          ],
        },
        {
          label: '電筒記得叉滿電呀！',
          reply: [
            '支電筒滿電㗎，係我個人自己唔係好夠電……',
            '如果電筒照向草地唔郁，就代表我已經原地進入待機模式啦。',
          ],
        },
      ],
      farewellCloud: '怪盜今晚可能早收工💤',
    },
    {
      opening: [
        '友情提示一下呀……我仲係半夢半醒嗰陣，記住唔好大力推我呀……⚡',
        '我條紅白格仔頸巾唔知點解會召喚雷神閃電，我估……係靜電嚟㗎啦。',
      ],
      openingVariants: [
        [
          '（輕輕摸住紅白格仔頸巾）有人話俾我條頸巾電親過……唔好意思呀。⚡',
          '佢好保護我嘅睡眠時間，邊個敢推醒我，佢就會自動放電警告。',
        ],
        [
          '哈欠……唔好睇我平時軟綿綿，其實我條頸巾入面住咗一道雷神閃電。',
          '所以想叫醒我，最好係輕輕拍我，或者攞條熱辣辣燒番薯嚟引我。',
        ],
      ],
      choices: [
        {
          label: '收到！絕對唔會亂推你！',
          reply: [
            '乖啦……（滿意咁點頭）咁我條頸巾就會乖乖地變返普通暖笠笠毛巾。',
            '你對我咁好，下次分半邊枕頭你瞓。💤',
          ],
        },
        {
          label: '你根本係「雷神訓覺兔」！',
          reply: [
            '「雷神訓覺兔」……聽落好威猛，但係唔使我舉起個大鎚吖嘛？',
            '舉鎚太重啦，我舉起一隻軟枕頭已經係極限……⚡',
          ],
        },
      ],
      farewellCloud: '輕手啲，唔好觸發閃電⚡',
    },
    {
      opening: [
        '頭先我喺水塘邊學人數綿羊，點知呢度冇綿羊，我惟有改為數鴨仔……🦆',
        '一隻、兩隻、三隻……點解佢哋游嚟游去，數極都仲係三隻嘅？',
      ],
      openingVariants: [
        [
          '（揉揉眼）我本來諗住去水塘邊數鴨仔催眠，結果越數越清醒……',
          '啲鴨仔唔肯排隊企定定，有一隻仲游埋嚟「呱」咗我一聲。🦆',
        ],
        [
          '一隻鴨、兩隻鴨……咦，呢隻頭先係咪已經數過？',
          '算啦，數鴨仔太燒腦，燒到我個人更加想即刻返床度瞓。💤',
        ],
      ],
      choices: [
        {
          label: '不如你直接數全村18隻兔！',
          reply: [
            '一隻巨B、兩隻大B、三隻大B 2號……咦，唸完「B」字已經開始眼瞓……',
            '呢招好有效，多謝你……💤',
          ],
        },
        {
          label: '聽住水塘啲水聲已經好易瞓！',
          reply: [
            '係喎……沙沙聲咁好似天然白噪音，配埋微風真係一百分。',
            '我陣間行返木橋隔離坐低，聽兩分鐘就當差咗電。',
          ],
        },
      ],
      farewellCloud: '一隻鴨、兩隻鴨……💤',
    },
    {
      opening: [
        '我成日諗，如果開耳仔直升機可以設定「自動導航」就好啦……',
        '咁我就可以合埋眼，由西邊小屋張床直接飄去BBQ場食完再飄返去。',
      ],
      openingVariants: [
        [
          '（望住天空嘆氣）行路好攰呀，開耳仔直升機飛又要專心睇路……',
          '如果有「訓覺自動飛行模式」，我就可以喺半空飄住發夢。☁️',
        ],
        [
          '頭先我試過飛起少少，諗住慳返幾步路，點知飛到一半打咗個大哈欠。',
          '好彩降落喺塊軟草地度，差啲就直接喺嗰度瞓到聽朝。💤',
        ],
      ],
      choices: [
        {
          label: '小心飛飛下撞落白雪雪度！',
          reply: [
            '嘩，如果唔小心撞污糟佢啲白毛，佢肯定會追住我抹十張濕紙巾！',
            '咁我都係乖乖地睜開一隻眼睇路先飛啦……',
          ],
        },
        {
          label: '我幫你拉住條繩帶你飄！',
          reply: [
            '好似放一隻天藍色嘅睡衣風箏咁？聽落好舒服呀……🪁',
            '記得帶我飄去有太陽曬嘅地方呀，唔該晒～',
          ],
        },
      ],
      farewellCloud: '好想飄住返張床……💤',
    },
    {
      opening: [
        '見到大家成日喺度練功夫，其實我都有一招秘密絕學，叫「傳染哈欠掌」。',
        '我唔使出拳，只要對住對手打一個超大哈欠，佢三秒後就會跟住眼瞓。',
      ],
      openingVariants: [
        [
          '（慢動作舉起兩隻手）哈——欠——！呢招就係我自創嘅睡夢羅漢拳。',
          '唔會整痛任何兔，最多係搞到成個擂台一齊瞓著晒。💤',
        ],
        [
          '頭先試過練一下功夫踢腿，點知踢到一半覺得有啲攰，順勢伸咗個懶腰。',
          '不過咁樣拉拉筋，反而覺得隻腳輕鬆咗好多，好適合即刻去瞓！',
        ],
      ],
      choices: [
        {
          label: '唔好呀，我都被你整到打哈欠！',
          reply: [
            '哈哈……中招啦！我招「傳染哈欠掌」係百分百命中㗎！💤',
            '既然都眼瞓，不如一齊原地坐低抖五分鐘？',
          ],
        },
        {
          label: '去拳館挑戰粗腳兔實贏！',
          reply: [
            '好主意，不過等我贏咗之後，會唔會連裁判木咀兔都一齊瞓著？',
            '咁就變成全村最大型嘅集體午睡派對啦。',
          ],
        },
      ],
      farewellCloud: '哈——欠——好有效💤',
    },
  ],
  maple: [
    {
      opening: [
        '我頭先同 Say my name 同黑裙兔傾緊，想搞一個「兔兔王國秋季時裝週」！✨',
        '我哋三個一齊著靚衫行過陽光廣場，肯定全村都會企定定望住！',
      ],
      openingVariants: [
        [
          '（興致勃勃）你覺得我同 Say my name、黑裙兔組個三人時尚團點樣？',
          '我著復古花裙，佢哋兩個各有風格，企埋一齊簡直係雜誌封面！✨',
        ],
        [
          '今日打算約埋 Say my name 同黑裙兔夾衫出街，仲諗緊要唔要叫埋手袋兔！',
          '有手袋兔幫我哋襯埋手袋，成個廣場即刻變咗巴黎天橋～👜',
        ],
      ],
      choices: [
        {
          label: '我一定要坐頭排睇時裝騷！',
          reply: [
            '當然預留VIP前排座位俾你！仲可以幫我哋拍手同掟花瓣！🌸✨',
            '記住今日唔好穿太隨便，唔係我會拉你一齊上台行貓步㗎！',
          ],
        },
        {
          label: '叫埋手袋兔做造型師！',
          reply: [
            '英雄所見略同！手袋兔對襯色最有研究，有佢坐鎮肯定零失誤！👜',
            '陣間我就去搵佢開個時尚會議！',
          ],
        },
      ],
      farewellCloud: '時裝週VIP留俾你！✨',
    },
    {
      opening: [
        '我頭先喺東邊婚禮教堂個花拱門下面練轉圈，想捉住裙擺飛起最靚嗰一秒！🌸',
        '條暗秋花裙轉起上嚟成朵綻放嘅花咁，連路過嘅微風都幫手托住！',
      ],
      openingVariants: [
        [
          '（輕輕提起裙角）東邊教堂個花拱門真係好浪漫，企喺下面忍唔住想轉圈！',
          '每次轉一圈，裙擺啲復古花紋就會散開，感覺自己好似喺度跳華爾茲～💃',
        ],
        [
          '你有冇試過喺花拱門下面慢慢轉三個圈？我頭先練咗好耐！',
          '一、二、三——停！裙擺剛好定格喺最飄逸嘅角度，完美！✨',
        ],
      ],
      choices: [
        {
          label: '轉得好靚，小心唔好轉到暈！',
          reply: [
            '哈哈放心，我有專業舞者秘訣——對耳仔永遠望實前面一粒花瓣！🌸',
            '不過轉超過十圈嘅話，可能真係要你扶住我啦～',
          ],
        },
        {
          label: '真係好似童話公主咁！',
          reply: [
            '（開心咁微笑）多謝你呀！其實每位兔兔著上自己鍾意嘅衫，都係主角！✨',
            '下次一齊喺花拱門下面轉個雙人圈！',
          ],
        },
      ],
      farewellCloud: '優雅轉圈再出發！✨',
    },
    {
      opening: [
        '搭開篷觀光巴士上層本來係一件好優雅嘅事，點知一開車陣風大到不得了！',
        '我對白白耳仔俾風吹到直插後面，成張優雅雜誌相即刻變咗搞笑表情包😂',
      ],
      openingVariants: [
        [
          '（整理緊對耳仔）頭先坐完觀光巴士，風景係好靚，但陣風完全唔俾面！',
          '我本來擺好晒托腮望遠方嘅甫士，結果對耳仔狂拍我塊面😂',
        ],
        [
          '想喺開篷巴士上層保持完美形象，真係一門高難度藝術！🚌',
          '一轉彎我條花裙同對耳仔同時起飛，好彩我反應快撳實個裙角！',
        ],
      ],
      choices: [
        {
          label: '耳仔飛起其實更加可愛！',
          reply: [
            '哼，雖然我係走優雅路線，但你話可愛我就原諒陣風一次啦～😂',
            '下次搭巴士我要學識用「迎風奔跑」嘅眼神去駕馭佢！',
          ],
        },
        {
          label: '下次我坐你前面幫你擋風！',
          reply: [
            '嘩，咁體貼嘅咩？咁我就可以放心擺出完美嘅側臉甫士啦！✨',
            '一言為定，下班觀光巴士一齊坐上層！',
          ],
        },
      ],
      farewellCloud: '迎風都要保持優雅！🚌',
    },
    {
      opening: [
        '我頭先幫村入面幾隻兔影人像相，點知教佢哋擺甫士比我想像中搞笑！📸',
        '蠢蠢一喊「三二一」就轉圈，木咀兔影十張都係同一個淡定表情！',
      ],
      openingVariants: [
        [
          '今日做咗半日攝影師！唔知點解，木咀兔個完全唔笑嘅樣影出嚟反而好有高級感！📸',
          '相反蠢蠢每張相都喺度唔知望邊，但又莫名其妙地好治癒～',
        ],
        [
          '（笑住搖頭）幫大家影寫真真係充滿驚喜！',
          '巨B企入鏡頭即刻填滿八成畫面，而吊頸兔就要我踎到超低先影得清！',
        ],
      ],
      choices: [
        {
          label: '下次幫我影返輯時尚寫真！',
          reply: [
            '冇問題！包喺我身上，我一定會幫你搵出最靚嘅45度角！📸✨',
            '順便借教堂部相機，幫你影到好似電影劇照咁！',
          ],
        },
        {
          label: '木咀兔天生係高冷模特兒！',
          reply: [
            '真係呀！我都打算邀請佢做我下期時裝週嘅壓軸嘉賓！',
            '佢企定定唔郁，已經贏晒全場九成人！✨',
          ],
        },
      ],
      farewellCloud: '準備好笑住影相未？📸',
    },
    {
      opening: [
        '頭先行去聖誕兔個禮物檔，我唔係睇禮物，係去研究佢啲包裝絲帶配色！🎀',
        '嗰條酒紅色絲帶好襯我條暗秋花裙，真係好想攞嚟綁個細蝴蝶結！',
      ],
      openingVariants: [
        [
          '原來聖誕兔嘅禮物檔係我嘅配色靈感寶庫！🎀',
          '見到啲金邊絲帶同深綠包裝紙，我即刻諗到三套新嘅秋冬穿搭～',
        ],
        [
          '（輕輕摸住耳仔）如果我喺耳仔邊綁一條聖誕兔檔口嘅酒紅絲帶，你話點樣？',
          '應該會同我條復古花裙啲紅葉花紋襯到絕！🍁',
        ],
      ],
      choices: [
        {
          label: '酒紅色絲帶肯定好襯你！',
          reply: [
            '我就知你品味好！陣間就去問聖誕兔有冇多出嚟嘅絲帶碎料！🎀✨',
            '順便揀多條靚絲帶送俾你襯衫！',
          ],
        },
        {
          label: '不如幫佢做禮物包裝顧問！',
          reply: [
            '嘩，呢份兼職好啱我！我保證每個禮物盒都綁到好似藝術品咁靚！🎁',
            '不過工資我要收一卷限量版絲帶！',
          ],
        },
      ],
      farewellCloud: '去搵酒紅絲帶靈感！🎀',
    },
  ],
  plum: [
    {
      opening: [
        '我同黑裙兔企埋一齊影相嗰陣，部相機每次都會好似當機咁閃幾下！😂',
        '佢一身優雅黑色，我一身白雪雪，我哋根本係行走嘅「黑白配」組別！',
      ],
      openingVariants: [
        [
          '唔知你有冇發現，我同黑裙兔企喺太陽下面，對比度高到好似水墨畫！🖤🤍',
          '上次花裙兔幫我哋影相，要調咗五分鐘光暗先至兩個都睇得清！',
        ],
        [
          '（得意咁企直）一隻白雪雪，一隻黑漆漆——我同黑裙兔係全村最有默契嘅色系拍檔！',
          '行埋一齊完全唔使怕撞衫，仲自帶高級雙色濾鏡添！✨',
        ],
      ],
      choices: [
        {
          label: '你哋兩個好似黑白曲奇！',
          reply: [
            '哈哈！咁我肯定係中間最香甜白滑嗰層忌廉！🤍',
            '唔好俾木咀兔同蠢蠢聽到，陣間佢哋真係當我哋係甜品！😂',
          ],
        },
        {
          label: '係全村最型嘅雙人組！',
          reply: [
            '多謝欣賞！下次我哋出動巡村，你記住帶返副太陽眼鏡，怕我太白反光呀！✨',
            '黑裙兔負責型，我負責發光，完美分工！',
          ],
        },
      ],
      farewellCloud: '黑白雙煞優雅出巡！🤍',
    },
    {
      opening: [
        '想唔想知道我條灰紫色圍裙個袋入面藏咗咩？係我嘅「急救清潔百寶箱」！',
        '入面有三包濕紙巾、一支迷你黏毛轆，同埋一包專為蠢蠢準備嘅紙巾！',
      ],
      openingVariants: [
        [
          '（拍拍灰紫色圍裙個袋）出街可以唔帶錢，但絕對唔可以唔帶濕紙巾！',
          '我個圍裙袋長備三包濕紙巾同迷你梳，隨時應對任何突發污漬危機！✨',
        ],
        [
          '上次蠢蠢食完蜜糖紅蘿蔔整到成塊面黐立立，全靠我喺圍裙袋秒速拎出濕紙巾！',
          '大家笑我過度緊張，但一有需要嗰陣第一個就係跑嚟搵我～😂',
        ],
      ],
      choices: [
        {
          label: '你係全村最可靠嘅衛生隊長！',
          reply: [
            '（驕傲咁挺起胸口）多謝封號！以後邊隻兔沾到灰塵，即刻報上名嚟！✨',
            '我嘅濕紙巾永遠為朋友免費供應！',
          ],
        },
        {
          label: '咁重行路會唔會跌出嚟？',
          reply: [
            '放心，我選用嘅全部係「超輕量毛公仔專用裝」，完全唔影響我跳起！',
            '唯一缺點係個袋脹卜卜，睇落好似袋住幾塊麵包咁～',
          ],
        },
      ],
      farewellCloud: '濕紙巾隨時準備好！✨',
    },
    {
      opening: [
        '我都好鍾意睇水塘啲鴨仔㗎，不過我一定會企喺三米以外嘅「防濺安全區」。🦆',
        '每次有鴨仔突然拍翼，我個心就會「卜」一聲，即刻準備好向後彈開！',
      ],
      openingVariants: [
        [
          '（小心翼翼咁望住水塘）啲鴨仔係好得意，但我絕唔會行到木橋最邊邊！',
          '萬一佢哋興奮到彈兩滴水花過嚟，我條啡格仔衫袖就要立即急救啦！',
        ],
        [
          '經過我精密計算，欣賞鴨仔嘅黃金距離係三米——睇得清，又唔會濕身！🦆',
          '就算佢哋係咁拍水花，都只會成為我眼中安全又浪漫嘅風景！',
        ],
      ],
      choices: [
        {
          label: '我企喺你前面做擋水盾牌！',
          reply: [
            '嘩，真係好感動呀！有你呢個防濺拍檔，我終於可以行近多半步！✨',
            '如果真係濕咗，我即刻用兩張濕紙巾幫你抹返乾！',
          ],
        },
        {
          label: '啲鴨仔其實都好斯文㗎！',
          reply: [
            '佢哋平時係斯文，但一見到太陽或者其他鴨就可能會突然玩水！',
            '做一隻白雪雪兔，凡事都要做定兩手準備先安心㗎嘛～',
          ],
        },
      ],
      farewellCloud: '保持三米防濺距離！🦆',
    },
    {
      opening: [
        '我每朝喺東北小屋起身，第一件事就係做「十五分鐘梳毛儀式」！✨',
        '順時針梳十下，逆時針再梳十下，直到成個人脹卜卜好似一個新鮮熱辣白饅頭！',
      ],
      openingVariants: [
        [
          '（摸摸自己塊面）點解我啲毛成日咁鬆軟？全靠東北小屋朝早嘅保養功夫！',
          '拉開窗簾曬住晨光梳毛，真係成日之中最治癒嘅時刻～☀️',
        ],
        [
          '想維持奶白色嘅完美蓬鬆度唔容易㗎！我每朝起身都要對住塊鏡整理兩隻耳仔。',
          '只要見到有半條毛翹起咗，我都會即刻幫佢歸位！',
        ],
      ],
      choices: [
        {
          label: '真係好似一粒白滑小饅頭！',
          reply: [
            '（雙眼發光）呢個係對白雪雪兔最高級嘅讚美呀！✨',
            '新鮮出爐，但只准欣賞唔准咬呀哈哈！',
          ],
        },
        {
          label: '你起身一定早過訓覺兔好多！',
          reply: [
            '佢起身嗰陣，我可能已經梳完三次毛、摺好晒被同抹完張枱啦！😂',
            '不過我好羨慕佢就算唔梳毛，瞓醒都依然咁可愛～',
          ],
        },
      ],
      farewellCloud: '白滑小饅頭出門啦！✨',
    },
    {
      opening: [
        '同大家玩嗰陣，我咩都唔怕，唯一最驚就係有人太興奮推我跌落草地！😣',
        '一旦我身奶白毛沾到一撻綠色草汁，我就要即刻返屋企浸四十分鐘泡泡浴！',
      ],
      openingVariants: [
        [
          '（緊張咁抱住自己）見到大家互相輕輕推嚟推去係幾好玩，但我只係負責企喺度笑！',
          '草地雖然軟熟，但萬一印咗道綠色痕喺我件衫或者毛毛度，我會喊出嚟㗎！😣',
        ],
        [
          '求下你，陣間如果玩「推一推」遊戲，可唔可以手下留情，推我半厘米就好？',
          '我件灰紫色圍裙今朝先至洗得香噴噴乾乾淨淨㗎！',
        ],
      ],
      choices: [
        {
          label: '我保證用羽毛咁嘅力氣！',
          reply: [
            '多謝你呀！你真係全村最懂得愛護白雪雪毛公仔嘅好朋友！🤍',
            '咁我都可以放心企近啲同你一齊玩啦～',
          ],
        },
        {
          label: '沾到綠色就變「抹茶雪兔」！',
          reply: [
            '「抹茶雪兔」……咦，聽落好似有少少得意又好味喎？😂',
            '唔得唔得！我仲係堅持要做原味牛奶白雪雪兔，唔好試呀！',
          ],
        },
      ],
      farewellCloud: '遠離草汁，人人有責！🤍',
    },
  ],
  willow: [
    {
      opening: [
        '我啱啱發明咗一套「蠢蠢牌紅蘿蔔數學」！你聽下係咪好有道理！🥕',
        '一加一等於三——因為有一條、加多一條，再加埋「開心紅利」嗰條！',
      ],
      openingVariants: [
        [
          '（豎起手指好認真咁數）如果我有一條蜜糖紅蘿蔔，你再俾我一條……',
          '總共就有三條！因為同好朋友一齊食，快樂會自動多送一條！🥕😄',
        ],
        [
          '頭先我同巨B講「1+1=3」，佢笑到差啲喺張凳度碌落嚟！',
          '但我冇計錯呀，多出嚟嗰條係用想像力整出嚟嘅甜品紅蘿蔔！',
        ],
      ],
      choices: [
        {
          label: '呢套數學滿分，我都想學！',
          reply: [
            '耶！！「蠢蠢數學學院」第一位高材生誕生啦！🥕✨',
            '咁陣間我請你食兩條紅蘿蔔，即係等於你賺咗三條！',
          ],
        },
        {
          label: '咁三減一會唔會變返五？',
          reply: [
            '（個頭歪到45度）嘩……呢條係大學程度嘅進階題喎……',
            '等我返去轉三個圈諗諗先再答你！🤔',
          ],
        },
      ],
      farewellCloud: '一加一等於三條蘿蔔！🥕',
    },
    {
      opening: [
        '我成日懷疑我頭頂呢朵藍色小花，其實係一條收訊號用嘅神秘天線！🌸',
        '因為每次BBQ場一燒好牛油粟米，我都未聞到味，朵花就好似提醒我過去！',
      ],
      openingVariants: [
        [
          '（輕輕拍拍頭頂朵藍花）喂喂，收唔收到呀？今日啲白雲有冇新消息呀？',
          '你話我朵藍花會唔會其實連住全村嘅「好味食物Wi-Fi」？🌸',
        ],
        [
          '我有個大秘密：當我覺得肚餓或者好開心嗰陣，頭頂朵藍花好似會特別挺直！',
          '會唔會其實佢係我嘅秘密雷達，專門探測邊度有好朋友？😄',
        ],
      ],
      choices: [
        {
          label: '幫我收下BBQ場今日燒咩！',
          reply: [
            '（合埋眼擺出接收甫士）嗶嗶……收到訊號！有蜜糖紅蘿蔔同燒腸仔！🔥',
            '好似仲收到一陣微微嘅風，叫我哋快啲過去！',
          ],
        },
        {
          label: '朵藍花襯你隻耳仔好得意！',
          reply: [
            '嘿嘿多謝你！咁佢同時係天線、雷達，又係全村最靚嘅頭飾！🌸',
            '（開心到原地跳咗一下）今日嘅訊號係滿格開心！',
          ],
        },
      ],
      farewellCloud: '藍花天線滿格訊號！🌸',
    },
    {
      opening: [
        '頭先我喺廣場特登原地轉咗十個圈，想試下啲小屋會唔會跟住反方向轉！',
        '結果停低嗰陣，我本來想去水塘，點知直行咗去西邊拳館門口😂',
      ],
      openingVariants: [
        [
          '（企唔穩咁輕輕搖晃）嘩……原來轉圈轉得太開心，個世界真係會變成旋轉木馬！',
          '頭先我以為自己行緊直線，點知回過神嚟已經企喺聖誕兔檔口隔離！',
        ],
        [
          '今日做咗個好刺激嘅實驗：向左轉五圈，再向右轉五圈，係咪會抵銷？',
          '答案係……唔會！反而覺得頭頂多咗兩粒閃令令嘅星星！✨',
        ],
      ],
      choices: [
        {
          label: '快啲企定定唞返啖氣先！',
          reply: [
            '好……（用力眨兩下眼）咦，點解你由兩個變返一個嘅？好神奇！😄',
            '下次我轉三個圈就停，唔好再轉到十個啦！',
          ],
        },
        {
          label: '點解你連迷路都咁開心？',
          reply: [
            '因為行錯路就可以順便見到唔同嘅朋友，仲會發現新嘅靚花花！🌸',
            '所以喺兔兔王國，根本就冇「行錯路」呢回事～',
          ],
        },
      ],
      farewellCloud: '轉完圈又出發探險！😄',
    },
    {
      opening: [
        '我每日都有一項好重要嘅任務：去叫醒我嘅好拍檔訓覺兔一齊去探險！',
        '但係每次我坐喺佢床邊等佢起身，坐坐下我就會唔記得自己嚟做咩……😂',
      ],
      openingVariants: [
        [
          '頭先我去搵訓覺兔，佢叫我「等佢五分鐘」，我就乖乖坐喺度數白雲。',
          '點知數到第二舊白雲，我已經完全唔記得要叫醒佢，仲跟住一齊發呆！',
        ],
        [
          '訓覺兔真係我最好嘅拍檔！我負責諗啲古靈精怪嘅遊戲，佢負責……瞓覺！',
          '有時我淨係企喺佢隔離同佢傾兩句，佢「唔……好……」一聲已經好開心！',
        ],
      ],
      choices: [
        {
          label: '你哋兩個簡直係絕配拍檔！',
          reply: [
            '係呀係呀！一個負責醒住發夢，一個負責瞓住發夢，天生一對！✨',
            '等陣我再行過去睇下佢，順便記住問佢玩唔玩！',
          ],
        },
        {
          label: '不如帶條燒粟米去叫醒佢！',
          reply: [
            '（雙眼發光）天才呀！！用牛油粟米嘅香味一定快過我叫十聲！🌽',
            '不過……我要小心唔好喺半路自己忍唔住食晒佢先！',
          ],
        },
      ],
      farewellCloud: '再去叫醒訓覺兔試下！😄',
    },
    {
      opening: [
        '我頭先繞住架鮮藍 Toyota Aygo 數佢有幾個轆，數數下竟然數到有十二個！🚗',
        '後尾先發現……原來我唔小心圍住架車行咗三個圈，重複數咗！😂',
      ],
      openingVariants: [
        [
          '（一臉認真）你知道架鮮藍 Aygo 好勁㗎嘛？我頭先數過，佢起碼有八個轆！',
          '……咦，定係因為我轉彎嗰陣唔記得邊個係第一個轆呢？🤔',
        ],
        [
          '頭先想幫架鮮藍 Aygo 檢查下啲轆，點知左邊數兩個、右邊數兩個，兜返轉頭又見到兩個！',
          '架車明明咁細架，點解啲轆好似越數越多嘅？🚗',
        ],
      ],
      choices: [
        {
          label: '下次擺塊樹葉喺第一個轆！',
          reply: [
            '嘩！你個腦真係好轉得！擺塊樹葉做記號，咁就肯定唔會再數多！🍃',
            '等陣我就去再數一次，今次一定數到正確答案！',
          ],
        },
        {
          label: '十二個轆咪變咗巨型火車！',
          reply: [
            '「Aygo 十二輪特快列車」！聽落好型呀，肯定裝得晒全村十八隻兔！🚂',
            '嗚嗚——下站去BBQ場！',
          ],
        },
      ],
      farewellCloud: '去擺樹葉再數車轆！🚗',
    },
  ],
};

/**
 * Batch 1 extra interactive dialogue scripts (en) mirroring BATCH1_DIALOGUES_ZH.
 * 5 fresh scripts per rabbit, each with 3 total openings (opening + 2 openingVariants).
 */
export const BATCH1_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  barnaby: [
    {
      opening: [
        'When the street lamps flick on, I turn into "Jedi Giant B" with my blue lightsaber! ⚔️',
        'It makes no sound though, so I have to make the "vwoom—vwoom—" noises myself!',
      ],
      openingVariants: [
        [
          '(lowers voice) Shh... seen anything fishy tonight? Jedi Giant B is ready on patrol!',
          'Sure, my lightsaber sound effects are just my own mouth going "vwoom," still 100% cool! ✨',
        ],
        [
          'I take night patrol super seriously—standing right in the plaza with my blue saber! ⚔️',
          'My only issue is getting a slightly dry throat from going "vwoom—vwoom—" for ten minutes~',
        ],
      ],
      choices: [
        {
          label: "I'll do the sound effects, you swing!",
          reply: [
            'Best partner ever! With you on audio, my blue lightsaber just got ten times stronger! ⚔️✨',
            "Let's patrol the plaza tonight and maybe spot Phantom Thief Sleepy!",
          ],
        },
        {
          label: "Aren't you a bit too cute for a Jedi?",
          reply: [
            'Hey! That is called the "Fluffy Force"—villains just want to hug me instead! 😂',
            'Winning without fighting is the highest level of peace!',
          ],
        },
      ],
      farewellCloud: 'May the Fluff be with you! ⚔️',
    },
    {
      opening: [
        'I tested the north park trampoline earlier, and the springs let out a tiny squeak! 😂',
        'Then I bounced up like a giant plush rocket and nearly peeked over the rooftops!',
      ],
      openingVariants: [
        [
          'Feel a tiny bounce in the ground earlier? Haha, that was just me on the trampoline!',
          'Lifting off felt like riding a giant marshmallow rocket straight into the sky! 🚀',
        ],
        [
          'The north playground trampoline is a real hero—three jumps in and still holding strong!',
          'Though the grass next to it definitely hopped a little when I landed 😂',
        ],
      ],
      choices: [
        {
          label: 'That trampoline works the hardest!',
          reply: [
            'Haha I should go pat it and say thanks for handling all this happy fluff! 😂',
            "Next time I'll jump gentler so I don't bounce through the earth!",
          ],
        },
        {
          label: "Let's jump together to the clouds!",
          reply: [
            'Deal! Stand on the other side and my bounce will launch you right up to the clouds! ☁️',
            'Just keep your ear-helicopter ready for landing!',
          ],
        },
      ],
      farewellCloud: 'Plush rocket ready! 🚀',
    },
    {
      opening: [
        'I polished the two big wooden buttons on my teal coat until they sparkled today! ✨',
        'Then Silly walked by and asked if they were giant chocolate chip cookies! 😂',
      ],
      openingVariants: [
        [
          '(pats chest proudly) The best part of my teal coat? These two massive wooden buttons!',
          'Silly stared at them drooling earlier, thinking I wore two spare biscuits to go!',
        ],
        [
          'Morning ritual complete: buffing my two giant wooden buttons to a mirror shine! ✨',
          'Honestly they are big enough to work as tiny shields against a chilly breeze~',
        ],
      ],
      choices: [
        {
          label: 'Honestly, they DO look like cookies!',
          reply: [
            "Hey! Don't encourage Silly or they'll really try to take a nibble! 😂",
            "If you're hungry, let's head to the BBQ for butter corn instead!",
          ],
        },
        {
          label: 'Those buttons are your signature!',
          reply: [
            'You know good style! Spot two shiny buttons coming and you know Giant B has your back! ✨',
            'Want me to help polish your outfit next?',
          ],
        },
      ],
      farewellCloud: 'Shiny buttons on duty! ✨',
    },
    {
      opening: [
        'I gave Mini B a shoulder ride around the plaza earlier—they waved at everyone nonstop!',
        'They said they could finally see past the bushes and right over the chapel floral arch! 🌸',
      ],
      openingVariants: [
        [
          'Grand opening of the "Giant B Walking Tower"! First VIP passenger: tiny Mini B!',
          'Perched on my shoulder, they said the view beats even the open-top tour bus~',
        ],
        [
          'Tall grass blocks Mini B all the time, so I lifted them onto my shoulder for a cruise!',
          'They pointed out directions like a tiny pilot steering a giant plush mech! 😂',
        ],
      ],
      choices: [
        {
          label: 'Can I be the next VIP passenger?',
          reply: [
            'Of course! Giant B Tower is totally free, with zero bumps and guaranteed smiles! ☀️',
            'Just promise not to pull my ears like steering handles, haha!',
          ],
        },
        {
          label: "You're the warmest big buddy here!",
          reply: [
            'Hehe, the best perk of being big is lifting friends up to see even further! ✨',
            'Seeing everyone grin makes ten laps feel effortless!',
          ],
        },
      ],
      farewellCloud: 'Walking tower open! ☀️',
    },
    {
      opening: [
        'The SW BBQ campfire is my arena! My giant paws can flip three honey carrots at once! 🔥',
        'Plus sizzling sausages and butter corn—the whole village can smell dinner from here~',
      ],
      openingVariants: [
        [
          '(sniffs paw) Mmm~ smells like honey carrot and sweet butter corn!',
          'Just finished watching the BBQ grill—one big paw swipe flips three skewers together! 🔥',
        ],
        [
          'If you get hungry later, swing by the SW BBQ fire and ask for "Chef Giant B"!',
          "Today's sausages are plump and the honey carrots got a double glaze!",
        ],
      ],
      choices: [
        {
          label: 'Save me two butter corns please!',
          reply: [
            'Copy that! Extra butter, light golden char—Chef Giant B delivers every time! 🌽',
            "I'll toss in a bonus honey carrot skewer on the house!",
          ],
        },
        {
          label: "Careful not to singe your paw fluff!",
          reply: [
            'Haha thanks for watching out! My "remote skewer flip" keeps every single fluff safe! 🔥',
            'Worst case, I just smell delicious like a walking BBQ bunny~',
          ],
        },
      ],
      farewellCloud: 'BBQ chef on standby! 🔥',
    },
  ],
  clover: [
    {
      opening: [
        'Everyone loves zooming around with ear-helicopters, yet I prefer my short-leg strolls.',
        'Walking slowly lets me notice shiny pebbles and tiny clovers everyone else flies past. 🍀',
      ],
      openingVariants: [
        [
          '(counts tiny steps) One, two, three... ten of my steps equal maybe one Giant B step.',
          "I'm in no rush, though. Going slow lets me hear the breeze whisper through every leaf.",
        ],
        [
          "Someone asked why I don't run faster... (calm blink) The village isn't going anywhere.",
          'These short legs are built for slow living—and I just found a heart-shaped pebble.',
        ],
      ],
      choices: [
        {
          label: "I'll walk at your pace today!",
          reply: [
            'Welcome to the Slow Stroll Club. No rushing—we pause for every interesting pebble. 🍀',
            '(gentle nod) Moving slower makes the whole day feel much softer.',
          ],
        },
        {
          label: 'Found a four-leaf clover for me?',
          reply: [
            'So far: twelve three-leaf clovers, and one... two-and-a-half-leaf clover.',
            'But the very first four-leaf one I find is all yours. ✨',
          ],
        },
      ],
      farewellCloud: 'Slow steps catch magic. 🍀',
    },
    {
      opening: [
        'I visited the west Boxing Gym while White and Brown Chubby-Legs sparred super fiercely.',
        'I sat ringside with my blank face, and they assumed I was a strict martial arts master.',
      ],
      openingVariants: [
        [
          '(deadpan) Dropped by the west Boxing Gym earlier. Sounded like a dramatic movie in there.',
          'I merely stood there and blinked twice, and the Chubby-Legs bowed calling me "Master."',
        ],
        [
          'I never understand why the gym goes quiet and nervous whenever I watch a match.',
          'My face is just naturally calm... inside I was mostly thinking about snacks.',
        ],
      ],
      choices: [
        {
          label: 'So calm—you DO look like a master!',
          reply: [
            'Apparently zoning out politely earns instant respect... noted.',
            'Next time I should get free front-row judge seating.',
          ],
        },
        {
          label: 'What snack were you picturing?',
          reply: [
            '(honest nod) A warm BBQ sweet potato, and whether their punching bag looks like bread.',
            "Shh, don't tell the Chubby-Legs.",
          ],
        },
      ],
      farewellCloud: '(calm nod) Hidden master.',
    },
    {
      opening: [
        "Walked past Noel's Christmas gift stall and spotted a gift box bigger than me. 🎁",
        'I really want to hop inside, close the lid, and sit in peaceful quiet for half an hour.',
      ],
      openingVariants: [
        [
          "Noel's stall has so many lovely gifts, yet all I want is one empty gift box. 🎁",
          'Just the right size for me—my very own cozy portable cottage.',
        ],
        [
          "(tilts head) If I hid in Noel's giant gift box, would someone jump when opening it?",
          'I would not shout. I would simply say a very polite "hello."',
        ],
      ],
      choices: [
        {
          label: "You'd be the very best surprise gift!",
          reply: [
            '... (blushes for half a second, back to deadpan) Thank you.',
            "Then I'll ask Noel to tie a neat ribbon before I climb in. 🎀",
          ],
        },
        {
          label: 'Room inside for a pillow too?',
          reply: [
            "I measured. Enough for a pillow, three marshmallows, and half of Sleepy's ear.",
            'Truly peak architecture.',
          ],
        },
      ],
      farewellCloud: 'Want a big gift box. 🎁',
    },
    {
      opening: [
        'Everyone spins the north park spinner at turbo speed, but I prefer ultra-slow mode.',
        'Half a turn per minute—like sitting on a gentle rotating plate admiring the sky.',
      ],
      openingVariants: [
        [
          'I sat on the spinner earlier, nudging it one centimeter every ten seconds with my toe.',
          'Zero dizziness, and a peaceful 360-degree tour of every flower in the village.',
        ],
        [
          '(calmly) Why must every spinner ride end with everyone wobbling around dizzy?',
          'Turtle speed lets the sun and cottages glide past gently. Far more soothing.',
        ],
      ],
      choices: [
        {
          label: "I'll push you at 0.1x speed!",
          reply: [
            'Splendid. Professional. No sudden bursts—my floral dress is not a parachute.',
            'After one full rotation, we can watch the clouds together. ☁️',
          ],
        },
        {
          label: 'Like a lazy Susan at dim sum!',
          reply: [
            '(eyes spark slightly) An accurate comparison. That makes me the tiny specialty bun.',
            'Muzui-brand delicate bun. Not for sale.',
          ],
        },
      ],
      farewellCloud: 'Slow spins feel best.',
    },
    {
      opening: [
        'While Bride B and Groom B were away, I strolled down the Wedding Chapel red carpet.',
        'I imagined accepting the "Calmest Rabbit in the Kingdom" award with a flawless face.',
      ],
      openingVariants: [
        [
          'The red carpet at the east Wedding Chapel is very plush. I walked a calm lap on it.',
          'Nobody clapped, so I politely threw imaginary confetti for myself inside my head. ✨',
        ],
        [
          '(completely serious) I rehearsed on the chapel red carpet—not a wedding, just walking.',
          'The floral arch is so tall it made my tiny stature feel quite dramatic.',
        ],
      ],
      choices: [
        {
          label: 'Congrats on the Calmest Rabbit award!',
          reply: [
            '(small bow) Thank you. No big speech. Thanks to Blueberry and Egg Yolk.',
            'Now I shall celebrate at the BBQ.',
          ],
        },
        {
          label: "I'll applaud from the side next time!",
          reply: [
            'Yes please. A polite, not-too-loud clapping rhythm works best.',
            'Bonus points if you toss two flower petals. 🌸',
          ],
        },
      ],
      farewellCloud: 'Thank you (deadpan bow).',
    },
  ],
  bluebell: [
    {
      opening: [
        'Mmm... at night I become "Phantom Thief Sleepy" and sneak around with a flashlight... 🔦',
        'Except I always forget what to steal and just tuck everyone back under their blankets...',
      ],
      openingVariants: [
        [
          '(tiny yawn) Shh... if you see a wobbly flashlight at night, that is Phantom Thief Sleepy.',
          "I don't steal loot—I steal insomnia, and maybe test whose bed is softest. 💤",
        ],
        [
          'Being a phantom thief is exhausting... staying up late and tiptoeing quietly... 🔦',
          'Last time I sneaked into the plaza, I accidentally dozed off under a street lamp.',
        ],
      ],
      choices: [
        {
          label: "You're the gentlest phantom thief!",
          reply: [
            "Hehe... thank you... tonight I'll swing by and steal all your worries too. ✨",
            "Assuming I don't fall asleep before 10:30... 💤",
          ],
        },
        {
          label: 'Keep your flashlight charged!',
          reply: [
            "The flashlight is at 100%, it's mostly me running low on juice...",
            'If the beam stops moving on the grass, I have entered standby mode right there.',
          ],
        },
      ],
      farewellCloud: 'Thief clocking out early 💤',
    },
    {
      opening: [
        'Friendly warning... when I am still half-asleep, please do not shove me too hard... ⚡',
        'My red gingham scarf summons Thor lightning somehow... I blame cozy static electricity.',
      ],
      openingVariants: [
        [
          '(pats red gingham scarf) Someone got zapped by my scarf once... sorry about that. ⚡',
          'It is very protective of my nap time—shove me awake and it auto-zaps as a warning.',
        ],
        [
          '*yawn*... I look soft, yet a tiny bolt of Thor lightning lives inside my scarf.',
          'To wake me safely, tap gently—or wave a warm roasted sweet potato under my nose.',
        ],
      ],
      choices: [
        {
          label: 'Got it! Zero sudden shoves!',
          reply: [
            'Good friend... (happy nod) Then my scarf stays a completely peaceful warm scarf.',
            "Since you're so kind, you can share half my pillow later. 💤",
          ],
        },
        {
          label: "You're basically Thor Sleepy!",
          reply: [
            '"Thor Sleepy"... sounds mighty, as long as I do not have to lift a heavy hammer.',
            'Lifting a fluffy pillow is already my daily workout limit... ⚡',
          ],
        },
      ],
      farewellCloud: 'Gentle taps, no zaps ⚡',
    },
    {
      opening: [
        'I tried counting sheep by the pond, found no sheep, so I switched to counting ducks... 🦆',
        'One duck, two ducks, three ducks... why do they keep swimming so I stay stuck at three?',
      ],
      openingVariants: [
        [
          '(rubs eyes) I went to the duck pond to count ducks and get sleepy, ended up wide awake...',
          'The ducks refused to stand in line, and one even swam over to quack at me. 🦆',
        ],
        [
          'One duck, two ducks... wait, did I already count that wobbly one?',
          'Too much brainpower... somehow that actually made me want my bed even faster. 💤',
        ],
      ],
      choices: [
        {
          label: 'Count all 18 rabbits instead!',
          reply: [
            'One Giant B, two Big B, three Big B #2... ooh, all the Bs already feel cozy...',
            'That trick works great, thank you... 💤',
          ],
        },
        {
          label: 'The gentle pond ripples are enough!',
          reply: [
            'True... soft splashes sound like nature white noise, plus a gentle breeze.',
            "I'll sit by the pier for two minutes and call it a quick recharge.",
          ],
        },
      ],
      farewellCloud: 'One duck, two ducks... 💤',
    },
    {
      opening: [
        'I wish my ear-helicopter had an "autopilot" button installed...',
        'Then I could close my eyes and float straight from my west cottage bed to the BBQ and back.',
      ],
      openingVariants: [
        [
          '(sighs at sky) Walking is tiring, and ear-helicopter flying requires watching the road...',
          'If there were a "sleep-flight mode," I could drift in midair and dream. ☁️',
        ],
        [
          'I tried hovering earlier to save a few steps, then yawned right in the middle of it.',
          'Luckily I landed on soft grass—nearly stayed there until tomorrow morning. 💤',
        ],
      ],
      choices: [
        {
          label: "Don't bump into Snowy mid-flight!",
          reply: [
            'Whoa, if I smudge her white fur she will chase me with ten wet wipes!',
            'Okay, okay, I will keep at least one eye open whenever I fly...',
          ],
        },
        {
          label: "I'll guide you along like a kite!",
          reply: [
            'Like flying a sky-blue pajama kite? That sounds wonderfully relaxing... 🪁',
            'Just tow me toward the sunniest patch of grass, thanks~',
          ],
        },
      ],
      farewellCloud: 'Floating back to bed... 💤',
    },
    {
      opening: [
        'Everyone practices kung fu around here—I have a secret move called "Contagious Yawn Palm."',
        'No punches needed. I just yawn huge, and three seconds later my opponent gets sleepy too.',
      ],
      openingVariants: [
        [
          '(slow-mo raises paws) *Yaaaawn!* Behold my original sleepy-style martial art.',
          'Hurts nobody at all—at most it puts the entire boxing ring to sleep. 💤',
        ],
        [
          'I tried a kung fu kick earlier, got tired halfway, and turned it into a big stretch.',
          'Honestly my legs feel super loose now—perfect preparation for a nap!',
        ],
      ],
      choices: [
        {
          label: 'Oh no, you just made ME yawn!',
          reply: [
            'Haha... direct hit! "Contagious Yawn Palm" has a 100% accuracy rate! 💤',
            'Since we are both sleepy, want to sit and rest for five minutes?',
          ],
        },
        {
          label: 'Challenge the gym—instant win!',
          reply: [
            'Great plan, though what if even judge Muzui falls asleep before counting to three?',
            'Then it becomes the biggest cozy village nap party ever.',
          ],
        },
      ],
      farewellCloud: '*Yawn* super effective 💤',
    },
  ],
  maple: [
    {
      opening: [
        'I was chatting with Say my name and Velvet about hosting "Rabbit Kingdom Fashion Week"! ✨',
        'The three of us strolling the sunny plaza in our best outfits—everyone will stop to stare!',
      ],
      openingVariants: [
        [
          '(beaming) How does a fashion trio with me, Say my name, and Velvet sound?',
          'My vintage floral dress plus their iconic styles—instant magazine cover material! ✨',
        ],
        [
          "Planning a matching outfit walk with Say my name and Velvet—maybe we'll invite Poppy too!",
          'With Poppy styling our bags, the whole plaza turns into a grand runway~ 👜',
        ],
      ],
      choices: [
        {
          label: 'Save me a front-row runway seat!',
          reply: [
            'Reserved! VIP front row, with petal-tossing duties included! 🌸✨',
            "Dress your best, or I'll pull you right onto the catwalk with us!",
          ],
        },
        {
          label: 'Definitely hire Poppy as stylist!',
          reply: [
            'Great minds think alike! Poppy has the sharpest eye for color matching! 👜',
            "I'll go schedule our grand style meeting right away!",
          ],
        },
      ],
      farewellCloud: 'Front row saved for you! ✨',
    },
    {
      opening: [
        'I practiced twirling under the east Wedding Chapel floral arch for the perfect skirt flare! 🌸',
        'My autumn-floral dress spins open like a blooming flower, lifted right up by the breeze!',
      ],
      openingVariants: [
        [
          '(lifts skirt hem gently) The chapel floral arch is so dreamy I cannot resist twirling!',
          'Every spin opens the vintage floral print like a waltz straight out of a story~ 💃',
        ],
        [
          'Ever tried three slow twirls beneath the floral arch? I practiced forever earlier!',
          'One, two, three—pose! The hem froze at the exact fluttering angle. Perfection! ✨',
        ],
      ],
      choices: [
        {
          label: 'So graceful—just do not get dizzy!',
          reply: [
            'Haha no worries, pro dancer secret: keep my eyes locked on one single petal! 🌸',
            'Though past ten twirls, you might have to catch me~',
          ],
        },
        {
          label: 'Just like a storybook princess!',
          reply: [
            '(smiles warmly) Thank you! Every bunny is the main character in their favorite outfit! ✨',
            "Let's do a duet twirl under the floral arch next time!",
          ],
        },
      ],
      farewellCloud: 'Twirling onward in style! ✨',
    },
    {
      opening: [
        'Riding the open-top tour bus upper deck starts out super chic—until the wind hits!',
        'My ears blew straight backward and my elegant magazine pose turned into a comedy meme! 😂',
      ],
      openingVariants: [
        [
          '(smoothing ears) Just got off the tour bus—gorgeous view, zero respect for my hair!',
          'I posed with my paw on my chin, and both ears immediately slapped my cheeks! 😂',
        ],
        [
          'Staying poised on the open-top tour bus is truly an extreme sport! 🚌',
          'Around the corner my dress and ears tried to take off—good thing I held the hem fast!',
        ],
      ],
      choices: [
        {
          label: 'Floppy windblown ears are even cuter!',
          reply: [
            "Hmph, I'm aiming for elegance, but since you call it cute I'll forgive the wind once~ 😂",
            "Next ride I'll master the dramatic \"breeze-swept hero\" gaze!",
          ],
        },
        {
          label: "I'll sit in front and block the wind!",
          reply: [
            'Oh, how chivalrous! Then I can hold my flawless side-profile pose the whole ride! ✨',
            "It's a date—next tour bus, top deck!",
          ],
        },
      ],
      farewellCloud: 'Elegant even in the wind! 🚌',
    },
    {
      opening: [
        'I took portraits of the other rabbits earlier—coaching their poses was pure comedy! 📸',
        'Silly spun around on "three," and Muzui gave the exact same blank stare ten times in a row!',
      ],
      openingVariants: [
        [
          'Played photographer today! Somehow Muzui never smiling looked like ultra-high fashion! 📸',
          'Meanwhile Silly looked off-camera in every frame, yet it came out adorably cozy~',
        ],
        [
          '(laughs softly) Portrait sessions with this village are full of surprises!',
          'Giant B filled 80% of the lens, and I had to crouch super low to frame tiny Mini B!',
        ],
      ],
      choices: [
        {
          label: 'Shoot a mini photo set of me next!',
          reply: [
            "Done! Leave it to me—I'll find your most flattering 45-degree angle! 📸✨",
            "We'll borrow the chapel camera and make it look like a movie still!",
          ],
        },
        {
          label: 'Muzui is a natural runway model!',
          reply: [
            'Truly! I am already inviting her to walk the finale of my next Fashion Week!',
            'Standing totally still and beating nine out of ten poses! ✨',
          ],
        },
      ],
      farewellCloud: 'Ready for your close-up? 📸',
    },
    {
      opening: [
        "I visited Noel's Christmas gift stall—not for presents, just to study the ribbon colors! 🎀",
        'That wine-red ribbon matches my dark autumn-floral dress so well, I want a tiny bow!',
      ],
      openingVariants: [
        [
          "Turns out Noel's gift stall is my secret color-palette inspiration studio! 🎀",
          'One glance at the gold-trimmed ribbons and I sketched three new autumn outfits in my head~',
        ],
        [
          "(touches ear) What if I tied a wine-red ribbon from Noel's stall right behind my ear?",
          'It would match the tiny crimson leaves on my vintage floral dress seamlessly! 🍁',
        ],
      ],
      choices: [
        {
          label: 'Wine-red ribbon would suit you!',
          reply: [
            "I knew you had lovely taste! I'll ask Noel for a spare ribbon trim later! 🎀✨",
            "And I'll pick a matching color for you too!",
          ],
        },
        {
          label: "Be Noel's gift-wrapping consultant!",
          reply: [
            'Ooh, dream job! Every single gift box would look like a tiny work of art! 🎁',
            'Just pay my salary in one roll of limited-edition ribbon!',
          ],
        },
      ],
      farewellCloud: 'Off hunting ribbon ideas! 🎀',
    },
  ],
  plum: [
    {
      opening: [
        'Whenever Velvet and I pose together for a photo, the camera blinks like it is confused! 😂',
        'Her sleek black dress next to my cream-white fur—we are a walking monochrome duo!',
      ],
      openingVariants: [
        [
          'Notice how Velvet and I look like a classic ink painting standing in the sun? 🖤🤍',
          'Floral spent five whole minutes fixing the camera exposure so we both showed up!',
        ],
        [
          '(stands tall proudly) One snowy white, one jet black—the sharpest color duo in town!',
          'We never clash outfits, and we come with a built-in artistic contrast filter! ✨',
        ],
      ],
      choices: [
        {
          label: 'You two look like a cream cookie!',
          reply: [
            'Haha! Then I am definitely the sweet, smooth white cream right in the middle! 🤍',
            "Don't let Muzui or Silly hear that or they'll mistake us for dessert! 😂",
          ],
        },
        {
          label: 'Coolest monochrome pair around!',
          reply: [
            'Why thank you! Next time we patrol, bring sunglasses—I might reflect the sunlight! ✨',
            'Velvet brings the cool, I bring the glow. Perfect teamwork!',
          ],
        },
      ],
      farewellCloud: 'Monochrome duo out! 🤍',
    },
    {
      opening: [
        'Curious what is inside my dusty-lavender pinafore pocket? My emergency clean-up kit!',
        'Three packs of wet wipes, one mini lint roller, and spare tissues reserved just for Silly!',
      ],
      openingVariants: [
        [
          '(pats pinafore pocket) Leave home without snacks? Maybe. Without wet wipes? Never!',
          'I keep three packs of wipes and a tiny brush ready for any sudden smudge crisis! ✨',
        ],
        [
          'When Silly got sticky honey carrot on their cheeks, my pinafore wipes saved the day!',
          'Everyone teases me for packing extra—until they need a wipe five minutes later~ 😂',
        ],
      ],
      choices: [
        {
          label: 'Most reliable tidy-captain ever!',
          reply: [
            '(beams proudly) Title accepted! Any bunny spots a speck of dust, call my name! ✨',
            'My wet wipes are always free for friends!',
          ],
        },
        {
          label: 'Is your pocket super heavy?',
          reply: [
            'Not at all—everything is ultra-light plush-sized gear! Zero impact on my hops!',
            'Only quirk is my pocket looks puffed up like I packed two tiny loaves of bread~',
          ],
        },
      ],
      farewellCloud: 'Wet wipes always ready! ✨',
    },
    {
      opening: [
        'I adore watching the pond ducks, strictly from my three-meter splash-proof safety zone. 🦆',
        'Whenever a duck suddenly flaps its wings, my heart skips and I get ready to hop back!',
      ],
      openingVariants: [
        [
          '(eyes the pond carefully) The ducks are darling, yet I never stand at the pier edge!',
          'One excited splash droplet and my brown gingham sleeve needs immediate rescue!',
        ],
        [
          'By careful calculation, three meters is the golden duck-viewing distance—clear and dry! 🦆',
          'Even big splashes stay safely framed as a charming little painting from here!',
        ],
      ],
      choices: [
        {
          label: "I'll stand in front as a splash shield!",
          reply: [
            'Aww, so sweet! With you guarding me, I can finally take half a step closer! ✨',
            'If a drop hits you, I will immediately wipe it dry with two fresh wipes!',
          ],
        },
        {
          label: 'The ducks are pretty polite though!',
          reply: [
            'Polite until the sun hits just right and they decide it is sudden splash-party time!',
            'As a cream-white bunny, staying prepared is how I keep my peace of mind~',
          ],
        },
      ],
      farewellCloud: 'Three-meter safe zone! 🦆',
    },
    {
      opening: [
        'Every morning at the northeast cottage, I start with a fifteen-minute fur-fluffing ritual! ✨',
        'Ten brush strokes clockwise, ten counter-clockwise—until I look like a warm steamed bun!',
      ],
      openingVariants: [
        [
          '(pats cheek) Wonder how my fur stays so puffy? Pure NE cottage morning dedication!',
          'Opening the curtains and brushing in the sunrise is my coziest moment of the day~ ☀️',
        ],
        [
          'Keeping cream-white fur evenly fluffy takes work! Both ears get a mirror check each dawn.',
          'Even one stray tuft sticking up gets gently tucked right back into place!',
        ],
      ],
      choices: [
        {
          label: 'You DO look like a soft steamed bun!',
          reply: [
            '(eyes sparkle) That is the highest compliment a Snowy bunny can ever receive! ✨',
            'Fresh from the steamer—for admiring only, no nibbling haha!',
          ],
        },
        {
          label: 'Way earlier than Sleepy wakes up!',
          reply: [
            'By the time Sleepy gets up, I have brushed thrice, made my bed, and dusted! 😂',
            'Still, I admire how cute she looks even with messy bed-ears~',
          ],
        },
      ],
      farewellCloud: 'Fluffy bun heading out! ✨',
    },
    {
      opening: [
        'When everyone plays, I fear nothing—except getting playfully shoved onto the grass! 😣',
        'One tiny green streak on my cream-white fur means an emergency 40-minute bubble bath!',
      ],
      openingVariants: [
        [
          '(hugs self nervously) Watching everyone play-shove is hilarious, but I cheer from afar!',
          'The grass is soft, sure, yet one green smudge on my apron and I might cry! 😣',
        ],
        [
          'Pretty please—if we play the gentle shove game, nudge me just half a centimeter?',
          'I freshly washed my dusty-lavender apron this morning so it smells crisp and clean!',
        ],
      ],
      choices: [
        {
          label: 'I promise feather-light nudges only!',
          reply: [
            'Thank you! You are officially the best guardian of snowy-white plushies! 🤍',
            'Now I can relax and stand right next to you while we hang out~',
          ],
        },
        {
          label: "Green stain makes you 'Matcha Snowy'!",
          reply: [
            '"Matcha Snowy"... wait, why does that actually sound kinda cute and tasty? 😂',
            'No, no! I am staying classic vanilla-milk Snowy—do not test it!',
          ],
        },
      ],
      farewellCloud: 'Zero grass stains today! 🤍',
    },
  ],
  willow: [
    {
      opening: [
        'I just invented "Silly Carrot Math"! Hear me out, it makes total sense! 🥕',
        'One plus one equals three—one carrot, one more carrot, plus the bonus carrot of joy!',
      ],
      openingVariants: [
        [
          '(counts seriously on paws) If I have one honey carrot, and you hand me another...',
          'That equals three! Because sharing with a friend automatically adds a bonus joy carrot! 🥕😄',
        ],
        [
          'I told Giant B that 1+1=3 earlier, and he laughed so hard he nearly rolled off his chair!',
          'But my math is right—the third one is an imaginary dessert carrot!',
        ],
      ],
      choices: [
        {
          label: 'A+ math! Teach me your ways!',
          reply: [
            'Yay!! First honor student of Silly Math Academy is officially enrolled! 🥕✨',
            "Now if I share two carrots with you, you've basically earned three!",
          ],
        },
        {
          label: 'Does three minus one equal five?',
          reply: [
            '(tilts head 45 degrees) Whoa... that is university-level bonus math right there...',
            'Let me spin in three circles to calculate and get back to you! 🤔',
          ],
        },
      ],
      farewellCloud: 'One plus one equals three! 🥕',
    },
    {
      opening: [
        'I strongly suspect the little blue flower on my head is a secret signal antenna! 🌸',
        'Whenever butter corn finishes at the BBQ, my flower tells me before I even smell it!',
      ],
      openingVariants: [
        [
          '(taps blue head flower) Hello, hello? Any breaking news from the clouds today?',
          'Think my little blue flower is connected to the village "yummy snack Wi-Fi"? 🌸',
        ],
        [
          'Big secret: whenever I get hungry or super happy, my blue flower stands extra tall!',
          'Maybe it is a tiny radar designed to detect where my best friends are hanging out! 😄',
        ],
      ],
      choices: [
        {
          label: "Check what's grilling at the BBQ!",
          reply: [
            '(closes eyes and tunes in) Beep beep... signal received! Honey carrots and sausages! 🔥',
            'Also receiving a gentle breeze telling us to hop right over!',
          ],
        },
        {
          label: 'It looks super cute by your ears!',
          reply: [
            "Hehe thanks! So it's an antenna, a radar, AND the cutest accessory in town! 🌸",
            '(hops happily) Signal strength today: full bars of happiness!',
          ],
        },
      ],
      farewellCloud: 'Flower antenna full bars! 🌸',
    },
    {
      opening: [
        'I spun ten circles in the plaza to see if the cottages would spin the opposite way!',
        'When I stopped, I meant to visit the pond and walked straight to the west Boxing Gym! 😂',
      ],
      openingVariants: [
        [
          '(wobbles playfully) Whoa... spin happily enough and the whole village becomes a carousel!',
          "Thought I walked in a straight line, blinked, and suddenly I was by Noel's stall!",
        ],
        [
          'Wild experiment today: spin five times left, then five times right—does it cancel out?',
          'Answer: nope! Just added two bonus sparkling stars above my head! ✨',
        ],
      ],
      choices: [
        {
          label: 'Stand still and catch your breath!',
          reply: [
            'Okay... (blinks twice) Whoa, you just merged from two friends back into one! Magic! 😄',
            "Next time I'll stop at three spins instead of ten!",
          ],
        },
        {
          label: 'How are you so happy getting lost?',
          reply: [
            'Because wrong turns lead to bumping into surprise friends and brand-new flowers! 🌸',
            'So in Rabbit Kingdom, there is really no such thing as a wrong way~',
          ],
        },
      ],
      farewellCloud: 'Spun up and ready to go! 😄',
    },
    {
      opening: [
        'My daily mission is super important: wake up my best buddy Sleepy for an adventure!',
        'Except while sitting by her bed waiting, I always forget why I walked over... 😂',
      ],
      openingVariants: [
        [
          'Sleepy told me "give me five minutes," so I sat politely counting clouds.',
          'By cloud number two, I totally forgot to wake her and started daydreaming beside her!',
        ],
        [
          'Sleepy is the best buddy ever! I invent goofy games, and her job is... napping!',
          'Even just chatting a second while she mumbles "mmm... okay..." makes my whole day!',
        ],
      ],
      choices: [
        {
          label: 'You two are the ultimate duo!',
          reply: [
            'Right?! One daydreams awake, one dreams asleep—a match made in plush heaven! ✨',
            "I'll hop back to check on her, and try to remember what to ask!",
          ],
        },
        {
          label: 'Wake her with warm butter corn!',
          reply: [
            '(eyes light up) Genius!! Butter corn scent works way faster than yelling ten times! 🌽',
            'Just gotta be careful not to eat it myself on the walk over!',
          ],
        },
      ],
      farewellCloud: 'Off to nudge Sleepy again! 😄',
    },
    {
      opening: [
        'I walked around the bright blue Toyota Aygo counting its wheels—and got twelve! 🚗',
        'Then I realized... I accidentally looped around the car three times counting the same ones! 😂',
      ],
      openingVariants: [
        [
          '(super serious) Know how cool the blue Aygo is? I counted at least eight wheels!',
          '...Wait, or did I just forget which wheel was number one after turning the corner? 🤔',
        ],
        [
          'Tried inspecting the blue Aygo tires: two on the left, two on the right, walked back—two more!',
          'How does such a tiny cute car keep growing extra wheels?! 🚗',
        ],
      ],
      choices: [
        {
          label: 'Put a leaf on wheel number one!',
          reply: [
            'Whoa, you are SO smart! A leaf marker means zero accidental double-counting! 🍃',
            "I'll go recount right now—this time I'm getting the real number!",
          ],
        },
        {
          label: 'Twelve wheels makes it a train!',
          reply: [
            '"The Aygo 12-Wheel Express"! So cool—it could carry all 18 rabbits at once! 🚂',
            'Choo-choo—next stop, BBQ campfire!',
          ],
        },
      ],
      farewellCloud: 'Off to recount those wheels! 🚗',
    },
  ],
};

/**
 * Batch 1 extra floating dialogue cloud lines (zh-TW, <= 24 JS chars each).
 * Exactly 22 unique lines per rabbit.
 */
export const BATCH1_LINES_ZH: Record<string, string[]> = {
  barnaby: [
    '藍色光劍，嗡——嗡——！⚔️',
    '絕地巨B今晚準時巡村！',
    '張彈床仲撐得住我！🚀',
    '兩粒大木鈕抹到立立令✨',
    '木鈕唔係朱古力曲奇呀！',
    '流動觀景台今日免費！',
    '吊頸兔，上我膊頭啦！',
    '大手掌一次反三串燒！🔥',
    '牛油粟米搽雙倍牛油🌽',
    '蜜糖紅蘿蔔香到暈！',
    '願毛毛原力同你同在✨',
    '有冇見到怪盜訓覺兔？',
    '我係全村最穩陣大哥哥！',
    '大褸著起嚟特別暖笠笠～',
    '北面公園彈床等緊我！',
    '行路輕力啲唔好震到草～',
    '大B，陣間一齊睇火啦！',
    '聞落有陣好香BBQ味🔥',
    '巨型毛公仔火箭升空！',
    '唔好扯我耳仔當軚盤呀！',
    '今日份量一樣咁幸福☀️',
    '搵巨B罩住你一定穩！',
  ],
  clover: [
    '慢慢行先睇到四葉草🍀',
    '條村又唔會走咗去。',
    '執到粒心形細石仔。',
    '（淡定咁眨咗一下眼）',
    '我唔係宗師，只係發呆。',
    '粗腳兔打拳好熱鬧。',
    '沙包睇落有少少似麵包。',
    '想要個大過我嘅禮物盒🎁',
    '空紙盒係移動小木屋。',
    '轉轉盤用龜速先舒服。',
    '我係木咀牌精緻點心。',
    '教堂條紅地氈好軟熟。',
    '多謝大家（木咀鞠躬）。',
    '頒獎典禮完咗去食嘢。',
    '短腳十步等於巨B一步。',
    '今日微風吹得好溫柔。',
    '三葉草已經搵到十二塊。',
    '（靜靜地欣賞草地）',
    '唔使趕，坐低唞下啦。',
    '心入面放緊好多彩帶✨',
    '我只係天生個樣咁淡定。',
    '阿藍同阿蛋黃今日好乖。',
  ],
  bluebell: [
    '怪盜訓覺兔出動……🔦',
    '我只係幫大家冚好被💤',
    '唔好大力推我呀……⚡',
    '頸巾入面有雷神閃電⚡',
    '靜電嚟㗎，唔好意思…',
    '一隻鴨、兩隻鴨……🦆',
    '啲鴨仔唔肯排隊企定…',
    '數完巨B大B已經眼瞓💤',
    '水塘水聲係白噪音……',
    '好想要自動飛行模式☁️',
    '飄住返西邊小屋張床…',
    '接招！傳染哈欠掌！💤',
    '踢腿踢到一半伸懶腰…',
    '你係咪都跟住打哈欠？',
    '做睡衣風箏飄下飄下🪁',
    '十點半前可能已經瞓著…',
    '電筒滿電，我唔夠電🔦',
    '街燈下面都幾好瞓……',
    '輕輕拍我就好啦……',
    '偷走你所有失眠……✨',
    '原地待機五分鐘……💤',
    '哈——欠——好舒服…',
  ],
  maple: [
    '秋季時裝週準備開騷！✨',
    '約咗黑裙兔同Say my name',
    '搵手袋兔做造型師！👜',
    '花拱門下面轉三個圈🌸',
    '裙擺飛起好似綻放嘅花',
    '搭巴士吹到耳仔起飛😂',
    '迎風都要保持優雅！🚌',
    '木咀兔天生高冷模特兒📸',
    '蠢蠢影相次次都望錯邊',
    '幫你搵最靚45度角！',
    '酒紅色絲帶好襯花裙🎀',
    '聖誕兔檔口係靈感庫✨',
    '廣場變咗巴黎天橋！',
    '一、二、三——定格！',
    '對耳仔望實花瓣唔會暈',
    '做自己故事嘅主角！',
    '暗秋花裙今日好飄逸🍁',
    '前排VIP座位留俾你！',
    '借教堂部相機影寫真📸',
    '優雅係一種生活態度✨',
    '下班巴士一齊坐上層！',
    '絲帶蝴蝶結要綁得對稱🎀',
  ],
  plum: [
    '黑白雙煞優雅出巡！🤍',
    '同黑裙兔企埋好似水墨畫',
    '相機又調緊光暗啦😂',
    '我係黑白曲奇中間忌廉',
    '圍裙袋裝滿濕紙巾！✨',
    '迷你黏毛轆隨時待命！',
    '幫蠢蠢留定紙巾包～',
    '衛生隊長正式報到！',
    '保持三米防濺安全區🦆',
    '鴨仔唔好突然拍翼呀！',
    '朝早梳毛十五分鐘！✨',
    '順時針十下逆時針十下',
    '新鮮出爐白滑小饅頭🤍',
    '只准欣賞唔准咬呀！',
    '千萬唔好推我落草地😣',
    '沾到草汁要浸泡泡浴！',
    '我唔想變抹茶雪兔呀😂',
    '東北小屋朝早好舒服☀️',
    '羽毛咁輕力推我就好～',
    '灰紫色圍裙香噴噴！',
    '有冇半條毛翹起咗？',
    '奶白色反光請戴墨鏡✨',
  ],
  willow: [
    '一加一等於三條蘿蔔🥕',
    '多嗰條係開心紅利！',
    '蠢蠢數學學院招生啦😄',
    '頭頂藍花係訊號天線🌸',
    '收到BBQ好味Wi-Fi！',
    '嗶嗶——今日滿格開心✨',
    '藍花雷達探測好朋友！',
    '原地轉十個圈好刺激！',
    '咦點解行咗去拳館😂',
    '行錯路都係新探險！',
    '兔兔王國冇行錯路～',
    '去叫醒好拍檔訓覺兔！',
    '唔記得叫醒佢變咗發呆',
    '一個醒住發夢一個瞓住',
    '用牛油粟米引醒佢！🌽',
    '架藍Aygo有十二個轆🚗',
    '原來圍住架車行咗三圈😂',
    '擺塊樹葉做記號再數🍃',
    'Aygo十二輪特快列車！',
    '你由兩個變返一個啦😄',
    '左轉五圈右轉五圈～',
    '嗚嗚——下站BBQ場！',
  ],
};

/**
 * Batch 1 extra floating dialogue cloud lines (en, <= 46 JS chars each).
 * Exactly 18 unique lines per rabbit.
 */
export const BATCH1_LINES_EN: Record<string, string[]> = {
  barnaby: [
    'Blue lightsaber: vwoom—vwoom! ⚔️',
    'Jedi Giant B reporting for patrol!',
    'That trampoline is a real hero! 🚀',
    'Polished my two big wooden buttons! ✨',
    'My buttons are NOT giant cookies!',
    'Walking tower open for VIP rides!',
    'Hop on my shoulder, Mini B!',
    'Flipping three BBQ skewers at once! 🔥',
    'Extra butter on the corn, please! 🌽',
    'May the Fluffy Force be with you! ✨',
    'Plush rocket ready for liftoff!',
    "Don't steer using my ears, haha!",
    'Teal coat feels extra cozy today~',
    'Chef Giant B is watching the grill!',
    'Seen Phantom Thief Sleepy tonight?',
    'Smelling like delicious BBQ fluff! 🔥',
    'Gentle hops so the grass stays calm~',
    'Giant B always has your back! ☀️',
  ],
  clover: [
    'Slow steps spot the best clovers. 🍀',
    "The village isn't going anywhere.",
    'Found a tiny heart-shaped pebble.',
    '(blinks calmly once)',
    'Not a martial master, just zoning out.',
    'That punching bag looks like bread.',
    'I want a gift box bigger than me. 🎁',
    'An empty box is a cozy cottage.',
    'Turtle speed is best on the spinner.',
    'Chapel red carpet is very plush.',
    'Thank you all. (deadpan bow)',
    'Ten of my steps equal one Giant B.',
    'The breeze feels soft today.',
    'Found twelve three-leaf clovers.',
    'Quietly throwing imaginary confetti. ✨',
    'My face is just naturally peaceful.',
    'No rush—pause and enjoy the meadow.',
    'Blueberry and Egg Yolk look lovely.',
  ],
  bluebell: [
    'Phantom Thief Sleepy on duty... 🔦',
    'Just tucking everyone in gently... 💤',
    'Please no sudden shoves... ⚡',
    'Thor lightning lives in my scarf! ⚡',
    'One duck, two ducks, three ducks... 🦆',
    'The ducks refuse to stand in line...',
    'Counting rabbits works way faster... 💤',
    'Pond splashes are cozy white noise...',
    'I wish ear-flying had autopilot... ☁️',
    'Floating back to my west cottage...',
    'Behold: Contagious Yawn Palm! 💤',
    'Did I just make you yawn too?',
    'Tow me like a sky-blue kite... 🪁',
    'Flashlight charged, me not so much 🔦',
    'Stealing all your insomnia tonight... ✨',
    'Standby mode for five minutes... 💤',
    'Gentle taps only, zero zaps!',
    'That street lamp looks so cozy...',
  ],
  maple: [
    'Fashion Week is coming soon! ✨',
    'Style walk with Say my name & Velvet!',
    'Hiring Poppy as our bag stylist! 👜',
    'Three twirls under the floral arch! 🌸',
    'My skirt blooms like a flower!',
    'Tour bus wind blew my ears back! 😂',
    'Staying elegant even in the wind! 🚌',
    'Muzui is a natural runway model! 📸',
    'Silly spun right on "three"!',
    "Let's find your best 45-degree angle!",
    'Wine-red ribbon matches my dress! 🎀',
    "Noel's stall is my color studio! ✨",
    'The plaza is our grand runway!',
    'One, two, three—strike a pose!',
    'Vintage autumn florals feel dreamy~ 🍁',
    'VIP front row is saved for you!',
    'Borrowing the chapel camera soon! 📸',
    'Graceful bows take careful practice! 🎀',
  ],
  plum: [
    'Monochrome duo strolling through! 🤍',
    'Velvet and I confuse every camera! 😂',
    "I'm the cream in our cookie duo!",
    'Pinafore pocket packed with wipes! ✨',
    'Mini lint roller always on standby!',
    'Extra tissues saved just for Silly!',
    'Tidy-captain reporting for duty!',
    'Three-meter splash safety zone! 🦆',
    'Please do not flap yet, little duck!',
    'Morning brushing ritual complete! ✨',
    'Freshly fluffed soft steamed bun! 🤍',
    'For admiring only, no nibbling!',
    'No shoving onto the grass, please! 😣',
    'Grass stain means 40-minute bath!',
    'Not becoming "Matcha Snowy" today! 😂',
    'NE cottage mornings feel so crisp! ☀️',
    'Feather-light nudges only, please~',
    'Lavender apron smells squeaky clean!',
  ],
  willow: [
    'One plus one equals three carrots! 🥕',
    'The third is the bonus joy carrot!',
    'Silly Math Academy is now open! 😄',
    'Blue head flower is my antenna! 🌸',
    'Receiving yummy BBQ snack Wi-Fi!',
    'Beep beep—full bars of happiness! ✨',
    'Flower radar detects best friends!',
    'Spinning ten circles is so wild!',
    'Oops, walked to the gym again! 😂',
    'Wrong turns are just new adventures!',
    'No wrong roads in Rabbit Kingdom~',
    'Off to wake up my buddy Sleepy!',
    'Forgot why I came and daydreamed!',
    'Butter corn wakes Sleepy fastest! 🌽',
    'The blue Aygo has twelve wheels! 🚗',
    'Oops, I looped around it three times! 😂',
    'Marking wheel one with a leaf! 🍃',
    'All aboard the Aygo 12-Wheel Train!',
  ],
};
