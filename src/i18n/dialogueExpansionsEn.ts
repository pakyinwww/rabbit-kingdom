import type { DialogueScript } from './dialogues';
import type { OpeningSeq } from './dialogueExpansionsZh';

/**
 * 2 alternative opening sequences for each of the 3 base scripts per rabbit (en).
 */
export const BASE_OPENING_VARIANTS_EN: Record<string, OpeningSeq[][]> = {
  barnaby: [
    [
      [
        'Phew~ stretching my paws out in the meadow feels amazing! Love my chair, love the squad more!',
        'Quick, tell me honestly: am I chubby, or just extra wonderfully fluffy?',
      ],
      [
        'Oh hey there! Just hopped off my office chair to patrol and air out my fluff~ ☀️',
        'While nobody is listening, confirm it for me: this is "happy fluff," right?',
      ],
    ],
    [
      [
        'Funny story: I squeezed into the bright blue Toyota Aygo and my ears touched the sunroof 😂',
        'On the bright side, I fit so snug I barely even shift on sharp turns!',
      ],
      [
        'Seen the bright blue Aygo? When I sit in the driver seat, even Mini B barely squeezes beside me!',
        'Still, zero sliding around corners—feels totally custom-built~',
      ],
    ],
    [
      [
        'I was zoning out in the north park solving the toughest math question ever—',
        'How many Mini Bs plus one ROSE does it take to balance me on the seesaw? 😂',
      ],
      [
        'Want to help with a physics experiment? I really wanted to ride the seesaw earlier!',
        'Only problem is I might need twenty Mini Bs on the other side to balance~',
      ],
    ],
  ],
  clover: [
    [
      [
        '(tilts head peacefully at the clouds) ...Oh! How long have you been standing there?',
        "I wasn't daydreaming—I was admiring why today's wildflowers look extra bright~ 🌸",
      ],
      [
        'Hello there... (blinks calmly) That breeze just whispered right through the petals.',
        'Thought I was spacing out? Nope, just quietly appreciating this lovely meadow~',
      ],
    ],
    [
      [
        'Do not let my tiny size fool you! The second I reach the BBQ fire, I awaken~',
        'Golden toasted marshmallows? I can easily out-eat Giant B with five skewers! 🍡',
      ],
      [
        'Mention snacks and I wake right up! Secretly, I am the village BBQ champion~',
        'Especially crisp-on-the-outside marshmallows—five skewers in one sitting! 🍡',
      ],
    ],
    [
      [
        'Shh... walk gently so you do not startle my brand-new meadow friends! 🌸',
        '(points to the grass) This blue one is Blueberry, and the yellow one is Egg Yolk~',
      ],
      [
        '(pats a petal softly) Morning Blueberry, morning Egg Yolk... oh! Caught me naming flowers!',
        'Giving every little wildflower a cute name makes every stroll brighter~',
      ],
    ],
  ],
  bluebell: [
    [
      [
        'Mmm... (rubs eyes) I technically woke up, yet ten steps drained my battery to 15%... 💤',
        'Unless you know where a soft bed is, I am entering standby mode in three seconds~',
      ],
      [
        '*yawn*... Hey buddy... I am running on low-power mode today, so my hops are slow...',
        'Did you stop by to recommend a cozy nap spot?',
      ],
    ],
    [
      [
        'Accidentally dozed off and dreamed the whole village turned into one gigantic pillow!',
        'Even the pond was warm milk... a bit sad to wake up, until I saw you~',
      ],
      [
        '*big yawn* I was just swimming in a warm milk pond and sleeping on cloud pillows...',
        'Why do the best dreams end so fast? Glad you are the first friend I saw~',
      ],
    ],
    [
      [
        '(holds an imaginary clipboard) Official Rabbit Kingdom Nap Inspector reporting in! 📋💤',
        'Current #1 is the west cottage bed; #2 is the warm grass beside the BBQ fire~',
      ],
      [
        'After rigorous testing, my top two village napping spots are officially locked in!',
        'First place goes to the west cottage bed, second to the sunny patch near the BBQ~',
      ],
    ],
  ],
  maple: [
    [
      [
        'Oh, lovely timing! Look how softly the sunlight hits my vintage floral dress today~ ✨',
        'Give me an expert score—how many points does this outfit earn?',
      ],
      [
        '(smooths her skirt gracefully) Good day~ I did three twirls before stepping out today!',
        'Be honest now: what rating does today’s look get?',
      ],
    ],
    [
      [
        'Whoa, walked past the west boxing gym and fluff was practically snowing out the door 😂',
        'Good thing I stepped back—cannot risk wrinkling my limited-edition dress!',
      ],
      [
        'Hear all that action from the west gym? The Chubby-Legs twins are at it again~',
        'I will admire from afar so my vintage floral skirt stays spotless!',
      ],
    ],
    [
      [
        'The pond at dusk looks unreal—the whole surface glows like melted gold~ 🌇✨',
        'Standing on the wooden pier makes me feel like a storybook cover heroine!',
      ],
      [
        'My favorite moment is strolling across the pond pier as sunset turns the water gold~',
        'With my floral dress catching the breeze, it feels straight out of a fairytale!',
      ],
    ],
  ],
  plum: [
    [
      [
        '(glances at your paws first) All clear! Spotless and mud-free! Come chat~ 😂',
        'Keeping the whitest fur title in the village takes real daily dedication!',
      ],
      [
        'Hello there! Come right over—I checked, and the grass is nice and dry today~',
        'Being a glowing snow-white plushie is truly an art form!',
      ],
    ],
    [
      [
        'Such a dilemma... the roasted sweet potatoes smell amazing, yet soot loves my lavender apron...',
        'Why do the yummiest snacks have to be the messiest? 😣',
      ],
      [
        '(peeks wistfully at the BBQ from afar) I would love a warm roasted sweet potato~',
        'If only I could guarantee zero ash on my fur... should I risk it?',
      ],
    ],
    [
      [
        'Quick, look up! That puffy white cloud up there is literally my twin! ☁️',
        'If I flew up with my ear helicopter, nobody could tell which one is me! 😂',
      ],
      [
        'I just discovered my long-lost sky twin—that super soft white cloud overhead!',
        'Think I would be totally invisible if I played hide-and-seek up there?',
      ],
    ],
  ],
  willow: [
    [
      [
        'Ooh!! It’s you! I hopped all the way over to tell you something super important...',
        '...three, two, one... totally vanished! Haha oh well, yay for seeing you! 😄',
      ],
      [
        '(tilts head curiously) Wait... what did I walk over here to ask you?',
        'Never mind, my brain just went blank! Lovely weather, and so happy to see you!',
      ],
    ],
    [
      [
        'I just stared at the pond for ten minutes: how do ducks float without even kicking?!',
        'If I wear a swim ring and jump in, do I become a brand-new duck-bunny? 🦆',
      ],
      [
        'Huge mystery for you! How do the pond ducks glide around so effortlessly?',
        'Really tempted to grab a floatie and try being a duck-bunny~ 🦆',
      ],
    ],
    [
      [
        'Big announcement! I finally memorized every single path in the whole village! 📍',
        '...Wait, is the sunrise side the BBQ campfire or the boxing gym again? 🤔',
      ],
      [
        'No more calling me lost! I studied the whole Rabbit Kingdom layout this morning!',
        'Wait... why did spinning once make me forget if the BBQ is left or right?',
      ],
    ],
  ],
  bean: [
    [
      [
        '(waves frantically from the grass) Hey hey! Down here! Ten degrees lower!! 👋',
        'Never underestimate palm-sized—my hops and voice are both giant-tier!',
      ],
      [
        'Whoa, almost walked right past me! Look down, the tiny boss is by your paws~',
        'Small body, huge energy, mega hops—nobody overlooks Mini B for long!',
      ],
    ],
    [
      [
        'Biggest discovery of the day: the bike’s front flower basket was basically made for me! 🚲',
        'Surrounded by flowers—it feels like my own private first-class cabin~',
      ],
      [
        'I sneaked into the bicycle basket for a test sit and fit with room to spare!',
        'Fresh breeze plus flowers equals total VIP seating~',
      ],
    ],
    [
      [
        'Top-secret project: I am hosting the first-ever village Mega Hide-and-Seek! 👀',
        'Honestly, one daisy hides me completely—might as well engrave my name on the trophy!',
      ],
      [
        'Want in on my Mega Hide-and-Seek tournament? Time to use my tiny-size superpower!',
        'Crouch behind one clump of clover and even Giant B will search till sunset!',
      ],
    ],
  ],
  peachy: [
    [
      [
        '(tilts head so both pom-poms bounce) Hiya! Bunny wearing bunny ears = 2x cute, right? 🎀',
        'This pink fleece hood is my absolute favorite treasure!',
      ],
      [
        'Hey friend! Out strolling in my trusty pink bunny-ear bonnet today~',
        'Every hop makes the two pom-poms bounce—super cozy to watch, right?',
      ],
    ],
    [
      [
        'That crisp breeze feels so nice, and my fluffy hood keeps my ears toasty warm~',
        'Heading to the BBQ later? I am craving a golden marshmallow! 🍡',
      ],
      [
        '(tugs hood gently) Cozy hood plus cool breeze is perfection! Makes me want a warm snack~',
        'Want to toast marshmallows by the campfire? Golden-brown is the goal!',
      ],
    ],
    [
      [
        'Watch my brand-new trick! (sways left and right) My pom-poms bounce in rhythm! 🎀',
        'Do I look like a cute little walking pink metronome?',
      ],
      [
        'Practiced by the pond all morning until I could bounce my pom-poms one at a time!',
        'Pretty musical, right? Just like a fuzzy pink metronome!',
      ],
    ],
  ],
  chloe: [
    [
      [
        '(hand on hip) Freeze right there—Say my name! 😎',
        'Only bunnies who remember it get to chat with the village fashion director!',
      ],
      [
        'Excuse me, quick entry quiz before we talk: Say my name!',
        'Get it right and you earn a complimentary couture smile~ 😎',
      ],
    ],
    [
      [
        'Passed the chapel red carpet earlier and could not resist taking two runway steps!',
        'Bride B shot me a "that is MY spotlight" look, so I gracefully strutted off 😂',
      ],
      [
        'Honestly, that chapel red carpet was practically begging for a fashion show!',
        'Still, I respected Bride B’s big day and calmly strolled back out~',
      ],
    ],
    [
      [
        'Breaking news! I am launching the first-ever Rabbit Kingdom Fashion Week—need a finale star! ✨',
        'With your eye for style, who deserves to close the runway with me?',
      ],
      [
        'Planning a meadow fashion week next weekend and casting my co-headliner~',
        'Who is your top pick? Tell me!',
      ],
    ],
  ],
  bride: [
    [
      [
        'Ooh, VIP guest! Welcome to Bride B and Groom B’s dreamy wedding~ ✨',
        'Is my satin gown sparkling? Also—did you bring a red packet today? 🧧',
      ],
      [
        '(lifts gown gracefully) Thanks for coming! Look how my white gown shines in the sun~',
        'Ahem, sign-in desk is right here—red packets happily accepted anytime~ 🧧',
      ],
    ],
    [
      [
        'Be the judge! Groom B swears his silver tux steals the show, when obviously my gown does!',
        'So we booked a boxing ring rematch tonight—winner skips dish duty! 🥊',
      ],
      [
        'Groom B and I just set the stakes: tonight, we settle it in the boxing ring!',
        'Winner gets out of washing dishes—bet my gown looks fierce with gloves!',
      ],
    ],
    [
      [
        'Guess who the lucky bunny will be to catch my bouquet today! 💐',
        'I did a practice toss and nearly sent it sailing over the floral arch! 😂',
      ],
      [
        '(fluffs the bouquet) Almost time for the bouquet toss—I am so excited to see who catches it!',
        'My warm-up throw went so high it nearly landed on top of the arch~',
      ],
    ],
  ],
  groom: [
    [
      [
        'Welcome, welcome! Thanks for celebrating our grand wedding day! 🎩💍',
        'Silver tux looking sharp? Also—cash or PayMe for the red packet! 🧧',
      ],
      [
        '(adjusts silver bow tie) Hello, honored guest! Thanks for joining our big day~',
        'Tux looking straight? Our guestbook is open—PayMe or cash? 🧧',
      ],
    ],
    [
      [
        '(leans in and whispers) If I accidentally beat Bride B in the ring, am I in big trouble? 💦',
        'Lose and wash dishes; win and get the pout! Being a groom takes strategy! 😂',
      ],
      [
        'Friend, I need advice! For tonight’s boxing match, should I go all out or play it safe?',
        'Losing means dishes, winning means couch duty—what do I do haha!',
      ],
    ],
    [
      [
        'Bride B and I are picking a honeymoon—though Rabbit Kingdom already feels like paradise! ✈️',
        'Blue Aygo road trip for two, or charter the tour bus for the whole village?',
      ],
      [
        'Time to plan our honeymoon, and we cannot decide on the ride~',
        'The blue Aygo is cozy, yet the tour bus fits everyone—what would you pick?',
      ],
    ],
  ],
  ribbonWhite: [
    [
      [
        '(lands cleanly from a hop-kick) HI-YAH! Crisp footwork—have you trained in Kung Fu? 🥋',
        'I am White Chubby-Legs! Remember this orange polka-dot bow!',
      ],
      [
        'Nice balance! I can tell right away you have martial arts potential!',
        'White Chubby-Legs here—this orange polka-dot bow is the pride of our dojo!',
      ],
    ],
    [
      [
        'Haha you won’t believe it—Brown Chubby-Legs and I already popped three punching bags! 😂',
        'The gym owner switches to heavy-duty ones the second we walk in~ Drop by sometime! 🥊',
      ],
      [
        'New dojo record: three busted punching bags in one week!',
        'The west boxing gym has a real ring—come watch us spar sometime!',
      ],
    ],
    [
      [
        'Just had a stroke of genius at the north park: the "Turbo Slide Shadowless Kick"! 🛝🥋',
        'Zoom down the pink slide and snap straight into a Kung Fu stance—awesome, right?',
      ],
      [
        'Major training breakthrough! I fused the pink slide with my Shadowless Kick!',
        'Whoosh down the chute, land in a classic guard—instant standing ovation!',
      ],
    ],
  ],
  ribbonTan: [
    [
      [
        '(bows with clasped paws) Greetings! Grandmaster Brown Chubby-Legs at your service! 🥋',
        'Mint polka-dot bow plus caramel fluff—fresh and formidable, right?',
      ],
      [
        'Hello friend! Meet the Grandmaster of the Chubby-Legs Dojo—Brown Chubby-Legs!',
        'My mint bow doesn’t just look crisp; it flutters dramatically mid-kick!',
      ],
    ],
    [
      [
        'Folks think I only throw kicks, yet I love soaking up quiet meadow sunshine too~ ☀️',
        'Still as a plushie, swift as a flying kick—that is true mastery!',
      ],
      [
        'Nothing beats resting on the warm grass right after a solid training session~',
        'True martial artists balance focus and rest—calmer mind, sharper kicks!',
      ],
    ],
    [
      [
        'A true master needs both sturdy legs and unshakable balance! 🥋',
        'Tried a one-legged horse stance on the trampoline—three bounces later, mid-air flips! 😂',
      ],
      [
        'Challenged myself to extreme training today: trampoline horse stance!',
        'Turns out that trampoline is SO bouncy I spun twice before touching down~',
      ],
    ],
  ],
  shaggy: [
    [
      [
        '(flips floppy ear gently) Yo~ ROSE has arrived with soft main-character BGM~ 🌹',
        'Pretty artsy vibe with this relaxed floppy right ear, right?',
      ],
      [
        'Hey there~ hear that invisible romantic music? Yep, ROSE is in the plaza! 🌹',
        'Signature floppy ear sitting at the ideal angle today?',
      ],
    ],
    [
      [
        'Secret struggle of a shaggy bunny: brushing all this fur takes three whole hours 😂',
        'One ride in the blue Aygo with the sunroof open and I have to start over!',
      ],
      [
        'Being a fluffy icon is hard work—my paws are still tired from morning brushing~',
        'Worst part is the Aygo sunroof breeze instantly giving me a mega-poof!',
      ],
    ],
    [
      [
        'I look my coolest by the BBQ—the warm breeze blows my fur like a movie poster! 🌹',
        'Only catch is smelling 100% like grilled sausages the very next morning 😂',
      ],
      [
        '(sniffs paw) Wait... do I still smell faintly like yesterday’s BBQ sausages?',
        'Long fur looks cinematic in the wind, yet it holds onto every campfire scent~',
      ],
    ],
  ],
  heartie: [
    [
      [
        'Hiya! Original Big B here~ ❤️ Is this cream heart-knit sweater cozy or what?',
        'Every single little red heart on my chest is for my friends!',
      ],
      [
        'Hello friend! Out and about in my warmest heart-knit sweater today~',
        'Do all these little hearts make your day feel a tiny bit warmer? ❤️',
      ],
    ],
    [
      [
        'Major dilemma today: cozy cottage nap, or soaring overhead in ear-helicopter mode?',
        'I trust your judgment—pick one for me!',
      ],
      [
        'The sky looks amazing for flying, yet that plush cottage bed is calling my name~',
        'If you were me, which one would you choose?',
      ],
    ],
    [
      [
        'Ever catch me quietly driving stray cars back into the parking lot? 🅿️🚗',
        'Seeing every ride parked cleanly inside the lines makes my heart so calm!',
      ],
      [
        'Valet Big B just wrapped up another parking patrol!',
        'Whenever a car sits crooked on the grass, I just have to tuck it back into its bay~',
      ],
    ],
  ],
  velvet: [
    [
      [
        '(touches charm lightly) Hiya~ spot the tiny pink bunny on my necklace? 🎀',
        'Every single hop makes its little ears tickle my cheek till I giggle 😂',
      ],
      [
        'Hey there~ know the cutest detail of my outfit? This pink bunny-head charm!',
        'When I jump, its tiny ears brush my cheek—so ticklish~',
      ],
    ],
    [
      [
        'The meadow near the southeast cottage is my favorite quiet spot—great view of everyone~',
        'Next time stop by for a chat instead of zooming past in the car!',
      ],
      [
        'I love hanging out by the southeast meadow breeze, watching everyone hop around~',
        'Come sit with me anytime you want a breather!',
      ],
    ],
    [
      [
        'New friends see my little black dress and assume I am super cool and aloof~',
        'Really, the second Big B or ROSE walks by, I want to dash over for a huge hug! 😂',
      ],
      [
        'Quick confession: do not let my sleek black dress fool you!',
        'Everyone thinks I am mysterious, yet I am secretly the biggest cuddle fan~',
      ],
    ],
  ],
  poppy: [
    [
      [
        '(pats her white bag) Hello!! Even my bunny-head bag has cute pink ears! 👜✨',
        'Quick game: guess how many candies are hidden inside? Prize if you get close!',
      ],
      [
        'Hiya! Out exploring with my magical bunny-head snack bag again~',
        'Test your luck: how many sweets are tucked inside right now?',
      ],
    ],
    [
      [
        'Black fur plus a peach-and-berry dress—total afternoon tea party vibes, right? ☕',
        'The pond ducks kept staring straight at my bag like they knew I had snacks 😂',
      ],
      [
        'Dressed up for a cozy afternoon tea stroll by the pond today~',
        'Turns out the ducks were ignoring my outfit and eyeing my candy bag!',
      ],
    ],
    [
      [
        'Just spring-cleaned my bunny bag—guess what treasures turned up at the bottom? 👜',
        'Last week’s lemon drop, a heart-shaped leaf, and my hand-drawn picnic map! 🗺️',
      ],
      [
        '(pulls out a folded sheet) Tidying my bag always turns up fun surprises!',
        'Found a lemon drop, a heart-shaped leaf, plus my secret picnic map~',
      ],
    ],
  ],
  noel: [
    [
      [
        '(arms open wide) Ho Ho Ho~ welcome to the Rabbit Kingdom Gift Stall! 🎄✨',
        'No waiting for December here—every single day is Christmas!',
      ],
      [
        'Jingle bells~ Merry Christmas, friend!',
        'No matter the date, the second you pass my stall it is Christmas morning~ 🎄',
      ],
    ],
    [
      [
        'Watching the whole village hop happily across the plaza is my favorite view~',
        'If your paws ever get tired, come rest under the fairy lights! ✨',
      ],
      [
        'Minding the gift stall is never dull with so many friends stopping by to wave~',
        'Whenever you need a recharge, the twinkling lights are right here!',
      ],
    ],
    [
      [
        'Shh~ don’t tell everyone, but every night I write a "Good Bunny Honor Roll"! 📜🎄',
        'Same result every night—all eighteen bunnies get a perfect score!',
      ],
      [
        'As shopkeeper, my nightly secret job is tallying the good-bunny list!',
        'Everyone is just too sweet, so all eighteen pass with flying colors~',
      ],
    ],
  ],
};

/**
 * 2 brand-new interactive dialogue scripts per rabbit (en),
 * mirroring EXTRA_RABBIT_DIALOGUES_ZH with 3 total openings each.
 */
export const EXTRA_RABBIT_DIALOGUES_EN: Record<string, DialogueScript[]> = {
  barnaby: [
    {
      opening: [
        'I just rode in the back row of the tour bus and noticed the rear dipped a tiny bit 😂',
        'Still, the rooftop view is unbeatable—you can spot every duck in the pond!',
      ],
      openingVariants: [
        [
          '(stretches happily) Just hopped off the open-top tour bus—the breeze feels amazing! 🚌',
          'Only tiny thing: the suspension seemed extra bouncy the second I sat down 😂',
        ],
        [
          'Tried the tour bus yet? I just test-drove the back seat and the view is huge!',
          'Even if I lowered the bus by two centimeters, it rode extra smoothly!',
        ],
      ],
      choices: [
        {
          label: 'Giant B ballast = safest bus ever!',
          reply: [
            'Haha I like that! Count on me to steady the bus on downhill turns! 🚌✨',
            'Next time let’s fill every single seat with bunnies!',
          ],
        },
        {
          label: 'Take the wheel and drive us next!',
          reply: [
            'Deal! Giant B Express departing shortly—next stop, BBQ! 🔥',
            'Hold on tight, everyone!',
          ],
        },
      ],
      farewellCloud: 'Giant B Express ready to roll! 🚌',
    },
    {
      opening: [
        'Honestly, I kinda envy how easily the tiny bunnies zip down the pink park slide...',
        'Last time I nearly wedged at the top—Big B and ROSE had to nudge me down 😂',
      ],
      openingVariants: [
        [
          'Sharing a secret funny moment: last time I tried the pink slide...',
          'I got snugly stuck at the entrance until Big B and ROSE gave me a gentle push 😂',
        ],
        [
          '(glances toward the park) The pink slide looks so fun, though I am slightly oversized~',
          'Halfway down I slowed to a crawl and started a bunny traffic jam!',
        ],
      ],
      choices: [
        {
          label: 'A giant plushie traffic jam!',
          reply: [
            'Haha plus I polished the whole slide for free—win-win! ✨',
            'Next time I will happily wait at the bottom to catch everyone~',
          ],
        },
        {
          label: 'The spinner is totally your ride! 🎠',
          reply: [
            'Smart! Wide open space, and my extra weight keeps it spinning even longer!',
            'Come on, let’s head to the north park!',
          ],
        },
      ],
      farewellCloud: 'Big bunnies have big fun~ ☀️',
    },
  ],
  clover: [
    {
      opening: [
        'I tried the park swings earlier, yet with my tiny legs I only lifted five centimeters off the ground... 😂',
        'Still, gently swaying back and forth felt just like a cozy cradle~',
      ],
      openingVariants: [
        [
          '(looks calmly at her short legs) Learned a funny truth on the swings today—',
          'Even pumping with all my might, I sway just five centimeters above the grass~',
        ],
        [
          'Spent ten minutes gently rocking on the swing—not very high, yet super soothing!',
          'Best perk of tiny legs: zero fear of heights, instant hop-off anytime~',
        ],
      ],
      choices: [
        {
          label: 'I will push you higher next time!',
          reply: [
            'Really?! Better hold my ears down so I do not soar past the flowerbeds~ ✨',
            'Thank you so much, friend!',
          ],
        },
        {
          label: 'Gentle swaying fits your slow-living vibe!',
          reply: [
            'Exactly~ if you swing too high, how do you admire the little flowers below? 🌸',
            'Still the calmest swing rider in the kingdom!',
          ],
        },
      ],
      farewellCloud: 'Gentle swaying feels lovely~ 🌸',
    },
    {
      opening: [
        'Ever notice how warm and glowing the lights look inside every cottage? 🏠✨',
        'After a walk, I love peeking inside and listening to everyone giggle outside~',
      ],
      openingVariants: [
        [
          'Stepped inside a cottage earlier—the cozy bed and decor feel straight out of a fairytale~',
          'One quick rest after strolling recharges my whole heart!',
        ],
        [
          'Sometimes it feels like we live inside a picture book, with cottages this cute 🏠',
          'Which cottage porch is your favorite spot to catch a breeze?',
        ],
      ],
      choices: [
        {
          label: 'West cottage—Sleepy is always there!',
          reply: [
            'Haha Sleepy is basically the official guardian of the west cottage~ 💤',
            'Just tiptoe softly so we do not wake them up!',
          ],
        },
        {
          label: 'Anywhere I can zone out with you',
          reply: [
            '(ears blush slightly) ...Then the cozy porch spot beside me is always reserved for you! ✨',
            'We can count drifting clouds together~',
          ],
        },
      ],
      farewellCloud: 'Saving a cloud-watching seat~ ☁️',
    },
  ],
  bluebell: [
    {
      opening: [
        '(half asleep) Someone asked why I never take off my red gingham scarf...',
        'Because wherever I lie down, it doubles as an instant blanket! 💤',
      ],
      openingVariants: [
        [
          'Know the ultimate secret use of my red gingham scarf besides keeping warm?',
          'Lie down anywhere, pull it up—boom, portable blanket!',
        ],
        [
          '(hugs red gingham scarf) This scarf is my #1 survival tool around the village~',
          'Instant pillow, instant blanket, instant sunshade for daytime naps!',
        ],
      ],
      choices: [
        {
          label: 'Plus it summons Thor lightning if shoved! ⚡',
          reply: [
            'Hehe you remembered~ warmth, blanket, AND defense all in one magical scarf!',
            'Definitely do not try borrowing it without asking~',
          ],
        },
        {
          label: 'So clever! I want one too~',
          reply: [
            'Next time Noel hands out gifts, let’s both wish for extra gingham blankets! 🎁',
            'Then we can nap side by side on the grass~ 💤',
          ],
        },
      ],
      farewellCloud: 'Portable blanket for the win... 💤',
    },
    {
      opening: [
        'This morning I planned three things: sunbathe, grab BBQ, and hit the park...',
        'During step one, "sunbathe," I accidentally napped for two whole hours 😂',
      ],
      openingVariants: [
        [
          'My to-do list was packed: sunbathe, BBQ, and playground!',
          'Turns out the sunshine was too cozy—progress stuck happily at 33%...',
        ],
        [
          '*yawn* Why is the sunshine so sneaky? One warm ray and I forget all my plans!',
          'Meant to visit the BBQ and park, ended up napping on the grass instead~',
        ],
      ],
      choices: [
        {
          label: 'A great nap already counts as 100%!',
          reply: [
            'Ooh, you are so understanding! Mission officially accomplished then~ ✨',
            'Rewarding myself with five more minutes of lying down... 💤',
          ],
        },
        {
          label: 'Still plenty of time for BBQ! 🔥',
          reply: [
            'Hmm... for butter corn and sweet potatoes, I can summon 20% walking power! 🌽',
            'Lead the way, I will follow the yummy smell~',
          ],
        },
      ],
      farewellCloud: 'Sunshine makes me so sleepy... ☀️💤',
    },
  ],
  maple: [
    {
      opening: [
        'I am scouting the absolute best lighting in Rabbit Kingdom for outfit photos! 📸',
        'Right now the chapel floral arch and the pond pier are tied—which wins?',
      ],
      openingVariants: [
        [
          '(frames the view with her paws) Hmm... this angle has serious storybook charm!',
          'Picking today’s photo spot: the chapel floral arch or the wooden pond pier?',
        ],
        [
          'With sunlight this gorgeous, it would be a crime not to photograph my floral dress! ✨',
          'Help me choose—floral arch or pond pier?',
        ],
      ],
      choices: [
        {
          label: 'Floral arch—matches your dress! 💐',
          reply: [
            'Ooh yes! Flowers on flowers—just gotta dodge Bride B’s photo session haha!',
            'Heading right over for a snap!',
          ],
        },
        {
          label: 'Pond pier—bonus duck cameos! 🦆',
          reply: [
            'True! Natural duck co-stars make every photo feel alive! ✨',
            'Catch my skirt catching the breeze~',
          ],
        },
      ],
      farewellCloud: 'Off to take today’s photo~ 📸',
    },
    {
      opening: [
        'I adore posing beside the flower-basket bike—vintage floral dress plus basket is pure magic! 🚲',
        'Actually pedaling it, though? I always worry my skirt will tangle in the wheel~',
      ],
      openingVariants: [
        [
          'Doesn’t that flower-basket bike look straight out of a cozy movie? I want to ride it!',
          'Only worry is my flowing dress catching the spokes if I pedal too fast~',
        ],
        [
          'Imagining myself cruising past the pond on the basket bike—pure painting material! 🚲',
          'If only my balance were better and my skirt stayed wrinkle-free~',
        ],
      ],
      choices: [
        {
          label: 'Slow cruising is the most elegant~',
          reply: [
            'So true! It’s a scenic stroll, not a race~ 🌸',
            'Ring-ring, graceful cyclist departing!',
          ],
        },
        {
          label: 'Posing beside it is already 10/10!',
          reply: [
            'Haha you truly get me! Snap the photo, then glide straight to afternoon tea~ ☕✨',
            'Zero wrinkle risk!',
          ],
        },
      ],
      farewellCloud: 'Floral dress + bike = dreamy~ 🚲',
    },
  ],
  plum: [
    {
      opening: [
        'Fun discovery this morning: strolling through the flowers leaves a sweet floral scent! 🌼',
        'Thank goodness no yellow pollen stuck, or I would turn into a pale yellow bunny! 😂',
      ],
      openingVariants: [
        [
          '(sniffs ear gently) Wait—do I smell faintly like fresh wildflowers?',
          'Almost brushed against pollen earlier, checked twice, and stayed spotless white!',
        ],
        [
          'Every time I pass flowers it is a battle—smell the blooms, or dodge yellow pollen!',
          'Today I got 100% scent and 0% stains—victory! ✨',
        ],
      ],
      choices: [
        {
          label: 'A pastel-yellow Snowy sounds cute!',
          reply: [
            'Wait, I would turn into "Lemon Sorbet Bunny"?! Haha... actually that sounds adorable 🍋',
            'Still, I prefer staying crisp snow-white!',
          ],
        },
        {
          label: 'Phew! Let me pat your fluff clean!',
          reply: [
            'Thank you! Two gentle pats and I feel brand new~ ✨',
            'Please be my official pollen lookout!',
          ],
        },
      ],
      farewellCloud: 'Smelling sweet and spotless~ 🤍',
    },
    {
      opening: [
        'When the street lamps and Christmas lights glow at night, the village looks full of stars! ✨',
        'Best part: my white fur stands out even more, so I never get lost in the dark!',
      ],
      openingVariants: [
        [
          'Do you prefer daytime or nighttime here? I secretly love the cozy evening lights~',
          'Plus my snow-white fur practically glows under the street lamps—super safe!',
        ],
        [
          '(picturing the evening glow) Lamps over the meadow are so dreamy—and great for white bunnies!',
          'Easy to spot after dark, unlike Velvet blending right into the shadows~ 😂',
        ],
      ],
      choices: [
        {
          label: 'The village’s built-in nightlight! 💡',
          reply: [
            'Haha I gladly accept that title! "Nightlight Snowy," lighting up the grass~ ✨',
            'Invite me on your next evening stroll!',
          ],
        },
        {
          label: 'Watch out for Jedi Giant B’s saber! ⚡',
          reply: [
            'If his blue lightsaber shines on me, I will glow neon blue-and-white! 😂',
            'Actually, that sounds pretty cool!',
          ],
        },
      ],
      farewellCloud: 'Glowing snow-white~ ✨',
    },
  ],
  willow: [
    {
      opening: [
        'Saw Giant B take off in ear-helicopter mode, so I tried counting how high they flew! 🚁',
        'Got to "one, two, three... ooh, a butterfly!" and completely lost count!',
      ],
      openingVariants: [
        [
          '(gazing up at the sky) I was counting how many bunnies were flying overhead!',
          'Halfway through, a butterfly fluttered by and erased every number from my head 😂',
        ],
        [
          'Ever wonder how high ear helicopters go? I tried measuring Giant B earlier...',
          'They zipped so fast I hadn’t even reached "four" before they landed!',
        ],
      ],
      choices: [
        {
          label: 'Fly up and count clouds yourself!',
          reply: [
            'Ooh smart! Counting clouds up close sounds fun—hope I remember how to land 😂',
            'Press F to take off, right? 🚁',
          ],
        },
        {
          label: 'No counting needed—just enjoy the view!',
          reply: [
            'True! Just being happy is the best number of all~ ✨',
            '(spins half a circle) The clouds look like marshmallows today!',
          ],
        },
      ],
      farewellCloud: 'One, two—ooh, a butterfly~ 🦋',
    },
    {
      opening: [
        'I peeked into the pond this morning and saw a bunny who looked weirdly familiar...',
        'Took five whole seconds to realize: oh! That’s ME!! 😂',
      ],
      openingVariants: [
        [
          'Walked past the pond and thought a bunny wearing my exact blue flower lived underwater!',
          'Waved for ages before realizing it was just my own reflection 😂',
        ],
        [
          '(giggles) Thought I made a brand-new friend at the pond wearing matching clothes!',
          'Turns out... it was my reflection! Glad nobody caught me waving!',
        ],
      ],
      choices: [
        {
          label: 'Well, your reflection IS super cute!',
          reply: [
            'Right?! I was literally thinking, "Whoa, what a pretty blue flower!"~ 🌼',
            'Accidentally complimented myself!',
          ],
        },
        {
          label: 'Bring Sleepy to peek next time!',
          reply: [
            'Yes! Though the rippling water would probably hypnotize Sleepy straight to sleep 💤',
            'I will stay right beside them to keep watch!',
          ],
        },
      ],
      farewellCloud: 'That pond bunny looked familiar~ 🦆',
    },
  ],
  bean: [
    {
      opening: [
        'From my height, every blade of grass looks like a giant emerald jungle! 🌿',
        'Every walk feels like starring in "Mini B’s Epic Adventure"!',
      ],
      openingVariants: [
        [
          '(peeks out from the grass) Welcome to my world—the "Giant Clover Rainforest"! 🌿',
          'Normal lawn to you, thrilling daily expedition to me!',
        ],
        [
          'Don’t think I am just strolling—I am leading a daring jungle trek right now!',
          'The clover is taller than my ears; total main-character energy~',
        ],
      ],
      choices: [
        {
          label: 'Awesome! Find any treasure yet? ✨',
          reply: [
            'Yep! One super round pebble and a candy Poppy dropped earlier! 🍬',
            'Gonna return it to Poppy later (or split it 50/50 haha)!',
          ],
        },
        {
          label: 'Need a giant bodyguard to clear the path?',
          reply: [
            'Welcome to the Mini B Expedition! You are on bicycle-lookout duty! 🚲',
            'Team, roll out!',
          ],
        },
      ],
      farewellCloud: 'Mini expedition, move out! 🌿',
    },
    {
      opening: [
        'I sneaked into the blue Aygo driver seat once—even standing up, I could barely reach the wheel 😂',
        'Passersby thought the car was a self-driving ghost mobile!',
      ],
      openingVariants: [
        [
          'Fun secret: I climbed into the blue Aygo to practice driving, and nobody could see me!',
          'Silly walked by, thought the car turned its own lights on, and jumped sky-high 😂',
        ],
        [
          '(laughs) Only downside of being mini is driving—I need three pillows just to see the road!',
          'Otherwise it looks like the "Phantom Self-Driving Aygo"~',
        ],
      ],
      choices: [
        {
          label: 'You steer, I’ll handle the pedals!',
          reply: [
            'Ultimate tag team!! The Mini-Mega Racing Crew takes over Rabbit Kingdom! 🚗💨',
            'Just take turns gently so I don’t tumble!',
          ],
        },
        {
          label: 'Front row of the tour bus is way cooler!',
          reply: [
            'True! Standing up front in the breeze gives me total ship-captain energy! 🚌✨',
            'Full speed ahead!',
          ],
        },
      ],
      farewellCloud: 'Captain Mini B at the helm! 🚗',
    },
  ],
  peachy: [
    {
      opening: [
        'Everyone mixes me and Big B up, yet we actually have secret code words! 🤫',
        'When we meet, I ask "How are the pom-poms today?" and Big B replies "10/10 hearts!"',
      ],
      openingVariants: [
        [
          '(grins) Want to know how to tell Big B and me apart besides my pink hood?',
          'We have a secret greeting—always ask "How are the pom-poms today?"!',
        ],
        [
          'Big B and I don’t just share a name—we founded the "Secret Big B Club"! 🎀',
          'Rule number one: stay cozy and cheer each other on every single day!',
        ],
      ],
      choices: [
        {
          label: 'Can I join the Secret Big B Club?',
          reply: [
            'Welcome aboard! Your welcome gift is one ultra-cozy pom-pom hug~ 🎀❤️',
            'You are now Honorary Big B #3!',
          ],
        },
        {
          label: 'Today’s pom-poms are 100/100!',
          reply: [
            'Ding ding! Code accepted! Sending 100/100 hearts right back~ ❤️✨',
            'You already nailed our secret handshake!',
          ],
        },
      ],
      farewellCloud: 'Coziest club in town~ 🎀',
    },
    {
      opening: [
        'Just zoomed down the pink park slide—my hood ears streamed behind me like a cape! 🦸',
        'Instant transformation into "Super Pink Fluff," spreader of good moods!',
      ],
      openingVariants: [
        [
          '(hops excitedly) The pink slide matches my pink hood SO well!',
          'Zooming down turned my hood ears into a flying cape—call me "Super Pink Fluff"~',
        ],
        [
          'Already slid down three times in a row! Having my hood ears fly back feels epic~',
          'Starting today, I am officially "Super Pink Fluff"! 🦸🎀',
        ],
      ],
      choices: [
        {
          label: 'Super Pink Fluff, send good vibes! ✨',
          reply: [
            'Pew pew—launching double-strength pink cozy beams! 🎀✨',
            'Catch them! Guaranteed smiles all day long!',
          ],
        },
        {
          label: 'Let’s do another slide run together! 🛝',
          reply: [
            'Yes! Let’s line up and zoom down back-to-back!',
            'Meet you at the north park~',
          ],
        },
      ],
      farewellCloud: 'Super Pink Fluff, away! 🦸🎀',
    },
  ],
  chloe: [
    {
      opening: [
        'Just noticed the ducks by the pond are all walking in a flawless catwalk strut! 🦆',
        'Did they study my walk? Guess great style really is contagious~ 😎',
      ],
      openingVariants: [
        [
          '(watches the pond proudly) Look at those ducks—every single waddle has rhythm!',
          'They must have been watching me practice my runway walk!',
        ],
        [
          'Scouted some rising fashion talent by the pond today—the local duck squad! 🦆',
          'Awarding them "Best Natural Catwalk" on the spot~',
        ],
      ],
      choices: [
        {
          label: 'Make the duck squad your opening act!',
          reply: [
            'Genius!! Picture me center stage with three ducks strutting on each side! ✨🦆',
            'Instant village legend!',
          ],
        },
        {
          label: 'Teach me how to strut like a pro!',
          reply: [
            'Easy: chin up, ears lifted, treat every patch of grass like a Paris runway! 😎',
            'Hey, not bad at all—you’ve got potential!',
          ],
        },
      ],
      farewellCloud: 'Strut with confidence~ 😎',
    },
    {
      opening: [
        'Bunnies ask if a white fur collar is for winter or summer—answer: icons ignore seasons! ✨',
        'With enough aura, you can rock it right under the sunny sky!',
      ],
      openingVariants: [
        [
          'Someone asked me earlier if my white fur collar feels warm in the sun.',
          'I told them it is called "high-fashion temperature immunity"~ 😎',
        ],
        [
          '(fluffs fur collar proudly) Sunny noon or starry night, this collar never comes off!',
          'True trendsetters never check the forecast!',
        ],
      ],
      choices: [
        {
          label: "You're goddamn right! Aura comes first!",
          reply: [
            'Haha facts!! Love your mindset—promoting you to Honorary Deputy Director! 💯',
            'Ask me for outfit tips anytime!',
          ],
        },
        {
          label: 'Cool off by the pond breeze whenever~',
          reply: [
            'Smart! Pond breeze keeps me cool AND makes my fur collar flutter for photos! ✨',
            'Total win-win!',
          ],
        },
      ],
      farewellCloud: 'Style knows no seasons! ✨',
    },
  ],
  bride: [
    {
      opening: [
        'I sneaked a peek at the wedding cake Groom B ordered—three whole tiers tall! 🎂',
        'Already called dibs: the big strawberry on top belongs strictly to the bride!',
      ],
      openingVariants: [
        [
          '(eyes sparkling) Have you seen our three-tier wedding cake? My mouth is watering! 🎂',
          'Official decree: the giant strawberry on top is bride-only!',
        ],
        [
          'Best part of a wedding? Obviously cutting the cake!',
          'Groom B got an extra-big one for me—hands off that top strawberry, everyone~',
        ],
      ],
      choices: [
        {
          label: 'Of course, all yours, Bride B!',
          reply: [
            'Hehe so sweet! I will slice you the biggest chocolate piece in return~ 💕🎂',
            'Enough cake for the whole kingdom!',
          ],
        },
        {
          label: 'Watch out for Poppy packing it away! 😂',
          reply: [
            'Gasp!! True—her bunny bag can fit practically anything!',
            'Sending Groom B to guard the cake table right now!',
          ],
        },
      ],
      farewellCloud: 'That strawberry is mine~ 🎂',
    },
    {
      opening: [
        'Honestly, taking photos under the chapel arch with every single bunny here means the world~ 💍',
        'A wedding surrounded by best friends is the happiest kind!',
      ],
      openingVariants: [
        [
          '(smiles warmly) I tease everyone about red packets all day, yet truthfully—',
          'Snapping a group photo under the floral arch with all our friends melts my heart! 💕',
        ],
        [
          'Seeing the whole squad hopping around the plaza makes me feel like the luckiest bunny!',
          'Thank you all for making our wedding day so magical~ ✨',
        ],
      ],
      choices: [
        {
          label: 'Wishing you two endless joy! 💍',
          reply: [
            'Thank you~ we will keep smiling together in Rabbit Kingdom forever! 💕✨',
            'Drop by the chapel for photos anytime!',
          ],
        },
        {
          label: 'Does that mean red packets are waived? 😂',
          reply: [
            'Haha nice try! Sweet feelings aside, the red packet desk stays open 🧧 (just kidding!)',
            'Your visit is already the sweetest gift~',
          ],
        },
      ],
      farewellCloud: 'Thanks for all the love~ 💍💕',
    },
  ],
  groom: [
    {
      opening: [
        'I wrestled with this bow tie for fifteen minutes—almost asked the Kung Fu twins for knot tips! 😂',
        'Take a close look: is it finally straight and symmetrical?',
      ],
      openingVariants: [
        [
          '(touches bow tie nervously) Don’t tell Bride B, I battled this bow tie for fifteen minutes!',
          'Quick check: is it leaning left or right?',
        ],
        [
          'Hardest boss fight of wedding day? Tying a neat bow tie in the mirror! 🤵',
          'Gave it everything I had—looking crisp enough?',
        ],
      ],
      choices: [
        {
          label: 'Spot-on! 10/10 dapper groom!',
          reply: [
            'Phew~ relieved! Now I can confidently stand beside Bride B and greet guests! ✨',
            'Thanks for being my personal stylist!',
          ],
        },
        {
          label: 'Ask Noel to tie a gold gift bow next!',
          reply: [
            'Ooh, Noel really IS the #1 bow-tier in the village! 🎁',
            'Though Bride B might mistake me for a giant wrapped wedding present haha!',
          ],
        },
      ],
      farewellCloud: 'Bow tie straight, spirits high! 🤵',
    },
    {
      opening: [
        'Know the very first thing I want to do once we count all the wedding red packets?',
        'Throw an all-you-can-roast marshmallow and honey carrot BBQ for the whole village! 🔥',
      ],
      openingVariants: [
        [
          'I joke about collecting red packets, yet every bit is our "Village Feast Fund"! 🧧',
          'Gonna stock the BBQ sky-high so every bunny eats to their heart’s content!',
        ],
        [
          '(counts happily) Guestbook is nearly full—time to celebrate big tonight!',
          'Marshmallows, sausages, butter corn, honey carrots—unlimited roasting! 🔥',
        ],
      ],
      choices: [
        {
          label: 'So generous! Count me in!',
          reply: [
            'Haha sharing the joy is what matters! Just make sure Sleepy doesn’t nap through it!',
            'See you by the campfire tonight! 🔥',
          ],
        },
        {
          label: 'Save the giant carrot for Giant B!',
          reply: [
            'Already reserved two jumbo honey carrots with Giant B’s name on them! 🥕🥕',
            'Groom B always plans ahead!',
          ],
        },
      ],
      farewellCloud: 'Tonight’s BBQ is on me! 🔥',
    },
  ],
  ribbonWhite: [
    {
      opening: [
        'Ever wonder why I love practicing Kung Fu on the park spinner? 🎠',
        'If you can still land a straight kick while super dizzy, you are a true master!',
      ],
      openingVariants: [
        [
          '(steadies paws) Just did five minutes of spinner training—the meadow is still tilting~',
          'Zero falls though! Behold anti-dizzy Kung Fu! 🥋',
        ],
        [
          'Secret training tool: the merry-go-round spinner in the north park!',
          'Throw punches while spinning fast and nothing can throw you off balance!',
        ],
      ],
      choices: [
        {
          label: 'Don’t you lose track of your opponent?',
          reply: [
            'Haha I did nearly unleash a combo on a tree earlier 😂',
            'Played it smooth and pretended I was dusting off the bark!',
          ],
        },
        {
          label: 'Let’s hop on and spin together!',
          reply: [
            'Brave! Let’s see who keeps their balance longest! 🎠💥',
            'Hold on tight!',
          ],
        },
      ],
      farewellCloud: 'Anti-dizzy training complete! 🎠',
    },
    {
      opening: [
        'Ever since day one, Brown Chubby-Legs and I aimed to be the #1 plush Kung Fu duo! 🥋',
        'We spar hard in the ring, then always split the exact same roasted sweet potato after~',
      ],
      openingVariants: [
        [
          'Don’t think we are grumpy when we challenge each other to ring matches!',
          'Sparring is just how we say hello—best twins forever right after the bell!',
        ],
        [
          'Honestly, nobody understands my footwork better than Brown Chubby-Legs~',
          'Training together every day pushes both of us to get stronger!',
        ],
      ],
      choices: [
        {
          label: 'Such an awesome twin bond! 🔥',
          reply: [
            'The Chubby-Legs Dojo code: give 100% in the ring, always have each other’s back! 🥋✨',
            'Let’s go visit them together later!',
          ],
        },
        {
          label: 'Post-spar sweet potatoes are the best! 🍠',
          reply: [
            'Right? Warm, sweet, and instant energy refill!',
            'Next one is on us!',
          ],
        },
      ],
      farewellCloud: 'Kung Fu twins forever! 🥋',
    },
  ],
  ribbonTan: [
    {
      opening: [
        'This morning I tried teaching the pond ducks a gentle "Duck Tai Chi" routine... 🦆',
        'They thought I was tossing bread crumbs and swam straight at me in formation 😂',
      ],
      openingVariants: [
        [
          '(chuckles) Tried recruiting the pond ducks as new students to learn horse stance~',
          'The second I raised my paws, they thought it was snack time and charged over quacking!',
        ],
        [
          'Almost opened a pond-side dojo class—sadly my duck students only cared about snacks 🦆',
          'Guess Chubby-Legs Kung Fu isn’t ready for the duck world yet!',
        ],
      ],
      choices: [
        {
          label: 'Bring Poppy’s snacks to bribe them!',
          reply: [
            'Brilliant! With treat rewards, those ducks will master wing-palm strikes in no time!',
            'Just watch out so they don’t swipe our carrots~ 😂',
          ],
        },
        {
          label: 'Forget the ducks—teach me instead!',
          reply: [
            'Deal! Press K and follow my guard—steady breath, sharp focus! 🥋',
            'Already ten times the student those ducks were!',
          ],
        },
      ],
      farewellCloud: 'Duck Tai Chi resumes later~ 🦆',
    },
    {
      opening: [
        'What matters most in Kung Fu? Not winning trophies—protecting every plushie here! 🥋',
        'Especially Mini B and Muzui—so tiny, someone has to shield them from big breezes~',
      ],
      openingVariants: [
        [
          'Folks think martial arts is all about fighting, yet to me it is about keeping friends safe!',
          'With White Chubby-Legs and me around, everyone can play worry-free!',
        ],
        [
          '(smiles across the plaza) Watching everyone hop happily makes every stance drill worth it!',
          'Chubby-Legs strength is always for protecting good friends~ ✨',
        ],
      ],
      choices: [
        {
          label: 'So fierce AND so gentle, Master!',
          reply: [
            'Haha thank you! Soft fluff, mighty heart! 🥋💕',
            'Call on me whenever you need a hand!',
          ],
        },
        {
          label: 'I’ll help protect Rabbit Kingdom too!',
          reply: [
            'Love the spirit! Naming you Honorary Guardian of the Chubby-Legs Dojo! ✨',
            'Together we will keep this meadow warm and bright!',
          ],
        },
      ],
      farewellCloud: 'Protecting every friend here! 🥋',
    },
  ],
  shaggy: [
    {
      opening: [
        'Tried propping my right ear straight up earlier—one second after letting go, it flopped right back 😂',
        'Looks like it has chosen the stylish floppy lifestyle forever~ 🌹',
      ],
      openingVariants: [
        [
          '(lifts right ear and lets it flop back) See? It totally has a mind of its own!',
          'Asked it politely to stand up for one day; it voted strictly for floppy chic~',
        ],
        [
          'Bunnies ask why only my right ear flops—it catches all the gentle meadow breezes 🌹',
          '(Okay, mostly it is just fluffy and loves taking it easy 😂)',
        ],
      ],
      choices: [
        {
          label: 'One up, one flopped IS ROSE’s soul!',
          reply: [
            'Couldn’t agree more! Two straight ears would ruin my signature mystery~ 🌹',
            'Letting it express itself freely from now on!',
          ],
        },
        {
          label: 'Does it fly crooked in helicopter mode?',
          reply: [
            'Haha it snaps straight up the second I take off—total professional! 🚁',
            'Then immediately clocks off and flops back down on landing~',
          ],
        },
      ],
      farewellCloud: 'One up, one flopped—classic~ 🌹',
    },
    {
      opening: [
        'In the afternoon I love cruising on the bike and humming brand-new songs in my head ♪',
        'Today’s track is called "Fluffy Afternoon Breeze"—I’ll sing it for you sometime! 🌹',
      ],
      openingVariants: [
        [
          '(hums softly) Hmm~ la la la~ oh! Caught me writing a new tune!',
          'It’s titled "Fluffy Afternoon Breeze," inspired by this sunlit meadow ♪',
        ],
        [
          'Besides strolling in style, ROSE is secretly a songwriter~ 🌹',
          'A gentle melody popped right into my head while biking earlier!',
        ],
      ],
      choices: [
        {
          label: 'Host a concert on the tour bus! 🚌',
          reply: [
            'Whoa! Full bus of bunnies singing along, plus pond ducks on backing vocals! ♪✨',
            'Planning the "ROSE Tour Bus Unplugged" right now!',
          ],
        },
        {
          label: 'Write a song for all eighteen bunnies!',
          reply: [
            'Love that! Every bunny gets their own special lyric—so heartwarming~ 🌹',
            'Off to gather inspiration!',
          ],
        },
      ],
      farewellCloud: 'La la la~ writing tunes ♪',
    },
  ],
  heartie: [
    {
      opening: [
        'Every single heart on my sweater is knit extra thick—even chilly wind can’t sneak through! ❤️',
        'If any bunny feels cold or a little down, come lean in for a cozy recharge~',
      ],
      openingVariants: [
        [
          '(pats heart-knit chest) My sweater isn’t just warm—it has built-in cozy-recharge magic!',
          'No matter how tired you feel, one quick hug tops your energy right back up~ ❤️',
        ],
        [
          'Love this sweater so much—feels like all the warmth of the village is knit inside!',
          'You are welcome to borrow a little warmth anytime~',
        ],
      ],
      choices: [
        {
          label: 'Big B is our #1 cozy power bank! ❤️',
          reply: [
            'Haha free unlimited charges, and the battery never runs low! ✨',
            'Need a quick one-minute recharge right now?',
          ],
        },
        {
          label: 'Remember to rest up yourself too!',
          reply: [
            'Aww thank you~ hearing that just recharged me straight back to 100%! ❤️',
            'You are the sweetest!',
          ],
        },
      ],
      farewellCloud: 'Drop by for a recharge anytime~ ❤️',
    },
    {
      opening: [
        'After tidying the parking lot, I counted how many bunnies were out playing in the plaza!',
        'Spotted Big B #2 laughing at the park and Mini B bouncing in the clover—so wholesome~',
      ],
      openingVariants: [
        [
          'My favorite moment after parking patrol is looking out over the whole village~',
          'Everyone doing what they love—truly the happiest little place on earth!',
        ],
        [
          '(nods happily) Village status check: cars tidy, BBQ sizzling, every bunny smiling!',
          'So lucky to live alongside such wonderful friends~ ❤️',
        ],
      ],
      choices: [
        {
          label: 'Everyone plays worry-free thanks to you!',
          reply: [
            'Hehe seeing everyone happy is all I ask~ just a friendly bunny who loves helping!',
            'Let’s chill by the BBQ fire later! 🔥',
          ],
        },
        {
          label: 'Let’s patrol the whole village by bus! 🚌',
          reply: [
            'Yes! I’ll drive, you be the tour guide, and we’ll take everyone sightseeing! 🚌✨',
            'It’s a date!',
          ],
        },
      ],
      farewellCloud: 'Happiest kingdom ever~ ❤️',
    },
  ],
  velvet: [
    {
      opening: [
        'Walked to the plaza at night once—my black dress vanished in the dark, leaving only white fur and a floating pink bunny charm 😂',
        'Nearly spooked Silly, who thought they saw a flying pink bunny head!',
      ],
      openingVariants: [
        [
          '(giggles) Wearing my little black dress at night unlocks a secret skill—"stealth mode"! 🖤',
          'From afar only my fur and pink charm float by—nearly startled Silly earlier 😂',
        ],
        [
          'Turns out a black dress feels super mysterious after sunset!',
          'I was only strolling over to check out Noel’s stall, not playing ghost haha!',
        ],
      ],
      choices: [
        {
          label: 'Like Phantom Thief Sleepy’s partner! 🖤',
          reply: [
            'Haha if I joined, I’d be the "Chic Velvet Thief"—stealing away everyone’s bad moods! ✨',
            'Sounds pretty iconic, right?',
          ],
        },
        {
          label: 'Walk beside Snowy at night!',
          reply: [
            'Smart! Snowy provides the glow, I provide the style—monochrome teamwork! 🖤🤍',
            'Zero accidental jump scares!',
          ],
        },
      ],
      farewellCloud: 'Nighttime stealth mode~ 🖤',
    },
    {
      opening: [
        'Just learned a brand-new twirl ending with a tiny graceful bow~ ✨',
        'Out on the meadow, my black dress flares out like a blooming midnight flower!',
      ],
      openingVariants: [
        [
          '(spins halfway gracefully) Practiced ballet twirls with my shadow in the morning sun~',
          'Watching my shadow dance right along on the grass was oddly soothing!',
        ],
        [
          'Best thing about a little black dress? The gorgeous swirl it draws when you spin! 🖤',
          'Happy to teach you my new finishing bow sometime~',
        ],
      ],
      choices: [
        {
          label: 'Yes! Let’s throw a meadow dance party! 💃',
          reply: [
            'Yay!! ROSE on vocals, Floral and Say my name on the dance floor! ✨',
            'See you at tonight’s meadow ball!',
          ],
        },
        {
          label: 'Just don’t spin till you get dizzy!',
          reply: [
            'Promise! Three twirls max—and maybe one cheek tickle from my bunny charm haha 🎀',
            'Won’t spin myself lost like Silly!',
          ],
        },
      ],
      farewellCloud: 'Twirling in style~ 🖤✨',
    },
  ],
  poppy: [
    {
      opening: [
        'Floral, Velvet, and I are planning a "Fancy Bunny Afternoon Tea Party"! ☕',
        'I am in charge of sweets and candies—which flavor are you craving most?',
      ],
      openingVariants: [
        [
          '(counting candies happily) Planning our meadow tea party—just picking the finale treat! ☕',
          'You are our VIP guest, so what snack has to be on the menu?',
        ],
        [
          'Spreading a pretty picnic blanket by the pond for a dreamy tea party soon~ 🧺',
          'My bunny bag is catering every single sweet—place your order!',
        ],
      ],
      choices: [
        {
          label: 'Strawberry candy & carrot cookies! 🍓🥕',
          reply: [
            'Top-tier combo!! Packing double portions so the pond ducks can’t swipe them all 😂',
            'Dress extra cozy and come join us~',
          ],
        },
        {
          label: 'Add fresh toasted BBQ marshmallows! 🍡',
          reply: [
            'Ooh! Picnic meets BBQ—instant "Deluxe Afternoon Tea"! ✨',
            'Ten out of ten idea!',
          ],
        },
      ],
      farewellCloud: 'Tea party invite saved for you~ ☕',
    },
    {
      opening: [
        'Bunnies asked if my bunny-head bag has a name—of course! It’s "Snowy-Ears"! 👜',
        'Every day, Snowy-Ears helps me carry good moods and yummy snacks across the village~',
      ],
      openingVariants: [
        [
          '(pats bag fondly) Official intro to my best partner: my white bunny bag, "Snowy-Ears"!',
          'Quiet on the outside, guardian of the kingdom’s best candies on the inside~',
        ],
        [
          'Did you know I named my bunny bag "Snowy-Ears"? 👜✨',
          'Goes everywhere with me—basically the 19th honorary resident of Rabbit Kingdom!',
        ],
      ],
      choices: [
        {
          label: 'Hi Snowy-Ears! What snacks today? 🍬',
          reply: [
            '(wiggles the bag twice) "Snowy-Ears says strawberry, lemon, and rainbow drops!" ✨',
            'Haha it is so happy you said hello!',
          ],
        },
        {
          label: 'Naming your bag is so adorable!',
          reply: [
            'Right? It works so hard carrying all our treats, it deserves its own name! 💕',
            'Definitely deserves center spot in the next group photo!',
          ],
        },
      ],
      farewellCloud: 'Snowy-Ears says bye-bye~ 👜',
    },
  ],
  noel: [
    {
      opening: [
        'Earlier I wrapped the "hardest-to-guess Christmas gift ever"—inside is...',
        'A sparkly greeting card that says "You did awesome today!" ✨🎁',
      ],
      openingVariants: [
        [
          '(holds a small box proudly) Guess what special present I wrapped for the stall today?',
          'Not a toy or a carrot—a glowing card packed with encouraging words~ 🎁',
        ],
        [
          'Ho Ho Ho~ launching today’s limited-edition "Good Mood Mystery Box"! 🎄',
          'Inside is a handwritten cheer-up card made for every single bunny!',
        ],
      ],
      choices: [
        {
          label: 'Most precious gift in the village! ❤️',
          reply: [
            'Right? Sometimes one warm message shines brighter than a hundred carrots! ✨',
            'This special card is all yours right now~',
          ],
        },
        {
          label: 'Is there a secret candy tucked inside? 🍬',
          reply: [
            'Haha caught me! Poppy sponsored two rainbow drops at the bottom of every envelope!',
            'Heartwarming AND sweet—double surprise! 🎁',
          ],
        },
      ],
      farewellCloud: 'You did awesome today~ 🎁',
    },
    {
      opening: [
        'At night, standing by the glowing stall listening to everyone laugh feels just like Christmas Eve~ 🎄✨',
        'With good friends around, you don’t even need snow for a Christmas miracle!',
      ],
      openingVariants: [
        [
          'Even without snow on the green meadow, the twinkling lights feel pure Christmas Eve! ✨',
          'To me, watching everyone gather and smile is the biggest holiday miracle~',
        ],
        [
          '(smiles at the fairy lights) Someone asked how we celebrate Christmas without snow.',
          'I said sunshine, soft grass, and eighteen best friends is already perfection! 🎄',
        ],
      ],
      choices: [
        {
          label: 'Christmas with you every single day! 🎄',
          reply: [
            'Ho Ho Ho~ hooray! Shopkeeper Noel declares every day a happy holiday! ✨',
            'Swing by the stall and chat anytime!',
          ],
        },
        {
          label: 'If it did snow, it’d be marshmallows!',
          reply: [
            'Whoa! Marshmallow snow—Sleepy and Muzui would sprint around with mouths open! 🍡😂',
            'What a dreamy thought~',
          ],
        },
      ],
      farewellCloud: 'Every day is a holiday miracle~ 🎄',
    },
  ],
};
