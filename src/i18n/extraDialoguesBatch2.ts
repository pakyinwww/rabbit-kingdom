import type { DialogueScript } from './dialogues';

export const BATCH2_DIALOGUES_ZH: Record<string, DialogueScript[]> = {
  bean: [
    {
      opening: [
        '頭先我去北面遊樂場跳彈床，點知一腳踩落去差啲彈咗上雲層！！',
        '我仲喺半空同開緊耳仔直升機嘅白雪雪兔揮手打招呼呀！',
      ],
      openingVariants: [
        [
          '喂喂，北面嗰張彈床根本係我專屬嘅火箭發射台！',
          '我咁輕，跳一下已經睇晒成個兔子王國嘅屋頂喇！',
        ],
        [
          '你試過喺彈床彈到耳仔都吹到向後貼晒未？',
          '我頭先差啲以為自己要飛去搵月球上面啲兔仔傾偈！',
        ],
      ],
      choices: [
        {
          label: '嘩，我幫你喺下面接實！',
          reply: [
            '好呀好呀，有你做我嘅專屬降落墊我就唔怕飛過頭啦！',
            '陣間我一喊「三二一」，你記得張開雙手呀！',
          ],
        },
        {
          label: '咁不如順便開耳仔直升機？',
          reply: [
            '醒目喎！彈床加耳仔直升機，即刻變身雙引擎迷你戰機！',
            '全村空軍隊長呢個位，睇嚟非我莫屬喇哈哈！',
          ],
        },
      ],
      farewellCloud: '彈床火箭隨時升空！✨',
    },
    {
      opening: [
        '我頭先企喺鴨仔池碼頭，同隻肥嘟嘟嘅鴨仔對望咗足足五分鐘！',
        '佢企直個身仲高過我半個頭，係咪想挑戰我嘅地位呀？',
      ],
      openingVariants: [
        [
          '鴨仔池嗰班鴨仔好囂張呀，見到我細粒就「嘎嘎」咁笑！',
          '我即刻插起雙手企到最高，睇下邊個氣場勁啲！',
        ],
        [
          '救命，頭先差啲同碼頭隻大鴨仔簽和平條約！',
          '佢以為我係一舊識郁嘅棉花糖，仲想行埋嚟啄我條紫裙！',
        ],
      ],
      choices: [
        {
          label: '俾少少麵包碎收買佢啦～',
          reply: [
            '好主意！用美食收服佢，佢陣間就肯揹我遊池塘啦！',
            '到時我坐住鴨仔船巡視，全村都一定羨慕死！',
          ],
        },
        {
          label: '叫巨B過嚟幫你撐場！',
          reply: [
            '哈哈巨B一行埋碼頭，成池鴨仔肯定即刻排隊敬禮！',
            '不過我都係靠自己嘅隱藏Boss氣場先，唔好蝦細路！',
          ],
        },
      ],
      farewellCloud: '碼頭老大係我唔係鴨！',
    },
    {
      opening: [
        '頭先經過西南面BBQ營火，見到一條牛油粟米大過我成張床！',
        '我同蠢蠢計過，呢條粟米夠我由朝早食到下個星期三！',
      ],
      openingVariants: [
        [
          '好香呀！BBQ營火嗰條牛油粟米簡直係黃金級巨型宴會！',
          '我爬上去坐住嚟咬，係咪會好似騎住條大金龍咁威？',
        ],
        [
          '喂，你去燒烤嘅話可唔可以幫我批三粒粟米出嚟？',
          '因為三粒對我嚟講已經係一頓好豐富嘅三道菜大餐啦！',
        ],
      ],
      choices: [
        {
          label: '好呀，仲幫你搽多層蜜糖！',
          reply: [
            '嘩你真係全村最錫我嘅好朋友！蜜糖牛油粟米最無敵！',
            '不過小心啲唔好搽到我塊面，如果唔係我會黐住個碟！',
          ],
        },
        {
          label: '不如試下蜜汁紅蘿蔔？',
          reply: [
            '紅蘿蔔都正呀！切一片薄薄嘅就夠我當成個薄餅咁啃！',
            '陣間我帶埋蠢蠢過嚟，我哋三個開迷你燒烤派對！',
          ],
        },
      ],
      farewellCloud: '三粒粟米已經飽晒！',
    },
    {
      opening: [
        '我去聖誕兔個禮物檔睇過，發現佢啲細號禮物盒根本係豪華別墅！',
        '入面仲鋪滿軟綿綿嘅絲帶紙碎，瞓落去一定好舒服！',
      ],
      openingVariants: [
        [
          '聖誕兔問我想收乜嘢禮物，我話我要一個裝得落我嘅紙盒！',
          '仲要幫我喺側面開個圓形小窗，方便我睇廣場啲兔仔行街！',
        ],
        [
          '你去聖誕禮物檔嗰陣，記得唔好唔小心將我當成公仔包起！',
          '頭先我鑽入去試瞓，差啲真係俾聖誕兔綁咗個大蝴蝶結！',
        ],
      ],
      choices: [
        {
          label: '我幫你同聖誕兔訂製一間！',
          reply: [
            '耶！！我要門口有粒閃燈，仲要寫住「迷你Boss豪宅」！',
            '到時我請你嚟飲茶，不過你只可以伸隻手掌入嚟！',
          ],
        },
        {
          label: '包咗蝴蝶結咪仲可愛！',
          reply: [
            '喂呀！我係威風凜凜嘅大人物，唔係俾人拆嘅聖誕禮物！',
            '……好啦，如果你用粉紫色絲帶，我可以俾你影一張相！',
          ],
        },
      ],
      farewellCloud: '禮物盒豪宅歡迎光臨！',
    },
    {
      opening: [
        '喂快啲睇地下！黃昏街燈一著，我個影拉到長過巨B呀！！',
        '終於輪到我喺陽光廣場稱霸身高排行榜喇，哈哈！',
      ],
      openingVariants: [
        [
          '我最鍾意夜晚企喺廣場盞街燈正下面行來行去！',
          '你睇我個影，足足有三層樓咁高，行路都特別有霸氣！',
        ],
        [
          '頭先有個兔仔行過，見到我個超長黑影嚇到跳起咗！',
          '點知擰轉頭見原來係我，笑到連耳仔都打晒結！',
        ],
      ],
      choices: [
        {
          label: '參見十米高嘅吊頸兔大人！',
          reply: [
            '免禮免禮！記住呢個威嚴嘅畫面，聽朝太陽出嚟就冇㗎啦！',
            '嚟，一齊企埋街燈下，睇下邊個個影可以伸到去教堂！',
          ],
        },
        {
          label: '不如我哋一齊玩手影戲？',
          reply: [
            '好喎！我兩隻耳仔加條紫裙，已經可以直接扮一隻大蝴蝶！',
            '叫埋花裙兔同ROSE過嚟做觀眾，今晚廣場免費入場！',
          ],
        },
      ],
      farewellCloud: '夜晚我先係全村最高！',
    },
  ],
  peachy: [
    {
      opening: [
        '我頭先坐喺北面遊樂場個搖搖板等咗好耐，點解冇兔同我一樣重呀？',
        '同巨B玩我就會直接飛上天，同吊頸兔玩我就一路貼住地下！',
      ],
      openingVariants: [
        [
          '搖搖板係一門高深嘅物理學！我都係坐定定等個好拍檔算啦！',
          '頭先差啲搵花裙兔幫手，點知佢去咗鴨仔池影相！',
        ],
        [
          '我戴住頂粉紅帽重咗少少，係咪要搵一隻差唔多大細嘅兔先平衡？',
          '你過嚟試下坐對面吖，我保證唔會突然跳落嚟彈飛你！',
        ],
      ],
      choices: [
        {
          label: '好呀，我坐對面陪你玩！',
          reply: [
            '太好啦！我哋慢慢搖，睇下可唔可以停喺正中間唔郁！',
            '如果成功咗，我請你去BBQ爐食粒超軟綿綿嘅棉花糖！',
          ],
        },
        {
          label: '不如叫埋吊頸兔一齊坐？',
          reply: [
            '醒目！我同吊頸兔坐同一邊，你坐對面，應該啱啱好！',
            '一上一下咁吹住微風，兩粒波波跟住跳真係好治癒！',
          ],
        },
      ],
      farewellCloud: '陣間再一齊玩搖搖板～',
    },
    {
      opening: [
        '我今日決定同訓覺兔挑戰下晏晝瞓覺大賽，地點就揀西面小屋張床！',
        '我一拉低頂毛毛帽遮住對眼，三秒內一定可以秒速入睡！',
      ],
      openingVariants: [
        [
          '晏晝嘅陽光曬入東北小屋張被度，暖笠笠到我眼皮都墜落嚟啦～',
          '我頂粉紅帽仲軟過個枕頭，訓覺兔今日遇到勁敵喇！',
        ],
        [
          '喂，你覺唔覺得全村最難贏嘅比賽就係同訓覺兔鬥早瞓著？',
          '不過我有秘密武器——就係呢件超舒服嘅啡白間條衛衣！',
        ],
      ],
      choices: [
        {
          label: '我幫你做裁判計時！',
          reply: [
            '唔好意思，陣間如果你見到我開始發夢講夢話，記得叫醒我食晚飯！',
            '如果我贏咗訓覺兔，獎品就係再多瞓半個鐘頭！',
          ],
        },
        {
          label: '唔好偷懶啦，出嚟行下！',
          reply: [
            '哈哈被你捉到添！其實我都係想喺小屋攤五分鐘咋嘛～',
            '好啦，既然你咁精神，我陪你去廣場吹下風醒醒神！',
          ],
        },
      ],
      farewellCloud: '瞓覺大賽準備開始～',
    },
    {
      opening: [
        '朝早我練習開耳仔直升機巡視全村，點知兩粒粉紅波波差啲喺半空打結！',
        '原來飛得太快，條帽繩會係咁拍打我塊面㗎！',
      ],
      openingVariants: [
        [
          '晨早嘅空氣好清新呀，我戴住頂帽飛過屋頂嗰陣成個好似粉紅雲！',
          '係呀，唯一煩惱係轉彎嗰陣兩粒波波會甩到去後面！',
        ],
        [
          '喂，你有冇試過戴住帽開耳仔直升機？風阻大少少但係超級暖！',
          '頭先飛過廣場，大B仲喺下面同我揮手叫我小心啲降落！',
        ],
      ],
      choices: [
        {
          label: '不如將條繩綁個靚蝴蝶結？',
          reply: [
            '好提議喎！綁實咗就唔會係咁拍塊面，仲多咗幾分可愛！',
            '你對穿搭咁有心得，Say my name 見到一定讚你！',
          ],
        },
        {
          label: '飛慢少少，當睇風景囉～',
          reply: [
            '都係喎，晨早最啱慢悠悠咁喺鴨仔池上面飄過！',
            '下次我哋兩隻一齊起飛，開個粉紅毛毛空中觀光團！',
          ],
        },
      ],
      farewellCloud: '空中波波巡邏隊出發！',
    },
    {
      opening: [
        '個個都知我鍾意棉花糖，但其實今晚BBQ我好掙扎揀蜜汁紅蘿蔔定燒番薯！',
        '紅蘿蔔甜滋滋，番薯又熱辣辣又起沙，好難揀呀！',
      ],
      openingVariants: [
        [
          '西南面營火飄過嚟陣燒番薯香味，令我即刻忘記咗今日想減肥嘅事！',
          '隔離仲有人燒緊蜜汁紅蘿蔔，我企喺度流晒口水喇！',
        ],
        [
          '喂，如果你今晚喺BBQ爐只可以揀一樣嘢食，你會揀邊樣？',
          '我個肚仔話我知，棉花糖留嚟做甜品，主菜一定要認真揀！',
        ],
      ],
      choices: [
        {
          label: '小兔仔先做選擇，兩樣都要！',
          reply: [
            '哈哈講得好！我哋一人一半，蜜汁紅蘿蔔同燒番薯都食晒！',
            '順便叫埋白雪雪兔過嚟，佢最識得睇火候唔會燒燶！',
          ],
        },
        {
          label: '我投燒番薯一票，最暖笠笠！',
          reply: [
            '啱晒！夜晚吹風嗰陣，雙手捧住條熱辣辣嘅燒番薯最幸福！',
            '仲可以順便當暖蛋，同我頂毛毛帽簡直係絕配！',
          ],
        },
      ],
      farewellCloud: '今晚BBQ唔見不散！',
    },
    {
      opening: [
        '黃昏我同白雪雪兔坐咗上開篷觀光巴士上層，仲扮導遊介紹全村！',
        '我話「左邊係婚B嘅教堂，右邊係最容易肚餓嘅BBQ營火」！',
      ],
      openingVariants: [
        [
          '日落嗰陣坐觀光巴士吹風真係超級寫意，成片天空都係粉橙色！',
          '我覺得自己頂粉紅帽同個夕陽襯到絕，根本係天生一對！',
        ],
        [
          '我正喺度寫緊《兔子王國觀光巴士導賞稿》，你要唔要聽下？',
          '第一站當然係陽光廣場，重點介紹大B同大B 2 號嘅分別！',
        ],
      ],
      choices: [
        {
          label: '我要買頭等位聽你導賞！',
          reply: [
            '好呀！VIP乘客免收車費，仲附送兩粒波波打氣服務！',
            '陣間巴士經過拳館嗰陣，記得幫我影低粗腳兔踢腿嘅英姿！',
          ],
        },
        {
          label: '記住介紹埋聖誕禮物檔喎！',
          reply: [
            '梗係要啦！聖誕兔話如果我幫佢宣傳，佢會派糖俾全車乘客！',
            '下次開團我做車長，你幫我收飛，我哋兜足三個圈！',
          ],
        },
      ],
      farewellCloud: '觀光巴士上層好寫意～',
    },
  ],
  chloe: [
    {
      opening: [
        '嗰架鮮藍色 Toyota Aygo 嘅色調太搶眼，簡直係我新一期封面嘅最佳道具！',
        '我黑衫配白毛領企喺車頭隔離，對比度即刻爆燈！',
      ],
      openingVariants: [
        [
          '喂，幫我睇下呢個角度！鮮藍色車身反光打落我條白毛領度夠唔夠高級？',
          '我唔係要揸車兜風，我係要拍一輯米蘭級數嘅街拍大片！',
        ],
        [
          '全村咁多交通工具，點解我獨愛嗰架藍色 Aygo？',
          '因為佢細細架夠精緻，襯得起我呢位時裝總監嘅氣場囉！',
        ],
      ],
      choices: [
        {
          label: '即刻幫你影低封面大片！',
          reply: [
            '好！記住低角度向上影，要影到我有兩米八長腿嘅感覺！',
            '影完出嚟如果靚，我准你喺雜誌封底寫上攝影師大名！',
          ],
        },
        {
          label: '不如坐上車頂擺個甫士？',
          reply: [
            '哇，你個時尚觸覺唔錯喎！不過要小心唔好整花架車！',
            '陣間問下大B借把太陽眼鏡，個造型就正式完美無瑕！',
          ],
        },
      ],
      farewellCloud: '封面大片等你交貨！',
    },
    {
      opening: [
        '頭先我喺廣場同手袋兔、黑裙兔開咗個緊急穿搭研討會！',
        '我哋爭論咗半個鐘，到底碎花裙配邊款手袋先至最唔會過時！',
      ],
      openingVariants: [
        [
          '黑裙兔走高冷路線，手袋兔係配件專家，而我？當然係總策劃！',
          '我哋三個企埋一齊行過廣場，成條街即刻變咗名牌大街！',
        ],
        [
          '你話手袋兔個手袋裝得落啲乜？我估除咗塊鏡，就係我嘅時尚筆記！',
          '黑裙兔仲話想借我條白毛領試戴，我考慮咗三秒先肯答應！',
        ],
      ],
      choices: [
        {
          label: '你哋三個可以組女團出道！',
          reply: [
            '團名我都諗好啦——就叫「Black & Bloom」，我企正中間C位！',
            '記住叫齊全村兔仔過嚟應援，口號要大聲嗌我個名！',
          ],
        },
        {
          label: '有冇邊款造型推薦俾我？',
          reply: [
            '嗯……等我打量你一下！你本身氣質唔錯，加條絲帶或者帽已經好sharp！',
            '最緊要係行路抬起頭，自信先係全村最貴嘅限量版配飾！',
          ],
        },
      ],
      farewellCloud: '自信就係最靚配飾！✨',
    },
    {
      opening: [
        '我頭先行去西面拳館，真心覺得啲沙包同擂台繩嘅配色太單調！',
        '如果換成黑白色再加少少珊瑚碎花邊，打拳都會優雅十倍！',
      ],
      openingVariants: [
        [
          '白色粗腳兔叫我入去拳館打兩拳，我話我條白毛領點可以掂到汗！',
          '不過如果佢肯俾我重新設計拳館裝潢，我可以考慮做名譽顧問！',
        ],
        [
          '拳館個擂台燈光其實幾好，好適合搞一場硬朗風嘅時裝發布會！',
          '想像下我踩住高傲嘅步姿行上擂台，唔係打交，係擺甫士！',
        ],
      ],
      choices: [
        {
          label: '粗腳兔應該會一腳踢爆碎花沙包！',
          reply: [
            '哈哈又係喎！咁我都要堅持，就算爆咗都要係全村最靚嘅沙包！',
            '好啦，我幫佢設計條黑白波點拳擊絲帶，應該好夾佢！',
          ],
        },
        {
          label: '支持你喺擂台行型格風！',
          reply: [
            'You\'re goddamn right！你果然係全村最有眼光嘅伯樂！',
            '陣間你負責幫我敲響開場鐘，鐘聲一響我就即刻登場！',
          ],
        },
      ],
      farewellCloud: '拳館都要有時尚靈魂！',
    },
    {
      opening: [
        '黃昏得嗰十分鐘係「黃金時刻」，我專登趕去鴨仔池碼頭捉緊靚光線！',
        '點知木咀兔喺我後面呆企咗喺度，差啲搶晒我個鏡頭！',
      ],
      openingVariants: [
        [
          '水面反映住夕陽嘅金色波光，襯埋我件黑衫，根本唔使執相！',
          '木咀兔行過問我做緊乜，我即刻叫佢企遠三步唔好擋住我盞自然燈！',
        ],
        [
          '喂，攝影最講求天時地利人和！而家鴨仔池碼頭嘅光線係滿分！',
          '快啲，趁太陽未落山，我要喺碼頭邊影多三張側臉照！',
        ],
      ],
      choices: [
        {
          label: '不如拉埋木咀兔一齊影合照？',
          reply: [
            '嗯……好啦！佢嗰種呆呆哋嘅反差萌，襯我嘅高冷其實幾有藝術感！',
            '木咀兔唔好郁呀，就保持呢個望住遠方發呆嘅表情！',
          ],
        },
        {
          label: '我幫你清場，保證得你一個主角！',
          reply: [
            '醒目！專業助手就係要咁！連隔離隻鴨仔都請佢游開兩呎！',
            '陣間影完相，我請你去BBQ營火飲杯熱飲慰勞下！',
          ],
        },
      ],
      farewellCloud: '黃金時刻唔等兔㗎！',
    },
    {
      opening: [
        '夜晚陽光廣場啲街燈一著，條路簡直仲靚過米蘭時裝週嘅射燈！',
        '呢種暖黃色打落我條毛領度，自帶柔焦濾鏡，絕美！',
      ],
      openingVariants: [
        [
          '日頭啲光太猛啦，真正嘅巨星係屬於夜晚街燈之下！',
          '行過每一盞街燈都係一個停頓位，轉個身，完美收尾！',
        ],
        [
          '我頭先試過喺街燈下面行咗一圈，啲飛蛾都忍唔住圍住我轉！',
          '好啦，其實飛蛾係追住盞燈，但係我都當佢哋係我嘅粉絲！',
        ],
      ],
      choices: [
        {
          label: '我企喺街燈下幫你打氣鼓掌！',
          reply: [
            '多謝頭排VIP觀眾！掌聲可以再熱烈少少，唔好怕嘈醒訓覺兔！',
            '……好啦細聲少少，如果唔係訓覺兔夢遊出嚟就大件事！',
          ],
        },
        {
          label: '夜晚行街要小心唔好凍親喎！',
          reply: [
            '哼，我條白毛領唔係得個樣㗎，暖到好似抱住個暖爐！',
            '不過多謝你關心，難得有人唔止睇外表仲記得錫住我！',
          ],
        },
      ],
      farewellCloud: '夜晚射燈為我而開！✨',
    },
  ],
  bride: [
    {
      opening: [
        '頭先喺東面婚禮教堂部相機前面影大合照，點知影咗五次都未成功！',
        '唔係有人眨眼，就係蠢蠢開住耳仔直升機喺我哋頭頂飛過！',
      ],
      openingVariants: [
        [
          '教堂部相機倒數「三、二、一」嗰陣，結B緊張到對眼擘到好似銅鈴咁大！',
          '好彩仲有花裙兔同ROSE幫手整理我塊頭紗，如果唔係差啲甩咗！',
        ],
        [
          '我想要一張完美夢幻嘅婚紗照，點解全村兔仔一影相就咁搞鬼呀！',
          '頭先嗰張，吊頸兔仲因為太細粒完全俾我條裙擺遮住咗！',
        ],
      ],
      choices: [
        {
          label: '搞鬼啲嘅相睇返先最開心！',
          reply: [
            '哈哈又係喎！將來老咗拎返出嚟睇，一定會笑到轆地！',
            '不過都係要影多一張正經嘅，等我掛喺小屋最當眼嘅牆上面！',
          ],
        },
        {
          label: '我幫你睇實鏡頭同做指揮！',
          reply: [
            '太好啦！記住叫吊頸兔企喺巨B膊頭，蠢蠢暫時唔准起飛！',
            '影完呢張我就即刻派多兩粒喜糖俾你做酬勞！',
          ],
        },
      ],
      farewellCloud: '記得笑靚啲影合照呀！',
    },
    {
      opening: [
        '今日婚禮好熱鬧，不過賓客一興奮就鍾意輕輕推下人玩，嚇親我條長裙！',
        '頭先爭啲俾人推到衝入花拱門啲玫瑰花叢入面！',
      ],
      openingVariants: [
        [
          '我著住呢條閃令令嘅白色緞面婚紗，轉身要預多兩呎位先得！',
          '結B企喺我隔離好似私人保鑣咁，幫我擋住晒啲熱情嘅兔仔！',
        ],
        [
          '哈哈頭先粗腳兔興奮到輕輕拍我膊頭恭喜我，我成個人即刻向前滑咗半步！',
          '好彩我下盤都算穩，唔係點同結B喺擂台切磋呀！',
        ],
      ],
      choices: [
        {
          label: '放心，我行你隔離做伴娘護衛！',
          reply: [
            '嘩有你幫手開路，我條珍珠蝴蝶結頭紗一定可以安全過關！',
            '其實大家都係太開心先咁熱情，我覺得好窩心呀！',
          ],
        },
        {
          label: '不如用你嘅婚紗轉圈圈避開？',
          reply: [
            '好似跳舞咁！左轉一圈，右轉一圈，連避開人都要夠優雅！',
            '結B仲話下次要喺花拱門下面陪我跳返支華爾滋添！',
          ],
        },
      ],
      farewellCloud: '小心我條閃令令裙擺～',
    },
    {
      opening: [
        '我同結B正喺度煩緊揀東北定東南小屋做我哋嘅新婚小窩！',
        '我想喺窗邊擺滿白玫瑰，點知結B話想喺床頭掛對拳套留念！',
      ],
      openingVariants: [
        [
          '東北小屋近遊樂場好熱鬧，東南小屋近教堂行兩步就返到去！',
          '結完婚之後終於可以佈置自己嘅小屋，諗起都覺得好幸福！',
        ],
        [
          '喂，你覺唔覺得新婚小屋應該放張超大嘅床，等我條婚紗可以平鋪？',
          '結B話只要有張舒服嘅床同埋一疊唔會爛嘅碗，佢住邊度都開心！',
        ],
      ],
      choices: [
        {
          label: '玫瑰配粉紅拳套，剛柔並重！',
          reply: [
            '哈哈呢個折衷方案幾有我哋兩公婆嘅風格喎！',
            '既可以提醒我哋要溫柔相愛，又可以提醒結B記住洗碗！',
          ],
        },
        {
          label: '揀東南小屋啦，最方便影靚相！',
          reply: [
            '我都係咁諗！朝早一推開窗就見到教堂個花拱門，幾浪漫！',
            '到時我哋入伙派對，一定要第一個邀請你過嚟飲茶！',
          ],
        },
      ],
      farewellCloud: '新婚小屋歡迎嚟探我！',
    },
    {
      opening: [
        '趁住教堂儀式唞一唞，我偷偷地走去北面遊樂場玩咗一陣鞦韆！',
        '著住婚紗盪到高高嗰陣，塊薄紗喺後面飄起，好似童話公主咁！',
      ],
      openingVariants: [
        [
          '唔好話俾結B知呀，我頭先忍唔住喺鞦韆度盪咗十幾下！',
          '微風吹過塊面，頭紗飛起嗰下，所有籌備婚禮嘅緊張都冇晒！',
        ],
        [
          '邊個話新娘子一定要斯斯文文企喺度唔郁？我都要玩鞦韆嘅！',
          '不過我真係好小心，完全冇整污糟條白色緞面裙擺！',
        ],
      ],
      choices: [
        {
          label: '我幫你喺後面輕輕推兩下！',
          reply: [
            '耶！！推高少少，我要睇下可唔可以由呢度望到鴨仔池！',
            '好啦夠高啦，陣間結B搵唔到我又要喺廣場嗌晒救命啦！',
          ],
        },
        {
          label: '幫你保守秘密，一齊做童話兔！',
          reply: [
            '哈哈呢個就係我哋之間嘅小秘密！多謝你陪我任性一陣！',
            '唞夠啦，我而家可以繼續返去做全村最幸福嘅新娘子！',
          ],
        },
      ],
      farewellCloud: '婚紗盪鞦韆超夢幻！✨',
    },
    {
      opening: [
        '忙咗成日婚禮，夜晚同你喺西南面BBQ營火靜靜地燒條腸仔真係好舒服！',
        '頭頂啲星星閃下閃下，比我粒珍珠蝴蝶結仲要靚！',
      ],
      openingVariants: [
        [
          '日頭喺教堂笑到塊面都酸，夜晚最啱嚟營火邊吹下風食宵夜！',
          '結B啱啱幫我燒緊條香腸，點知佢自己睇到入晒神差啲燒燶！',
        ],
        [
          '原來最浪漫嘅時刻唔一定係喺花拱門下面，而係同朋友圍住營火傾偈！',
          '你聞下陣燒腸仔同牛油粟米味，係咪好有幸福嘅味道？',
        ],
      ],
      choices: [
        {
          label: '祝你同結B日日都咁幸福！',
          reply: [
            '多謝你呀！有成班咁好嘅朋友喺兔子王國陪住，我哋一定會好開心！',
            '嚟，呢條燒到金黃色嘅腸仔送俾你，以茶代酒乾杯！',
          ],
        },
        {
          label: '唔好俾結B將啲腸仔燒成炭！',
          reply: [
            '哈哈我即刻過去救場！不過就算佢燒燶咗，我都照樣甜喺心頭！',
            '夜晚有少少涼，你都記得坐近個營火暖下身呀！',
          ],
        },
      ],
      farewellCloud: '營火宵夜最溫馨啦！',
    },
  ],
  groom: [
    {
      opening: [
        '喂……細聲啲！我想偷偷地搵白色粗腳兔或者你教我兩招功夫防身！',
        '唔係想贏婚B呀，只係想學識點樣優雅咁閃避佢啲左勾拳！',
      ],
      openingVariants: [
        [
          '你話我著住呢套銀灰西裝，練「輕功閃避」會唔會好有電影感？',
          '每次婚B喺擂台揮拳過嚟，我都想帥氣咁側身避開，再送佢一個飛吻！',
        ],
        [
          '噓，千祈唔好俾婚B知道我偷師！佢以為我淨係識得企定定捱打！',
          '其實我只係想保護好我塊俊臉，等影婚紗相嗰陣唔會腫咗！',
        ],
      ],
      choices: [
        {
          label: '直接練「閃避後抱抱」呢招！',
          reply: [
            '哇！！你簡直係武林宗師級嘅戀愛軍師！呢招一定百發百中！',
            '等我陣間即刻喺廣場偷偷地練習下步法先！',
          ],
        },
        {
          label: '我幫你同粗腳兔約堂私教！',
          reply: [
            '多謝晒兄弟！不過記住話俾佢知唔好真係踢我，我套西裝要乾洗㗎！',
            '練成之後，下次BBQ我第一個請你食最大條燒腸仔！',
          ],
        },
      ],
      farewellCloud: '偷練功夫記住保密呀！',
    },
    {
      opening: [
        '我原本排練好晒婚禮進行曲嘅進場節奏，點知差啲俾觀光巴士打亂！',
        '每次音樂一響，架巴士同藍色 Aygo 就啱啱好經過「呠呠」兩聲！',
      ],
      openingVariants: [
        [
          '哈哈頭先婚B行紅地氈行到最感動嗰陣，遠處突然傳來一聲超響嘅響咹！',
          '全場兔仔呆咗一秒，跟住一齊大笑，反而化解晒啲緊張！',
        ],
        [
          '我正喺度諗緊下一次週年紀念，要唔要乾脆叫全村用喇叭幫我哋伴奏？',
          '觀光巴士做低音，藍色 Aygo 做高音，花裙兔同大B負責拍手！',
        ],
      ],
      choices: [
        {
          label: '呢啲先係兔子王國限定BGM！',
          reply: [
            '講得啱！獨一無二嘅「呠呠婚禮進行曲」，全宇宙只此一家！',
            '婚B都話咁樣好過太嚴肅，聽落特別有我哋村嘅活力！',
          ],
        },
        {
          label: '陣間我幫你做交通指揮啦！',
          reply: [
            '有你睇實個路口我就放心晒！記住揮手叫巴士司機慢少少！',
            '其實叫埋全車乘客落嚟一齊撒花瓣都幾壯觀呀！',
          ],
        },
      ],
      farewellCloud: '限定版婚禮音樂開始！',
    },
    {
      opening: [
        '我已經偷偷地去咗聖誕兔個禮物檔，諗住揀份驚喜禮物送俾婚B！',
        '雖然先啱啱結婚，但提早準備好總好過到時臨急抱佛腳嘛！',
      ],
      openingVariants: [
        [
          '聖誕兔話我係佢見過最早買週年紀念禮物嘅新郎哥！',
          '其實我係買嚟做「免死金牌」，萬一我唔小心整爛隻碗都仲有得救！',
        ],
        [
          '喂，幫我俾少少意見吖！聖誕禮物檔有粒閃亮水晶同一個軟綿綿抱枕！',
          '你覺得婚B會鍾意邊樣多啲？要揀一樣睇落好有心思嘅！',
        ],
      ],
      choices: [
        {
          label: '揀軟綿綿抱枕，夜晚可以攬住！',
          reply: [
            '啱晒！佢最鍾意軟綿綿嘅嘢，而且咁樣就唔會搶我個枕頭啦！',
            '……講笑咋，如果佢鍾意，我將成張床都讓俾佢都冇問題！',
          ],
        },
        {
          label: '親手寫張感謝卡最冧！',
          reply: [
            '好主意！禮物再貴都唔及我嘅真心話，我陣間即刻搵張靚紙寫！',
            '雖然我啲字有少少似鴨仔腳印，但婚B一定睇得出我嘅誠意！',
          ],
        },
      ],
      farewellCloud: '準備驚喜俾婚B先！',
    },
    {
      opening: [
        '我頭先企喺度不斷對住空氣畫圈圈，唔好誤會，我係練緊洗碗手勢！',
        '既然遲早都要負責洗碗，不如練成全村最專業嘅「無影洗碗手」！',
      ],
      openingVariants: [
        [
          '做一個好老公要有先見之明！我已經研究好點樣用最少洗潔精洗得最乾淨！',
          '著住呢套銀灰西裝洗碗，記住要捲起袖口，依然要保持帥氣！',
        ],
        [
          '你話我洗碗洗到發光嗰陣，婚B會唔會頒個「模範好老公」獎盃俾我？',
          '其實只要見到佢食完飯可以舒舒服服坐喺度飲茶，我已經好滿足！',
        ],
      ],
      choices: [
        {
          label: '你真係全村最抵讚嘅絕世好兔！',
          reply: [
            '哈哈被你讚到塊面都紅晒添！對自己鍾意嘅兔仔好係應該嘅！',
            '如果你將來想學「單手抹碟大法」，隨時過嚟小屋搵我！',
          ],
        },
        {
          label: '小心唔好洗到甩手整爛隻碟呀！',
          reply: [
            '好彩我而家淨係對住空氣練！聽日去買多一打塑膠碟返嚟保險啲！',
            '哈哈唔係怕婚B鬧，係怕整親佢隻細細隻嘅手仔嘛！',
          ],
        },
      ],
      farewellCloud: '無影洗碗手特訓中！',
    },
    {
      opening: [
        '黃昏嚟鴨仔池碼頭唞啖氣，睇住啲鴨仔一對對咁游水，覺得好平靜！',
        '諗返起第一次喺呢個村見到婚B，佢都係咁樣笑到眼睛彎彎！',
      ],
      openingVariants: [
        [
          '日頭婚禮咁熱鬧，黃昏企喺碼頭邊聽下水聲，先真正感覺到「我結婚啦」！',
          '夕陽照落個池塘度閃令令，同婚B條白色婚紗一樣咁靚！',
        ],
        [
          '喂，一齊企喺度睇下日落吖！好難得有咁悠閒嘅五分鐘！',
          '頭先我仲喺度諗，將來我哋五十週年，都要一齊返嚟呢個碼頭影相！',
        ],
      ],
      choices: [
        {
          label: '到時記得再請我嚟食燒烤！',
          reply: [
            '一言為定！就算到時我哋變晒白鬍鬚公公兔，都照樣請你任食！',
            '好啦，日落睇完，我都要返去搵返我嘅新娘子喇！',
          ],
        },
        {
          label: '你講嘢突然咁浪漫，好唔慣呀！',
          reply: [
            '哈哈平時搞笑歸搞笑，今日大喜日子點都要認真感性一次嘛！',
            '多謝你企喺度陪我傾偈，行啦，夜晚嘅慶祝先啱啱開始！',
          ],
        },
      ],
      farewellCloud: '返去搵我嘅婚B先～',
    },
  ],
  ribbonWhite: [
    {
      opening: [
        '我今朝六點就開住耳仔直升機喺陽光廣場半空練「凌空無影腳」！',
        '唔靠借力喺空中連踢十下，先至係我近期嘅新突破！',
      ],
      openingVariants: [
        [
          '晨早熱身點可以淨係喺地下跑圈？一定要飛上半空吹住風踢腿！',
          '頭先踢得太投入，差啲連隔離飛過嘅一朵小雲都俾我踢散！',
        ],
        [
          '喂，你有冇試過開耳仔直升機嗰陣順便拉筋？高度夠晒，視野又正！',
          '啡色粗腳兔喺下面幫我數住，今日已經成功連踢十二下！',
        ],
      ],
      choices: [
        {
          label: '小心唔好喺半空踢到自己耳仔！',
          reply: [
            '哈哈放心！我對粗腳雖然有力，但控制精度係百分百！',
            '不過有次真係差啲甩咗條橙色絲帶，好彩我一個俯衝接返住！',
          ],
        },
        {
          label: '好型呀，教我點樣凌空平衡！',
          reply: [
            '秘訣好簡單——收緊肚仔，雙眼望實前方，耳仔轉速保持穩定！',
            '聽朝六點陽光廣場見，我免費幫你特訓，唔准賴床呀！',
          ],
        },
      ],
      farewellCloud: '凌空無影腳再突破！',
    },
    {
      opening: [
        '大事唔好！！我條橙色波點絲帶頭先唔小心滴咗一滴BBQ蜜汁紅蘿蔔醬！',
        '如果拎去洗，我咪即刻成隻光脫脫冇衫著？！點算好呀！！',
      ],
      openingVariants: [
        [
          '救命！我平時只係綁呢條頸絲帶，而家佢要沖涼，我唔敢行出小屋門口！',
          '啡色粗腳兔仲喺隔離笑我，話「反正我哋全身都係毛」！',
        ],
        [
          '一滴蜜汁醬而已，但對一位功夫宗師嚟講，儀容整潔好重要！',
          '好彩我收埋咗塊濕布，而家正喺度用最輕柔嘅「點穴手」幫佢抹！',
        ],
      ],
      choices: [
        {
          label: '問 Say my name 借條絲帶頂住先！',
          reply: [
            '好主意！不過我怕佢會順便幫我套多條碎花裙，到時踢唔到高腿！',
            '好啦，我都係等佢自己喺太陽下曬十分鐘，好快乾嘅！',
          ],
        },
        {
          label: '你全身毛毛已經夠保暖夠型啦！',
          reply: [
            '話雖如此，條橙色波點絲帶係我嘅靈魂標誌嘛，少咗佢好似冇晒內力！',
            '哈哈不過多謝你安慰，我陣間曬乾咗即刻返去拳館打返場！',
          ],
        },
      ],
      farewellCloud: '絲帶係我嘅宗師靈魂！',
    },
    {
      opening: [
        '我頭先企喺鴨仔池碼頭想挑戰「輕功水上漂」，點知第二步就踩咗落水！',
        '最激氣係旁邊隻鴨仔「嘎嘎」叫咗兩聲，好似喺度俾我零分咁！',
      ],
      openingVariants: [
        [
          '點解武俠故事入面啲大俠可以喺水面跑，我就會濺起三尺高嘅水花？',
          '可能係因為我對粗腳嘅下盤太穩，地心吸力特別鍾意我！',
        ],
        [
          '鴨仔池班鴨仔根本係天生嘅水上漂高手，我決定向佢哋拜師學藝！',
          '頭先我整濕晒雙腳毛，要喺陽光廣場曬返半個鐘太陽先得！',
        ],
      ],
      choices: [
        {
          label: '不如著住救生圈練安全啲！',
          reply: [
            '唔使！宗師練功點可以靠輔助工具……好啦，下次借隻充氣鴨仔！',
            '如果我真係練成咗，我第一個示範俾你睇點樣飛過個池塘！',
          ],
        },
        {
          label: '我俾你十分，水花夠晒靚！',
          reply: [
            '哈哈你真係識欣賞！原本練水上漂，最後變咗「花式跳水冠軍」！',
            '聽日我再接再厲，一定要令隻鴨仔對我刮目相看！',
          ],
        },
      ],
      farewellCloud: '輕功水上漂未放棄！',
    },
    {
      opening: [
        '上次我喺西面拳館擂台向巨B下戰書，一招飛腿踢落佢個肚腩度！',
        '點知佢紋風不動，反而我俾佢軟綿綿嘅肚仔彈返轉頭，好似跳彈床咁！',
      ],
      openingVariants: [
        [
          '我一直以為全村最硬嘅係拳館個鐵架，原來最難攻破係巨B嘅毛毛肚腩！',
          '佢仲問我「頭先係咪有隻蚊仔喺我肚仔上面飛過」，真係激死我！',
        ],
        [
          '巨B根本係深藏不露嘅「太極棉花肚」宗師，以柔制剛！',
          '我踢完之後仲忍唔住喺佢個肚仔上面挨咗五分鐘，真係太舒服！',
        ],
      ],
      choices: [
        {
          label: '以柔制剛，巨B先係最強Boss！',
          reply: [
            '我輸得心服口服！下次我決定約巨B唔打拳，改為鬥食燒番薯！',
            '不過食量佢應該都贏我十倍，我都係搵返啡色粗腳兔切磋算！',
          ],
        },
        {
          label: '不如試下搔佢腳底痕？',
          reply: [
            '哈哈呢招夠陰險，但係我好鍾意！下次組隊叫埋吊頸兔一齊出手！',
            '不過巨B如果笑到轆地，我哋要即刻開耳仔直升機避開地震！',
          ],
        },
      ],
      farewellCloud: '巨B肚腩仲彈過彈床！',
    },
    {
      opening: [
        '我已經寫好今年俾聖誕兔嘅願望清單，得一樣嘢：鈦合金強化沙包！',
        '拳館啲普通沙包太唔耐用，我同阿妹練半個晏晝就要補針線！',
      ],
      openingVariants: [
        [
          '聖誕兔見到我個願望之後抹咗把汗，問我係咪真係要送個咁重嘅禮物！',
          '我話唔緊要，叫巨B幫手搬，再由我同啡色粗腳兔一齊測試！',
        ],
        [
          '聖誕禮物檔啲禮物全部都好可愛，係我一個要求最硬核嘅練功裝備！',
          '如果真係收到強化沙包，我幫聖誕兔做一年免費保鑣都得！',
        ],
      ],
      choices: [
        {
          label: '不如同時許願要一打後備沙包？',
          reply: [
            '醒目！一打後備沙包應該可以撐到出年夏天，唔使成日煩住花裙兔幫手縫！',
            '陣間我即刻去搵聖誕兔加多一行備註！',
          ],
        },
        {
          label: '鈦合金沙包踢落去會唔會痛㗎？',
          reply: [
            '外層當然要包返十層軟綿綿棉花啦！要耐打，但又要保護我對寶貝粗腳！',
            '到時裝好咗，歡迎你第一個嚟試打兩拳過下癮！',
          ],
        },
      ],
      farewellCloud: '聖誕想要超硬沙包！',
    },
  ],
};

export const BATCH2_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  bean: [
    {
      opening: [
        'I bounced on the north playground trampoline earlier and nearly launched into the clouds!!',
        'I even waved mid-air at Snowy while she was flying her ear-helicopter!',
      ],
      openingVariants: [
        [
          'Hey, that north trampoline is basically my personal rocket launchpad!',
          'I am so light that one hop lets me see every single rooftop in Rabbit Kingdom!',
        ],
        [
          'Have you ever bounced so high your ears pinned straight back in the wind?',
          'For a second I thought I was going to visit the rabbits living on the moon!',
        ],
      ],
      choices: [
        {
          label: 'Whoa, I will wait below to catch you!',
          reply: [
            'Yes please! With you as my landing pad, I will not worry about overshooting!',
            'Next time I shout "three, two, one," make sure your paws are wide open!',
          ],
        },
        {
          label: 'Why not pop your ear-helicopter too?',
          reply: [
            'Genius! Trampoline plus ear-helicopter equals a twin-engine micro jet!',
            'Looks like Village Air Force Captain is officially mine, haha!',
          ],
        },
      ],
      farewellCloud: 'Trampoline rocket ready for takeoff! ✨',
    },
    {
      opening: [
        'I just had a five-minute staring contest with a plump duck on the pond pier!',
        'Standing tall, it is half a head taller than me—is it trying to challenge my rank?',
      ],
      openingVariants: [
        [
          'Those pond ducks are so bold, quacking and laughing just because I am tiny!',
          'I put my paws on my hips and stood super tall to see who had the bigger aura!',
        ],
        [
          'Help, I almost had to sign a peace treaty with the biggest duck on the pier!',
          'It thought I was a walking marshmallow and tried to waddle over to inspect my skirt!',
        ],
      ],
      choices: [
        {
          label: 'Bribe it with a few breadcrumbs~',
          reply: [
            'Smart move! Win it over with snacks, and soon it will give me rides across the pond!',
            'Patrolling on a duck boat—the whole village will be so jealous!',
          ],
        },
        {
          label: 'Call Giant B over for backup!',
          reply: [
            'Haha, the moment Giant B steps near the pier, every duck will line up and salute!',
            'Still, I should rely on my secret boss aura first—no bullying the locals!',
          ],
        },
      ],
      farewellCloud: 'I run the pier, not the ducks!',
    },
    {
      opening: [
        'I walked past the SW BBQ campfire and saw a butter corn cob bigger than my whole bed!',
        'Silly and I did the math—that one cob could feed me from morning till next Wednesday!',
      ],
      openingVariants: [
        [
          'Smells so good! That butter corn at the campfire is a giant golden banquet!',
          'If I climb on top to nibble it, will I look like I am riding a golden dragon?',
        ],
        [
          'Hey, if you head to the BBQ, could you pop off three kernels of corn for me?',
          'Because three kernels is basically a fancy three-course meal for someone my size!',
        ],
      ],
      choices: [
        {
          label: 'Sure, with an extra glaze of honey!',
          reply: [
            'Aww, you are the sweetest friend in the village! Honey butter corn is unbeatable!',
            'Just careful not to get it on my cheeks, or I will stick right to the plate!',
          ],
        },
        {
          label: 'How about a honey carrot instead?',
          reply: [
            'Carrots are awesome too! One thin slice is like an entire pizza for me!',
            'I will grab Silly later and the three of us can host a mini BBQ party!',
          ],
        },
      ],
      farewellCloud: 'Three kernels and I am stuffed!',
    },
    {
      opening: [
        'I checked out Noel’s Christmas gift stall, and the small gift boxes are literally luxury villas!',
        'Filled with soft crinkle ribbon inside—sleeping in there must feel like a dream!',
      ],
      openingVariants: [
        [
          'Noel asked what gift I wanted, and I said a neat little box that fits me!',
          'With a round window cut on the side so I can watch everyone stroll past the plaza!',
        ],
        [
          'When you visit the gift stall, please do not accidentally wrap me up like a toy!',
          'I hopped inside to test the nap space and Noel almost tied a giant bow on me!',
        ],
      ],
      choices: [
        {
          label: 'Let us ask Noel to custom-build one!',
          reply: [
            'Yay!! I want a twinkling light by the door and a sign saying "Mini Boss Villa"!',
            'I will invite you over for tea—though only one of your paws will fit inside!',
          ],
        },
        {
          label: 'A bow on top would look even cuter!',
          reply: [
            'Hey! I am a mighty secret boss, not a holiday present to be unwrapped!',
            '...Okay fine, if it is pastel lavender ribbon, you can take one photo!',
          ],
        },
      ],
      farewellCloud: 'Welcome to the gift-box villa!',
    },
    {
      opening: [
        'Quick, look at the ground! Once the dusk street lamps turn on, my shadow is taller than Giant B!!',
        'At last, it is my turn to top the height chart in the sunny plaza, haha!',
      ],
      openingVariants: [
        [
          'My favorite thing is strutting right underneath the plaza street lamps at night!',
          'Look at my shadow—three stories tall! Every tiny step feels extra powerful!',
        ],
        [
          'A bunny walked past earlier and jumped at my giant shadow stretching across the path!',
          'Then they turned around, saw me, and laughed so hard their ears nearly knotted!',
        ],
      ],
      choices: [
        {
          label: 'All hail the ten-meter-tall Mini B!',
          reply: [
            'At ease! Remember this majestic sight before sunrise takes it away tomorrow!',
            'Come stand under the lamp—let us see whose shadow reaches the chapel first!',
          ],
        },
        {
          label: 'Want to play shadow puppets together?',
          reply: [
            'Yes! My two ears and lavender skirt already make a pretty convincing butterfly!',
            'Let us invite Floral and ROSE to be the audience—free night show in the plaza!',
          ],
        },
      ],
      farewellCloud: 'Tallest bunny in the village at night!',
    },
  ],
  peachy: [
    {
      opening: [
        'I waited forever on the north playground seesaw—why is nobody the exact same weight as me?',
        'With Giant B I shoot straight into the sky, and with Mini B I stay glued to the grass!',
      ],
      openingVariants: [
        [
          'The seesaw is serious physics! I will just sit cozy here and wait for the right partner!',
          'I almost asked Floral to join, but she hopped off to take photos by the duck pond!',
        ],
        [
          'My pink fleece hood adds a tiny bit of fluff—do I need a twin-sized buddy to balance?',
          'Come sit on the other side! I promise I will not jump off and launch you!',
        ],
      ],
      choices: [
        {
          label: 'Sure, I will hop on across from you!',
          reply: [
            'Yay! Let us rock gently and see if we can hover right in the exact middle!',
            'If we pull it off, I will treat you to the fluffiest marshmallow at the BBQ!',
          ],
        },
        {
          label: 'Maybe Mini B can team up with you?',
          reply: [
            'Clever! Mini B and I on one side, you on the other—that should balance perfectly!',
            'Bobbing up and down in the breeze with my pom-poms bouncing feels so relaxing!',
          ],
        },
      ],
      farewellCloud: 'Let us seesaw again soon~',
    },
    {
      opening: [
        'Today I am challenging Sleepy to an afternoon nap contest on the west cottage bed!',
        'Once I pull my fleece hood down over my eyes, I can fall asleep in three seconds flat!',
      ],
      openingVariants: [
        [
          'Afternoon sun streaming onto the NE cottage blanket is making my eyelids so heavy~',
          'My pink hood is softer than a pillow—Sleepy finally has a worthy rival today!',
        ],
        [
          'Do you think the toughest contest in the village is beating Sleepy to dreamland?',
          'Good thing I have my secret weapon: this super cozy brown-and-white striped hoodie!',
        ],
      ],
      choices: [
        {
          label: 'I will be the referee with a stopwatch!',
          reply: [
            'Thanks! If I start talking in my sleep, please poke me gently before dinner time!',
            'And if I beat Sleepy, the grand prize should be an extra thirty-minute nap!',
          ],
        },
        {
          label: 'No slacking—come out for a stroll!',
          reply: [
            'Haha, caught me! I only wanted to flop onto the bed for five tiny minutes~',
            'Alright, since you are so energized, I will join you for a breezy plaza walk!',
          ],
        },
      ],
      farewellCloud: 'Nap championship starting soon~',
    },
    {
      opening: [
        'I practiced ear-helicopter patrol this morning, and my two pom-poms nearly tangled mid-air!',
        'Turns out if I fly too fast, the hood strings keep booping me right on the cheeks!',
      ],
      openingVariants: [
        [
          'The morning air is so crisp—flying over the cottages in this hood, I look like a pink cloud!',
          'My only trouble is how both pom-poms swing way behind me on every sharp turn!',
        ],
        [
          'Ever tried ear-helicopter flying in a bonnet? A little extra breeze, a whole lot of warmth!',
          'Big B waved up at me from the plaza earlier and told me to land nice and softly!',
        ],
      ],
      choices: [
        {
          label: 'Try tying the strings in a neat bow?',
          reply: [
            'Ooh, smart idea! No more cheek boops, and it adds extra bonus cuteness too!',
            'You have a great eye for style—Say my name would totally approve!',
          ],
        },
        {
          label: 'Fly slower and enjoy the view~',
          reply: [
            'True! Mornings are made for drifting lazily right above the duck pond!',
            'Next time let us take off together and start a cozy pink-fluff sky tour!',
          ],
        },
      ],
      farewellCloud: 'Pom-pom sky patrol taking off!',
    },
    {
      opening: [
        'Everyone knows I love marshmallows, but tonight I am torn between honey carrot and sweet potato!',
        'Carrots are sweet and glossy, yet roasted sweet potatoes are warm and fluffy—so hard to pick!',
      ],
      openingVariants: [
        [
          'The sweet potato smell drifting from the SW campfire made me forget all about light snacks!',
          'And someone is glazing honey carrots right beside it—I am practically drooling!',
        ],
        [
          'Hey, if you could only pick one treat at tonight’s BBQ, which one wins your vote?',
          'My tummy says marshmallows are for dessert, so the main snack needs serious thought!',
        ],
      ],
      choices: [
        {
          label: 'Why pick when we can grab both!',
          reply: [
            'Haha, spoken like a true foodie! Let us split a honey carrot and a sweet potato!',
            'We can invite Snowy too—she always knows when to turn them so nothing burns!',
          ],
        },
        {
          label: 'Sweet potato—maximum cozy warmth!',
          reply: [
            'Yes! Holding a piping-hot sweet potato in the evening breeze is pure happiness!',
            'It doubles as a paw-warmer, which pairs perfectly with my fleece bonnet!',
          ],
        },
      ],
      farewellCloud: 'See you by the BBQ tonight!',
    },
    {
      opening: [
        'Snowy and I rode the top deck of the open-top tour bus at dusk and played tour guide!',
        'I announced, "On your left, Bride B’s chapel; on your right, the tastiest BBQ campfire!"',
      ],
      openingVariants: [
        [
          'Riding the tour bus at sunset feels so dreamy—the whole sky turned soft peach and pink!',
          'My pink hood matched the sunset clouds so well, it felt like we were twins!',
        ],
        [
          'I am writing an official Rabbit Kingdom Tour Bus script—want a sneak peek?',
          'Stop number one is the sunny plaza, explaining how to tell Big B and Big B #2 apart!',
        ],
      ],
      choices: [
        {
          label: 'Save me a front-row VIP seat!',
          reply: [
            'You got it! VIP riders ride free and get cheering service from both pom-poms!',
            'When we pass the boxing gym, snap a photo of the Chubby-Legs twins kicking!',
          ],
        },
        {
          label: 'Do not forget Noel’s gift stall!',
          reply: [
            'Of course! Noel promised to toss candy to the whole bus if I give a shout-out!',
            'Next loop I will be the captain, you collect tickets, and we will do three laps!',
          ],
        },
      ],
      farewellCloud: 'Top-deck breeze feels so nice~',
    },
  ],
  chloe: [
    {
      opening: [
        'That bright blue Toyota Aygo pops so hard—it is the ultimate prop for my next magazine cover!',
        'My black sweater and white fur collar next to that glossy blue? Instant high contrast!',
      ],
      openingVariants: [
        [
          'Hey, check this angle! Does the blue paint bounce nice light onto my white fur collar?',
          'I am not even here for a drive—I am shooting a Milan-worthy street-style spread!',
        ],
        [
          'With all the rides in this village, why am I obsessed with the bright blue Aygo?',
          'Because it is sleek, chic, and matches the aura of a true fashion director!',
        ],
      ],
      choices: [
        {
          label: 'Let me snap your cover shot right now!',
          reply: [
            'Fabulous! Shoot from a low angle so I look like I have runway legs for miles!',
            'If it turns out iconic, I will credit you right on the back cover!',
          ],
        },
        {
          label: 'What about posing on the hood?',
          reply: [
            'Ooh, sharp fashion instincts! Just be careful not to leave any pawprints on the paint!',
            'Let me borrow sunglasses from Big B later, and the look will be pure perfection!',
          ],
        },
      ],
      farewellCloud: 'Waiting on my cover photos!',
    },
    {
      opening: [
        'I just held an emergency styling summit in the plaza with Poppy and Velvet!',
        'We debated for thirty minutes which handbag pairs best with a coral floral skirt!',
      ],
      openingVariants: [
        [
          'Velvet brings cool elegance, Poppy owns accessories, and me? Creative director, obviously!',
          'When the three of us stroll past the plaza, it turns into a luxury boulevard!',
        ],
        [
          'Guess what Poppy keeps in her handbag? Besides a mirror, probably my styling notes!',
          'Velvet even asked to try on my white fur collar—I paused three dramatic seconds before agreeing!',
        ],
      ],
      choices: [
        {
          label: 'You three should debut as a girl group!',
          reply: [
            'I already picked the name—"Black & Bloom"—and I am standing dead center!',
            'Tell the whole village to bring glow sticks and chant my name at the chorus!',
          ],
        },
        {
          label: 'Any styling tips for my outfit today?',
          reply: [
            'Hmm, let me inspect! Great natural vibe—add a crisp ribbon or hat and you will shine!',
            'Most importantly, chin up! Confidence is the rarest designer piece in the village!',
          ],
        },
      ],
      farewellCloud: 'Confidence is the best accessory! ✨',
    },
    {
      opening: [
        'I dropped by the west Boxing Gym earlier, and honestly, those punching bags lack flair!',
        'Swap them to monochrome with a hint of coral floral trim—even sparring would look chic!',
      ],
      openingVariants: [
        [
          'White Chubby-Legs invited me to throw a punch, as if my white fur collar does sweat!',
          'Still, if she lets me redesign the gym decor, I might serve as honorary style advisor!',
        ],
        [
          'The lighting over the boxing ring is actually fierce—ideal for an edgy runway show!',
          'Picture me strutting under the ropes, not to box, purely to serve looks!',
        ],
      ],
      choices: [
        {
          label: 'She will kick a floral bag to shreds!',
          reply: [
            'Haha, fair point! Even in pieces, it would still be the prettiest bag in town!',
            'Fine, I will design her a sleek black-and-white polka-dot sparring ribbon instead!',
          ],
        },
        {
          label: 'I totally support a ring runway show!',
          reply: [
            'You’re goddamn right! Clearly you have the sharpest taste in the entire village!',
            'You can ring the opening bell—the moment it dings, I make my grand entrance!',
          ],
        },
      ],
      farewellCloud: 'Even gyms deserve a touch of style!',
    },
    {
      opening: [
        'Dusk only gives us ten minutes of golden hour, so I rushed to the pond pier for the lighting!',
        'Then Muzui wandered right behind me and zoned out, nearly photobombing my shot!',
      ],
      openingVariants: [
        [
          'Golden ripples on the water next to my black sweater—zero editing needed, darling!',
          'Muzui asked what I was doing, so I asked him to step back from my natural spotlight!',
        ],
        [
          'Photography is all about timing, and the duck pond pier is at peak glow right now!',
          'Quick, before the sun dips—I need three more side-profile shots by the railing!',
        ],
      ],
      choices: [
        {
          label: 'Pull Muzui in for an artsy duo shot?',
          reply: [
            'Hmm... actually, his dreamy blank stare next to my fierce pose is weirdly high-fashion!',
            'Hold still, Muzui! Keep that exact "staring into the horizon" expression!',
          ],
        },
        {
          label: 'I will clear the deck—solo star only!',
          reply: [
            'Now that is pro assistant energy! Ask that duck to paddle two feet left too!',
            'Once we wrap, I will treat you to a warm drink by the BBQ campfire!',
          ],
        },
      ],
      farewellCloud: 'Golden hour waits for no bunny!',
    },
    {
      opening: [
        'When the plaza street lamps light up at night, this path beats any Milan runway spotlight!',
        'That warm golden glow on my white fur collar gives a built-in soft-focus filter!',
      ],
      openingVariants: [
        [
          'Daylight is way too harsh—true fashion icons belong beneath the glowing street lamps!',
          'Every lamp post is a pose stop: pause, spin the floral skirt, flawless finish!',
        ],
        [
          'I did a test strut under the street lamps and a few moths started circling right around me!',
          'Okay fine, they wanted the bulb, but I am counting them as my devoted fan club!',
        ],
      ],
      choices: [
        {
          label: 'I will applaud from the front row!',
          reply: [
            'Thank you, VIP! Clap a little louder—just try not to wake Sleepy in the cottage!',
            '...Okay, polite golf claps! We do not want a sleepwalking bunny on the runway!',
          ],
        },
        {
          label: 'Do not catch a chill out here at night!',
          reply: [
            'Hmph, my fur collar is not just for show—it is as cozy as hugging a warm heater!',
            'Still, thank you for caring. Nice when someone looks out for the icon behind the look!',
          ],
        },
      ],
      farewellCloud: 'The night spotlights are all mine! ✨',
    },
  ],
  bride: [
    {
      opening: [
        'We tried taking a group photo at the east chapel camera, and five tries later we still have not nailed it!',
        'Either someone blinks, or Silly zooms right overhead with ear-helicopter flying!',
      ],
      openingVariants: [
        [
          'When the chapel camera counted "three, two, one," Groom B got so nervous he forgot to blink!',
          'Thank goodness Floral and ROSE adjusted my veil, or it would have slipped right off!',
        ],
        [
          'I just wanted one dreamy wedding portrait—why is this whole village so goofy on camera!',
          'In the last shot, Mini B was so tiny she vanished completely behind my satin train!',
        ],
      ],
      choices: [
        {
          label: 'The goofy photos are the best memories!',
          reply: [
            'Haha, you are right! When we look back at those, we will laugh till our ears ache!',
            'Still, let us snap one neat one so I can frame it right on our cottage wall!',
          ],
        },
        {
          label: 'Let me direct the camera for you!',
          reply: [
            'Lifesaver! Put Mini B on Giant B’s shoulder, and ground Silly from flying!',
            'Once we get the shot, I am handing you two extra pieces of wedding candy!',
          ],
        },
      ],
      farewellCloud: 'Big smiles for the wedding photo!',
    },
    {
      opening: [
        'The wedding is so lively, though excited guests keep giving playful shoves near my long gown!',
        'Earlier I nearly got nudged straight into the roses on the floral arch!',
      ],
      openingVariants: [
        [
          'Wearing this shimmering white satin gown, I need two extra feet of room just to turn around!',
          'Groom B has been standing beside me like a bodyguard shielding me from happy bunnies!',
        ],
        [
          'Haha, a Chubby-Legs twin patted my shoulder to congratulate me and I slid half a step!',
          'Good thing my balance is solid—how else could I spar with Groom B in the ring?',
        ],
      ],
      choices: [
        {
          label: 'I will walk beside you as veil guard!',
          reply: [
            'With you clearing the path, my pearl bow and veil are guaranteed to stay spotless!',
            'Honestly, everyone is just so happy for us—it makes my heart feel so warm!',
          ],
        },
        {
          label: 'Just twirl gracefully out of the way?',
          reply: [
            'Like a dance! Twirl left, twirl right—even dodging needs bridal elegance!',
            'Groom B already promised to save a waltz for me under the floral arch later!',
          ],
        },
      ],
      farewellCloud: 'Watch my shimmering satin train~',
    },
    {
      opening: [
        'Groom B and I are picking between the NE and SE cottages for our newlywed home!',
        'I want white roses by the window, and he wants to hang boxing gloves over the bed!',
      ],
      openingVariants: [
        [
          'The NE cottage is close to the playground, while the SE cottage is steps from the chapel!',
          'Finally getting to decorate our own cozy cottage feels like a fairytale come true!',
        ],
        [
          'Do you think a newlywed cottage needs an extra-wide bed just so my gown can spread out?',
          'Groom B said as long as the bed is soft and the bowls are unbreakable, he is happy anywhere!',
        ],
      ],
      choices: [
        {
          label: 'Roses plus pink gloves—sweet and fierce!',
          reply: [
            'Haha, that compromise is totally our couple vibe!',
            'It reminds us to stay sweet and loving—and reminds Groom B about the dishes!',
          ],
        },
        {
          label: 'Pick the SE cottage for the chapel view!',
          reply: [
            'That is what I was thinking! Waking up to the floral arch outside sounds so romantic!',
            'When we host our housewarming tea party, you are first on the guest list!',
          ],
        },
      ],
      farewellCloud: 'Visit our newlywed cottage soon!',
    },
    {
      opening: [
        'Between chapel moments, I snuck over to the north playground swings for a quick ride!',
        'Swinging high in my gown with the sheer veil floating behind me felt just like a princess!',
      ],
      openingVariants: [
        [
          'Do not tell Groom B, but I could not resist pumping the swings a dozen times earlier!',
          'The breeze on my face and my veil drifting back—all the wedding jitters melted away!',
        ],
        [
          'Who says a bride has to stand still and be dainty all day? I love the swings too!',
          'And I was super careful—not a single speck of grass on my white satin gown!',
        ],
      ],
      choices: [
        {
          label: 'Let me give you a gentle push!',
          reply: [
            'Yay!! Just high enough to peek over at the duck pond from up here!',
            'Okay, that is high enough—before Groom B panics and searches the whole plaza for me!',
          ],
        },
        {
          label: 'Your fairytale secret is safe with me!',
          reply: [
            'Haha, our little secret! Thank you for letting me be playful for a minute!',
            'All recharged—now I can head back and be the happiest bride in the village!',
          ],
        },
      ],
      farewellCloud: 'Swinging in a gown is so dreamy! ✨',
    },
    {
      opening: [
        'After such a busy wedding day, quietly roasting a sausage by the SW campfire feels heavenly!',
        'The stars overhead are twinkling even brighter than my pearl bow!',
      ],
      openingVariants: [
        [
          'My cheeks are sore from smiling at the chapel all day—campfire snacks at night hit the spot!',
          'Groom B is grilling a sausage for me, though he is daydreaming and almost burning it!',
        ],
        [
          'Turns out the most romantic part is not only the floral arch, it is chatting around the fire!',
          'Smell that roasted sausage and butter corn—it smells like pure happiness!',
        ],
      ],
      choices: [
        {
          label: 'Wishing you two endless happy days!',
          reply: [
            'Thank you! With such wonderful friends in Rabbit Kingdom, every day will be bright!',
            'Here, take this golden grilled sausage—let us make a cozy midnight toast!',
          ],
        },
        {
          label: 'Go save that sausage from turning to coal!',
          reply: [
            'Haha, heading to the rescue! Though even if he burns it, it is still sweet to me!',
            'The night breeze is a bit cool, so sit nice and close to the fire too!',
          ],
        },
      ],
      farewellCloud: 'Midnight campfire snacks feel so cozy!',
    },
  ],
  groom: [
    {
      opening: [
        'Psst... keep it down! I want to secretly ask White Chubby-Legs or you for Kung Fu tips!',
        'Not to beat Bride B—just to learn how to dodge her playful left hooks gracefully!',
      ],
      openingVariants: [
        [
          'Do you think practicing graceful dodges in this silver satin tux looks like an action movie?',
          'Every time Bride B swings in the ring, I want to sidestep smoothly and blow her a kiss!',
        ],
        [
          'Shh, do not let Bride B catch me training! She thinks I just stand there and take it!',
          'I only want to protect my handsome face so our wedding photos stay spotless!',
        ],
      ],
      choices: [
        {
          label: 'Master the "dodge-into-a-hug" combo!',
          reply: [
            'Whoa!! You are a true grandmaster of romance and martial arts! That cannot fail!',
            'I am going to sneak over to the plaza and practice my footwork right now!',
          ],
        },
        {
          label: 'I will book you a secret gym lesson!',
          reply: [
            'Thanks, pal! Just ask her not to actually kick me—this tux is dry-clean only!',
            'Once I master it, the biggest grilled sausage at the next BBQ is yours!',
          ],
        },
      ],
      farewellCloud: 'Keep my Kung Fu lessons a secret!',
    },
    {
      opening: [
        'I timed our wedding march entrance perfectly, and the tour bus almost stole the spotlight!',
        'Every time the music swelled, the bus and blue Aygo cruised by going "honk-honk!"',
      ],
      openingVariants: [
        [
          'Haha, right during the sweetest moment on the red carpet, a huge horn echoed from down the road!',
          'Everyone froze for a second, then burst out laughing—it melted away all my nerves!',
        ],
        [
          'I am wondering if we should just let the village vehicles play our anniversary music!',
          'Tour bus on bass, blue Aygo on treble, and Floral and Big B clapping the beat!',
        ],
      ],
      choices: [
        {
          label: 'That is the exclusive village soundtrack!',
          reply: [
            'True! One-of-a-kind "Honk-Honk Wedding March," nowhere else in the universe!',
            'Bride B said she liked it way better than being overly serious anyway!',
          ],
        },
        {
          label: 'Next time I will direct traffic for you!',
          reply: [
            'With you guarding the lane, I can relax! Just wave the bus driver to cruise slow!',
            'Actually, having the whole bus toss flower petals as they pass would be epic!',
          ],
        },
      ],
      farewellCloud: 'Cue the exclusive wedding remix!',
    },
    {
      opening: [
        'I already snuck over to Noel’s Christmas gift stall to pick out a surprise for Bride B!',
        'Sure, we just got married, but planning ahead beats scrambling at the last minute!',
      ],
      openingVariants: [
        [
          'Noel said I am the earliest anniversary shopper in the history of the gift stall!',
          'Honestly, it is also my emergency peace offering in case I ever drop a plate!',
        ],
        [
          'Hey, help me choose! Noel has a sparkling crystal ornament and a super plush pillow!',
          'Which one would Bride B adore more? I want it to feel extra thoughtful!',
        ],
      ],
      choices: [
        {
          label: 'The plush pillow—so cozy to hug!',
          reply: [
            'Perfect! She loves soft things, plus maybe she will stop stealing my pillow at night!',
            '...Just kidding! If she wants it, she can have the entire bed for all I care!',
          ],
        },
        {
          label: 'A handwritten thank-you card wins!',
          reply: [
            'Great call! Nothing beats heartfelt words—I will find some nice stationery right away!',
            'My handwriting looks a little like duck tracks, but she will feel every bit of love!',
          ],
        },
      ],
      farewellCloud: 'Prepping a surprise for Bride B!',
    },
    {
      opening: [
        'Do not mind me drawing circles in the air—I am practicing my dishwashing technique!',
        'Since I am bound to wash the dishes anyway, I might as well master Shadowless Scrubbing!',
      ],
      openingVariants: [
        [
          'A good husband plans ahead! I already calculated the ideal soap-to-sparkle ratio!',
          'Even washing dishes in a silver tux, just roll up the sleeves and stay sharp!',
        ],
        [
          'If I scrub the plates until they gleam, will Bride B give me a Husband of the Year trophy?',
          'Honestly, seeing her relax with a warm cup of tea after dinner is reward enough!',
        ],
      ],
      choices: [
        {
          label: 'You are officially the sweetest groom!',
          reply: [
            'Haha, you are making me blush! Taking care of the bunny you love is just natural!',
            'If you ever want to learn my one-paw plate drying move, drop by our cottage!',
          ],
        },
        {
          label: 'Just do not let a soapy plate slip!',
          reply: [
            'Good thing I am only practicing on air! Tomorrow I am stocking up on plastic plates!',
            'Not because I am scared of her—I just do not want her hurting her little paws!',
          ],
        },
      ],
      farewellCloud: 'Shadowless dishwashing in progress!',
    },
    {
      opening: [
        'Taking a quiet breather on the duck pond pier at dusk, watching the ducks swim in pairs!',
        'It reminds me of the first time I met Bride B here—her eyes crinkled up with the exact same smile!',
      ],
      openingVariants: [
        [
          'After such a lively ceremony, listening to the water at dusk makes it finally sink in: I am married!',
          'The sunset sparkles across the pond just like Bride B’s white satin gown!',
        ],
        [
          'Hey, watch the sunset with me for a second! Rare to get five peaceful minutes today!',
          'I was just thinking—on our fiftieth anniversary, we have to take a photo right on this pier!',
        ],
      ],
      choices: [
        {
          label: 'Invite me back for BBQ that day too!',
          reply: [
            'Deal! Even when we are fluffy little bunnies with white whiskers, the feast is on us!',
            'Alright, sunset watched—time to head back and find my bride!',
          ],
        },
        {
          label: 'Whoa, getting super romantic on me!',
          reply: [
            'Haha, I joke around a lot, but on my wedding day I get to be a little sentimental!',
            'Thanks for chatting with me—come on, the night celebration is just getting started!',
          ],
        },
      ],
      farewellCloud: 'Heading back to my Bride B~',
    },
  ],
  ribbonWhite: [
    {
      opening: [
        'At six this morning I hovered over the plaza with ear-helicopter flying to drill Air Shadowless Kicks!',
        'Ten kicks mid-air without touching the ground—that is my newest breakthrough!',
      ],
      openingVariants: [
        [
          'Why warm up jogging on the grass when you can kick high up in the morning breeze?',
          'I got so into it earlier I almost kicked a tiny drifting cloud right in half!',
        ],
        [
          'Ever tried stretching mid-air during ear-helicopter flight? Great altitude and a great view!',
          'Brown Chubby-Legs counted from below—I hit twelve clean kicks in a row today!',
        ],
      ],
      choices: [
        {
          label: 'Careful not to kick your own ears!',
          reply: [
            'Haha, no worries! My sturdy legs pack power, but my precision is one hundred percent!',
            'Though my orange ribbon nearly slipped once—good thing I swooped down and caught it!',
          ],
        },
        {
          label: 'So cool! Teach me how to balance mid-air!',
          reply: [
            'Easy secret—tighten your tummy, eyes locked forward, keep those ears spinning steady!',
            'Six AM tomorrow in the sunny plaza—free training, no sleeping in allowed!',
          ],
        },
      ],
      farewellCloud: 'Air Shadowless Kicks leveled up!',
    },
    {
      opening: [
        'Emergency!! A tiny drop of BBQ honey carrot sauce just landed on my orange polka-dot ribbon!',
        'If I wash it, I will be completely bare plush! What do I do?!',
      ],
      openingVariants: [
        [
          'Help! My neck ribbon is literally all I wear—while it dries, I cannot leave the cottage!',
          'Brown Chubby-Legs just laughed and said, "We are covered in fluff anyway!"',
        ],
        [
          'Just one drop of honey sauce, yet a true Kung Fu master must keep their ribbon spotless!',
          'Luckily I grabbed a damp cloth and am using gentle pressure-point dabs to clean it!',
        ],
      ],
      choices: [
        {
          label: 'Borrow a spare ribbon from Say my name!',
          reply: [
            'Smart! Though I bet she would sneak a floral skirt onto me too—hard to high-kick in that!',
            'I will just let it dry in the sunshine for ten minutes; it will be crisp in no time!',
          ],
        },
        {
          label: 'Your fluff already keeps you stylish!',
          reply: [
            'True, but this orange polka-dot ribbon is my signature—without it, my power feels half gone!',
            'Haha, thanks for cheering me up! Once it is dry, straight back to the boxing gym!',
          ],
        },
      ],
      farewellCloud: 'My ribbon is my master soul!',
    },
    {
      opening: [
        'I tried running across the duck pond from the pier using lightness Kung Fu—splash on step two!',
        'Worst part? A duck quacked twice right beside me like it was giving me zero points!',
      ],
      openingVariants: [
        [
          'How do legends in martial arts tales sprint across water while I make a three-foot splash?',
          'Maybe my sturdy legs have such a strong stance that gravity just likes me too much!',
        ],
        [
          'Those pond ducks are natural water-skimming masters—I should ask them for lessons!',
          'I soaked my fluffy feet, so now I have to sunbathe in the plaza for half an hour!',
        ],
      ],
      choices: [
        {
          label: 'Try practicing with a floatie first!',
          reply: [
            'Never! A master does not need training wheels... okay, maybe one inflatable duck!',
            'When I finally master it, you get the first front-row demo across the pond!',
          ],
        },
        {
          label: 'Ten out of ten for that dramatic splash!',
          reply: [
            'Haha, you appreciate real art! Trained for water-skimming, became diving champion!',
            'Tomorrow I am trying again—I will impress that judgmental duck yet!',
          ],
        },
      ],
      farewellCloud: 'Not giving up on water-skimming!',
    },
    {
      opening: [
        'Last time I challenged Giant B in the west Boxing Gym ring, I landed a flying kick on his tummy!',
        'He did not budge an inch—his fluffy belly bounced me right back like a trampoline!',
      ],
      openingVariants: [
        [
          'I thought the iron frame was the toughest thing in the gym—nope, it is Giant B’s soft tummy!',
          'He even asked, "Did a little mosquito just tap my belly?" Unbelievable!',
        ],
        [
          'Giant B is secretly a grandmaster of the Soft-Cotton Belly style—defeating force with fluff!',
          'After kicking him, I actually ended up leaning on his tummy for five minutes. So comfy!',
        ],
      ],
      choices: [
        {
          label: 'Fluff beats force—Giant B is the boss!',
          reply: [
            'I admit defeat! Next time I will challenge him to a sweet potato eating contest instead!',
            'Wait, he would beat me by ten times there too—I will stick to sparring my twin!',
          ],
        },
        {
          label: 'Try tickling his paws next time!',
          reply: [
            'Haha, sneaky strategy—I love it! Next time I will team up with Mini B!',
            'Just pop ear-helicopters fast if he rolls around laughing, or feel the mini quake!',
          ],
        },
      ],
      farewellCloud: 'Giant B’s tummy beats trampolines!',
    },
    {
      opening: [
        'I already wrote my wish list for Noel—just one item: a titanium-reinforced punching bag!',
        'Regular gym bags wear out too fast; my twin and I need stitching after half an afternoon!',
      ],
      openingVariants: [
        [
          'Noel wiped his brow reading my wish and asked if I really needed something that heavy!',
          'I said no problem—Giant B can haul it, and my twin and I will test-kick it together!',
        ],
        [
          'Everyone else asks Noel for cute plushies, while I am out here requesting hardcore training gear!',
          'If I actually get that reinforced bag, I will guard the gift stall for a whole year!',
        ],
      ],
      choices: [
        {
          label: 'Maybe wish for a dozen spare bags too?',
          reply: [
            'Genius! A dozen spares should last till next summer—fewer repairs for Floral to sew!',
            'I am hopping right back to Noel to add a quick footnote to my list!',
          ],
        },
        {
          label: 'Will a titanium bag hurt to kick?',
          reply: [
            'Wrapped in ten thick layers of soft cotton, of course! Tough core, cozy on my paws!',
            'Once we hang it up, you can be the very first guest to throw a punch!',
          ],
        },
      ],
      farewellCloud: 'Wishing for a super-tough bag!',
    },
  ],
};

export const BATCH2_LINES_ZH: Record<string, string[]> = {
  bean: [
    '彈床一跳差啲掂到雲！',
    '鴨仔企直高過我半個頭！',
    '三粒粟米已經係大餐！',
    '禮物盒就係我嘅豪宅！',
    '夜晚我個影高過巨B！',
    '喺鴨仔池碼頭巡視中～',
    '一片紅蘿蔔大過個碟！',
    '雙引擎迷你戰機起飛！',
    '蠢蠢唔好偷食我粟米！',
    '開個小窗睇廣場行街～',
    '太陽落山我先係最高！',
    '同鴨仔簽和平條約中～',
    '坐喺蜜糖粟米上面！',
    '紫裙配街燈好有氣氛✨',
    '唔好將我當禮物包起！',
    '彈床係我專屬火箭台！',
    '一陣風吹起我條紫裙～',
    '今日由巨B膊頭出發！',
    '細粒一樣可以做大佬！',
    '嚟我紙盒屋飲杯茶吖～',
    '廣場影戲免費入場！',
    '半空同白雪雪兔揮手！',
  ],
  peachy: [
    '搖搖板等緊個好拍檔～',
    '拉低頂帽三秒即瞓著！',
    '波波飛起差啲打結！',
    '紅蘿蔔定燒番薯好呢？',
    '觀光巴士上層好寫意～',
    '同訓覺兔鬥早瞓著！',
    '西面小屋張被暖笠笠～',
    '夕陽同我頂帽襯到絕！',
    '晨早空中波波巡邏隊！',
    '綁個蝴蝶結唔會拍面～',
    '熱辣辣燒番薯當暖蛋！',
    '東北小屋曬太陽最正✨',
    '大B頭先喺下面揮手！',
    '粉紅雲飄過鴨仔池～',
    '蜜汁紅蘿蔔甜滋滋！',
    '白雪雪兔陪我做導遊～',
    'VIP乘客免收車費！',
    '搖搖板停喺正中間！',
    '發夢都要記得食晚飯～',
    '帽繩飄起好似跳舞！',
    '今晚BBQ一人一半！',
    '慢悠悠吹住微風散步～',
  ],
  chloe: [
    '藍色Aygo係我封面道具！',
    '黑衫白領配藍車最絕！',
    '低角度影先顯長腿！',
    '今日同手袋兔開時裝會～',
    '黑裙兔走高冷路線！',
    '我企正中間C位出道✨',
    '自信就係最貴配飾！',
    '拳館沙包應該加碎花！',
    '擂台燈光啱晒行騷！',
    '黃金時刻得嗰十分鐘！',
    '木咀兔唔好擋住盞燈！',
    '夜晚街燈靚過射燈✨',
    '自帶柔焦濾鏡唔使執！',
    '每盞街燈都係停頓位～',
    '飛蛾都係我嘅粉絲！',
    '碼頭波光襯到絕！',
    '借把太陽眼鏡仲型！',
    '拳館都要有時尚靈魂！',
    '細聲拍手咪嘈醒人～',
    '封面大片等你交貨！',
  ],
  bride: [
    '影大合照唔好眨眼呀！',
    '蠢蠢唔好喺頭頂飛過！',
    '頭紗要飄起先夠夢幻✨',
    '小心唔好推親我裙擺！',
    '結B係我專屬保鑣～',
    '揀東北定東南小屋好？',
    '窗邊要擺滿白玫瑰！',
    '玫瑰配粉紅拳套幾襯！',
    '偷偷地盪咗一陣鞦韆～',
    '婚紗盪鞦韆好似公主✨',
    '唔好話俾結B知呀！',
    '夜晚燒腸仔好溫馨～',
    '星星仲閃過我粒珍珠✨',
    '結B唔好燒燶條腸仔！',
    '新婚小屋歡迎嚟飲茶～',
    '轉個圈優雅咁避開！',
    '以茶代酒乾杯啦！',
    '朝早推窗見到花拱門～',
    '搞鬼合照睇返最開心！',
    '多謝大家陪我幸福！',
  ],
  groom: [
    '偷偷地學兩招閃避～',
    '閃避加飛吻最帥氣！',
    '呢套西裝要乾洗㗎！',
    '閃避後抱抱百發百中！',
    '巴士呠呠聲變咗伴奏！',
    '限定版婚禮進行曲♪',
    '提早去禮物檔買驚喜～',
    '買定抱枕做免死金牌！',
    '親手寫張感謝卡最冧～',
    '無影洗碗手特訓中！',
    '捲起袖口依然好型！',
    '買多一打塑膠碟保險啲！',
    '對住空氣練洗碗手勢～',
    '碼頭睇鴨仔一對對游～',
    '夕陽閃到似婚B條裙✨',
    '五十週年再嚟影相！',
    '今日大喜日子感性下～',
    '記住保密唔好講出去！',
    '請大家坐巴士撒花瓣！',
    '返去搵我嘅婚B先～',
  ],
  ribbonWhite: [
    '朝早六點凌空練踢腿！',
    '半空連踢十二下破紀錄！',
    '差啲踢散頭頂朵小雲！',
    '絲帶滴咗滴蜜汁醬！',
    '洗緊絲帶唔敢出門口！',
    '橙色絲帶係我靈魂！',
    '用點穴手輕輕抹乾淨～',
    '輕功水上漂踩咗落水！',
    '隻鴨仔俾我零分咁！',
    '水花夠晒靚值十分！',
    '曬返半個鐘雙腳毛～',
    '向鴨仔拜師學水上漂！',
    '巨B肚腩仲彈過彈床！',
    '太極棉花肚以柔制剛！',
    '下次同巨B鬥食番薯！',
    '聖誕想要超硬沙包！',
    '許願要一打後備沙包！',
    '外層包返十層軟棉花～',
    '聽朝六點廣場特訓！',
    '唔准賴床呀準時到！',
  ],
};

export const BATCH2_LINES_EN: Record<string, string[]> = {
  bean: [
    'One trampoline hop near the clouds!',
    'That duck is taller than me!',
    'Three corn kernels = a whole feast!',
    'A small gift box is my luxury villa!',
    'My night shadow beats Giant B!',
    'Patrolling the duck pond pier~',
    'One carrot slice beats a dinner plate!',
    'Twin-engine micro jet taking off!',
    'Silly, hands off my butter corn!',
    'Cutting a tiny window in my box~',
    'Tallest bunny once the sun sets!',
    'Signing a duck peace treaty~',
    'Riding high on golden butter corn!',
    'Street lamps glow on my skirt ✨',
    'Please do not wrap me as a gift!',
    'The trampoline is my launchpad!',
    'Tall shadows for a tiny boss!',
    'Waving at Snowy from mid-air!',
  ],
  peachy: [
    'Waiting for a seesaw partner~',
    'Hood pulled down = asleep in 3s!',
    'Pom-poms nearly tangled mid-air!',
    'Honey carrot or sweet potato tonight?',
    'Top-deck bus breeze feels so nice~',
    'Nap contest against Sleepy today!',
    'West cottage blanket is so warm~',
    'My pink hood matches the sunset!',
    'Morning pom-pom sky patrol!',
    'Tie a neat bow—no more cheek boops~',
    'Hot sweet potato paw-warmer!',
    'NE cottage sunbeams are pure gold ✨',
    'Big B waved from the plaza below!',
    'Drifting like a pink cloud~',
    'Snowy joined my tour bus guide gig~',
    'VIP riders get free bus tickets!',
    'Balancing right in the middle!',
    'Wake me up before dinner time~',
  ],
  chloe: [
    'Blue Aygo = my next cover prop!',
    'Black sweater + blue car = chic!',
    'Shoot low for runway legs!',
    'Styling summit with Poppy today~',
    'Velvet brings the cool elegance!',
    'Center stage debut starts now ✨',
    'Confidence is the rarest piece!',
    'Punching bags need floral trim!',
    'Ring lights are great for a runway!',
    'Golden hour is only ten minutes!',
    'Muzui, step out of my spotlight!',
    'Street lamps beat Milan spotlights ✨',
    'Built-in soft-focus glow tonight!',
    'Every lamp post is a pose stop~',
    'The moths are my loyal fan club!',
    'Golden pond ripples look iconic!',
    'Even gyms deserve high fashion!',
  ],
  bride: [
    'No blinking in the group photo!',
    'Silly, no flying over our heads!',
    'Let the veil float nice and dreamy ✨',
    'Careful around my long satin train!',
    'Groom B is my personal bodyguard~',
    'NE cottage or SE cottage?',
    'White roses on every windowsill!',
    'Roses plus pink gloves—our vibe!',
    'Snuck a quick ride on the swings~',
    'Swinging in a gown feels magical ✨',
    'Keep the swing ride a secret!',
    'Midnight campfire sausage hits right~',
    'Stars sparkle brighter than pearls ✨',
    'Groom B, do not burn that sausage!',
    'Drop by our cottage for tea soon~',
    'Twirl gracefully out of the way!',
    'Goofy photos make the best memories!',
  ],
  groom: [
    'Secretly drilling smooth dodges~',
    'Sidestep plus a blown kiss!',
    'Careful, this tux is dry-clean only!',
    'Dodge-into-a-hug never fails!',
    'Bus honks became our wedding beat!',
    'Exclusive honk-honk march ♪',
    'Early shopping at the gift stall~',
    'Plush pillow = peace offering!',
    'Handwritten thank-you card wins~',
    'Shadowless dishwashing training!',
    'Rolled-up sleeves, still sharp!',
    'Stocking up on plastic plates!',
    'Practicing scrubbing on thin air~',
    'Watching the ducks swim in pairs~',
    'Sunset gleams like Bride B’s gown ✨',
    'Fifty-year photo right on this pier!',
    'Heading back to my Bride B~',
  ],
  ribbonWhite: [
    '6 AM Air Shadowless Kick drills!',
    'Twelve mid-air kicks—new record!',
    'Almost kicked a tiny cloud apart!',
    'Honey sauce landed on my ribbon!',
    'Ribbon is drying—cannot go out!',
    'My orange ribbon is my master soul!',
    'Gentle dab-cleaning my bow~',
    'Water-skimming ended in a splash!',
    'That duck just scored me zero!',
    'Ten out of ten for the big splash!',
    'Sunbathing my damp fluffy paws~',
    'Taking lessons from pond ducks!',
    'Giant B’s tummy beats trampolines!',
    'Soft-cotton belly style wins!',
    'Wishing Noel for a tougher bag!',
    'Adding a dozen spare bags to the list!',
    '6 AM plaza training—no sleeping in!',
  ],
};
