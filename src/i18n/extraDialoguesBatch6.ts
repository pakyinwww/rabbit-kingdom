import type { DialogueScript } from './dialogues';

export const BATCH6_DIALOGUES_ZH: Record<string, DialogueScript[]> = {
  bean: [
    {
      opening: [
        '頭先我去東面婚禮教堂幫婚B同結B試位，點知一踩上紅地毯就差啲俾塊毯邊絆倒！',
        '花門高到我企喺下面望上去，就好似望緊一條通去雲層嘅彩虹橋咁！',
      ],
      openingVariants: [
        [
          '婚B話想搵我做花童，企喺紅地毯最前面撒花瓣！',
          '問題係一塊玫瑰花瓣都差唔多大過我隻手掌，撒一下成個人會唔會跟住飛起？',
        ],
        [
          '結B喺教堂門口擺好部影相機，點知對焦對咗半日都搵我唔到！',
          '我企喺花門正中間跳咗十下，佢先至發現原來我喺鏡頭最底嗰一格！',
        ],
      ],
      choices: [
        {
          label: '不如企喺花籃上面影啦！',
          reply: [
            '呢個主意一流！企高咗即刻變全場最搶鏡嘅迷你花童長！',
            '到時婚B同結B影大合照，我仲可以喺花瓣中間比個心心！',
          ],
        },
        {
          label: '撒花瓣重任交俾我幫手！',
          reply: [
            '好呀，你負責撒大朵嗰啲，我負責撒最細最精緻嗰啲碎花！',
            '紅地毯鋪滿花瓣之後，我行過去仲可以順便當軟墊床咁踩！',
          ],
        },
      ],
      farewellCloud: '迷你花童準備就緒！✨',
    },
    {
      opening: [
        '我今朝行入西面拳館練功夫，企喺個沙包前面發現佢大過我十倍！',
        '白色粗腳兔話要教我出飛腿，我一腳踢埋去，個沙包紋風不動，反而我彈咗去擂台邊！',
      ],
      openingVariants: [
        [
          '啡色粗腳兔喺拳館教我按 K 鍵練功夫，佢話細粒勝在夠敏捷！',
          '我一個翻跟斗喺擂台繩上面彈來彈去，連沙包都追唔切我嘅速度！',
        ],
        [
          '喂，唔好睇我得手掌咁大，我嘅「迷你無影腳」已經練到第三重！',
          '頭先喺拳館打完一輪，白色粗腳兔仲問我有冇興趣參加羽量級大賽！',
        ],
      ],
      choices: [
        {
          label: '嘩，我要睇你示範飛腿！',
          reply: [
            '好！睇實喇——「呀噠！！」……好啦我承認頭先彈返轉頭係戰術撤退！',
            '唔緊要，氣勢贏晒就得，隱藏Boss出手從來唔靠體型！',
          ],
        },
        {
          label: '叫粗腳兔整返個迷你沙包！',
          reply: [
            '醒目喎！用一粒大棉花糖吊起嚟做沙包，打完仲可以順便當宵夜！',
            '陣間我即刻去搵白色粗腳兔同啡色粗腳兔落單訂製！',
          ],
        },
      ],
      farewellCloud: '迷你無影腳隨時出招！',
    },
    {
      opening: [
        '頭先我爬咗上大B架鮮藍色 Toyota Aygo，點知坐低咗連條路都睇唔到！',
        '最後我要疊起三個咕𠱸企上去，先至勉強露到兩隻耳仔過個軚盤！',
      ],
      openingVariants: [
        [
          '大B話今日帶我坐藍色 Aygo 兜風，仲封我做副駕駛座嘅首席領航員！',
          '我企喺中控台上面幫佢睇路，感覺好似指揮緊一架藍色太空船！',
        ],
        [
          '架鮮藍色 Aygo 個杯架，我坐落去竟然啱啱好當成頭等按摩椅！',
          '大B一踩油門，我連安全帶都唔使扣咁緊，成個穩穩陣陣咁嵌實咗！',
        ],
      ],
      choices: [
        {
          label: '副駕駛領航員今日去邊？',
          reply: [
            '第一站繞陽光廣場一圈威下，第二站去鴨仔池睇下啲鴨仔羨慕！',
            '記得開窗俾微風吹下，等全村都見到我嘅粉紫裙飄揚！',
          ],
        },
        {
          label: '小心唔好跌落去搵唔返！',
          reply: [
            '喂！上次我真係差啲滑咗去車椅條罅度，嚇到大B急停煞車！',
            '今日我有備而來，叫大B幫我搵條軟絲帶綁好，絕對安全！',
          ],
        },
      ],
      farewellCloud: '藍色太空船出發兜風！',
    },
    {
      opening: [
        '我今朝開咗間「花籃單車速遞公司」，專門幫花裙兔同 ROSE 送新鮮雛菊！',
        '我坐正喺單車頭個花籃入面，一邊吹風一邊叫賣，全村都話我係最可愛嘅快遞員！',
      ],
      openingVariants: [
        [
          'ROSE 幫我喺單車花籃邊插滿細花，我一坐入去成個人變咗一束會郁嘅花！',
          '花裙兔仲話下次要幫我整塊細細塊嘅招牌，寫住「吊頸兔專送」！',
        ],
        [
          '坐單車花籃兜陽光廣場有個最大好處——唔使自己細步跑，又唔怕俾草遮住！',
          '頭先經過花裙兔身邊，佢差啲順手幫我淋咗兩滴花露水！',
        ],
      ],
      choices: [
        {
          label: '我幫你踩單車做司機啦！',
          reply: [
            '太好啦！不過記住過減速帶要慢少少，如果唔係我會成隻彈出花籃！',
            '送完今日呢批花，我請你去廣場曬太陽嘆下午茶！',
          ],
        },
        {
          label: '我都想訂一束朝早鮮花！',
          reply: [
            '收到！即刻幫你挑選 ROSE 佢哋今朝新摘、仲帶住露水嘅雛菊！',
            '運費免費，只要你畀我坐喺你隻手掌心度休息三分鐘就得！',
          ],
        },
      ],
      farewellCloud: '花籃速遞準時送到！✨',
    },
    {
      opening: [
        '頭先我同木咀兔去北面遊樂場瀡粉紅滑梯，對我嚟講根本係玩緊雲霄飛車！',
        '由頂瀡落嚟嗰三秒，風吹到我兩隻耳仔貼晒後面，落地仲順便轉咗兩個圈！',
      ],
      openingVariants: [
        [
          '玩完粉紅滑梯，我叫木咀兔喺後面輕輕推我盪鞦韆！',
          '點知佢一推太大力，我飛高到差啲喺半空同隻飛過嘅雀仔打招呼！',
        ],
        [
          '北面遊樂場條粉紅滑梯滑到反光，我著住條紫裙瀡落嚟好似一粒紫薯波！',
          '木咀兔喺下面望住我呆咗三秒，先至醒起要拍手掌！',
        ],
      ],
      choices: [
        {
          label: '陣間我幫你輕輕推鞦韆！',
          reply: [
            '好呀好呀，記住用「一成力」就夠啦，我唔想飛去東面教堂屋頂！',
            '盪到最高點嗰陣，我仲可以幫你望下BBQ營火開咗爐未！',
          ],
        },
        {
          label: '再瀡多三次粉紅滑梯囉！',
          reply: [
            '正合我意！今次我要試下合埋眼舉高雙手瀡落嚟！',
            '木咀兔喺底做我嘅專屬計時員，睇下可唔可以破全村紀錄！',
          ],
        },
      ],
      farewellCloud: '粉紅滑梯破紀錄去！',
    },
    {
      opening: [
        '我頭先同大B 2 號一齊玩北面遊樂場個轉轉盤，轉到我連天同地都分唔清！',
        '我條粉紫裙因為離心力浮到平晒，成個人好似一把迷你小雨傘咁！',
      ],
      openingVariants: [
        [
          '大B 2 號話想挑戰全村轉得最耐嘅紀錄，拉埋我一齊上轉轉盤！',
          '轉到第十個圈嗰陣，我已經分唔清眼前嗰兩粒粉紅波波係佢嘅定我頭暈！',
        ],
        [
          '作為隱藏Boss，抗暈眩訓練係必修課！所以我揀咗遊樂場個轉轉盤！',
          '……好啦，其實我落咗嚟之後，行路打橫行咗足足五分鐘！',
        ],
      ],
      choices: [
        {
          label: '快啲坐低抖下飲啖水！',
          reply: [
            '唔使……點解我見到你變咗兩隻兔仔呀？哈哈我真係有少少暈！',
            '等我挨住你隻腳抖三十秒，陣間我又係一條好漢！',
          ],
        },
        {
          label: '今次我轉慢少少陪你玩！',
          reply: [
            '好呀，慢速旋轉就最啱欣賞周圍啲風景同花草啦！',
            '叫埋大B 2 號過嚟坐對面，佢兩粒波波慢慢搖仲似音樂盒！',
          ],
        },
      ],
      farewellCloud: '頭暈完再戰轉轉盤！',
    },
    {
      opening: [
        '今朝我坐咗上開篷觀光巴士上層最前排，就企喺巨B隔離個欄杆度！',
        '我捲起塊樹葉當大聲公，一路大叫「各位乘客，左邊係陽光廣場！」',
      ],
      openingVariants: [
        [
          '坐開篷觀光巴士吹住晨風真係太爽啦，感覺成個兔子王國都係我嘅王國！',
          '巨B怕我吹走，一直喺後面伸隻大手掌幫我擋住陣風，好暖心！',
        ],
        [
          '巴士經過廣場嗰陣，下面啲兔仔全部抬頭望，仲以為架車自動播導賞！',
          '其實係我呢個手掌大嘅小船長企喺最前面落力介紹㗎！',
        ],
      ],
      choices: [
        {
          label: '小船長，下一站去邊度？',
          reply: [
            '下一站係西面拳館，我哋要睇下粗腳兔有冇偷懶唔練拳！',
            '之後再直駛聖誕禮物檔，睇下聖誕兔今日有乜新奇寶貝！',
          ],
        },
        {
          label: '有巨B做護衛好威風喎！',
          reply: [
            '梗係啦！我同巨B係全村最強身高差拍檔，一個負責霸氣，一個負責可愛！',
            '……等陣，我先係負責霸氣嗰個！巨B係負責溫柔！',
          ],
        },
      ],
      farewellCloud: '觀光巴士小船長上任！',
    },
    {
      opening: [
        '黃昏去到西南面BBQ營火，黑裙兔遞咗粒巨型棉花糖俾我，我直接坐咗上去當梳化！',
        '軟綿綿又有少少炭火暖意，手袋兔笑到話要幫我搵塊餅乾做咕𠱸！',
      ],
      openingVariants: [
        [
          '夜晚圍住BBQ營火好溫馨呀，我燒緊一片得指甲咁大嘅香腸！',
          '黑裙兔話我塊香腸夠精緻，簡直係米芝蓮級數嘅迷你燒烤！',
        ],
        [
          '手袋兔由佢個手袋度拎咗支迷你叉俾我，話驚我俾支普通燒烤叉帶走！',
          '我就喺營火邊坐住粒棉花糖，慢慢享受我嘅貴族BBQ之夜！',
        ],
      ],
      choices: [
        {
          label: '唔好坐到粒棉花糖溶呀！',
          reply: [
            '哎呀！講起我就覺得條粉紫裙有少少黐黐哋……快啲拉我起身！',
            '好彩離個火仲有少少距離，如果唔係我會變咗「夾心餅吊頸兔」！',
          ],
        },
        {
          label: '我幫你切多片香腸加餐！',
          reply: [
            '耶！切薄少少燒到脆卜卜最正！你真係全村最懂我嘅大廚！',
            '食完我請你聽我講三個以前做鎖匙扣嘅神秘冒險故事！',
          ],
        },
      ],
      farewellCloud: '棉花糖梳化暖笠笠！✨',
    },
    {
      opening: [
        '頭先晏晝我去東南小屋搵訓覺兔傾偈，點知一爬上張床就俾張大被吞咗落去！',
        '我喺被竇入面搵咗足足十分鐘出口，最後發現個枕頭袋原來係一個好正嘅秘密基地！',
      ],
      openingVariants: [
        [
          '東南小屋張床對我嚟講根本係一個白色大草原，由頭跑到尾要跑成百步！',
          '訓覺兔喺另一邊瞓到打呼嚕，我就喺佢隔離個枕頭角起咗座棉被城堡！',
        ],
        [
          '喂，如果下次你喺廣場搵我唔到，記得去東南小屋張被入面翻一翻！',
          '唔好太大力呀，如果唔係會將我同訓覺兔嘅午睡美夢一齊震散！',
        ],
      ],
      choices: [
        {
          label: '你個枕頭袋基地收唔收會員？',
          reply: [
            '收！不過因為空間有限，你只可以伸一隻耳仔入嚟打卡！',
            '入會費係幫我帶一粒乾草莓做下午茶點心！',
          ],
        },
        {
          label: '我都想喺小屋張床攤陣～',
          reply: [
            '啱晒！晏晝嘅陽光曬到張被香噴噴，一齊攤低聽風聲最治癒！',
            '不過記住唔好唔小心壓住我呢個隱藏喺被角嘅迷你小Boss！',
          ],
        },
      ],
      farewellCloud: '枕頭袋基地歡迎你！',
    },
    {
      opening: [
        '新嚟嘅朋友成日問我點解叫「吊頸兔」——其實我以前係一隻掛喺袋上面嘅鎖匙扣！',
        '企喺巨B隔離嗰陣，白雪雪兔仲笑我話而家終於自由，唔使日日被條鏈吊住！',
      ],
      openingVariants: [
        [
          'Say my name 話我個名「吊頸兔」好有反差感，好適合做地下潮牌！',
          '由以前嘅鎖匙扣公仔變成兔子王國嘅隱藏Boss，我算唔算最勵志嘅逆襲？',
        ],
        [
          '喂，唔好以為我細細隻就好恰呀！頭先我輕輕推咗巨B一下，佢都嚇到退後一步！',
          '……好啦，其實巨B係配合我演戲，但係我嘅氣勢真係有成座山咁高！',
        ],
      ],
      choices: [
        {
          label: '輕輕推你一下，接招啦！',
          reply: [
            '嘩呀！你竟然敢偷襲隱藏Boss！看我嘅「迷你反彈震波」推返你！',
            '哈哈哈哈，呢種你推我一下我推你一下嘅感覺，比做鎖匙扣開心一萬倍！',
          ],
        },
        {
          label: '吊頸兔呢個名好有親切感！',
          reply: [
            '係咪呀！其實我而家都好鍾意呢個名，一聽就知全村得我一隻咁特別！',
            '以後無論行到邊度，記得我永遠係你最細粒、最忠心嘅好拍檔！',
          ],
        },
      ],
      farewellCloud: '自由嘅鎖匙扣最威風！',
    },
  ],
  peachy: [
    {
      opening: [
        '頭先我行去東面婚禮教堂幫婚B同結B影相，企喺花門下面感覺好似置身童話書！',
        '點知結B望住部影相機個芒，問我：「咦，大B你幾時換咗頂粉紅帽呀？」',
      ],
      openingVariants: [
        [
          '東面教堂條紅地毯好軟好靚，我行過去嗰陣兩粒粉紅波波跟住一上一下咁跳！',
          '婚B話我呢頂毛毛帽同佢個花門嘅粉紅色好夾，叫我一定要喺度留張獨照！',
        ],
        [
          '我企喺教堂部影相機前面擺咗三個甫士，每一個都有兩隻粉紅大耳仔搶鏡！',
          '婚B笑我話：「兔兔戴兔仔帽，影出嚟嘅可愛度直接爆燈！」',
        ],
      ],
      choices: [
        {
          label: '你係獨一無二嘅大B 2 號！',
          reply: [
            '多謝你幫我平反！大B係心心冷衫，我係粉紅毛毛帽加啡白間條衛衣！',
            '陣間影完相我要曬一張出嚟，貼喺我張床頭做紀念！',
          ],
        },
        {
          label: '幫你喺花門下面影張靚相！',
          reply: [
            '好呀好呀！記得等我整理好兩粒波波，要左右完全對稱先夠靚！',
            '三、二、一，我要露出最溫柔嘅棉花糖笑容！',
          ],
        },
      ],
      farewellCloud: '花門下面影相好夢幻～',
    },
    {
      opening: [
        '今日我同大B喺陽光廣場玩咗個「認兔大挑戰」，考下木咀兔分唔分得出我哋！',
        '我哋兩個企埋一齊唔出聲，木咀兔望咗足足一分鐘，最後竟然指住我叫「心心兔」！',
      ],
      openingVariants: [
        [
          '其實我好鍾意同大B企埋一齊，個個都話我哋似一對溫馨嘅大小孖生兔！',
          '唯一小煩惱係，大B啲粉絲成日唔小心衝過嚟想摸我粒粉紅波波！',
        ],
        [
          '我同大B諗咗個超簡單嘅口訣俾木咀兔記：「有心心係一號，有波波係二號！」',
          '結果木咀兔唸唸有詞：「心心波波、波波心心……好似一款甜品喎！」',
        ],
      ],
      choices: [
        {
          label: '我一秒就認得出你頂粉紅帽！',
          reply: [
            '耶！！果然係我嘅頭號好朋友，一眼就認得出我嘅招牌毛毛耳仔帽！',
            '獎勵你輕輕彈一下我粒粉紅波波——淨係准彈一下咋喎！',
          ],
        },
        {
          label: '下次不如你哋交換衫著？',
          reply: [
            '嘩，如果大B戴住我頂粉紅帽，全村肯定即刻大混亂！',
            '不過咁樣好似幾好玩喎，陣間我偷偷地問下大B肯唔肯陪我整蠱木咀兔！',
          ],
        },
      ],
      farewellCloud: '有波波就係大B 2 號～',
    },
    {
      opening: [
        '頭先晏晝我喺鴨仔池碼頭低頭照水影，睇住自己「兔兔戴兔仔帽」個倒影笑咗出嚟！',
        '點知隔離隻小鴨仔游過嚟，仲以為我條帽繩兩粒粉紅波波係浮喺水面嘅草莓點心！',
      ],
      openingVariants: [
        [
          '花裙兔同 ROSE 喺鴨仔池邊寫生，我企喺碼頭擺好甫士做佢哋嘅免費模特兒！',
          '花裙兔話水面反映住我頂粉紅帽同啡白間條衫，成幅畫暖笠笠好治癒！',
        ],
        [
          '鴨仔池個碼頭吹埋嚟嘅微風好舒服，吹到我兩隻毛毛耳仔輕輕搖晃！',
          'ROSE 仲送咗一朵小花俾我，插喺我頂帽邊即刻多咗幾分春天氣息！',
        ],
      ],
      choices: [
        {
          label: '小心啲唔好俾鴨仔啄親波波！',
          reply: [
            '放心啦！我即刻縮起條頸將兩粒波波藏返入件衛衣入面！',
            '其實隻鴨仔都幾可愛，陣間我帶啲麵包碎過嚟請佢食正餐！',
          ],
        },
        {
          label: '兔兔戴兔仔帽真係雙重可愛！',
          reply: [
            '嘿嘿，俾你讚到我塊面都紅過頂粉紅帽啦！',
            '四隻耳仔齊齊聽住風聲同水聲，感覺成個晏晝都特別寫意！',
          ],
        },
      ],
      farewellCloud: '碼頭照水影好治癒～✨',
    },
    {
      opening: [
        '今朝我同蠢蠢、吊頸兔去北面遊樂場玩粉紅滑梯，滑梯隻色竟然同我頂帽一模一樣！',
        '瀡落去嗰陣，兩粒粉紅波波喺我耳邊「啪啪啪」咁跳，好似幫我打節拍！',
      ],
      openingVariants: [
        [
          '玩完滑梯，蠢蠢提議去跳彈床，想測試下我頂毛毛帽會唔會令我彈得高啲！',
          '結果我一跳起，頂帽因為空氣阻力變咗個降落傘，慢慢飄返落嚟！',
        ],
        [
          '吊頸兔企喺粉紅滑梯下面大叫：「嘩，一舊粉紅色嘅大棉花糖瀡落嚟喇！」',
          '我就喺滑梯口張開雙手，輕輕接住佢同蠢蠢一齊笑到碌地！',
        ],
      ],
      choices: [
        {
          label: '毛毛帽降落傘聽落好正喎！',
          reply: [
            '係呀！著地嗰陣軟綿綿完全唔震，蠢蠢都話想買一頂嚟試跳！',
            '下次我哋一齊上彈床，睇下邊個嘅落地姿勢最優雅！',
          ],
        },
        {
          label: '粉紅滑梯簡直係你專屬色！',
          reply: [
            '我都係咁覺得！如果我可以將自己成個人縮埋一舊，肯定可以玩隱身術！',
            '不過咁樣陣間吊頸兔瀡落嚟就可能會唔小心坐住我啦哈哈！',
          ],
        },
      ],
      farewellCloud: '粉紅滑梯配毛毛帽！',
    },
    {
      opening: [
        '頭先我同黑裙兔、手袋兔去北面遊樂場盪鞦韆，本來諗住輕輕搖下傾下偈！',
        '點知轉頭去玩轉轉盤，手袋兔越轉越興奮，搞到我兩粒波波飛到橫晒！',
      ],
      openingVariants: [
        [
          '北面遊樂場個鞦韆最啱晏晝慢慢盪，我同黑裙兔一邊搖一邊數天上面嘅雲！',
          '黑裙兔話我搖過去嗰陣，成個好似一個粉紅色嘅鐘擺，睇見都覺得放鬆！',
        ],
        [
          '我發誓以後玩轉轉盤之前，一定要先將頂毛毛帽條繩綁實！',
          '頭先轉得太快，手袋兔喺旁邊笑到話我條帽繩好似打緊螺旋槳！',
        ],
      ],
      choices: [
        {
          label: '我都係鍾意慢慢盪鞦韆多啲！',
          reply: [
            '擊掌！慢悠悠吹住風、聽下樹葉沙沙聲，先至係最舒服嘅享受！',
            '陣間我哋佔住最邊邊嗰張鞦韆，一齊搖到太陽開始落山！',
          ],
        },
        {
          label: '幫你梳順返兩粒毛毛波波！',
          reply: [
            '嘩，你隻手好輕柔呀！梳完之後兩粒波波即刻又變返圓碌碌！',
            '如果全村有「最佳波波護理師」大獎，我一定投你一票！',
          ],
        },
      ],
      farewellCloud: '慢慢盪鞦韆最放鬆～',
    },
    {
      opening: [
        '今日我鼓起勇氣行入西面拳館，諗住跟白色粗腳兔同啡色粗腳兔學兩招功夫！',
        '點知我拉起頂帽戴好手套，佢哋兩個望住我笑話：「你係全村最軟綿綿嘅拳手！」',
      ],
      openingVariants: [
        [
          '我試過喺拳館按 K 鍵出拳，結果我兩粒粉紅波波彈得比我隻拳頭仲快！',
          '啡色粗腳兔話我可以當自己條帽繩係迷你速度球，一路打一路練反應！',
        ],
        [
          '其實我行入拳館嘅真正目的，係睇下個擂台啲軟墊舒唔舒服……',
          '點知白色粗腳兔咁熱情要教我扎馬步，我只好硬住頭皮練咗十分鐘！',
        ],
      ],
      choices: [
        {
          label: '軟綿綿拳法一樣可以融化對手！',
          reply: [
            '哈哈呢個招式名好正！「棉花糖波波連環掌」——中招嘅兔仔會想即刻抱抱！',
            '白色粗腳兔聽見一定會覺得我係武學奇才！',
          ],
        },
        {
          label: '練完拳記得去休息拉下筋！',
          reply: [
            '好呀，講真扎完十分鐘馬步，我對腳仔而家有少少酸軟軟！',
            '陣間我請你同兩位粗腳兔一齊去BBQ爐食返串燒嘢補下體力！',
          ],
        },
      ],
      farewellCloud: '軟綿綿拳手繼續加油！',
    },
    {
      opening: [
        '今日我想搵巨B陪我去兜風，但係好掙扎揀鮮藍色 Toyota Aygo 定花籃單車！',
        '坐 Aygo 就夠暖笠笠唔會吹亂我頂帽，但係坐單車花籃又可以聞到花香！',
      ],
      openingVariants: [
        [
          '巨B話佢咁大隻，其實推住花籃單車陪我散步仲舒服過逼入架細車！',
          '不過鮮藍色 Aygo 個冷氣好似好涼爽，如果太陽太猛坐車都唔錯喎！',
        ],
        [
          '我企喺藍色 Aygo 同花籃單車中間左右望咗好耐，連巨B都忍唔住笑我有選擇困難！',
          '你覺唔覺得粉紅色毛毛帽襯鮮藍色車身靚啲，定係襯木色花籃靚啲？',
        ],
      ],
      choices: [
        {
          label: '今日咁好風，揀花籃單車啦！',
          reply: [
            '啱晒！我戴住頂粉紅帽吹住微風，仲可以一路同路過嘅兔仔揮手！',
            '巨B喺隔離慢慢陪跑，感覺成條路都好似開緊春日野餐派對！',
          ],
        },
        {
          label: '坐藍色 Aygo 唔怕吹亂波波！',
          reply: [
            '好貼心呀你！坐喺車入面暖笠笠又安全，仲可以開住窗睇風景！',
            '我叫巨B坐後座，我哋兩個一路聽歌一路繞兔子王國兜三個圈！',
          ],
        },
      ],
      farewellCloud: '兜風揀邊架都開心～',
    },
    {
      opening: [
        '夜晚街燈著咗之後，我專登行去聖誕禮物檔搵聖誕兔，想睇下有冇後備粉紅波波賣！',
        '啲暖黃色燈飾照落個禮物檔度，成個檔口閃令令，好似提早過聖誕咁！',
      ],
      openingVariants: [
        [
          '聖誕兔見我戴住頂毛毛帽行埋嚟，問我係咪想幫件啡白間條衛衣配條新絲帶！',
          '我喺佢個檔口揀咗半個鐘，每一條絲帶都軟滑到我唔捨得放手！',
        ],
        [
          '夜晚嘅微風有少少涼，但係企喺聖誕禮物檔隔離傾偈就覺得好溫暖！',
          '聖誕兔仲悄悄地塞咗一粒棉花糖味嘅糖仔俾我，話係今個月嘅乖兔獎！',
        ],
      ],
      choices: [
        {
          label: '唔好話我知你真係買咗十粒波波！',
          reply: [
            '嘿嘿，淨係買咗兩粒後備咋嘛！萬一玩到唔見咗一粒我會好傷心㗎！',
            '仲順便揀咗粒細細粒嘅金色波波，諗住陣間送俾你掛喺袋度！',
          ],
        },
        {
          label: '夜晚嘅聖誕檔真係好有氣氛！',
          reply: [
            '係咪呀！配合埋廣場啲街燈，我覺得呢度係全村最溫馨嘅角落！',
            '下次聖誕節，我一定要約齊大B同全村兔仔喺呢度一齊交換禮物！',
          ],
        },
      ],
      farewellCloud: '夜晚禮物檔好閃亮～✨',
    },
    {
      opening: [
        '黃昏嘅西南面BBQ營火正到爆！我正喺度同吊頸兔、訓覺兔研究點樣燒出滿分棉花糖！',
        '秘訣係唔好擺得太近火，要喺上面慢慢轉圈，燒到外層金黃色、入面軟心先係極品！',
      ],
      openingVariants: [
        [
          'BBQ營火唔止有棉花糖，隔離仲燒緊香噴噴嘅牛油粟米同脆皮香腸！',
          '訓覺兔聞到陣味竟然連覺都唔瞓，睜大對眼企喺爐邊等食！',
        ],
        [
          '吊頸兔幫我睇住條牛油粟米，我就專心負責燒我最愛嘅白雪雪棉花糖！',
          '黃昏嘅火光照落我頂粉紅帽度，我覺得自己簡直係「BBQ 甜品大師」！',
        ],
      ],
      choices: [
        {
          label: '大師，幫我燒一粒金黃棉花糖！',
          reply: [
            '交俾我！保證外脆內軟、一咬落去即刻融化喺個口度！',
            '趁熱食最正，不過小心唔好辣親條脷仔呀！',
          ],
        },
        {
          label: '我要食牛油粟米配香腸！',
          reply: [
            '食完鹹嘅先再食甜嘅，果然係最識享受嘅食家！',
            '我幫你留咗爐邊最香嗰條香腸，食飽之後我哋一齊喺火邊唱下歌！',
          ],
        },
      ],
      farewellCloud: '金黃棉花糖留俾你～',
    },
    {
      opening: [
        '夜晚我同白雪雪兔、Say my name 喺東南小屋張床開睡衣派對，軟綿綿好舒服！',
        '頭先白雪雪兔輕輕推咗我一下想同我玩，點知我件厚衛衣加頂毛毛帽直接將佢彈返轉頭！',
      ],
      openingVariants: [
        [
          'Say my name 話我喺東南小屋張床拉低頂帽個樣，簡直係「慵懶可愛風」嘅教科書！',
          '夜晚聽住窗外靜靜哋，喺暖笠笠嘅被竇度同朋友傾偈真係最幸福嘅事！',
        ],
        [
          '我件啡白間條衛衣唔止保暖，仲有防撞功能！頭先有人輕輕推我，我都完全唔覺痛！',
          '白雪雪兔話我根本係一粒會行會走嘅巨型棉花糖抱枕！',
        ],
      ],
      choices: [
        {
          label: '我都想輕輕推下呢粒軟抱枕！',
          reply: [
            '「啵！」哈哈哈哈，真係好似彈到海綿咁喎，係咪好解壓？',
            '不過唔准推我落床呀，我今晚仲想喺呢張大床數星星瞓覺！',
          ],
        },
        {
          label: '今晚傾偈唔好傾到太夜呀！',
          reply: [
            '放心啦，我一拉低頂粉紅帽就準備乖乖發好夢！',
            '祝你今晚都發個甜甜哋、有好多棉花糖嘅靚夢，早唞啦！',
          ],
        },
      ],
      farewellCloud: '東南小屋睡衣派對～✨',
    },
  ],
  chloe: [
    {
      opening: [
        '作為婚B同結B嘅榮譽婚禮時裝總監，我今朝專登去東面教堂巡視紅地毯同花門！',
        '我企喺影相機正對面擺咗個轉身甫士，問佢哋兩個：「Say my name!」佢哋即刻笑到停唔到！',
      ],
      openingVariants: [
        [
          '東面婚禮教堂條紅地毯嘅質感我俾九十五分，扣五分係因為仲未鋪到去我屋企門口！',
          '我條珊瑚碎花裙配住白色花門，結B話我差啲搶咗婚B少少風頭——好彩我即刻退返去旁邊做指導！',
        ],
        [
          '部影相機個角度我已經幫婚B調校到最完美，影出嚟保證高雅又唔失甜美！',
          '至於我？我只係喺花門側邊企定定，已經係全場最有氣場嘅背景板！',
        ],
      ],
      choices: [
        {
          label: '大聲嗌：「Say my name!」',
          reply: [
            'You\'re goddamn right！記住呢個聲量，陣間行紅地毯就係要呢種氣勢！',
            '好啦，今日係婚B同結B嘅大日子，我暫時將 C 位讓俾佢哋兩個！',
          ],
        },
        {
          label: '紅地毯行騷有乜貼士？',
          reply: [
            '好簡單：下巴微抬、眼神望住影相機鏡頭上方三吋，行到花門記得停頓兩秒！',
            '記住，唔係你行緊條紅地毯，係條紅地毯為你而鋪！',
          ],
        },
      ],
      farewellCloud: '紅地毯為我而鋪！✨',
    },
    {
      opening: [
        '頭先晏晝我帶花裙兔同 ROSE 去北面遊樂場，將條粉紅滑梯改造成「粉彩伸展台」！',
        '佢哋以為我去玩滑梯？錯！我係由頂端優雅咁滑落嚟做壓軸登場！',
      ],
      openingVariants: [
        [
          '北面遊樂場個鞦韆其實係全村最好用嘅免費吹風機！',
          '我坐上去輕輕一盪，條白毛領同碎花裙擺隨風飄起，ROSE 影相影到手指都酸！',
        ],
        [
          '花裙兔問我點解連嚟遊樂場都要著得咁隆重——因為時尚係無分場合㗎！',
          '喺粉紅滑梯前面企定定，黑衫白領配粉紅背景，對比度簡直係雜誌級數！',
        ],
      ],
      choices: [
        {
          label: '滑落嚟嗰陣有冇整亂條裙？',
          reply: [
            '哼，我落到地嗰一秒即刻順勢掃一掃條裙擺，連攝影師都以為係設計好嘅動作！',
            '只要你表情夠鎮定，任何小意外都可以變成高級藝術！',
          ],
        },
        {
          label: '我都想坐鞦韆影張吹風相！',
          reply: [
            '冇問題，我親自做你嘅藝術指導！記住盪到最高點嗰刻先好擰轉頭望鏡頭！',
            '到時我哋三個加埋你，出一輯「遊樂場高訂系列」寫真！',
          ],
        },
      ],
      farewellCloud: '粉彩伸展台壓軸登場！',
    },
    {
      opening: [
        '今朝蠢蠢叫我上北面遊樂場個轉轉盤，我一秒拒絕——轉到頭暈點保持我條毛領嘅完美弧度！',
        '相比之下，彈床就優雅得多，跳到半空定格嗰一秒先至係真正嘅時尚大片！',
      ],
      openingVariants: [
        [
          '白色粗腳兔喺彈床隔離幫我數拍子，我一跳起即刻擺出「空中浮誇貴婦」甫士！',
          '至於個搖搖板？除非對面坐住一個體重同氣場都同我平手嘅對手，如果唔係免談！',
        ],
        [
          '蠢蠢坐喺搖搖板對面等咗我五分鐘，話想睇我起飛嘅英姿！',
          '我警告佢：如果佢敢突然跳落嚟彈飛我，我就將佢列入我嘅「時尚黑名單」！',
        ],
      ],
      choices: [
        {
          label: '空中定格甫士聽落好勁！',
          reply: [
            'You\'re goddamn right！記住喺最高點伸直對腳、眼神帶少少不屑，即刻影到封面！',
            '……好啦，落地嗰陣差啲企唔穩嗰一秒，記得幫我剪走唔好放上網！',
          ],
        },
        {
          label: '其實玩下轉轉盤都好開心㗎～',
          reply: [
            '好啦好啦，睇喺你份上，我可以勉為其難坐上去——但係只准用龜速轉！',
            '如果我兩隻耳仔打結，你要負責幫我梳返整齊！',
          ],
        },
      ],
      farewellCloud: '半空一樣要保持優雅！',
    },
    {
      opening: [
        '我頭先行過聖誕禮物檔，忍唔住幫聖誕兔重新整理咗佢啲包裝紙嘅色系！',
        '紅配綠雖然經典，但係加少少黑金色同珊瑚粉，成個檔口即刻高級咗三個檔次！',
      ],
      openingVariants: [
        [
          '聖誕兔問我今年想收乜嘢禮物，我話我要一條同我珊瑚碎花裙一模一樣色號嘅絲帶！',
          '如果搵唔到？唔緊要，佢幫我訂做一條全球限量版就得！',
        ],
        [
          '你話我條白毛領係咪好有冬季奢華感？企喺聖誕禮物檔前面根本唔使打燈！',
          '聖誕兔話如果我肯幫佢做代言兔，佢送我十張金色閃粉包裝紙！',
        ],
      ],
      choices: [
        {
          label: '你係全村最稱職嘅包裝總監！',
          reply: [
            '梗係啦！拆禮物之前，包裝嘅第一印象就決定咗份禮物值唔值滿分！',
            '下次你要送禮物俾人，記得拎過嚟俾我幫你綁個米蘭級數嘅蝴蝶結！',
          ],
        },
        {
          label: '聖誕兔應該好感激你幫手！',
          reply: [
            '佢起初有少少嚇親，但係見我擺好晒之後，即刻讚到話連街燈都照得靚咗！',
            '順便幫你揀咗個細細個嘅黑白波點盒，陣間自己去攞啦！',
          ],
        },
      ],
      farewellCloud: '包裝都要有高級感！✨',
    },
    {
      opening: [
        '今日陽光廣場光線滿分，我專登將架花籃單車借過嚟，幫巨B同大B示範乜嘢叫「巴黎街拍」！',
        '我喺花籃入面塞滿珊瑚色小花，剛好襯返我條碎花裙，細節先至係魔鬼！',
      ],
      openingVariants: [
        [
          '大B問我點解淨係企喺架花籃單車隔離唔踩——喂，踩得太快邊個影到我條毛領？',
          '呢架唔係普通單車，佢今日嘅身份係「法式浪漫復古道具」！',
        ],
        [
          '巨B企喺單車後面幫我扶住架車，順便做我嘅免費太陽傘幫我遮住刺眼嘅陽光！',
          '有巨B做專屬燈光師，大B做道具顧問，我今日呢輯相肯定贏晒全村！',
        ],
      ],
      choices: [
        {
          label: '巴黎街拍幾時輪到我做主角？',
          reply: [
            '等你學識點樣一手扶住車頭、一手撥耳仔，我就准你排第二位影！',
            '好啦，既然你咁有誠意，而家我幫你搵個最顯瘦嘅角度先！',
          ],
        },
        {
          label: '珊瑚花襯你條裙真係一絕！',
          reply: [
            'You\'re goddamn right！色系呼應係穿搭第一法則，你果然好有慧根！',
            '影完呢張相，我可以考慮借朵珊瑚花俾你夾喺耳仔邊試下！',
          ],
        },
      ],
      farewellCloud: '巴黎街拍今日收工！',
    },
    {
      opening: [
        '黃昏我同大B 2 號、白雪雪兔坐咗上開篷觀光巴士，我直接將架車當成「移動伸展台」！',
        '我企喺上層優雅咁向廣場下面揮手，大B 2 號仲以為我真係登基做咗時裝女王！',
      ],
      openingVariants: [
        [
          '白雪雪兔坐喺我隔離問我：「Say my name，你唔凍咩？」',
          '我淡淡一笑：「我條白毛領暖到爆，加上成個夕陽都喺度幫我打柔光，點會凍？」',
        ],
        [
          '開篷觀光巴士繞全村一圈要十分鐘，我就整整保持咗十分鐘「巨星巡遊」嘅微笑！',
          '下面啲兔仔全部抬頭望，肯定覺得今日嘅巴士特別閃耀！',
        ],
      ],
      choices: [
        {
          label: '參見移動伸展台嘅女王陛下！',
          reply: [
            '免禮！陣間落車記得企喺樓梯口幫我扶一扶，女王登場需要儀式感！',
            '下次開篷巴士巡遊，我特批你坐喺我後面一排幫我派簽名照！',
          ],
        },
        {
          label: '揮手揮到隻手仔酸唔酸呀？',
          reply: [
            '……講真有少少酸，尤其係頭先見到巨B嗰陣我仲特登揮高咗兩吋！',
            '不過為咗保持優雅，就算酸都要笑住揮到最後一秒！',
          ],
        },
      ],
      farewellCloud: '巨星巡遊圓滿結束！✨',
    },
    {
      opening: [
        '夜晚經過西南面BBQ營火，陣香味香到我忍唔住行埋去——但我又好驚啲煙燻親我條白毛領！',
        '啡色粗腳兔遞咗條蜜汁紅蘿蔔俾我，吊頸兔仲笑話我企喺三呎之外伸長手攞嘢食好似做體操！',
      ],
      openingVariants: [
        [
          'BBQ營火係我一生最大嘅敵人兼誘惑！香腸同燒番薯咁香，但我件黑衫同白毛領咁白淨！',
          '我叫啡色粗腳兔幫我遞嚟一串，我企喺上風位食，保證一滴油煙都唔會掂到我！',
        ],
        [
          '吊頸兔提議我將條白毛領除低先食，我即刻企硬拒絕：「除咗毛領，邊個仲認得我係總監？」',
          '好彩條燒番薯夠乾淨，我用兩隻手指優雅咁拎住嚟咬，食BBQ都要食出高級感！',
        ],
      ],
      choices: [
        {
          label: '我幫你喺爐邊燒好再拎過嚟！',
          reply: [
            '哇，你簡直係全村最貼心嘅 VIP 助理！記得蜜汁紅蘿蔔要少燶、香腸要脆皮！',
            '等你拎過嚟，我請你聽我分享下「點樣著白色衫食嘢唔整污糟」嘅秘訣！',
          ],
        },
        {
          label: '企喺上風位食真係好醒目！',
          reply: [
            '呢個就係科學同美學嘅完美結合！風向一轉我即刻跟住轉位！',
            '……等陣，而家陣風係咪吹緊埋嚟？快啲幫我擋住陣煙！',
          ],
        },
      ],
      farewellCloud: '食BBQ都要夠優雅！',
    },
    {
      opening: [
        '頭先我巡視咗西面、東北同東南三間小屋，決定幫啲床鋪做一次「美學大改造」！',
        '訓覺兔同黑裙兔嘅枕頭擺得太隨意啦，唔係對稱擺法我望住會瞓唔著！',
      ],
      openingVariants: [
        [
          '黑裙兔間東北小屋走簡約路線，我俾佢九十分；不過訓覺兔張被皺到好似一舊棉花，即刻要摺返方正！',
          '一個真正嘅時裝總監，連發夢張床都要有五星級酒店嘅質感！',
        ],
        [
          '訓覺兔見我行入嚟整理佢個枕頭，仲以為我係嚟幫佢蓋被嘅天使！',
          '我話：「我係幫你提升睡眠嘅藝術層次！」結果佢「嗯」咗一聲又瞓返著！',
        ],
      ],
      choices: [
        {
          label: '不如你幫我間小屋都評下分？',
          reply: [
            '好呀，準備好接受我最誠實嘅點評！不過放心，你嘅品味應該唔會低過八十分！',
            '最簡單嘅升級方法：加兩個黑白間條咕𠱸，即刻時尚感急升！',
          ],
        },
        {
          label: '張被皺皺哋先至有屋企嘅感覺嘛～',
          reply: [
            '哼，雖然我口講要完美對稱，但係……頭先訓覺兔攤喺張軟被度個樣又真係幾舒服！',
            '好啦，今日就破例准許張床保持「法式隨性微皺風」！',
          ],
        },
      ],
      farewellCloud: '發夢都要有五星質感！',
    },
    {
      opening: [
        '今朝我同吊頸兔、手袋兔研究點樣將開耳仔直升機變成最優雅嘅「天使降臨」登場！',
        '普通兔仔按 F 鍵係衝上天，我按 F 鍵係緩緩升空、雙腳併攏，好似拍緊香水廣告！',
      ],
      openingVariants: [
        [
          '玩完耳仔直升機，手袋兔問我會唔會按 K 鍵練功夫——梗係會啦，不過我係用來擺壓軸甫士！',
          '一記踢腿停喺半空，我條珊瑚碎花裙劃出一道完美弧線，吊頸兔喺下面拍爛手掌！',
        ],
        [
          '起飛嗰陣最緊要係眼神要鎖定鏡頭，唔好因為耳仔轉得快就眨眼！',
          '我決定下次村入面搞時裝週，我就直接開耳仔直升機由廣場上空飛落嚟開場！',
        ],
      ],
      choices: [
        {
          label: '功夫結合行騷真係天才諗法！',
          reply: [
            'You\'re goddamn right！我幫呢個新風格改咗個名，叫「甜酷武俠高訂風」！',
            '陣間我教你點樣轉身收拳之餘，仲可以順便整理條裙擺！',
          ],
        },
        {
          label: '飛落嚟嗰陣小心唔好吹亂毛領！',
          reply: [
            '呢點我早就計好晒！降落前一秒即刻收起耳仔，用微風幫我吹出最自然嘅蓬鬆感！',
            '如果唔小心跌咗落草地……記住當無事發生，繼續擺甫士就得！',
          ],
        },
      ],
      farewellCloud: '天使降臨準備開場！✨',
    },
    {
      opening: [
        '今日我喺陽光廣場開咗堂「巨星應變大師班」，教巨B同木咀兔俾人輕輕推一下點樣保持儀態！',
        '記住：千祈唔好慌張，要順住股力優雅咁轉個半圈，然後冷酷咁講一句：「Say my name!」',
      ],
      openingVariants: [
        [
          '我叫木咀兔試下輕輕推我一下做示範，結果佢真係用足全力推，我差啲一嘢飛去噴水池！',
          '不過我企定之後即刻撥一撥條白毛領，佢仲以為呢個係高難度舞蹈動作！',
        ],
        [
          '全村咁多兔仔，到底有邊個唔記得我個名？巨B頭先答得出，但係木咀兔答咗「黑衫白領兔」！',
          '睇嚟我嘅「Say my name」口號仲要再喺廣場廣播多一百次先得！',
        ],
      ],
      choices: [
        {
          label: 'Say my name!! 全村最型係你！',
          reply: [
            'You\'re goddamn right！！你呢個語氣、呢個眼神，直接滿分畢業！',
            '以後無論邊個問起兔子王國嘅時尚代表係邊個，記得大聲答佢呢三個字！',
          ],
        },
        {
          label: '輕輕推你一下，睇下你點轉身！',
          reply: [
            '哼，想考起我？睇好喇——優雅轉半圈、叉腰、眼神殺！……點呀，係咪夠晒瀟灑？',
            '好啦，既然你係我最得意嘅門生，我准你同我擊掌慶祝！',
          ],
        },
      ],
      farewellCloud: 'You\'re goddamn right!',
    },
  ],
};

export const BATCH6_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  bean: [
    {
      opening: [
        'I went to the east Wedding Chapel to help Bride B and Groom B rehearse, and almost tripped on the red carpet edge!',
        'Standing under the floral arch felt like staring up at a rainbow bridge leading straight into the clouds!',
      ],
      openingVariants: [
        [
          'Bride B wants me to be the flower bunny tossing petals down the front of the red carpet!',
          'Problem is, one rose petal is almost bigger than my whole paw—what if I float away when I throw it?',
        ],
        [
          'Groom B set up the photo camera by the chapel door and couldn’t find me in the lens for ages!',
          'I had to bounce ten times right in the center of the arch before he spotted me at the very bottom frame!',
        ],
      ],
      choices: [
        {
          label: 'Stand on the flower basket for photos!',
          reply: [
            'Genius idea! Standing up high instantly makes me the star micro flower-captain!',
            'During Bride B and Groom B’s group photo, I can pop up between the petals and make a heart!',
          ],
        },
        {
          label: 'Let me help you toss the petals!',
          reply: [
            'Deal! You toss the giant petals, and I’ll handle the tiniest, fanciest mini-petals!',
            'Once the red carpet is covered in petals, I can double it as a fluffy mattress to bounce across!',
          ],
        },
      ],
      farewellCloud: 'Micro flower bunny ready! ✨',
    },
    {
      opening: [
        'I stepped into the west Boxing Gym this morning to practice kung fu, and the punching bag is ten times my size!',
        'White Chubby-Legs taught me a flying kick—the bag didn’t budge an inch, and I bounced straight to the ropes!',
      ],
      openingVariants: [
        [
          'Brown Chubby-Legs showed me how to practice kung fu by pressing K—he says being tiny means max agility!',
          'I somersaulted off the ring ropes so fast that even the punching bags couldn’t keep up with me!',
        ],
        [
          'Hey, don’t underestimate my palm-sized frame—my Micro Shadowless Kick is already at level three!',
          'After sparring at the gym, White Chubby-Legs asked if I wanted to enter the featherweight tournament!',
        ],
      ],
      choices: [
        {
          label: 'Ooh, show me that flying kick!',
          reply: [
            'Alright, watch closely—HI-YAH!! ...Okay, bouncing backward just now was a tactical retreat!',
            'No worries, attitude wins the match—a secret boss never relies on height!',
          ],
        },
        {
          label: 'Ask them for a mini punching bag!',
          reply: [
            'So smart! Hang up one giant marshmallow as my punching bag, and it doubles as a post-workout snack!',
            'I’ll hop straight over to White Chubby-Legs and Brown Chubby-Legs to place a custom order!',
          ],
        },
      ],
      farewellCloud: 'Micro Shadowless Kick ready!',
    },
    {
      opening: [
        'I climbed into Big B’s bright blue Toyota Aygo earlier, and when I sat down I couldn’t even see the road!',
        'I had to stack three cushions just to poke my two little ears above the steering wheel!',
      ],
      openingVariants: [
        [
          'Big B promised to take me cruising in the blue Aygo and named me Chief Co-Pilot Navigator!',
          'Standing on the dashboard calling out turns feels like commanding a sleek blue spaceship!',
        ],
        [
          'The cup holder inside that bright blue Aygo actually fits me like a first-class massage chair!',
          'When Big B hits the gas, I’m tucked in so snugly I barely even wiggle!',
        ],
      ],
      choices: [
        {
          label: 'Where to today, Chief Navigator?',
          reply: [
            'First stop: a victory lap around the sunny plaza! Second stop: showing off to the ducks at the pond!',
            'Remember to roll the window down so the whole village can see my lavender skirt flutter in the breeze!',
          ],
        },
        {
          label: 'Don’t slip between the seats!',
          reply: [
            'Hey! Last time I really did almost slide into the seat crack—Big B had to slam the brakes!',
            'Today I came prepared with a soft ribbon tied around me, 100% safety guaranteed!',
          ],
        },
      ],
      farewellCloud: 'Blue spaceship rolling out!',
    },
    {
      opening: [
        'I launched a Bike Flower-Basket Delivery Service this morning, helping Floral and ROSE deliver fresh daisies!',
        'I ride right inside the front basket catching the breeze and calling out orders—the cutest courier in town!',
      ],
      openingVariants: [
        [
          'ROSE tucked tiny blossoms all around the bike basket rim, turning me into a walking, talking bouquet!',
          'Floral even offered to paint me a mini wooden sign that reads “Mini B Express Delivery”!',
        ],
        [
          'The best perk of riding in the flower basket across the plaza? Zero tiny sprints and no tall grass blocking my view!',
          'When we rolled past Floral earlier, she almost accidentally sprinkled me with flower mist!',
        ],
      ],
      choices: [
        {
          label: 'Let me pedal the bike for you!',
          reply: [
            'Awesome! Just go slow over bumps, otherwise I’ll pop right out of the basket like toast!',
            'Once we finish this morning’s route, I’ll treat you to sunny afternoon tea in the plaza!',
          ],
        },
        {
          label: 'I’d love a morning bouquet too!',
          reply: [
            'Order received! Picking out the freshest dewy daisies Floral and ROSE gathered this morning!',
            'Delivery is totally free—just let me nap in the palm of your hand for three minutes!',
          ],
        },
      ],
      farewellCloud: 'Basket delivery on time! ✨',
    },
    {
      opening: [
        'Muzui and I tried the pink slide at the north playground, and for me it’s basically a mega rollercoaster!',
        'Those three seconds zooming down pinned my ears straight back, and I spun twice when I landed!',
      ],
      openingVariants: [
        [
          'After the pink slide, I asked Muzui to give me a gentle push on the swings!',
          'He pushed a tiny bit too hard and I soared high enough to wave at a passing bird!',
        ],
        [
          'The north playground’s pink slide is polished so shiny that in my lavender skirt I look like a zooming berry!',
          'Muzui stared at the bottom for three whole seconds before remembering to clap!',
        ],
      ],
      choices: [
        {
          label: 'I’ll give you gentle swing pushes!',
          reply: [
            'Yay! Remember to use just ten percent power—I don’t want to launch onto the east chapel roof!',
            'At the very top of each swing, I can peek over and check if the BBQ campfire is lit yet!',
          ],
        },
        {
          label: 'Let’s do three more slide runs!',
          reply: [
            'You read my mind! This time I’m going down hands-up with my eyes shut!',
            'Muzui can be my official timer at the bottom—let’s break the village speed record!',
          ],
        },
      ],
      farewellCloud: 'Pink slide record, here I go!',
    },
    {
      opening: [
        'Big B #2 and I rode the spinner at the north playground until I couldn’t tell sky from grass!',
        'My lavender-blue skirt floated out completely flat like a tiny spinning umbrella!',
      ],
      openingVariants: [
        [
          'Big B #2 wanted to set a village spinning record and dragged me onto the spinner with her!',
          'By lap ten, I couldn’t tell if those two pink pom-poms were hers or my own dizzy stars!',
        ],
        [
          'Anti-dizziness training is mandatory for any secret boss—that’s why I picked the playground spinner!',
          '...Okay fine, after hopping off, I did walk sideways like a crab for five whole minutes!',
        ],
      ],
      choices: [
        {
          label: 'Sit down and catch your breath!',
          reply: [
            'I’m fine... wait, why are there two of you? Haha, okay, I really am a little dizzy!',
            'Let me lean against your foot for thirty seconds, then I’ll be unstoppable again!',
          ],
        },
        {
          label: 'I’ll spin it nice and slow next!',
          reply: [
            'Yes please! A gentle slow spin is perfect for admiring the flowers and blue sky!',
            'Invite Big B #2 across from us—her pom-poms swaying slowly looks just like a music box!',
          ],
        },
      ],
      farewellCloud: 'Round two on the spinner soon!',
    },
    {
      opening: [
        'This morning I rode front row on the open-top tour bus right beside Giant B along the upper rail!',
        'I rolled up a leaf like a megaphone and shouted, “Everyone, to your left is the sunny plaza!”',
      ],
      openingVariants: [
        [
          'Catching the morning breeze on the open-top tour bus feels amazing—like the whole kingdom is mine!',
          'Giant B held one big paw behind me as a windshield so I wouldn’t blow away—so sweet!',
        ],
        [
          'When the bus rolled past the plaza, everyone looked up thinking it had an automated tour voice!',
          'Surprise! It was just me, palm-sized Captain Mini B, announcing from the very front!',
        ],
      ],
      choices: [
        {
          label: 'Where’s our next stop, Captain?',
          reply: [
            'Next stop: the west Boxing Gym, to make sure the Chubby-Legs twins aren’t slacking off!',
            'Then straight to the Christmas gift stall to see what new treasures Noel brought out!',
          ],
        },
        {
          label: 'Giant B makes a grand bodyguard!',
          reply: [
            'Of course! Giant B and I are the ultimate height-difference duo—one brings boss aura, one brings cuteness!',
            '...Wait a second, I’m the boss aura one! Giant B is the gentle one!',
          ],
        },
      ],
      farewellCloud: 'Captain Mini B on duty!',
    },
    {
      opening: [
        'At dusk by the SW BBQ campfire, Velvet handed me a giant marshmallow and I sat on it like a beanbag chair!',
        'It was squishy and warm from the embers—Poppy laughed and offered to find me a biscuit cushion!',
      ],
      openingVariants: [
        [
          'Gathering around the BBQ campfire at night is so cozy—I’m grilling a sausage slice the size of a fingernail!',
          'Velvet said my tiny sausage slice looks so delicate it belongs in a Michelin-star mini BBQ!',
        ],
        [
          'Poppy pulled a mini fork out of her handbag so I wouldn’t get lifted away by a regular skewer!',
          'Now I’m lounging on my marshmallow sofa enjoying a five-star royal campfire night!',
        ],
      ],
      choices: [
        {
          label: 'Careful it doesn’t melt under you!',
          reply: [
            'Uh-oh! Speaking of that, my lavender skirt feels a tiny bit sticky... quick, pull me up!',
            'Good thing I’m back from the flames, or I’d have turned into a Mini B s’more!',
          ],
        },
        {
          label: 'I’ll slice you another crispy piece!',
          reply: [
            'Yay! Slice it super thin and grill it crispy—you’re the best chef in the entire village!',
            'After dinner I’ll reward you with three secret adventure tales from my keychain days!',
          ],
        },
      ],
      farewellCloud: 'Marshmallow sofa is so cozy! ✨',
    },
    {
      opening: [
        'I visited the SE cottage this afternoon to chat with Sleepy, climbed onto the bed, and got swallowed by the duvet!',
        'I searched for an exit for ten whole minutes before realizing the pillowcase makes an epic secret clubhouse!',
      ],
      openingVariants: [
        [
          'The SE cottage bed is basically a giant white prairie to me—a hundred tiny steps from pillow to footboard!',
          'Sleepy was snoring softly on one side while I built a blanket fortress in her pillow corner!',
        ],
        [
          'Hey, if you ever can’t spot me in the plaza, check gently inside the SE cottage duvet!',
          'Don’t shake it too hard though, or you’ll scatter both me and Sleepy’s afternoon nap dreams!',
        ],
      ],
      choices: [
        {
          label: 'Does your pillowcase club take members?',
          reply: [
            'Yes! Though space is cozy, so you can only poke one ear inside to check in!',
            'The membership fee is one dried strawberry for my afternoon tea snack!',
          ],
        },
        {
          label: 'I want to lounge on that bed too~',
          reply: [
            'Perfect! The afternoon sun makes the blankets smell so fresh—listening to the breeze is pure bliss!',
            'Just watch out you don’t accidentally squish the tiny secret boss tucked in the corner!',
          ],
        },
      ],
      farewellCloud: 'Pillowcase club welcomes you!',
    },
    {
      opening: [
        'New friends always ask about my nickname—I actually used to be a little keychain charm hanging from a bag!',
        'While I stood next to Giant B, Snowy teased that I’m finally free and don’t have to dangle on a chain anymore!',
      ],
      openingVariants: [
        [
          'Say my name told me my keychain-charm origin has awesome contrast—like an underground streetwear brand!',
          'Going from a bag keychain to the secret boss of Rabbit Kingdom? Talk about the ultimate glow-up!',
        ],
        [
          'Hey, don’t think I’m easy to push around! I gave Giant B a tiny playful shove earlier and he stepped back!',
          '...Alright, Giant B was definitely playing along, but my shockwave aura is mountain-sized!',
        ],
      ],
      choices: [
        {
          label: 'Tiny playful shove—catch this!',
          reply: [
            'Whoa! You dare ambush the secret boss?! Take my Micro Bounce-Back Wave right back!',
            'Hahaha, play-shoving back and forth is a million times more fun than dangling from a keychain!',
          ],
        },
        {
          label: 'Your keychain story is super cute!',
          reply: [
            'Right?! I actually love it now—everyone immediately knows there’s nobody else in the village like me!',
            'Wherever we wander, remember I’m always your tiniest, most loyal sidekick!',
          ],
        },
      ],
      farewellCloud: 'Free keychain bunny rules!',
    },
  ],
  peachy: [
    {
      opening: [
        'I visited the east Wedding Chapel to take photos with Bride B and Groom B—under the floral arch feels like a fairy tale!',
        'Then Groom B squinted at the photo camera screen and asked, “Wait, Big B, when did you get a pink bonnet?”',
      ],
      openingVariants: [
        [
          'The red carpet at the east chapel is so soft and plush—both my pink pom-poms bounced with every step!',
          'Bride B said my fleece bonnet matches the pink blooms on her arch and insisted I snap a solo portrait!',
        ],
        [
          'I struck three poses in front of the chapel camera, and my two floppy pink hood ears stole the spotlight every time!',
          'Bride B laughed and said, “A bunny wearing bunny ears—the cuteness meter just broke!”',
        ],
      ],
      choices: [
        {
          label: 'You’re one-of-a-kind Big B #2!',
          reply: [
            'Thank you for sticking up for me! Big B has the heart sweater; I have the pink bonnet and striped hoodie!',
            'I’m printing one of these chapel photos to hang right beside my bed!',
          ],
        },
        {
          label: 'Let me snap your arch portrait!',
          reply: [
            'Yay! Wait one second while I line up both pom-poms so they’re perfectly symmetrical!',
            'Three, two, one—giving you my softest marshmallow smile!',
          ],
        },
      ],
      farewellCloud: 'Floral arch photos are dreamy~',
    },
    {
      opening: [
        'Big B and I played a “Spot the Right Bunny” game in the sunny plaza to test Muzui!',
        'We stood side by side without saying a word, Muzui stared for a full minute, and pointed at me saying “Heart Bunny”!',
      ],
      openingVariants: [
        [
          'Honestly, I love standing next to Big B—everyone says we look like cozy twin bunnies!',
          'My only tiny problem is when Big B’s fans rush over and accidentally boop my pink pom-poms!',
        ],
        [
          'Big B and I made a super easy rhyme for Muzui: “Hearts mean #1, pom-poms mean #2!”',
          'Muzui mumbled, “Hearts and pom-poms, pom-poms and hearts... sounds like a yummy dessert!”',
        ],
      ],
      choices: [
        {
          label: 'I spot your pink bonnet in a second!',
          reply: [
            'Yay!! Truly my number-one friend—you always recognize my signature fluffy bunny bonnet!',
            'As a reward, you get one gentle boop on my pink pom-pom—just one though!',
          ],
        },
        {
          label: 'Swap outfits next time for fun!',
          reply: [
            'Whoa, if Big B wore my pink bonnet, the whole village would be in total adorable chaos!',
            'Actually that sounds hilarious—let me secretly ask Big B if we can prank Muzui!',
          ],
        },
      ],
      farewellCloud: 'Pom-poms mean Big B #2~',
    },
    {
      opening: [
        'I peeked into the water from the duck pond pier and giggled at my “bunny wearing bunny ears” reflection!',
        'Then a little duck swam right up thinking my two pink pom-poms were floating strawberry snacks!',
      ],
      openingVariants: [
        [
          'Floral and ROSE were sketching by the duck pond, so I posed on the pier as their free model!',
          'Floral said the water reflecting my pink bonnet and brown-white hoodie looks so warm and soothing!',
        ],
        [
          'The breeze drifting across the duck pond pier feels wonderful, gently swaying my floppy hood ears!',
          'ROSE even tucked a tiny flower beside my bonnet for an extra sprinkle of spring!',
        ],
      ],
      choices: [
        {
          label: 'Keep those pom-poms safe from ducks!',
          reply: [
            'Don’t worry! I tucked both pom-poms right into my striped hoodie collar for safekeeping!',
            'The little duck was pretty cute though—I’ll bring breadcrumbs later for a proper snack!',
          ],
        },
        {
          label: 'Bunny ears on a bunny = double cute!',
          reply: [
            'Hehe, you’re making me blush even pinker than my fleece bonnet!',
            'Four ears listening to the breeze and ripples together makes the whole afternoon feel magical!',
          ],
        },
      ],
      farewellCloud: 'Pier reflections feel cozy~ ✨',
    },
    {
      opening: [
        'Silly, Mini B, and I played on the north playground’s pink slide—it’s the exact same shade as my bonnet!',
        'Zooming down, my two pink pom-poms tapped “pat-pat-pat” beside my cheeks like little drumsticks!',
      ],
      openingVariants: [
        [
          'After the slide, Silly suggested the trampoline to test if my fleece bonnet makes me bounce higher!',
          'Instead, my hood puffed up like a tiny parachute and floated me softly back down!',
        ],
        [
          'Mini B shouted from the bottom of the pink slide, “Whoa, a giant pink marshmallow is coming down!”',
          'I opened my paws at the landing, caught her, and all three of us giggled on the grass!',
        ],
      ],
      choices: [
        {
          label: 'A fleece-hood parachute sounds awesome!',
          reply: [
            'Right?! The landing is so fluffy and gentle—even Silly wants to get a bonnet to try it!',
            'Let’s hop on the trampoline together next and see who sticks the softest landing!',
          ],
        },
        {
          label: 'That pink slide matches you perfectly!',
          reply: [
            'I know! If I curled up into a tiny pink ball, I could totally play hide-and-seek right on it!',
            'Though Mini B might accidentally slide right down and land on me, haha!',
          ],
        },
      ],
      farewellCloud: 'Pink slide matches my hood!',
    },
    {
      opening: [
        'Velvet, Poppy, and I went to the north playground swings to sway gently and have a cozy chat!',
        'Then we hopped on the spinner—Poppy spun us so fast both my pom-poms flew straight out sideways!',
      ],
      openingVariants: [
        [
          'The north playground swings are perfect for slow afternoon swaying—Velvet and I counted fluffy clouds!',
          'Velvet said I looked like a calming pink pendulum drifting back and forth!',
        ],
        [
          'I swear, next time before riding the spinner, I’m tying my bonnet strings nice and snug!',
          'Earlier we spun so fast Poppy laughed that my strings looked like spinning propellers!',
        ],
      ],
      choices: [
        {
          label: 'I prefer slow, gentle swings too!',
          reply: [
            'High-five! Drifting slowly in the breeze listening to rustling leaves is the ultimate chill!',
            'Let’s claim the end swing later and sway all the way until sunset!',
          ],
        },
        {
          label: 'Let me fluff up your pom-poms!',
          reply: [
            'Ooh, you’re so gentle! Look, both pom-poms are round and fluffy again!',
            'If there’s a village “Best Pom-Pom Stylist” award, you’re definitely getting my vote!',
          ],
        },
      ],
      farewellCloud: 'Slow swings are pure bliss~',
    },
    {
      opening: [
        'I gathered my courage and visited the west Boxing Gym to learn a few kung fu moves from the Chubby-Legs twins!',
        'Once I pulled on my bonnet and gloves, they both smiled and called me “the fluffiest boxer in the village”!',
      ],
      openingVariants: [
        [
          'I tried throwing a punch by pressing K, and my two pink pom-poms bounced faster than my actual fist!',
          'Brown Chubby-Legs said I can treat my hood strings as mini speed bags to train my reflexes!',
        ],
        [
          'Honestly, I only stepped into the gym to see if the ring mat was squishy enough for napping...',
          'Then White Chubby-Legs excitedly taught me a horse stance, so I held it bravely for ten minutes!',
        ],
      ],
      choices: [
        {
          label: 'Fluffy kung fu melts every rival!',
          reply: [
            'Haha, love that! “Marshmallow Pom-Pom Palm”—anyone hit immediately wants a cozy hug!',
            'White Chubby-Legs is going to think I’m a martial arts prodigy!',
          ],
        },
        {
          label: 'Don’t forget to stretch after training!',
          reply: [
            'Good call—my legs really are a little wobbly after holding that stance for ten minutes!',
            'Let’s treat both Chubby-Legs twins to warm BBQ skewers later to recharge!',
          ],
        },
      ],
      farewellCloud: 'Fluffiest boxer keeps going!',
    },
    {
      opening: [
        'I wanted to go cruising with Giant B today, but I can’t choose between the bright blue Toyota Aygo and the flower-basket bike!',
        'The Aygo is snug and keeps my bonnet neat, while the flower-basket bike lets me smell all the blossoms!',
      ],
      openingVariants: [
        [
          'Giant B said since he’s so big, strolling beside the flower-basket bike is actually comfier than squeezing into the little car!',
          'Still, the bright blue Aygo looks super cozy inside if the afternoon sun gets too warm!',
        ],
        [
          'I stood between the blue Aygo and the flower-basket bike looking back and forth until Giant B laughed at my dilemma!',
          'What do you think—does my pink bonnet pop better against bright blue paint or a wooden flower basket?',
        ],
      ],
      choices: [
        {
          label: 'Such a lovely breeze—pick the bike!',
          reply: [
            'Great choice! I’ll wear my pink bonnet, catch the breeze, and wave at every bunny we pass!',
            'With Giant B jogging happily beside me, the whole road feels like a spring picnic!',
          ],
        },
        {
          label: 'Take the Aygo so pom-poms stay neat!',
          reply: [
            'How thoughtful! It’s warm, cozy, and safe inside, and we can still peek out the windows!',
            'Giant B can ride in the back while we cruise three relaxing laps around Rabbit Kingdom!',
          ],
        },
      ],
      farewellCloud: 'Either ride sounds so fun~',
    },
    {
      opening: [
        'Once the night street lamps clicked on, I strolled over to Noel’s Christmas gift stall to look for spare pink pom-poms!',
        'The warm golden fairy lights made the whole stall sparkle like Christmas came early!',
      ],
      openingVariants: [
        [
          'Noel spotted me walking up in my fleece bonnet and asked if I wanted a matching winter ribbon for my striped hoodie!',
          'I browsed for half an hour—every single ribbon felt too silky to put down!',
        ],
        [
          'The night breeze is a tiny bit chilly, but chatting beside the Christmas gift stall feels so toasty!',
          'Noel even slipped me a marshmallow-flavored candy as this month’s “Cozy Bunny Prize”!',
        ],
      ],
      choices: [
        {
          label: 'Did you really buy ten spare pom-poms?',
          reply: [
            'Hehe, only two spares! I’d be so sad if one ever went missing while playing!',
            'I also picked out a tiny golden pom-pom to give you for your bag!',
          ],
        },
        {
          label: 'The stall looks magical at night!',
          reply: [
            'Right?! Paired with the glowing street lamps, it’s the coziest corner in the whole village!',
            'Next Christmas, I’m gathering Big B and everyone here for a huge gift exchange!',
          ],
        },
      ],
      farewellCloud: 'Night stall sparkles so bright~ ✨',
    },
    {
      opening: [
        'The SW BBQ campfire at dusk is the best! Mini B, Sleepy, and I are perfecting the ultimate roasted marshmallow!',
        'The secret is holding it slightly above the flame and turning slowly—golden outside, gooey inside!',
      ],
      openingVariants: [
        [
          'Beyond marshmallows, there’s sizzling butter corn and crispy sausage right next to the fire!',
          'Sleepy caught one whiff of that smell and actually stayed wide awake waiting by the grill!',
        ],
        [
          'Mini B is watching the butter corn while I focus 100% on roasting my beloved snowy marshmallows!',
          'With the dusk firelight glowing on my pink bonnet, I feel like a true BBQ Dessert Master!',
        ],
      ],
      choices: [
        {
          label: 'Roast me a golden marshmallow, Master!',
          reply: [
            'Leave it to me! Guaranteed crisp on the outside and melty-sweet on the very first bite!',
            'Best enjoyed warm—just careful not to burn your little tongue!',
          ],
        },
        {
          label: 'I’m craving butter corn and sausage!',
          reply: [
            'Savory first, sweet second—truly the mark of a seasoned campfire foodie!',
            'I saved you the tastiest sausage by the embers; after eating, let’s sing cozy songs by the fire!',
          ],
        },
      ],
      farewellCloud: 'Golden marshmallow saved for you~',
    },
    {
      opening: [
        'Snowy, Say my name, and I are having a cozy pajama chat on the SE cottage bed tonight—so soft!',
        'Snowy gave me a gentle playful shove earlier, and my thick hoodie and fluffy bonnet bounced her right back!',
      ],
      openingVariants: [
        [
          'Say my name said pulling my bonnet low on the SE cottage bed is textbook “cozy-cute chic”!',
          'Listening to the quiet night outside while chatting under warm blankets is pure happiness!',
        ],
        [
          'My brown-white striped hoodie isn’t just warm—it’s built-in cushioning! A playful shove barely tickles!',
          'Snowy joked that I’m basically a walking, talking giant marshmallow pillow!',
        ],
      ],
      choices: [
        {
          label: 'Let me gently boop this fluffy pillow!',
          reply: [
            '“Boing!” Hahaha, it really does bounce like a sponge—super stress-relieving, right?',
            'Just don’t shove me off the bed! I still want to count stars from this comfy spot tonight!',
          ],
        },
        {
          label: 'Don’t stay up chatting too late!',
          reply: [
            'Promise! Once I tug my pink bonnet down, I’ll drift straight into sweet dreams!',
            'Hope you dream of fluffy clouds and toasted marshmallows too—goodnight!',
          ],
        },
      ],
      farewellCloud: 'SE cottage pajama chat~ ✨',
    },
  ],
  chloe: [
    {
      opening: [
        'As Bride B and Groom B’s honorary wedding fashion director, I inspected the east chapel red carpet and floral arch!',
        'I struck a pivot pose before the photo camera and asked, “Say my name!”—they couldn’t stop laughing!',
      ],
      openingVariants: [
        [
          'I give the east Wedding Chapel red carpet 95 out of 100—minus 5 only because it doesn’t reach my front door!',
          'Groom B teased my coral floral skirt nearly stole the show by the arch, so I graciously stepped aside to direct!',
        ],
        [
          'I already dialed in the most flattering angle on the photo camera for Bride B—pure elegance and charm!',
          'As for me? Simply standing beside the floral arch makes me the most iconic backdrop in town!',
        ],
      ],
      choices: [
        {
          label: 'Shout: “Say my name!”',
          reply: [
            'You’re goddamn right! Keep that exact volume—that’s the energy every red carpet deserves!',
            'Alright, today belongs to Bride B and Groom B, so I’ll temporarily lend them center stage!',
          ],
        },
        {
          label: 'Any red carpet strut tips for me?',
          reply: [
            'Simple: chin slightly up, eyes three inches above the lens, and hold a two-second pause at the arch!',
            'Remember, you aren’t walking on the red carpet—the red carpet was rolled out for you!',
          ],
        },
      ],
      farewellCloud: 'The red carpet is mine! ✨',
    },
    {
      opening: [
        'I brought Floral and ROSE to the north playground this afternoon and declared the pink slide a “pastel runway”!',
        'They thought we were here to play? Please—I’m making a grand finale entrance down that slide!',
      ],
      openingVariants: [
        [
          'The north playground swings are actually the best free wind machine in the entire village!',
          'One gentle swing lifts my white fur collar and floral skirt—ROSE snapped photos till her paws got tired!',
        ],
        [
          'Floral asked why I dress up even for the playground—darling, fashion never takes a day off!',
          'Black sweater and white fur collar against that pink slide? Pure magazine-cover contrast!',
        ],
      ],
      choices: [
        {
          label: 'Did your skirt stay neat on the way down?',
          reply: [
            'Hmph, the instant I landed I swept my hem smooth—even the photographer thought it was choreographed!',
            'Keep a poised expression, and any little surprise transforms into high art!',
          ],
        },
        {
          label: 'I want a windswept swing photo too!',
          reply: [
            'Say no more, I’ll be your personal art director! Wait for the highest point before turning to the camera!',
            'The four of us will launch the “Playground Couture” lookbook together!',
          ],
        },
      ],
      farewellCloud: 'Pastel runway finale, nailed!',
    },
    {
      opening: [
        'Silly invited me onto the spinner this morning—instant pass! Spinning dizzy ruins my fur collar silhouette!',
        'The trampoline, however, is pure grace—freezing a pose at peak bounce is true editorial magic!',
      ],
      openingVariants: [
        [
          'White Chubby-Legs counted the beat while I jumped on the trampoline and struck a “floating diva” pose!',
          'As for the seesaw? Unless my partner matches both my weight and my aura, no thanks!',
        ],
        [
          'Silly waited across the seesaw for five whole minutes hoping to watch me launch sky-high!',
          'I warned him: hop off suddenly to catapult me, and he’s going straight onto my fashion blacklist!',
        ],
      ],
      choices: [
        {
          label: 'That mid-air freeze pose sounds epic!',
          reply: [
            'You’re goddamn right! Extend your legs at the peak with a cool gaze—instant cover shot!',
            '...Okay, please edit out the one tiny second where I wobbled on the landing!',
          ],
        },
        {
          label: 'The spinner can actually be fun~',
          reply: [
            'Fine, fine, just for you I’ll sit on it—but strictly at turtle speed!',
            'If my ears get tangled, you’re officially responsible for brushing them sleek again!',
          ],
        },
      ],
      farewellCloud: 'Stay graceful even mid-air!',
    },
    {
      opening: [
        'I walked past Noel’s Christmas gift stall and couldn’t resist color-coordinating all his wrapping paper!',
        'Red and green are classic, sure, but add black-and-gold plus coral pink and the stall instantly levels up!',
      ],
      openingVariants: [
        [
          'Noel asked what I want for the holidays—I said a ribbon matching the exact shade of my coral floral skirt!',
          'If he can’t find one? No problem, he can just commission a limited-edition one for me!',
        ],
        [
          'Doesn’t my fluffy white fur collar scream winter luxury? I don’t even need spotlights by the stall!',
          'Noel offered me ten rolls of gold glitter wrap if I agree to be his official holiday ambassador!',
        ],
      ],
      choices: [
        {
          label: 'Best wrapping director in the village!',
          reply: [
            'Obviously! Before anyone opens a gift, the wrapping sets the entire five-star mood!',
            'Next time you wrap a present, bring it to me for a Milan-worthy satin bow!',
          ],
        },
        {
          label: 'Noel must be thrilled you helped!',
          reply: [
            'He looked a bit surprised at first, then admitted even the street lamps glow brighter on it now!',
            'I also picked out a chic black-and-white polka-dot box for you—go claim it later!',
          ],
        },
      ],
      farewellCloud: 'Even gift wrap stays couture! ✨',
    },
    {
      opening: [
        'The sunny plaza lighting is flawless today, so I borrowed the flower-basket bike to show Giant B and Big B true “Paris street style”!',
        'I tucked coral blossoms into the basket to echo my floral skirt—it’s all in the details!',
      ],
      openingVariants: [
        [
          'Big B asked why I’m just posing beside the bike instead of riding—hello, if I pedal too fast, who sees my fur collar?',
          'This isn’t an ordinary bicycle today; it’s a “vintage French romance prop”!',
        ],
        [
          'Giant B stood behind the bike holding it steady—and doubled as my personal parasol blocking harsh glare!',
          'With Giant B on lighting and Big B on props, today’s photoshoot wins the whole kingdom!',
        ],
      ],
      choices: [
        {
          label: 'When is it my turn as cover star?',
          reply: [
            'Once you master one paw on the handlebar and one casual ear-flip, you’re up second!',
            'Alright, since you’re so eager, let’s find your most flattering angle right now!',
          ],
        },
        {
          label: 'Those coral flowers match your skirt!',
          reply: [
            'You’re goddamn right! Color harmony is rule number one of styling—you’ve got sharp eyes!',
            'After this snap, I might even let you tuck one coral blossom behind your ear!',
          ],
        },
      ],
      farewellCloud: 'Paris street shoot, wrapped!',
    },
    {
      opening: [
        'Big B #2, Snowy, and I hopped on the open-top tour bus at dusk—I turned the whole ride into a moving catwalk!',
        'I waved gracefully down at the plaza, and Big B #2 thought I’d been crowned Queen of Fashion!',
      ],
      openingVariants: [
        [
          'Snowy sat beside me asking, “Say my name, aren’t you chilly up here?”',
          'I smiled softly: “My white fur collar is toasty warm, and the sunset is my softbox—never chilly!”',
        ],
        [
          'One loop on the open-top tour bus takes ten minutes, and I held my superstar parade smile the entire time!',
          'Every bunny below looked up—I bet tonight’s bus felt extra dazzling!',
        ],
      ],
      choices: [
        {
          label: 'All hail the moving catwalk queen!',
          reply: [
            'At ease! Meet me at the bottom of the stairs later—a queen’s exit requires ceremony!',
            'Next bus parade, you’re reserved right behind me handing out autographed photos!',
          ],
        },
        {
          label: 'Isn’t your waving paw getting tired?',
          reply: [
            '...Truthfully, a little bit—especially when I waved two inches higher for Giant B!',
            'Still, for the sake of elegance, I’ll keep smiling and waving till the very last second!',
          ],
        },
      ],
      farewellCloud: 'Superstar parade complete! ✨',
    },
    {
      opening: [
        'The SW BBQ campfire smelled so irresistible tonight—but I’m terrified smoke will get into my white fur collar!',
        'Brown Chubby-Legs passed me a honey carrot while Mini B laughed at me leaning three feet away like a gymnast!',
      ],
      openingVariants: [
        [
          'The BBQ campfire is my greatest rival and temptation! Sausage and sweet potato smell divine, yet my fur collar is snowy white!',
          'I asked Brown Chubby-Legs to hand me a skewer from upwind—not a single wisp of smoke allowed near me!',
        ],
        [
          'Mini B suggested taking off my white fur collar to eat—absolutely not! Without it, who knows I’m the director?',
          'Luckily the roasted sweet potato is neat; two delicate paws and even BBQ becomes fine dining!',
        ],
      ],
      choices: [
        {
          label: 'I’ll grill it and bring it to you!',
          reply: [
            'Oh, you’re the most thoughtful VIP assistant ever! Lightly charred honey carrot and crispy sausage, please!',
            'When you’re back, I’ll share my top secret for wearing white while snacking spotless!',
          ],
        },
        {
          label: 'Standing upwind is seriously smart!',
          reply: [
            'The ultimate blend of science and aesthetics! The second the breeze shifts, I pivot!',
            '...Wait, is the wind blowing this way right now? Quick, shield my fur collar!',
          ],
        },
      ],
      farewellCloud: 'Even BBQ stays classy!',
    },
    {
      opening: [
        'I inspected the west, NE, and SE cottages earlier and launched an official bedding aesthetic makeover!',
        'Sleepy and Velvet’s pillows were way too casual—asymmetrical cushions keep a fashion director awake!',
      ],
      openingVariants: [
        [
          'Velvet’s NE cottage minimalism gets a 90; Sleepy’s duvet looked like a crumpled cloud, so I folded it crisp!',
          'A true fashion director insists that even dreamland has five-star hotel energy!',
        ],
        [
          'When I walked in to fluff Sleepy’s pillow, she thought I was a tuck-in angel!',
          'I told her, “I’m elevating your sleep aesthetics!”—she just said “mmhm” and drifted right back off!',
        ],
      ],
      choices: [
        {
          label: 'Come rate my cottage vibe too?',
          reply: [
            'Gladly—brace yourself for honest luxury feedback! Don’t worry, your taste is easily over 80!',
            'Easiest instant upgrade: toss in two black-and-white striped cushions for pure chic!',
          ],
        },
        {
          label: 'Cozy rumpled blankets feel like home~',
          reply: [
            'Hmph, I preach symmetry, yet... watching Sleepy snooze in that soft duvet really did look heavenly!',
            'Fine, today I officially approve the “effortless French tousled blanket” trend!',
          ],
        },
      ],
      farewellCloud: 'Five-star dreams only!',
    },
    {
      opening: [
        'Mini B, Poppy, and I worked on turning the ear-helicopter into the ultimate “angelic descent” entrance!',
        'Regular bunnies press F and zoom up; I press F, glide smoothly, legs together—like a perfume commercial!',
      ],
      openingVariants: [
        [
          'After flying, Poppy asked if I press K for kung fu—of course, strictly for dramatic finale poses!',
          'One sleek kick paused mid-air sends my coral skirt into a perfect arc—Mini B cheered her paws off!',
        ],
        [
          'The secret to a glamorous takeoff is locking eyes on the camera—never blink even when your ears spin fast!',
          'Next village Fashion Week, I’m opening the show by gliding straight down from the sky above the plaza!',
        ],
      ],
      choices: [
        {
          label: 'Kung fu meets runway is pure genius!',
          reply: [
            'You’re goddamn right! I’ve named this new genre “Sweet-Fierce Martial Couture”!',
            'Later I’ll teach you how to finish a spin-kick while smoothing your outfit in one motion!',
          ],
        },
        {
          label: 'Don’t let the wind ruffle your collar!',
          reply: [
            'Already calculated! I tuck my ears one second before touchdown so the breeze adds effortless volume!',
            'And if I ever tumble into the grass... pretend it’s intentional and keep posing!',
          ],
        },
      ],
      farewellCloud: 'Angelic entrance, ready! ✨',
    },
    {
      opening: [
        'I hosted a “Superstar Poise Masterclass” in the sunny plaza, teaching Giant B and Muzui how to handle a playful shove!',
        'Remember: never panic—spin gracefully half a turn with the momentum, then drop a cool “Say my name!”',
      ],
      openingVariants: [
        [
          'I asked Muzui for a gentle demo shove, and he went full power—I nearly flew straight into the fountain!',
          'Still, I landed, brushed my white fur collar smooth, and he thought it was advanced choreography!',
        ],
        [
          'Giant B remembered my name immediately, while Muzui answered “Black Sweater White Collar Bunny”!',
          'Clearly I need to broadcast “Say my name!” across the plaza a hundred more times!',
        ],
      ],
      choices: [
        {
          label: 'Say my name!! You’re the icon!',
          reply: [
            'You’re goddamn right!! That tone, that gaze—you just graduated with top honors!',
            'Whenever anyone asks who runs fashion in Rabbit Kingdom, shout those three words loud and clear!',
          ],
        },
        {
          label: 'Playful shove—show me your spin!',
          reply: [
            'Hmph, testing the master? Watch—graceful half-spin, hand on hip, fierce gaze! ...Pretty slick, right?',
            'Alright, since you’re my star pupil, I’ll grant you a celebratory high-five!',
          ],
        },
      ],
      farewellCloud: 'You’re goddamn right!',
    },
  ],
};

export const BATCH6_LINES_ZH: Record<string, string[]> = {
  bean: [
    '紅地毯差啲絆倒我！',
    '花門高到似彩虹橋～',
    '做婚B同結B嘅迷你花童！',
    '一塊花瓣大過我隻手掌！',
    '拳館沙包大過我十倍！',
    '迷你無影腳練到第三重！',
    '一腳踢沙包彈返轉頭😂',
    '棉花糖吊起當迷你沙包！',
    '坐藍色Aygo杯架啱啱好！',
    '副駕駛首席領航員上任！',
    '墊三個咕𠱸睇到條路喇！',
    '花籃單車速遞公司開張～',
    '坐喺花籃變咗一束花✨',
    '幫ROSE同花裙兔送雛菊！',
    '粉紅滑梯似足雲霄飛車！',
    '瀡落嚟轉咗兩個圈！',
    '盪鞦韆推一成力就夠啦～',
    '轉轉盤轉到分唔清天地！',
    '條粉紫裙浮起似小雨傘！',
    '轉完盤打橫行咗五分鐘！',
    '捲起樹葉當巴士大聲公！',
    '巨B隻手幫我擋住陣風～',
    '我負責霸氣巨B負責溫柔！',
    '坐住巨型棉花糖當梳化！',
    '指甲咁大塊香腸最精緻！',
    '手袋兔借支迷你叉俾我～',
    '小心條紫裙黐住棉花糖！',
    '東南小屋張被吞咗我！',
    '枕頭袋係我嘅秘密基地！',
    '喺訓覺兔隔離起棉被城～',
    '以前我係袋上面嘅鎖匙扣！',
    '唔使再俾條鏈吊住好自由！',
    '輕輕推我一嘢睇招啦！',
    '迷你反彈震波推返你！',
    '藍白間條配紫裙精神晒✨',
    '按K練功夫我最敏捷！',
    '結B部相機對焦搵我唔到！',
    '企喺花籃上面影最搶鏡！',
    '朝早雛菊仲帶住露水～',
    '過減速帶踩慢少少呀！',
    '木咀兔呆咗三秒先拍手！',
    '西面拳館羽量級新星！',
    '夜晚營火邊食迷你香腸～',
    '手掌大一樣霸氣十足！',
  ],
  peachy: [
    '花門下面影相似童話書✨',
    '結B又認錯我係大B啦！',
    '有心心一號有波波二號！',
    '木咀兔叫我做心心兔😂',
    '想摸波波淨係准彈一下！',
    '鴨仔以為波波係草莓點心！',
    '喺碼頭照水影笑咗出嚟～',
    '四隻耳仔齊齊聽風聲！',
    '花裙兔幫我喺池邊畫畫～',
    'ROSE送咗朵小花插帽邊！',
    '粉紅滑梯同我頂帽撞色！',
    '毛毛帽變身迷你降落傘！',
    '蠢蠢都想買頂粉紅帽～',
    '盪鞦韆慢慢搖數白雲～',
    '黑裙兔話我似粉紅鐘擺！',
    '轉轉盤轉到帽繩變螺旋槳！',
    '幫我梳順返兩粒波波啦～',
    '全村最軟綿綿嘅拳手！',
    '按K出拳波波彈仲快！',
    '帽繩當迷你速度球練反應！',
    '棉花糖波波連環掌出招！',
    '扎完十分鐘馬步腳軟軟～',
    '揀Aygo定花籃單車好呢？',
    '坐藍色車唔怕吹亂波波！',
    '同巨B兜風揀邊架都正～',
    '聖誕檔買後備粉紅波波！',
    '聖誕兔送咗粒棉花糖糖仔～',
    '夜晚聖誕檔閃令令好暖✨',
    '送粒金色波波掛你個袋！',
    '燒棉花糖要離火慢慢轉！',
    '外層金黃入面軟心最極品！',
    'BBQ甜品大師正式上任！',
    '牛油粟米配香腸好香呀～',
    '東南小屋開睡衣派對！',
    '厚衛衣防撞彈走白雪雪兔！',
    '我係會行嘅棉花糖抱枕～',
    '輕輕推一下會「啵」咁彈！',
    '兩粒波波要左右對稱先靚！',
    '大B唔知肯唔肯交換衫著？',
    '微風吹起兩隻毛毛耳仔～',
    '啡白間條衛衣軟綿綿！',
    '喺教堂紅地毯輕輕跳～',
    '拉低頂帽準備發個甜夢～',
    '祝你發個棉花糖靚夢！',
  ],
  chloe: [
    '紅地毯應該鋪到我門口！',
    '榮譽婚禮時裝總監到場✨',
    '下巴微抬望鏡頭上方三吋！',
    '粉紅滑梯係我嘅伸展台！',
    '滑落嚟順勢掃平條裙擺～',
    '鞦韆係全村免費吹風機！',
    'ROSE影相影到手指酸！',
    '時尚從來無分場合㗎！',
    '轉轉盤會轉亂我條毛領！',
    '彈床半空定格影封面大片！',
    '蠢蠢唔好突然跳落搖搖板！',
    '坐轉轉盤只准用龜速～',
    '幫聖誕兔執靚啲包裝紙！',
    '黑金色配珊瑚粉夠高級✨',
    '幫你綁個米蘭級蝴蝶結！',
    '花籃單車係巴黎街拍道具！',
    '巨B做我專屬免費太陽傘～',
    '珊瑚花襯碎花裙一絕！',
    '觀光巴士變移動伸展台！',
    '巨星巡遊微笑保持十分鐘！',
    '夕陽幫我打最靚柔光～',
    '好驚BBQ啲煙燻親毛領！',
    '企喺上風位優雅食香腸！',
    '食蜜汁紅蘿蔔要少燶～',
    '除咗毛領邊個認得總監？',
    '巡視三間小屋改床鋪美學！',
    '訓覺兔個枕頭要對稱擺～',
    '發夢都要有五星酒店質感！',
    '今日准許法式微皺被風！',
    '按F飛起似拍香水廣告✨',
    '按K練功夫用來擺壓軸甫士！',
    '甜酷武俠高訂風登場！',
    '降落前一秒收起耳仔～',
    '俾人推一嘢優雅轉半圈！',
    '巨星應變大師班開課！',
    '木咀兔唔好叫黑衫白領兔！',
    'Say my name大聲啲！',
    'You\'re goddamn right！',
    '細節先至係時尚嘅靈魂～',
    '黑白波點盒留咗俾你！',
  ],
};

export const BATCH6_LINES_EN: Record<string, string[]> = {
  bean: [
    'Almost tripped on the red carpet edge!',
    'The floral arch looks like a rainbow!',
    'Mini flower bunny for Bride B & Groom B!',
    'One rose petal is bigger than my paw!',
    'This punching bag is ten times my size!',
    'Micro Shadowless Kick, level three!',
    'Kicked the bag and bounced right back!',
    'Hang a marshmallow as my mini bag!',
    'I fit right in the Aygo cup holder!',
    'Chief Co-Pilot Navigator reporting in!',
    'Bike flower-basket delivery is open~',
    'Sitting in flowers—I am a bouquet! ✨',
    'Delivering fresh daisies with ROSE!',
    'The pink slide is my rollercoaster!',
    'Push the swing at ten percent power~',
    'Spinner spun me dizzy for five mins!',
    'My lavender skirt floats like a brolly!',
    'Rolled up a leaf as my bus megaphone!',
    'Giant B blocks the wind with his paw~',
    'I bring the boss aura, Giant B brings calm!',
    'Sitting on a marshmallow beanbag chair!',
    'Grilling a tiny fingernail sausage slice!',
    'Poppy lent me a mini BBQ fork~',
    'Swallowed whole by the SE cottage duvet!',
    'The pillowcase is my secret clubhouse!',
    'Used to be a little bag keychain charm!',
    'No more dangling—freedom feels great!',
    'Tiny playful shove—catch my wave!',
    'Micro Bounce-Back Wave right at you!',
    'Press K for tiny agile kung fu!',
    'Groom B lost me in the camera lens!',
    'Stand on the flower basket for photos!',
    'Go slow over bumps in the bike basket!',
    'Muzui stared three seconds then clapped!',
    'Featherweight star of the west gym!',
    'Palm-sized, yet full of boss energy!',
  ],
  peachy: [
    'Under the floral arch feels like magic ✨',
    'Groom B called me Big B again!',
    'Hearts mean #1, pom-poms mean #2!',
    'Muzui called me “Heart Bunny” haha!',
    'One gentle pom-pom boop, no more!',
    'That duck thought pom-poms were snacks!',
    'Giggling at my pond pier reflection~',
    'Four ears listening to the soft breeze!',
    'Floral is sketching me by the pond~',
    'ROSE tucked a flower beside my bonnet!',
    'The pink slide matches my exact hood!',
    'Fleece bonnet turns into a parachute!',
    'Even Silly wants a fluffy pink bonnet~',
    'Slow afternoon swings counting clouds~',
    'Velvet says I look like a pink pendulum!',
    'Spinner turned my strings into props!',
    'Please fluff up my two pom-poms~',
    'Fluffiest boxer in the entire village!',
    'Press K—my pom-poms bounce faster!',
    'Hood strings double as mini speed bags!',
    'Marshmallow Pom-Pom Palm, attack!',
    'Wobbly legs after that horse stance~',
    'Blue Aygo or flower-basket bike today?',
    'No messy pom-poms inside the blue Aygo!',
    'Cruising with Giant B sounds so fun~',
    'Buying spare pom-poms at Noel’s stall!',
    'Noel gave me a marshmallow candy~',
    'The gift stall glows so bright tonight ✨',
    'Saved a tiny gold pom-pom for your bag!',
    'Hold marshmallows high, turn real slow!',
    'Golden outside, gooey inside—perfection!',
    'BBQ Dessert Master is officially in!',
    'Butter corn and sausage smell divine~',
    'SE cottage pajama chat is so cozy!',
    'My thick hoodie bounces shoves right off!',
    'Pulling my hood down for sweet dreams~',
  ],
  chloe: [
    'That red carpet should reach my door!',
    'Honorary wedding fashion director ✨',
    'Chin up, eyes three inches above lens!',
    'The pink slide is my pastel runway!',
    'Smooth the hem the instant you land~',
    'Swings are the best free wind machine!',
    'ROSE snapped till her paws got tired!',
    'Darling, fashion never takes a day off!',
    'Spinners ruin my fur collar silhouette!',
    'Mid-air trampoline freeze—cover shot!',
    'Silly, do not launch me off the seesaw!',
    'Turtle speed only on the spinner~',
    'Color-coordinating Noel’s gift wrap!',
    'Black, gold, and coral—pure luxury ✨',
    'Let me tie you a Milan-worthy bow!',
    'Flower-basket bike = Paris street prop!',
    'Giant B is my personal sun parasol~',
    'Coral blooms match my floral skirt!',
    'Tour bus turned into a moving catwalk!',
    'Holding my superstar smile all loop!',
    'Sunset is my favorite free softbox~',
    'Keep BBQ smoke off my white collar!',
    'Snacking upwind stays 100% spotless!',
    'Lightly charred honey carrot, please~',
    'Without my collar, who’s the director?',
    'Launching a cottage bedding makeover!',
    'Sleepy’s pillows need symmetry~',
    'Five-star hotel vibes even in dreams!',
    'Press F to glide like a perfume ad ✨',
    'Press K for dramatic finale poses!',
    'Sweet-Fierce Martial Couture debut!',
    'Playful shove? Spin half a turn coolly!',
    'Muzui, stop saying “Black Sweater Bunny”!',
    'Saved a chic polka-dot box for you!',
  ],
};
