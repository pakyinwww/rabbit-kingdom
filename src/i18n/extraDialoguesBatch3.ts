import type { DialogueScript } from './dialogues';

export const BATCH3_DIALOGUES_ZH: Record<string, DialogueScript[]> = {
  ribbonTan: [
    {
      opening: [
        '練功之前，首先要將呢條薄荷綠波點頸帶綁到左右對稱。🎀',
        '我全身得呢一條絲帶，蝴蝶結歪咗一毫米，心境就未夠平靜啦。',
      ],
      openingVariants: [
        [
          '早晨呀～你睇下我條薄荷綠波點絲帶，今日係咪特別企理？🎀',
          '我成身唔著衫，全靠呢條頸帶撐起成個道場嘅氣場㗎。',
        ],
        [
          '頭先熨完條薄荷綠波點頸帶，心情即刻舒暢晒。🎀',
          '對習武嘅兔仔嚟講，打好一個結，已經係半堂修身課。',
        ],
      ],
      choices: [
        {
          label: '睇落好工整，教我打結！',
          reply: [
            '好有慧根！口訣係「左繞如風、右拉似雲、輕輕收尾」。✨',
            '唔好拉得太緊呀，留返少少空間俾頸仔透氣同食甜品！',
          ],
        },
        {
          label: '啲波點數唔數得清呀？',
          reply: [
            '哈哈，我曾經閉關數過一次，數到第三十八粒就忍唔住瞓著咗。😌',
            '或者咁先係波點嘅奧義——數唔清，就唔好執著啦。',
          ],
        },
      ],
      farewellCloud: '頸帶工整，心境自然靜。🎀',
    },
    {
      opening: [
        '你聽唔聽到西面拳館入面，沙包「砰、砰」嘅回音？🥊',
        '其實唔使出盡全力，用毛茸茸嘅拳頭輕輕聽聲，都係上乘修行。',
      ],
      openingVariants: [
        [
          '頭先喺拳館企咗陣，發覺沙包輕輕搖晃嘅節奏好治癒。🥊',
          '我冇出手打佢㗎，淨係合埋眼聽佢同陣風講秘密。',
        ],
        [
          '想唔想嚟西面拳館上堂靜音課？今日唔打擂台，純粹聽沙包。🥊',
          '每一下輕拍都好似心跳聲咁，聽完個人會即刻唔再心急。',
        ],
      ],
      choices: [
        {
          label: '咁我同你一齊輕輕拍兩下！',
          reply: [
            '好呀，跟住我嘅拍子：一、二、吸氣、再「砰」一下～✨',
            '嘩，你呢拳雖然軟綿綿，但係節奏感滿分喎！',
          ],
        },
        {
          label: '白色粗腳兔係咪打得大力啲？',
          reply: [
            '佢有時熱血起上嚟，會打到成個沙包轉圈圈㗎，哈哈。🥊',
            '不過佢收工之後，會好溫柔咁幫個沙包拍返鬆啲棉花。',
          ],
        },
      ],
      farewellCloud: '輕拳聽節奏，急唔嚟㗎。🥊',
    },
    {
      opening: [
        '操完功之後，我去西南面 BBQ 爐煨咗條蜜糖番薯。🍠',
        '外皮雖然微微燶，但入面又暖又甜——練武嘅人最應該學呢種境界。',
      ],
      openingVariants: [
        [
          '聞唔聞到陣番薯香？頭先喺 BBQ 營火邊忍唔住坐咗陣。🍠',
          '唔好以為做師父就一定要戒口，暖笠笠嘅甜味先係真功夫！',
        ],
        [
          '我啱啱用煨番薯悟出咗一條新道理，你想唔想聽下？🍠',
          '外面要經得起火候，裡面要保留溫柔同綿密，係咪好有哲理？',
        ],
      ],
      choices: [
        {
          label: '聽落似係為食搵藉口喎！',
          reply: [
            '咳咳……師父嘅嘢，點可以叫搵藉口呢，呢啲叫「以食入道」。😆',
            '唔好爆我響口呀，陣間分半條最甜嘅俾你！',
          ],
        },
        {
          label: '有冇留返條俾白色粗腳兔？',
          reply: [
            '梗係有啦！我唔留俾佢，佢陣間會喺我耳邊練獅吼功㗎。🍠',
            '佢仲叫我順便幫佢整條牛油粟米，真係兩兄弟一條胃。',
          ],
        },
      ],
      farewellCloud: '練完功食番薯，最補！🍠',
    },
    {
      opening: [
        '黃昏搭開篷觀光巴士吹風，其實比想像中更加考驗定力。🚌',
        '望住街燈一盞接一盞著起，耳仔俾風吹到飄呀飄，但心要穩如泰山。',
      ],
      openingVariants: [
        [
          '你試過喺傍晚坐開篷巴士頂層未？我頭先坐咗一個圈。🚌',
          '街燈啲暖光掠過塊面嗰陣，成條村好似一幅會郁嘅畫。',
        ],
        [
          '陣間天黑前，我打算去搭轉開篷巴士，順便巡視下村莊氣場。🚌',
          '喺上面望落去，連巨B同花裙兔都變得細細粒，好寧靜。',
        ],
      ],
      choices: [
        {
          label: '我陪你坐最前排食風！',
          reply: [
            '太好啦！我負責睇風景，你負責提醒我幾時要縮低耳仔。✨',
            '放心，我會保持微笑，唔會俾陣風吹到個樣變形嘅。',
          ],
        },
        {
          label: '你有冇喺車上面偷練拳？',
          reply: [
            '哈哈，巴士行緊嗰陣唔好亂郁呀，安全第一先係真正嘅武德！🚌',
            '不過我暗中用對粗腳掌穩穩吸住車廂地板，當係靜態訓練。',
          ],
        },
      ],
      farewellCloud: '坐巴士吹風，一樣係修行。🚌',
    },
    {
      opening: [
        '北面遊樂場張搖搖板，其實係全村最深奧嘅平衡器材。⚖️',
        '一上一下、一輕一重，要兩個兔仔互相遷就，先可以停喺正中間。',
      ],
      openingVariants: [
        [
          '我頭先企喺北面搖搖板隔離觀察咗好耐，覺得好有禪意。⚖️',
          '太用力推會彈飛對手，太輕力又起唔到，同切磋功夫一模一樣。',
        ],
        [
          '想唔想嚟北面遊樂場試下「搖搖板陰陽平衡術」？⚖️',
          '如果我哋可以凌空靜止三秒，我就封你做粗腳道場榮譽弟子！',
        ],
      ],
      choices: [
        {
          label: '嚟呀！睇下邊個重心穩！',
          reply: [
            '接招啦！我數三聲一齊離地——一、二、三……咦，掂呀！✨',
            '你對腳掌雖然冇我咁粗，但平衡感真係唔講得笑喎。',
          ],
        },
        {
          label: '我驚推得太大力飛走你！',
          reply: [
            '哈哈，就算真係飛起咗，我都會喺半空擺個靚甫士先落地。😌',
            '或者你可以順便輕輕推我一吓，試下我嘅毛絨緩衝功！',
          ],
        },
      ],
      farewellCloud: '一上一下，記得搵到平衡。⚖️',
    },
  ],
  shaggy: [
    {
      opening: [
        '我真係要再三聲明——我唔係啤啤熊！我係堂堂正正嘅長毛兔！😤',
        '你睇清楚我對耳仔呀，只係右邊嗰隻比較隨性咁垂落嚟啫！',
      ],
      openingVariants: [
        [
          '頭先喺廣場經過，竟然有兔仔遠望以為我係一隻巨型啤啤熊……😤',
          '呢個深藍白格仔蝴蝶結明明咁有兔仔王子嘅氣質，點會認錯呀？',
        ],
        [
          '唉，生得太大隻同太毛茸茸，原來都係一種甜蜜嘅煩惱。😤',
          '你話我係咪一點都唔似啤啤熊？快啲俾我聽句公道說話！',
        ],
      ],
      choices: [
        {
          label: '你明明係全村最型長毛兔！',
          reply: [
            '哎呀……你講得咁直接，我啲毛都要開心到豎起嚟啦。✨',
            '下次邊個再叫錯我，我就派你做我嘅官方發言人！',
          ],
        },
        {
          label: '但係攬落去似啤啤熊喎～',
          reply: [
            '……唔、唔准用呢招軟化我！雖然我攬落去係比啤啤熊軟十倍。😳',
            '好啦，淨係俾你偷偷咁形容一次，出到去要叫我 ROSE 呀！',
          ],
        },
      ],
      farewellCloud: '記住呀，我係兔仔 ROSE！🎀',
    },
    {
      opening: [
        '你有冇試過喺北面遊樂場盪鞦韆，盪到最高點嗰陣合埋眼？🌿',
        '陣風吹起我個格仔蝴蝶結同長毛，簡直好似愛情片慢動作海報！',
      ],
      openingVariants: [
        [
          '頭先我去盪咗陣鞦韆，個腦自動播起好浪漫嘅結他聲。🌿',
          '每次衝上半空，我都覺得自己係電影入面最瀟灑嘅男主角。',
        ],
        [
          '唔好笑我呀，其實我好鍾意喺黃昏去北面遊樂場吹風盪鞦韆。🌿',
          '嗰種耳邊呼呼聲，再加埋我啲長毛飛起，氛圍感即刻爆燈！',
        ],
      ],
      choices: [
        {
          label: '我幫你喺後面推高啲！',
          reply: [
            '好呀，記得推得溫柔又有節奏，唔好飛到撞落粉紅滑梯呀！✨',
            '準備好未？一、二、三——燈光、微風、Action！',
          ],
        },
        {
          label: '順便睇下有冇吹亂啲毛？',
          reply: [
            '你咁問我即刻緊張添……算啦，微亂先叫做「頹廢美」嘛！😌',
            '不過落返地之後，我都係要搵手袋兔借把迷你梳執返下。',
          ],
        },
      ],
      farewellCloud: '陣風起啦，主角要出場。🌿',
    },
    {
      opening: [
        '趁婚B同結B唔喺東面教堂，我頭先去花門下面試咗幾個角度。📸',
        '唔係結婚呀！純粹覺得啲花配我個深藍白格仔結，影寫真一定好靚。',
      ],
      openingVariants: [
        [
          '東面結婚教堂嗰道花門，真係全村採光最好嘅打卡位。📸',
          '我頭先企喺紅地氈旁邊望向遠方，感覺可以印落唱片封面！',
        ],
        [
          '偷偷話你知，我一直好想喺東面教堂前影輯文青寫真集。📸',
          '唔使太誇張，淨係影我垂低右耳望住花瓣嘅側面就夠殺食。',
        ],
      ],
      choices: [
        {
          label: '我幫你揸相機影返輯！',
          reply: [
            '真係㗎？！你要記得由低少少影上嚟，顯得我隻垂耳更有故事感！✨',
            '第一張叫《風中嘅格仔》，第二張叫《花門下等一個人》。',
          ],
        },
        {
          label: '係咪想印做限量明信片？',
          reply: [
            '你竟然睇穿咗我嘅心事！聖誕兔仲話可以幫我包成禮物送人添。📸',
            '不過限量一張就好啦——直接送俾今日肯陪我傾偈嘅你！',
          ],
        },
      ],
      farewellCloud: '花門下面，側面最靚仔。📸',
    },
    {
      opening: [
        '黃昏企喺鴨仔池碼頭望住水面，我個腦會自動響起專屬 BGM。🌅',
        '街燈倒映喺水度閃下閃下，連游緊水嘅鴨仔都好似跟住節拍郁。',
      ],
      openingVariants: [
        [
          '你鍾唔鍾意夜晚企喺碼頭邊聽水聲？我覺得好有電影感。🌅',
          '街燈一著，金色嘅光灑落水面，成個世界突然靜得好溫柔。',
        ],
        [
          '頭先我喺鴨仔池邊企到唔捨得走，因為日落嘅顏色實在太靚。🌅',
          '每一隻鴨仔游過留低嘅波紋，都好似幫今日畫上靚靚句號。',
        ],
      ],
      choices: [
        {
          label: '不如你哼兩句你個 BGM？',
          reply: [
            '嗯嗯……「啦啦～答答啦～♪」係咪好似好輕柔嘅晚風？🎵',
            '聽住呢段旋律企喺你隔離，感覺今日嘅煩惱都沉晒落池底。',
          ],
        },
        {
          label: '小心企得太出跌落水呀！',
          reply: [
            '哈哈，放心啦！我對毛茸茸大腳掌抓地力好強㗎——應該係。😳',
            '萬一真係濕咗身，我縮細一半就真係會變咗一隻濕水小熊啦！',
          ],
        },
      ],
      farewellCloud: '碼頭晚風，配樂剛剛好。🌅',
    },
    {
      opening: [
        '用耳仔直升機飛上天雖然好爽，但我真係好擔心會吹亂個髮型。🚲',
        '相比之下，踩住架花籃單車慢慢喺村度兜風，優雅得好多呀。',
      ],
      openingVariants: [
        [
          '每次見到大家轉動耳仔飛上天，我都好佩服佢哋唔怕啲毛打結。🚲',
          '我隻右耳咁有個性，都係踏踏實實踩花籃單車比較適合我。',
        ],
        [
          '如果揀出門工具，你會揀耳仔直升機定係花籃單車？🚲',
          '我投花籃單車一票，叮叮兩聲經過廣場，幾咁溫柔浪漫。',
        ],
      ],
      choices: [
        {
          label: '飛上天睇風景都好浪漫喎！',
          reply: [
            '講起上嚟又係喎……喺雲朵下面俯瞰成條村，好似夢境咁。✨',
            '咁下次你飛喺前面幫我擋風，我就肯試下跟住你起飛啦！',
          ],
        },
        {
          label: '我鍾意聽花籃單車叮叮聲！',
          reply: [
            '果然係知音！「叮叮——」一聲，成個下午都變得慢活起嚟。🚲',
            '不如我載埋你，喺花籃插多兩朵小花，圍住廣場轉一圈！',
          ],
        },
      ],
      farewellCloud: '叮叮～慢活先至最浪漫。🚲',
    },
  ],
  heartie: [
    {
      opening: [
        '呢件米白心心針織衛衣乜都好，係兩條長抽繩成日唔聽話。🧶',
        '頭先經過鴨仔池，有隻鴨仔仲以為我條抽繩係麵條，差啲啄埋嚟！',
      ],
      openingVariants: [
        [
          '唉呀，頭先喺北面轉轉盤玩咗兩圈，衛衣兩條抽繩差啲飛上天。🧶',
          '左邊甩一吓、右邊甩一吓，搞到我好似裝咗兩條天線咁。',
        ],
        [
          '你幫我睇下，我件衛衣兩條抽繩而家係咪一邊長一邊短？🧶',
          '明明出門口前拉到平平齊齊，行兩步佢哋又自己走晒位。',
        ],
      ],
      choices: [
        {
          label: '幫你綁個可愛蝴蝶結啦！',
          reply: [
            '哈哈，好呀！大B 2號頭先都話想幫我綁，但我驚佢綁成死結。🧶',
            '你手勢咁溫柔，綁完之後行路都唔怕佢哋周圍拍打啦！',
          ],
        },
        {
          label: '甩下甩下其實好有型喎！',
          reply: [
            '係咩？咁下次我行快啲，俾佢哋喺背後飄到似披風咁！✨',
            '不過近住 BBQ 爐或者鴨仔嗰陣，我都係乖乖塞返入領口安全啲。',
          ],
        },
      ],
      farewellCloud: '抽繩整好，安心出發啦！🧶',
    },
    {
      opening: [
        '今日又俾兔仔認錯我做大B 2號啦，佢仲好熱情咁同我講尋日嘅事。😄',
        '我唔好意思即刻打斷佢，聽佢講晒先笑住話「我係原版大B呀」。',
      ],
      openingVariants: [
        [
          '頭先蠢蠢喺對面街向我狂揮手，行近先發現佢其實係搵大B 2號。😄',
          '哈哈，其實都幾開心嘅，證明我哋兩個嘅默契同笑容一樣暖嘛。',
        ],
        [
          '你平時分唔分得出我同大B 2號？好多兔仔遠睇都會搞亂㗎。😄',
          '雖然外型好似，但我睇嘢靠右眼同直覺，有自己一套步伐㗎。',
        ],
      ],
      choices: [
        {
          label: '我一眼就認得出係你啦！',
          reply: [
            '真係㗎？聽到你咁講，心口即刻暖笠笠。💛',
            '放心，無論幾多人認錯，我都會記住邊個係第一眼認出我嘅朋友。',
          ],
        },
        {
          label: '不如你哋兩個拍檔整蠱大家？',
          reply: [
            '哈哈，我唔忍心嚇親吊頸兔同花裙兔啦，萬一佢哋以為睇到重影！😄',
            '不過一齊企喺廣場門口做雙胞胎保安，聽落好似幾威水。',
          ],
        },
      ],
      farewellCloud: '認錯唔緊要，我都喺度！💛',
    },
    {
      opening: [
        '好多人好奇，我左眼睇唔到，點解揸架鮮藍色 Toyota Aygo 仲咁穩。🚗',
        '其實秘訣好簡單——多擰少少頭睇倒後鏡，再加上信自己嘅直覺！',
      ],
      openingVariants: [
        [
          '架鮮藍色 Toyota Aygo 細細架又易睇位，揸起身特別順手。🚗',
          '我用一隻眼加埋對耳仔聽聲，邊度有小兔仔經過我一早感覺到㗎。',
        ],
        [
          '頭先擦乾淨咗藍色 Aygo 塊倒後鏡，反光閃閃令，好有精神。🚗',
          '唔使睇得最遠，最緊要係睇得清、行得穩，安全帶大家返屋企。',
        ],
      ],
      choices: [
        {
          label: '你真係全村最穩陣嘅司機！',
          reply: [
            '多謝讚賞！下次你想去教堂影相定去拳館，隨時叫我車你。🚗',
            '免費接送，車費只需要一個燦爛嘅笑容就夠晒！',
          ],
        },
        {
          label: '下次載我去兜個大圈呀！',
          reply: [
            '冇問題！我揀條沿住鴨仔池同廣場嘅風景線，慢慢開俾你吹風。✨',
            '記住扣好安全帶，我轉彎會特別溫柔，唔會fing親你嘅！',
          ],
        },
      ],
      farewellCloud: '慢慢揸，最緊要穩穩陣陣。🚗',
    },
    {
      opening: [
        '陣間黃昏我打算去西南面 BBQ 爐，幫大家燒啲蜜糖紅蘿蔔。🥕',
        '吊頸兔同訓覺兔成日容易燒燶，我喺度睇住火候，佢哋就食得開心。',
      ],
      openingVariants: [
        [
          'BBQ 營火邊最啱就係做大哥哥——負責反粟米、掃蜜糖、遞食物。🥕',
          '睇住大家食到嘴角黐滿醬汁，我覺得比自己食仲要滿足。',
        ],
        [
          '你想唔想食金黃色嘅牛油粟米？我今晚坐鎮 BBQ 爐，包你滿意！🥕',
          '我對火候嘅直覺好準㗎，聽聲同聞香就知幾時剛好熟透。',
        ],
      ],
      choices: [
        {
          label: '我幫你一齊掃蜜糖啦！',
          reply: [
            '好呀，多雙手幫手一定更快熟！你負責掃蜜糖，我負責睇火。🔥',
            '第一條最靚最甜嘅蜜糖紅蘿蔔，一定留俾我嘅好拍檔先！',
          ],
        },
        {
          label: '你自己都要記得食飽呀！',
          reply: [
            '哈哈，好少人會提醒我呢句，多謝你咁細心。💛',
            '放心，我會留一串肥美嘅棉花糖俾自己，烤到外脆內軟先收工！',
          ],
        },
      ],
      farewellCloud: '陣間 BBQ 爐見，包你食飽！🥕',
    },
    {
      opening: [
        '夜晚返小屋準備瞓覺前，我好鍾意企喺門口靜靜聽一陣風聲。🌙',
        '聽到鴨仔池好平靜、街燈暖暖哋，我就知成條村今日都好安全。',
      ],
      openingVariants: [
        [
          '天黑之後，成條村嘅聲音會變得好清晰，聽得出大家係咪準備休息。🌙',
          '你咁夜仲未瞓呀？不如一齊坐多陣，當係幫今日收個尾。',
        ],
        [
          '我雖然少咗一隻眼睇風景，但夜晚靠聽聲同感覺，一樣覺得好安心。🌙',
          '最緊要係知道身邊嘅朋友都好好，咁我今晚就可以一覺瞓到天光。',
        ],
      ],
      choices: [
        {
          label: '有你喺度，大家先至咁安心。',
          reply: [
            '其實我都係因為有你哋陪住，先可以咁放心地做個大哥哥。🌙',
            '今日辛苦你啦，記得早啲返小屋蓋好張被呀！',
          ],
        },
        {
          label: '聽朝見啦，發個好夢呀！',
          reply: [
            '好呀，希望我今晚發夢會見到全村一齊去海邊野餐。✨',
            '晚安啦，聽朝太陽出嚟，我再同你一齊迎接新一日！',
          ],
        },
      ],
      farewellCloud: '夜啦，記得返去好好休息。🌙',
    },
  ],
  velvet: [
    {
      opening: [
        '頭先同白雪雪兔一齊企喺陽光廣場，好似一對會行路嘅鋼琴鍵。🎹',
        '全黑配全白，唔使任何花巧，已經係全村最耐看嘅組合。',
      ],
      openingVariants: [
        [
          '你覺得我同白雪雪兔嘅「黑白配」，係咪好似時裝雜誌封面？🎹',
          '佢行過嚟挽住我隻手嗰陣，我仲要專登擺個酷酷嘅表情忍住唔笑。',
        ],
        [
          '有啲兔仔鍾意七彩繽紛，我就偏愛同白雪雪兔玩極簡黑白。🎹',
          '企埋一齊嗰陣，佢負責發光，我負責幫佢襯托出最靚嘅對比。',
        ],
      ],
      choices: [
        {
          label: '你哋兩個企埋一齊超有型！',
          reply: [
            '……咳，咁你眼光都幾唔錯嘛，比我預期中識欣賞。🖤',
            '下次叫埋你企喺我哋中間影張相，幫呢幅黑白畫加點色彩。',
          ],
        },
        {
          label: '其實你忍笑忍得好辛苦啦！',
          reply: [
            '邊、邊有呀！我係專業嘅冷酷派黑裙兔嚟㗎……好啦，有少少啦。😳',
            '白雪雪兔成日突然講冷笑話，想唔笑真係好難㗎嘛。',
          ],
        },
      ],
      farewellCloud: '黑白絕配，低調先最靚。🎹',
    },
    {
      opening: [
        '……你頭先冇見到我喺東面教堂條紅地氈度行貓步呀嘛？💃',
        '我唔係貪靚，只係趁冇人，測試下條紅地氈嘅絨毛夠唔夠柔軟啫！',
      ],
      openingVariants: [
        [
          '黃昏街燈照落東面教堂條紅地氈嗰陣，氣氛真係好似時裝騷。💃',
          '我頭先忍唔住行咗兩步……喂，你係幾時企喺後面睇住㗎？！',
        ],
        [
          '唔准同其他人講呀，我有時會去東面教堂偷偷練習轉身甫士。💃',
          '著住呢條無袖小黑裙，點可以浪費咁靚嘅紅地氈同燈光呀。',
        ],
      ],
      choices: [
        {
          label: '行得超專業，我俾滿分十分！',
          reply: [
            '哼……算你識貨！咁頭先嗰個定格轉身，你有冇睇清楚？✨',
            '如果唔介意，陣間可以再行多一次——淨係俾你呢個觀眾睇。',
          ],
        },
        {
          label: '放心，我會幫你保守秘密！',
          reply: [
            '呢句先似樣嘛。其實……俾你見到都唔係好尷尬嘅。🖤',
            '作為封口費，下次一齊去廣場，我俾你揀今日行邊條路。',
          ],
        },
      ],
      farewellCloud: '紅地氈嘅事，唔准周圍講！💃',
    },
    {
      opening: [
        '我去 BBQ 營火邊好想食燒棉花糖，但又超驚滴到條小黑裙。🍡',
        '白色糖漿黐落黑色裙面，就算再冷靜，我都會即刻慌張㗎！',
      ],
      openingVariants: [
        [
          '著小黑裙去燒烤，簡直係全村最高難度嘅挑戰。🍡',
          '蜜糖紅蘿蔔好香、棉花糖又好甜，但一唔小心就會留低白印。',
        ],
        [
          '我頭先企喺 BBQ 爐外圍望咗好耐，唔敢企得太埋怕惹到炭灰。🍡',
          '唔好笑我姿整呀，呢條裙係我最鍾意嘅戰衣嚟㗎！',
        ],
      ],
      choices: [
        {
          label: '我幫你燒好再遞俾你食！',
          reply: [
            '咦……咁樣好似好唔好意思……但係有人幫手真係安心好多。😳',
            '唔該你要金黃微脆、入面暖暖哋嗰種！我會企喺旁邊陪你傾偈。',
          ],
        },
        {
          label: '搵手袋兔借條餐巾墊住！',
          reply: [
            '聰明喎！佢個小白耳手袋入面一定有最靚嘅餐巾紙。🍡',
            '睇嚟我唔使為咗形象放棄甜品啦，多謝你呢個好提議！',
          ],
        },
      ],
      farewellCloud: '要食甜品，亦要保住條裙！🍡',
    },
    {
      opening: [
        '夜晚坐喺開篷觀光巴士頂層最前排，靜靜睇住街燈掠過，好舒服。🚌',
        '唔使講好多嘢，吹住微風望住星星，係我最鍾意嘅放空方式。',
      ],
      openingVariants: [
        [
          '你試過喺夜晚搭開篷巴士未？上面涼浸浸，又冇乜人爭位。🚌',
          '望住成條村嘅小屋亮起暖黃燈光，心入面會突然變得好軟綿綿。',
        ],
        [
          '陣間我想去搭轉開篷巴士頂層睇星，你要唔要一齊？🚌',
          '放心，我唔會逼你一直傾偈，靜靜坐喺隔離吹風就已經好好。',
        ],
      ],
      choices: [
        {
          label: '好呀，我陪你靜靜睇星。',
          reply: [
            '嗯……同你一齊，連唔出聲嗰陣都覺得好自在。✨',
            '如果一陣見到流星，記得第一時間拍一拍我隻手呀。',
          ],
        },
        {
          label: '夜晚著無袖裙會唔會凍呀？',
          reply: [
            '我啲兔毛好厚實㗎……不過有人咁關心我，即刻覺得暖晒。🖤',
            '真係有少少凍嘅話，我就坐埋你隔離少少借下暖氣啦！',
          ],
        },
      ],
      farewellCloud: '頂層吹風，星星特別近。🚌',
    },
    {
      opening: [
        '我企喺北面粉紅滑梯前面唔係想玩呀，我只係……欣賞下個色調對比。🛝',
        '黑色裙配粉紅色滑梯，視覺上應該幾有趣……好啦，其實我想瀡一次。',
      ],
      openingVariants: [
        [
          '北面遊樂場嗰條粉紅滑梯，唔知點解每次經過都會望多兩眼。🛝',
          '平時我都扮得好成熟，如果突然瀡落嚟，會唔會好破壞形象呀？',
        ],
        [
          '……如果我話我想去玩粉紅滑梯同盪鞦韆，你會唔會笑我細路女？🛝',
          '就算係行冷酷路線嘅兔仔，有時都想「咻」一聲放低所有煩惱㗎。',
        ],
      ],
      choices: [
        {
          label: '一齊瀡！唔會有人笑你嘅！',
          reply: [
            '真係？咁我數三聲一齊瀡落去，你唔准偷拍我開心到飛起個樣呀！😳',
            '「咻——」嘩，原來吹住風瀡落嚟真係好解壓呀！多謝你！',
          ],
        },
        {
          label: '我幫你喺下面睇水兼接住！',
          reply: [
            '咁貼心㗎……有你喺滑梯底等我，我即刻唔怕醜啦。✨',
            '準備好啦，黑裙兔要優雅咁降落喺你面前囉！',
          ],
        },
      ],
      farewellCloud: '偶爾瀡下粉紅滑梯，唔錯！🛝',
    },
  ],
  poppy: [
    {
      opening: [
        '除咗糖果，我個小白耳手袋入面其實仲裝咗全村萬能應急包！👜',
        '膠布、紙巾、迷你梳、仲有貼紙——邊隻兔仔有需要，我即刻拎得出！',
      ],
      openingVariants: [
        [
          '大家都以為小白耳淨係識裝零食，其實佢係一個百寶袋嚟㗎！👜',
          '上次 ROSE 吹亂咗啲毛，都係靠我即場拎把迷你梳救返佢！',
        ],
        [
          '你想唔想睇下我今日幫小白耳準備咗啲咩秘密法寶？👜',
          '雖然佢個袋睇落細細個，但只要疊得整齊，乜嘢法寶都塞得入。',
        ],
      ],
      choices: [
        {
          label: '你有冇帶多張靚靚貼紙？',
          reply: [
            '梗係有啦！呢張係閃閃星星，呢張係粉紅兔仔頭，你揀邊張？✨',
            '俾你貼喺心口，代表你係今日最值得讚賞嘅乖乖兔仔！',
          ],
        },
        {
          label: '揹咁多嘢會唔會好重呀？',
          reply: [
            '一啲都唔重！每樣都係迷你版，而且可以幫到朋友就特別輕身。👜',
            '加上小白耳好乖㗎，佢自己都好鍾意做大家嘅小幫手！',
          ],
        },
      ],
      farewellCloud: '有需要隨時搵小白耳幫手！👜',
    },
    {
      opening: [
        '我陣間想踩花籃單車，由東北池邊出發送士多啤梨糖俾花裙兔同巨B！🚲',
        '我會將小白耳穩穩放喺車頭個花籃入面，等佢一齊睇風景。',
      ],
      openingVariants: [
        [
          '「手袋兔外賣專線」今日營業啦！用花籃單車免費送到門口。🚲',
          '頭先執好晒一包二包莓果糖，準備出發去巡迴派俾大家！',
        ],
        [
          '踩花籃單車去送下午茶，陣風吹起我條燈芯絨裙，感覺好似去冒險。🚲',
          '小白耳兩隻粉紅耳仔喺花籃度彈下彈下，可愛到不得了！',
        ],
      ],
      choices: [
        {
          label: '我跟住你一齊去做派糖員！',
          reply: [
            '太好啦！有你幫手撳鐘仔同講「下午茶到啦」，一定更快樂！✨',
            '送完俾巨B同花裙兔，我哋最後一包就留返俾自己喺廣場食！',
          ],
        },
        {
          label: '記得轉彎唔好甩跌小白耳！',
          reply: [
            '放心放心，我會用條軟綿綿絲帶輕輕扣實佢喺花籃度！🚲',
            '而且我踩得好慢好穩，順便可以同經過嘅鴨仔講聲早晨！',
          ],
        },
      ],
      farewellCloud: '叮叮～甜甜外賣出發囉！🚲',
    },
    {
      opening: [
        '今朝清晨喺東北池邊散步，發現朝霞嘅顏色同我條蜜桃莓果燈芯絨裙一模一樣！🍑',
        '企喺碼頭邊望住倒影，連小白耳都好似浸喺一碗粉橙色嘅果汁入面。',
      ],
      openingVariants: [
        [
          '你試過一朝早嚟東北鴨仔池碼頭未？草地仲有少少露水，空氣好清新。🍑',
          '我著住呢條蜜桃莓果燈芯絨裙，行喺池邊覺得自己都變咗一粒甜果。',
        ],
        [
          '頭先同小白耳喺池邊數水波紋，陽光灑落嚟嗰陣成條裙都暖笠笠。🍑',
          '燈芯絨摸落去一坑一坑咁，特別適合配一個慢悠悠嘅早晨。',
        ],
      ],
      choices: [
        {
          label: '你條裙今日真係特別耀眼！',
          reply: [
            '嘻嘻，多謝你！我一早起身都係特別開心先揀呢條出嚟著。✨',
            '襯埋我一身黑漆漆嘅毛色，係咪好似一塊夾心朱古力莓果蛋糕？',
          ],
        },
        {
          label: '有冇順便帶支潤唇膏呀？',
          reply: [
            '有呀！蜜桃味嘅，已經乖乖訓喺小白耳最入面嗰格啦。🍑',
            '你咁細心，下次一齊出門去野餐我一定第一個預埋你！',
          ],
        },
      ],
      farewellCloud: '清晨池邊，甜過蜜桃糖。🍑',
    },
    {
      opening: [
        '我一直好想喺東面教堂道花門下面，同小白耳影一張超可愛嘅合照！📸',
        '用嗰部相機影完，我可以日日睇住記返起今日咁開心嘅心情。',
      ],
      openingVariants: [
        [
          '東面教堂啲花開得咁靚，唔去影張相留念真係好蝕底呀。📸',
          '我想一邊轉個圈、一邊舉高小白耳，肯定好似童話故事咁夢幻！',
        ],
        [
          '你識唔識用東面教堂嗰部影相機？我想幫小白耳影張「大頭貼」。📸',
          '佢平時陪我周圍走，都要做一次真正嘅主角先至公道嘛！',
        ],
      ],
      choices: [
        {
          label: '交俾我！我係金牌攝影師！',
          reply: [
            '耶！！咁你要數「一、二、士多啤梨！」等我哋笑得最甜呀！✨',
            '影完呢張，下次輪到我幫你影，唔准話唔影呀！',
          ],
        },
        {
          label: '不如拉埋其他兔仔一齊影？',
          reply: [
            '好主意！叫埋黑裙兔、白雪雪兔同花裙兔，一定繽紛到爆！📸',
            '不過要提醒吊頸兔企前少少，唔係會俾我條裙邊遮住啦！',
          ],
        },
      ],
      farewellCloud: '一、二、笑！最靚合照！📸',
    },
    {
      opening: [
        '我帶咗一大疊紙巾同小袋秘製糖粉，準備去西南面 BBQ 營火邊！🌽',
        '大家拎熱辣辣嘅番薯同牛油粟米嗰陣，用紙巾包住就唔怕辣親手掌啦。',
      ],
      openingVariants: [
        [
          '今晚去 BBQ 唔使我負責生火，我係專門負責後勤補給嘅零食小隊長！🌽',
          '紙巾、濕紙巾、仲有飯後解膩嘅薄荷糖，小白耳全部裝好晒！',
        ],
        [
          '聞到西南面陣牛油粟米香未？我已經急不及待想過去同大家分嘢食！🌽',
          '人多一齊圍住營火食熱番薯，就算普通零食都會變到雙倍好味。',
        ],
      ],
      choices: [
        {
          label: '有你做後勤，BBQ 即刻升級！',
          reply: [
            '嘻嘻，能者多勞嘛！最緊要大家食得乾乾淨淨又開開心心。✨',
            '陣間你負責幫我試食第一粒加咗少少肉桂糖嘅烤棉花糖！',
          ],
        },
        {
          label: '我幫你一齊拎過去啦！',
          reply: [
            '唔該晒你呀！兩個人一齊行去營火邊，感覺條路都短咗一半。🌽',
            '行快兩步，唔係驚一陣啲最甜嘅牛油粟米俾巨B搶先燒晒！',
          ],
        },
      ],
      farewellCloud: 'BBQ 補給隊，準備就緒！🌽',
    },
  ],
  noel: [
    {
      opening: [
        '好多人問我，隻用禮物紙包住嘅耳仔點解全年都咁挺身又閃令令。🎁',
        '秘密係我每日都會輕輕撫平啲摺痕，仲幫個金色蝴蝶結調整返最靚角度！',
      ],
      openingVariants: [
        [
          '叮鈴～你聽唔聽到？我一興奮咁跳起，隻禮物耳仔會發出細細聲。🎁',
          '金色蝴蝶結入面藏住我對今日嘅期待，係咪好似一份行緊路嘅禮物？',
        ],
        [
          '頭先對住攤檔塊玻璃照咗陣，發覺耳仔個金色蝴蝶結真係好搶眼！🎁',
          '無論咩季節，只要望住自己隻禮物耳仔，我就覺得今日又係聖誕節！',
        ],
      ],
      choices: [
        {
          label: '入面到底包咗啲咩秘密呀？',
          reply: [
            '哈哈，如果講咗出嚟就唔係驚喜啦！提示係：又軟又暖又好聽！🎄',
            '其實係我隻毛茸茸嘅兔耳仔——仲有滿滿一袋對你嘅祝福！',
          ],
        },
        {
          label: '你個金色蝴蝶結綁得好靚！',
          reply: [
            '多謝你呀！呢個係我練咗一百次先學會嘅「聖誕免皺蝴蝶結」！✨',
            '如果你有需要，我隨時可以喺攤檔幫你送俾朋友嘅禮物綁一個！',
          ],
        },
      ],
      farewellCloud: '耳仔閃令令，每日都快樂！🎁',
    },
    {
      opening: [
        '每日黃昏太陽落山前，我都要檢查晒聖誕攤檔每一粒小燈泡串。✨',
        '只要有一粒唔夠光，我就會即刻抹乾淨佢，等廣場一入夜就暖笠笠！',
      ],
      openingVariants: [
        [
          '我最鍾意嘅時刻，就係天色剛剛好轉暗、「啪」一聲著晒所有小燈泡！✨',
          '金色嘅光映住啲禮物盒，連行過嘅兔仔都會忍唔住微笑。',
        ],
        [
          '頭先幫攤檔啲小燈泡串排好隊，今晚佢哋會比平時更加閃耀！✨',
          '有呢串燈光陪住，就算夜晚吹微風，廣場都一樣好似屋企咁暖。',
        ],
      ],
      choices: [
        {
          label: '不如今晚由我幫你撳掣點燈？',
          reply: [
            '好呀好呀！我數三、二、一，你一撳落去就係今日最神奇嘅一刻！🎄',
            '嘩——你睇，全條村嘅幸福感好似一瞬間亮晒起嚟咁！',
          ],
        },
        {
          label: '你每日咁用心，好犀利喎！',
          reply: [
            '因為見到大家喺燈光下面開心傾偈，我就已經收到最好嘅禮物啦。✨',
            '以後無論幾夜，只要行過我個攤檔，呢串暖光都會為你留住！',
          ],
        },
      ],
      farewellCloud: '小燈泡著啦，歡迎過嚟！✨',
    },
    {
      opening: [
        '想唔想學「全年無休包禮物秘技」？就算係奇怪形狀我都包得掂！🎀',
        '大紅蘿蔔、迷你拳套、甚至圓碌碌嘅粟米，我都有辦法包到似精品！',
      ],
      openingVariants: [
        [
          '頭先我喺攤檔練習用單手摺禮物紙角位，好彩冇整皺！🎀',
          '包禮物最緊要唔係張紙幾貴，而係每一道摺痕都要放滿心意。',
        ],
        [
          '如果你要送一份禮物俾村入面嘅朋友，記得拎過嚟我免費幫你包！🎀',
          '我有閃閃金絲帶、紅白格仔紙，仲可以幫你貼張手寫小標籤。',
        ],
      ],
      choices: [
        {
          label: '如果係包一粒棉花糖點包？',
          reply: [
            '哈哈，好問題！我會用透明糖果紙包成兩邊扭扭結，似一粒大糖！🎀',
            '最緊要係唔好壓扁佢，要保留返棉花糖軟綿綿嘅幸福感！',
          ],
        },
        {
          label: '我想學點樣摺到個角咁靚！',
          reply: [
            '簡單！用手指公輕輕壓實三角形，再向上一折，貼細細塊膠紙就掂！✨',
            '嘩，你手腳好靈巧喎！我宣布你正式成為聖誕攤檔榮譽包裝師！',
          ],
        },
      ],
      farewellCloud: '包一份心意，送俾最愛！🎀',
    },
    {
      opening: [
        '企喺聖誕攤檔雖然好少周圍走，但每日睇住大家經過已經好精彩！🎄',
        '頭先鮮藍色 Toyota Aygo 經過，巨B行過仲要縮低少少頭驚撞到我串燈！',
      ],
      openingVariants: [
        [
          '我個攤檔係全村最好嘅「八卦觀景台」，咩得意事都逃唔過我對眼！🎄',
          '啱啱木咀兔企喺度定定望住個紅白禮物盒，成分鐘都冇郁過，好得意。',
        ],
        [
          '你話做攤檔老闆悶唔悶？一啲都唔悶，因為大家成日過嚟同我揮手！🎄',
          '有時花裙兔會送朵花，有時手袋兔經過仲會塞粒糖喺我櫃枱度。',
        ],
      ],
      choices: [
        {
          label: '下次我同你交換角色，等你去玩！',
          reply: [
            '真係㗎？！好呀！我最想偷偷去北面遊樂場坐下鞦韆同瀡滑梯！🎄',
            '不過我一定會好快掛住個攤檔同啲小燈泡，玩完即刻返嚟搵你！',
          ],
        },
        {
          label: '今日有冇見到邊個最有趣？',
          reply: [
            '有呀！頭先吊頸兔差啲以為我個大禮物盒係一間新小屋，想敲門入去！😆',
            '呢條村日日都有咁多可愛嘅事，真係每日都值得慶祝！',
          ],
        },
      ],
      farewellCloud: '攤檔日日熱鬧，多謝大家！🎄',
    },
    {
      opening: [
        '守住攤檔嗰陣，我成日幻想如果有一杯熱朱古力配烤棉花糖就好啦。☕',
        '如果西南面 BBQ 營火可以順風飄一粒金黃棉花糖過嚟，我一定接得住！',
      ],
      openingVariants: [
        [
          '陣陣 BBQ 陣香飄過嚟廣場，搞到我好想飲杯暖笠笠嘅熱朱古力。☕',
          '喺聖誕攤檔望住小燈泡，再捧住一杯熱飲，想像下都覺得好治癒！',
        ],
        [
          '其實我雖然成日講聖誕快樂，但心入面都係一隻好鍾意甜品嘅兔仔。☕',
          '一粒外脆內軟嘅烤棉花糖，浮喺熱朱古力上面……嘩，流口水啦！',
        ],
      ],
      choices: [
        {
          label: '等陣我去 BBQ 幫你燒粒拎過嚟！',
          reply: [
            '真係㗎？！咁你今日就係我嘅專屬「聖誕老人」啦！✨',
            '我會喺攤檔度留定一份最閃嘅驚喜小禮物，等住同你交換！',
          ],
        },
        {
          label: '我陪你一齊喺度「乾杯」幻想下！',
          reply: [
            '好呀，舉起空氣熱朱古力杯——乾杯！祝你今日甜過棉花糖！☕',
            '嗯～明明杯入面乜都冇，但同你一齊乾杯竟然真係覺得暖晒！',
          ],
        },
      ],
      farewellCloud: '熱朱古力配燈光，最暖！☕',
    },
  ],
};

export const BATCH3_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  ribbonTan: [
    {
      opening: [
        'Before training, this mint-teal polka-dot ribbon must sit perfectly even. 🎀',
        'It is the only thing I wear—if the bow tilts a hair, my mind tilts too.',
      ],
      openingVariants: [
        [
          'Morning! Does my mint-teal polka-dot ribbon look extra crisp today? 🎀',
          'With no other outfit, this single bow carries the whole dojo aura.',
        ],
        [
          'I just smoothed out my mint-teal ribbon and felt instant peace. 🎀',
          'For a martial-arts bunny, tying a tidy knot is already half a lesson.',
        ],
      ],
      choices: [
        {
          label: 'So neat! Teach me the knot!',
          reply: [
            'A gifted pupil! Loop left like breeze, pull right like a cloud. ✨',
            'Never pull too tight—leave room for breathing and post-training snacks!',
          ],
        },
        {
          label: 'Can you even count the dots?',
          reply: [
            'Haha, I tried once in retreat and fell asleep at dot thirty-eight. 😌',
            'Perhaps that is the true lesson of polka dots: let go of counting.',
          ],
        },
      ],
      farewellCloud: 'Neat ribbon, calm heart. 🎀',
    },
    {
      opening: [
        'Can you hear the soft thump-thump of the punching bag in the west gym? 🥊',
        'You need not strike hard—listening to plush taps is high-level training.',
      ],
      openingVariants: [
        [
          'I stood in the gym earlier; the gentle sway of the bag is so soothing. 🥊',
          'I did not punch it once—just closed my eyes and heard it chat with the air.',
        ],
        [
          'Care for a quiet class at the west gym? Today we simply listen to the bag. 🥊',
          'Every soft pat feels like a steady heartbeat, washing away all rush.',
        ],
      ],
      choices: [
        {
          label: "Let's tap along together!",
          reply: [
            'Wonderful! Follow my beat: one, two, breathe in, and a gentle thump. ✨',
            'Your paw is fluffy and soft, yet your rhythm is pure perfection!',
          ],
        },
        {
          label: 'Does White Chubby-Legs hit harder?',
          reply: [
            'When fired up, he spins the whole bag in circles like a top, haha. 🥊',
            'Right after, though, he always pats its stuffing back into shape.',
          ],
        },
      ],
      farewellCloud: 'Soft taps, steady rhythm. 🥊',
    },
    {
      opening: [
        'After practice I roasted a honey sweet potato by the SW BBQ campfire. 🍠',
        'Slightly crisp outside, warm and sweet inside—a true master’s balance.',
      ],
      openingVariants: [
        [
          'Smell that roasted sweet potato? I lingered by the BBQ fire earlier. 🍠',
          'Do not think a Grandmaster skips treats—warm sweetness fuels good Kung Fu!',
        ],
        [
          'A humble roasted sweet potato just taught me a brand-new proverb. 🍠',
          'Endure the heat outside while keeping a soft, tender core. Wise, right?',
        ],
      ],
      choices: [
        {
          label: 'Sounds like a snack excuse!',
          reply: [
            'Ahem! A master never makes excuses—we call it "enlightenment by snack." 😆',
            'Keep my secret and I will share the sweetest half with you!',
          ],
        },
        {
          label: 'Did you save one for your twin?',
          reply: [
            'Of course! Otherwise White Chubby-Legs would roar-practice in my ear. 🍠',
            'He also asked for butter corn—twin brothers truly share one stomach.',
          ],
        },
      ],
      farewellCloud: 'Sweet potato after training! 🍠',
    },
    {
      opening: [
        'Riding the open-top tour bus at dusk tests your inner stillness nicely. 🚌',
        'Street lamps flicker on one by one, ears flutter, yet the heart stays steady.',
      ],
      openingVariants: [
        [
          'Have you tried the top deck of the tour bus at sunset? I rode a loop. 🚌',
          'When warm lamp light glides past your cheeks, the village feels like a painting.',
        ],
        [
          'Before nightfall I plan to catch the tour bus to survey the village aura. 🚌',
          'From up high, even Giant B and Floral look tiny and wonderfully serene.',
        ],
      ],
      choices: [
        {
          label: "I'll ride front row with you!",
          reply: [
            'Delightful! I will admire the view while you warn me to duck my ears. ✨',
            'Do not worry, I will hold a dignified smile even in the gustiest breeze.',
          ],
        },
        {
          label: 'Did you practice forms on board?',
          reply: [
            'Haha, never leap on a moving bus—safety first is the highest code! 🚌',
            'Though I quietly rooted my chubby paws to the floor for stance training.',
          ],
        },
      ],
      farewellCloud: 'Bus-breeze zen rides on. 🚌',
    },
    {
      opening: [
        'The north playground seesaw is secretly our deepest balance apparatus. ⚖️',
        'Up and down, light and heavy—two bunnies must harmonize to float level.',
      ],
      openingVariants: [
        [
          'I observed the north seesaw for a long while; it radiates pure harmony. ⚖️',
          'Push too hard and your partner flies; too softly and you stall. Just like Kung Fu.',
        ],
        [
          'Ready to try "Seesaw Yin-Yang Balance" at the north playground? ⚖️',
          'If we hover level for three seconds, I shall name you an honorary pupil!',
        ],
      ],
      choices: [
        {
          label: "You're on! Watch my balance!",
          reply: [
            'Accepted! Lift off on three—one, two, three... oh, spotless balance! ✨',
            'Your paws may be slimmer than mine, yet your center of gravity is sharp.',
          ],
        },
        {
          label: "What if I launch you sky-high?",
          reply: [
            'Haha, even if launched, I shall strike a graceful pose before landing. 😌',
            'Or give me a tiny playful shove first to test my plush shock absorption!',
          ],
        },
      ],
      farewellCloud: 'Up and down, find balance. ⚖️',
    },
  ],
  shaggy: [
    {
      opening: [
        'For the last time—I am NOT a teddy bear! I am a genuine shaggy rabbit! 😤',
        'Look closely at my ears! The right one just prefers a dramatic, floppy vibe.',
      ],
      openingVariants: [
        [
          'Someone spotted me across the plaza and thought I was a giant teddy bear... 😤',
          'This navy-white gingham bow screams bunny prince! How could they mix us up?',
        ],
        [
          'Sigh... being this tall and fluffy really is a bittersweet burden. 😤',
          'Tell me honestly—I do not look like a teddy bear at all, right?',
        ],
      ],
      choices: [
        {
          label: "You're the coolest bunny here!",
          reply: [
            'Oh stop... say it like that and my fur will puff up with pride. ✨',
            'Next time someone slips up, I am hiring you as my official spokesperson!',
          ],
        },
        {
          label: 'You do look huggable as one~',
          reply: [
            'H-hey, do not disarm me with charm! Though I am ten times softer than a bear. 😳',
            'Fine, you may whisper that once—in public, call me ROSE!',
          ],
        },
      ],
      farewellCloud: 'Remember: bunny ROSE! 🎀',
    },
    {
      opening: [
        'Ever closed your eyes at the very peak of the north playground swings? 🌿',
        'Wind catches my gingham bow and fur—pure slow-motion romance movie poster!',
      ],
      openingVariants: [
        [
          'I swung for a bit earlier and a gentle guitar theme played in my head. 🌿',
          'Every time I soar upward, I feel like the leading star of a cozy film.',
        ],
        [
          'Do not laugh, but I love catching the sunset breeze on the north swings. 🌿',
          'The whoosh past my ears and my flying fur set the mood to maximum!',
        ],
      ],
      choices: [
        {
          label: "I'll push you even higher!",
          reply: [
            'Yes please—gentle and rhythmic, so I do not sail over the pink slide! ✨',
            'Ready? One, two, three—lights, breeze, and action!',
          ],
        },
        {
          label: "Won't it tangle your fur?",
          reply: [
            'Now you have me nervous... ah, we call that "effortless windswept charm"! 😌',
            'Still, once we land I might borrow Poppy’s mini comb just in case.',
          ],
        },
      ],
      farewellCloud: 'Cue the breeze and BGM. 🌿',
    },
    {
      opening: [
        'While Bride B and Groom B were away, I tested angles at the chapel arch. 📸',
        'Not a wedding! Those blossoms just pair wonderfully with my gingham bow.',
      ],
      openingVariants: [
        [
          'The east Wedding Chapel floral arch has the absolute best lighting in town. 📸',
          'Standing by the red carpet gazing afar, I felt ready for an album cover!',
        ],
        [
          'Secretly, I dream of shooting an indie photo book at the east chapel. 📸',
          'Nothing flashy—just my floppy right ear, drifting petals, and moody vibes.',
        ],
      ],
      choices: [
        {
          label: "Let me be your photographer!",
          reply: [
            'Really?! Shoot slightly from below so my floppy ear looks extra poetic! ✨',
            'Shot one: "Gingham in the Wind." Shot two: "Waiting Beneath the Arch."',
          ],
        },
        {
          label: 'Making limited postcards?',
          reply: [
            'You read my mind! Noel even offered to wrap them up like tiny gifts. 📸',
            'Only one edition of one, though—straight to you for chatting with me!',
          ],
        },
      ],
      farewellCloud: 'Best profile under the arch. 📸',
    },
    {
      opening: [
        'Standing on the duck pond pier at dusk queues up my personal soundtrack. 🌅',
        'Street lamps shimmer on the ripples, and even the ducks swim right on beat.',
      ],
      openingVariants: [
        [
          'Do you like listening to the water from the pier at night? So cinematic. 🌅',
          'When the lamps glow gold across the pond, the whole world turns tender.',
        ],
        [
          'I could barely leave the pond pier earlier; that sunset was pure poetry. 🌅',
          'Every duck’s trail feels like a gentle note wrapping up the day.',
        ],
      ],
      choices: [
        {
          label: 'Hum a bit of your BGM for me!',
          reply: [
            'Ahem... "La-la~ da-da-la~♪" Soft like a warm evening breeze, right? 🎵',
            'Humming that with you beside me sinks every little worry to the bottom.',
          ],
        },
        {
          label: 'Careful not to tumble in!',
          reply: [
            'Haha, relax! My big fluffy paws have top-notch grip—I think. 😳',
            'If I ever got soaked and shrunk in half, I really would look like a tiny bear!',
          ],
        },
      ],
      farewellCloud: 'Pier breeze, perfect BGM. 🌅',
    },
    {
      opening: [
        'Ear-helicopter flying looks thrilling, yet I dread what it does to my fur. 🚲',
        'Cruising gently on the flower-basket bike is way more graceful, trust me.',
      ],
      openingVariants: [
        [
          'I admire everyone who spins their ears into the sky without fearing knots. 🚲',
          'With my signature floppy ear, a breezy flower-basket bike suits me better.',
        ],
        [
          'If you had to pick: ear-helicopter flight or the flower-basket bike? 🚲',
          'I vote bike—two soft "ding-dings" through the plaza feel so romantic.',
        ],
      ],
      choices: [
        {
          label: 'Flying is super romantic too!',
          reply: [
            'Fair point... drifting under the clouds above our village sounds dreamy. ✨',
            'Next time you fly ahead as my windbreaker, I might just take off with you!',
          ],
        },
        {
          label: 'I love the cozy bike bell!',
          reply: [
            'A kindred spirit! One bright "ding-ding" slows the whole afternoon down. 🚲',
            'Let us tuck extra blossoms in the basket and cruise around the plaza!',
          ],
        },
      ],
      farewellCloud: 'Ding-ding~ slow and dreamy. 🚲',
    },
  ],
  heartie: [
    {
      opening: [
        'I love this cream heart-knit hoodie, except its long drawstrings run wild. 🧶',
        'By the pond earlier, a duck mistook one for a noodle and nearly pecked it!',
      ],
      openingVariants: [
        [
          'Whoa, two spins on the north spinner and my hoodie strings nearly took off. 🧶',
          'Flapping left and right—I looked like I had two bouncy bunny antennas.',
        ],
        [
          'Quick check: are my hoodie drawstrings uneven again? 🧶',
          'I lined them up before stepping out, yet they wander off after two hops.',
        ],
      ],
      choices: [
        {
          label: "I'll tie them in a neat bow!",
          reply: [
            'Haha, yes please! Big B #2 offered earlier, though I feared a double knot. 🧶',
            'Your hands are so gentle—now they will not slap me while I walk!',
          ],
        },
        {
          label: 'They look cool swaying around!',
          reply: [
            'Think so? Maybe I will jog faster so they stream like tiny capes! ✨',
            'Still, I will tuck them safely in whenever I am near ducks or the BBQ.',
          ],
        },
      ],
      farewellCloud: 'Drawstrings tidy, all set! 🧶',
    },
    {
      opening: [
        'Got mistaken for Big B #2 again today—they chatted all about yesterday. 😄',
        'I let them finish happily before smiling and saying, "Original Big B here!"',
      ],
      openingVariants: [
        [
          'Silly waved wildly at me across the lane, then realized they wanted Big B #2. 😄',
          'Honestly, it makes me grin—means our smiles are equally warm.',
        ],
        [
          'Can you usually tell me and Big B #2 apart? Folks mix us up from afar. 😄',
          'We look alike, though I navigate with one eye, sharp instincts, and my own pace.',
        ],
      ],
      choices: [
        {
          label: 'I recognize you right away!',
          reply: [
            'Really? Hearing that warms me right down to my denim shorts. 💛',
            'No matter who mixes us up, I will remember who always spots me first.',
          ],
        },
        {
          label: 'Ever team up for a twin prank?',
          reply: [
            'Haha, I could never startle Mini B or Floral with double vision! 😄',
            'Standing side by side as twin plaza guardians sounds pretty epic, though.',
          ],
        },
      ],
      farewellCloud: "Mix-up or not, I'm here! 💛",
    },
    {
      opening: [
        'Folks ask how I drive the bright blue Toyota Aygo so smoothly with one eye. 🚗',
        'Easy trick: turn a touch farther for the mirrors, and trust your instincts!',
      ],
      openingVariants: [
        [
          'That bright blue Toyota Aygo is so nimble—a joy to read every corner in. 🚗',
          'One sharp eye plus keen ears—I sense any hopping bunny well ahead of time.',
        ],
        [
          'I just polished the blue Aygo’s mirrors so they sparkle like new. 🚗',
          'You do not need to rush; just see clearly, steer steady, and get folks home.',
        ],
      ],
      choices: [
        {
          label: 'Steadiest driver in town!',
          reply: [
            'Thanks a ton! Need a lift to the chapel or boxing gym, just wave me down. 🚗',
            'Free rides always—the only fare is one bright, happy smile!',
          ],
        },
        {
          label: 'Take me on a scenic loop soon!',
          reply: [
            'Deal! I will cruise past the duck pond and sunny plaza nice and easy. ✨',
            'Buckle up—I take every corner extra smooth so you can soak in the breeze.',
          ],
        },
      ],
      farewellCloud: 'Drive steady, arrive happy. 🚗',
    },
    {
      opening: [
        'At dusk I am heading to the SW BBQ to grill honey carrots for everyone. 🥕',
        'Mini B and Sleepy scorch theirs easily, so I watch the embers for them.',
      ],
      openingVariants: [
        [
          'Big-sibling duty shines brightest by the BBQ: flipping corn, brushing honey. 🥕',
          'Seeing messy, happy smiles beats eating first any day of the week.',
        ],
        [
          'Craving golden butter corn? I am running the BBQ tonight—got you covered! 🥕',
          'My heat instinct is spot-on; by sizzle and scent I know the exact second.',
        ],
      ],
      choices: [
        {
          label: "Let me help brush the honey!",
          reply: [
            'Awesome, two pairs of paws make it twice as fast! You glaze, I tend fire. 🔥',
            'The very first, sweetest honey carrot goes straight to my trusty sous-chef!',
          ],
        },
        {
          label: 'Make sure you eat plenty too!',
          reply: [
            'Haha, rarely does anyone remind me of that—thank you for caring. 💛',
            'Promise I will save a plump marshmallow, toasted golden-crisp, for myself!',
          ],
        },
      ],
      farewellCloud: 'See you by the BBQ fire! 🥕',
    },
    {
      opening: [
        'Before bed, I like pausing by my cottage door to listen to the night breeze. 🌙',
        'Calm pond, warm street lamps—that tells me the whole village is tucked in safe.',
      ],
      openingVariants: [
        [
          'After dark, every sound turns crisp; you can feel the village winding down. 🌙',
          'Still up late? Stay a minute—it is nice closing out the day together.',
        ],
        [
          'Even viewing the world with one eye, night sounds fill me with deep peace. 🌙',
          'Knowing my friends are cozy lets me sleep straight through until sunrise.',
        ],
      ],
      choices: [
        {
          label: 'Everyone feels safe with you.',
          reply: [
            'Truth is, having you all beside me is what makes being Big B so easy. 🌙',
            'You worked hard today—head back and pull your blanket up snug!',
          ],
        },
        {
          label: 'Sweet dreams, see you tomorrow!',
          reply: [
            'Here is hoping I dream of the whole village picnicking by the sea. ✨',
            'Goodnight! When morning hits, let us greet a brand-new day together.',
          ],
        },
      ],
      farewellCloud: 'Rest up cozy tonight. 🌙',
    },
  ],
  velvet: [
    {
      opening: [
        'Standing beside Snowy at the sunny plaza earlier, we looked like piano keys. 🎹',
        'Pure black and crisp white—zero fuss, yet the timeless look of the village.',
      ],
      openingVariants: [
        [
          'Does my monochrome duo with Snowy look straight off a magazine cover? 🎹',
          'When she hooked her arm in mine, I had to try so hard to keep a cool face.',
        ],
        [
          'Some bunnies adore rainbows; I prefer sleek black-and-white with Snowy. 🎹',
          'Side by side, she brings the bright glow and I frame it in crisp contrast.',
        ],
      ],
      choices: [
        {
          label: 'You two look effortlessly chic!',
          reply: [
            'Ahem... well, you clearly have finer taste than I expected. 🖤',
            'Next time hop right between us for a photo to add a pop of color.',
          ],
        },
        {
          label: 'Bet you barely held back laughs!',
          reply: [
            'N-never! I am a seasoned cool-vibe bunny... fine, maybe a little. 😳',
            'Snowy drops tiny silly jokes out of nowhere—staying stoic is impossible.',
          ],
        },
      ],
      farewellCloud: 'Monochrome magic, always. 🎹',
    },
    {
      opening: [
        '...You did not just see me runway-walking the east chapel red carpet, right? 💃',
        'I was not showing off! Just inspecting whether the velvet pile felt plush enough.',
      ],
      openingVariants: [
        [
          'Dusk lamps on the east chapel red carpet scream high-fashion runway. 💃',
          'I took two tiny practice steps—wait, how long have you been standing there?!',
        ],
        [
          'Tell no one, okay? Sometimes I sneak to the east chapel to practice my spin. 💃',
          'In a sleek little black dress, wasting lighting like that is a crime.',
        ],
      ],
      choices: [
        {
          label: 'Total pro—ten out of ten!',
          reply: [
            'Hmph... good eye! Did you catch that sharp little pause-and-turn? ✨',
            'If you like, I can do an encore—exclusively for an audience of one.',
          ],
        },
        {
          label: 'Your secret is safe with me!',
          reply: [
            'Now that is the right answer. Honestly... getting caught by you is not bad. 🖤',
            'As a thank-you, you get to pick our next stroll through the plaza.',
          ],
        },
      ],
      farewellCloud: 'Mum’s the word on the runway! 💃',
    },
    {
      opening: [
        'I crave BBQ marshmallows, yet I dread dripping goo on my little black dress. 🍡',
        'White sticky sugar on pitch-black fabric? Even I would panic instantly!',
      ],
      openingVariants: [
        [
          'Wearing a little black dress to a campfire is the ultimate village challenge. 🍡',
          'Honey carrots smell amazing, yet one stray crumb leaves a glowing mark.',
        ],
        [
          'I lingered outside the BBQ circle earlier, dodging sneaky floating ash. 🍡',
          'Do not tease me—this sleeveless dress is my prized signature look!',
        ],
      ],
      choices: [
        {
          label: "I'll roast and pass them to you!",
          reply: [
            'Oh... that almost feels too pampering... though it does sound safe. 😳',
            'Golden-crisp outside, melty inside, please! I will keep you company nearby.',
          ],
        },
        {
          label: 'Borrow a napkin from Poppy!',
          reply: [
            'Brilliant! Her Snowy-Ears bag definitely holds the prettiest napkins. 🍡',
            'Looks like I can enjoy dessert and stay spotless—smart thinking!',
          ],
        },
      ],
      farewellCloud: 'Sweet treats, spotless dress! 🍡',
    },
    {
      opening: [
        'Front row on the open-top tour bus at night, watching lamps blur past—bliss. 🚌',
        'No need for loud chatter; just cool air and stars is my favorite reset.',
      ],
      openingVariants: [
        [
          'Ever ridden the tour bus after dark? Breezy, quiet, and plenty of seats. 🚌',
          'Watching warm cottage windows glide by makes my heart turn totally soft.',
        ],
        [
          'I am thinking of stargazing from the tour bus top deck—want to join? 🚌',
          'No pressure to talk; sharing a quiet breeze side by side is already lovely.',
        ],
      ],
      choices: [
        {
          label: "Yes, let's stargaze quietly.",
          reply: [
            'Mmm... with you around, even complete silence feels wonderfully cozy. ✨',
            'If a shooting star streaks by, tap my paw right away, okay?',
          ],
        },
        {
          label: "Aren't you chilly in that dress?",
          reply: [
            'My plush fur is plenty warm... though your concern warmed me even faster. 🖤',
            'If a gust hits, I will simply scoot a tiny inch closer for warmth!',
          ],
        },
      ],
      farewellCloud: 'Top-deck breeze, bright stars. 🚌',
    },
    {
      opening: [
        'I am not waiting to ride the pink slide—I am merely studying color contrast. 🛝',
        'Black dress against pastel pink is striking... okay, I really want one slide.',
      ],
      openingVariants: [
        [
          'Somehow I always glance twice when passing the north pink slide. 🛝',
          'If I whoosh down while keeping my cool vibe, would it ruin my image?',
        ],
        [
          '...If I admitted I want to ride the pink slide, would you laugh at me? 🛝',
          'Even cool-headed bunnies want to go "wheee" and drop every worry sometimes.',
        ],
      ],
      choices: [
        {
          label: "Let's slide! Nobody's judging!",
          reply: [
            'Really? On three, then—and no snapping photos of my huge grin! 😳',
            '"Whoooosh!" Oh, that breezy rush actually feels amazing! Thank you!',
          ],
        },
        {
          label: "I'll keep watch at the bottom!",
          reply: [
            'How sweet... knowing you are waiting below melts away all shyness. ✨',
            'Stand back—Velvet is about to make a very graceful landing!',
          ],
        },
      ],
      farewellCloud: 'Pink slide breaks are great! 🛝',
    },
  ],
  poppy: [
    {
      opening: [
        'Besides candy, Snowy-Ears actually carries my full village emergency kit! 👜',
        'Band-aids, tissues, a mini comb, and stickers—whatever a friend needs!',
      ],
      openingVariants: [
        [
          'Folks think Snowy-Ears only holds snacks, yet he is a true magic pouch! 👜',
          'When wind tousled ROSE’s fur, my tiny backup comb saved the whole day!',
        ],
        [
          'Want to peek at the secret treasures I packed inside Snowy-Ears today? 👜',
          'He looks petite, yet fold things neatly and almost anything fits right in.',
        ],
      ],
      choices: [
        {
          label: 'Got a spare sparkly sticker?',
          reply: [
            'Of course! A twinkling star or a tiny pink bunny head—which one? ✨',
            'Stick it on proudly—it means you are today’s certified wonderful bunny!',
          ],
        },
        {
          label: "Isn't carrying all that heavy?",
          reply: [
            'Not a bit! Everything is mini-sized, and helping friends makes it light. 👜',
            'Plus Snowy-Ears loves being everyone’s trusty little helper!',
          ],
        },
      ],
      farewellCloud: 'Snowy-Ears is ready to help! 👜',
    },
    {
      opening: [
        'I am taking the flower-basket bike to deliver berry candy to Floral and Giant B! 🚲',
        'Snowy-Ears gets to ride snug inside the front basket and enjoy the breeze.',
      ],
      openingVariants: [
        [
          '"Poppy Express" is officially open! Free flower-basket bike deliveries! 🚲',
          'Packed neat little pouches of berry sweets for a cheerful village route.',
        ],
        [
          'Biking snacks around in my corduroy dress feels like a tiny adventure. 🚲',
          'Snowy-Ears’s pink ears bounce in the basket—it is impossibly adorable!',
        ],
      ],
      choices: [
        {
          label: "I'll tag along as helper!",
          reply: [
            'Yay! Having you shout "Snack delivery!" makes every stop twice as fun! ✨',
            'After Floral and Giant B, the last pouch is ours to share in the plaza!',
          ],
        },
        {
          label: 'Keep Snowy-Ears snug on turns!',
          reply: [
            'Promise! I tie him gently to the basket with a soft little ribbon. 🚲',
            'And I pedal nice and steady so I can wave at every duck we pass!',
          ],
        },
      ],
      farewellCloud: 'Ding-ding~ sweet delivery! 🚲',
    },
    {
      opening: [
        'Sunrise by the NE pond matched my peach-and-berry corduroy dress today! 🍑',
        'Peeking over the pier, even Snowy-Ears looked dipped in warm peach juice.',
      ],
      openingVariants: [
        [
          'Ever stroll the NE pond pier at dawn? Crisp air and sparkling dew everywhere. 🍑',
          'In this peach-and-berry dress, I feel like a happy little orchard treat.',
        ],
        [
          'Snowy-Ears and I counted pond ripples while the morning sun warmed my dress. 🍑',
          'Cozy corduroy ridges were practically made for slow, sunny mornings.',
        ],
      ],
      choices: [
        {
          label: 'Your dress looks radiant today!',
          reply: [
            'Heehee, thank you! I woke up extra cheerful and picked it right away. ✨',
            'Against my jet-black fur, I almost look like a berry-chocolate cake!',
          ],
        },
        {
          label: 'Packed lip balm in your bag too?',
          reply: [
            'Peach-flavored! Tucked snugly into Snowy-Ears’s very back pocket. 🍑',
            'You are so thoughtful—you get first invite to my very next picnic!',
          ],
        },
      ],
      farewellCloud: 'Morning pond, peach-sweet! 🍑',
    },
    {
      opening: [
        'I really want a super cute photo with Snowy-Ears under the east chapel arch! 📸',
        'Snapping it on the camera lets me remember how joyful today felt forever.',
      ],
      openingVariants: [
        [
          'The chapel blossoms look too gorgeous to pass up without a snapshot. 📸',
          'I want to twirl while lifting Snowy-Ears—pure storybook magic!',
        ],
        [
          'Good with the east chapel camera? I want a proper portrait of Snowy-Ears. 📸',
          'He carries my goodies all day; it is only fair he gets a starring shot!',
        ],
      ],
      choices: [
        {
          label: 'Leave it to your star shooter!',
          reply: [
            'Yay! Count "One, two, strawberry!" so we flash our brightest smiles! ✨',
            'Right after, I am snapping one of you—no turning shy on me!',
          ],
        },
        {
          label: 'Invite more bunnies to jump in?',
          reply: [
            'Ooh yes! Velvet, Snowy, and Floral would make it burst with color! 📸',
            'Just put Mini B right in front so my dress hem does not hide him!',
          ],
        },
      ],
      farewellCloud: 'Say strawberry! Best snap! 📸',
    },
    {
      opening: [
        'I packed extra napkins and cinnamon sugar for the SW BBQ campfire! 🌽',
        'Wrapping hot sweet potatoes and butter corn keeps every little paw safe.',
      ],
      openingVariants: [
        [
          'No fire-tending for me tonight—I am the official BBQ snack-support captain! 🌽',
          'Napkins, wipes, and after-meal mints—Snowy-Ears has every last one ready.',
        ],
        [
          'Smell that butter corn drifting from the SW? I cannot wait to share! 🌽',
          'Huddled by the campfire together, even simple snacks taste twice as sweet.',
        ],
      ],
      choices: [
        {
          label: 'You just upgraded the whole BBQ!',
          reply: [
            'Heehee, happy to help! Clean paws and full tummies make the best night. ✨',
            'You get first dibs on a marshmallow dusted with my secret cinnamon sugar!',
          ],
        },
        {
          label: "Let me help carry things over!",
          reply: [
            'Thank you! Walking to the fire together makes the path fly right by. 🌽',
            'Quick hop, though—before Giant B claims the biggest butter corn!',
          ],
        },
      ],
      farewellCloud: 'BBQ support squad, roll out! 🌽',
    },
  ],
  noel: [
    {
      opening: [
        'Folks ask how my gift-wrapped ear stays so crisp and shiny all year round. 🎁',
        'I smooth every crease each morning and perk up the gold bow just right!',
      ],
      openingVariants: [
        [
          'Jingle~ hear that? When I hop excitedly, my wrapped ear gives a tiny rustle. 🎁',
          'That gold bow holds all my joy—like a walking, talking holiday present!',
        ],
        [
          'Peeked in the stall glass earlier—my gold ear bow is gleaming extra bright! 🎁',
          'No matter the season, one glance at it reminds me today is Christmas!',
        ],
      ],
      choices: [
        {
          label: 'What secret is wrapped inside?',
          reply: [
            'Haha, telling spoils the surprise! Hint: soft, warm, and great at listening! 🎄',
            'It is my plush bunny ear—plus a whole pocketful of wishes for you!',
          ],
        },
        {
          label: 'Your gold bow is tied so neatly!',
          reply: [
            'Thank you! I practiced a hundred times to master the no-wrinkle bow! ✨',
            'Bring any gift to my stall and I will gladly tie a matching one for you!',
          ],
        },
      ],
      farewellCloud: 'Shiny ear, festive cheer! 🎁',
    },
    {
      opening: [
        'Before sunset each day, I check every single fairy light on my gift stall. ✨',
        'If even one bulb looks dim, I polish it so the plaza glows cozy at dusk!',
      ],
      openingVariants: [
        [
          'My favorite moment is right as dusk falls—click! Every fairy light wakes up! ✨',
          'Warm gold spills over the gift boxes and makes every passerby smile.',
        ],
        [
          'I just straightened my fairy-light strands; tonight they will shine extra! ✨',
          'Even in a cool night breeze, their golden twinkle keeps the plaza snug.',
        ],
      ],
      choices: [
        {
          label: 'Can I flip the switch tonight?',
          reply: [
            'Yes, yes! Three, two, one—flip it for the most magical second of the day! 🎄',
            'Look at that—the whole village’s coziness just lit up all at once!',
          ],
        },
        {
          label: 'You take such lovely care of it!',
          reply: [
            'Seeing friends chat happily beneath the lights is my very best gift. ✨',
            'No matter how late you wander by, this warm glow is always on for you!',
          ],
        },
      ],
      farewellCloud: 'Fairy lights on—drop by! ✨',
    },
    {
      opening: [
        'Want to learn my year-round wrapping tricks? Even quirky shapes are no match! 🎀',
        'Giant carrots, mini boxing gloves, or round corn—I wrap them all like gems!',
      ],
      openingVariants: [
        [
          'I practiced folding crisp gift corners one-pawed earlier—zero wrinkles! 🎀',
          'Fancy paper is nice, yet tucking kindness into every crease matters most.',
        ],
        [
          'Got a surprise for a village friend? Swing by for free gift wrapping! 🎀',
          'Gold ribbon, festive plaid paper, and even a handwritten tag are ready.',
        ],
      ],
      choices: [
        {
          label: 'How do you wrap a marshmallow?',
          reply: [
            'Haha, great test! Clear cellophane with twisted ends—like a giant candy! 🎀',
            'Just never squish it; gotta protect that fluffy, squishy happiness!',
          ],
        },
        {
          label: 'Show me that crisp corner fold!',
          reply: [
            'Easy! Press a neat triangle, fold up cleanly, and add one tiny bit of tape! ✨',
            'Whoa, speedy paws! I hereby crown you Honorary Gift-Stall Wrapper!',
          ],
        },
      ],
      farewellCloud: 'Wrap kindness in every bow! 🎀',
    },
    {
      opening: [
        'I stay right by my stall, yet watching everyone pass by is never boring! 🎄',
        'The blue Aygo zipped past, and Giant B ducked low so he would not bump my lights!',
      ],
      openingVariants: [
        [
          'My stall has the best front-row seat in town—nothing cute gets past me! 🎄',
          'Muzui just stared at a red-and-white box for a full minute without blinking.',
        ],
        [
          'Never lonely behind the counter when everyone waves as they hop by! 🎄',
          'Floral drops off blossoms, and Poppy slips a sneaky candy onto my shelf.',
        ],
      ],
      choices: [
        {
          label: "Let's swap soon so you can play!",
          reply: [
            'Really?! Oh, I would sneak straight to the north swings and pink slide! 🎄',
            'Though I would miss my stall and fairy lights fast and hop right back!',
          ],
        },
        {
          label: 'Who made you laugh most today?',
          reply: [
            'Mini B! He thought my giant gift box was a new cottage and knocked on it! 😆',
            'With sweet moments like that every day, every day truly is a holiday!',
          ],
        },
      ],
      farewellCloud: 'Always lively at the stall! 🎄',
    },
    {
      opening: [
        'Minding the stall, I often daydream of hot cocoa topped with a toasted marshmallow. ☕',
        'If the breeze floated a golden one from the SW BBQ, I swear I would catch it!',
      ],
      openingVariants: [
        [
          'That sweet BBQ scent drifting across the plaza has me craving hot cocoa. ☕',
          'Gazing at fairy lights with a warm mug in paw—pure holiday magic!',
        ],
        [
          'I may cheer "Merry Christmas" all day, yet at heart I am a total sweet tooth. ☕',
          'One crisp, melty marshmallow bobbing in rich hot cocoa... oh, yum!',
        ],
      ],
      choices: [
        {
          label: "I'll roast one and bring it over!",
          reply: [
            'Really?! Then today, you get to be my very own Santa Claus! ✨',
            'I will keep a sparkling little surprise tucked right here to trade you!',
          ],
        },
        {
          label: "Let's clink pretend cocoa mugs!",
          reply: [
            'Yes! Raise your invisible mug—cheers to a day sweeter than marshmallows! ☕',
            'Mmm~ totally empty, yet clinking with you actually warmed me right up!',
          ],
        },
      ],
      farewellCloud: 'Cocoa dreams and warm glow! ☕',
    },
  ],
};

export const BATCH3_LINES_ZH: Record<string, string[]> = {
  ribbonTan: [
    '頸帶對稱，心境先夠平靜。🎀',
    '波點唔使數，放低先至自在。',
    '拳館沙包嘅節奏好治癒。🥊',
    '練完功食條煨番薯，最補！🍠',
    '粗腳掌踩得穩，邊度都唔怕。',
    '黃昏搭開篷巴士，心靜如水。',
    '街燈一著，村莊氣場更溫柔。',
    '搖搖板係最深奧嘅平衡課。⚖️',
    '白色粗腳兔今日又有冇偷懶？',
    '薄荷綠配焦糖毛，簡潔有力。',
    '慢一拍出拳，反而更到位。',
    'BBQ陣番薯香，考驗緊我定力。',
    '心急食唔到熱番薯，練功亦然。',
    '輕輕推我一吓，試下我下盤？',
    '耳仔吹住微風，靈台一片清明。',
    '去拳館聽沙包聲，當係午休。',
    '唔著衫唔緊要，有條絲帶夠啦。',
    '修身先修心，食甜品先開心。',
    '今日嘅陽光，啱啱好暖到腳掌。',
    '深呼吸一下，煩惱自然飄走。✨',
  ],
  shaggy: [
    '再講一次，我唔係啤啤熊！😤',
    '垂右耳係我嘅專屬主角設定。',
    '格仔蝴蝶結今日依然咁優雅。',
    '陣風起啦，自動播放浪漫BGM！',
    '盪鞦韆盪到最高點最有電影感。',
    '教堂花門下面影側面一定好靚。',
    '鴨仔池碼頭嘅日落似足唱片封。',
    '耳仔飛上天會吹亂我個髮型㗎。',
    '踩花籃單車叮叮聲最浪漫。🚲',
    '微亂嘅長毛先叫做頹廢美！',
    '搵手袋兔借把迷你梳執返下先。',
    '夜晚街燈照落嚟，氛圍感爆燈。',
    '唔准偷笑，我攬落去係超軟嘅。',
    '遠睇似大熊？行近睇清楚耳仔！',
    '今日嘅晚風，吹得啱啱好。🌿',
    '行過廣場，記得保持迷人微笑。',
    '每隻鴨仔游過都係一個音符。🎵',
    '想喺花門影張限量明信片。📸',
    '慢活先至配得起我嘅氣質。',
    '唔好問，問就係男主角出場！✨',
  ],
  heartie: [
    '衛衣條抽繩又一邊長一邊短啦。',
    '鴨仔！唔好當我條抽繩係麵條！',
    '今日又有人認錯我做大B 2號。',
    '我係原版大B，認唔認得出呀？',
    '一隻眼加直覺，睇位一樣準。🚗',
    '藍色Aygo擦乾淨倒後鏡啦！',
    '慢慢揸，最緊要穩穩陣陣返屋企。',
    '陣間去BBQ幫大家睇住啲火候。',
    '蜜糖紅蘿蔔要掃勻先至夠甜。🥕',
    '牛油粟米聽到滋滋聲就差唔多！',
    '有咩事隨時叫我，大哥哥喺度。',
    '頭先玩轉轉盤，抽繩差啲起飛。',
    '幫我綁個蝴蝶結喺抽繩度啦。🧶',
    '夜晚聽住風聲，感覺好安心。🌙',
    '大家平平安安，我就最開心。',
    '記得扣好安全帶，免費接送你！',
    '第一串棉花糖留俾你食呀。🍡',
    '今日辛苦啦，早啲返小屋休息。',
    '牛仔短褲配心心衛衣，最舒服。',
    '無論行去邊，我都照住大家。💛',
  ],
  velvet: [
    '同白雪雪兔係全村黑白絕配。🎹',
    '低調全黑，先至係最耐看嘅美。',
    '頭先紅地氈行貓步你冇見到嘛？',
    '我只係測試條紅地氈夠唔夠軟！',
    '食棉花糖千祈唔好滴落黑裙！🍡',
    '著黑裙去BBQ係高難度挑戰。',
    '搵手袋兔借條餐巾最穩陣。',
    '夜晚坐巴士頂層睇星好舒服。🚌',
    '唔出聲靜靜吹風，其實好自在。',
    '見到流星記得拍一拍我隻手。✨',
    '我冇想玩粉紅滑梯，純粹欣賞！',
    '黑色配粉紅，對比幾有趣喎。',
    '其實偷偷瀡一次滑梯好解壓。🛝',
    '忍笑忍得好辛苦，唔准拆穿我！',
    '白雪雪兔又講埋啲冷笑話啦。',
    '街燈著起，行廣場特別有型。',
    '你唔會凍呀嘛？坐埋嚟少少。🖤',
    '秘密幫我守住，唔准周圍講！',
    '無袖小黑裙係我嘅最強戰衣。',
    '偶爾放低形象開心下，唔錯。',
  ],
  poppy: [
    '小白耳係全村萬能百寶袋！👜',
    '膠布、紙巾、迷你梳通通有齊！',
    '今日有閃閃星星貼紙送俾你。✨',
    '手袋兔外賣專線正式出發！🚲',
    '小白耳坐喺花籃度睇風景呀。',
    '送包莓果糖俾花裙兔同巨B先！',
    '今朝朝霞似足我條蜜桃裙。🍑',
    '燈芯絨裙配早晨陽光暖笠笠。',
    '清晨池邊空氣好清新呀。',
    '我似唔似一塊莓果朱古力蛋糕？',
    '想喺教堂花門同小白耳合照！📸',
    '一、二、士多啤梨！笑甜啲！',
    '小白耳今日要做影相主角。',
    '帶咗一大疊紙巾去BBQ營火！',
    '包住熱番薯，唔怕辣親手掌。',
    '秘製肉桂糖粉準備就緒啦！🌽',
    '行快兩步，唔係粟米俾人搶晒。',
    '有需要隨時搵我同小白耳幫手！',
    '潤唇膏都係蜜桃味㗎，好香！',
    '分享零食係世上最開心嘅事！',
  ],
  noel: [
    '隻禮物耳仔今日依然挺身閃亮！',
    '金色蝴蝶結入面藏住好心情。🎁',
    '一跳起耳仔就會叮鈴響一下。',
    '每日黃昏都要檢查晒小燈泡。✨',
    '「啪」一聲點燈，最神奇一刻！',
    '暖金色燈光令廣場好似屋企。',
    '想唔想學包奇怪形狀嘅禮物？🎀',
    '大紅蘿蔔我都可以包到似精品！',
    '棉花糖用糖果紙包成大糖啦！',
    '每一道摺痕都放滿我嘅心意。',
    '攤檔係全村最好嘅觀景台！🎄',
    '巨B行過都要縮低頭避開串燈。',
    '頭先木咀兔望住禮物盒好耐。',
    '吊頸兔差啲敲禮物盒當小屋！',
    '幻想緊一杯熱朱古力配棉花糖。',
    '陣BBQ香飄過嚟，好想食呀。☕',
    '舉起空氣熱朱古力杯，乾杯！',
    '你今日肯唔肯做我聖誕老人？',
    '免費幫你包禮物加靚靚絲帶！',
    '有大家喺度，日日都係聖誕！',
  ],
};

export const BATCH3_LINES_EN: Record<string, string[]> = {
  ribbonTan: [
    'Even ribbon, calm and steady heart. 🎀',
    'No need to count every polka dot.',
    'That soft punching-bag beat is zen. 🥊',
    'Sweet potato after training hits right! 🍠',
    'Chubby paws stay rooted in any breeze.',
    'Dusk tour-bus rides calm the spirit.',
    'Street lamps glow, village aura softens.',
    'The seesaw is our deepest balance test. ⚖️',
    'Is White Chubby-Legs training or napping?',
    'Mint-teal bow, caramel fur—pure style.',
    'A slower punch often lands much truer.',
    'That BBQ sweet potato tests my focus.',
    'Never rush hot snacks or Kung Fu.',
    'One playful shove won’t budge my stance!',
    'Breeze on my ears clears every thought.',
    'Listening to the gym bag is meditation.',
    'One ribbon is all a Grandmaster needs.',
  ],
  shaggy: [
    'For the last time, NOT a teddy bear! 😤',
    'Floppy right ear: pure main-character.',
    'Gingham bow looking dashing as ever.',
    'Cue the breeze and my romantic BGM!',
    'Peak of the swings feels like a movie.',
    'Best photo angle is the chapel arch.',
    'Pond pier sunset screams album cover.',
    'Ear-flying would totally mess my fur!',
    'Flower-basket bike bells sound dreamy. 🚲',
    'Slightly tousled fur is indie charm.',
    'Might borrow Poppy’s mini comb soon.',
    'Night lamps turn the mood way up.',
    'Okay, fine—I am super soft to hug.',
    'Not a bear! Look closer at my ears!',
    'Tonight’s breeze hits the exact cue. 🌿',
    'Every duck ripple is a gentle note. 🎵',
    'Slow cruising suits a star like me. ✨',
  ],
  heartie: [
    'My hoodie strings are uneven again!',
    'Hey duck! That string is not a noodle!',
    'Mistaken for Big B #2 yet again. 😄',
    'Original Big B here—did you spot me?',
    'One eye plus instincts: always sharp. 🚗',
    'Polished the blue Aygo’s mirrors clean!',
    'Drive steady, get every bunny home.',
    'Heading to tend the BBQ embers soon.',
    'Brushing honey carrots nice and even. 🥕',
    'Butter corn sizzles when it is ready!',
    'Need a hand? Big sibling is right here.',
    'My strings nearly flew off the spinner.',
    'Tie my drawstrings in a neat bow? 🧶',
    'Quiet night breeze feels so peaceful. 🌙',
    'Buckle up—free scenic rides anytime!',
    'First toasted marshmallow is yours. 🍡',
    'Rest up cozy when the stars appear. 💛',
  ],
  velvet: [
    'Snowy and I: iconic piano-key duo. 🎹',
    'Sleek black is forever the best look.',
    'You didn’t see my red-carpet walk! 💃',
    'Just testing how plush the carpet is.',
    'No marshmallow drips on this dress! 🍡',
    'Little black dress vs. BBQ: bold move.',
    'Borrowing a napkin from Poppy first.',
    'Tour-bus top deck stargazing is bliss. 🚌',
    'Quiet breezes beat loud chatter.',
    'Tap my paw if you spot a shooting star!',
    'Not riding the pink slide—just looking.',
    'Black and pastel pink? Crisp contrast.',
    'Okay, one quick pink slide feels nice. 🛝',
    'Holding back laughs is tough today!',
    'Snowy’s silly jokes always get me.',
    'Street lamps make every stroll chic.',
    'Chilly? Scoot a tiny bit closer. 🖤',
    'Keep my runway secret locked tight!',
    'Cool outside, cozy inside—always.',
  ],
  poppy: [
    'Snowy-Ears is my village magic pouch! 👜',
    'Band-aids, tissues, mini comb—all packed!',
    'Want a sparkly star sticker today? ✨',
    'Poppy Express biking right your way! 🚲',
    'Snowy-Ears loves the front basket.',
    'Berry candy delivery for Floral next!',
    'Sunrise matches my peach dress today. 🍑',
    'Corduroy feels cozy in morning sun.',
    'Fresh dawn air by the NE pond pier.',
    'Do I look like a berry-choco cake?',
    'Chapel arch selfie with Snowy-Ears! 📸',
    'One, two, strawberry—big bright smile!',
    'Snowy-Ears deserves a starring shot.',
    'Extra napkins packed for BBQ night!',
    'Wrap hot sweet potatoes, save paws.',
    'Secret cinnamon sugar is ready! 🌽',
    'Need anything? Just ask Snowy-Ears!',
    'Sharing snacks is pure happiness!',
  ],
  noel: [
    'Gift-wrapped ear stays crisp all year!',
    'Gold bow packed with festive joy. 🎁',
    'My wrapped ear rustles when I hop!',
    'Checking every fairy light before dusk.',
    'Click! Fairy lights on—pure magic! ✨',
    'Warm gold glow makes the plaza cozy.',
    'I can wrap even a giant carrot! 🎀',
    'Marshmallows wrap like giant candies!',
    'Kindness tucked inside every crease.',
    'Best front-row view from my stall! 🎄',
    'Giant B ducks under my fairy lights.',
    'Muzui stared at a gift box so long!',
    'Mini B knocked on a big gift box!',
    'Dreaming of hot cocoa right now. ☕',
    'That BBQ scent is making me hungry!',
    'Cheers with pretend hot cocoa mugs!',
    'Free gift wrapping and bows anytime!',
    'Every day feels like Christmas here!',
  ],
};
