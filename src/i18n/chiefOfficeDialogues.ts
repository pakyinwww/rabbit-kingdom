import type { DialogueLine } from './dialogues';
import type { Locale } from './translations';

export interface ChiefOfficeChoice {
  id: string;
  label: string;
  reply: Array<string | DialogueLine>;
  /** Optional follow-up choices shown right after this choice's reply finishes. */
  followUpChoices?: ChiefOfficeChoice[];
  /** Always keep this choice at the top of the opening menu. */
  pinned?: boolean;
}

export interface ChiefOfficeDialoguePack {
  badge: string;
  openings: Array<Array<string | DialogueLine>>;
  choices: ChiefOfficeChoice[];
  moreTopicsLabel: string;
  backToMenuLabel: string;
  continueReportLabel: string;
  goodbyeLabel: string;
  farewellClouds: string[];
}

export const CHIEF_OFFICE_DIALOGUES: Record<Locale, ChiefOfficeDialoguePack> = {
  'zh-TW': {
    badge: '🏛️ 村長匯報',
    openings: [
      [
        '咳咳！歡迎嚟到村長辦公室～坐好啦，吊頸兔村長已經墊好兩個坐墊，隨時聽你匯報！🐰📋',
        '今日有咩村務要匯報，定係對辦公室入面啲嘢有好奇呀？隨便揀啦！',
      ],
      [
        '呀，你嚟啦！我啱啱幫批公文蓋完「兔仔王國特優大印」💮✨',
        '快啲講啦，今日想同村長匯報咩，定係有咩問題想問我？',
      ],
      [
        '歡迎光臨綠色小屋村長辦公室！雖然我細細粒，但係全村大小事務我都好上心㗎！👑🐰',
        '嚟啦，你想先問咩或者匯報邊一樣村務？',
      ],
      [
        '叮噹～村長接見時間開始！茶壺入面仲有熱辣辣嘅紅蘿蔔花茶添🍵✨',
        '今日有咩想同吊頸兔村長傾或者匯報呀？',
      ],
    ],
    choices: [
      // === PINNED OPENING CHOICE: 牆上是什麼人？ -> 兔兔國父和國母 ===
      {
        id: 'founders_wall',
        pinned: true,
        label: '牆上是什麼人？🖼️',
        reply: [
          '哦～你問我身後幅牆掛住嗰兩位呀？佢哋就係全兔仔王國最德高望重、最受大家敬愛嘅——「兔兔國父和國母」！！👑💍✨',
          { speaker: 'player', text: '嘩！原來佢哋就係兔兔國父和國母！難怪掛喺村長辦公室最正中嘅位置！' },
          '冇錯！全靠兔兔國父和國母當年一手創立兔仔王國，我哋班兔兔先有呢片咁靚嘅草地、溫馨小屋、公園同埋數唔晒嘅紅蘿蔔呀！🏡💕',
        ],
        followUpChoices: [
          {
            id: 'founders_story',
            label: '兔兔國父和國母點樣創立兔仔王國㗎？',
            reply: [
              '話說好耐好耐以前，兔兔國父和國母一齊搵到呢片陽光暖笠笠、青草綠油油嘅寶地！☀️🌿',
              '兔兔國父負責起小屋、鋪草路、整好公園同摩天輪；兔兔國母就親手種滿紅蘿蔔田同鮮花，仲定下「每日都要開開心心」嘅建國大法！',
              { speaker: 'player', text: '聽落好浪漫又好溫暖呀，難怪全村都咁幸福～' },
              '係咪好勁呢！所以我每次批公文之前，都會望一望兔兔國父和國母，提醒自己要守好佢哋嘅心血！🫡✨',
            ],
          },
          {
            id: 'founders_frame',
            label: '點解幅相要鑲金框仲裝埋射燈嘅？',
            reply: [
              '梗係啦！呢幅係兔仔王國一級鎮村之寶，點可以求其貼膠紙㗎！😤✨',
              '金框係我親自揀嘅，上面支射燈仲要廿四小時溫柔打燈，確保每隻兔兔一行入辦公室，第一眼就見到兔兔國父和國母嘅幸福笑容！',
              '下面塊黃銅牌仲刻住「創村夫婦」，成間房最閃閃發光就係呢幅牆啦！💛',
            ],
          },
          {
            id: 'founders_love',
            label: '兔兔國父和國母係咪超恩愛？💕',
            reply: [
              '超——級——恩愛！你睇幅相入面佢哋笑得幾甜，連教堂對面嘅婚B同結B都成日話要以兔兔國父和國母做榜樣呀！💍🥰',
              '傳說只要喺佢哋幅相前面誠心許願，嗰日食嘅紅蘿蔔就會特別清甜爽脆㗎！🥕✨',
            ],
          },
          {
            id: 'founders_salute',
            label: '我要向兔兔國父和國母敬禮！🫡',
            reply: [
              { speaker: 'player', text: '多謝兔兔國父和國母建立咁靚嘅兔仔王國！我哋會好好愛護呢度㗎！🫡🐰' },
              '好感動呀！！吊頸兔村長代表全村幫你蓋個「兔仔王國忠誠大印」！💮✨',
              '兔兔國父和國母見到你咁有心，一定笑到見牙唔見眼呀！💕',
            ],
          },
        ],
      },

      // === 2. 治安與巡邏匯報 ===
      {
        id: 'report_patrol',
        label: '匯報今日村落治安同巡邏情況 📋',
        reply: [
          '辛苦晒你巡村啦！今日村入面有冇咩突發狀況或者搞笑事發生呀？',
          { speaker: 'player', text: '整體非常和平！草地乾乾淨淨，大家都有乖乖排隊玩設施～' },
          '太好啦！我即刻喺村務日誌寫低「今日兔仔王國：五星級和平」！⭐📖',
        ],
        followUpChoices: [
          {
            id: 'patrol_barnaby_speed',
            label: '不過巨B頭先渣藍車好似開得有啲快… 🚗',
            reply: [
              '哎呀又係巨B！佢坐入架鮮藍 Aygo 已經夠迫，仲要踩油門飛車！？😂',
              '好，我即刻批一張「溫馨減速貼紙」貼喺佢擋風玻璃，叫佢睇住啲細粒兔兔，尤其係我！',
            ],
          },
          {
            id: 'patrol_carrot_vault',
            label: '紅蘿蔔倉庫盤點完畢，一粒都冇少！🥕',
            reply: [
              '嘩，一粒都冇俾蠢蠢或者大B偷食到？呢個係本世紀奇蹟呀！🎉',
              '賞你一個特優大印，再加送兩支特甜脆蘿蔔做巡邏獎金！💮',
            ],
          },
          {
            id: 'patrol_night_lights',
            label: '夜晚路燈全數正常著燈，好安全！💡',
            reply: [
              '太好啦！唔使再臨時派工程隊去修街燈，大家夜晚行去摩天輪睇夜景都安心晒～🌙✨',
            ],
          },
        ],
      },

      // === 3. 公園遊樂場匯報 ===
      {
        id: 'report_park',
        label: '匯報公園遊樂場同摩天輪狀況 🎡',
        reply: [
          '公園係全村人氣最旺嘅地方！今日滑梯、韆鞦、蹺蹺板同旋轉盤仲頂得順嗎？',
          { speaker: 'player', text: '全部運作正常，啲兔兔玩到唔捨得返屋企呀！' },
          '聽到大家笑聲咁大，我做村長就最開心啦！😄',
        ],
        followUpChoices: [
          {
            id: 'park_spinner',
            label: '旋轉盤轉得太快，有兔兔飛咗出去！🌀',
            reply: [
              '哈哈哈又有人喺旋轉盤變身「飛天兔」！？😂',
              '唔緊要，我已經喺草地周圍鋪咗超厚軟綿綿青草，跌落去都只會暈一陣，轉頭又一條好兔！🌿',
            ],
          },
          {
            id: 'park_ferris',
            label: '倫敦眼摩天輪風景靚到爆！🎡✨',
            reply: [
              '係咪呢！坐到最高點可以望勻成個兔仔王國，仲見到我間綠色村長辦公室屋頂添！',
              '下次得閒我都想偷懶去坐一圈，睇下全村有冇邊個唔乖～👀',
            ],
          },
          {
            id: 'park_trampoline',
            label: '彈床彈力十足，大家跳得好高！',
            reply: [
              '記得提醒巨B跳嗰陣細力啲呀，上次佢一跳起，我張辦公桌支墨水筆都震到跳起舞！🖋️😆',
            ],
          },
        ],
      },

      // === 4. 燒烤場與伙食匯報 ===
      {
        id: 'report_bbq',
        label: '匯報燒烤場同食物補給情況 🍖',
        reply: [
          '講到食我就最精神！燒烤場今日啲炭火夠唔夠猛？棉花糖同粟米仲夠唔夠分呀？🔥',
          { speaker: 'player', text: '香噴噴飄到半條村都聞到，個個都圍住個爐等食！' },
          '好！大B 2 號今日負責睇火，我最放心佢嘅手勢啦！👩‍🍳✨',
        ],
        followUpChoices: [
          {
            id: 'bbq_burnt',
            label: '有幾串棉花糖燒燶咗少少… 😅',
            reply: [
              '燒燶咗少少先有焦糖風味嘛！唔怕唔怕，叫佢哋即刻換新食材補上就得啦～🍡🔥',
              '村長批示：今日燒烤食材無限量供應，唔准任何一隻兔兔餓親！💮',
            ],
          },
          {
            id: 'bbq_extra_carrots',
            label: '建議加推「蜜糖燒紅蘿蔔」新菜式！🥕🍯',
            reply: [
              '嘩！！呢個提案太神啦！！蜜糖燒紅蘿蔔聽落已經流晒口水！🤤✨',
              '即刻蓋印通過！今晚就列為兔仔王國官方推薦菜式！💮🎉',
            ],
          },
        ],
      },

      // === 5. 魚塘匯報 ===
      {
        id: 'report_pond',
        label: '匯報魚塘水質同釣魚收穫 🎣',
        reply: [
          '魚塘今日清唔清澈呀？有冇兔兔喺塘邊釣到大魚，定係淨係釣咗啲草返嚟？🐟',
          { speaker: 'player', text: '水面閃令令好舒服，仲有好幾隻兔兔好專心咁坐喺度釣魚！' },
        ],
        followUpChoices: [
          {
            id: 'pond_big_fish',
            label: '有人釣到一條超大肥魚！🐟✨',
            reply: [
              '勁呀！！記得叫佢影張相留念，然後幫條魚頒返個「魚塘最靚鱗片獎」！（不過我哋兔兔都係鐘意食紅蘿蔔多啲哈哈🥕）',
            ],
          },
          {
            id: 'pond_sleep',
            label: '訓覺兔攞住魚竿喺塘邊瞓著咗… 😴',
            reply: [
              '哈哈哈哈好典型嘅訓覺兔！！😂',
              '唔好嘈醒佢啦，幫佢披張小毛氈就得，喺魚塘邊吹住微風瞓覺其實都幾寫意呀～💤',
            ],
          },
        ],
      },

      // === 6. 交通與街燈匯報 ===
      {
        id: 'report_traffic',
        label: '匯報村內交通、巴士同街燈狀況 🚌',
        reply: [
          '兔仔王國環村公路係我嘅得意建設！今日巴士、私家車同單車行得順唔順暢呀？',
          { speaker: 'player', text: '巴士好準時，單車徑都好暢通，不過有時會聽到好大聲嘅響咹～' },
        ],
        followUpChoices: [
          {
            id: 'traffic_bus',
            label: '村內巴士大受歡迎，座無虛席！🚌',
            reply: [
              '正呀！坐巴士環村睇風景又涼快又唔使自己行路，我遲啲要加開「黃昏賞日落專線」！🌅',
            ],
          },
          {
            id: 'traffic_lamp',
            label: '有支街燈頭先閃咗兩下，已經派兔去整！🔧',
            reply: [
              '效率一百分！！我最欣賞我哋村嘅街燈維修隊，快過閃電！⚡💮',
              '幫我同佢哋講聲辛苦晒，收工嚟辦公室飲杯熱茶！🍵',
            ],
          },
          {
            id: 'traffic_bike',
            label: '有人踩單車踩到飛起咁款！🚲💨',
            reply: [
              '只要記得唔好撞入聖誕攤位就得啦～哈哈！上次有人踩單車太興奮，差啲成架車衝去買熱紅酒！🍷😆',
            ],
          },
        ],
      },

      // === 7. 教堂與婚禮匯報 ===
      {
        id: 'report_chapel',
        label: '匯報教堂同婚B、結B嘅幸福近況 ⛪💍',
        reply: [
          '教堂永遠係兔仔王國最浪漫嘅角落！婚B同結B今日係咪又喺度派狗糧、影靚相呀？🥰',
          { speaker: 'player', text: '係呀！佢哋Sweet到全條村都充滿粉紅色泡泡，仲有好多兔兔圍埋合照！📸' },
        ],
        followUpChoices: [
          {
            id: 'chapel_angel',
            label: '教堂入面座天使雕像好神聖好治癒 ✨',
            reply: [
              '冇錯！聽講向天使像祈願之後，行運程度會即刻爆燈！下次我批完公文都要去行個圈沾下福氣～😇',
            ],
          },
          {
            id: 'chapel_photo',
            label: '大B 2 號幫佢哋影咗好多寶麗來相！📷',
            reply: [
              '影得好就記得沖晒一張掛去布告板呀！不過村長辦公室牆上最正中嘅位置，永遠只屬於兔兔國父和國母㗎！🖼️👑',
            ],
          },
        ],
      },

      // === 8. 256 Residence 匯報 ===
      {
        id: 'report_256',
        label: '匯報 256 Residence 大堂近況 🏢✨',
        reply: [
          '哦！全村最豪華嘅 256 Residence！大堂雲石牆同圓環吊燈今日仲閃閃發光嗎？',
          { speaker: 'player', text: '超高級！冷氣又夠凍，梳化又軟綿綿，好多兔兔行入去歎世界！🛋️' },
        ],
        followUpChoices: [
          {
            id: '256_bell',
            label: '禮賓部個按鐘叮噹聲好好聽，大家猛咁撳！🔔',
            reply: [
              '哈哈哈哈唔好撳到個鐘甩出嚟呀！😂 不過聽落咁有儀式感，我都好想去撳兩下過下癮～',
            ],
          },
          {
            id: '256_parcel',
            label: '前台好似有你嘅快遞包裹喎村長！📦',
            reply: [
              '咦？！係我網購嘅「特厚防滑村長增高坐墊 3.0」到咗啦！！😳✨',
              '噓——唔好同人講係增高墊，要叫「人體工學行政腰墊」！！',
            ],
          },
        ],
      },

      // === 9. 拳館與武術匯報 ===
      {
        id: 'report_gym',
        label: '匯報拳館同粗腳兔師父練功進度 🥊',
        reply: [
          '白色粗腳兔同啡色粗腳兔兩位師父今日有冇喺拳館打木人樁呀？佢哋出拳聲隔條街都聽到！💪',
          { speaker: 'player', text: '有呀！嘭嘭聲超有氣勢，連空氣都震到郁！' },
        ],
        followUpChoices: [
          {
            id: 'gym_dummy',
            label: '啲木人樁好似快俾佢哋打散啦… 🪵',
            reply: [
              '我即刻批預算訂多三套「加強版胡桃木木人樁」！唔好令兩位師父冇嘢打呀，萬一佢哋轉頭練功打到我張辦公桌點算！😱',
            ],
          },
          {
            id: 'gym_join',
            label: '村長你幾時落去拳館跟師父學兩招？🥋',
            reply: [
              '我？我細細粒都有絕招㗎——叫做「極速跳高蓋大印神功」！💮💨',
              '好啦講笑咋，我一落拳館可能俾木人樁反彈飛出門口哈哈！',
            ],
          },
        ],
      },

      // === 10. 聖誕攤位與紅毯活動匯報 ===
      {
        id: 'report_events',
        label: '匯報聖誕攤位同紅毯時裝騷 🎄📸',
        reply: [
          '聖誕兔個熱紅酒攤位同紅毯花生騷永遠都咁熱鬧！今日氣氛點呀？',
          { speaker: 'player', text: '大家排隊飲暖笠笠特飲，紅毯上面仲有兔兔擺晒甫士行貓步！✨' },
        ],
        followUpChoices: [
          {
            id: 'events_catwalk',
            label: '花裙兔同黑裙兔行紅毯靚到全場尖叫！👗',
            reply: [
              '梗係啦！佢哋係我哋兔仔王國嘅時尚擔當！手袋兔仲拎住最靚手袋坐頭排睇騷添～👜✨',
            ],
          },
          {
            id: 'events_wine',
            label: '熱紅酒（無酒精紅蘿蔔味）超受歡迎！🍷',
            reply: [
              '當然要無酒精啦，兔仔王國全部都係乖寶寶～幫我留一杯熱辣辣嘅，一陣收工飲！😋',
            ],
          },
        ],
      },

      // === 11. 關於村長坐墊 ===
      {
        id: 'ask_cushions',
        label: '村長，你張凳到底墊咗幾多個坐墊呀？🪑',
        reply: [
          '喂！！點解一入嚟就揭我底牌㗎！！😳',
          '……好啦講真，墊咗兩個特厚忌廉色圓形坐墊！唔墊高啲嘅話，我坐喺呢張真皮行政椅度，隻眼啱啱好只係平過枱面塊名牌咋嘛！',
          { speaker: 'player', text: '哈哈好可愛呀村長，墊高咗即刻霸氣晒！' },
        ],
        followUpChoices: [
          {
            id: 'cushions_soft',
            label: '坐上去係咪軟綿綿超舒服？',
            reply: [
              '超舒服！有時批完公文忍唔住想喺上面捲成一嚿訓個晏覺～但係一諗起後面幅兔兔國父和國母望住我，我就即刻打醒十二分精神！💪',
            ],
          },
          {
            id: 'cushions_third',
            label: '需唔需要幫你加多第三個坐墊？😆',
            reply: [
              '唔使啦！加到三個嘅話，我坐上去隻腳吊吊揈，一蓋印成個人會向後翻落張凳㗎！😂',
            ],
          },
        ],
      },

      // === 12. 關於村長大印 ===
      {
        id: 'ask_seal',
        label: '枱上面個「村長大印」係點用㗎？💮',
        reply: [
          '你問得好！呢個胡桃木配大紅印泥嘅「兔仔王國村長大印」，係全村最高權威嘅象徵！',
          '只要我「啪！」一聲蓋落去，無論係加餐紅蘿蔔、批假瞓覺、定係表揚好村民，全部即刻生效！✨',
        ],
        followUpChoices: [
          {
            id: 'seal_try',
            label: '可唔可以幫我蓋個「特優好兔印」？💮',
            reply: [
              '冇問題！伸隻兔仔掌過嚟——啪！！✨',
              '恭喜你獲得「吊頸兔村長認證：全村最乖最可愛大印」一個！記住唔好洗甩呀哈哈！🐰💛',
            ],
          },
          {
            id: 'seal_heavy',
            label: '個印好似仲大過村長隻手掌喎…',
            reply: [
              '咳咳！我係用雙手抱住佢一齊跳起再壓落去㗎！咁樣蓋出嚟嘅印先夠深色、夠有份量嘛！😤💮',
            ],
          },
          {
            id: 'seal_feather',
            label: '隔籬支白色羽毛筆都好有型！🪶',
            reply: [
              '係咪好有文豪氣質呢！雖然有時支羽毛會掃到我隻兔仔耳仔好痕，搞到我簽名簽到打乞嚏哈哈！🤧',
            ],
          },
        ],
      },

      // === 13. 關於左牆村落規劃圖 ===
      {
        id: 'ask_map',
        label: '左邊牆上幅「兔仔王國村落規劃圖」畫咗啲咩？🗺️',
        reply: [
          '哦～你留意到幅地圖呀！嗰幅係我哋兔仔王國嘅總規劃藍圖，上面標晒環村公路、公園、魚塘、教堂同所有小屋嘅位置！',
          '你睇下上面仲特登插咗粒紅色大頭針，標住我哋而家身處嘅綠色小屋村長辦公室㗎！📍🏡',
        ],
        followUpChoices: [
          {
            id: 'map_secret',
            label: '幅地圖有冇標住藏寶地點？💎',
            reply: [
              '秘密話你知——全村最大嘅寶藏其實係散落喺周圍嘅限量帽子同胡蘿蔔魔杖，同村民多傾偈或者周圍探險就有機會搵到㗎！🎁✨',
            ],
          },
          {
            id: 'map_future',
            label: '村長仲有冇咩新建設大計？🏗️',
            reply: [
              '我打算喺兔兔國父和國母嘅祝福下，遲啲幫大家起個更大嘅甜品廣場同埋紅蘿蔔噴水池，你贊唔贊成呀？🥕⛲',
            ],
          },
        ],
      },

      // === 14. 關於金蘿蔔獎盃 ===
      {
        id: 'ask_trophy',
        label: '書架頂個金蘿蔔獎盃係點贏返嚟㗎？🏆',
        reply: [
          '哈哈你眼力真好！嗰座係「第一屆全宇宙最幸福兔仔村」金蘿蔔大獎！🏆✨',
          '嗰陣評審嚟視察，見到我哋啲兔兔又識打拳、又識開派對、又會幫手修街燈，仲咁錫大家，二話不說就頒咗呢座金獎俾我哋！',
        ],
        followUpChoices: [
          {
            id: 'trophy_eat',
            label: '個金蘿蔔係咪真係食得㗎？🤤',
            reply: [
              '喂！唔好咬落去呀！係純黃銅做㗎，上次蠢蠢試過咬一啖，差啲連門牙都崩埋哈哈！🦷😂',
            ],
          },
          {
            id: 'trophy_books',
            label: '書架入面啲彩色書又係寫咩㗎？📚',
            reply: [
              '全部係《兔仔王國村務日誌》、《紅蘿蔔一百種食法》、同埋《如何用 0.42 身高管理巨型兔村》——最後嗰本係我親筆寫嘅！📖😎',
            ],
          },
        ],
      },

      // === 15. 申請村務福利 ===
      {
        id: 'petition_perks',
        label: '村長！我代表大家申請全村福利！🥕🎉',
        reply: [
          '哦～聽取民意係村長最緊要嘅職責！講嚟聽下，大家想要咩福利呀？',
        ],
        followUpChoices: [
          {
            id: 'perks_carrots',
            label: '要求每日下午茶免費派脆蘿蔔同棉花糖！🥕🍡',
            reply: [
              '啪！！村長大印即刻蓋落去——全力批准！！💮✨',
              '以後每日下晝三點三，全村準時開餐，人人有份永不落空！🎉',
            ],
          },
          {
            id: 'perks_nap',
            label: '要求設立「全村集體午睡日」！💤',
            reply: [
              '呢個提案係咪訓覺兔叫你遞上嚟㗎？😂',
              '不過講真，兔兔最緊要訓得飽！批准！逢星期日下晝大家想喺草地定屋企瞓幾耐都得！🛏️💛',
            ],
          },
          {
            id: 'perks_fireworks',
            label: '要求每晚喺摩天輪開燈光派對！✨🎡',
            reply: [
              '好主意！夜晚嘅兔仔王國配埋摩天輪燈飾同螢火蟲，靚到似童話世界咁，即刻安排！🌙🌟',
            ],
          },
        ],
      },

      // === 16. 搞笑村民投訴 ===
      {
        id: 'complaint_box',
        label: '我要匿名舉報／投訴其他兔兔！😤',
        reply: [
          '村長辦公室絕對保密！話我知係邊個咁大膽，等我吊頸兔幫你主持公道！⚖️🐰',
        ],
        followUpChoices: [
          {
            id: 'complaint_giantb',
            label: '舉報巨B成日霸住張最大嘅椅同擋住太陽！',
            reply: [
              '哈哈哈哈巨B係毛多唔係肥啦！（佢成日係咁講嘅😂）',
              '好啦，我下次叫巨B企開半步，或者順便幫細粒兔兔遮下太陽當天然太陽傘都幾好呀～⛱️',
            ],
          },
          {
            id: 'complaint_silly',
            label: '舉報蠢蠢成日行行下路突然發呆！',
            reply: [
              '蠢蠢發呆嗰陣個樣咁可愛，我點忍心罰佢呀～🥰',
              '不如我批張「合法發呆許可證」俾佢，等佢可以光明正大企喺草地度放空！📄✨',
            ],
          },
          {
            id: 'complaint_sleepy',
            label: '舉報訓覺兔由朝早瞓到黃昏都未起身！',
            reply: [
              '佢其實係幫我哋測試緊床褥同草地嘅舒適度，屬於重要嘅「睡眠質素專員」工作嚟㗎！😴💮',
            ],
          },
        ],
      },

      // === 17. 申請利是與嘉許 ===
      {
        id: 'ask_laisee',
        label: '村長！有冇利是或者嘉許狀派呀？🧧✨',
        reply: [
          '嘩哈哈，你都幾醒目喎！嚟村長辦公室匯報咁勤力，梗係要有獎勵啦！',
          '我批一張「兔仔王國模範兔兔金章證書」俾你，再加送一句村長級祝福：祝你日日有靚帽戴、餐餐有甜蘿蔔食！🧧🏆',
        ],
        followUpChoices: [
          {
            id: 'laisee_more',
            label: '多謝村長！祝村長快高長大！😂',
            reply: [
              '喂！！最後嗰四隻字係咪專登講俾我聽㗎！！😤',
              '……好啦我都希望下年可以少墊一個坐墊！多謝你嘅祝福哈哈！🐰💛',
            ],
          },
          {
            id: 'laisee_share',
            label: '我會把呢份好運分享俾全村兔兔！💕',
            reply: [
              '真係乖兔兔！兔兔國父和國母教我哋最緊要互相照應，你簡直係全村榜樣！✨',
            ],
          },
        ],
      },

      // === 18. 問村長茶水間同偷食 ===
      {
        id: 'ask_tea_corner',
        label: '村長，你隔離張茶几係咪用嚟偷歎下午茶？🍵',
        reply: [
          '咩叫偷歎呀！嗰度係「貴賓會客茶水區」！專門用嚟招呼嚟匯報嘅村民飲茶傾偈㗎！🫖✨',
          { speaker: 'player', text: '哦～但係我見到茶壺隔離好似有幾粒紅蘿蔔曲奇碎喎…' },
          '……咳咳！！嗰啲係、係剛才招待訪客留低嘅！絕對唔係我一邊批公文一邊偷食嘅！🍪💦',
        ],
        followUpChoices: [
          {
            id: 'tea_join',
            label: '分一塊紅蘿蔔曲奇俾我，我就幫你保守秘密！🍪',
            reply: [
              '成交！！嚟，呢塊最大最脆嘅俾你！記住出到門口唔好同花裙兔同大B講我櫃桶收埋咗一罐曲奇呀！🤫✨',
            ],
          },
          {
            id: 'tea_pour',
            label: '村長辛苦啦，我幫你斟杯熱茶抖下！🍵',
            reply: [
              '嗚哇好暖心呀～做村長最開心就係有你哋呢班咁錫我嘅好村民！乾杯（茶）！🍵💛',
            ],
          },
        ],
      },

      // === 19. 申請代班一日村長 ===
      {
        id: 'apply_chief_day',
        label: '我想申請做一日「代理村長」！👑',
        reply: [
          '咦？！你想挑戰吊頸兔嘅村長寶座？！',
          '話明先，做村長好忙㗎：朝早要向兔兔國父和國母請安、晏晝要蓋五十個大印、黃昏仲要巡公園試玩滑梯！',
        ],
        followUpChoices: [
          {
            id: 'chief_day_ready',
            label: '我準備好啦！特別係試玩滑梯嗰部分！😆',
            reply: [
              '哈哈哈哈我就知你係睇中「公費試玩滑梯」嗰項職務！😂',
              '好！你幾時換成我（吊頸兔）行入辦公室，就可以親自坐上張村長寶座體驗蓋大印啦！🪑👑',
            ],
          },
          {
            id: 'chief_day_pass',
            label: '聽落好辛苦，都係留返俾吊頸兔村長啦！😅',
            reply: [
              '哈哈放心交俾我啦！有我吊頸兔坐鎮綠色小屋，兔仔王國一定日日風調雨順、開心爆燈！🐰💪',
            ],
          },
        ],
      },
    ],
    moreTopicsLabel: '換其他匯報話題 🔄',
    backToMenuLabel: '問其他嘢 / 繼續匯報 📋',
    continueReportLabel: '繼續向村長匯報 📋',
    goodbyeLabel: '匯報完畢，拜拜村長 👋',
    farewellClouds: [
      '收到你嘅匯報！吊頸兔村長幫你蓋個特優大印！💮✨',
      '得閒記得再嚟望下牆上嘅兔兔國父和國母呀～👑💕',
      '有咩村務隨時嚟綠色小屋搵我！🏛️🐰',
      '辛苦晒啦村民，去公園玩開心啲呀！🥕🎉',
    ],
  },

  en: {
    badge: "🏛️ Chief's Office",
    openings: [
      [
        "Ahem! Welcome to the Chief's Office~ I've stacked both booster cushions and I'm ready for your report! 🐰📋",
        'What village news are you reporting today, or is there something in the office you are curious about?',
      ],
      [
        'Ah, right on time! I just finished stamping the morning decrees with the Royal Carrot Seal! 💮✨',
        'Go ahead—what would you like to report or ask Chief Bean today?',
      ],
      [
        "Welcome to the green cottage Chief's Office! I may be tiny, but I keep track of every bunny in Rabbit Kingdom! 👑🐰",
        'Pick a topic to report on, or ask me anything!',
      ],
      [
        'Ding-dong~ Village Chief office hours are open! Fresh carrot blossom tea is brewing in the corner too! 🍵✨',
        'What brings you to my desk today?',
      ],
    ],
    choices: [
      // === PINNED OPENING CHOICE: Who are the people on the wall? -> Rabbit Founding Father & Mother ===
      {
        id: 'founders_wall',
        pinned: true,
        label: 'Who are the people on the wall? 🖼️',
        reply: [
          'Oh~ you mean the grand portrait right behind me? They are the most beloved and respected figures in all of Rabbit Kingdom—our Rabbit Founding Father and Founding Mother! 👑💍✨',
          {
            speaker: 'player',
            text: 'Whoa! The Rabbit Founding Father and Founding Mother! No wonder their portrait hangs front and center!',
          },
          'Indeed! Thanks to our Rabbit Founding Father and Founding Mother creating Rabbit Kingdom, all of us bunnies have this sunlit meadow, cozy cottages, playground, and endless crunchy carrots! 🏡💕',
        ],
        followUpChoices: [
          {
            id: 'founders_story',
            label: 'How did the Rabbit Founding Father & Mother start the village?',
            reply: [
              'Long ago, the Rabbit Founding Father and Founding Mother discovered this warm, sunny meadow together! ☀️🌿',
              'The Founding Father built the cozy cottages, winding paths, and Ferris wheel, while the Founding Mother planted the carrot fields and flowers—and declared the First Law: every bunny must be happy every day!',
              { speaker: 'player', text: 'That sounds so romantic and heartwarming!' },
              'Every time I stamp a decree, I glance up at the Rabbit Founding Father and Founding Mother to remind myself to protect their wonderful kingdom! 🫡✨',
            ],
          },
          {
            id: 'founders_frame',
            label: 'Why does their portrait have a gold frame and spotlight?',
            reply: [
              'Because it is the #1 national treasure of Rabbit Kingdom! You cannot hang our Founding Father and Mother with plain tape! 😤✨',
              'I picked the gilded frame myself and installed a museum picture light so their happy smiles greet every bunny who walks through the door! 💛',
            ],
          },
          {
            id: 'founders_love',
            label: 'Are the Founding Father & Mother super loving? 💕',
            reply: [
              'The sweetest couple ever! Even Bride B and Groom B over at the chapel say they look up to the Rabbit Founding Father and Founding Mother as their ultimate couple goals! 💍🥰',
              'Legend says if you make a sincere wish in front of their portrait, your next carrot will taste extra sweet and crunchy! 🥕✨',
            ],
          },
          {
            id: 'founders_salute',
            label: 'I want to salute the Founding Father & Mother! 🫡',
            reply: [
              {
                speaker: 'player',
                text: 'Thank you, Rabbit Founding Father and Founding Mother, for building such a wonderful home! We will treasure it forever! 🫡🐰',
              },
              'Aww, that melts my tiny chief heart! I hereby grant you the Royal Loyalty Stamp! 💮✨',
              'I know the Founding Father and Founding Mother are smiling proudly at you right now! 💕',
            ],
          },
        ],
      },

      // === 2. Patrol & Safety ===
      {
        id: 'report_patrol',
        label: 'Report daily village patrol & safety 📋',
        reply: [
          'Thank you for patrolling the village! Anything unusual or funny happen out on the meadow today?',
          { speaker: 'player', text: 'All calm and cozy! The grass is tidy and every bunny is taking turns nicely~' },
          'Splendid! Logging "Five-Star Peaceful Day in Rabbit Kingdom" in the official ledger! ⭐📖',
        ],
        followUpChoices: [
          {
            id: 'patrol_barnaby_speed',
            label: 'Giant B was zooming pretty fast in the blue Aygo… 🚗',
            reply: [
              'Giant B again?! He barely fits inside that bright blue Aygo and he is STILL flooring the pedal?! 😂',
              'I am issuing him a gentle "Watch Out for Tiny Chief Bean" bumper sticker right away!',
            ],
          },
          {
            id: 'patrol_carrot_vault',
            label: 'Carrot vault counted—not a single carrot missing! 🥕',
            reply: [
              'Not even Silly or Big B snuck a bite?! That is a historic Rabbit Kingdom miracle! 🎉',
              'You earn a Royal Stamp of Approval plus two extra-sweet bonus carrots! 💮',
            ],
          },
          {
            id: 'patrol_night_lights',
            label: 'All streetlamps are shining bright for evening walks! 💡',
            reply: [
              'Wonderful! Everyone can stroll safely over to the Ferris wheel to admire the night sky~ 🌙✨',
            ],
          },
        ],
      },

      // === 3. Playground & Ferris Wheel ===
      {
        id: 'report_park',
        label: 'Report playground & Ferris wheel status 🎡',
        reply: [
          'The park is the heart of village fun! Are the slide, swings, seesaw, and spinner holding up well?',
          { speaker: 'player', text: 'Everything runs smoothly, and the bunnies are laughing nonstop!' },
          'Hearing happy giggles across the meadow is the best report a Chief can get! 😄',
        ],
        followUpChoices: [
          {
            id: 'park_spinner',
            label: 'The spinner spun so fast a bunny went flying! 🌀',
            reply: [
              'Hahaha, another airborne bunny astronaut?! 😂',
              'Good thing I ordered extra-fluffy grass around the playground—a quick dizzy tumble and they bounce right back! 🌿',
            ],
          },
          {
            id: 'park_ferris',
            label: 'The London Eye Ferris wheel view is breathtaking! 🎡✨',
            reply: [
              'Right?! From the very top you can see the entire village—even the green roof of my office! I should sneak a ride later~ 👀',
            ],
          },
          {
            id: 'park_trampoline',
            label: 'The trampoline has super bounce today!',
            reply: [
              'Please remind Giant B to hop gently—last time he jumped, the inkwell on my desk did a backflip! 🖋️😆',
            ],
          },
        ],
      },

      // === 4. BBQ & Food ===
      {
        id: 'report_bbq',
        label: 'Report BBQ grill & snack reserves 🍖',
        reply: [
          'Now we are talking! How is the BBQ grill doing—plenty of marshmallows and roasted corn to go around? 🔥',
          { speaker: 'player', text: 'It smells heavenly across the whole village, and everyone is gathered around!' },
          'Awesome! With Big B #2 helping watch the grill, our snacks are in great paws! 👩‍🍳✨',
        ],
        followUpChoices: [
          {
            id: 'bbq_burnt',
            label: 'A few marshmallows got a tiny bit toasted… 😅',
            reply: [
              'Crispy caramelized edges are gourmet! Still, tell the crew to restock fresh skewers anytime—no bunny goes hungry on my watch! 🍡🔥',
            ],
          },
          {
            id: 'bbq_extra_carrots',
            label: 'Propose a new "Honey-Glazed Roasted Carrot" special! 🥕🍯',
            reply: [
              'Genius!! My mouth is already watering just hearing the name! 🤤✨',
              'STAMPED AND APPROVED! Official dish of the evening! 💮🎉',
            ],
          },
        ],
      },

      // === 5. Pond & Fishing ===
      {
        id: 'report_pond',
        label: 'Report pond water & fishing catches 🎣',
        reply: [
          'How is the village pond looking today? Any big catches—or mostly tangled weeds? 🐟',
          { speaker: 'player', text: 'Crystal clear and sparkling, with several bunnies peacefully fishing by the shore!' },
        ],
        followUpChoices: [
          {
            id: 'pond_big_fish',
            label: 'Someone reeled in a giant shiny fish! 🐟✨',
            reply: [
              'Whoa! Tell them to snap a photo and award that fish "Shiniest Scales in the Pond" (though we bunnies still prefer crunchy carrots haha 🥕)!',
            ],
          },
          {
            id: 'pond_sleep',
            label: 'Sleepy fell asleep holding a fishing rod again… 😴',
            reply: [
              'Classic Sleepy!! 😂 Just tuck a cozy blanket around them—napping by the breezy pond is basically an art form! 💤',
            ],
          },
        ],
      },

      // === 6. Traffic & Streetlamps ===
      {
        id: 'report_traffic',
        label: 'Report village bus, cars & streetlamps 🚌',
        reply: [
          'Our ring road is my pride and joy! Are the bus, blue car, and bikes cruising smoothly?',
          { speaker: 'player', text: 'The bus is right on schedule, though someone keeps honking excitedly~' },
        ],
        followUpChoices: [
          {
            id: 'traffic_bus',
            label: 'The village bus is super popular—every seat is full! 🚌',
            reply: [
              'Woohoo! Maybe I should launch a special "Golden Hour Sunset Bus Tour" next! 🌅',
            ],
          },
          {
            id: 'traffic_lamp',
            label: 'One streetlamp flickered, and the repair crew fixed it fast! 🔧',
            reply: [
              '100 out of 100 for our lamp repair squad! Tell them to drop by my office for hot tea after their shift! ⚡🍵',
            ],
          },
          {
            id: 'traffic_bike',
            label: 'Someone is pedaling the bike at turbo speed! 🚲💨',
            reply: [
              'As long as they do not accidentally pedal straight into the Christmas stall again—haha! 🍷😆',
            ],
          },
        ],
      },

      // === 7. Chapel & Wedding ===
      {
        id: 'report_chapel',
        label: 'Report chapel & Bride B / Groom B updates ⛪💍',
        reply: [
          'The chapel is always the most romantic spot in town! Are Bride B and Groom B taking adorable photos again? 🥰',
          { speaker: 'player', text: 'Yes! Floating hearts everywhere, and bunnies lining up for group photos! 📸' },
        ],
        followUpChoices: [
          {
            id: 'chapel_angel',
            label: 'The angel statue inside the chapel feels so peaceful ✨',
            reply: [
              'Right? Legend says praying by the angel statue brings sparkling good luck all day long! 😇',
            ],
          },
          {
            id: 'chapel_photo',
            label: 'Big B #2 snapped tons of Polaroids for them! 📷',
            reply: [
              'Put the best one on the village board! Though the center wall of my office will always belong to our Rabbit Founding Father and Founding Mother! 🖼️👑',
            ],
          },
        ],
      },

      // === 8. 256 Residence ===
      {
        id: 'report_256',
        label: 'Report 256 Residence Lobby status 🏢✨',
        reply: [
          'Ah, our ultra-posh 256 Residence! Are the marble walls and ring chandelier still gleaming?',
          { speaker: 'player', text: 'Super luxurious! Cool AC, plush sofa—bunnies love lounging in there! 🛋️' },
        ],
        followUpChoices: [
          {
            id: '256_bell',
            label: 'Everyone keeps ringing the concierge bell for fun! 🔔',
            reply: [
              'Haha, tell them not to break the bell—though I admit that crisp "ding!" is irresistibly fancy! 😄',
            ],
          },
          {
            id: '256_parcel',
            label: 'There is a parcel waiting for you at the front desk, Chief! 📦',
            reply: [
              'Wait—my "Ultra-Plush Chief Booster Cushion 3.0" arrived?! 😳✨',
              'Shhh! Do NOT call it a booster cushion—officially it is an "Ergonomic Executive Lumbar Pillow"!!',
            ],
          },
        ],
      },

      // === 9. Boxing Gym ===
      {
        id: 'report_gym',
        label: 'Report Boxing Gym & Kung Fu masters 🥊',
        reply: [
          'Are White Chubby-Legs and Brown Chubby-Legs training on the wooden dummies again? I can hear their punches from down the lane! 💪',
          { speaker: 'player', text: 'Yes! Their flying kicks look straight out of a martial arts movie!' },
        ],
        followUpChoices: [
          {
            id: 'gym_dummy',
            label: 'Those wooden dummies are taking a serious beating… 🪵',
            reply: [
              'Approving emergency funds for three reinforced walnut dummies! We definitely do not want them practicing on my office desk! 😱',
            ],
          },
          {
            id: 'gym_join',
            label: 'When will you train at the gym, Chief? 🥋',
            reply: [
              'Me? I already mastered the legendary "Leaping Royal Stamp Slam"! 💮💨 (If I hit a wooden dummy, it might bounce me straight out the door haha!)',
            ],
          },
        ],
      },

      // === 10. Christmas Stall & Catwalk ===
      {
        id: 'report_events',
        label: 'Report Christmas stall & red carpet show 🎄📸',
        reply: [
          "Noel's cozy stall and the red carpet catwalk always bring the village together! How is the vibe today?",
          { speaker: 'player', text: 'Warm drinks are flowing and bunnies are striking glamorous poses on the carpet! ✨' },
        ],
        followUpChoices: [
          {
            id: 'events_catwalk',
            label: 'Floral and Velvet stole the show on the runway! 👗',
            reply: [
              'Total fashion icons of Rabbit Kingdom! And Poppy is definitely cheering from the front row with her favorite handbag! 👜✨',
            ],
          },
          {
            id: 'events_wine',
            label: 'The warm spiced carrot cider is a huge hit! 🍷',
            reply: [
              'Save a steaming mug for me—100% bunny-friendly and 100% cozy! 😋',
            ],
          },
        ],
      },

      // === 11. Booster Cushions ===
      {
        id: 'ask_cushions',
        label: 'Chief, how many booster cushions are you sitting on? 🪑',
        reply: [
          'Hey!! Coming into my office and exposing my secrets right away?! 😳',
          '...Okay fine, TWO plush cream cushions! Without them, my eyes would barely peek over my own brass nameplate!',
          { speaker: 'player', text: 'Haha it looks adorable—and super majestic!' },
        ],
        followUpChoices: [
          {
            id: 'cushions_soft',
            label: 'Are they super comfy to sit on?',
            reply: [
              'Dangerously comfy! Sometimes I almost curl up for a nap—until I remember the Founding Father and Mother watching over me from the wall! 💪',
            ],
          },
          {
            id: 'cushions_third',
            label: 'Want me to fetch a third cushion? 😆',
            reply: [
              'No way! With three cushions my paws would dangle in mid-air and I would tip backwards every time I stamped a paper! 😂',
            ],
          },
        ],
      },

      // === 12. Royal Seal ===
      {
        id: 'ask_seal',
        label: 'How does your Royal Chief Seal work? 💮',
        reply: [
          'Great question! This walnut seal and bright red ink pad carry the highest authority in Rabbit Kingdom!',
          'One mighty THUMP and any decree—extra carrots, nap holidays, or citizen awards—takes effect immediately! ✨',
        ],
        followUpChoices: [
          {
            id: 'seal_try',
            label: 'Can I get a "Top Bunny" stamp? 💮',
            reply: [
              'Hold out your paw—THUMP!! ✨',
              'Congratulations! You now bear Chief Bean’s Official Best Bunny Stamp! 🐰💛',
            ],
          },
          {
            id: 'seal_heavy',
            label: 'That stamp looks bigger than your paw…',
            reply: [
              'Ahem! I hug it with BOTH paws, hop up, and slam it down! That is how you get a crisp, authoritative impression! 😤💮',
            ],
          },
          {
            id: 'seal_feather',
            label: 'That white feather quill looks super classy! 🪶',
            reply: [
              'Right? Though the fluffy tip occasionally tickles my bunny ears and makes me sneeze mid-signature! 🤧',
            ],
          },
        ],
      },

      // === 13. Village Map ===
      {
        id: 'ask_map',
        label: 'What is on the village map on the left wall? 🗺️',
        reply: [
          'Good eye! That is the official Rabbit Kingdom Master Plan—showing the ring road, pond, park, chapel, and every cozy cottage!',
          'See that shiny red pin? That marks our very own green cottage Chief’s Office! 📍🏡',
        ],
        followUpChoices: [
          {
            id: 'map_secret',
            label: 'Are any hidden treasures marked on it? 💎',
            reply: [
              'Little chief tip: rare hats and carrot wands are tucked all around the village—chatting with neighbors and exploring unlocks surprises! 🎁✨',
            ],
          },
          {
            id: 'map_future',
            label: 'Any big expansion plans for the village? 🏗️',
            reply: [
              'With the blessing of our Founding Father and Mother, I dream of building a giant Carrot Fountain and Dessert Plaza someday! 🥕⛲',
            ],
          },
        ],
      },

      // === 14. Golden Carrot Trophy ===
      {
        id: 'ask_trophy',
        label: 'Where did the Golden Carrot Trophy on the shelf come from? 🏆',
        reply: [
          'Aha! That is the Grand Prize for "Happiest Bunny Village in the Universe"! 🏆✨',
          'The judges saw our kung fu gym, cozy cottages, and how kindly every bunny treats each other, and handed it right over!',
        ],
        followUpChoices: [
          {
            id: 'trophy_eat',
            label: 'Is that golden carrot actually edible? 🤤',
            reply: [
              'Please do not bite it! It is solid brass—Silly already tested it with a nibble and learned the hard way! 🦷😂',
            ],
          },
          {
            id: 'trophy_books',
            label: 'What are all those colorful books on the shelf? 📚',
            reply: [
              'Village Ledgers, "100 Ways to Enjoy Carrots", and my personal memoir: "Big Leadership at 0.42 Scale"! 📖😎',
            ],
          },
        ],
      },

      // === 15. Citizen Petitions ===
      {
        id: 'petition_perks',
        label: 'Chief! I have a petition for village perks! 🥕🎉',
        reply: [
          'Listening to citizens is my #1 duty! What wonderful perk are we voting on today?',
        ],
        followUpChoices: [
          {
            id: 'perks_carrots',
            label: 'Free crunchy carrots & marshmallows every afternoon! 🥕🍡',
            reply: [
              'THUMP!! Unanimously approved by Chief Bean! 💮✨ Daily 3:15 PM snack time for every bunny in the kingdom! 🎉',
            ],
          },
          {
            id: 'perks_nap',
            label: 'Declare an official "Village-Wide Nap Day"! 💤',
            reply: [
              'Did Sleepy put you up to this?! 😂 Still, well-rested bunnies are happy bunnies—APPROVED! 🛏️💛',
            ],
          },
          {
            id: 'perks_fireworks',
            label: 'Nightly Ferris wheel light parties! ✨🎡',
            reply: [
              'Oh yes! Fireflies plus the glowing Ferris wheel make Rabbit Kingdom look like a fairy tale—approved! 🌙🌟',
            ],
          },
        ],
      },

      // === 16. Playful Complaints ===
      {
        id: 'complaint_box',
        label: 'I want to file a playful citizen complaint! 😤',
        reply: [
          'Chief Bean’s Complaint Box is strictly confidential! Tell me who is causing cozy mischief! ⚖️🐰',
        ],
        followUpChoices: [
          {
            id: 'complaint_giantb',
            label: 'Giant B hogs the biggest chair and blocks the sun!',
            reply: [
              'Hahaha, Giant B insists it is all fluff! 😂 Still, having a giant bunny around makes a great portable sunshade on hot days~ ⛱️',
            ],
          },
          {
            id: 'complaint_silly',
            label: 'Silly keeps zoning out in the middle of the path!',
            reply: [
              'Too cute to fine! I will just issue Silly an official "Licensed Daydreaming Permit" instead! 📄✨',
            ],
          },
          {
            id: 'complaint_sleepy',
            label: 'Sleepy napped from sunrise straight to sunset!',
            reply: [
              'Technically, Sleepy is our Chief Cushion Quality Inspector—very important field research! 😴💮',
            ],
          },
        ],
      },

      // === 17. Merit Award ===
      {
        id: 'ask_laisee',
        label: 'Any lucky red envelopes or merit awards today? 🧧✨',
        reply: [
          'Haha, quick thinker! For being such a diligent citizen, I hereby award you the Rabbit Kingdom Gold Star Certificate—plus wishes for endless carrots and cozy adventures! 🧧🏆',
        ],
        followUpChoices: [
          {
            id: 'laisee_more',
            label: 'Thanks Chief! Hope you grow super tall this year! 😂',
            reply: [
              'Hey!! Was that wish aimed at my booster cushions?! 😤 ...Okay, maybe next year I will only need ONE cushion haha! 🐰💛',
            ],
          },
          {
            id: 'laisee_share',
            label: 'I will share this good luck with everyone! 💕',
            reply: [
              'Now that is the true spirit our Founding Father and Mother built Rabbit Kingdom upon! ✨',
            ],
          },
        ],
      },

      // === 18. Tea Corner ===
      {
        id: 'ask_tea_corner',
        label: 'Is that tea corner for sneaking afternoon snacks? 🍵',
        reply: [
          'Excuse me, that is the "VIP Diplomatic Tea Lounge" for hosting visitors! 🫖✨',
          { speaker: 'player', text: 'Oh~ then why are there carrot cookie crumbs right next to the teapot?' },
          '...Ahem!! Those are strictly from, uh, an earlier diplomatic meeting! Definitely not my secret stash! 🍪💦',
        ],
        followUpChoices: [
          {
            id: 'tea_join',
            label: 'Share one carrot cookie and your secret is safe! 🍪',
            reply: [
              'Deal!! Take the crunchiest one—just do not tell Floral or Big B about the cookie tin in my bottom drawer! 🤫✨',
            ],
          },
          {
            id: 'tea_pour',
            label: 'You work hard, Chief—let me pour you a cup of tea! 🍵',
            reply: [
              'Aww, that is so sweet! Being Village Chief is the best job when you have neighbors like you! Cheers! 🍵💛',
            ],
          },
        ],
      },

      // === 19. Chief for a Day ===
      {
        id: 'apply_chief_day',
        label: 'Can I apply to be Acting Chief for a day? 👑',
        reply: [
          'Whoa, eyeing Chief Bean’s executive chair?!',
          'Fair warning, the schedule is packed: salute the Founding Father and Mother at dawn, stamp fifty decrees by noon, and inspect the playground slide by sunset!',
        ],
        followUpChoices: [
          {
            id: 'chief_day_ready',
            label: 'I am ready—especially for slide inspection duty! 😆',
            reply: [
              'Haha I knew you were after the official slide-testing perk! 😂 Switch to me (Mini B) and walk into the office anytime—you can sit right in the Chief’s chair yourself! 🪑👑',
            ],
          },
          {
            id: 'chief_day_pass',
            label: 'Sounds exhausting—I will leave it to you, Chief! 😅',
            reply: [
              'Leave it to Chief Bean! As long as I am at this desk, Rabbit Kingdom stays happy and bright! 🐰💪',
            ],
          },
        ],
      },
    ],
    moreTopicsLabel: 'More report topics 🔄',
    backToMenuLabel: 'Other topics / Keep reporting 📋',
    continueReportLabel: 'Report something else 📋',
    goodbyeLabel: 'End report, bye Chief 👋',
    farewellClouds: [
      'Report received! Royal Carrot Stamp of Approval granted! 💮✨',
      'Come back anytime to visit the portrait of our Founding Father & Mother~ 👑💕',
      'Any village news, just pop into the green cottage! 🏛️🐰',
      'Great work, citizen—go have fun in the meadow! 🥕🎉',
    ],
  },
};
