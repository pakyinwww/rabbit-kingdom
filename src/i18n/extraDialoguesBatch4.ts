import type { DialogueScript } from './dialogues';

/**
 * Batch 4 extra interactive dialogue scripts (zh-TW, Hong Kong Cantonese)
 * for barnaby (巨B), clover (木咀兔), and bluebell (訓覺兔).
 * 10 fresh scripts per rabbit (30 total), each with 3 total openings
 * (opening + 2 openingVariants), 2 choices, and farewellCloud (<= 22 UTF-16 chars).
 */
export const BATCH4_DIALOGUES_ZH: Record<string, DialogueScript[]> = {
  barnaby: [
    {
      opening: [
        '我頭先去東邊婚禮教堂幫婚B同結B試影相，結果我企喺花拱門隔離，成張相一半都係我件青綠色大褸！📸',
        '黑裙兔同ROSE仲好認真叫我縮一縮膊頭，哈哈，我呢身毛量點縮都係咁圓潤㗎啦～',
      ],
      openingVariants: [
        [
          '東邊婚禮教堂條紅地氈好靚呀，我頭先企喺花拱門後面做人肉背景板幫婚B、結B試鏡！',
          'ROSE話我塊面好似太陽咁溫暖，不過一撳快門我就唔小心眨咗眼😂',
        ],
        [
          '啱啱拎住教堂部相機想幫黑裙兔影張型相，點知我對大手掌一攞起部機，成部機仔幾乎唔見咗！',
          '最後我要靠結B企喺隔離幫我數一二三，先至成功影到一張唔手震嘅～📸',
        ],
      ],
      choices: [
        {
          label: '有你做背景板，張相一定最穩陣！',
          reply: [
            '哈哈呢句我鍾意聽！全村最溫暖、最毛茸茸嘅五星級背景板就是我！✨',
            '陣間你想喺花拱門影相都可以搵我，保證幫你遮風擋雨！',
          ],
        },
        {
          label: '不如我幫你同大家影張大合照！',
          reply: [
            '好呀好呀！不過你記得企遠多三步，唔係我對耳仔會頂穿個相框！😂',
            '我要擺個最帥氣嘅微笑，等大家見到巨B嘅魅力！',
          ],
        },
      ],
      farewellCloud: '影相記得企後兩步呀！📸',
    },
    {
      opening: [
        '我頭先想試下踩架花籃單車遊村，點知一坐上去，個腳踏細到好似我隻手指公咁！🚲',
        '花裙兔同手袋兔喺隔離笑到彎晒腰，最後我惟有改為雙手推住架車去派花～',
      ],
      openingVariants: [
        [
          '你有冇見過一隻巨型毛公仔推住架花籃單車散步？冇錯，頭先嗰個就係我！😂',
          '手袋兔話我推車個樣好似專業花店老闆，花裙兔仲俾咗幾朵小花我插喺車頭！',
        ],
        [
          '原本想踩架花籃單車兜風，點知我一踩落去，條車鏈即刻發出「請手下留情」嘅聲音～🚲',
          '我決定尊重架單車嘅感受，慢慢推住佢去陽光廣場曬太陽算數！',
        ],
      ],
      choices: [
        {
          label: '巨B花店老闆，我要買一束花！',
          reply: [
            '承蒙惠顧！今日開幕大優惠，買花送巨B免費熊抱一個！💐',
            '花裙兔同手袋兔揀嘅花全部都好香，陣間送最靚嗰束俾你！',
          ],
        },
        {
          label: '等我幫你改裝一架加大碼單車！',
          reply: [
            '嘩！咁我要加多兩個特大車轆，同埋車尾要擺到張辦公椅！😂',
            '仲要留個位喺花籃俾吊頸兔坐，咁就係全村最正嘅座駕！',
          ],
        },
      ],
      farewellCloud: '巨B流動花店出發！🚲',
    },
    {
      opening: [
        '白色同啡色粗腳兔頭先拉咗我入西邊拳館話要練拳，我企喺擂台中間望住個沙包……🥊',
        '我覺得個沙包日日俾人打好慘，最後忍唔住衝過去大大力攬住佢安慰咗五分鐘！',
      ],
      openingVariants: [
        [
          '啱啱去西邊拳館探班，啡色粗腳兔叫我試下用大手掌打一拳沙包睇下有幾勁。',
          '點知我輕輕一拍，個沙包軟綿綿彈返埋嚟，感覺好似攬緊一個巨型攬枕，我就咁攬住咗！😂',
        ],
        [
          '白色粗腳兔話我份量夠重，喺拳館擂台企定就好似一座大山，邊個都推唔郁！🥊',
          '不過我始終覺得，拳頭用嚟攬朋友仔會開心過用嚟打沙包好多～',
        ],
      ],
      choices: [
        {
          label: '全村最溫柔嘅拳王非你莫屬！',
          reply: [
            '哈哈「溫柔抱抱拳王」呢個稱號好正呀！我即刻去搵大B講！✨',
            '下次粗腳兔打完拳攰咗，我可以負責喺擂台邊派毛巾同攬攬！',
          ],
        },
        {
          label: '下次教我點樣安慰個沙包呀！',
          reply: [
            '好簡單！首先要輕輕拍佢兩下，跟住講句「今日辛苦你喇，加油！」🥊',
            '佢成個人就會……好啦佢係沙包，但佢個心一定會覺得暖笠笠！',
          ],
        },
      ],
      farewellCloud: '拳館抱抱冠軍就係我！🥊',
    },
    {
      opening: [
        '黃昏嗰陣我同大B 2號去水塘碼頭餵鴨仔，啲鴨仔一見到我個巨型倒影，全部游晒過嚟圍住我！🦆',
        '大B 2號講笑話，啲鴨仔可能以為我係一塊會郁嘅巨型浮木島！',
      ],
      openingVariants: [
        [
          '頭先黃昏坐喺水塘碼頭吹風，夕陽照到條水塘金黃色，靚到我都唔捨得走。🌅',
          '大B 2號遞咗啲麵包碎俾我，點知啲鴨仔唔單止食嘢，仲排隊企喺我個影入面乘涼！',
        ],
        [
          '原來水塘碼頭對我嚟講仲可以做VIP釣魚位——雖然我唔釣魚，淨係齋望啲鴨仔游水！🦆',
          '啱啱條碼頭木板喺我腳下輕輕「咯吱」一聲，大B 2號即刻緊張問我係咪要落水游冬泳😂',
        ],
      ],
      choices: [
        {
          label: '巨B浮木島一定係鴨仔最愛！',
          reply: [
            '係呀，我仲有免費遮太陽服務添，係全水塘最受歡迎嘅景點！🦆',
            '不過我唔識游水，落到水可能會吸水變成十倍大嘅巨型海綿😂',
          ],
        },
        {
          label: '黃昏嘅水塘風景真係好寫意！',
          reply: [
            '啱晒忙完一日坐低放空，聽住水聲咩煩惱都飛走晒～🌅',
            '聽日黃昏我帶埋啲蜜糖紅蘿蔔，一齊再嚟碼頭吹風啦！',
          ],
        },
      ],
      farewellCloud: '黃昏碼頭吹風好舒服～🌅',
    },
    {
      opening: [
        '我頭先試下開耳仔直升機（F）飛起，點知我對耳仔太大隻，一轉就吹到成個陽光廣場好似開咗巨型冷氣！🌪️',
        '白雪雪兔同Say my name企喺下面直頭唔使撥扇，仲舉起隻手大讚涼爽！',
      ],
      openingVariants: [
        [
          '其實我開耳仔直升機飛嗰陣，要特別用力先至托得起我呢身幸福毛量！✈️',
          '頭先飛過白雪雪兔頭頂，吹到佢啲白毛蓬鬆晒，Say my name即刻叫我停喺度做電風扇！',
        ],
        [
          '你有冇發覺頭先廣場有陣好舒服嘅微風？唔係自然風，係我練緊耳仔直升機呀！😂',
          '我而家可以離地飄三秒咁耐，進步神速，離成為空軍王牌又近一步！',
        ],
      ],
      choices: [
        {
          label: '夏天一定要請你做全村風扇！',
          reply: [
            '冇問題！收費好相宜，每吹十分鐘收一粒烤棉花糖就夠！☁️',
            '仲可以揀弱風、中風同「巨B全力旋轉風」三段風速！',
          ],
        },
        {
          label: '飛起嗰陣望落去條村係點㗎？',
          reply: [
            '成條村細細粒好似玩具模型咁，連木咀兔都變得好似一粒小花瓣！✨',
            '不過飛完落返地，我兩隻耳仔要攤開唞十分鐘先郁得返～',
          ],
        },
      ],
      farewellCloud: '巨B冷氣機隨時開動！✈️',
    },
    {
      opening: [
        '我啱啱去聖誕兔個禮物檔幫張辦公椅買咗個超軟咕𠱸，仲想自己學下用花紙包禮物！🎁',
        '結果我對大手掌唔太靈活，張花紙未包好，成卷透明膠紙已經癡晒喺我件大褸嘅毛毛上面😂',
      ],
      openingVariants: [
        [
          '聖誕兔個禮物檔真係寶庫！我頭先見到一個厚到好似雲咁嘅坐墊，即刻諗起我張辦公椅。🎁',
          '不過我試下幫大家包禮物嗰陣，蝴蝶結打極都變咗一個大死結，聖誕兔笑到標眼水！',
        ],
        [
          '頭先聖誕兔教我點樣包裝聖誕禮物，我包完一個盒之後，發覺自己隻手仲多膠紙過個盒！😂',
          '好彩聖誕兔好有耐性，幫我拆返啲膠紙之餘，仲送咗粒薑餅曲奇安慰我！',
        ],
      ],
      choices: [
        {
          label: '不如你直接將自己綁個蝴蝶結！',
          reply: [
            '嘩呢個主意幾正喎！「全村最大份毛公仔禮物」，邊個收到一定開心到跳起！🎁',
            '不過條絲帶應該要買足十米長先至圍得到我個肚腩……我係話毛毛！',
          ],
        },
        {
          label: '你張辦公椅有新咕𠱸肯定更舒服！',
          reply: [
            '係呀，我驚我一坐落去就再都唔想起身巡村喇！😂',
            '陣間歡迎你嚟試坐下，感受下咩叫頂級雲端體驗！',
          ],
        },
      ],
      farewellCloud: '唔好再俾膠紙癡住我！🎁',
    },
    {
      opening: [
        '下晝起咗啲涼風，我同大B、吊頸兔喺東北小屋圍埋一齊食熱辣辣嘅BBQ煨番薯！🍠',
        '我唔係肥，只係毛特別多，呢種天氣坐喺我隔離簡直好似開住部天然暖爐咁！',
      ],
      openingVariants: [
        [
          '頭先睇見天陰陰好似想轉涼，我即刻喺西南營火攞咗幾隻煨番薯返東北小屋搵大B同吊頸兔！🍠',
          '吊頸兔攤喺我隻手掌度一邊咬番薯一邊讚暖，佢話我係全村最慳電嘅暖包！',
        ],
        [
          '其實涼浸浸嘅下晝最啱匿入東北小屋傾偈！頭先大B沖咗杯暖飲，仲分咗半隻番薯俾我。🏠',
          '有人問我件青綠色大褸夠唔夠暖，哈哈，我入面仲有成層天然絨毛打底，凍我唔到！',
        ],
      ],
      choices: [
        {
          label: '天然暖爐巨B，留個位俾我！',
          reply: [
            '隨時歡迎！我左手邊係吊頸兔專屬位，右手邊同前面大把空位俾你挨！🏠',
            '記住順手拎多隻煨番薯，熱辣辣剝皮最正！',
          ],
        },
        {
          label: '東北小屋嘅氣氛真係好溫馨！',
          reply: [
            '係呀，出面點吹風都好，入面只要有朋友仔同美食就最幸福～✨',
            '下次落雨我哋仲可以喺屋入面開故事大會，等我講絕地巨B冒險記！',
          ],
        },
      ],
      farewellCloud: '天然暖爐二十四小時開！🏠',
    },
    {
      opening: [
        '我頭先去北面公園試盪千秋，原本只係想輕輕力前後搖下睇日落，點知條鐵鏈「吱吱呀呀」係咁叫😂',
        '木咀兔喺隔離淡定望住我講咗句：「巨B，個千秋架好似喺度練緊舉重。」',
      ],
      openingVariants: [
        [
          '北面公園個千秋對我嚟講真係一大挑戰！頭先訓覺兔話想喺旁邊睇我盪千秋，結果條鏈一響佢即刻嚇醒！😂',
          '我最後決定用雙腳掂住地下慢慢前後搖，當係一張露天搖搖椅算數～',
        ],
        [
          '啱啱坐喺北面公園千秋度吹下晝風，木咀兔坐喺我隔離嗰個位，我哋兩個一高一低畫面好搞笑！',
          '我盪起嗰陣要收好兩隻大腳板，驚唔小心一腳踢中對面棵草～🌿',
        ],
      ],
      choices: [
        {
          label: '露天搖搖椅聽落仲舒服喎！',
          reply: [
            '係咪呢！又安全又唔會嚇親條鐵鏈，仲可以一路搖一路聽大家傾偈！✨',
            '陣間我搵大B幫手檢查下啲螺絲，確保千秋架健健康康！',
          ],
        },
        {
          label: '木咀兔嘅吐槽永遠咁精準！',
          reply: [
            '佢成塊面冇表情咁講笑話，先至係最致命嗰下呀😂',
            '不過佢話雖然千秋架辛苦，但見我咁開心都值得，佢其實好錫我哋㗎！',
          ],
        },
      ],
      farewellCloud: '輕輕搖下就最安心！✨',
    },
    {
      opening: [
        '頭先喺陽光廣場，蠢蠢突然從後面衝過嚟想輕輕推我一嘢嚇我一跳！😂',
        '結果我紋風不動，反而蠢蠢自己「啵」一聲好似撞落彈彈床咁彈返轉頭，坐咗喺草地度發呆！',
      ],
      openingVariants: [
        [
          '哈哈頭先蠢蠢想同我玩輕推遊戲，我即刻擺出我嘅「巨毛紮馬」功夫姿勢（K）企到實一實！',
          '點知我啲毛太有彈性，佢一推落嚟反而自己彈走咗兩步，笑死我喇😂',
        ],
        [
          '你知唔知我練功夫（K）最勁係邊一招？就係「以柔制剛棉花肚」！',
          '頭先蠢蠢試過用力推我，結果佢話感覺好似推緊一舊超大號棉花糖，完全冇晒力！',
        ],
      ],
      choices: [
        {
          label: '我都要試下推巨B彈彈床！',
          reply: [
            '嚟呀嚟呀！我企穩馬步等緊你，保證軟綿綿唔會整親！😂',
            '不過如果彈得太遠飛去咗鴨仔塘，我即刻跑過去接住你！',
          ],
        },
        {
          label: '蠢蠢有冇嚇親呀？哈哈！',
          reply: [
            '佢坐喺地下愣咗兩秒，跟住拍晒手話好好玩，仲想再排隊撞多三次！',
            '我最後扶返佢起身，拍走佢啲草碎，佢真係全村最得意嘅開心果～',
          ],
        },
      ],
      farewellCloud: '以柔制剛棉花肚！😂',
    },
    {
      opening: [
        '今朝一起身天朗氣清，我一邊哼住歌一邊抹乾淨架鮮藍 Toyota Aygo 嘅車頂，成架車閃令令！☀️',
        '吊頸兔同大B已經喺隔離幫我裝緊BBQ腸仔同棉花糖，準備陣間趁好天氣大食一餐！',
      ],
      openingVariants: [
        [
          '早晨呀！我啱啱喺陽光廣場一邊哼住我自創嘅「巨B散步歌」，一邊睇下架鮮藍 Toyota Aygo 同觀光巴士。🎵',
          '今朝啲空氣特別清新，吊頸兔仲企喺我膊頭幫我打拍子，呢種早晨真係滿分！',
        ],
        [
          '我頭先同大B一早起身點算今日嘅BBQ糧草：腸仔、牛油粟米、棉花糖全部齊晒！☀️',
          '順便幫架鮮藍 Toyota Aygo 抹走車頭啲朝露，望住佢咁精神，我自己都特別有幹勁！',
        ],
      ],
      choices: [
        {
          label: '你首「巨B散步歌」點唱㗎？',
          reply: [
            '「行一步、震一震、開心去搵朋友仔～♪」歌詞簡單易上口，係咪好洗腦？🎵',
            '陣間行路一齊哼，保證成條村都跟住我哋嘅節奏搖擺！',
          ],
        },
        {
          label: '今晚BBQ記得留最肥嗰條腸仔俾我！',
          reply: [
            '收到！巨B大廚實幫你煎到外脆內軟，仲要加上秘製蜜糖紅蘿蔔做配菜！🌭',
            '今日咁好陽光，大家一定要玩到盡興先返去瞓覺！',
          ],
        },
      ],
      farewellCloud: '好天氣一齊開心出發！☀️',
    },
  ],
  clover: [
    {
      opening: [
        '聽講巨B好羨慕細粒兔可以玩北面公園條粉紅滑梯。我頭先自己去瀡咗一次，對我嚟講根本係VIP寬敞隧道。',
        '我瀡落嚟嗰陣成塊面都冇表情，但其實我個心入面由頭到尾都喺度大叫「嘩——好好玩」。',
      ],
      openingVariants: [
        [
          '北面公園條粉紅滑梯真係專為0.72身高設計。唔會卡住，仲有足夠空間俾我整理下條碎花裙。',
          '頭先瀡到落底嗰下速度剛剛好，我淡定咁企起身，假裝自己只係剛完成一項嚴肅任務。',
        ],
        [
          '（平靜咁拍走裙腳啲塵）我剛剛坐完粉紅滑梯。滑度：滿分。風速：溫柔。驚險程度：心入面拍晒手。',
          '不過我企喺頂頭嗰陣有啲驚，因為行上條樓梯花咗我廿步短腳仔。',
        ],
      ],
      choices: [
        {
          label: '下一次瀡落嚟試下大聲叫「嘩」！',
          reply: [
            '……（認真思考兩秒）好，我會試下用蚊仔咁細聲講一句「嘩」。',
            '對木咀兔嚟講，呢個已經係極限情緒爆發。',
          ],
        },
        {
          label: '細粒兔先享有嘅專屬福利！',
          reply: [
            '冇錯。雖然攞唔到高處嘅嘢，但係我喺滑梯入面仲可以打個轉。✨',
            '下次見到巨B，我會幫佢用文字詳細形容入面嘅風景。',
          ],
        },
      ],
      farewellCloud: '心入面大叫緊好好玩。',
    },
    {
      opening: [
        '我頭先同白雪雪兔、花裙兔坐喺水塘碼頭邊，我對短腳仔吊喺半空完全掂唔到水面。',
        '不過咁樣啱啱好，唔使驚整濕隻鞋，仲可以清清楚楚望住水面啲白雲倒影發呆。',
      ],
      openingVariants: [
        [
          '我啱啱喺水塘碼頭發現咗一粒特別圓嘅水波紋，花裙兔問我佢叫咩名。',
          '我話叫「阿圈」。雖然佢兩秒之後就散咗，但至少佢喺我記憶入面存在過。',
        ],
        [
          '下晝坐喺水塘碼頭好舒服。白雪雪兔喺隔離數鴨仔，我喺度數自己嘅倒影眨咗幾多次眼。',
          '原來我木咀樣倒映喺水入面，加埋啲波紋，望落去有少少似一塊漂浮緊嘅豆腐。',
        ],
      ],
      choices: [
        {
          label: '你幫「阿圈」改名好有詩意呀！',
          reply: [
            '多謝。萬物都值得有一個簡單又好聽嘅名字，包括小花同水波。🌸',
            '如果陣間有條小魚游過，我諗好咗叫佢「阿銀」。',
          ],
        },
        {
          label: '坐喺度發呆係最高級嘅享受！',
          reply: [
            '知音人。唔使趕時間，唔使做決定，淨係聽住水聲已經好圓滿。',
            '你要唔要一齊坐多五分鐘？我唔會催你。',
          ],
        },
      ],
      farewellCloud: '去水塘邊探下阿圈先。',
    },
    {
      opening: [
        '除了棉花糖，西南BBQ營火最正嘅其實係煨番薯同牛油粟米。我頭先靜靜雞坐喺火堆邊睇住佢哋熟。🍠',
        '大B同大B 2號喺隔離睇住我面不改容咁食完兩隻大番薯，佢哋兩個個樣仲驚訝過我。',
      ],
      openingVariants: [
        [
          '大B頭先遞咗半條腸仔同牛油粟米俾我，問我細細粒食唔食得晒。',
          '我冇答佢，只係用十分鐘時間默默清晒成隻碟，再淡定咁問仲有冇蜜糖紅蘿蔔。',
        ],
        [
          '（滿足咁眨眼）頭先喺西南營火食咗一隻熱辣辣嘅煨番薯，而家覺得自己個肚仔好似個小火爐。🍠',
          '大B 2號話我個胃肯定連接住一個異次元空間。可能係真嘅，入面專門裝美食。',
        ],
      ],
      choices: [
        {
          label: '木咀兔其實係全村隱藏大胃王！',
          reply: [
            '噓，低調啲。如果被巨B知道我連番薯都食贏佢，佢會好唔服氣。',
            '其實係因為我啲短腳行路特別消耗體力，所以要食多啲補充。',
          ],
        },
        {
          label: '幫我揀最甜嗰隻煨番薯好唔好？',
          reply: [
            '好。秘訣係要揀外皮有少少燶、聞落去有蜜糖香味嗰隻。🍠',
            '不過記住吹凍先食，唔係會焫親條脷——我絕對冇試過（其實試過）。',
          ],
        },
      ],
      farewellCloud: '異次元胃袋待機中。🍠',
    },
    {
      opening: [
        '我頭先拉埋吊頸兔同手袋兔，三隻細粒兔一齊坐喺北面公園蹺蹺板同一邊，想試下同巨B平衡。',
        '結果巨B仲未完全坐實，我哋三個已經喺半空停住咗，風景幾唔錯，就係落唔返地。',
      ],
      openingVariants: [
        [
          '如果將木咀兔、吊頸兔同手袋兔加埋，喺蹺蹺板上面等於幾多個巨B？',
          '頭先實驗證明：大約等於零點三個巨B。不過喺最高點吹風其實幾舒服。',
        ],
        [
          '（冷靜地）我剛剛喺蹺蹺板最高處停留咗整整兩分鐘。吊頸兔開心到揮手，手袋兔緊緊攬住佢個袋。',
          '我趁機喺上面數晒成個公園有幾多朵蒲公英，收穫豐富。',
        ],
      ],
      choices: [
        {
          label: '下次加埋我一齊坐上去幫拖！',
          reply: [
            '好。根據我嘅估算，加埋你應該可以令巨B離地大約兩厘米。✨',
            '到時我哋就可以一齊慶祝「細粒聯盟」嘅歷史性勝利。',
          ],
        },
        {
          label: '喺最高點有冇見到阿藍同阿蛋黃？',
          reply: [
            '有。佢哋喺草地邊細細粒咁搖嚟搖去，好似喺度同我打招呼。🌸',
            '我亦喺半空向佢哋回咗一個木咀式點頭。',
          ],
        },
      ],
      farewellCloud: '細粒聯盟唔會認輸。',
    },
    {
      opening: [
        '我件麻布背心個袋仔，頭先俾黑裙兔同ROSE好奇問我入面裝住咩時尚秘密。',
        '我拎咗三塊壓平咗嘅四葉草、一粒滑溜石仔同半張花瓣出嚟，佢哋兩個竟然覺得好有復古文藝feel。',
      ],
      openingVariants: [
        [
          '下晝坐喺東南小屋門口哼住歌，黑裙兔同ROSE行過，讚我件麻布背心配碎花裙好有森系味道。',
          '其實我只係鍾意佢有兩個深袋，行路執到啲細細粒寶藏可以即刻收埋。',
        ],
        [
          '（摸摸背心袋）頭先喺東南小屋門前整理我嘅收藏品。ROSE仲教我點樣將一朵小花別喺衣領最靚。',
          '雖然我個樣依然好淡定，但心入面覺得自己而家係全村最潮嘅文青兔。',
        ],
      ],
      choices: [
        {
          label: '你啲四葉草可以送一塊俾我嗎？',
          reply: [
            '可以。呢塊係我今朝喺小屋後門搵到嘅，祝你今日都有好運。🍀',
            '記住夾好佢，唔好唔小心俾風吹走。',
          ],
        },
        {
          label: '你件背心根本係百寶袋！',
          reply: [
            '冇錯。雖然攞唔出竹蜻蜓，但隨時可以攞出一份好心情同小石仔。✨',
            '間唔中仲會喺袋底摸到一粒上次留低嘅乾花瓣。',
          ],
        },
      ],
      farewellCloud: '袋仔裝滿晒小確幸。🍀',
    },
    {
      opening: [
        '我頭先坐入架鮮藍 Toyota Aygo 嘅司機位試下，結果我對眼剛好只係望到個軚盤頂。🚗',
        '婚B同結B啱啱喺隔離架觀光巴士望落嚟，仲以為架藍車突然識得無人駕駛。',
      ],
      openingVariants: [
        [
          '（認真筆記）木咀兔駕駛鮮藍 Toyota Aygo 必要條件：至少要墊四個厚咕𠱸，同埋加長版腳踏。',
          '頭先結B喺觀光巴士上面見到我趷高個頭偷望擋風玻璃，即刻笑到拎起相機影低。',
        ],
        [
          '架鮮藍 Toyota Aygo 嘅顏色好似晴天，我好鍾意。不過我坐上去純粹係享受張櫈夠大。🚗',
          '婚B話下次可以載我坐觀光巴士上層，咁我就唔使墊咕𠱸都望到晒全村。',
        ],
      ],
      choices: [
        {
          label: '我做你專屬司機載你遊車河！',
          reply: [
            '成交。請你將時速保持喺每小時五公里，咁我先睇得清路邊啲小花。🌸',
            '如果見到四葉草，我會輕輕拍你膊頭叫你停車。',
          ],
        },
        {
          label: '「無人駕駛」嘅畫面一定好搞笑！',
          reply: [
            '我只係露咗兩隻耳仔尖出嚟，遠睇的確好似架車裝咗兩條兔耳天線。',
            '不過咁樣都幾型，應該可以收到好清晰嘅收音機訊號。',
          ],
        },
      ],
      farewellCloud: '耳仔天線接收良好。🚗',
    },
    {
      opening: [
        '夜晚街燈一著，行喺小路上面係我每日最期待嘅時刻。因為燈光會將我個影拉到好長好長。💡',
        '睇住地下個影，我終於知道巨B平日1.28身高望落去係咩感覺——好威風。',
      ],
      openingVariants: [
        [
          '頭先夜晚行過街燈下面，我見自己個影拉長到差啲掂到棵樹，忍唔住企定喺度揮咗三下手。',
          '跟住仲撞見怪盜訓覺兔拎住支電筒鬼鬼祟祟經過，我同佢淡定咁點咗個頭就算打咗招呼。',
        ],
        [
          '夜晚嘅兔兔王國好靜，暖黃色嘅街燈照住每間小屋。💡',
          '我特別鍾意企喺燈柱下面，睇住自己由一隻迷你兔變成一隻高大嘅影子巨人。',
        ],
      ],
      choices: [
        {
          label: '你個長影子仲高過巨B呀！',
          reply: [
            '係呀。呢個係我夜晚限定嘅隱藏形態：「超長腿木咀兔」。✨',
            '不過只要天一光就會變返原狀，所以我要好好珍惜呢段時間。',
          ],
        },
        {
          label: '夜晚行路記得同我講聲一齊行！',
          reply: [
            '好。兩個影子拉埋一齊行，睇落會更加熱鬧。💡',
            '陣間仲可以順便數下條村總共有幾多支著咗嘅街燈。',
          ],
        },
      ],
      farewellCloud: '今晚係長腿木咀兔。💡',
    },
    {
      opening: [
        '頭先我坐咗入架花籃單車個花籃入面，由蠢蠢同Say my name輪流慢慢推住我遊村。🚲',
        '我覺得自己就好似一盆尊貴嘅移動盆栽，仲順便喺高處同路邊嘅阿藍同阿蛋黃揮手。',
      ],
      openingVariants: [
        [
          '原來坐喺花籃單車前面做領航員咁舒服，完全唔使郁對短腳。',
          'Say my name負責幫我指路，蠢蠢推得太快嗰陣我只需要輕輕講一句「慢返啲」，佢即刻急煞。',
        ],
        [
          '（滿意咁點頭）花籃單車個籃裝我剛剛好，隔離仲擺得落一束雛菊。🚲',
          '經過草地嗰陣，阿藍同阿蛋黃應該好羨慕我搭緊頭等艙。',
        ],
      ],
      choices: [
        {
          label: '全村最可愛嘅移動盆栽！',
          reply: [
            '多謝讚賞。每日只需要曬太陽、吹微風，同埋適量嘅烤棉花糖就可以茁壯成長。🌸',
            '唔使淋水，我唔太鍾意整濕件麻布背心。',
          ],
        },
        {
          label: '下一站領航員想去邊度？',
          reply: [
            '請向西南方向前進，去睇下BBQ營火今晚有冇新出爐嘅煨番薯。',
            '順便兜去水塘碼頭吹一陣微風就完美。',
          ],
        },
      ],
      farewellCloud: '頭等花籃艙準備起飛。🚲',
    },
    {
      opening: [
        '我頭先喺陽光廣場練功夫（K），白色同啡色粗腳兔圍埋嚟睇咗好耐，問我呢招係咩絕世武功。',
        '其實我只係企喺度一動不動、每十秒眨一次眼——佢哋以為我練緊「石像定身神功」。',
      ],
      openingVariants: [
        [
          '白色粗腳兔好認真咁問我，點解我企喺廣場可以咁有宗師氣場，連微風都吹唔亂我眼神。',
          '我唔好意思話佢知，我只係諗緊陣間食蜜糖紅蘿蔔定牛油粟米先，諗到入晒神。',
        ],
        [
          '啡色粗腳兔啱啱想學我嘅功夫招式（K），跟住我一齊企喺草地度發呆咗五分鐘。',
          '最後佢仲感動咁話：「原來心靜先係最強！」我決定唔拆穿呢個美麗嘅誤會。',
        ],
      ],
      choices: [
        {
          label: '木咀大師，請收我做徒弟！',
          reply: [
            '第一課：搵個曬到太陽嘅位，企定，咩都唔好諗。',
            '如果你企到肚餓，咁就恭喜你，可以提早畢業去食嘢。✨',
          ],
        },
        {
          label: '慢活的確係一種高深武功！',
          reply: [
            '係呀。當個個都衝嚟衝去嗰陣，企定定欣賞朵花其實先最難得。',
            '（淡定咁行咗個抱拳禮）承讓承讓。',
          ],
        },
      ],
      farewellCloud: '心靜自然有得食。',
    },
    {
      opening: [
        '今朝有陣秋風吹得好舒服，蠢蠢行過輕輕推咗我一下想同我玩。',
        '我因為重心夠低，只係好似不倒翁咁向後傾斜少少就自己企返直，聖誕兔喺隔離睇到即刻笑住遞咗條迷你絲帶俾我。🎀',
      ],
      openingVariants: [
        [
          '細粒兔都有一個隱藏優勢：重心低、下盤穩。頭先被輕推一下，我連半步都冇退。',
          '聖誕兔仲喺禮物檔拎咗條格仔小絲帶綁喺我條麻布背心，話係獎勵我嘅「不倒翁大獎」。🎀',
        ],
        [
          '你覺唔覺今日陣風特別有換季嘅味道？吹到啲草葉沙沙聲好聽。🍂',
          '頭先蠢蠢驚我會唔會跌親，其實我企得穩過好多大人——只要陣風唔係八號風球就得。',
        ],
      ],
      choices: [
        {
          label: '木咀不倒翁，點推都唔會跌！',
          reply: [
            '冇錯。我嘅秘密武器係兩隻緊緊踩住草地嘅短腳仔。',
            '下次如果你覺得攰，我可以借你挨少少——雖然你可能要踎低先挨到。',
          ],
        },
        {
          label: '條迷你絲帶襯你件衫好靚呀！',
          reply: [
            '多謝聖誕兔同你嘅眼光。係心入面轉緊圈圈嘅開心程度。🎀',
            '呢條絲帶我可以留到冬天一齊戴。',
          ],
        },
      ],
      farewellCloud: '重心低，企得特別穩。🎀',
    },
  ],
  bluebell: [
    {
      opening: [
        '唔……頭先坐喺西南BBQ營火邊燒棉花糖，個火暖笠笠好似暖氣咁，我一唔留神就差啲合埋眼……💤',
        '好彩巨B同大B眼明手快，喺我粒棉花糖變成黑炭之前幫我救返起，仲順手遞咗串蜜糖紅蘿蔔俾我聞香……',
      ],
      openingVariants: [
        [
          '（揉揉眼）西南營火啲木頭噼啪聲好催眠……我頭先揸住支串燒，一邊聽一邊點頭……🔥',
          '巨B以為我喺度讚佢啲煨番薯好味，其實我只係喺度釣緊魚……',
        ],
        [
          '聞落去係烤棉花糖同牛油粟米嘅香味……好幸福……如果可以喺營火隔離擺張床就好啦……💤',
          '大B話唔可以，因為太近火堆會烤熟我條紅格仔頸巾……有道理……',
        ],
      ],
      choices: [
        {
          label: '我幫你燒好棉花糖，你負責食啦！',
          reply: [
            '唔……你真係全村最溫柔嘅朋友仔……我開定個口等……💤',
            '要外面微脆、入面軟綿綿好似枕頭嗰種……唔該晒……',
          ],
        },
        {
          label: '食完熱嘢快啲返西邊小屋瞓啦！',
          reply: [
            '嗯……食埋最後一啖蜜糖紅蘿蔔我就慢慢飄返去……',
            '聽日充夠電——至少充到20%——再出嚟同大家燒嘢食……',
          ],
        },
      ],
      farewellCloud: '棉花糖好似小枕頭……💤',
    },
    {
      opening: [
        '我啱啱發現北面公園張彈床，其實係一張超大號嘅「全自動搖籃床墊」……',
        '我打橫攤喺中間，吊頸兔同蠢蠢喺隔離輕輕力跳，成張床軟綿綿咁上下搖，差啲即刻入夢鄉……💤',
      ],
      openingVariants: [
        [
          '哈欠……頭先攤喺北面公園彈床望住啲白雲飄過，感覺自己都變咗一舊軟綿綿嘅棉花……☁️',
          '只要蠢蠢唔好突然用力跳到我飛上天，呢度嘅舒適度可以排全村第二……第一當然係我張床……',
        ],
        [
          '（懶洋洋）吊頸兔問我點解上到彈床唔跳，我話我用緊「靜態彈跳法」——淨係靠地球微風搖我……',
          '佢哋好乖，真係特登放輕腳步，仲幫我喺旁邊趕走咗一隻飛過嘅細飛蟲……',
        ],
      ],
      choices: [
        {
          label: '陣間我幫你輕輕搖三下哄你瞓！',
          reply: [
            '好呀……記住係微風級數，唔好係火箭發射級數……💤',
            '如果我瞓著咗，幫我拉返高條紅格仔頸巾冚住個肚……',
          ],
        },
        {
          label: '小心巨B行過嚟一腳踩上去呀！',
          reply: [
            '唔……如果巨B行過嚟，我就會直接變成人肉流星飛上月球瞓覺……🚀',
            '不過佢咁錫我哋，一定會行遠少少先跳……掛……',
          ],
        },
      ],
      farewellCloud: '彈床搖籃好舒服……💤',
    },
    {
      opening: [
        '噓……唔好話俾人聽……我頭先偷偷地捐咗入西邊拳館個擂台度，因為塊墊厚到好似加厚床褥……',
        '嗰個長形沙包仲好似一個巨型攬枕……白色同啡色粗腳兔入到嚟見我挨住咗，竟然全部躡手躡腳行過冇嘈醒我……🥊',
      ],
      openingVariants: [
        [
          '（細細聲）西邊拳館個擂台四邊有繩圍住，瞓喺入面點碌都唔會跌落床……設計得真係好貼心……💤',
          '啡色粗腳兔話原本想練拳，但見我電量得返15%，決定今日改為「靜音拉筋日」……',
        ],
        [
          '頭先挨住拳館個沙包閉目養神，雖然比我西邊小屋個枕頭硬少少，但勝在夠晒高大穩陣……',
          '白色粗腳兔臨走前仲好細心幫我拉細咗拳館把風扇……大家真係好人……',
        ],
      ],
      choices: [
        {
          label: '兩隻粗腳兔原來咁錫你！',
          reply: [
            '係呀……雖然佢哋平時打拳好大聲，但其實心地好柔軟……',
            '聽日我一定要送每人一隻眼罩，多謝佢哋借個擂台俾我補眠……💤',
          ],
        },
        {
          label: '下次搵你瞓覺要加埋拳館呢個站！',
          reply: [
            '哈哈……被你發現咗我嘅秘密補眠基地……',
            '記住入去唔好打響個鐘，如果唔係「叮」一聲我會嚇到彈起……',
          ],
        },
      ],
      farewellCloud: '擂台攬枕幾唔錯……🥊',
    },
    {
      opening: [
        '頭先婚B同結B喺東邊婚禮教堂花拱門下面排練誓詞，邀請我幫手拎部相機影張相……📸',
        '佢哋擺好晒最靚嘅甫士，我一數到「三」……唔小心打咗個大哈欠，影咗張微微歪咗少少嘅浪漫相……',
      ],
      openingVariants: [
        [
          '東邊婚禮教堂條紅地氈好軟，我企喺花拱門對面揸住部相機，差啲企喺度就進入省電模式……💤',
          '好彩婚B好溫柔，話我影出嚟有種「朦朧夢幻濾鏡」嘅藝術感……',
        ],
        [
          '結B頭先喺教堂問我：「訓覺兔，你願唔願意做我哋嘅首席攝影師？」',
          '我話我願意……前提係每影三張相要俾我坐喺長櫈合埋眼唞十分鐘……📸',
        ],
      ],
      choices: [
        {
          label: '夢幻朦朧風反而最浪漫喎！',
          reply: [
            '嗯……呢啲就係得返15%電量先至影得出嘅獨家限定特效……✨',
            '下次你想影朦朧美相都可以搵我，保證夠晒溫柔……',
          ],
        },
        {
          label: '企喺度都能瞓著，真係高難度！',
          reply: [
            '係我喺西邊小屋苦練多年嘅絕技……不過如果旁邊有張櫈會更穩陣……',
            '陣間影完相我一定要去條紅地氈邊緣坐一陣……💤',
          ],
        },
      ],
      farewellCloud: '一、二、三……哈欠……📸',
    },
    {
      opening: [
        '下晝我搭咗轉露天觀光巴士上層，微風吹埋嚟好舒服，我正式宣布佢係「流動午睡列車」……🚌',
        'ROSE同黑裙兔喺前排細細聲傾緊穿搭，手袋兔見我眼皮愈垂愈低，仲喺佢個手袋摷咗隻超軟眼罩借俾我……',
      ],
      openingVariants: [
        [
          '（滿足咁拉緊頸巾）坐觀光巴士兜風真係好慳力，唔使自己行路就可以睇晒成條村嘅風景……💤',
          '雖然我過咗第一個彎之後就只係睇緊眼皮入面嘅風景……手袋兔仲幫我記住幾時落車……',
        ],
        [
          'ROSE話我戴住眼罩坐喺觀光巴士上層嘅樣，睇落好似去緊高級度假旅行……🚌',
          '黑裙兔喺隔離哼住輕音樂，唔知點解比我張床仲快令我入睡……',
        ],
      ],
      choices: [
        {
          label: '手袋兔個手袋真係咩都有！',
          reply: [
            '係呀……眼罩、薄荷糖、小梳子全部齊晒……下次我想問佢有冇摺疊枕頭……💤',
            '如果真係有，我願意買張觀光巴士全年通行證……',
          ],
        },
        {
          label: '唔好坐到夜晚唔記得落車呀！',
          reply: [
            '唔緊要……如果坐到夜晚，我順便可以直接喺上層變身怪盜訓覺兔出巡……🔦',
            '不過都係返西邊小屋瞓最安心，陣間見到廣場我就落車……',
          ],
        },
      ],
      farewellCloud: '下一站，發夢總站……🚌',
    },
    {
      opening: [
        '今朝我本來雄心壯志，想揸架鮮藍 Toyota Aygo 去廣場幫大家買早餐……🚗',
        '點知我一坐入個司機位，張櫈暖暖地又軟軟地，我電量即刻停喺15%唔肯郁……花裙兔同白雪雪兔笑住叫我返去瞓返個回籠覺……',
      ],
      openingVariants: [
        [
          '早晨……（呆望住前路）架鮮藍 Toyota Aygo 嘅冷氣開得剛剛好，好適合喺入面發呆半個鐘……💤',
          '白雪雪兔敲一敲我車窗，以為我唔記得點著車，其實我只係唔記得咗今朝係星期幾……',
        ],
        [
          '花裙兔話，早晨見到一隻半夢半醒嘅訓覺兔坐喺藍車入面，成日都會覺得好治癒……🚗',
          '我決定聽佢話，今日嘅重要任務改為「安全泊好架車，然後行返西邊小屋」……',
        ],
      ],
      choices: [
        {
          label: '唔夠訓真係唔好揸車，返去唞下！',
          reply: [
            '收到……安全第一，補眠第二……好啦其實補眠都係第一……💤',
            '等你精神爽利嗰陣先載我出去兜風，我負責坐副駕駛座打拍子……同打哈欠……',
          ],
        },
        {
          label: '我幫你買份早餐放喺西邊小屋門口！',
          reply: [
            '唔……你係咪小天使嚟㗎……如果可以要一塊暖暖嘅鬆餅就好啦……✨',
            '我會喺夢入面講十次多謝俾你聽……',
          ],
        },
      ],
      farewellCloud: '今日暫停駕駛去補眠……🚗',
    },
    {
      opening: [
        '我頭先去聖誕兔個禮物檔寫低咗今年嘅願望清單……第一項係「一個永遠兩面都涼浸浸嘅枕頭」……🎁',
        '第二項係送俾木咀兔嘅迷你暖氈，第三項係怪盜訓覺兔電筒嘅後備電池——以防巡邏到一半冇電……🔦',
      ],
      openingVariants: [
        [
          '（打哈欠）聖誕兔見到我行過禮物檔，已經熟手到主動遞張清單紙同支筆俾我……',
          '佢話我連續三年嘅願望都離唔開枕頭、被鋪同電筒……咁因為呢三樣真係人生必需品嘛……💤',
        ],
        [
          '聖誕兔仲幫我推薦咗一條好軟嘅小棉被，我即刻諗起木咀兔細細粒，冚落去一定好似捲咗一粒春卷咁可愛……🎁',
          '至於我自己，我有呢條紅格仔頸巾已經好夠暖……不過多一個枕頭都唔會嫌多……',
        ],
      ],
      choices: [
        {
          label: '你連木咀兔嘅份都諗埋，好有愛！',
          reply: [
            '因為佢成日慢慢行又唔講嘢，我怕佢吹風凍親嘛……💤',
            '如果可以嘅話，我仲想幫全村十八隻兔兔每人冚一次被……',
          ],
        },
        {
          label: '怪盜電筒冇電仲點捉弄大家呀？',
          reply: [
            '如果冇電……我就惟有靠自己兩隻發光嘅眼……啊唔係，我隻眼半合埋唔會發光……🔦',
            '所以後備電池好重要，聖誕兔答應幫我揀最耐用嗰款……',
          ],
        },
      ],
      farewellCloud: '願望係涼浸浸嘅枕頭……🎁',
    },
    {
      opening: [
        '我發現北面公園條粉紅滑梯，唔單止係玩具——佢係一條超高效嘅「省電落樓梯捷徑」……',
        '唔使自己行步級，一坐落去就「瀡」一聲落到地下！Say my name同大B 2號喺下面拍晒手，讚我懶得好有創意……',
      ],
      openingVariants: [
        [
          '（認真點頭）經過我精密計算，行落公園條樓梯要消耗2%電量；坐粉紅滑梯只需要0.1%……💤',
          '大B 2號話咁樣計嘅話，我今日慳返嘅電量足夠我多睇三分鐘鴨仔游水……',
        ],
        [
          '頭先瀡完粉紅滑梯，Say my name問我要唔要順便玩下隔離個蹺蹺板或者轉轉盤……',
          '我話轉轉盤會令我暈，暈咗就會更加想瞓——咦，咁好似幾符合我目標……',
        ],
      ],
      choices: [
        {
          label: '省電達人訓覺兔，名不虛傳！',
          reply: [
            '多謝……每1%電量都要用喺刀刃上，例如食嘢同搵朋友仔傾偈……💤',
            '（微笑）同你傾偈係最值得花電量嘅事之一……',
          ],
        },
        {
          label: '唔好真係喺轉轉盤上面瞓著呀！',
          reply: [
            '放心……我應該會喺上轉轉盤之前就已經坐咗喺旁邊張草地度瞓著……',
            '如果見到我轉緊圈圈，記得幫我剎車……',
          ],
        },
      ],
      farewellCloud: '今日慳返2%電量……💤',
    },
    {
      opening: [
        '黃昏轉夜晚嗰陣，條村啲街燈一盞接一盞著起，我挨住架停泊好嘅花籃單車聽住陣陣微風……🌙',
        '檢查下我件天藍色毛氈衫上面三粒灰色波點仲喺唔喺度，再圍實條紅格仔頸巾……呢個時刻特別平靜……',
      ],
      openingVariants: [
        [
          '（輕輕呼一口氣）傍晚嘅風涼浸浸，草叢入面開始有細細聲嘅蟲鳴，好似大自然幫我播緊搖籃曲……🚲',
          '挨喺架花籃單車隔離聞住啲淡淡嘅花香，我覺得自己可以由黃昏一直企到出星星……',
        ],
        [
          '街燈一亮，我就知道距離變身怪盜訓覺兔嘅時間唔遠啦……不過出動之前，先等我靠住花籃單車唞五分鐘……🌙',
          '條紅格仔頸巾圍住條頸好有安全感，好似隨時隨地都帶住半張西邊小屋嘅被鋪……',
        ],
      ],
      choices: [
        {
          label: '呢陣黃昏微風真係好適合聽搖籃曲！',
          reply: [
            '係呀……天空由橙紅色慢慢變成深藍色，靚到我都唔捨得合埋眼……✨',
            '不過「唔捨得」同「撐唔住」係兩回事……我盡量撐多五分鐘……',
          ],
        },
        {
          label: '今晚怪盜巡邏記得唔好凍親！',
          reply: [
            '嗯……三粒灰點齊全、紅格仔頸巾圍實、電筒滿電……隨時可以出發……🔦',
            '如果陣間喺街燈下見到我，記得細細聲同我講聲晚安……',
          ],
        },
      ],
      farewellCloud: '黃昏微風係最好搖籃曲……🌙',
    },
    {
      opening: [
        '我今朝攞住本迷你筆記簿，做咗一次好認真嘅「小屋枕頭軟度巡查」，行晒東北小屋同東南小屋……📋💤',
        '結論係：兩間屋都好溫馨好舒服，但係冠軍依然係我西邊小屋張床——100分滿分……',
      ],
      openingVariants: [
        [
          '（翻開筆記簿）東北小屋：陽光90分，枕頭92分，間唔中聞到巨B帶返嚟嘅番薯香，加3分……',
          '東南小屋：安靜95分，枕頭93分，有木咀兔留低嘅乾花味，好治癒……🏠',
        ],
        [
          '唔好誤會呀，我巡查各間小屋唔係想搬屋，只係想確保每一隻兔兔夜晚都有好覺瞓……💤',
          '不過一比較完，我就即刻好掛住我西邊小屋嗰張壓出咗我個身形嘅專屬床褥……',
        ],
      ],
      choices: [
        {
          label: '西邊小屋永遠係你嘅冠軍基地！',
          reply: [
            '係呀……始終自己張床先有「返到屋企」嗰種即刻斷電嘅魔力……🏠💤',
            '得閒歡迎你過嚟西邊小屋坐下，我留個最軟嘅咕𠱸俾你……',
          ],
        },
        {
          label: '巡查完係咪要即刻返去實測冠軍床？',
          reply: [
            '冇錯……作為專業評測員，每日至少要親身實測八至十二個鐘先夠準確……',
            '好，我而家就去履行我神聖嘅睡眠職責……晚安……（雖然仲係日頭）……',
          ],
        },
      ],
      farewellCloud: '西邊小屋床褥一百分……🏠',
    },
  ],
};

/**
 * Batch 4 extra interactive dialogue scripts (en)
 * Exact mirror of BATCH4_DIALOGUES_ZH for barnaby, clover, and bluebell.
 */
export const BATCH4_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  barnaby: [
    {
      opening: [
        'I visited the east Wedding Chapel to test the camera with Bride B and Groom B—and my teal coat filled half the frame! 📸',
        'Velvet and ROSE kindly asked me to tuck my shoulders in, haha, but there is no hiding this much fluff!',
      ],
      openingVariants: [
        [
          'The red carpet at the east Wedding Chapel looks so lovely! I stood behind the floral arch as a giant backdrop for Bride B and Groom B.',
          'ROSE said my face looked warm like the sun, though I accidentally blinked the exact second the shutter clicked! 😂',
        ],
        [
          'I tried holding the chapel camera to snap a cool shot of Velvet, and the tiny camera practically vanished in my giant paws!',
          'In the end Groom B stood beside me counting one-two-three so I could take one without shaking! 📸',
        ],
      ],
      choices: [
        {
          label: 'You make the coziest backdrop in town!',
          reply: [
            'Haha, I love hearing that! The warmest, fluffiest five-star backdrop at your service! ✨',
            'Anytime you want a photo by the floral arch, call me—I will block the wind for you too!',
          ],
        },
        {
          label: 'Let me snap a group photo of you all!',
          reply: [
            'Yes please! Just remember to take three extra steps back or my ears will poke out of the frame! 😂',
            'I am saving my biggest, brightest smile to show off that Giant B charm!',
          ],
        },
      ],
      farewellCloud: 'Step back for the photo! 📸',
    },
    {
      opening: [
        'I tried riding the flower-basket bike around the village, and the pedals looked tiny as my thumbs! 🚲',
        'Floral and Poppy laughed so hard they bent over, so I switched to pushing it gently by hand to deliver flowers.',
      ],
      openingVariants: [
        [
          'Ever seen a giant plush bunny calmly pushing a flower-basket bike? Yep, that was me a moment ago! 😂',
          'Poppy said I looked like a pro florist, and Floral even tucked a few fresh blooms right onto the handlebars!',
        ],
        [
          'I planned a breezy ride on the flower-basket bike, then the chain gave a tiny squeak begging for mercy! 🚲',
          'So I respected the bike’s feelings and rolled it leisurely over to the sunny plaza instead.',
        ],
      ],
      choices: [
        {
          label: 'Mr. Florist, one bouquet please!',
          reply: [
            'Coming right up! Grand opening special: every bouquet includes a free Giant B bear hug! 💐',
            'The flowers Floral and Poppy picked smell wonderful—I will save the prettiest bunch for you!',
          ],
        },
        {
          label: 'Let us build you a jumbo-sized bike!',
          reply: [
            'Whoa! Then I want two extra-wide wheels and a trailer big enough to hold my office chair! 😂',
            'Plus a VIP seat in the flower basket for Mini B—now that is a dream ride!',
          ],
        },
      ],
      farewellCloud: 'Giant B flower shop rolling! 🚲',
    },
    {
      opening: [
        'White and Brown Chubby-Legs dragged me into the west Boxing Gym to train, so I stepped into the ring staring at the punching bag… 🥊',
        'I felt bad that the bag gets punched every day, so I ended up giving it a huge comforting hug for five minutes!',
      ],
      openingVariants: [
        [
          'Stopped by the west Boxing Gym earlier, and Brown Chubby-Legs asked me to test my giant paws on the punching bag.',
          'I gave it one soft pat, it bounced gently back like a giant bolster pillow, and I just hugged it! 😂',
        ],
        [
          'White Chubby-Legs said with my heft I stand in the boxing ring like an unmovable mountain! 🥊',
          'Still, I think paws are much happier when they are hugging friends than punching bags.',
        ],
      ],
      choices: [
        {
          label: 'Undisputed champ of gentle hugs!',
          reply: [
            'Haha, "Gentle Hug Champion"—I love that title! I am going to tell Big B right away! ✨',
            'Next time the Chubby-Legs finish sparring, I will be ringside handing out towels and hugs!',
          ],
        },
        {
          label: 'Teach me how to comfort a punching bag!',
          reply: [
            'Easy! Give it two soft pats and whisper, "You worked hard today, keep it up!" 🥊',
            'Okay, it is still a punching bag, but I bet it feels warm and cozy on the inside!',
          ],
        },
      ],
      farewellCloud: 'Gym hug champion right here! 🥊',
    },
    {
      opening: [
        'At dusk I went to the duck pond pier with Big B #2 to feed the ducks—as soon as they saw my giant shadow, they all swam right over! 🦆',
        'Big B #2 joked that the ducks probably think I am a giant floating island that walks!',
      ],
      openingVariants: [
        [
          'Sitting on the duck pond pier at dusk was gorgeous—the sunset turned the whole pond golden. 🌅',
          'Big B #2 handed me breadcrumbs, and the ducks did not just snack; they lined up to chill in my shade!',
        ],
        [
          'Turns out the duck pond pier makes a great VIP fishing spot—minus the fishing, just pure duck watching! 🦆',
          'One wooden plank gave a soft creak under my paws and Big B #2 asked if I was planning a swim! 😂',
        ],
      ],
      choices: [
        {
          label: 'Giant B Island is the top duck spot!',
          reply: [
            'Totally! Free shade included—the highest-rated hangout in the whole pond! 🦆',
            'Good thing I stay dry though; if I fell in I would soak up water like a ten-times-bigger sponge! 😂',
          ],
        },
        {
          label: 'The pond looks so peaceful at dusk!',
          reply: [
            'Best way to unwind after a busy day—listen to the ripples and let every worry float away. 🌅',
            'Tomorrow at dusk I will bring honey carrots and we can catch the breeze together!',
          ],
        },
      ],
      farewellCloud: 'Breezy dusk by the pier! 🌅',
    },
    {
      opening: [
        'I tested my ear-helicopter flying (F) earlier, and because my ears are so big they cooled the whole sunny plaza like a jumbo AC! 🌪️',
        'Snowy and Say my name stood underneath waving their paws and cheering for the breeze!',
      ],
      openingVariants: [
        [
          'It takes serious ear-power to lift all this extra fluff when I fire up my ear-helicopter! ✈️',
          'I hovered past Snowy and fluffed up their white fur, and Say my name immediately hired me as a standing fan!',
        ],
        [
          'Feel that lovely breeze across the plaza earlier? Not the weather—that was me practicing ear-helicopter! 😂',
          'I can hover for a full three seconds now! One step closer to ace pilot status!',
        ],
      ],
      choices: [
        {
          label: 'We are hiring you as our summer fan!',
          reply: [
            'Deal! Very fair rates: one toasted marshmallow per ten minutes of cool breeze! ☁️',
            'Choose from low, medium, or "Giant B Turbo Spin"!',
          ],
        },
        {
          label: 'How does the village look from up there?',
          reply: [
            'Like a tiny toy model! Even Muzui looks like a single little flower petal from above! ✨',
            'Though when I land, my ears have to flop flat and rest for ten whole minutes.',
          ],
        },
      ],
      farewellCloud: 'Giant B AC ready to spin! ✈️',
    },
    {
      opening: [
        'I stopped by Noel’s Christmas gift stall for a super-soft cushion for my office chair, and tried wrapping a gift myself! 🎁',
        'My giant paws are a bit clumsy—before the paper was folded, the whole roll of tape was stuck to my coat fur! 😂',
      ],
      openingVariants: [
        [
          'Noel’s Christmas gift stall is a treasure trove! I spotted a cloud-thick seat pad and thought straight of my office chair. 🎁',
          'When I tried wrapping a box, every bow turned into a giant knot—Noel was laughing to tears!',
        ],
        [
          'Noel tried teaching me gift-wrapping earlier, and by the end my paws had more tape on them than the box! 😂',
          'Luckily Noel patiently peeled it off and gave me a gingerbread cookie to cheer me up!',
        ],
      ],
      choices: [
        {
          label: 'Just tie a giant bow around yourself!',
          reply: [
            'Ooh, now that is a brilliant idea! "The village’s biggest plushie gift"—anyone would jump for joy! 🎁',
            'We would probably need ten meters of ribbon to wrap around my tummy… I mean fluff!',
          ],
        },
        {
          label: 'Your office chair will be even comfier!',
          reply: [
            'Right? I am worried once I sit down I will never want to stand up for patrol again! 😂',
            'Swing by later and try it out—pure five-star cloud comfort!',
          ],
        },
      ],
      farewellCloud: 'No more tape on my fur! 🎁',
    },
    {
      opening: [
        'A cool breeze rolled in this afternoon, so Big B, Mini B, and I huddled in the NE cottage eating piping-hot BBQ sweet potatoes! 🍠',
        'I am not chubby, just extra fluffy—on breezy days sitting next to me is like plugging in a natural space heater!',
      ],
      openingVariants: [
        [
          'Saw the clouds turning cool earlier, so I grabbed roasted sweet potatoes from the SW campfire for Big B and Mini B in the NE cottage! 🍠',
          'Mini B curled up in my palm munching away and called me the village’s most eco-friendly hand warmer!',
        ],
        [
          'Breezy afternoons are made for chatting inside the NE cottage! Big B brewed warm drinks and shared half a sweet potato with me. 🏠',
          'Folks ask if my teal coat is warm enough—haha, I have a full layer of built-in plush fluff underneath!',
        ],
      ],
      choices: [
        {
          label: 'Save me a spot by Heater Giant B!',
          reply: [
            'Always! My left side is Mini B’s VIP perch, and there is plenty of cozy space on my right for you! 🏠',
            'Grab an extra sweet potato too—peeling them warm is the best part!',
          ],
        },
        {
          label: 'The NE cottage feels so warm and cozy!',
          reply: [
            'Totally! No matter how windy it gets outside, good friends and snacks make inside pure bliss. ✨',
            'Next rainy day we will host story time and I will tell Jedi Giant B adventures!',
          ],
        },
      ],
      farewellCloud: 'Natural heater open 24/7! 🏠',
    },
    {
      opening: [
        'I tried the swings at the north playground just to sway gently and watch the sunset, and the chains started creaking nonstop! 😂',
        'Muzui stared at me deadpan from beside the swing and said, "Giant B, the swing set is doing weightlifting."',
      ],
      openingVariants: [
        [
          'The north playground swings are a real challenge for me! Sleepy came to watch and the very first creak woke her right up! 😂',
          'So I kept my paws touching the ground and swayed slowly like an outdoor rocking chair.',
        ],
        [
          'Caught the afternoon breeze on the north playground swings with Muzui next to me—the height difference looked hilarious!',
          'I had to tuck my giant feet in so I would not accidentally kick a tuft of grass across the path. 🌿',
        ],
      ],
      choices: [
        {
          label: 'An outdoor rocking chair sounds nicer!',
          reply: [
            'Right? Safe, gentle on the chains, and perfect for chatting with everyone passing by! ✨',
            'Later I will ask Big B to check the bolts so the swing set stays happy and strong!',
          ],
        },
        {
          label: 'Muzui’s deadpan jokes always land!',
          reply: [
            'Delivering a punchline with zero expression is truly her superpower! 😂',
            'She did add that seeing me happy is worth it—she secretly looks out for all of us!',
          ],
        },
      ],
      farewellCloud: 'Gentle swaying is best! ✨',
    },
    {
      opening: [
        'In the sunny plaza earlier, Silly snuck up behind me for a playful shove to surprise me! 😂',
        'I did not budge an inch—instead Silly went "boing!" off my fluff like a bouncy castle and plopped right onto the grass!',
      ],
      openingVariants: [
        [
          'Haha, Silly challenged me to a playful shove, so I locked into my "Giant Fluff Stance" kung fu pose (K)!',
          'My fur is so springy that Silly bounced two steps backward on contact—I could not stop laughing! 😂',
        ],
        [
          'Want to know my strongest kung fu (K) move? "Soft Marshmallow Belly Defense"!',
          'Silly tried pushing me with all their might and said it felt like shoving a jumbo marshmallow!',
        ],
      ],
      choices: [
        {
          label: 'Let me try the Giant B bouncy castle!',
          reply: [
            'Bring it on! My stance is set and ready—guaranteed soft landing with zero bumps! 😂',
            'And if you bounce too far toward the duck pond, I will sprint right over to catch you!',
          ],
        },
        {
          label: 'Was Silly okay? Haha!',
          reply: [
            'Silly blinked on the grass for two seconds, then clapped and asked to line up three more times!',
            'I helped them up and brushed off the grass—truly the village’s funniest bundle of joy!',
          ],
        },
      ],
      farewellCloud: 'Soft marshmallow defense! 😂',
    },
    {
      opening: [
        'What a bright, clear morning! I hummed a tune while polishing the roof of the bright blue Toyota Aygo until it sparkled! ☀️',
        'Mini B and Big B are already packing BBQ sausages and marshmallows so we can feast while the weather is gorgeous!',
      ],
      openingVariants: [
        [
          'Morning! I was humming my original "Giant B Stroll Song" across the sunny plaza, checking on the bright blue Toyota Aygo and tour bus. 🎵',
          'The air feels so crisp today, and Mini B kept the beat right from my shoulder—ten-out-of-ten morning!',
        ],
        [
          'Big B and I woke up early to count today’s BBQ stash: sausages, butter corn, and marshmallows are all set! ☀️',
          'I even wiped the morning dew off the bright blue Toyota Aygo—seeing it shine gives me extra energy!',
        ],
      ],
      choices: [
        {
          label: 'How does your stroll song go?',
          reply: [
            '"Take a step, bounce along, go say hi to every friend~♪" Simple and catchy, right? 🎵',
            'Hum it with me while we walk and the whole village will catch the groove!',
          ],
        },
        {
          label: 'Save me the plumpest sausage tonight!',
          reply: [
            'You got it! Chef Giant B will grill it crispy outside, juicy inside, with honey carrots on the side! 🌭',
            'On a sunny day like this, we have to play until our hearts are full!',
          ],
        },
      ],
      farewellCloud: 'Sunny day, let us go! ☀️',
    },
  ],
  clover: [
    {
      opening: [
        'Heard Giant B envies small bunnies for fitting in the north playground pink slide. I tried it earlier—it is basically a VIP tunnel for me.',
        'My face stayed completely blank the whole way down, yet inside my head I was yelling "wheeee!" nonstop.',
      ],
      openingVariants: [
        [
          'The north playground pink slide was clearly engineered for 0.72 height. No getting stuck, and plenty of room to smooth my floral dress.',
          'At the bottom I stood up calmly, pretending I had just completed a very serious mission.',
        ],
        [
          '(Calmly dusts off skirt) I just rode the pink slide. Smoothness: ten. Breeze: gentle. Thrill: applauding inside my mind.',
          'The only scary part was climbing the ladder—it took twenty whole steps with my short legs.',
        ],
      ],
      choices: [
        {
          label: 'Try yelling "whee" out loud next time!',
          reply: [
            '…(Thinks seriously for two seconds) Fine. I will try whispering a tiny mosquito-sized "whee."',
            'For Muzui, that counts as an extreme burst of emotion.',
          ],
        },
        {
          label: 'Exclusive perks of being petite!',
          reply: [
            'Exactly. I cannot reach the top shelf, yet I can do a whole spin inside the slide. ✨',
            'Next time I see Giant B, I will describe the view inside in rich detail.',
          ],
        },
      ],
      farewellCloud: 'Yelling whee on the inside.',
    },
    {
      opening: [
        'I sat on the duck pond pier with Snowy and Floral earlier. My short legs dangled in midair nowhere near the water.',
        'Honestly that is ideal—my shoes stay dry, and I can watch the cloud reflections drift by in peace.',
      ],
      openingVariants: [
        [
          'I spotted an especially round ripple from the duck pond pier, and Floral asked what its name was.',
          'I named it "Loopie." It faded two seconds later, yet at least it lives on in my memory.',
        ],
        [
          'Afternoons on the duck pond pier are lovely. Snowy counted ducks while I counted how many times my reflection blinked.',
          'Turns out my deadpan face floating on ripples looks slightly like a peaceful square of tofu.',
        ],
      ],
      choices: [
        {
          label: 'Naming the ripple "Loopie" is so poetic!',
          reply: [
            'Thank you. Everything deserves a simple, nice name—wildflowers and ripples alike. 🌸',
            'If a tiny fish swims by later, I have already picked "Silvy."',
          ],
        },
        {
          label: 'Daydreaming here is peak luxury!',
          reply: [
            'A kindred spirit. No rushing, no decisions—just listening to the water is already enough.',
            'Want to sit for five more quiet minutes? I will not rush you.',
          ],
        },
      ],
      farewellCloud: 'Visiting Loopie at the pond.',
    },
    {
      opening: [
        'Besides marshmallows, the real stars of the SW BBQ campfire are roasted sweet potatoes and butter corn. I quietly supervised them earlier. 🍠',
        'Big B and Big B #2 watched me eat two huge sweet potatoes with a straight face—they looked way more shocked than me.',
      ],
      openingVariants: [
        [
          'Big B handed me half a sausage and some butter corn, asking if a tiny bunny could finish it all.',
          'I said nothing, silently cleared the whole plate in ten minutes, and calmly asked for honey carrots.',
        ],
        [
          '(Blinks contentedly) Just finished a steaming sweet potato by the SW campfire. My tummy feels like a tiny stove. 🍠',
          'Big B #2 thinks my stomach links to another dimension. Maybe true—one dedicated strictly to snacks.',
        ],
      ],
      choices: [
        {
          label: 'You are the secret food-eating champ!',
          reply: [
            'Shh, keep it quiet. If Giant B learns I out-ate him on sweet potatoes too, he will pout.',
            'Short legs just burn extra energy walking around, so I require extra fuel.',
          ],
        },
        {
          label: 'Pick the sweetest sweet potato for me?',
          reply: [
            'Sure. The secret is choosing one with a slightly charred skin and a honey aroma. 🍠',
            'Just blow on it first so you do not burn your tongue—I totally never did (okay, once).',
          ],
        },
      ],
      farewellCloud: 'Snack dimension standing by. 🍠',
    },
    {
      opening: [
        'I teamed up with Mini B and Poppy on one side of the north playground seesaw to see if three tiny bunnies could balance Giant B.',
        'Giant B had not even fully sat down before all three of us floated up in midair. Nice view, hard to get down.',
      ],
      openingVariants: [
        [
          'How many Giant Bs equal Muzui, Mini B, and Poppy combined on a seesaw?',
          'Earlier experiment proved: roughly zero point three Giant Bs. The breeze up top was lovely though.',
        ],
        [
          '(Calmly) I just hovered at the very peak of the seesaw for two whole minutes. Mini B waved happily; Poppy hugged her handbag.',
          'I used the time to count every dandelion in the park. Very productive.',
        ],
      ],
      choices: [
        {
          label: 'Add me to your side next time!',
          reply: [
            'Deal. By my calculations, adding you should lift Giant B about two centimeters off the ground. ✨',
            'Then we can celebrate the historic victory of the Tiny Bunny Alliance.',
          ],
        },
        {
          label: 'Spot Blueberry and Egg Yolk from up high?',
          reply: [
            'Yes. They were swaying softly by the grass as if waving hello to me. 🌸',
            'I returned a dignified deadpan nod right back from midair.',
          ],
        },
      ],
      farewellCloud: 'Tiny Alliance never gives up.',
    },
    {
      opening: [
        'Velvet and ROSE got curious about what fashion secrets I keep inside my linen vest pockets.',
        'I pulled out three pressed clovers, one smooth pebble, and half a petal—and they called it "vintage cottagecore."',
      ],
      openingVariants: [
        [
          'Humming quietly by the SE cottage this afternoon, Velvet and ROSE praised my linen vest and floral dress combo.',
          'Honestly I just love the two deep pockets for stashing tiny treasures I find on walks.',
        ],
        [
          '(Pats vest pocket) Sorted my collection outside the SE cottage earlier. ROSE even showed me where to tuck a flower on my collar.',
          'My face is still totally calm, yet inside I feel like the trendiest artsy bunny in town.',
        ],
      ],
      choices: [
        {
          label: 'May I have one of your clovers?',
          reply: [
            'Yes. Found this one behind the cottage this morning—wishing you good luck today. 🍀',
            'Keep it tucked safe so the breeze does not carry it off.',
          ],
        },
        {
          label: 'Your vest is a magic treasure pouch!',
          reply: [
            'Indeed. No gadgets inside, yet always a tiny pebble and a piece of good mood. ✨',
            'Occasionally I also discover a dried petal from last week at the bottom.',
          ],
        },
      ],
      farewellCloud: 'Pockets full of tiny joys. 🍀',
    },
    {
      opening: [
        'I climbed into the driver’s seat of the bright blue Toyota Aygo to test it—my eyes barely cleared the top of the steering wheel. 🚗',
        'Bride B and Groom B waved down from the tour bus, thinking the blue car had suddenly turned self-driving.',
      ],
      openingVariants: [
        [
          '(Takes careful notes) Requirements for Muzui to drive the bright blue Toyota Aygo: at least four thick cushions and pedal extenders.',
          'Groom B spotted me peeking over the windshield from the tour bus and immediately laughed and snapped a photo.',
        ],
        [
          'The bright blue Toyota Aygo is the color of a clear sky—I adore it. Though I mostly just enjoy how roomy the seat feels. 🚗',
          'Bride B offered to ride the upper deck of the tour bus with me so I can see the whole village without cushions.',
        ],
      ],
      choices: [
        {
          label: 'I will be your personal chauffeur!',
          reply: [
            'Accepted. Please keep the speed at five kilometers per hour so I can admire the roadside flowers. 🌸',
            'If I spot a four-leaf clover, I will gently tap your shoulder to pull over.',
          ],
        },
        {
          label: 'A "self-driving" Aygo sounds hilarious!',
          reply: [
            'Only the very tips of my ears poked out, so from afar the car just looked like it had bunny-ear antennas.',
            'Kinda stylish though—probably gets crystal-clear radio reception.',
          ],
        },
      ],
      farewellCloud: 'Ear antennas receiving fine. 🚗',
    },
    {
      opening: [
        'When the street lamps flicker on at night, strolling the path is my favorite moment—the light stretches my shadow super long. 💡',
        'Watching my shadow on the ground, I finally know what Giant B’s 1.28 height feels like. Very majestic.',
      ],
      openingVariants: [
        [
          'Walked under a street lamp tonight and saw my shadow almost reach a tree, so I stopped and waved three times.',
          'Also passed Phantom Thief Sleepy tiptoeing with a flashlight; I gave her a calm nod and kept strolling.',
        ],
        [
          'Rabbit Kingdom is so hushed at night, with warm golden street lamps glowing beside every cottage. 💡',
          'I love standing beneath a lamp post, watching myself turn from a tiny bunny into a towering shadow giant.',
        ],
      ],
      choices: [
        {
          label: 'Your shadow is taller than Giant B!',
          reply: [
            'Yes. This is my night-only secret form: "Super Long-Legged Muzui." ✨',
            'It vanishes the moment the sun rises, so I treasure every evening minute.',
          ],
        },
        {
          label: 'Call me next time for an evening stroll!',
          reply: [
            'Okay. Two long shadows walking side by side will look even livelier. 💡',
            'We can also count how many street lamps are lit across the whole village.',
          ],
        },
      ],
      farewellCloud: 'Long-legged Muzui tonight. 💡',
    },
    {
      opening: [
        'Earlier I sat right inside the basket of the flower-basket bike while Silly and Say my name took turns pushing me slowly around. 🚲',
        'I felt like a royal potted plant on wheels, waving to Blueberry and Egg Yolk from up high.',
      ],
      openingVariants: [
        [
          'Turns out being the navigator in the front flower basket is super comfy—zero effort for my short legs.',
          'Say my name called the turns, and whenever Silly pushed too fast I simply said "slower" for instant brakes.',
        ],
        [
          '(Nods happily) The flower basket fits me snugly, with just enough room left for a bunch of daisies. 🚲',
          'Rolling past the meadow, Blueberry and Egg Yolk must have been impressed by my first-class ride.',
        ],
      ],
      choices: [
        {
          label: 'Cutest mobile potted plant ever!',
          reply: [
            'Much obliged. I only need sunshine, a gentle breeze, and occasional toasted marshmallows to bloom. 🌸',
            'No watering please—I prefer keeping my linen vest dry.',
          ],
        },
        {
          label: 'Where to next, Captain Navigator?',
          reply: [
            'Head southwest to inspect if fresh roasted sweet potatoes are ready by the BBQ campfire.',
            'Then a slow detour to the duck pond pier for a breeze will be perfection.',
          ],
        },
      ],
      farewellCloud: 'First-class basket departing. 🚲',
    },
    {
      opening: [
        'I was practicing kung fu (K) in the sunny plaza, and White and Brown Chubby-Legs watched in awe asking what secret martial art it was.',
        'I was literally just standing still and blinking once every ten seconds—they thought it was "Stone Statue Style."',
      ],
      openingVariants: [
        [
          'White Chubby-Legs seriously asked how I hold such grandmaster poise without even flinching in the breeze.',
          'I did not have the heart to admit I was deep in thought choosing between honey carrots and butter corn.',
        ],
        [
          'Brown Chubby-Legs tried copying my kung fu (K) pose and stood daydreaming in the grass with me for five whole minutes.',
          'Then they whispered, "So stillness is true strength!" I chose not to spoil the beautiful misunderstanding.',
        ],
      ],
      choices: [
        {
          label: 'Master Muzui, take me as your student!',
          reply: [
            'Lesson one: find a sunny spot, stand still, and think of absolutely nothing.',
            'If you get hungry while standing there, congratulations—you graduate early to go eat. ✨',
          ],
        },
        {
          label: 'Slow living really is a master art!',
          reply: [
            'Indeed. When everyone zooms around, pausing to admire a single flower takes the most skill.',
            '(Gives a calm martial-arts bow) Much appreciated.',
          ],
        },
      ],
      farewellCloud: 'Still mind, full tummy.',
    },
    {
      opening: [
        'A lovely autumn breeze blew this morning, and Silly gave me a playful shove passing by.',
        'With my low center of gravity I just tilted back like a roly-poly toy and popped right up—Noel laughed and handed me a mini ribbon. 🎀',
      ],
      openingVariants: [
        [
          'Small bunnies have a hidden perk: low center of gravity. One playful shove earlier and I did not even step back.',
          'Noel tied a tiny plaid ribbon from the gift stall onto my linen vest as the "Roly-Poly Champion Award." 🎀',
        ],
        [
          'Does today’s breeze smell like changing seasons to you? The rustling grass sounds so soothing. 🍂',
          'Silly worried I might tumble, yet I stand steadier than tall folks—as long as it is not a typhoon.',
        ],
      ],
      choices: [
        {
          label: 'Roly-poly Muzui never falls over!',
          reply: [
            'Correct. My secret weapon is two tiny feet planted firmly in the clover.',
            'Next time you feel tired, you can lean on me—though you may have to crouch a bit.',
          ],
        },
        {
          label: 'That mini ribbon matches you so well!',
          reply: [
            'Thank you and Noel for the great taste. Doing tiny happy spins inside my head right now. 🎀',
            'I will keep this ribbon all the way into winter.',
          ],
        },
      ],
      farewellCloud: 'Low center, super steady. 🎀',
    },
  ],
  bluebell: [
    {
      opening: [
        'Mmm… sitting by the SW BBQ campfire roasting a marshmallow felt so warm and cozy I almost closed my eyes… 💤',
        'Luckily Giant B and Big B rescued my marshmallow before it turned into charcoal, and waved a honey carrot under my nose…',
      ],
      openingVariants: [
        [
          '(Rubs eyes) The crackling firewood at the SW campfire is so hypnotic… I held my skewer and started nodding along… 🔥',
          'Giant B thought I was nodding to praise his sweet potatoes, when really I was nodding off…',
        ],
        [
          'Smells like toasted marshmallow and butter corn… pure bliss… if only we could put a bed right next to the campfire… 💤',
          'Big B said no because too close to the fire might toast my red gingham scarf… fair point…',
        ],
      ],
      choices: [
        {
          label: 'I will toast yours; you just eat!',
          reply: [
            'Mmm… you really are the kindest friend in the village… opening my mouth already… 💤',
            'Lightly crisp outside, fluffy like a pillow inside please… thank you…',
          ],
        },
        {
          label: 'Head back to the west cottage after eating!',
          reply: [
            'Mm-hm… one last bite of honey carrot and I will slowly drift home…',
            'Tomorrow I will recharge—at least to 20%—and join the BBQ again…',
          ],
        },
      ],
      farewellCloud: 'Marshmallows feel like pillows… 💤',
    },
    {
      opening: [
        'I just realized the north playground trampoline is actually a jumbo "automatic cradle mattress"…',
        'I lay flat in the middle while Mini B and Silly bounced gently beside me—rocking up and down nearly sent me straight to dreamland… 💤',
      ],
      openingVariants: [
        [
          'Yawn… lying on the north playground trampoline watching clouds drift by made me feel like a soft puff of cotton… ☁️',
          'As long as Silly does not launch me into orbit, comfort ranks second in the village… right behind my own bed…',
        ],
        [
          '(Drowsily) Mini B asked why I was not jumping on the trampoline—I said I practice "static bouncing," letting the breeze rock me…',
          'They were so sweet, tiptoeing gently and even shooing away a passing bug…',
        ],
      ],
      choices: [
        {
          label: 'I will bounce softly to rock you!',
          reply: [
            'Yes please… breeze setting only, not rocket-launch setting… 💤',
            'If I fall asleep, please pull my red gingham scarf up over my tummy…',
          ],
        },
        {
          label: 'Watch out if Giant B steps on it!',
          reply: [
            'Ooh… if Giant B steps on, I will become a shooting star straight to the moon for a nap… 🚀',
            'He is so thoughtful though, he will probably jump a few steps away… maybe…',
          ],
        },
      ],
      farewellCloud: 'Trampoline cradle is so cozy… 💤',
    },
    {
      opening: [
        'Shh… do not tell anyone… I snuck into the west Boxing Gym ring earlier because the mat feels like a thick mattress…',
        'That long punching bag even looks like a giant bolster pillow… White and Brown Chubby-Legs saw me leaning on it and tiptoed right past… 🥊',
      ],
      openingVariants: [
        [
          '(Whispers) The west Boxing Gym ring has ropes on all four sides, so you can never roll out of bed… such thoughtful design… 💤',
          'Brown Chubby-Legs wanted to spar, saw my battery at 15%, and declared today "Silent Stretching Day"…',
        ],
        [
          'Rested my eyes against the punching bag earlier—firmer than my west cottage pillow, yet super tall and steady…',
          'White Chubby-Legs even turned the gym fan down before leaving… everyone here is so nice…',
        ],
      ],
      choices: [
        {
          label: 'The Chubby-Legs are total softies!',
          reply: [
            'They really are… loud when punching bags, super gentle in their hearts…',
            'Tomorrow I will gift them each a sleep mask to say thanks for lending the ring… 💤',
          ],
        },
        {
          label: 'I will check the gym when finding you!',
          reply: [
            'Hehe… you uncovered my secret nap hideout…',
            'Just do not ring the boxing bell—one "ding!" and I will jump a foot high…',
          ],
        },
      ],
      farewellCloud: 'Ring bolster is not bad… 🥊',
    },
    {
      opening: [
        'Bride B and Groom B were rehearsing vows under the east Wedding Chapel floral arch and asked me to hold the camera… 📸',
        'They struck their loveliest pose, I counted to "three"… let out a huge yawn, and snapped a slightly tilted romantic shot…',
      ],
      openingVariants: [
        [
          'The red carpet at the east Wedding Chapel is so soft I nearly entered power-saving mode standing up with the camera… 💤',
          'Thankfully Bride B was sweet and called my photo a "dreamy soft-focus filter"…',
        ],
        [
          'Groom B asked at the chapel, "Sleepy, will you be our chief wedding photographer?"',
          'I said I do… as long as I get a ten-minute bench nap after every three photos… 📸',
        ],
      ],
      choices: [
        {
          label: 'Dreamy soft-focus sounds extra romantic!',
          reply: [
            'Mm… that is an exclusive special effect only unlocked at 15% battery… ✨',
            'Anytime you want a dreamy shot, call me—guaranteed gentle vibes…',
          ],
        },
        {
          label: 'Dozing off standing up takes real skill!',
          reply: [
            'Years of quiet practice in the west cottage… though a chair nearby is still safer…',
            'Right after the photos I am definitely sitting by the edge of the red carpet… 💤',
          ],
        },
      ],
      farewellCloud: 'One, two, three… yawn… 📸',
    },
    {
      opening: [
        'This afternoon I hopped onto the open-top tour bus upper deck—the breeze was so gentle I named it the "Mobile Nap Express"… 🚌',
        'ROSE and Velvet chatted softly about outfits up front, and Poppy pulled a plush sleep mask out of her handbag for me…',
      ],
      openingVariants: [
        [
          '(Tugs scarf tighter) Riding the tour bus saves so much energy—you see the whole village without taking a single step… 💤',
          'Though after the first turn I mostly watched the inside of my eyelids… Poppy even remembered my stop…',
        ],
        [
          'ROSE said wearing a sleep mask on the tour bus upper deck made me look like I was on a luxury vacation… 🚌',
          'Velvet hummed a soft tune nearby that put me to sleep faster than my own pillow…',
        ],
      ],
      choices: [
        {
          label: 'Poppy’s handbag truly holds everything!',
          reply: [
            'Right? Sleep mask, mints, tiny comb—all there… next time I will ask for a folding pillow… 💤',
            'If she has one, I am buying a yearly pass for the tour bus…',
          ],
        },
        {
          label: 'Do not stay on past nightfall!',
          reply: [
            'No worries… if I ride till night, I can turn straight into Phantom Thief Sleepy from the top deck… 🔦',
            'Still, my west cottage bed is best—I will hop off at the plaza…',
          ],
        },
      ],
      farewellCloud: 'Next stop, Dreamland Station… 🚌',
    },
    {
      opening: [
        'This morning I felt super ambitious and planned to drive the bright blue Toyota Aygo to grab breakfast for everyone… 🚗',
        'Then I sat in the warm, soft seat and my battery froze at 15%… Floral and Snowy smiled and waved me back for a second nap…',
      ],
      openingVariants: [
        [
          'Morning… (Stares blankly ahead) The AC in the bright blue Toyota Aygo is so comfy—perfect for zoning out for half an hour… 💤',
          'Snowy tapped the window thinking I forgot how to start the car; really I forgot what day of the week it was…',
        ],
        [
          'Floral said seeing a half-asleep bunny tucked inside the bright blue car makes the whole morning feel soothing… 🚗',
          'So I updated today’s mission to "park safely and wander back to the west cottage"…',
        ],
      ],
      choices: [
        {
          label: 'Never drive sleepy—go rest up!',
          reply: [
            'Roger… safety first, naps second… okay actually naps are also first… 💤',
            'Drive me around when you are free—I will keep the beat from the passenger seat… and yawn…',
          ],
        },
        {
          label: 'I will leave breakfast at your door!',
          reply: [
            'Mmm… are you a little angel… a warm muffin would be wonderful… ✨',
            'I will say thank you ten whole times in my dreams…',
          ],
        },
      ],
      farewellCloud: 'Pausing driving for a nap… 🚗',
    },
    {
      opening: [
        'I visited Noel’s Christmas gift stall to write my wish list… item one is "a pillow that stays cool on both sides forever"… 🎁',
        'Item two is a mini blanket for Muzui, and item three is spare flashlight batteries for Phantom Thief mode… 🔦',
      ],
      openingVariants: [
        [
          '(Yawns) Noel knows me so well that the moment I walked up, a wish-list card and pen were already waiting…',
          'Noel laughed that three years in a row my wishes are pillows, blankets, and batteries… well, they are essentials… 💤',
        ],
        [
          'Noel showed me a tiny soft quilt that made me picture Muzui rolled up like a cozy little spring roll… 🎁',
          'As for me, my red gingham scarf keeps me warm—though one extra pillow never hurts…',
        ],
      ],
      choices: [
        {
          label: 'So sweet to think of Muzui too!',
          reply: [
            'She walks so slowly and rarely complains, so I worry the breeze might chill her… 💤',
            'If I could, I would tuck all eighteen bunnies in at bedtime every night…',
          ],
        },
        {
          label: 'Cannot patrol without flashlight batteries!',
          reply: [
            'Without batteries… I would have to rely on my glowing eyes… wait, mine are half-closed so they do not glow… 🔦',
            'So spares are crucial—Noel promised to pick the longest-lasting ones…',
          ],
        },
      ],
      farewellCloud: 'Wishing for a cool pillow… 🎁',
    },
    {
      opening: [
        'I discovered the north playground pink slide is not just a toy—it is an ultra-efficient "battery-saving stair shortcut"…',
        'Zero steps needed, just one smooth "whoosh" to the bottom! Say my name and Big B #2 clapped for my creative laziness…',
      ],
      openingVariants: [
        [
          '(Nods seriously) By my exact math, walking down the stairs costs 2% battery; taking the pink slide costs 0.1%… 💤',
          'Big B #2 said that leaves me enough energy to watch the ducks swim for three extra minutes…',
        ],
        [
          'After sliding down, Say my name asked if I wanted to try the seesaw or spinner next…',
          'I said the spinner makes me dizzy, and dizzy makes me sleepy—wait, that actually matches my goal…',
        ],
      ],
      choices: [
        {
          label: 'True master of saving battery!',
          reply: [
            'Thank you… every 1% counts, best spent on snacks and chatting with friends… 💤',
            '(Smiles) Chatting with you is always worth the battery…',
          ],
        },
        {
          label: 'Please do not nap on the spinner!',
          reply: [
            'Do not worry… I would probably fall asleep on the grass before climbing on…',
            'If you ever see me spinning gently, please hit the brakes for me…',
          ],
        },
      ],
      farewellCloud: 'Saved 2% battery today… 💤',
    },
    {
      opening: [
        'As dusk turns to night and the street lamps glow on one by one, I lean against the parked flower-basket bike listening to the breeze… 🌙',
        'I check the three grey dots on my sky-blue felt tunic and wrap my red gingham scarf tight… such a peaceful hour…',
      ],
      openingVariants: [
        [
          '(Soft sigh) The evening breeze feels cool, and tiny crickets chirp in the grass like nature playing a lullaby… 🚲',
          'Leaning by the flower-basket bike with that faint floral scent, I could stay here until the stars appear…',
        ],
        [
          'Once the street lamps shine, Phantom Thief Sleepy duty begins soon… just let me rest five minutes by the flower-basket bike first… 🌙',
          'Wrapping my red gingham scarf tight feels like carrying half of my west cottage blanket wherever I go…',
        ],
      ],
      choices: [
        {
          label: 'This dusk breeze is the best lullaby!',
          reply: [
            'Yes… the sky fades from warm orange to deep blue, almost too pretty to close my eyes… ✨',
            'Though "not wanting to" and "staying awake" are different things… five more minutes…',
          ],
        },
        {
          label: 'Stay cozy on tonight’s patrol!',
          reply: [
            'Mm… three grey dots checked, scarf snug, flashlight charged… ready to sneak out… 🔦',
            'If you spot me under a street lamp, whisper goodnight softly…',
          ],
        },
      ],
      farewellCloud: 'Dusk breeze lullaby… 🌙',
    },
    {
      opening: [
        'This morning I took my tiny notebook on a serious "cottage pillow softness audit," visiting both the NE and SE cottages… 📋💤',
        'Verdict: both are super warm and cozy, yet the champion is still my west cottage bed—a full 100 out of 100…',
      ],
      openingVariants: [
        [
          '(Flips notebook) NE cottage: sunlight 90, pillow 92, bonus 3 points for Giant B’s sweet potato aroma…',
          'SE cottage: quietness 95, pillow 93, lovely dried-flower scent left by Muzui… 🏠',
        ],
        [
          'Do not worry, I am not moving out—just making sure every bunny has a cozy pillow for the night… 💤',
          'Still, comparing them made me instantly miss the exact bunny-shaped dent in my west cottage mattress…',
        ],
      ],
      choices: [
        {
          label: 'West cottage is always your #1 base!',
          reply: [
            'Yes… only your own bed has that instant power-off "I am home" magic… 🏠💤',
            'Drop by the west cottage anytime—I saved the softest cushion for you…',
          ],
        },
        {
          label: 'Time to re-test the champion bed?',
          reply: [
            'Naturally… as a pro reviewer, I must test it eight to twelve hours daily for accuracy…',
            'Off to fulfill my sacred sleep duty now… goodnight… (even if it is still daytime)…',
          ],
        },
      ],
      farewellCloud: 'West cottage bed: 100/100… 🏠',
    },
  ],
};

export const BATCH4_LINES_ZH: Record<string, string[]> = {
  barnaby: [
    '大腳印踩落草地好似印章～',
    '巨B毛毛軟過羽絨被！',
    '兩粒木鈕擦到閃令令✨',
    '晨早伸個大懶腰先☀️',
    '辦公椅今日有冇掛住我？',
    '巨B幫大家擋住大風💨',
    '行過水塘啲水波都震一震😂',
    '今晚光劍要充定電先⚡',
    '吊頸兔企我鞋頭啱啱好！',
    '聞到BBQ燒腸仔味啦🌭',
    '大隻兔仔跳起最震撼！',
    '巴士後座預留咗俾巨B🚌',
    '藍外套襯陽光幾精神～',
    '邊個要坐巨B膊頭睇風景？',
    '巨型抱抱暖過十個暖包！',
    '踩單車我應該會壓扁架車😂',
    '黃昏散步最啱巨B節奏🌇',
    '拳館個擂台夠唔夠我企？',
    '毛多唔係罪，係福氣！',
    '巨B巡視廣場一切正常👍',
    '食完蜜糖紅蘿蔔有力氣🥕',
    '張辦公椅先係終極寶座👑',
    '頭先聽見ROSE喺度哼歌♪',
    '大B泊車技術真係一流🅿️',
    '唔好推巨B，我穩如泰山！',
    '開耳仔直升機耗電量好高🚁',
    '睇見大家開心我就滿足😊',
    '聖誕攤燈飾照到我好暖🎄',
    '夜晚巡邏記得帶光劍⚡',
    '木咀兔食棉花糖好快手🍡',
    '大腳掌行路特別有安全感',
    '下午茶食條烤番薯先🍠',
    '訓覺兔唔好靠住我瞓着💤',
    '婚禮大合照我企最後排📸',
    '今日草地軟到似地毯🌿',
    '巨B笑聲響徹成條村！',
    '兩粒大木鈕永不過時～',
    '幫大家睇實有冇車衝過嚟🚗',
    '偶爾都要跳上彈床試下！',
    '吹住微風曬肚腩最寫意☀️',
    '邊個想同巨B比腕力？💪',
    '行完一圈廣場當做熱身！',
    '毛茸茸先至係真正實力✨',
    '巨B隨時準備好出動！',
  ],
  clover: [
    '（淡淡定望住朵小花🌸）',
    '阿藍今日開得好精神～',
    '阿蛋黃曬到金黃色☀️',
    '腳仔短短但步步踏實！',
    '木咀外表下藏住小劇場✨',
    '食五串棉花糖輕輕鬆鬆🍡',
    '麻布背心透氣又舒服～',
    '行三步停一停睇風景🌿',
    '碎花裙同草地最合拍！',
    '唔使急，慢慢行總會到～',
    '企喺巨B隔離好有安全感',
    '粉紅滑梯瀡落嚟好順滑🛝',
    '今日又幫兩朵花改咗名！',
    '靜靜地聽風聲都好幸福🍃',
    '對腳短先唔會絆倒自己～',
    'BBQ牛油粟米都好好食🌽',
    '（面無表情但心入面跳舞）',
    '白雲好似一團軟棉花☁️',
    '小屋門口坐一陣好寫意🏠',
    '水塘啲鴨仔游得好悠閒🦆',
    '千秋離地五厘米最安全！',
    '唔好睇我細粒，胃口好大😋',
    '今日天氣適合發呆半個鐘',
    '碎花裙轉個小圈都好靚✨',
    '聞到青草味心情即刻好🌿',
    '吊頸兔比我仲細粒一截！',
    '慢活先係兔生最高境界～',
    '睇住大家跑我都覺得開心',
    '今朝幫阿藍澆咗點露水💧',
    '細兔仔食嘢最唔浪費！',
    '夜晚燈籠照到草地好暖✨',
    '木咀係我嘅招牌氣質😐',
    '坐喺巴士靠窗位睇風景🚌',
    '聽講婚禮蛋糕有士多啤梨🍓',
    '對腳仔酸咗要歇三分鐘～',
    '每一朵野花都有自己名字🌼',
    '唔怕行得慢，最怕唔欣賞',
    '燒番薯暖笠笠好適合我🍠',
    '（輕輕點頭表示好開心）',
    '麻布背心配碎花永恆經典',
    '草地微風吹起耳仔好爽～',
    '今日又係平靜治癒嘅一日',
    '行過聖誕攤順便許個願🎄',
    '慢吞吞小兔繼續散步🌸',
  ],
  bluebell: [
    '電量剩返 12%…急需床位💤',
    '紅格仔巾一拉即變被仔！',
    '西邊小屋張床最懂我🛏️',
    '行五步就想攤低唞下…',
    '唔好推我，雷神會生氣⚡',
    '今日午睡目標：三個鐘💤',
    '哈欠…太陽曬到眼皮重☀️',
    '夢入面有座紅蘿蔔山🥕',
    '三粒灰鈕係睡衣標配～',
    '有牛油粟米先肯起身🌽',
    '蠢蠢唔好搖醒我住…',
    '夜晚先係怪盜主場😈🔦',
    '草地軟綿綿當床褥都得🌿',
    '巴士後座搖搖下好好瞓🚌',
    '大B件心心冷衫好軟好好挨❤️',
    '省電模式啟動中…勿擾💤',
    '瞓醒一覺又係一條好兔！',
    '（企喺度差啲合埋眼）',
    '紅格仔巾暖笠笠唔捨得除',
    '夢見自己變咗軟綿綿雲朵☁️',
    '今日行程：瞓、食、再瞓',
    '聞到BBQ香味醒返一半🔥',
    '西邊小屋門牌應該寫我名🏠',
    '怪盜訓覺夜晚先會出動🔦',
    '數到三隻紅蘿蔔就瞓着…',
    '唔好問幾點，永遠係睡覺時間',
    '條天空藍衫着落似睡衣～',
    '如果床會自己行過嚟就好🛏️',
    '曬住太陽打瞌睡最治癒☀️',
    '夜晚唔好俾絕地巨B見到💦',
    '彈床太醒神，跳兩下就夠',
    '午睡評測今日繼續進行📋',
    '聽住鴨仔叫好似催眠曲🦆',
    '再瞓十分鐘就去公園…掛',
    '棉花糖軟到好似小枕頭🍡',
    '（打咗個超級大哈欠）',
    '全村最懂享受睡眠嘅兔💤',
    '行路合埋眼係高難度技😂',
    '聖誕攤燈光暖到令人眼瞓🎄',
    '只要有紅格仔巾就唔怕凍',
    '食飽BBQ即刻返屋企補眠',
    '夢入面連滑梯都係枕頭做',
    '唔好嘈醒西邊小屋住客🤫',
    'zZz…陣間見啦朋友仔…💤',
  ],
};

export const BATCH4_LINES_EN: Record<string, string[]> = {
  barnaby: [
    'Big paw prints on the grass like stamps~',
    'Giant B fluff is softer than a duvet!',
    'Polished both big wooden buttons bright ✨',
    'Big morning stretch in the sunny plaza ☀️',
    'Wonder if my office chair misses me?',
    'Giant B makes the best village windbreak 💨',
    'Even the pond ripples when I hop by 😂',
    'Charging my lightsaber for night patrol ⚡',
    'Mini B fits right on top of my paw!',
    'I smell sizzling sausages at the BBQ 🌭',
    'Biggest bunny hops shake the meadow!',
    'Back row of the tour bus is reserved 🚌',
    'Teal coat shines in the afternoon sun~',
    'Anyone want a shoulder-ride view today?',
    'One giant hug warms better than heaters!',
    'Pretty sure I would flatten the bicycle 😂',
    'Dusk strolls match Giant B’s chill pace 🌇',
    'Does the boxing ring even fit my paws?',
    'Extra fluff is a blessing, not chub!',
    'Plaza patrol complete—all bunnies happy 👍',
    'Honey carrots give me mega jump power 🥕',
    'That office chair is still my throne 👑',
    'Heard ROSE humming a new song earlier ♪',
    'Big B’s valet parking skills are elite 🅿️',
    'Try shoving Giant B—I am rock-solid!',
    'Ear helicopter takes turbo battery power 🚁',
    'Seeing everyone smile makes my whole day 😊',
    'Christmas stall lights feel extra cozy 🎄',
    'Never forget the lightsaber after dark ⚡',
    'Muzui eats marshmallows faster than me 🍡',
    'Big paws mean steady meadow balance!',
    'Roasted sweet potato for afternoon tea 🍠',
    'Sleepy, don’t nap on my shoulder again 💤',
    'Standing in back for the wedding photo 📸',
    'Meadow grass feels like a plush carpet 🌿',
    'Giant B ready to patrol the kingdom!',
  ],
  clover: [
    '(calmly admiring a tiny wildflower 🌸)',
    'Blueberry looks extra bright today~',
    'Egg Yolk is glowing in the sunshine ☀️',
    'Short little paws, steady little steps!',
    'Deadpan face, huge storybook imagination ✨',
    'Five marshmallow skewers? Easy work 🍡',
    'Linen vest feels breezy and super comfy~',
    'Three hops forward, pause to enjoy 🌿',
    'Floral dress blends right into the meadow!',
    'No rush at all—slow paws still arrive~',
    'Standing by Giant B feels extra safe!',
    'Zooming down the pink slide is so smooth 🛝',
    'Named two brand-new flowers this morning!',
    'Listening to the soft breeze is pure joy 🍃',
    'Short legs mean I practically never trip~',
    'BBQ butter corn is a close second fave 🌽',
    '(deadpan outside, happy dancing inside)',
    'Fluffy clouds look like soft cotton ☁️',
    'Resting on the cottage porch feels cozy 🏠',
    'Pond ducks glide around so peacefully 🦆',
    'Five centimeters on the swing is plenty!',
    'Tiny bunny, unexpectedly huge appetite 😋',
    'Perfect sunny weather for zoning out~',
    'Even a tiny twirl makes my dress bloom ✨',
    'Fresh meadow grass lifts my mood fast 🌿',
    'Mini B is somehow even tinier than me!',
    'Slow living is true bunny philosophy~',
    'Watching everyone zoom around is lovely!',
    'Tucked morning dew beside Blueberry 💧',
    'Small bunnies savor every single snack!',
    'Warm street lamps make dusk so cozy ✨',
    'Deadpan charm is my signature look 😐',
    'Window seat on the tour bus, please 🚌',
    'Heard the wedding cake has strawberries 🍓',
    'Tiny legs need a three-minute break~',
    'Every wildflower deserves a cute name 🌼',
  ],
  bluebell: [
    'Battery at 12%... urgently need a bed 💤',
    'One tug turns my scarf into a blanket!',
    'West cottage bed understands my soul 🛏️',
    'Five whole steps—time to lie down...',
    'Don’t shove me or Thor wakes up ⚡',
    'Today’s nap goal: three cozy hours 💤',
    '*yawn* Sunshine makes eyelids heavy ☀️',
    'Dreamed of a giant carrot mountain 🥕',
    'Three grey dots = ultimate sleepwear~',
    'Only waking up for warm butter corn 🌽',
    'Silly, please don’t shake me awake...',
    'Nighttime is Phantom Thief time 😈🔦',
    'Soft meadow grass works as a mattress 🌿',
    'Tour bus back seat rocks me to sleep 🚌',
    'Big B’s heart sweater is extra cozy ❤️',
    'Power-saving mode active... do not wake 💤',
    'One solid nap makes me brand new!',
    '(nearly dozing off while standing up)',
    'Red gingham scarf stays on all day!',
    'Dreamed I floated as a fluffy cloud ☁️',
    'Schedule today: nap, snack, nap again.',
    'BBQ scent woke me up halfway 🔥',
    'West cottage should have my nameplate 🏠',
    'Phantom Thief Sleepy strikes at dusk 🔦',
    'Count three carrots and I’m out cold...',
    'What time is it? Always bedtime~',
    'Sky-blue tunic feels just like pajamas!',
    'Wish the cottage bed walked over to me 🛏️',
    'Sunny grass naps hit completely different ☀️',
    'Gotta dodge Jedi Giant B tonight 💦',
    'Two trampoline bounces—too awake now!',
    'Continuing official village nap reviews 📋',
    'Duck quacks make a lovely lullaby 🦆',
    'Ten more minutes, then maybe the park...',
    'Marshmallows look like mini pillows 🍡',
    'zZz... catch you after my nap... 💤',
  ],
};
