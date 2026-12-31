export type Locale = 'zh-TW' | 'en';

export type BbqFoodId = 'marshmallow' | 'sausage' | 'corn' | 'carrot' | 'sweetPotato' | 'fish';

export type DojoRaidSpeaker =
  | 'narrator'
  | 'blackDog'
  | 'whiteDog'
  | 'barnaby'
  | 'thickFoot'
  | 'sleepyTraitor'
  | 'thickFootTwin';

export interface Translations {
  pageTitle: string;
  appTitle: string;
  appSubtitle: string;
  controls: {
    move: string;
    moveBackLock: string;
    sprint: string;
    hop: string;
    fly: string;
    kungfu: string;
    shove: string;
    talk: string;
    fish: string;
    feedDuck: string;
    orbit: string;
    zoom: string;
    zoomIn: string;
    zoomOut: string;
    clickRabbitKey: string;
    switchRabbit: string;
    lockBack: string;
    lockBackBtnOff: string;
    lockBackBtnOn: string;
  };
  settings: {
    btnLabel: string;
    title: string;
    tabDisplay: string;
    tabAudio: string;
    tabControls: string;
    tabData: string;
    timeLabel: string;
    auto: string;
    morning: string;
    afternoon: string;
    dusk: string;
    night: string;
    autoHintPrefix: string;
    qualityLabel: string;
    qualityLow: string;
    qualityMedium: string;
    qualityHigh: string;
    qualityHintLow: string;
    qualityHintMedium: string;
    qualityHintHigh: string;
    bgmLabel: string;
    bgmOn: string;
    bgmOff: string;
    bgmVolumeLabel: string;
    voiceTtsOn: string;
    voiceTtsOff: string;
    voiceTtsVolumeLabel: string;
    sfxOn: string;
    sfxOff: string;
    sfxVolumeLabel: string;
    actionPadLabel: string;
    actionPadReset: string;
    actionPadShowOn: string;
    actionPadShowOff: string;
    actionPadHint: string;
    actionSlotMain: string;
    actionSlotToe1: string;
    actionSlotToe2: string;
    actionSlotToe3: string;
    actionOptionHop: string;
    actionOptionSprint: string;
    actionOptionFly: string;
    actionOptionKungfu: string;
    actionOptionShove: string;
    resetAllLabel: string;
    resetAllBtn: string;
    resetAllHint: string;
    resetAllConfirmText: string;
    resetAllConfirmBtn: string;
    resetAllCancelBtn: string;
  };
  inventory: {
    btnBackpack: string;
    btnEquipment: string;
    tabBackpack: string;
    tabEquipment: string;
    ownerSuffix: string;
    filterAll: string;
    filterEquipment: string;
    filterConsumable: string;
    emptyBag: string;
    slotEmpty: string;
    btnEquip: string;
    btnUnequip: string;
    btnUse: string;
    btnGiftTo: string;
    btnPickFromBag: string;
    consumableTag: string;
    giftHint: string;
    giftReadyPrefix: string;
    quickGiftTitlePrefix: string;
    quickGiftHint: string;
    quickGiftEmpty: string;
    wornTag: string;
    outfitBarePlush: string;
    obtainedPrefix: string;
    rareFoundPrefix: string;
    giftedBubble: string;
    receivedGiftLines: string[];
    receivedEquipGiftLines: string[];
    slots: {
      head: string;
      neckFace: string;
      bag: string;
      hand: string;
      outfit: string;
    };
    rarity: {
      common: string;
      special: string;
      rare: string;
    };
  };
  mobile: {
    hop: string;
    honk: string;
    bell: string;
    sprint: string;
    boost: string;
    fly: string;
    kungfu: string;
    shove: string;
  };
  bbq: {
    promptStart: string;
    promptStartFish: string;
    promptStop: string;
    eatNowBtn: string;
    swapFood: string;
    roastingStatus: string;
    readyPrefix: string;
    eatingStatus: string;
    backpackGrillBtn: string;
    foods: Record<BbqFoodId, string>;
    npcLines: string[];
    fishCarryLines: string[];
    fishRoastLines: string[];
    fishEatLines: string[];
    eatLines: string[];
  };
  mulledWine: {
    promptOrder: string;
    promptStop: string;
    inviteBtn: string;
    fullBtn: string;
    pouringStatus: string;
    drinkingStatus: string;
    noelPourLines: string[];
    noelSelfPourLines: string[];
    playerDrinkLines: string[];
    npcOrderLines: string[];
    npcDrinkLines: string[];
    inviteLines: string[];
  };
  clothingStall: {
    promptBuy: string;
    staffingSuffix: string;
    shopTitle: string;
    shopkeeperPrefix: string;
    featuredBadge: string;
    exclusiveBadge: string;
    wearingBadge: string;
    ownedBadge: string;
    buyAndWearBtn: string;
    buyToBagBtn: string;
    wearNowBtn: string;
    footerHint: string;
    boughtAndWoreToast: string;
    boughtToBagToast: string;
    equippedToast: string;
    filterAll: string;
    filterWorld: string;
    filterVillage: string;
    filterGenderAll: string;
    filterGenderMen: string;
    filterGenderWomen: string;
    genderMenTag: string;
    genderWomenTag: string;
    regionLabels: {
      india: string;
      china: string;
      japan: string;
      africa: string;
      europe: string;
      western: string;
      middleEast: string;
      streetSport: string;
      otherWorld: string;
    };
    buyerHappyLines: string[];
    sellerThanksLines: string[];
    chloeOpenLines: string[];
    chloeSellLines: string[];
    mapleOpenLines: string[];
    mapleSellLines: string[];
    velvetOpenLines: string[];
    velvetSellLines: string[];
    customerBrowseLines: string[];
    customerTryOnLines: string[];
    customerBuyCarryBagLines: string[];
    customerFinishNoBuyLines: string[];
    advisorOpinionLines: string[];
    advisorEncourageBuyLines: string[];
    advisorPraiseLeungLines: string[];
    sellerDiscountPromoLines: string[];
  };
  pond: {
    promptFishStart: string;
    promptFishStop: string;
    promptFishReel: string;
    promptFishLeave: string;
    promptFeedDuck: string;
    statusFishing: string;
    statusBite: string;
    statusCaughtPrefix: string;
    statusNoFish: string;
    statusFedDuck: string;
    statusBirdSnatched: string;
    statusHandAndHeadAmbush: string;
    statusTooFar: string;
    catches: Array<{ label: string; color: string }>;
    npcFishLines: string[];
    npcCatchLines: string[];
    npcFeedLines: string[];
    playerBirdSnatchLines: string[];
    npcBirdSnatchLines: string[];
    playerHandAmbushLines: string[];
    npcHandAmbushLines: string[];
  };
  spinner: {
    enterPrompt: string;
    exitPrompt: string;
    spinBtn: string;
    inviteBtn: string;
    fullBtn: string;
    inviteLines: string[];
    speedFast: string;
    speedTurbo: string;
    dizzyLabel: string;
    dizzyLines1: string[];
    dizzyLines2: string[];
    flingLines: string[];
    npcBoostLines: string[];
  };
  balloon: {
    enterPrompt: string;
    exitPrompt: string;
    waitPadPrompt: string;
    ascendBtn: string;
    descendBtn: string;
    recallAllBtn: string;
    boardAllBtn: string;
    allAboardBtn: string;
    heightLabel: string;
    phaseDocked: string;
    phaseAscending: string;
    phaseCruising: string;
    phaseDescending: string;
    fieldHint: string;
    boardLines: string[];
    dockedLines: string[];
    launchLines: string[];
    ascendingLines: string[];
    cruiseLines: string[];
    nightCruiseLines: string[];
    ferrisViewLines: string[];
    villageViewLines: string[];
    lakeViewLines: string[];
    descendingLines: string[];
    cloudBlowLines: string[];
    exitLines: string[];
    callLines: string[];
    fireworkSleepyLines: string[];
    fireworkHelperLines: string[];
    fireworkPrepLines: string[];
    fireworkThrowLines: string[];
    fireworkRiderLines: string[];
    fireworkSpectatorLines: string[];
  };
  ferris: {
    enterPrompt: string;
    exitPrompt: string;
    speedNormalBtn: string;
    speedFastBtn: string;
    speedTurboBtn: string;
    speedPausedBtn: string;
    boardOneBtn: string;
    boardPairBtn: string;
    boardAllBtn: string;
    boardingBtn: string;
    allAboardBtn: string;
    unloadAllBtn: string;
    heightLabel: string;
    dizzyLabel: string;
    queueStatus: string;
    callLines: string[];
    pairCallLines: string[];
    selfRideLines: string[];
    boardLines: string[];
    rideLines: string[];
    dizzyLines1: string[];
    dizzyLines2: string[];
    exitLines: string[];
    proposeBtn: string;
    proposeWaitingBtn: string;
    proposeRisingBtn: string;
    proposeSuccessBtn: string;
    proposeStatusWaiting: string;
    proposeStatusRising: string;
    proposeStatusAccepted: string;
    proposeStageTag: string;
    proposeStageTitle: string;
    proposeIntroNarrator: string;
    proposeIntroLines: Array<{ speaker: 'narrator' | 'bigB'; text: string }>;
    proposeIntroHint: string;
    proposeIntroSkip: string;
    proposeBigBBoardLine: string;
    proposeCallBigBLine: string;
    proposeChunChunComeLine: string;
    proposeChunChunHopInLine: string;
    proposeTopAskLine: string;
    proposeTopYesLine: string;
    proposeTopBigBHappyLine: string;
    proposeTopPromiseLine: string;
    proposeBottomForgetLines: string[];
    proposeBottomBigBShockLine: string;
    proposeBottomChunChunLeaveLine: string;
  };
  bandShow: {
    startBtn: string;
    stopBtn: string;
    idleHint: string;
    liveHint: string;
    aibaIsPlayerHint: string;
    entranceLines: string[];
    stageLyrics: string[];
    finaleLines: string[];
    audienceCheers: string[];
  };
  dojoRaid: {
    triggerBtn: string;
    statusHint: string;
    stageTag: string;
    stageTitle: string;
    continueHint: string;
    skipBtn: string;
    speakerNames: Record<DojoRaidSpeaker, string>;
    storyLines: Array<{ speaker: DojoRaidSpeaker; text: string }>;
    bubbles: {
      sleepyLead: string;
      sleepyDanceStudio: string;
      sleepyFlee: string;
      blackArrival: string;
      whiteArrival: string;
      twinAlert: string;
      whitePlaque: string;
      blackTaunt: string;
      barnabyBrave: string;
      blackStinkAttack: string;
      barnabyKO: string;
      bigBCarry: string;
      bigB2Carry: string;
      heroEnter: string;
      twinCheer: string;
      heroSmash: string;
      whiteShocked: string;
      heroStruggle: string;
      twinTossFlower: string;
      heroFlower: string;
      blackFlowerScold: string;
      heroKiai1: string;
      heroKiai2: string;
      heroKiai3: string;
      heroFinish: string;
      blackKO: string;
      heroVictory: string;
      barnabyRecover: string;
      blackFlee: string;
      whiteFlee: string;
    };
    crowdArriveLines: string[];
    crowdGaspLines: string[];
    crowdFlowerGuiltLines: string[];
    crowdCheerLines: string[];
  };
  swing: {
    enterPrompt: string;
    exitPrompt: string;
    pushBtnPrefix: string;
    pushBtnSuffix: string;
    pushBtnGeneric: string;
    inviteBtn: string;
    fullBtn: string;
    inviteLines: string[];
    swingingHint: string;
    higherStatus: string;
    almostLoopStatus: string;
    loopStatus: string;
    pushLines: string[];
    loopLines: string[];
    npcPusherLines: string[];
  };
  plazaBench: {
    sitPrompt: string;
    standPrompt: string;
    sleepPrompt: string;
    wakePrompt: string;
    inviteBtn: string;
    fullBtn: string;
    sittingHint: string;
    sleepingStatus: string;
    sleepyOccupiedHint: string;
    sitLines: string[];
    sleepLines: string[];
    wakeUpLines: string[];
    inviteLines: string[];
  };
  auroraBed: {
    liePrompt: string;
    standPrompt: string;
    watchingStatus: string;
    watchLines: string[];
  };
  seesaw: {
    enterPrompt: string;
    exitPrompt: string;
    pumpBtn: string;
    giantPumpBtn: string;
    inviteBtn: string;
    fullBtn: string;
    inviteLines: string[];
    ridingHint: string;
    fasterStatus: string;
    maxRockStatus: string;
    giantWaitHint: string;
    giantReadyHint: string;
    giantBounceStatus: string;
    giantMegaStatus: string;
    bounceLines: string[];
    megaBounceLines: string[];
    npcPumpLines: string[];
  };
  car: {
    enterPrompt: string;
    exitPrompt: string;
    drivingHint: string;
    honkText: string;
    lamboEnterPrompt: string;
    lamboExitPrompt: string;
    lamboDrivingHint: string;
    lamboHonkText: string;
    npcDriveLines: string[];
    recklessDriveLines: string[];
    valetReturnLines: string[];
    valetParkedLines: string[];
  };
  boat: {
    enterPrompt: string;
    exitPrompt: string;
    underBridgeBtn: string;
    underBridgeHint: string;
    ridingHint: string;
    touchHint: string;
    npcSoloBoardLines: string[];
    npcSoloRowLines: string[];
    npcSoloDoneLines: string[];
    npcDuoInviteLines: string[];
    npcDuoJoinLines: string[];
    npcDuoWaitLines: string[];
    npcDuoRowPairs: Array<[string, string]>;
    npcDuoBoostLines: string[];
    npcBridgeLines: string[];
    npcDuoDoneLines: string[];
  };
  picnic: {
    inviteLines: string[];
    joinLines: string[];
    arriveLines: string[];
    doneLines: string[];
  };
  bike: {
    enterPrompt: string;
    exitPrompt: string;
    ridingHint: string;
    bellText: string;
    npcRideLines: string[];
  };
  bus: {
    enterPrompt: string;
    passengerPrompt: string;
    switchToPassenger: string;
    switchToDriver: string;
    exitPrompt: string;
    boardBtn: string;
    drivingHint: string;
    passengerHint: string;
    honkText: string;
    passengerLines: string[];
  };
  cottage: {
    enterPrompt: string;
    exitPrompt: string;
    sleepPrompt: string;
    wakePrompt: string;
    sleepingStatus: string;
    runTreadmillPrompt: string;
    stopTreadmillPrompt: string;
    treadmillRunningStatus: string;
    enterChapelPrompt: string;
    exitChapelPrompt: string;
    prayAngelPrompt: string;
    angelBlessings: string[];
    enterGymPrompt: string;
    exitGymPrompt: string;
    trainDummyPrompt: string;
    stopTrainDummyPrompt: string;
    trainingDummyStatus: string;
    gymPlayerLines: string[];
    gymNpcLines: string[];
    sitSofaPrompt: string;
    standSofaPrompt: string;
    sofaWatchingStatus: string;
    sofaRelaxStatus: string;
    tvTurnOnPrompt: string;
    tvTurnOffPrompt: string;
    giantBTvLines: string[];
    useMacbookPrompt: string;
    closeMacbookPrompt: string;
    macbookStatus: string;
    roseMacbookLines: string[];
    sitDiningPrompt: string;
    standDiningPrompt: string;
    diningStatus: string;
    weirdDiningStatus: string;
    kitchenDinerLines: Record<string, string[]>;
    kitchenCookLines: string[];
    enterBathroomPrompt: string;
    exitBathroomPrompt: string;
    sitToiletPrompt: string;
    standToiletPrompt: string;
    toiletStatus: string;
    enterBathPrompt: string;
    exitBathPrompt: string;
    bathStatus: string;
    bathroomShower: {
      initialScreamLines: string[];
      lingerScreamLines: string[];
      playerSorryLines: string[];
      walkoutLines: string[];
      tubOccupiedStatus: string;
    };
    bathroomToilet: {
      initialScreamLines: string[];
      lingerScreamLines: string[];
      playerSorryLines: string[];
      walkoutLines: string[];
      toiletOccupiedStatus: string;
    };
    enterOfficePrompt: string;
    exitOfficePrompt: string;
    enterMathAcademyPrompt: string;
    exitMathAcademyPrompt: string;
    startMathQuizPrompt: string;
    sitMathDeskPrompt: string;
    standMathDeskPrompt: string;
    mathDeskStatus: string;
    mathDeanLines: string[];
    greetChiefPrompt: string;
    sitChiefChairPrompt: string;
    standChiefChairPrompt: string;
    chiefChairStatus: string;
    chiefIdleLines: string[];
    chiefReportLines: string[];
    enterLobby256Prompt: string;
    exitLobby256Prompt: string;
    ringConciergePrompt: string;
    sitLobbySofaPrompt: string;
    standLobbySofaPrompt: string;
    imitateLobbyStatuePrompt: string;
    lobbyStatueFailStatus: string;
    lobbySofaStatus: string;
    lobbyConciergeLines: string[];
    disturbBluebellLobbyPrompt: string;
    disturbBluebellPlayerLines: string[];
    disturbBluebellNpcLines: string[];
    disturbBluebellHaohaoLine: string;
    useElevator256Prompt: string;
    elevator256Title: string;
    elevator256Subtitle: string;
    elevator256CurrentBadge: string;
    elevatorFloor11Label: string;
    elevatorFloor10Label: string;
    elevatorFloor9Label: string;
    elevatorFloor8Label: string;
    elevatorFloor7Label: string;
    elevatorFloor6Label: string;
    elevatorFloor5Label: string;
    elevatorFloor4Label: string;
    elevatorFloor3Label: string;
    elevatorFloorGLabel: string;
    raiseDesk11Prompt: string;
    lowerDesk11Prompt: string;
    desk11RaisedLine: string;
    desk11LoweredLine: string;
    sitFloor10Prompt: string;
    standFloor10Prompt: string;
    floor10DineStatus: string;
    sitFloor9Prompt: string;
    standFloor9Prompt: string;
    floor9DineStatus: string;
    sitFloor8Prompt: string;
    standFloor8Prompt: string;
    floor8DineStatus: string;
    sitFloor7Prompt: string;
    standFloor7Prompt: string;
    floor7DineStatus: string;
    sitFloor6Prompt: string;
    standFloor6Prompt: string;
    floor6DineStatus: string;
    sitRes256SofaPrompt: string;
    standRes256SofaPrompt: string;
    sleepRes256BedPrompt: string;
    wakeRes256BedPrompt: string;
    floor5SofaStatus: string;
    floor4SofaStatus: string;
    floor3SofaStatus: string;
    floor5BedStatus: string;
    floor4BedStatus: string;
    floor3BedStatus: string;
    enterRabbitHomePrefix: string;
    enterRabbitHomeSuffix: string;
    exitRabbitHomePrompt: string;
    rabbitHomeInsideStatusSuffix: string;
    rabbitHomeYardStatusSuffix: string;
    rabbitHomeOutStatusSuffix: string;
    stopHobbyPrompt: string;
    talkToHostPrefix: string;
    talkToHostSuffix: string;
    goHomeBtnLabel: string;
  };
  talk: {
    promptPrefix: string;
    promptSuffix: string;
    giftPrefix: string;
    giftSuffix: string;
    dialogueGiftBtn: string;
    switchPrefix: string;
    switchSuffix: string;
    nextHint: string;
    chatMore: string;
    goodbye: string;
    pairBadge: string;
    escHint: string;
  };
  dialogueLog: {
    title: string;
    empty: string;
    clear: string;
    collapse: string;
    expand: string;
    cloudTag: string;
    dialogueTag: string;
    loadMore: string;
    mobileBtn: string;
  };
  photo: {
    enterPrompt: string;
    exitPrompt: string;
    snapBtn: string;
    inviteBtn: string;
    allJoined: string;
    posingHint: string;
    polaroidCaption: string;
    downloadBtn: string;
    closeBtn: string;
    poseLines: string[];
    snapLines: string[];
    rabbitPoseLines: Record<string, string[]>;
    rabbitSnapLines: Record<string, string[]>;
  };
  rabbitNames: Record<string, string>;
  rabbitLines: Record<string, string[]>;
  nightRabbitLines: Record<string, string[]>;
  defaultLines: string[];
  flyNpcLines: string[];
  parkNpcLines: Record<'trampoline' | 'swing' | 'seesaw' | 'slide' | 'spinner', string[]>;
  kungfuStanceLines: string[];
  kungfuKickLines: string[];
  laiseeAskLines: string[];
  laiseeReplyLines: string[];
  chapelPhotoLines: string[];
  hitByVehicleLines: string[];
  vehicleLaunchLines: string[];
  lampRepair: {
    dispatchLines: string[];
    fixingLines: string[];
    doneLines: string[];
    byRabbit?: Record<
      string,
      {
        dispatchLines: string[];
        fixingLines: string[];
        doneLines: string[];
      }
    >;
  };
  boatReturn: {
    dispatchLines: string[];
    rowingLines: string[];
    doneLines: string[];
    byRabbit?: Record<
      string,
      {
        dispatchLines: string[];
        rowingLines: string[];
        doneLines: string[];
      }
    >;
  };
  bbqReplace: {
    dispatchLines: string[];
    replacingLines: string[];
    doneLines: string[];
  };
  christmasStall: {
    noelShockLines: string[];
    noelTidyLines: string[];
    noelScoldWillowLines: string[];
    noelScoldBluebellLines: string[];
    noelDoneLines: string[];
    willowArriveLines: string[];
    willowDropLines: string[];
    willowGiveUpLines: string[];
    bluebellSneakLines: string[];
    bluebellStealLines: string[];
    bluebellStashLines: string[];
    bluebellCaughtLines: string[];
    bluebellRetryLines: string[];
    cloverChaseLines: string[];
    cloverCatchLines: string[];
    cloverCallChiefLines: string[];
    cloverDoneLines: string[];
    mapleScoldLines: string[];
    mapleCallChiefLines: string[];
    mapleDoneLines: string[];
    heartieArriveLines: string[];
    heartieHelpLines: string[];
    heartieDoneLines: string[];
    barnabyArriveLines: string[];
    barnabyHelpLines: string[];
    barnabyDoneLines: string[];
    velvetWatchLines: string[];
    velvetDoneLines: string[];
  };
  redCarpetCatwalk: {
    modelLines: Record<'chloe' | 'velvet' | 'poppy' | 'plum' | 'maple', string[]>;
    brideScoldLines: string[];
    modelReplyToBrideLines: string[];
    photographerApproachLines: string[];
    photographerSnapLines: string[];
    photographerDoneLines: string[];
    weddingPhotoApproachLines: string[];
    weddingPhotoSnapLines: string[];
    weddingPhotoDoneLines: string[];
    weddingCouplePoseLines: string[];
  };
  founderPatrol: {
    founderName: string;
    founderEnterLines: string[];
    founderPatrolLines: string[];
    founderPlazaArriveLines: string[];
    founderSurroundedLines: string[];
    founderCirclingLines: string[];
    founderKickedLines: string[];
    founderPlayerKickedLines: string[];
    founderFarewellLines: string[];
    rabbitSpotLines: string[];
    rabbitCircleLines: string[];
    rabbitKickHiLines: string[];
    rabbitByeLines: string[];
    leungEnterLines: string[];
    leungWatchLines: string[];
    leungCheerKickLines: string[];
    leungFarewellLines: string[];
  };
  founderLeung: {
    name: string;
    complimentBtn: string;
    complimentBtnWithKey: string;
    playerComplimentLines: string[];
    complimentReplyLines: string[];
    complimentWangChimeLines: string[];
    waitBalloonLines: string[];
    waitWangPatrolLines: string[];
    wangArriveLines: string[];
    wangVaultTeaseLines: string[];
    groundScoldPairs: Array<{ leung: string; wang: string }>;
    boardBalloonLines: string[];
    wangBoardLines: string[];
    waitNextBalloonLines: string[];
    rideHappyLines: string[];
    rideScoldPairs: Array<{ leung: string; wang: string }>;
    ridePhotoFailPairs: Array<{ leung: string; wang: string }>;
    rideSelfieFailPairs: Array<{ leung: string; wang: string }>;
    cloudBlowPairs: Array<{ leung: string; wang: string }>;
    fireworkSweetPairs: Array<{ wang: string; leung: string }>;
    postFireworkLovePairs: Array<{ wang: string; leung: string }>;
    morningShopLines: string[];
    morningTryOnLines: string[];
    morningDiscountFrenzyLines: string[];
    morningNotEnoughMoneyLines: string[];
    morningShopFinishLines: string[];
    shopKickCritiqueLines: string[];
    shopKickScoldLines: string[];
    shopKickWangLines: string[];
    shopKickFlyLines: string[];
    shopKickLandLines: string[];
    nightIglooPairs: Array<{ leung: string; wang: string }>;
    nightBoatPairs: Array<{ leung: string; wang: string }>;
    dayBoatPairs: Array<{ leung: string; wang: string }>;
    coupleLamboPairs: Array<{ leung: string; wang: string }>;
    nightShopPairs: Array<{ leung: string; wang: string }>;
    dayShopPairs: Array<{ leung: string; wang: string }>;
    disembarkScoldLines: string[];
    disembarkKissPairs: Array<{ leung: string; wang: string }>;
    walkToIglooPairs: Array<{ wang: string; leung: string }>;
    wangFarewellLines: string[];
  };
  founderIndoor: {
    bedOccupiedHint: string;
    treadmillOccupiedHint: string;
    sofaOccupiedHint: string;
    kitchenDiningOccupiedHint: string;
    kitchenWeirdCookOccupiedHint: string;
    botherBtnHint: string;
    treadmillSpeedUpBtnHint: string;
    bedPhone: {
      founderIdleLines: string[];
      rabbitBotherLines: string[];
      founderReactLines: string[];
    };
    treadmill: {
      founderIdleLines: string[];
      rabbitBotherLines: string[];
      founderReactLines: string[];
      founderFallenLines: string[];
    };
    sofaTvAliens: {
      founderIdleLines: string[];
      rabbitBotherLines: string[];
      founderReactLines: string[];
    };
    kitchenDining: {
      founderIdleLines: string[];
      exchanges: Array<{ founderLine: string; rabbitReply: string }>;
      rabbitBotherLines: string[];
      founderReactLines: string[];
    };
    kitchenWeirdCook: {
      founderCookLines: string[];
      rabbitWeirdReactLines: string[];
      rabbitBotherLines: string[];
      founderReactLines: string[];
    };
  };
  chiefLecture: {
    doorOccupiedHint: string;
    chaseChiefLines: string[];
    chaseSleepyLines: string[];
    stallTheftChaseChiefLines: string[];
    stallTheftChaseSleepyLines: string[];
    catchLines: string[];
    caughtLines: string[];
    escortChiefLines: string[];
    escortSleepyLines: string[];
    afterChiefLines: string[];
    afterSleepyLines: string[];
    officeExchanges: Array<{
      chiefLine: string;
      sleepyReply: string;
      sleepyDozes?: boolean;
      startlesSleepy?: boolean;
    }>;
  };
  pushLines: Array<[string, string]>;
  ringKungfuLines: Array<[string, string]>;
  ringWeddingLines: Array<[string, string]>;
  hugLines: Array<[string, string]>;
  fightLines: Array<[string, string]>;
  leungAibaFanPairs: Array<[string, string, string]>;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  'zh-TW': {
    pageTitle: '兔兔王國 — 3D 毛公仔治癒世界',
    appTitle: '兔兔王國',
    appSubtitle: '陽光草地與小屋村莊',
    controls: {
      move: '移動',
      moveBackLock: '前後移動 · 左右轉向',
      sprint: '奔跑',
      hop: '跳躍',
      fly: '耳仔直升機 🚁',
      kungfu: '功夫 🥋',
      shove: '推推 👋',
      talk: '傾偈 💬',
      fish: '釣魚 🎣',
      feedDuck: '餵鴨 🦆',
      orbit: '旋轉視角',
      zoom: '縮放',
      zoomIn: '放大',
      zoomOut: '縮小',
      clickRabbitKey: '點擊兔兔',
      switchRabbit: '換成兔兔 🐰',
      lockBack: '鎖定背脊',
      lockBackBtnOff: '🎥 鎖定背脊',
      lockBackBtnOn: '🔒 鎖定背脊',
    },
    settings: {
      btnLabel: '設定',
      title: '⚙️ 設定',
      tabDisplay: '🎨 畫面',
      tabAudio: '🔊 聲音',
      tabControls: '🐾 操作',
      tabData: '💾 資料',
      timeLabel: '天色 / 時間',
      auto: '🕒 跟隨電腦時間',
      morning: '🌅 早上',
      afternoon: '☀️ 下午',
      dusk: '🌇 黃昏',
      night: '🌙 夜晚',
      autoHintPrefix: '目前跟隨電腦時間：',
      qualityLabel: '畫質 / 效能',
      qualityLow: '🔋 省電',
      qualityMedium: '⚖️ 中',
      qualityHigh: '✨ 高',
      qualityHintLow: '關閉即時陰影與動態路燈光源，最省電最流暢',
      qualityHintMedium: '平衡畫質與流暢度，適合手機日常遊玩',
      qualityHintHigh: '高解析度與柔和陰影，適合電腦或高階裝置',
      bgmLabel: '🔊 音量與音效',
      bgmOn: '🎵 背景音樂：開啟',
      bgmOff: '🔇 背景音樂：關閉',
      bgmVolumeLabel: '背景音樂音量',
      voiceTtsOn: '🗣️ 兔仔配音：開啟',
      voiceTtsOff: '🔇 兔仔配音：關閉',
      voiceTtsVolumeLabel: '兔仔配音音量',
      sfxOn: '🔊 遊戲音效：開啟',
      sfxOff: '🔇 遊戲音效：關閉',
      sfxVolumeLabel: '遊戲音效音量',
      actionPadLabel: '🐾 肉球動作按鍵',
      actionPadReset: '↺ 恢復預設',
      actionPadShowOn: '🐾 顯示肉球按鍵：開啟',
      actionPadShowOff: '🐾 顯示肉球按鍵：隱藏',
      actionPadHint: '揀選已使用嘅動作會自動同該鍵互換',
      actionSlotMain: '🐾 掌心主鍵',
      actionSlotToe1: '🐾 左趾鍵',
      actionSlotToe2: '🐾 中趾鍵',
      actionSlotToe3: '🐾 右趾鍵',
      actionOptionHop: '⬆️ 跳躍（載具響咹／響鈴）',
      actionOptionSprint: '⚡ 奔跑（載具加速）',
      actionOptionFly: '🚁 耳仔直升機',
      actionOptionKungfu: '🥋 功夫無影腳',
      actionOptionShove: '👋 推推／推千秋',
      resetAllLabel: '🗑️ 重設資料',
      resetAllBtn: '🗑️ 重設所有資料（清除 Cookie）',
      resetAllHint: '清除所有 Cookie、設定、背包同裝備紀錄並重新載入',
      resetAllConfirmText: '確定要清除所有 Cookie、設定同背包紀錄並重頭開始？',
      resetAllConfirmBtn: '確定重設',
      resetAllCancelBtn: '取消',
    },
    inventory: {
      btnBackpack: '背包',
      btnEquipment: '裝備',
      tabBackpack: '🎒 背包',
      tabEquipment: '🎀 裝備',
      ownerSuffix: '嘅私家袋',
      filterAll: '全部',
      filterEquipment: '裝備',
      filterConsumable: '食物／道具',
      emptyBag: '呢格暫時空空如也～去釣魚、BBQ 或聖誕攤位收集嘢啦！',
      slotEmpty: '未裝備',
      btnEquip: '裝備',
      btnUnequip: '卸下',
      btnUse: '食／用',
      btnGiftTo: '送畀',
      btnPickFromBag: '去背包揀',
      consumableTag: '美食',
      giftHint: '行近其他兔仔即可直接送禮 🎁',
      giftReadyPrefix: '✨ 可送禮對象：',
      quickGiftTitlePrefix: '🎁 送禮物畀 ',
      quickGiftHint: '點一下即送，裝備會即場試著 ✨',
      quickGiftEmpty: '背包暫時未有可送嘅物品～',
      wornTag: '穿著中',
      outfitBarePlush: '純毛絨素體（未著衫 🐰）',
      obtainedPrefix: '收到入袋：',
      rareFoundPrefix: '🌟 發現稀有寶物：',
      giftedBubble: '送份小禮物畀你呀！🎁',
      receivedGiftLines: [
        '嘩！送畀我㗎？好多謝你呀！💕',
        '好鐘意呀！我會好好收埋喺背包入面！✨',
        '你真係最好嘅兔兔朋友～🎁💖',
      ],
      receivedEquipGiftLines: [
        '嘩！即刻試著上身先～好唔好睇呀？✨💖',
        '好鐘意呀！即刻戴上畀你睇下襯唔襯！🎀💕',
        '多謝你送畀我呀！著上身即刻覺得好開心～🎁✨',
      ],
      slots: {
        head: '頭飾',
        neckFace: '頸／臉飾',
        bag: '背／袋飾',
        hand: '手持',
        outfit: '套裝',
      },
      rarity: {
        common: '日常',
        special: '專屬',
        rare: '稀有',
      },
    },
    mobile: {
      hop: '跳躍',
      honk: '響咹',
      bell: '響鈴',
      sprint: '奔跑',
      boost: '加速',
      fly: '直升機',
      kungfu: '功夫',
      shove: '推推',
    },
    bbq: {
      promptStart: '按 E 燒嘢食 🔥',
      promptStartFish: '按 E 燒釣返嚟嘅魚 🐟🔥',
      promptStop: '按 E 收起叉',
      eatNowBtn: '趁熱食 😋 (G)',
      swapFood: '換食材',
      roastingStatus: '吱吱聲燒緊：',
      readyPrefix: '燒好啦！香噴噴嘅',
      eatingStatus: '大口食緊：',
      backpackGrillBtn: '去 BBQ 燒 🔥',
      foods: {
        marshmallow: '棉花糖 🍡',
        sausage: '脆皮腸仔 🌭',
        corn: '牛油粟米 🌽',
        carrot: '蜜糖紅蘿蔔 🥕',
        sweetPotato: '熱辣辣番薯 🍠',
        fish: '釣返嚟嘅鮮魚 🐟',
      },
      npcLines: [
        '好香呀！留條腸仔俾我！',
        '小心燒燶粒棉花糖呀～',
        '我都想食燒粟米！',
        '嘩～燒嘢食最開心！',
        '邊個燒燶咗條番薯呀？😂',
        '加多啲蜜糖落條紅蘿蔔度！',
        '燒完嘢食全身都係煙燻味～',
        '呢度係全村最香嘅角落🔥',
        '再唔翻面就變炭啦！',
        '我有帶胃口，冇帶食物😋',
      ],
      fishCarryLines: [
        '釣到鮮魚啦！即刻拎去 BBQ 場燒嚟食！🐟🔥',
        '好肥美嘅魚呀！快啲拎去炭爐燒香佢！🏃💨',
        '新鮮池塘魚到手～去 BBQ 場加餸啦！🐟✨',
        '呢條魚拎去 BBQ 場炭燒一定超鮮甜！😋🔥',
      ],
      fishRoastLines: [
        '吱吱聲燒緊啱啱釣返嚟嘅鮮魚～好香呀！🐟🔥',
        '自己釣嘅魚自己燒，特別好味！🎣🔥',
        '燒到魚皮金黃脆卜卜就食得啦！✨🐟',
        '嘩～炭燒鮮魚陣香味飄到成個村都聞到！😋🔥',
      ],
      fishEatLines: [
        '嘩～啱啱釣完即燒嘅魚真係鮮甜到爆！🐟😋✨',
        '外脆內嫩仲熱辣辣！好滿足呀～🐟🔥💕',
        '新鮮池塘炭燒魚滿分！！下次再釣多條～😋🌟',
        '好好食呀！自己釣完即燒零舍唔同！🐟✨',
      ],
      eatLines: [
        '熱辣辣即燒即食最正！😋🔥',
        '好香好滿足呀～再燒多串先！✨😋',
        '嘩～外脆內軟，炭火燒出嚟就係唔同！🔥💖',
      ],
    },
    mulledWine: {
      promptOrder: '按 E 叫熱紅酒飲 🍷',
      promptStop: '按 E 放低杯',
      inviteBtn: '叫兔仔嚟飲 (G)',
      fullBtn: '已滿位',
      pouringStatus: '聖誕兔斟緊熱紅酒俾你… 🍷✨',
      drinkingStatus: '暖笠笠嘅肉桂熱紅酒！🍷✨',
      noelPourLines: [
        '嚟啦～新鮮煲好嘅肉桂熱紅酒，小心辣嘴呀！🍷✨',
        '幫你斟滿啲～加咗香橙同肉桂棒㗎！🍊🍷',
        '請慢用～飲完包你由頭暖到落腳趾尾！❄️🍷',
        '熱辣辣 Mulled Wine 送到！聖誕快樂呀～🎄🍷',
        '呢壺啱啱煲起最香，快啲趁熱飲啦！✨🍷',
      ],
      noelSelfPourLines: [
        '自己都斟返杯熱紅酒暖下身先～🍷✨',
        '試下今日呢壺肉桂味夠唔夠香先～😋🍷',
      ],
      playerDrinkLines: [
        '嘩～好暖好香肉桂味呀！🍷❤️',
        '正呀！飲啖熱紅酒成個人暖晒～✨🍷',
        '多謝聖誕兔！呢杯 Mulled Wine 一流！🎄🍷',
        '甜甜哋又有橙香，好治癒呀～🍊🍷',
      ],
      npcOrderLines: [
        '聖誕兔～唔該俾杯熱紅酒我呀！🍷',
        '好香肉桂味呀！我要一杯 Mulled Wine！✨',
        '天冷冷想飲杯暖笠笠嘅熱紅酒～❄️🍷',
        '老闆！斟杯最香嘅熱紅酒嚟！😆🍷',
      ],
      npcDrinkLines: [
        '呼～飲啖熱紅酒成個人暖晒！🍷❤️',
        '肉桂加香橙真係絕配呀～🍊✨',
        '聖誕攤檔前飲 Mulled Wine 最有氣氛！🎄🍷',
        '好飲到想叫多杯呀！😋🍷',
        '微醺醺好舒服～兔兔乾杯！🥂🍷',
        '呢度係全村最暖嘅角落～❄️❤️',
        'Cheers！祝大家聖誕快樂！🎄✨',
      ],
      inviteLines: [
        '好呀！我即刻過嚟飲熱紅酒！🍷💨',
        '等埋我！留返杯 Mulled Wine 俾我呀！🏃💨',
        '正呀～一齊去聖誕攤檔前暖下身！🎄🍷',
        '叫我飲熱紅酒點可以唔嚟！✨🍷',
      ],
    },
    clothingStall: {
      promptBuy: '按 E 買衫 👗',
      staffingSuffix: '駐檔中 ✨',
      shopTitle: '👗 兔兔服飾檔',
      shopkeeperPrefix: '駐檔店長：',
      featuredBadge: '⭐ 店長推介',
      exclusiveBadge: '🛍️ 檔口限定',
      wearingBadge: '穿著中 ✓',
      ownedBadge: '已擁有',
      buyAndWearBtn: '買入並換上',
      buyToBagBtn: '放入背包',
      wearNowBtn: '即刻換上',
      footerHint: '所有買入嘅衫都會自動存入呢隻兔仔嘅背包 (I) 🎒',
      boughtAndWoreToast: '已買入並換上「{name}」！✨',
      boughtToBagToast: '已買入「{name}」並放入背包！🛍️',
      equippedToast: '已換上「{name}」！👗',
      filterAll: '全部',
      filterWorld: '🌍 各國民族服',
      filterVillage: '🎀 村莊日常',
      filterGenderAll: '男女裝',
      filterGenderMen: '♂️ 男裝',
      filterGenderWomen: '♀️ 女裝',
      genderMenTag: '男裝',
      genderWomenTag: '女裝',
      regionLabels: {
        india: '🇮🇳 印度',
        china: '🏮 中國漢服',
        japan: '⛩️ 日式和服',
        africa: '🌍 非洲民族',
        europe: '👑 歐洲宮廷',
        western: '🤠 西部牛仔',
        middleEast: '🕌 中東',
        streetSport: '🏀 街頭／運動',
        otherWorld: '✈️ 其他國家',
      },
      buyerHappyLines: [
        '買咗新衫「{name}」好開心呀！👗✨',
        '哇～呢件「{name}」好靚，多謝老闆！🛍️💖',
        '新衫到手！「{name}」超啱我著呀！🎀✨',
      ],
      sellerThanksLines: [
        '多謝惠顧！呢件超襯你呀～🛍️💖',
        '好眼光呀！著起上嚟一定迷倒全村兔仔～✨👗',
        '歡迎再嚟行街買新衫呀！🎀🛍️',
      ],
      chloeOpenLines: [
        'Say my name 潮流服飾檔開張啦～快啲嚟揀新衫！👗✨',
        '今日輪到我開檔賣衫！叫得出我個名就俾折頭你～😉🛍️',
        '毛領冷衫同碎花裙新貨到咗呀，過嚟睇下啦！✨🎀',
      ],
      chloeSellLines: [
        '喂～呢件毛領配碎花裙超襯你呀，試唔試下？👗✨',
        '潮流達人精選！著上身即刻變全村焦點～🛍️💖',
        '仲唔過嚟買返件新衫？限量款賣晒就冇㗎啦！😆👗',
        'Say my name 嚴選靚衫～平靚正包你滿意！✨🎀',
        '呢條裙配對面聖誕兔杯熱紅酒，影相一流呀！📸👗',
      ],
      mapleOpenLines: [
        '花裙兔嘅復古花裙小檔開門啦～歡迎慢慢揀！🌸👗',
        '今日帶咗好多靚靚碎花裙出嚟賣呀，過嚟望下啦～🌷✨',
        '柔柔嫩嫩嘅田園風新裝上架囉！💐🛍️',
      ],
      mapleSellLines: [
        '呢條秋日碎花裙好溫柔㗎，著起上嚟飄飄下～🌸👗',
        '每件衫我都燙到滑捋捋，摸上手好舒服㗎！🌷✨',
        '唔使急，慢慢照下鏡揀條最啱心水嘅花裙啦～🪞💐',
        '配條絲帶或者披肩就更加有田園氣息呀！🎀🌸',
        '今日特價優惠～買花裙送靚靚蝴蝶結一隻！👗🎁',
      ],
      velvetOpenLines: [
        '黑裙兔暗黑系時裝檔營業中…有品味嘅自己過嚟睇。🖤👗',
        '今日由我睇檔。想著得型啲嘅，呢邊請。🖤✨',
        '極簡黑裙同修身外套新到，唔買都可以欣賞下。🛍️🖤',
      ],
      velvetSellLines: [
        '黑色先係永遠唔會過時嘅經典，試件睇下？🖤👗',
        '呢件剪裁好修身，著上身成個人型晒。✨🖤',
        '唔使講咁多，去隔離塊鏡前面照一照你就明。🪞🖤',
        '粉紅屋頂隔離賣黑裙，反差感先至夠有型嘛。😏👗',
        '今日心情好，熟客仔可以俾個九折你。🛍️🖤',
      ],
      customerBrowseLines: [
        '哇～呢條裙好靚呀！著起上嚟一定好睇！👗✨',
        '衣架上面嗰件外套質地好軟熟呀～🛍️💖',
        '照下塊全身鏡先，好似幾襯我喎！🪞😆',
        '粉紅屋頂側邊開咗個賣衫檔，行街方便晒！🎀✨',
        '呢件又靚、嗰件又想買，好難揀呀～👗💭',
        '老闆！呢件有冇我個碼呀？🛍️✨',
      ],
      customerTryOnLines: [
        '試下呢件「{name}」先～嘩，好似幾襯我喎！🪞✨',
        '換上「{name}」照下鏡～成隻兔仔即刻唔同晒！👗💖',
        '嘩！「{name}」著上身真係好睇呀！轉個圈睇下先～✨🎀',
        '借件「{name}」試著下！咦，好有異國風情喎！🌍👗',
        '試緊「{name}」～大家覺得我著得靚唔靚呀？🪞😆',
      ],
      customerBuyCarryBagLines: [
        '「{name}」超靚我買啦！換返原本件衫，放落手袋拎返去先～🛍️✨',
        '決定買呢件「{name}」！幫我包起入袋，我用手袋拎走呀！🛍️💖',
        '好鍾意「{name}」！先換返自己套衫，拎住手袋返屋企慢慢襯～👜🎀',
        '多謝老闆！「{name}」放入手袋拎走啦，行街舒服啲～🛍️😆',
      ],
      customerFinishNoBuyLines: [
        '試完「{name}」過下癮～換返原本套衫繼續行街先！👗✨',
        '「{name}」好得意，不過換返自己件衫舒服啲～下次再嚟買！🪞💫',
        '多謝試身～換返原本件衫，遲啲再過嚟睇下！🎀👋',
      ],
      advisorOpinionLines: [
        '{target}！呢件「{name}」超襯你呀，買得過！👗✨',
        '嘩～{target} 著起「{name}」即刻型咗十倍喎！😆👍',
        '我覺得「{name}」隻色好夾你毛色呀，好睇！💖🪞',
        '嗯…唔錯唔錯！{target} 轉多半個圈睇埋側面先～👀✨',
        '哇！{target} 著「{name}」好似環遊世界咁有氣勢！🌍🎉',
        '試埋另一件比較下好唔好？不過「{name}」已經好正！🤔👗',
        '全場一致通過！「{name}」呢套滿分呀 {target}！👏💖',
      ],
      advisorEncourageBuyLines: [
        '正呀！放落手袋拎返去，下晝行街實好搶眼！🛍️✨',
        '好決定！買返去慢慢襯，幫你揀啱晒啦～👜😆',
        '下次一齊著新衫去影大合照呀！📸💖',
      ],
      advisorPraiseLeungLines: [
        '嘩～梁敏嬋著呢件超靚呀！！氣質滿分！👗✨',
        '梁敏嬋眼光真係好，呢套衫襯到你發光呀！💖🪞',
        '好靚呀梁敏嬋！呢件簡直係為你度身訂造咁！👏💕',
        '嘩好靚喎！梁敏嬋著起即刻成個女主角咁！✨👗',
        '梁敏嬋著呢隻色超顯氣質，王柏然見到實睇呆呀～😆💖',
        '全場最靚！梁敏嬋呢套一定要買呀，超好睇！🛍️✨',
      ],
      sellerDiscountPromoLines: [
        '梁敏嬋！今日全場買一送一呀，試多幾套啦！！🏷️✨',
        '限時大減價！今日買一送一再打八折呀梁敏嬋！🎉🛍️',
        '梁敏嬋 VIP 專享買一送一優惠！鐘意邊套隨便試！💖🏷️',
        '老闆大放送！今日服飾店全場買一送一呀梁敏嬋！🎊👗',
      ],
    },
    pond: {
      promptFishStart: '按 H 釣魚 🎣',
      promptFishStop: '按 H 收竿',
      promptFishReel: '按 H 拉竿！🐟',
      promptFishLeave: '離開',
      promptFeedDuck: '按 B 餵鴨 🦆',
      statusFishing: '靜靜等魚上釣…',
      statusBite: '有魚上釣啦！快按 H 拉竿！',
      statusCaughtPrefix: '釣到啦！',
      statusNoFish: '收竿睇吓… 未有魚上釣呀，再放線等下！🎣',
      statusFedDuck: '鴨仔開開心心游緊過嚟食！🦆',
      statusBirdSnatched: '哎呀！啲麵包畀雀仔叼走晒，鴨仔冇得食呀！🐦💨',
      statusHandAndHeadAmbush: '未掉出去就畀雀叼走手裏啲餌，仲有雀仔飛過嚟叼頭呀！！🐦💢',
      statusTooFar: '行近池塘邊先可以釣魚／餵鴨喔！',
      catches: [
        { label: '金色錦鯉 🐠', color: '#ff9a3c' },
        { label: '肥美小丑魚 🐡', color: '#ff6b4a' },
        { label: '迷你藍鯽魚 🐟', color: '#4da6ff' },
        { label: '閃閃粉紅魚 🩷', color: '#ff85b3' },
        { label: '蜜糖紅蘿蔔魚 🥕', color: '#f57c20' },
        { label: '翡翠小草魚 🐟', color: '#52c47c' },
      ],
      npcFishLines: [
        '今日一定釣到大魚！🎣',
        '噓～唔好嚇親啲魚仔～',
        '釣魚最考耐性㗎啦～',
        '池塘水好清涼呀～🌊',
        '希望釣到一條金魚返去！',
      ],
      npcCatchLines: [
        '嘩！我釣到魚啦！拎去 BBQ 場燒！🐟🔥',
        '好重手呀！大豐收！今晚食燒魚～🎣',
        '睇下我釣到條咁肥嘅魚！😆🐟',
        '新鮮上水！拎去炭爐燒嚟食一定好正！🔥',
      ],
      npcFeedLines: [
        '鴨仔過嚟食麵包啦！🦆🍞',
        '唔好爭，一人一啖！',
        '嘩佢哋游得好快呀～💛',
        '食飽飽先好繼續游水呀！',
      ],
      playerBirdSnatchLines: [
        '喂！隻雀仔叼走晒啲麵包呀！🐦💨',
        '哎呀！鴨仔冇得食添！🦆💦',
        '唔好搶呀雀仔，啲餌係俾鴨仔食㗎！',
        '嘩！半路殺出班雀仔搶食！🐦',
      ],
      npcBirdSnatchLines: [
        '喂！雀仔搶咗鴨仔啲麵包呀！🐦',
        '哎呀！啲餌畀雀叼走晒，鴨仔冇得食添～',
        '啲雀仔快手過鴨仔好多呀！💨',
      ],
      playerHandAmbushLines: [
        '哎呀！未掉出去就畀隻雀叼走咗，仲叼我個頭！！🐦💢',
        '救命呀！搶我手裏啲餌仲啄我個頭！！😵🐦',
        '走開呀啲衰雀！我個頭唔係麵包呀！！💢',
        '嘩好痛呀！未餵到鴨就畀雀仔圍攻！！🐦💨',
      ],
      npcHandAmbushLines: [
        '哎呀！未掉出去就畀雀叼走，仲啄我個頭呀！🐦💢',
        '救命呀！啲雀仔叼我個頭呀！！😵',
        '唔好啄我呀，啲麵包畀你同伴叼走晒啦！🐦',
      ],
    },
    spinner: {
      enterPrompt: '按 E 坐氹氹轉 🎠',
      exitPrompt: '按 E 落嚟',
      spinBtn: '按 R 加速 💨',
      inviteBtn: '叫兔仔嚟玩 (G)',
      fullBtn: '已滿坐',
      inviteLines: [
        '好呀！我嚟坐氹氹轉啦！🎠💨',
        '等埋我！唔好轉住呀！✨',
        '一齊轉圈圈囉～ 🏃💨',
      ],
      speedFast: '越轉越快啦！',
      speedTurbo: '太快啦！！🌀',
      dizzyLabel: '頭暈暈',
      dizzyLines1: [
        '嘩～開始有啲頭暈啦～😵‍💫',
        '轉得好快呀！慢少少～',
        '咦？個天好似轉緊嘅？🌀',
      ],
      dizzyLines2: [
        '唔掂啦！好暈呀呀呀！！😵',
        '救命！我見到好多星星！！⭐',
        '就嚟抓唔實啦！！停呀！！',
      ],
      flingLines: [
        '哇呀呀呀——飛出去啦！！💨',
        '嗚哇！！跌落草地啦！！💫',
        '哎呀～暈到轉晒圈呀！！😵‍💫',
      ],
      npcBoostLines: [
        '嘻嘻！我轉快啲呀！💨',
        '坐穩啦！加速中！！🌀',
        '再快啲再快啲！好好玩呀！✨',
      ],
    },
    balloon: {
      enterPrompt: '按 E 搭熱氣球 🎈',
      exitPrompt: '按 E 落熱氣球',
      waitPadPrompt: '等氣球降落中… 🎈',
      ascendBtn: '按 R 點火升空 🔥',
      descendBtn: '按 R 慢慢降落 🪂',
      recallAllBtn: '召回全部氣球',
      boardAllBtn: '叫兔仔一齊升空 (G)',
      allAboardBtn: '氣球已滿座 🎈',
      heightLabel: '高度',
      phaseDocked: '停泊起降坪',
      phaseAscending: '點火升空中 🔥',
      phaseCruising: '高空漂浮觀光 ✨',
      phaseDescending: '緩緩降落中',
      fieldHint: '兔兔熱氣球場 · 4 個彩色熱氣球 🎈',
      boardLines: [
        '上咗熱氣球吊籃啦！準備升空！🎈✨',
        '哇～個藤籃好穩陣，快啲點火啦！🔥',
        '喺摩天輪隔離搭熱氣球超浪漫呀！🎈',
        '企穩個藤籃邊～一陣飛高高睇全村！🐰🎈',
      ],
      dockedLines: [
        '仲喺起降坪等緊點火～好期待飛上天呀！🎈✨',
        '抬頭望住個七彩大氣球好巨型好靚呀！🌈🎈',
        '繩索扣實晒啦，隨時可以點火升空！🔥🐰',
        '呢個藤籃企喺入面好穩陣好舒服～快啲起飛啦！🎈',
      ],
      launchLines: [
        '點火！！慢慢升上天空啦！🔥🎈',
        '起飛囉～成個兔兔王國越變越細！✨',
        '呼呼～暖笠笠嘅火焰帶我哋飛高高！🔥',
        '離開地面啦！大家捉實藤籃邊一齊升空！🎈🚀',
      ],
      ascendingLines: [
        '呼呼——火焰好暖笠笠，越升越高啦！🔥🎈',
        '哇！起降坪喺腳底越縮越細啦！👀✨',
        '耳仔感受到高空陣風啦～仲升緊高呀！🌬️🐰',
        '就快升到同雲朵一樣高啦！超興奮！☁️🎈',
      ],
      cruiseLines: [
        '喺高空望住摩天輪同全村好靚呀！🎈🎡',
        '微風吹過嚟好舒服，好似喺雲入面漂浮～ ☁️',
        '呢個高度影相一流！成條村一覽無遺！✨',
        '飄喺半空聽住風聲，成隻兔仔都鬆晒～ 🌬️🎈',
        '伸手好似就快掂到白雲咁，好夢幻呀！☁️✨',
      ],
      nightCruiseLines: [
        '夜晚全村啲暖黃色街燈閃令令，喺高空望落去超靚！🌙💡✨',
        '發光嘅熱氣球飄喺星空同北極光下面，夢幻到唔想落去！🌌🎈',
        '抬頭見到滿天星星同極光，低頭見到成條村燈火通明～ ⭐✨',
        '夜晚搭熱氣球吹住晚風，真係全村最浪漫嘅體驗！🌙🎈💛',
      ],
      ferrisViewLines: [
        '嘩！我哋飄到摩天輪隔離啦，同車廂入面啲兔仔揮下手先！🎡👋',
        '從熱氣球望過去，摩天輪個大圈喺半空轉得好壯觀呀！🎡✨',
        '而家竟然飛得仲高過摩天輪個頂添！🎈🎡',
      ],
      villageViewLines: [
        '下面係中央廣場同五間小屋呀！啲兔仔細粒到好似公仔咁！🏡👀',
        '喺高空望落去，成個兔仔王國似足童話繪本一樣～ 📖✨',
        '睇到池塘、教堂同遊樂場全部喺腳底下面呀！⛪🦆🎈',
      ],
      lakeViewLines: [
        '哇！下面係閃閃發光嘅大湖同芬蘭極光玻璃屋呀！🌊❄️✨',
        '從天空望落去，條蜿蜒小河同拱橋好似絲帶咁靚！🌉💧',
        '連巨B屋後面個夜市檔口都望到一清二楚呀！🎯🧋🎈',
      ],
      descendingLines: [
        '熱氣球慢慢降落緊啦～地面越嚟越近！🪂🎈',
        '緩緩飄返落起降坪，好似坐雲朵電梯咁穩陣～ ☁️✨',
        '哎呀就快落返草地啦，頭先高空風景好唔捨得！🎈💛',
      ],
      cloudBlowLines: [
        '嘩！舊雲俾我哋撞到轉晒圈呀！☁️🌀😂',
        '借過借過～熱氣球大爺要過路，啲雲行開啲呀！🎈💨',
        '哈哈！成舊棉花糖雲俾我哋吹飛咗去隔離！☁️😆',
        '咦？頭先舊雲係咪俾我哋吹到變咗扁皮鴨？！☁️🤣',
        '熱氣球自帶超級大風扇，雲朵都要讓路～💨🎈',
        '唔好意思呀雲小姐！撞到你頭都暈埋添～☁️😂',
      ],
      exitLines: [
        '安全降落啦！搭熱氣球好好玩！🎈',
        '落返草地啦～頭先高空風景超正！✨',
        '下次夜晚再上嚟睇點燈熱氣球！🌙🎈',
      ],
      callLines: [
        '等埋我！我都要搭熱氣球升空！🎈💨',
        '熱氣球嘉年華開始啦！衝呀！✨',
        '好呀！一齊飛上天睇兔兔王國！🎈',
      ],
      fireworkSleepyLines: [
        '嘻嘻～放煙花俾氣球上面嘅你哋睇！🎆✨',
        '唔訓覺住啦！幫你哋喺市中心大放煙花！🎇🎈',
        '砰砰砰！空中睇煙花係咪好震撼呢～ 🎆',
        '再放多幾發！熱氣球專用煙花騷！✨🎆',
      ],
      fireworkHelperLines: [
        '氣球飛到市中心啦！下面幫你哋放煙花！🎆🎈',
        '睇住呀！市中心煙花大放送開始！🎇✨',
        '砰！一齊慶祝熱氣球飛過市中心！🎆',
        '超靚煙花送上高空！慢慢欣賞呀！✨🎈',
      ],
      fireworkPrepLines: [
        '咦？{name}在做什麼呢？🤔',
        '{name}喺市中心做緊咩呢？👀',
        '喂，你睇下{name}在做什麼呢？🤔✨',
        '{name}搬個紅箱去中心點做緊咩呀？👀',
      ],
      fireworkThrowLines: [
        '哎呀過唔到去！直接拋煙花盒去中心點發射！🎇🙌',
        '前面俾嘢阻住啦！睇我遠距離拋煙花去市中心！🎆💨',
        '來唔切行過去啦，煙花盒飛去市中心噴啦！🚀🎇',
      ],
      fireworkRiderLines: [
        '哇！！下面市中心係{name}幫我哋放煙花呀！🎆✨',
        '係{name}喺下面放緊煙花！喺熱氣球上面近距離睇超夢幻！🎇🎈',
        '好靚呀！多謝{name}喺下面放成個天空嘅彩色煙花！🎆',
      ],
      fireworkSpectatorLines: [
        '睇下！係{name}幫上面隻熱氣球放煙花呀！🎆🎈',
        '原來係{name}喺市中心放緊煙花！好靚呀！🎇✨',
        '快啲睇！係{name}幫熱氣球放緊煙花呀！🎆💕',
      ],
    },
    ferris: {
      enterPrompt: '按 E 坐摩天輪 🎡',
      exitPrompt: '按 E 落摩天輪',
      speedNormalBtn: '速度：悠閒 (R)',
      speedFastBtn: '速度：快速 💨 (R)',
      speedTurboBtn: '速度：高速極旋 🌀 (R)',
      speedPausedBtn: '速度：暫停觀景 (R)',
      boardOneBtn: '一隻一隻叫上去 (N)',
      boardPairBtn: '兩隻兩隻叫上去 (J)',
      boardAllBtn: '叫全部兔仔順序上 (G)',
      boardingBtn: '順序排隊上車中',
      allAboardBtn: '全員已上摩天輪 ✨',
      unloadAllBtn: '叫兔仔全部落嚟',
      heightLabel: '高度',
      dizzyLabel: '頭暈暈',
      queueStatus: '排隊中',
      callLines: [
        '好呀！排隊坐摩天輪啦！🎡',
        '等埋我！我跟喺後面排隊！✨',
        '兔兔之眼！順序上車囉～ 🐾',
        '排好隊一個跟一個上！🎡💨',
      ],
      pairCallLines: [
        '我哋兩隻一齊坐同一卡啦！🎡💕',
        '拍住上摩天輪！一齊睇風景～ ✨🐾',
        '兩隻坐一卡最開心啦！出發！🎡',
      ],
      selfRideLines: [
        '自己行過嚟坐轉摩天輪先～ 🎡✨',
        '想上去兔兔之眼睇下風景呀！🌟',
        '唔知上面涼唔涼爽呢～去坐一轉！🐾',
      ],
      boardLines: [
        '到我上車啦！開放車廂好靚呀！✨',
        '入到嚟啦！要升空囉～ 🎡',
        '好期待睇成個兔兔王國嘅風景！🌟',
        '坐穩啦！出發升空！🚀🎡',
      ],
      rideLines: [
        '嘩！上面睇到成個兔兔王國呀！🌟',
        '停車場啲車變到好細架呀！🚗✨',
        '門牌256大屋就喺隔離咋！🏢',
        '好似真係去咗倫敦坐 London Eye 咁！🎡',
        '微風吹過，喺高空睇風景好治癒呀～ ☁️',
      ],
      dizzyLines1: [
        '嘩！！摩天輪點解轉得咁快㗎？！😵‍💫',
        '喂喂喂～唔係觀光摩天輪嚟嘅咩？！🌀',
        '開始頭暈啦～轉慢啲呀！！💫',
      ],
      dizzyLines2: [
        '救命呀！！變咗風火輪啦！！🌀😵‍💫',
        '天同地掉轉晒啦～我隻耳仔飛緊！！💫',
        '暈到睇見好多粒星星呀！！⭐⭐⭐',
      ],
      exitLines: [
        '坐完摩天輪好開心呀！下次再坐！🎡',
        '落地啦～上面啲風景真係無得頂！✨',
      ],
      proposeBtn: '求婚 💍 (M)',
      proposeWaitingBtn: '等蠢蠢嚟一齊上… 💍',
      proposeRisingBtn: '準備上頂求婚… 💍✨',
      proposeSuccessBtn: '蠢蠢答應咗！💖💍',
      proposeStatusWaiting: '大B喺摩天輪下等緊蠢蠢一齊上 💍',
      proposeStatusRising: '等上到最高點就拎戒指出嚟… 💍✨',
      proposeStatusAccepted: '求婚成功！蠢蠢答應咗大B！💖💍',
      proposeStageTag: 'SPECIAL EVENT · 人生大關卡',
      proposeStageTitle: '命運的摩天輪',
      proposeIntroNarrator: '旁白',
      proposeIntroLines: [
        { speaker: 'narrator', text: '這是大B一生中其中重要的一日。' },
        { speaker: 'narrator', text: '微風輕輕吹過兔兔之眼摩天輪，大B深吸一口氣，悄悄握緊口袋裡準備已久的戒指……' },
        { speaker: 'bigB', text: '深呼吸……唔好緊張！快啲叫蠢蠢嚟一齊上摩天輪啦！💍' },
      ],
      proposeIntroHint: '點擊 / 空白鍵 繼續 ▾',
      proposeIntroSkip: '略過 (Esc)',
      proposeBigBBoardLine: '蠢蠢嚟咗啦！我哋一齊上摩天輪！🎡💖',
      proposeCallBigBLine: '蠢蠢！快啲過嚟同我坐摩天輪呀！我有好重要嘅嘢想同你講… 💍',
      proposeChunChunComeLine: '大B叫我呀？嚟緊嚟緊～我即刻跑過嚟！🐾✨',
      proposeChunChunHopInLine: '跳上嚟啦！好險好險～同大B一齊坐摩天輪！🎡💖',
      proposeTopAskLine: '蠢蠢… 上到最高點啦！你願意嫁俾我嗎？💍💖',
      proposeTopYesLine: '願意呀！！大B我願意！！好感動呀嗚嗚～ 💖💍✨',
      proposeTopBigBHappyLine: '太好啦！！蠢蠢答應咗我求婚啦！！🥰💍',
      proposeTopPromiseLine: '隻戒指好閃呀～我一世都唔會唔記得今日！💍✨',
      proposeBottomForgetLines: [
        '咦？落地啦？……等等，頭先喺上面發生咗咩事？我好似唔記得咗？🤔❓',
        '到咗底啦！……咦，我哋頭先喺上面講過咩嚟㗎？完全唔記得咗添～ 🐰❓',
        '落地啦～點解大B塊面咁紅嘅？頭先上面發生過咩事呀？🤔💭',
      ],
      proposeBottomBigBShockLine: '吓？！唔係呀嘛蠢蠢！！你頭先先喺上面答應咗我求婚㗎喎！！😱💍💦',
      proposeBottomChunChunLeaveLine: '哈哈唔緊要啦～有啲肚餓，我去行下搵嘢食先！🐾',
    },
    bandShow: {
      startBtn: '相葉雅兔 Band Show 🎸 (B)',
      stopBtn: '結束 Band Show ⏹️ (B)',
      idleHint: '按下擂台側台按鍵，召喚相葉雅兔開 Live Band Show！💚🎤',
      liveHint: '🎸 相葉雅兔 Live Band Show 進行中！一齊舉起綠色手燈！！💚✨',
      aibaIsPlayerHint: '哈哈我而家就係你操作緊呀！換另一隻兔仔再撳掣睇我開 Show 啦～ 🎸💚',
      entranceLines: [
        '收到召喚！！相葉ちゃん即刻上台開 Band Show！！🎸💚🔥',
        '各位等陣！我拎埋結他衝上擂台側台！！🎤✨',
        'Music Start 準備好未？！相葉雅兔 Live 即刻開始！！🎶💚',
      ],
      stageLyrics: [
        '各位兔兔王國嘅朋友！！今晚一齊 Rock 爆全場！！🎸💚🔥',
        '1、2、3、GO！！舉高你哋嘅綠色應援手燈！！✨🎤',
        '♪ A・RA・SHI～ 兔兔王國最閃亮嘅夜空～ ♪ 🎶🌟',
        '後面擂台嘅朋友都一齊跳起佢！！Put your paws up！！🐾🔥',
        '呢段結他 Solo 送俾全場每一位粉絲！！🎸⚡💚',
        'Encore！！大家嘅歡呼聲我全部都聽到晒呀！！💖🎤',
      ],
      finaleLines: [
        '多謝大家！！今晚真係超開心！！下次再一齊夾 Band 呀！！💚🙇‍♂️✨',
        'Thank you Rabbit Kingdom！！相葉ちゃん愛你哋呀！！🎸💖🌟',
      ],
      audienceCheers: [
        '相葉ちゃん好型呀！！💚🎸✨',
        'Encore！！Encore！！再唱多首！！🔥🎤',
        '綠色手燈海超靚呀！！💚🌟',
        '結他 Solo 彈到好正呀！！🤘🎶',
        'Wooo!! Rock on 相葉雅兔！！🎉💚',
      ],
    },
    dojoRaid: {
      triggerBtn: '有人踢館 🥋 (E)',
      statusHint: '擂台風雲再起！按下觀看電影故事 🎬',
      stageTag: 'SPECIAL EVENT · 大場面過關',
      stageTitle: '臭腳門踢館大決戰',
      continueHint: '點擊 / 空白鍵 繼續 ▾',
      skipBtn: '略過 (Esc)',
      speakerNames: {
        narrator: '旁白',
        blackDog: '臭腳門·黑狗',
        whiteDog: '臭腳門·白狗',
        barnaby: '巨B',
        thickFoot: '粗腳門弟子·兔真',
        sleepyTraitor: '兔奸·訓覺兔',
        thickFootTwin: '啡色粗腳兔',
      },
      storyLines: [
        {
          speaker: 'narrator',
          text: '擂台戰鼓驟響！訓覺兔竟然做起「兔奸」，鬼鬼祟祟由台下帶住臭腳門黑白雙犬一步步走上高台踢館，全村兔仔陸續從四方八面行過嚟圍觀！',
        },
        {
          speaker: 'whiteDog',
          text: '哼！睇清楚我身側提住呢塊牌匾——「兔村病夫」！粗腳門班縮頭兔，夠膽就企出嚟應戰！',
        },
        {
          speaker: 'blackDog',
          text: '我係臭腳門主將黑狗！今日白狗負責提牌、訓覺兔幫我睇位，我一隻狗打晒你哋成條村！邊個唔服就上擂台食我臭腳神功！',
        },
        {
          speaker: 'barnaby',
          text: '本來完全唔關我事……但係為咗維持兔兔王國嘅秩序，我巨B絕對唔容許有人喺度搞事！上擂台迎戰！',
        },
        {
          speaker: 'narrator',
          text: '點知黑狗連手都未出，單靠陣百年臭腳氣已經攻埋嚟——巨B未被打就掩住個鼻當場被臭低！大B同大B 2號即刻抬住長擔架衝上台，將巨B一路抬到老遠頭都唔回！',
        },
        {
          speaker: 'thickFoot',
          text: '放開巨B！！我係粗腳門弟子・兔真！（帥氣一掃鼻尖）臭腳門同我哋粗腳門嘅恩怨，唔准搞無辜村民！黑狗，等我上台會一會你！',
        },
        {
          speaker: 'thickFoot',
          text: '唔好！黑狗陣臭腳味實在太攻鼻，我一邊掩鼻一邊打完全分晒心……一開始竟然唔夠佢打！！',
        },
        {
          speaker: 'thickFootTwin',
          text: '兔真！接住我拋過嚟呢朵鮮花呀！！塞住個鼻隔走陣臭味，你就可以專心使出粗腳門真功夫打低佢啦！！🌸',
        },
        {
          speaker: 'blackDog',
          text: '隨處採摘野生花卉，可恥！！😠🌸 就算你鼻哥插住朵花，我黑狗都唔會輸俾你——嚟呀，接招！！',
        },
        {
          speaker: 'blackDog',
          text: '唔好啦我節節敗退處於下風啦！！住手！你們不要再打了啦！要打，去排舞室打！！💃😱',
        },
        {
          speaker: 'thickFoot',
          text: '呀——打！！花香護體百臭不侵，食我最後一記「破臭無影飛腳」——一腳踢你飛出兔兔王國！！💥',
        },
        {
          speaker: 'thickFoot',
          text: '呀——打！！記住啦，「兔村兔唔係兔村病夫！！」——凌空飛腳上高台，一腳將牌匾踢成木屑！！💥',
        },
        {
          speaker: 'narrator',
          text: '大場面過關！！白狗同訓覺兔嚇到急急腳跑落樓梯——白狗逃出城外消失無蹤，訓覺兔逃入城內，兔真鼻插鮮花帥氣掃鼻傲立擂台，全村歡呼慶祝！🎉🥋',
        },
      ],
      bubbles: {
        sleepyLead: '嘿嘿～臭腳門大哥請上台！呢邊請！😏🐾',
        sleepyDanceStudio: '住手！不要打了啦！要打，去排舞室打！！💃😱',
        sleepyFlee: '大鑊啦！走為上著呀！！🏃💦',
        blackArrival: '臭腳門殺到！多謝訓覺兔帶路！🐾💨',
        whiteArrival: '快啲睇下我哋帶咗咩牌匾嚟！😏',
        twinAlert: '唔好啦！訓覺兔做兔奸帶臭腳門啲狗上台呀！！😱',
        whitePlaque: '「兔村病夫」喺度！哈哈哈！🪧',
        blackTaunt: '上擂台啦！感受下臭腳神功！💨',
        barnabyBrave: '為咗兔國秩序，我巨B頂住先！💪',
        blackStinkAttack: '哈哈！未出招你已經聞到我陣臭腳味啦？🤢💨',
        barnabyKO: '未打已經臭到頂唔順…捂住鼻都暈啦……🤢😵',
        bigBCarry: '頂住呀巨B！大B 2號拎擔架幫手抬佢出場！🚑💦',
        bigB2Carry: '擔架到！一二三起！抬巨B落台抖下！💪',
        heroEnter: '粗腳門弟子・兔真在此！唔准蝦巨B！！🔥',
        twinCheer: '兔真上呀！！踢爆佢哋塊牌！！🥋',
        heroSmash: '呀——打！！兔村兔唔係兔村病夫！！💥',
        whiteShocked: '呀！！塊牌碎晒啦！！😱',
        heroStruggle: '唔得呀…太臭分晒心，唔夠打！！🤢💦',
        twinTossFlower: '接住鮮花！塞住個鼻專心打佢！！🌸✨',
        heroFlower: '收到！鮮花插鼻好香，依家專心收你皮！🌸🔥',
        blackFlowerScold: '隨處採摘野生花卉，可恥！！😠🌸',
        heroKiai1: '呀呀呀呀——！！🥋🔥',
        heroKiai2: '阿打——呀！！💥',
        heroKiai3: '呀呀呀——睇招！！⚡',
        heroFinish: '呀——打！！破臭無影飛腳！！💥🔥',
        blackKO: '嗚呀——我被踢飛出城市啦！！💫🚀',
        heroVictory: '記住啦！兔村兔唔係兔村病夫！🏆🌸',
        barnabyRecover: '咳咳…多謝大B同大B 2號抬我落台…粗腳兔好嘢！👏',
        blackFlee: '撤退撤退！！今次輸得好慘呀！🏃💨',
        whiteFlee: '黑狗飛走咗啦！！我都快啲逃出城呀！！😱🏃',
      },
      crowdArriveLines: [
        '有人踢館呀！！快啲去擂台睇！🏃',
        '係臭腳門啲狗呀！😱',
        '嘩！全村都跑過嚟啦！👀',
        '佢哋拎住「兔村病夫」呀！😠',
      ],
      crowdGaspLines: [
        '呀！！巨B俾佢臭暈咗啦！！😱',
        '好臭呀隔咁遠都聞到！🤢',
        '巨B撐住呀！！💦',
      ],
      crowdFlowerGuiltLines: [
        '亂摘花卉好似有啲唔好……😅🌸',
        '花王好俾心機種啲花㗎，唉……🥀',
        '雖然好型，但唔好亂摘花呀～💦',
        '花王睇到實心痛死，唉… 😮‍💨🌷',
        '支持兔真！但下次唔好再摘花啦 😅',
      ],
      crowdCheerLines: [
        '粗腳兔好嘢！！踢得好！！🎉',
        '塊牌碎晒啦！！超型呀！！🔥',
        '插花落鼻好醒目呀哈哈！🌸',
        '打低黑狗啦！！萬歲！！🏆',
      ],
    },
    swing: {
      enterPrompt: '按 E 坐上千秋 🌤️',
      exitPrompt: '按 E 落千秋',
      pushBtnPrefix: '按 R / P 推',
      pushBtnSuffix: ' 💨',
      pushBtnGeneric: '按 R / P 推千秋 💨',
      inviteBtn: '叫兔仔嚟玩 (G)',
      fullBtn: '已滿坐',
      inviteLines: [
        '嚟緊啦！一齊盪千秋！🌤️💨',
        '好呀！記住推高啲呀！✨',
        '我最鍾意玩千秋㗎！🏃💨',
      ],
      swingingHint: '盪千秋中～ 🌤️',
      higherStatus: '越盪越高啦！',
      almostLoopStatus: '就嚟360°反轉啦！！',
      loopStatus: '360° 旋轉中！！🌀',
      pushLines: [
        '哇～推得更高呀！！✨',
        '好爽呀！再推大力啲！💨',
        '嘩！！飛到好高啦！！',
        '好刺激呀哈哈哈哈！',
      ],
      loopLines: [
        '哇呀呀呀——360° 轉緊圈呀！！🌀',
        '救命呀我倒轉咗啦！！🤯',
        '世界上下反轉啦！！好好玩呀！！✨',
        '呼哇！！360度大迴環！！🌪️',
      ],
      npcPusherLines: [
        '捉實呀！我推你上天啦！💨',
        '一、二、三——推到360度轉！！🌀',
        '坐穩呀！要加速推你啦！😆',
      ],
    },
    plazaBench: {
      sitPrompt: '按 E 坐木凳 🪑',
      standPrompt: '按 E 起身',
      sleepPrompt: '按 E 瞓喺木凳 💤',
      wakePrompt: '按 E 起身 ☀️',
      inviteBtn: '叫兔仔一齊坐 (G)',
      fullBtn: '已滿坐',
      sittingHint: '喺廣場木凳吹下風唞下～ 🌤️',
      sleepingStatus: '訓覺兔喺廣場木凳瞓得好甜… 💤',
      sleepyOccupiedHint: '訓覺兔佔晒成張木凳瞓緊覺… 按 E 叫醒佢 💤',
      sitLines: [
        '坐低唞下，廣場好舒服呀～ 🌤️',
        '喺木凳度曬下太陽吹下風～ ☀️',
        '睇住大家喺廣場行嚟行去好寫意～ 🪑✨',
        '坐一陣先，唔使趕～ 💛',
      ],
      sleepLines: [
        '陽光暖笠笠…呢張木凳啱晒瞓晏覺… 💤',
        '呼…呼…廣場張木凳好舒服呀… 😴✨',
        '淨係瞓五分鐘啫…真係五分鐘… 💤',
        'Zzz… 夢見好多軟綿綿雲朵同紅蘿蔔… ☁️💤',
      ],
      wakeUpLines: [
        '唔…畀我再瞓多五分鐘啦～ 😪',
        '吓？天光啦？我明明先剛瞓低… 💤',
        '好啦好啦…讓返個位畀你坐啦～ 🥱',
      ],
      inviteLines: [
        '好呀！過嚟一齊坐木凳傾下偈！🪑✨',
        '嚟緊啦！一齊喺廣場唞下！🌤️💨',
        '等我呀！我都想坐低曬太陽～ ☀️',
      ],
    },
    auroraBed: {
      liePrompt: '按 E 躺下看北極光 🌌',
      standPrompt: '按 E 起身 ✨',
      watchingStatus: '望住星空同北極光好浪漫呀～ 🌌💚💜',
      watchLines: [
        '嘩！天上面真係有北極光呀！好靚呀～ 🌌✨',
        '瞓喺玻璃屋望住北極光跳舞，好夢幻呀～ 💚💜',
        '呢度睇北極光完全無遮擋，好似喺芬蘭咁呀～ ❄️🌌',
      ],
    },
    seesaw: {
      enterPrompt: '按 E 坐上搖搖板 ⚖️',
      exitPrompt: '按 E 落搖搖板',
      pumpBtn: '按 R / Space 加力 💨',
      giantPumpBtn: '按 R / Space 巨B重壓彈飛 💥',
      inviteBtn: '叫兔仔嚟玩 (G)',
      fullBtn: '已滿坐',
      inviteLines: [
        '好呀！我嚟同你玩搖搖板！⚖️💨',
        '嚟緊啦！唔好彈飛我呀！😆',
        '一齊一上一下囉～ 🏃💨',
      ],
      ridingHint: '一上一下搖緊～ ⚖️',
      fasterStatus: '越搖越快啦！💨',
      maxRockStatus: '全速搖擺中！！✨',
      giantWaitHint: '等隻兔仔坐對面，巨B就可以彈佢飛天！',
      giantReadyHint: '連按加力可以彈起對面！💥',
      giantBounceStatus: '巨B蓄力中！越按彈得越高！🚀',
      giantMegaStatus: '超級巨B彈射！！直衝雲霄！！🌟',
      bounceLines: [
        '哇呀！！彈起咗呀！！😆',
        '巨B你好大力呀！！💨',
        '哎呀呀～飛上半空啦！！✨',
        '呼哇！！差啲坐唔穩呀！😂',
      ],
      megaBounceLines: [
        '救命呀——巨B彈到我上太空啦！！🚀',
        '哇呀呀呀呀！！好高呀但好好玩！！🤯',
        '我見到成個兔兔王國呀！！🌟',
        '巨B收掣呀！！我要變成兔兔火箭啦！！💥',
      ],
      npcPumpLines: [
        '嘿咻！我加力啦！💨',
        '到我發力啦！一上一下！😆',
        '加速搖搖板！！⚖️✨',
      ],
    },
    car: {
      enterPrompt: '按 E 上車兜風 🚗',
      exitPrompt: '按 E 落車',
      drivingHint: 'WASD 駕駛 · Shift 加速 · Space 響咹跳 📣',
      honkText: '咇咇！兔兔車嚟啦！📣',
      lamboEnterPrompt: '按 E 駕開蓬林寶 🏎️',
      lamboExitPrompt: '按 E 落林寶 🏎️',
      lamboDrivingHint: 'WASD 駕駛 · Shift 渦輪加速 · Space 響咹跳 🏎️',
      lamboHonkText: '轟轟！開蓬林寶超跑出動！🏎️✨',
      npcDriveLines: [
        '咇咇！我揸車兜風啦！🚗',
        '讓路讓路！兔兔老司機！',
        '鮮藍 Aygo 天窗吹風好爽呀～💨',
        '邊隻兔想搭順風車？',
        '冇車牌照樣揸得咁穩！😂',
        '秋名山兔神出動！！🏎️',
        '雙手揸實軚盤，耳仔向後飛！',
        '呢架車係咪免油費㗎？',
      ],
      recklessDriveLines: [
        'zZz… 哎呀恰眼瞓衝咗入市中心啦！！🚗💨',
        '讓開讓開！我煞唔切掣呀！！😱📣',
        '馬路太遠啦，直接抄捷徑穿過廣場！😈',
        '點解市中心咁多兔仔行緊路嘅？！咇咇！！',
        '唔好意思！我冇睇路牌～直衝廣場！😂',
        '兔兔狂飆市中心！大家快啲跳起避開！！💥',
      ],
      valetReturnLines: [
        '邊隻兔亂泊車呀？大B幫你揸返停車場！🅿️',
        '整理停車場交俾大B啦～泊返好先！🚗🅿️',
        '架車泊到咁遠，大B幫手泊返入格仔！✨',
        '村莊泊車專員大B出動！返停車場囉～🅿️',
      ],
      valetParkedLines: [
        '搞掂！泊返入停車場格仔啦！✨🅿️',
        '整整齊齊，完美泊車！👍🅿️',
        '下次記得泊返停車場呀大家～❤️',
      ],
    },
    lampRepair: {
      dispatchLines: [
        '又有燈柱被撞斷啦？大B去整返好佢！🔧',
        '村莊維修專員大B出動！去駁返盞燈柱先～🛠️',
        '邊架車咁唔小心撞斷燈柱呀？等大B幫手修！💡',
        '拎好士巴拿，大B去巡查修理燈柱囉！🔧✨',
      ],
      fixingLines: [
        '叮叮噹噹～擰緊啲螺絲先！🔧✨',
        '駁好啲電線，再扶返直佢…唔好急！🛠️',
        '大B出品，必屬佳品！就嚟整好啦～💡',
      ],
      doneLines: [
        '搞掂！盞燈柱企返直啦！💡✨',
        '完美修復！今晚又可以照亮兔兔王國啦～🌟',
        '大家揸車記得小心啲唔好再撞啦！👍🔧',
      ],
      byRabbit: {
        clover: {
          dispatchLines: [
            '燈柱又斷咗？細細隻木咀兔都嚟幫手修！🔧😐',
            '木咀維修小隊出動！對腳短啲都行過去整返好！🛠️',
            '雖然我木咀，但我整燈柱好叻㗎！💡',
            '拎起士巴拿，等木咀兔幫大B分擔下～🔧✨',
          ],
          fixingLines: [
            '趷高腳尖擰緊粒螺絲…唔好郁呀！🔧😐',
            '細細力咁駁返好條線先…（專心木咀樣）🛠️',
            '木咀兔出品，一樣穩陣！就嚟搞掂～💡',
          ],
          doneLines: [
            '木咀式完美修復！盞燈柱企返直啦！😐✨',
            '搞掂！細粒兔兔都一樣幫到手㗎！💡🌟',
            '以後揸車睇路呀，唔好再撞斷盞燈啦！👍🔧',
          ],
        },
        peachy: {
          dispatchLines: [
            '大B 2 號嚟幫手修燈柱啦！認住粉紅帽呀～🔧🎀',
            '大B做唔晒？大B 2 號即刻拎士巴拿支援！🛠️',
            '有燈柱撞斷咗？睇我大B 2 號顯身手！💡✨',
            '戴住粉紅兔帽做維修，雙重可愛又專業！🔧🎀',
          ],
          fixingLines: [
            '叮叮噹噹～大B 2 號擰螺絲一樣咁快手！🔧✨',
            '小心啲唔好勾到我粒粉紅波波…駁好啲線先！🛠️',
            '大B 2 號出品，保證同正版一樣咁靚！💡🎀',
          ],
          doneLines: [
            '大B 2 號任務完成！盞燈柱閃令令啦！💡🎀',
            '搞掂晒！唔好認錯係大B整，今次係大B 2 號呀！✨🌟',
            '修好啦～大家揸車記得小心啲燈柱呀！👍🔧',
          ],
        },
      },
    },
    boatReturn: {
      dispatchLines: [
        '有隻小艇亂放咗喺出面？大B去划返佢返原位先！🚣',
        '邊個划完艇冇泊返好呀？等大B去收返佢返位～🚤✨',
        '得閒巡河見到隻艇漂咗出嚟，大B去送佢返屋企！🌊',
      ],
      rowingLines: [
        '一二、一二～划返隻艇返原位先！🚣✨',
        '順住水流慢慢划返去泊好佢～🌊',
        '大B水上快遞，準備泊返好隻艇啦！🚤',
      ],
      doneLines: [
        '泊返好啦！大家下次記得放返好隻艇呀～🚣✨',
        '搞掂！隻艇乖乖返到原本個位啦！🌟',
        '水上整理完成！隨時可以再嚟划船～💧',
      ],
      byRabbit: {
        clover: {
          dispatchLines: [
            '隻艇又俾人亂放咗？木咀兔得閒去划返佢返位…🚣😐',
            '細細隻木咀兔出動收艇！唔好亂泊喺河邊呀～🌊',
            '見到有隻艇走失咗，等木咀兔送佢返原位先！😐✨',
          ],
          rowingLines: [
            '細細力划槳…一二、一二…（專心木咀樣）🚣😐',
            '雖然手仔短啲，划艇返原位都冇問題！🌊',
            '順住條河慢慢送隻艇返去先～😐✨',
          ],
          doneLines: [
            '木咀式完美泊船！返到原本個位啦！😐✨',
            '搞掂！隻艇整整齊齊泊返好～🚣🌟',
            '下次划完記得泊好啲呀，唔係又要木咀兔收尾！😐💧',
          ],
        },
        peachy: {
          dispatchLines: [
            '大B 2 號見到有隻艇亂放咗！等我去划返佢返原位～🚣🎀',
            '水上整理時間！大B 2 號幫手送隻艇返屋企！✨🌊',
            '邊個泊到隻艇咁遠呀？睇大B 2 號去接佢返嚟！🚤🎀',
          ],
          rowingLines: [
            '一二、一二～粉紅帽船長大B 2 號送艇返原位！🚣🎀',
            '划呀划～好快就返到原本個泊位啦！🌊✨',
            '大B 2 號划船一樣咁穩陣！就嚟到啦～🚤',
          ],
          doneLines: [
            '大B 2 號泊船任務完成！靚靚返到原位啦！🚣🎀',
            '搞掂晒！今次係大B 2 號幫手收返隻艇㗎～✨🌟',
            '停好啦～大家玩完船記得放返好呀！💧🎀',
          ],
        },
      },
    },
    bbqReplace: {
      dispatchLines: [
        'BBQ爐啲火燒到咁大，上面啲嘢燶晒啦…等木咀兔拎過批新嘅去換！🔥😐',
        '聞到陣燶味！木咀兔拎盤新鮮粟米同腸仔過去換先～🌽🌭',
        '又燒燶咗？細細隻木咀兔出動換過啲新鮮BBQ食材！😐✨',
        '黑麻麻點食呀…等木咀兔行過去幫大家換過批新嘅！🔥🥕',
      ],
      replacingLines: [
        '夾走啲燶晒嘅腸仔同粟米…換返新鮮嘅上去！（專心木咀樣）🥢😐',
        '呼～唔好燙親手仔…擺返啲靚粟米同紅蘿蔔上去先！🌽🥕',
        '燶嘢清走，新鮮腸仔就位！木咀兔好快手㗎～🌭✨',
      ],
      doneLines: [
        '搞掂！換晒新鮮食材啦，大家今次睇實啲火呀！😐✨',
        '木咀兔完美換貨！香噴噴又可以繼續BBQ啦～🌽🌭',
        '新鮮粟米、腸仔、紅蘿蔔就位！唔好再燒到咁大火呀！🔥👍',
      ],
    },
    christmasStall: {
      noelShockLines: [
        '呀呀呀！！我個聖誕攤檔呀！！😭💦',
        '邊個車手咁衰撞散晒我啲貨！！😱💦',
        '唔好呀！！我啲聖誕禮物飛晒出嚟啦！！😭🎁',
      ],
      noelTidyLines: [
        '呼…呼…執到成頭大汗…💦',
        '件件都要執返好，好慘呀我…😭💦',
        '仲有咁多件…唔好再搞亂呀！😵‍💫💦',
        '汗流浹背…今年聖誕點開檔呀…💦🎄',
      ],
      noelScoldWillowLines: [
        '蠢蠢！！你唔好再幫倒忙啦！！😭💦',
        '哎呀蠢蠢！我啱啱先執好嗰件呀！！😫💦',
      ],
      noelScoldBluebellLines: [
        '喂！！訓覺兔唔好偷我啲禮物呀！！🤬💦',
        '賊呀！！訓覺兔放返低份禮物呀！！😭🎁',
      ],
      noelDoneLines: [
        '終於執返好晒…多謝大B！！😭❤️',
        '呼～抹一抹汗！好彩有大B幫手…🎄✨',
      ],
      willowArriveLines: [
        '聖誕兔唔使驚！蠢蠢嚟幫手！💪✨',
        '交畀我啦！我最擅長執嘢！😆',
      ],
      willowDropLines: [
        '哎呀！跣親！唔好意思呀～💦',
        '咦？點解放上去反而跌多兩件落嚟？😅',
        '好似…越幫越亂添…我再試一次！🤪',
        '啪嗒！咦點解飛走咗嘅？！😱',
      ],
      willowGiveUpLines: [
        '呃…我好似企埋一邊打氣好啲…😅',
        '加油呀聖誕兔！我唔敢再掂啦～💦',
      ],
      bluebellSneakLines: [
        '嘿嘿…趁亂順手牽羊…🤫🎁',
        '呢份聖誕禮物好似寫住我個名…👀',
      ],
      bluebellStealLines: [
        '得手！多謝聖誕兔～💨🎁',
        '冇人見到我呀嘛…嘿嘿！🤫',
        '借份禮物返去墊頭瞓覺先～🎁😴',
      ],
      bluebellStashLines: [
        '收埋喺度先，真係好運～😏🎁',
        '哎呀有少少重，放低抖下先～🤭',
      ],
      bluebellCaughtLines: [
        '呀！！木咀兔好惡呀！！放低啦放低啦！！😱💨',
        '被捉到啦！！走先走先～🏃💨',
        '我…我只係幫手睇住咋！！拜拜！！😭💨',
      ],
      bluebellRetryLines: [
        '佢哋好似唔記得我啦…再試多次先！🤫🎁',
        '嘿嘿，我又返嚟啦～今次一定唔會被捉到！👀',
        '應該安全喇掛…趁機再偷多份！🤭🎁',
      ],
      cloverChaseLines: [
        '喂！訓覺兔你企喺度！！唔准偷嘢！！😠💨',
        '木咀兔捉賊出動！！放低份禮物！！🚨',
        '好大膽！竟敢趁亂偷聖誕禮物！！😤',
      ],
      cloverCatchLines: [
        '捉到正！！訓覺兔竟敢趁火打劫！！😠👉',
        '唔准走！即刻放低份聖誕禮物！！🚨',
        '畀木咀兔捉到你偷嘢啦！曳曳！！😤',
      ],
      cloverCallChiefLines: [
        '吊頸兔村長！我捉到訓覺兔偷聖誕禮物啦，快啲拉佢返村長室訓話！！🚨🏛️',
        '村長快啲嚟呀！訓覺兔趁亂偷禮物人贓並獲！！😠📋',
      ],
      cloverDoneLines: [
        '正義必勝！啲禮物返嚟啦～✨',
        '哼，下次再偷嘢照捉！😤✨',
      ],
      mapleScoldLines: [
        '訓覺兔！你點可以趁人哋慘緊偷嘢㗎！！😠💢',
        '醜唔醜㗎訓覺兔！快啲放返低啲聖誕禮物！！😤👉',
        '木咀兔捉得好！訓覺兔你真係好曳呀！！😠',
        '聖誕兔執到咁辛苦你仲喺度偷禮物？！過分！！🤬',
      ],
      mapleCallChiefLines: [
        '吊頸兔村長快啲捉住佢！偷聖誕禮物一定要罰抄村規！！😤🏛️',
        '捉到你啦訓覺兔！等村長同你好好講道理啦！！😠📋',
      ],
      mapleDoneLines: [
        '哼，走得咁快！下次唔准再偷嘢呀！！😤',
        '真係激死我！好彩啲禮物冇被佢偷走～😮‍💨',
      ],
      heartieArriveLines: [
        '嘩，咁大單嘢！大B即刻嚟幫手！🔧✨',
        '聖誕兔唔使慌，交畀我同你一齊執！💪',
      ],
      heartieHelpLines: [
        '撐返起個檔口先！搞掂！🛠️✨',
        '穩陣晒！呢個位我幫你鎖實佢～🔧',
        '一件接一件，好快就回復原狀！👍',
        '呢啲重嘢交畀大B搬啦！💪✨',
      ],
      heartieDoneLines: [
        '大功告成！靚返晒啦聖誕兔！🎄✨',
        '搞掂晒！下次見到車衝埋嚟記得閃呀～👍❤️',
      ],
      barnabyArriveLines: [
        '聖誕兔唔使驚！巨B過嚟幫你搬重嘢！🐻‍❄️💪',
        '咁大塊帳篷交畀巨B抬啦！慢慢嚟～✨',
      ],
      barnabyHelpLines: [
        '嘿咻…嘿咻…呢塊真係有啲重喎！💪💦',
        '穩穩陣陣搬返去，唔使急～🐾',
        '巨B大力士出動！一步一步行返去！✨',
        '呼…放返好呢件先，就快搞掂！👍',
      ],
      barnabyDoneLines: [
        '終於抬完晒！個攤檔又企返穩啦～🎄✨',
        '大家都辛苦晒！巨B要抖下先～😌❤️',
      ],
      velvetWatchLines: [
        '……（吸一口煙）好精彩。🚬',
        '唔關我事，我只係路過睇戲。🚬😎',
        '蠢蠢，你啱啱又整跌多件。🚬',
        '辛苦晒啦聖誕兔，慢慢執唔使急～💨',
        '呢度啲混亂氣息真係濃。（吐煙）🚬',
        '訓覺兔偷嘢都幾熟手喎…🚬',
      ],
      velvetDoneLines: [
        '執完啦？散場，走先。🚬',
        '唔錯嘅表演，下次再睇。🚬',
      ],
    },
    redCarpetCatwalk: {
      modelLines: {
        chloe: [
          'Say my name! 呢條紅地毯係我嘅伸展台！😎✨',
          '閃光燈準備好未？Say my name 行騷啦！📸💅',
          '結B前面段紅地毯最啱我行 Catwalk！Say my name! ✨',
        ],
        velvet: [
          '小黑裙行紅地毯，全場最型🖤✨',
          '高冷台步，低調又搶鏡～🖤📸',
          '呢條紅地毯加長咗，梗係要行返轉！🖤💃',
        ],
        poppy: [
          '睇我個兔頭手袋配紅地毯幾襯！👜✨',
          '拎住至愛手袋行 Catwalk，時尚滿分！💅👜',
          '手袋一甩，紅地毯焦點即刻喺我度～📸✨',
        ],
        plum: [
          '白雪雪配紅地毯，仙氣爆燈～🤍✨',
          '轉個圈～白雪雪兔都要行時裝騷！🌸💃',
          '純白兔配鮮紅地毯，影出嚟實超靚！📸🤍',
        ],
        maple: [
          '復古花裙登場！影靚啲呀～🌺✨',
          '紅地毯配花裙，氣質全開！💐💃',
          '限量花裙梗係要喺紅地毯轉個大圈啦～✨🌸',
        ],
      },
      brideScoldLines: [
        '喂！！呢度係我結婚紅地毯！你哋咪再搶鏡啦！！😠💍',
        '哈囉？！今日新娘係婚B呀，唔好喺度行 Catwalk 搶我風頭！！🤬💐',
        '夠鐘落台啦！邊個准你哋喺結B前面搶鏡㗎！！😤👰',
        '喂喂喂！唔准喺我紅地毯行騷搶我鏡頭呀！！💢📸',
      ],
      modelReplyToBrideLines: [
        '哎呀借行一陣咋嘛婚B～😜✨',
        '我哋幫你暖場啫～唔好嬲啦！💃💨',
        '條紅地毯咁長唔行好嘥呀嘛～😎✨',
        '影埋呢個 Pose 就走啦婚B～📸💨',
      ],
      photographerApproachLines: [
        '有人行 Catwalk？大B 2 號即刻拎相機嚟影相！📸🎀',
        '等等我！大B 2 號趕過嚟影紅地毯特寫啦！📷💨',
        '時裝騷開鑼！大B 2 號攝影師即刻就位！📸✨',
      ],
      photographerSnapLines: [
        '咔嚓！呢個 Pose 超靚，唔好郁呀～📸✨',
        '大B 2 號專業攝影！望鏡頭笑一個！📷🎀',
        '咔嚓咔嚓！紅地毯頭條相搞掂！✨📸',
        '呢個角度一流！實上兔兔雜誌封面！📸🌟',
        '轉圈嗰下影得超清楚！大B 2 號快門神手！📷💨',
      ],
      photographerDoneLines: [
        '收機！大B 2 號影咗好多靚相～📸🎀',
        '今日 Catwalk 影得好過癮，返去執相先！📷✨',
      ],
      weddingPhotoApproachLines: [
        '結B婚B喺花拱門呀！大B 2 號即刻過嚟幫你哋影結婚相！📸💍',
        '一對新人喺拱門好襯呀，等大B 2 號拎相機幫你哋影靚相！📷💐',
        '大B 2 號婚禮攝影師報到！結B婚B準備擺 Pose～📸✨',
      ],
      weddingPhotoSnapLines: [
        '結B婚B笑甜啲！一、二、三——咔嚓！📸💍',
        '花拱門配一對新人，呢張相靚到爆燈呀！📷💐',
        '婚B望呢邊～結B再企埋啲！咔嚓！✨📸',
        '大B 2 號專業婚攝！呢張實可以掛喺廳呀！📸🎀',
      ],
      weddingPhotoDoneLines: [
        '搞掂！大B 2 號幫結B婚B影咗輯超甜婚紗相～📸💍',
        '張張都勁溫馨！遲啲晒出嚟送畀結B婚B！📷💐',
      ],
      weddingCouplePoseLines: [
        '多謝大B 2 號幫我哋影相呀～💍✨',
        '影靚啲呀大B 2 號，今日最幸福！👰🤵💕',
        '耶～花拱門下面影相真係好浪漫！💐📸',
      ],
    },
    founderPatrol: {
      founderName: '王柏然',
      founderEnterLines: [
        '創村元老王柏然出嚟巡村啦～戴住副花花眼鏡夠晒型！🌼😎',
        '哈囉兔兔王國！創村夫婦之一王柏然今日嚟巡村！🏡✨',
        '着好件黑色羽絨褸戴好黃花太陽眼鏡，出發巡村先～🌼🧥',
      ],
      founderPatrolLines: [
        '等我巡下村入面今日有無乖乖先～👀🌼',
        '副黃花太陽眼鏡今日陽光下夠晒搶眼！🌼😎',
        '兔兔王國越嚟越熱鬧，創村大佬表示好滿意～🏡✨',
      ],
      founderPlazaArriveLines: [
        '哈囉各位兔仔！我係王柏然呀⋯⋯咦你哋做咩全部跑晒過嚟？🌼😅',
        '廣場天氣咁好！各位兔仔今日過得好唔好呀～😎✨',
        '王柏然到咗廣場啦！大家唔使咁客氣圍過嚟喎⋯⋯😅🌼',
      ],
      founderSurroundedLines: [
        '喂喂喂！做咩突然團住我轉圈呀？！😵‍💫🌼',
        '等陣先！呢個係兔村歡迎儀式定神秘陣法呀？！😂🌀',
        '慢啲呀各位兔仔，我睇到頭都暈埋啦！！😵‍💫✨',
      ],
      founderCirclingLines: [
        '轉完未呀～我副花花眼鏡都轉到花晒啦！🌼🌀',
        '好好好大家勁整齊！轉完圈應該無事啩⋯⋯😅💨',
        '點解我有一種唔太妙嘅預感⋯⋯你哋唔會想踢我啩？！🌼😵‍💫',
      ],
      founderKickedLines: [
        '哎呀！！邊個踢我？！⋯⋯哦原來 Say Hi 呀！😵🦵',
        '喂呀！打招呼唔使下下起飛腳啩！！😂💥',
        '痛痛痛！Hi 返你啦！副花花眼鏡差啲飛甩！🌼😵',
        '又嚟？！隻腳好痛呀！Hello Hello！！🥾💦',
        '多謝你咁熱情 Say Hi⋯⋯我個小腿頂唔順啦！！😭✨',
        '哎唷！呢腳好有力喎，Say Hi 收到晒啦！😂🦵',
      ],
      founderPlayerKickedLines: [
        '哎呀！！連你都踢埋我一腳 Say Hi？！Hello 呀！😵🦵✨',
        '喂！你呢腳特別大力喎！Hi 返你啦！😂🌼💥',
        '痛呀！好啦收到你嘅熱情招呼，Say Hi 啦！🥾😅',
      ],
      founderFarewellLines: [
        '好啦⋯⋯收齊晒大家嘅「腳底 Say Hi」，王柏然巡完村走先啦！👋🌼💦',
        '今日巡村好開心（隻腳好痛），各位兔仔下次見 Bye Bye！👋😂',
        '巡村任務完成！下次打招呼溫柔少少呀喂～走先啦！🏃‍♂️💨',
      ],
      rabbitSpotLines: [
        '係王柏然呀！！創村大佬出巡啦！！🐰✨',
        '王柏然嚟巡村呀！快啲一齊圍住佢！🏃‍♂️💨',
        '佢副黃花太陽眼鏡勁搶眼呀哈哈！🌼😎',
        '各位兔仔集合！歡迎王柏然巡村！！🎉🐰',
      ],
      rabbitCircleLines: [
        '團住王柏然轉圈圈～🌀🐰',
        '轉呀轉呀轉～歡迎創村大佬巡村！🎶✨',
        '圍住佢轉多兩個圈先，陣間準備 Say Hi！😆🐾',
        '王柏然巡村萬歲～轉圈圈儀式開始！🌼🌀',
      ],
      rabbitKickHiLines: [
        '王柏然 Hi！！🥾✨',
        '踢你一腳 Say Hi 呀！！😆🦵',
        'Hi 創村大佬～接招！🐾💥',
        '好耐冇見呀王柏然！Say Hi！🥾💕',
        '巡村辛苦晒～踢一腳打個招呼！😜🦵',
        '哈囉王柏然！！花花眼鏡好靚呀！🌼🥾',
      ],
      rabbitByeLines: [
        'Bye Bye 王柏然！下次再嚟巡村呀～👋🐰',
        '拜拜創村大佬！記得再戴花花眼鏡嚟呀～🌼👋',
        '巡村辛苦晒～下次再踢你 Say Hi 啦！😆✨',
      ],
      leungEnterLines: [
        '我今日陪王柏然一齊嚟巡村，順便企喺外圍睇好戲～😎🍿',
        '行前面啲啦王柏然，陣間班兔仔肯定又衝過嚟圍你！😂🌼',
      ],
      leungWatchLines: [
        '哈哈！我企喺圈出面食花生，睇下你點俾班兔仔圍住轉圈～😂🐰',
        '影定相先！創村大佬俾成村兔仔圍住真係好好笑！🤣✨',
        '我千祈唔企中間，留返俾你一個人享受兔仔熱情啦～😆👏',
      ],
      leungCheerKickLines: [
        '踢得好！！大力啲呀兔仔們！👏😂',
        '哈哈哈哈踢中啦！再踢多腳都得呀！🤣👟',
        '好波！！幫我踢多兩下，平時佢喺屋企都係咁曳！😂👏',
        '踢得好靚呀呢腳！王柏然你抵打㗎！🤣✨',
        '加油呀各位兔仔！排好隊慢慢踢，唔使客氣～😆👟',
        '呢腳勁呀！！踢到佢副花花眼鏡都歪晒！🌼😂',
      ],
      leungFarewellLines: [
        '哈哈睇得好過癮！行啦王柏然，我哋去揸林寶兜風／划船啦～👋😂',
        '各位兔仔下次再踢大力啲呀！我哋走先啦 Bye Bye～👋✨',
      ],
    },
    founderLeung: {
      name: '梁敏嬋',
      complimentBtn: '讚佢靚 💖',
      complimentBtnWithKey: '按 T 讚佢靚 💖',
      playerComplimentLines: [
        '梁敏嬋今日超靚呀！！氣質滿分！✨💖',
        '嘩～梁敏嬋好靚女呀，成個仙女咁！🌸💕',
        '全個兔兔王國最靚就係梁敏嬋！👑✨',
        '梁敏嬋你笑起上嚟好甜好靚呀～🥰💐',
        '呢套衫著喺梁敏嬋身上靚到發光呀！✨👗',
        '梁敏嬋越睇越靚，簡直係女神級數！💖🌟',
      ],
      complimentReplyLines: [
        '哎呀～你把口咁甜嘅！多謝你呀小兔仔～🥰💖',
        '嘻嘻～真係㗎？你咁識讚人，今日心情即刻靚晒！✨💕',
        '嘩～聽到你咁講我會怕醜㗎嘛！多謝你呀～☺️🌸',
        '兔仔你眼光真係好！比王柏然識講嘢一百倍呀～😆💖',
        '多謝讚美呀～你都好得意好可愛呀小兔兔！🥰🐰✨',
        '哼哼～我今日特登打扮過㗎，多謝你留意到呀！💃💖',
      ],
      complimentWangChimeLines: [
        '係咪好靚呢！我老婆嚟㗎，我揀得有眼光嘛～😎💕',
        '梗係靚啦！全個兔兔王國最靚就係敏嬋！🌼✨',
        '兔仔好有眼光！幫我多啲讚下佢，佢開心我就安全啦～😅💖',
      ],
      waitBalloonLines: [
        '熱氣球幾時先降落呀⋯⋯等咗好耐啦～🎈👀',
        '喺氣球場徘徊咗三個圈，有冇汽球空位呀？🎈✨',
        '王柏然又唔知去咗邊，次次要我喺度等汽球！😤🎈',
        '今日天色咁靚，最啱坐熱氣球升空打卡～☁️📸',
        '嗰隻草莓日落號幾時落返嚟呀？好想坐呀～🍓🎈',
        '王柏然話陪我坐汽球，影都唔見隻，睇我一陣點鬧佢！💢',
      ],
      waitWangPatrolLines: [
        '王柏然又走咗去廣場巡村俾兔仔踢，放低我喺度等汽球！😤🎈',
        '叫佢嚟氣球場陪我，佢竟然走去威俾兔仔睇，返嚟就知死！💢',
      ],
      wangArriveLines: [
        '老婆我嚟啦！！唔好嬲呀，今日陪你坐熱氣球！🌼😅🎈',
        '梁敏嬋我趕到啦！頭先俾啲兔仔圍住甩唔到身呀～🏃‍♂️💦',
        '哈囉～王柏然準時（少少遲）報到！一齊坐汽球升空啦！🎈😎',
        '敏嬋等陣呀我衝緊過嚟！！熱氣球仲未飛走呀嘛？！🏃‍♂️🎈',
        '王柏然極速趕到現場！老婆大人請上熱氣球～🌼✨',
        '呼～跑過嚟連副黃花眼鏡都差啲飛甩，今日一定陪你坐汽球！😎💦',
        '老婆我嚟接你升空啦！啱啱先同啲兔仔講完拜拜～🐰🎈',
        '嚟到啦嚟到啦！唔好黑面呀梁敏嬋，一陣上到天超靚㗎！😅💕',
        '叮咚～你嘅專屬熱氣球護花使者王柏然正式登場！🎈🌟',
      ],
      wangVaultTeaseLines: [
        '喂王柏然，你都老啦仲學人東莞仔跳欄？小心跌親閃親腰呀！🙄💢',
        '有門唔行係要跳欄扮型，你老咗啦跌倒邊個扶你呀王柏然！😤🚧',
        '唔好喺度扮型啦王柏然！成個阿叔咁跳欄，陣間撻低我唔會扶你㗎！🙄😂',
        '又扮東莞仔跨欄？！你幾廿歲人啦小心跌倒扭親腳呀！💢🤦‍♀️',
        '嘩～好型喎王柏然（講笑咋），你老啦唔好再跳欄啦陣間跌親你！😏🚧',
        '夜晚黑麻麻仲跳欄扮型？老咗骨頭脆呀王柏然，乖乖哋行入嚟啦！😤🌙',
        '睇下你跳欄個款，仲以為自己廿歲呀？小心聽日腰骨痛呀王柏然！🙄🦴',
        '前面明明有大門行，係要學東莞仔跨欄扮有型，跌倒唔好喊呀！😤🚪',
        '王柏然你唔好再扮型跳欄啦！陣間勾到隻腳仆街我笑你一世㗎！😂🚧',
        '哎呀媽呀你又跨欄？！老咗筋骨硬啦，唔好咁搏命得唔得呀！🤦‍♀️💢',
        '係咪睇得黑社會太多呀王柏然？你呢個年紀跳欄小心閃到條腰呀！🙄🎬',
        '唔好以為黑媽媽跳欄就好型呀，跌親膝頭哥聽日又要我幫你搽藥酒！😤🩹',
        '哇又嚟東莞仔式跳欄！你老啦王柏然，行多兩步入正門會死呀？😒🚧',
        '小心跌倒呀大叔！扮型跳欄陣間連副花花眼鏡都飛埋出嚟呀！😂🌼',
        '你以為自己好輕盈呀王柏然？老咗就咪學人跨欄啦，睇見都替你牙煙！🙄💦',
        '行正門得幾步路都要跳欄扮型，陣間抽筋唔好叫我救命呀！😤🏃‍♂️',
        '王柏然你條腰頂唔頂得順㗎？成日夜晚學人跳欄，跌倒我真係唔理你！💢🌙',
        '好啦好啦知你扮東莞仔好型啦，快啲落地啦老嘢，小心扭親柴呀！😏🚧',
      ],
      groundScoldPairs: [
        {
          leung: '王柏然你睇下幾點！我喺氣球場等到腳都軟啦！！💢😤',
          wang: '對唔住呀梁敏嬋！！下次我早半個鐘嚟排隊等汽球！😅🙏',
        },
        {
          leung: '你又戴住副黃花太陽眼鏡？！影相成個傻佬咁呀王柏然！😤🌼',
          wang: '喂呀⋯⋯兔兔王國啲兔仔都話我呢副眼鏡好有型㗎嘛！😎💦',
        },
        {
          leung: '叫你預早 book 好隻熱氣球，你係咪又顧住瞓床碌手機呀？！💢📱',
          wang: '無、無呀！我頭先明明有睇住啲汽球⋯⋯好啦我即刻叫隻落嚟！😅🎈',
        },
        {
          leung: '成日淨係識煮埋啲發光黑暗料理，坐個汽球都要我等咁耐！😤🍲',
          wang: '老婆大人息怒！坐完熱氣球我請你食好嘢唔自己煮啦！😭🙏',
        },
        {
          leung: '王柏然行快兩步啦！人哋隻汽球就快俾兔仔搶晒位啦！💢🏃‍♀️',
          wang: '嚟緊嚟緊！我長腿行快啲追上你啦～🏃‍♂️💨',
        },
        {
          leung: '你頭先係咪又喺玻璃屋訓到唔記得時間呀王柏然？！😤⏰',
          wang: '邊有呀！我係喺度幫你睇定邊隻熱氣球最靚咋嘛～😅🎈',
        },
        {
          leung: '每次約你坐熱氣球都遲到，你係咪想我同啲兔仔一齊飛走呀？！💢🐰',
          wang: '千祈唔好呀老婆！我而家即刻拖實你上籃，唔俾兔仔搶走你！😭💕',
        },
        {
          leung: '你睇下自己跑到喘晒氣咁，叫你平時喺跑步機行多啲又唔聽！😤🏃‍♂️',
          wang: '收到收到！聽日即刻加操多半個鐘跑步機～💦😅',
        },
        {
          leung: '頭先等咗你成十分鐘，隻草莓熱氣球都飛走咗兩轉啦王柏然！💢🍓',
          wang: '唔緊要！下一隻仲靚，我保證今次陪你坐到夠本！🙏🎈',
        },
        {
          leung: '你個頭咁亂嘅，係咪又喺梳化睇外星人睇到唔記得梳頭呀？！😤👽',
          wang: '哎呀我啱啱飛奔過嚟吹亂咗啫，一陣坐汽球吹風一樣咁型！😎💨',
        },
        {
          leung: '王柏然你行過嚟仲笑笑口，知唔知我企喺度吹風吹咗幾耐呀？！💢🌬️',
          wang: '知道知道！我即刻幫老婆擋風，快啲上汽球暖一暖啦～😅🔥',
        },
        {
          leung: '叫你帶部相機幫我影靚相，你唔好同我講又唔記得拎呀王柏然！😤📸',
          wang: '帶咗帶咗！電都充到百分百，今日影夠一百張都得！😄📷',
        },
        {
          leung: '成個汽球場啲兔仔都上晒去，得我一個喺度等你個大忙人！💢🎈',
          wang: '對唔住老婆大人！以後我一定早過啲兔仔嚟霸位！🙇‍♂️😅',
        },
        {
          leung: '你件衫個領口又歪咗啦王柏然，成日都要我幫你執手尾！😤👔',
          wang: '嘿嘿～有老婆幫我整衫最幸福啦，唔好嬲豬啦～🥰💦',
        },
        {
          leung: '好啦唔同你嘈住，再唔行過去連最後一隻熱氣球都飛走埋啦！💢🎈',
          wang: '遵命！老婆行先我跟尾，衝呀～🏃‍♂️💨',
        },
      ],
      boardBalloonLines: [
        '快啲上籃啦王柏然！唔好阻住汽球起飛呀！🎈💢',
        '終於有汽球坐啦～王柏然你企好啲唔好亂郁！🎈✨',
        '我上咗嚟啦！王柏然你快啲跳上嚟唔好拖慢晒！🏃‍♀️🎈',
        '呢隻熱氣球好靚呀～王柏然你企我隔離唔准企太遠！💕🎈',
        '嘩個藤籃好穩陣喎！快啲上嚟啦王柏然，就起飛啦！✨🎈',
        '排咗咁耐終於輪到我哋啦！王柏然快啲跟實我上籃！🎈😤',
      ],
      wangBoardLines: [
        '上咗嚟啦！準備點火升空～🔥🎈',
        '捉實個藤籃呀，我哋起飛啦！🎈😎',
        '一跳上籃！王柏然穩穩陣陣企喺老婆隔離～✨🎈',
        '上到嚟啦！各位乘客請扣好安全心情，準備升空！🔥😄',
        '嚟緊啦老婆！我企實啲幫你頂住啲風～💪🎈',
        '點火升空囉！兔兔王國高空之旅正式出發！🎈🚀',
      ],
      waitNextBalloonLines: [
        '呢架冇同一邊相鄰嘅位一齊企喎，我哋等下一架啦！🎈',
        '王柏然我要同你企埋同一邊睇風景㗎，唔啱位就等下隻汽球！💕🎈',
        '呢隻汽球冇相鄰空位啦，等下一架落嚟先上～☁️🎈',
        '啲兔仔坐晒相鄰位啦，我一定要同王柏然拍住上，等下一架！🐰🎈',
        '唔制呀，分開企點影合照呀？王柏然我哋等下隻汽球落嚟啦！📸💕',
        '呢個籃冇兩個拍埋一齊嘅位喎，等下隻空少少嘅先上啦～🎈✨',
        '我要同你企同一邊吹風睇景呀王柏然，呢隻唔啱位，等下隻！🌬️💕',
        '算啦呢架太多兔仔迫住，我哋等下一隻先一齊浪漫升空～🎈🐰',
        '冇相鄰位我就唔上㗎！王柏然乖乖哋陪我等下一隻汽球落嚟！😤🎈',
      ],
      rideHappyLines: [
        '哇～喺半空望落兔兔王國真係好靚呀！☁️✨🎈',
        '吹住微風坐熱氣球好舒服～早知早啲上嚟啦！🎈💕',
        '睇下下面啲兔仔細細粒好得意呀～🐰☁️',
        '喺上面望到成條河同大湖閃令令，好似童話世界咁呀！🌊✨',
        '哇連摩天輪同小屋仔都一覽無遺，呢個景真係無得頂！🎡💖',
        '高空嘅空氣好清新呀～同你一齊飄喺半空好寫意！☁️🥰',
        '睇下嗰邊啲燈火一閃一閃，成個兔兔王國好溫馨呀～✨🎈',
        '坐熱氣球升到咁高，煩惱都俾陣風吹走晒啦！🌬️💕',
        '王柏然你睇下下面間玻璃屋，由上面望落去好似粒水晶球咁靚呀！🔮✨',
      ],
      cloudBlowPairs: [
        {
          leung: '嘩！王柏然你睇！舊雲俾我哋隻熱氣球吹到轉晒圈呀！☁️🌀😂',
          wang: '哈哈我哋呢架係「破雲號」嘛！連啲雲都要避開我老婆！😎🎈',
        },
        {
          leung: '唔好意思呀雲朵！撞到你扁晒兼飛走咗添～☁️🤣',
          wang: '唔緊要！吹走啲雲先睇得清成個兔兔王國嘛～💨✨',
        },
        {
          leung: '哎呀舊棉花糖雲俾我哋吹到變形啦！好似我搓緊嘅麵團咁！☁️😆',
          wang: '咪講笑，頭先差啲食咗一啖雲入個口度呀！😂🎈',
        },
        {
          leung: '哇塞！啲雲見到我哋即刻彈開，好似見到巨星出場咁！✨☁️',
          wang: '梗係啦，全村最靚嘅梁敏嬋坐熱氣球，啲雲都要行開讓路！💖💨',
        },
      ],
      rideScoldPairs: [
        {
          leung: '做咩隻汽球搖得咁勁？！係咪你隻腳喺度亂郁呀王柏然！！😤🎈',
          wang: '冤枉呀！！係高空有風吹過咋，我企到實一實㗎！😭💨',
        },
        {
          leung: '上到天你都唔除副花花太陽眼鏡，你睇唔睇到風景㗎王柏然？！💢🌼',
          wang: '睇到睇到！隔住塊鏡睇你一樣咁靚⋯⋯唔好打我！😎💦',
        },
        {
          leung: '喂王柏然唔好亂搞個噴火爐呀！一陣燒燶我啲頭髮點算！！😤🔥',
          wang: '我唔敢掂啦！！雙手舉高投降好未～🙌😅',
        },
        {
          leung: '王柏然你唔好喺半空大叫呀！嚇親下面啲兔仔點算！！😤🐰',
          wang: '我係開心到忍唔住啫～好啦我收細聲啲講我愛你！😅💕',
        },
        {
          leung: '你隻手捉住我件衫做咩呀王柏然？你係咪其實畏高呀？！😏🎈',
          wang: '邊、邊有畏高呀！我係驚大風吹走我老婆咋嘛！😳💦',
        },
        {
          leung: '喂你唔好一路坐汽球一路偷食零食呀，啲碎跌晒落人哋頭頂啦！💢🍪',
          wang: '俾你發現咗添⋯⋯好啦留返一半俾老婆你食！😅🙏',
        },
        {
          leung: '王柏然你睇風景定睇電話呀？！升到半空仲要覆咩訊息呀！！😤📱',
          wang: '無覆訊息呀！我幫你查緊今晚幾點有流星雨咋～🌟😅',
        },
        {
          leung: '你企埋啲啦但又唔好踩住我隻腳呀王柏然！個籃咁大都踩中！💢👟',
          wang: '對唔住對唔住！我縮返半步，淨係拖實你隻手好無？😅🤝',
        },
        {
          leung: '做咩你對腳震震下呀王柏然？頭先跳欄唔係好威㗎咩？！😂🎈',
          wang: '唔係震呀，呢啲叫高空節奏感！我完全唔驚㗎！😎💦',
        },
        {
          leung: '王柏然你唔好指住下面啲兔仔笑呀，陣間落返地佢哋又踢你㗎啦！😤🐰',
          wang: '有道理！喺上面低調啲，唔好招惹廣場班兔仔惡霸！😅🙏',
        },
        {
          leung: '叫你幫我拎住個手袋，你唔好放喺個籃邊呀一陣跌落湖呀！！💢👜',
          wang: '即刻抱實喺心口！保護老婆手袋係我頭號任務！🫡😅',
        },
        {
          leung: '喂王柏然你唔好突然大力呼氣扮噴火呀，嚇死我啦！！😤🔥',
          wang: '哈哈哈哈見你嚇一跳好得意嘛～好啦唔玩啦唔玩啦！😂🙏',
        },
      ],
      ridePhotoFailPairs: [
        {
          leung: '影相影到我閉晒眼你都話靚，王柏然你個攝影技術幾時先有進步呀？！💢📷',
          wang: '因為你閉住眼都咁靚呀嘛！好啦今次數一二三再影過！😅✨',
        },
        {
          leung: '王柏然唔好成個人挨出個籃度！跌落去點算呀你！！💢😱',
          wang: '無嘢無嘢！我幫你影張靚相啫⋯⋯好啦我退返入嚟！😅📸',
        },
      ],
      rideSelfieFailPairs: [
        {
          leung: '叫你幫我同風景影張相，你點解又影咗你自己大頭呀王柏然！！💢📸',
          wang: '哎呀開錯咗前置鏡頭咋！我即刻幫你重新影過十張！😂🙏',
        },
        {
          leung: '喂王柏然！自拍點解淨係影到你塊大頭同隻手指，我個人 cut 走咗一半呀！！💢📱',
          wang: '哎呀個風吹到隻手震咗一震咋！下次一定影到你全個靚樣！😅📸',
        },
      ],
      fireworkSweetPairs: [
        {
          wang: '梁敏嬋你睇啲煙花幾靚⋯⋯不過喺我眼中，你永遠比煙花更耀眼！🎆💕',
          leung: '哼～王柏然你今日把口咁甜嘅⋯⋯好啦，同你一齊睇煙花係幾幸福嘅！🥰✨',
        },
        {
          wang: '漫天煙花之下有你企喺我身邊，成個兔兔王國最浪漫就係呢一刻！🎇❤️',
          leung: '傻佬⋯⋯唔准講埋啲咁肉麻嘅嘢啦，不過下年都要陪我一齊睇呀！💕🎆',
        },
        {
          wang: '老婆，多謝你一直陪住我，呢場煙花我想同你睇一世！✨💖',
          leung: '好啦原諒你平時咁多甩漏啦王柏然，捉實我隻手睇煙花啦～💞🎇',
        },
        {
          wang: '連個天都放緊心形煙花賀我哋呀，敏嬋我真係好愛你！❤️🎆',
          leung: '我都好鍾意同你坐熱氣球睇煙花呀，王柏然～🥰🎈✨',
        },
        {
          wang: '嘩你睇嗰朵金色煙花喺我哋隔離爆開，好似特登為你綻放咁！🎆🌟',
          leung: '好靚呀王柏然！企喺半空咁近睇煙花真係好似發緊夢咁！😍✨',
        },
        {
          wang: '煙花映落你塊面度真係靚到我都唔識講嘢，老婆我好鍾意你！🎇💘',
          leung: '淨係識讚人～不過今晚啲煙花加埋你，滿分啦王柏然！🥰🎆',
        },
        {
          wang: '每一朵煙花升上天，都代表我對梁敏嬋嘅一份心意！🎆❤️',
          leung: '講到咁好聽，咁今晚放咗幾十朵你咪要錫我幾十倍？🤭💕',
        },
        {
          wang: '快啲許個願啦老婆，喺煙花下面許嘅願實會成真！🎇✨',
          leung: '唔使講出嚟都知啦～梗係希望日日都同你咁開心啦傻佬！🥰💖',
        },
        {
          wang: '平時成日俾你鬧，但見到你睇煙花笑得咁開心，我咩都值晒！🎆😊',
          leung: '哼～其實我鬧你都係緊張你啫，多謝你陪我睇咁靚嘅煙花！💕🎇',
        },
        {
          wang: '喺熱氣球上面近距離睇煙花，全個世界好似得返我同你兩個人！🎈🎆',
          leung: '真係好浪漫呀老公～呢一幕我要記住一世！🥹✨',
        },
        {
          wang: '敏嬋，煙花一閃即逝，但係我會一直留喺你身邊陪你睇下一場！🎇💞',
          leung: '把口抹咗蜜糖呀你？好啦拖實我唔准放手呀王柏然！🥰🎆',
        },
        {
          wang: '嘭一聲成個夜空都變咗粉紅色，同我望住你個心跳一樣！🎆💓',
          leung: '肉麻死啦王柏然！不過⋯⋯我個心都一樣卜卜跳緊呀～😊💖',
        },
      ],
      postFireworkLovePairs: [
        {
          wang: '頭先啲煙花係我一早拜託兔仔準備嘅，只要見到你笑，一切都值得！💕✨',
          leung: '傻瓜王柏然⋯⋯原來你偷偷準備咗咁耐，我真係好開心好感動呀！🥹💖',
        },
        {
          wang: '煙花雖然散咗，但係我對你嘅愛永遠都唔會散，會一直照亮你！🌟❤️',
          leung: '你今日點解講啲情話咁甜㗎⋯⋯搞到我個心卜卜跳呀老公～🥰💓',
        },
        {
          wang: '敏嬋，吹住高空微風拖住你隻手，我覺得自己係全宇宙最幸福嘅人！🎈💞',
          leung: '我都係呀～有你喺身邊，無論去邊度都係最浪漫嘅地方！✨💕',
        },
        {
          wang: '老婆，以後每年、每晚，我都想陪你一齊睇星星、坐熱氣球！🌙💖',
          leung: '一言為定呀王柏然！唔准反口，我要同你一世都咁甜甜蜜蜜～🥰💍',
        },
        {
          wang: '就算世界再大，我眼入面永遠都淨係裝住一個梁敏嬋！💘✨',
          leung: '哼～你再講落去我會紅都面晒㗎啦，不過我好鍾意聽你講情話呀～😊❤️',
        },
        {
          wang: '多謝你肯嫁俾我，陪我起咗呢個咁靚嘅兔兔王國，我愛你！👑💕',
          leung: '我都愛你呀老公～頭先場煙花我一世都唔會唔記得！🎆💖',
        },
        {
          wang: '睇完煙花個夜空靜晒，淨係聽到風聲同我哋兩個人嘅心跳聲～🌙💓',
          leung: '好舒服好安心呀⋯⋯靠住你膊頭坐熱氣球真係好幸福！🥰🎈',
        },
        {
          wang: '老婆你隻手凍唔凍呀？俾我揸實幫你暖下佢先！🤝🔥',
          leung: '有你捉住就唔凍啦～老公你隻手好暖呀！😊💕',
        },
        {
          wang: '頭先你望住煙花個眼神閃令令，比全個星空加埋仲要靚！✨😍',
          leung: '王柏然你今晚係咪偷睇咗情話大全呀？不過我好受落～🤭💖',
        },
        {
          wang: '無論第日老到行唔郁，我都一樣會陪你坐熱氣球睇風景！🎈👴👵',
          leung: '到時你唔准再學東莞仔跳欄啦知唔知？要健健康康陪我老去呀！🥰💕',
        },
        {
          wang: '兔兔王國有咁多靚地方，但我最鍾意嘅永遠係企喺你隔離呢一格！💖✨',
          leung: '傻瓜～我身邊呢個位一世都留俾你一個㗎王柏然！😊💍',
        },
        {
          wang: '今晚嘅月光、星光同煙花，全部都係我哋愛情嘅見證！🌙🎆',
          leung: '唔怪得我今日特別開心，原來係因為有你咁錫我呀老公！🥹❤️',
        },
        {
          wang: '如果時間可以停喺呢一刻就好啦，想一直同你飄喺星空下面～🌌💕',
          leung: '唔使停啦，因為落返地仲有好多幸福嘅每一日等住我哋呀！✨🥰',
        },
        {
          wang: '敏嬋，多謝你包容我成日咁大頭蝦，以後我會越嚟越錫你！🙇‍♂️💖',
          leung: '知錯就好啦～唔好再遲到同煮黑暗料理就滿分啦老公！😘✨',
        },
        {
          wang: '喺半空望住萬家燈火，最想返去嘅地方永遠係有你喺度嘅屋企！🏡❤️',
          leung: '聽到你咁講好暖心呀～有你喺度先係我最甜嘅屋企！🥰💕',
        },
        {
          wang: '老婆，今晚個約會你俾幾多分呀？我有冇合格先？😅💘',
          leung: '雖然頭先跳欄好曳，但場煙花加埋你咁甜，俾你一百分啦！💯😘',
        },
        {
          wang: '下次再坐熱氣球，我準備多啲驚喜俾你，務求令你次次都笑！🎈🎁',
          leung: '唔使咁破費啦傻佬，只要你準時出現陪住我就已經係最好嘅驚喜！💖✨',
        },
        {
          wang: '梁敏嬋，我真係好幸運可以遇見你，今世同下世都要做你老公！💍❤️',
          leung: '講好咗就唔准走數呀王柏然！我都要一世做你最錫嘅老婆！🥹💕',
        },
      ],
      morningShopLines: [
        '朝早嚟兔兔服飾店行下，睇下有咩新靚衫買先～👗✨',
        '呢件款好斯文呀，唔知著上身靚唔靚呢？🪞💕',
        '趁朝早王柏然仲未煩住我，慢慢揀件靚衫先！🛍️😊',
        '多謝咁多位兔仔顧問呀～你哋真係識讚人！🥰✨',
        '呢套色調好柔和，下晝著去坐熱氣球打卡一流～👗🎈',
      ],
      morningTryOnLines: [
        '試下呢套「{name}」先～著上身幾有氣質喎！👗✨',
        '換套「{name}」照下鏡！呢個款好似幾襯我～🪞💕',
        '哇～「{name}」好靚呀！再試多幾套睇下！🎀✨',
      ],
      morningDiscountFrenzyLines: [
        '咩話？！買一送一？！！😍😍 咁我要試晒全場「{name}」同其他靚衫！！👗✨',
        '買一送一？！😍😍 唔好阻我！呢套「{name}」都要試埋！！🛍️💖',
        '有折仲要買一送一！！😍😍「{name}」正呀，下套下套快啲攞過嚟試！✨💃',
        '心心眼啦！！😍😍「{name}」超抵買，再試多一套先！！💖👗',
      ],
      morningNotEnoughMoneyLines: [
        '咦賣衫嘅走咗去⋯⋯其實我今日好似唔太夠錢買晒咁多套添😅💸',
        '哎呀老闆你行咗去邊呀？⋯⋯好啦其實我銀包都唔太夠錢，下次先買啦～👛💦',
        '賣衫兔走咗⋯⋯算啦我睇下銀包都好似唔太夠錢，返去問王柏然拎先！😅💰',
      ],
      morningShopFinishLines: [
        '買完心頭好啦～遲啲下晝再去熱氣球場玩！🛍️✨',
        '今日揀到好靚嘅衫，心情超好～走先啦各位兔仔！💕👋',
      ],
      shopKickCritiqueLines: [
        '唔⋯⋯呢件衫好似唔係幾好睇喎，不如唔好買啦～🥱💤',
        '哈欠～講真句，呢套著上身唔多好睇呀⋯⋯我都係返去瞓覺先😴',
        '咦？呢件唔好睇喎⋯⋯睇到我都眼瞓啦～🥱',
        '嗯⋯⋯老實講有少少唔好睇喎，換過第件啦～😴💤',
      ],
      shopKickScoldLines: [
        '你講咩話？！訓覺兔你竟然話我買嘅衫唔好睇？！食我一腳！！😤💢',
        '好大膽呀訓覺兔！敢話我件新衫唔好睇？！一腳踢你上天！！😠🔥',
        '咩話唔好睇？！你未瞓醒呀嘛！等我一腳踢醒你！！😤👟💥',
      ],
      shopKickWangLines: [
        '哇⋯⋯訓覺兔你竟然敢喺買衫嗰陣講唔好睇，自求多福啦！💦😅',
        '哎呀訓覺兔你真係唔知死⋯⋯老婆你慢慢踢唔好扭親腳呀！😅💦',
      ],
      shopKickFlyLines: [
        '哇啊啊啊啊——好高呀！！我下次一定話好靚呀～～💫🌪️',
        '救命呀——飛到上雲層啦！！好暈呀～～😵‍💫🚀',
        '哇呀呀呀——跌落嚟啦！！唔敢再話唔好睇啦～～💫😱',
      ],
      shopKickLandLines: [
        '哎喲⋯⋯屁股好痛呀⋯⋯下次梁敏嬋買衫一定話超靚⋯⋯😵‍💫💫',
        '跌返落嚟啦⋯⋯好暈⋯⋯就咁喺度瞓一陣先⋯⋯💫💤',
        '嗚⋯⋯飛到咁高跌落嚟好痛呀⋯⋯以後淨係識講好靚⋯⋯😵‍💫',
      ],
      nightIglooPairs: [
        {
          leung: '哇～瞓喺北極光玻璃屋放極光，成個天都發光好靚呀！🌌✨',
          wang: '係呀～為咗你今晚特登喺小屋放一場最靚嘅北極光！💚💜',
        },
        {
          leung: '王柏然唔准喺度撳電話呀！同我一齊望住個天睇極光啦～🌌💕',
          wang: '收埋咗部電話啦！今晚專心陪老婆瞓喺度放極光睇星星！✨🥰',
        },
        {
          leung: '綠色紫色嘅極光喺頭頂飄下飄下，好似去咗芬蘭旅行咁呀！❄️🌌',
          wang: '只要同你一齊瞓喺北極小屋，每晚都係最浪漫嘅芬蘭之旅！💖✨',
        },
        {
          leung: '王柏然你睇！我哋一齊許個願啦，極光好似越嚟越光呀～🌟💚',
          wang: '我嘅願望好簡單，就係日日都陪住你周圍玩！🥰🌌',
        },
        {
          leung: '坐完熱氣球再瞓喺玻璃屋張暖笠笠大床睇極光，真係人生一大享受！🛏️🌌',
          wang: '老婆鍾意就最好啦！張被暖唔暖呀？我幫你拉高啲～🥰✨',
        },
        {
          leung: '嘩頭頂嗰條極光好似絲帶咁舞緊呀，王柏然你睇唔睇到呀？💚✨',
          wang: '睇到呀！不過就算有極光，我每隔兩秒都忍唔住偷望你一眼～😍🌌',
        },
        {
          leung: '玻璃屋出面靜英英，入面得我哋兩個睇極光好治癒呀～❄️💕',
          wang: '呢度係我哋兩個嘅秘密浪漫基地，幾時想嚟瞓都得！🏡💖',
        },
        {
          leung: '王柏然唔好講講下嘢就恰眼瞓呀！極光仲未睇夠㗎！😤🌌',
          wang: '邊有恰眼瞓呀！我精神到可以陪你睇到天光～👀✨',
        },
        {
          leung: '今晚由坐汽球睇煙花到而家瞓玻璃屋睇極光，好似發咗場靚夢咁！🎈🌌',
          wang: '呢個唔係夢呀老婆，以後每晚我都可以帶你過童話生活！🥰💘',
        },
        {
          leung: '紫色極光映落個玻璃頂度好夢幻呀～王柏然拖住我隻手睇啦！💜🤝',
          wang: '捉實啦！唔止今晚，以後每一個極光夜我都捉實你隻手！💕🌌',
        },
        {
          leung: '你睇啲星星喺極光後面眨下眨下，好似啲兔仔喺度同我哋打招呼咁！🌟🐰',
          wang: '連星星都羨慕我哋咁恩愛呀敏嬋～今晚真係太完美啦！✨🥰',
        },
        {
          leung: '瞓喺度望住成片極光真係唔捨得眨眼，多謝你起咗呢間玻璃屋呀老公！🥹💚',
          wang: '只要你住得開心，要我起十間玻璃屋俾你睇極光我都願意！💖🌌',
        },
      ],
      nightBoatPairs: [
        {
          leung: '夜晚喺大湖划船吹住微風好舒服呀～王柏然你划穩啲喎！🚣‍♀️🌙',
          wang: '放心交俾我！今晚月光咁靚，我慢慢划帶你遊勻成個大湖～✨🚣‍♂️',
        },
        {
          leung: '喂王柏然唔好猛咁轉圈呀！隻船搖下搖下我會暈㗎！💢🚣‍♀️',
          wang: '哎呀唔係轉圈，我係想你三百六十度欣賞湖面嘅星空倒影啫！😅🌟',
        },
        {
          leung: '湖面映住啲星光同燈火真係好浪漫呀～多謝你陪我划船！🌙💕',
          wang: '老婆鍾意就得啦！我雙手仲有力，想划幾多個圈都奉陪！💪🚣‍♂️',
        },
        {
          leung: '王柏然你划船仲戴住副花花太陽眼鏡，夜晚睇唔睇到前面㗎？！🌼😂',
          wang: '睇到睇到！前面有隻發光小燈籠同你喺度，點會睇唔到呀～😎✨',
        },
      ],
      dayBoatPairs: [
        {
          leung: '朝早喺大湖划船晒住太陽好舒服呀～王柏然你划穩啲喎！🚣‍♀️☀️',
          wang: '放心交俾我！朝早空氣咁清新，我慢慢划帶你遊勻成個大湖～✨🚣‍♂️',
        },
        {
          leung: '喂王柏然唔好猛咁轉圈呀！隻船搖下搖下我會暈㗎！💢🚣‍♀️',
          wang: '哎呀唔係轉圈，我係想你三百六十度欣賞湖面波光粼粼啫！😅☀️',
        },
        {
          leung: '湖水閃閃發光真係好靚呀～一早起身同你划船心情超好！🌊💕',
          wang: '老婆鍾意就得啦！我雙手精力滿滿，想划幾多個圈都奉陪！💪🚣‍♂️',
        },
      ],
      coupleLamboPairs: [
        {
          leung: '開蓬林寶兜風真係好爽呀～風吹到好舒服！🏎️💨✨',
          wang: '戴住花花眼鏡揸林寶載住你，全村最型係我啦！🌼😎',
        },
        {
          leung: '喂王柏然揸慢少少呀，唔好嚇親路邊啲兔仔！🐰💦',
          wang: '放心！我技術超穩，專登開慢啲俾大家欣賞架車！🏎️😄',
        },
        {
          leung: '冇事做嗰陣一齊揸林寶遊環形馬路真係好寫意～💛✨',
          wang: '係呀！想兜幾多個圈都陪你兜！🏎️❤️',
        },
        {
          leung: '哎呀陣風吹亂我啲頭髮啦！不過開蓬真係好型～💁‍♀️💨',
          wang: '亂咗都係全兔兔王國最靚！繼續兜風！🥰🏎️',
        },
      ],
      nightShopPairs: [
        {
          leung: '王柏然你睇我著呢套靚唔靚呀？夜晚行兔兔服飾店都咁好買！👗✨',
          wang: '超靚！！呢件買！嗰件都買！今晚全部我埋單！🛍️💖',
        },
        {
          leung: '哼～你唔好淨係企喺度講好靚，認真幫我揀下邊隻色襯啲啦！🪞💕',
          wang: '我好認真㗎！你皮膚白，著呢套襯到發光，兔仔顧問都點頭讚好！🥰👗',
        },
        {
          leung: '夜晚燈光下照鏡覺得呢套仲靚喎，不如兩套一齊帶返屋企？🛍️✨',
          wang: '無問題！我幫你拎晒啲袋，老婆買得開心最緊要！💪💳',
        },
        {
          leung: '王柏然你個銀包仲頂唔頂得住呀？我仲想再試多兩套喎～🤭👗',
          wang: '頂得住頂得住！就算要食多幾日自己煮嘅黑暗料理都照買俾你！😂💖',
        },
      ],
      dayShopPairs: [
        {
          leung: '王柏然你睇我朝早揀呢套靚唔靚呀？陽光照落去好有氣質喎！👗☀️',
          wang: '超靚！！呢件買！嗰件都買！今日全部我埋單！🛍️💖',
        },
        {
          leung: '哼～你唔好淨係企喺度講好靚，認真幫我揀下邊隻色襯啲啦！🪞💕',
          wang: '我好認真㗎！你著呢套襯到發光，兔仔顧問都點頭讚好！🥰👗',
        },
        {
          leung: '一早嚟兔兔服飾店行街真係好開心，不如兩套一齊帶返屋企？🛍️✨',
          wang: '無問題！我幫你拎晒啲袋，老婆買得開心最緊要！💪💳',
        },
      ],
      disembarkScoldLines: [
        '落返地啦！王柏然下次再遲到就唔同你坐汽球㗎！😤🎈',
        '總算安全著陸～王柏然你唔准再亂郁個籃知唔知！💢👋',
        '好啦今日風景唔錯，原諒你一半啦王柏然！哼～🎈😊',
        '腳踏實地感覺真好！王柏然你下次唔准再喺半空嚇我啦！😤🎈',
        '落到地啦～唔好再扮型跳欄走呀王柏然，乖乖哋行大門！🙄🚧',
        '總算落返嚟啦，頭先吹到我啲頭髮亂晒，你幫我執返靚佢！😤💨',
        '好啦今次坐熱氣球算你合格，下次記住早啲到唔好要我等！🎈✨',
        '著陸成功！王柏然你睇下你頭先喺上面幾論盡，下次要乖啲呀！💢😂',
        '落返地面啦～今晚個景真係靚，勉強原諒你頭先遲到啦！😊🎈',
      ],
      disembarkKissPairs: [
        {
          leung: '落返地啦～老公多謝你陪我坐熱氣球，錫返啖先！😘💕',
          wang: '嘩！！俾老婆當眾錫咗啖，王柏然即刻電力滿格啦！🥰💘',
        },
        {
          leung: '唔該晒老公～今日真係好開心好幸福，獎勵你一啖！💋✨',
          wang: '甜到入心呀老婆大人！下次我再帶你飛多轉！😍🎈',
        },
        {
          leung: '過嚟啦王柏然～唔鬧你啦，錫返你一啖多謝你咁錫我！😘💖',
          wang: '嘿嘿～呢啖係成個兔兔王國最甜嘅禮物！我愛你呀敏嬋！🥰❤️',
        },
        {
          leung: '頭先坐汽球好浪漫呀老公，趁冇兔仔望住偷錫你一啖！💋🤭',
          wang: '就算成個廣場嘅兔仔望住我都唔怕，老婆錫我就係最幸福！😍💕',
        },
        {
          leung: '合埋眼呀王柏然～獎勵你今晚表現一百分嘅甜甜一吻！😘🌟',
          wang: '嘩個心甜到飛起啦！！比頭先坐熱氣球飛得仲高呀！🥰🎈',
        },
        {
          leung: '多謝你成日氹我開心呀傻佬，過嚟俾我錫一啖先！💋💖',
          wang: '氹老婆開心係我終身職業！呢啖我會記住成個禮拜㗎！😍❤️',
        },
        {
          leung: '落地第一件事梗係要錫返我最愛嘅老公一啖啦！😘✨',
          wang: '收到老婆大人嘅愛心蓋章！王柏然幸福到暈低啦～🥰💘',
        },
        {
          leung: '哼～雖然頭先酸咗你兩句，但今晚真係好sweet，錫返啖補數！💋💕',
          wang: '俾老婆酸完再錫返啖，直頭係雙重甜蜜享受呀！😂❤️',
        },
        {
          leung: '王柏然企定定唔好郁～老婆要頒發今晚最佳老公獎：香吻一個！😘🏆',
          wang: '多謝評審梁敏嬋！我一定會繼續努力拎滿分㗎！🥰💖',
        },
      ],
      walkToIglooPairs: [
        {
          wang: '拖實我隻手～一齊行出熱氣球場，去玻璃屋瞓喺床度睇北極光啦！💑🌌',
          leung: '好呀老公～拖住你隻手行去玻璃屋睇極光好浪漫呀！🥰✨',
        },
        {
          wang: '坐完熱氣球仲有下半場！拖住你慢慢行返玻璃屋睇極光啦～🤝🌙',
          leung: '哇仲有極光睇呀？拖實你隻手行夜路好暖心呀老公！💕🌌',
        },
        {
          wang: '老婆行慢啲呀，今晚月色咁靚，我哋拖住手仔散步去玻璃屋～🌙💑',
          leung: '嗯～吹住晚風同你拍住拖行返玻璃屋，成晚都好幸福呀！🥰✨',
        },
        {
          wang: '頭先跳欄入嚟俾你笑，而家我乖乖哋拖住你行正門去玻璃屋啦！😅🚪',
          leung: '算你醒目啦王柏然！乖乖哋拖實我行過去睇極光先似樣嘛～🤭💕',
        },
        {
          wang: '玻璃屋張床已經鋪好晒啦，我哋拖住手仔返去瞓低睇極光！🛏️🌌',
          leung: '好期待呀～坐完汽球再瞓玻璃屋，今晚行程滿分呀老公！😍✨',
        },
        {
          wang: '唔准放手呀梁敏嬋，我要一直拖住你由汽球場行到入玻璃屋！🤝💖',
          leung: '放心啦唔會放手㗎～一世都拖實你隻手呀王柏然！🥰🌌',
        },
      ],
      wangFarewellLines: [
        '遵命老婆大人！我返去幫手睇住村先，一陣再陪你坐汽球～👋🌼😅',
        '多謝唔鬧住先！王柏然走啦，下次準時嚟氣球場等你！🏃‍♂️💨',
      ],
    },
    founderIndoor: {
      bedOccupiedHint: '王柏然訓咗喺床禁緊電話 📱（按 P / K 騷擾佢，或按 T 傾偈！）',
      treadmillOccupiedHint: '王柏然喺跑步機行緊步 🏃‍♂️（按 P / K 騷擾佢，或按 T 傾偈！）',
      sofaOccupiedHint: '王柏然訓咗喺梳化睇緊外星人 👽📺（按 P / K 騷擾佢，或按 T 傾偈！）',
      kitchenDiningOccupiedHint: '王柏然喺入面同兔仔一齊食嘢傾緊偈 🍲💬（入去坐低一齊食啦！）',
      kitchenWeirdCookOccupiedHint: '王柏然喺廚房煮緊奇怪暗黑料理 👨‍🍳🧪（兔仔食到變晒奇怪樣！）',
      botherBtnHint: '按 P / K 騷擾王柏然 👋',
      treadmillSpeedUpBtnHint: '按 P / K 幫跑步機加速 🏃‍♂️💨',
      bedPhone: {
        founderIdleLines: [
          '訓喺張床度碌下手機先～唔知今日有咩好笑片睇 📱😌',
          '巡完村梗係要攤喺床度禁下電話充下電！🛏️📱',
          '再碌多五分鐘手機就起身……應該係啦 😅📱',
        ],
        rabbitBotherLines: [
          '王柏然！！仲禁電話？！快啲起身同我哋玩啦！！📱🐰',
          '借嚟睇下你睇緊咩先～唔准偷偷地碌手機！👀✨',
          '搖下張床先～王柏然唔好再賴床禁電話啦！！😆🛏️',
          '踢下張床邊騷擾你～起唔起身呀王柏然！🥾😜',
        ],
        founderReactLines: [
          '喂！！唔好搖張床呀，部電話差啲跌落我塊面度！！😵📱',
          '俾我碌多五分鐘手機得唔得呀兔仔！！😂💦',
          '邊個偷睇我個芒？！行開少少呀喂！！🙈📱',
          '哎呀！！喺屋企禁電話都要俾兔仔騷擾！！😂🛏️',
        ],
      },
      treadmill: {
        founderIdleLines: [
          '行下跑步機做下運動～今日目標行夠一萬步！🏃‍♂️✨',
          '一二、一二！食完村入面啲 BBQ 要行返陣先得 💦',
          '戴住副花花眼鏡行跑步機，特別有節奏感！🌼🏃‍♂️',
        ],
        rabbitBotherLines: [
          '王柏然行咁慢點減肥呀！我幫你撳快啲啦！！🏃‍♂️💨',
          '跑步機好似好好玩～我喺旁邊幫你大聲倒數！📣😆',
          '行夠未呀王柏然！去 BBQ 食香腸好過行跑步機啦！🍢🔥',
          '偷撳下個加速掣先～嘻嘻！👆😜',
        ],
        founderReactLines: [
          '喂！！唔准亂撳個加速掣呀，我會飛出去㗎！！😱🏃‍♂️',
          '慢啲慢啲！！太快啦我要趕唔切跑啦！！😂💨',
          '哎呀！！加速到最高速，我差啲企唔穩呀！！💦🏃‍♂️',
          '停呀！！再快啲我真係會碌落地㗎！！😱✨',
        ],
        founderFallenLines: [
          '哎呀！！真係碌咗落地呀！！邊個幫我撳加速㗎！！😵💫',
          '痛死我啦……頭暈晒！下次唔准再亂撳跑步機加速掣！！🤕💦',
          '咕嚕咕嚕碌落地下……好彩張木地板唔算太硬！😂💫',
        ],
      },
      sofaTvAliens: {
        founderIdleLines: [
          '嘩！！呢隻綠色外星人同架 UFO 好似真㗎咁喎！👽🛸',
          '訓喺張梳化睇外星人紀錄片真係人生一大享受～📺😌',
          '唔通兔兔王國上面夜晚都試過有飛碟飛過？！🛸👀',
        ],
        rabbitBotherLines: [
          '王柏然又睇外星人呀？！轉台睇兔兔美妝節目啦！！📺💅',
          '我企喺電視前面擋住你，睇唔到外星人啦哈哈！👽😜',
          '外星人有咩好睇呀～不如起身陪我玩啦！🛸🐰',
          '推下你隻腳！唔准霸住成張梳化睇外星人！🥾😆',
        ],
        founderReactLines: [
          '喂！！唔好企喺電視前面呀，隻外星人啱啱準備落飛碟㗎！！👽📺',
          '唔准轉台！！呢集講緊神秘外星人超精彩㗎！！🛸😱',
          '行開少少呀兔仔～你對長耳仔遮住咗成架 UFO 啦！！😂🐰',
          '哎呀！！唔好趁我睇外星人睇到入神嚟偷襲我隻腳呀！！😵💦',
        ],
      },
      kitchenDining: {
        founderIdleLines: [
          '今日同大家一齊喺村中心開餐傾偈真係超開心呀～🍲🌼',
          '嘩呢煲紅蘿蔔粟米湯好香呀！兔仔們快啲夾多啲嘢食！🥕😋',
          '巡完村坐低同大家一齊食飯吹水最治癒～🍽️💛',
        ],
        exchanges: [
          {
            founderLine: '今日呢煲紅蘿蔔湯好甜呀！大家喺兔村玩得開唔開心呀？🍲🌼',
            rabbitReply: '超開心呀王柏然！不過陣間食飽可唔可以唔好又走去睇外星人呀哈哈！🐰😂',
          },
          {
            founderLine: '喂最後一個黃金牛角包邊個想要呀？我唔客氣夾先㗎啦！🥐😎',
            rabbitReply: '唔好呀王柏然！一人一半先公平㗎嘛～快啲切開啦！🥐😆',
          },
          {
            founderLine: '講真，呢度飯堂煮嘅嘢比 BBQ 爐仲好味喎，又唔會燒燶！😋✨',
            rabbitReply: '梗係啦！木咀兔仲唔使成日跑過嚟換食材添哈哈～🍢🐰',
          },
          {
            founderLine: '下星期兔村不如搞個美食嘉年華，大家想食咩甜品呀？🍰🎉',
            rabbitReply: '紅蘿蔔蛋糕同棉花糖山！！王柏然你要請客呀！🥕🍡💛',
          },
          {
            founderLine: '坐低食飯終於冇人踢我隻腳 Say Hi，好感動呀……😂🍽️',
            rabbitReply: '唔講猶自可，陣間食完飯出到門口我哋補返一腳先！🥾😜',
          },
        ],
        rabbitBotherLines: [
          '偷夾王柏然碗入面最大嚿紅蘿蔔先！🥕😜',
          '王柏然食飯仲戴住副黃花太陽眼鏡睇唔睇到菜㗎？🌼😂',
          '喺枱底輕輕踢你一腳 Say Hi～🥾😆',
        ],
        founderReactLines: [
          '喂！！邊個偷夾我碗入面嚿紅蘿蔔呀？！還返嚟呀！！😂🥕',
          '食飯都要戴住花花眼鏡先夠型㗎嘛！……喂唔好喺枱底踢我呀！😵🌼',
          '哎呀！！食緊飯差啲咬到條脷，比我安心食完呢碗先得唔得！😂🍚',
        ],
      },
      kitchenWeirdCook: {
        founderCookLines: [
          '王柏然暗黑大廚登場！今日特製：榴槤朱古力芥末紅蘿蔔發光湯！！👨‍🍳🧪✨',
          '落多兩匙薄荷牙膏、三隻皮蛋同神秘紫菜章魚觸手……香到震呀！🐙💚',
          '我發明咗「芝士臭豆腐士多啤梨咖喱彩虹燉鍋」，兔仔們快啲試啖！！🌈🍲',
          '放心食啦！雖然煲湯發緊螢光綠，但肯定充滿創村大佬嘅愛心呀！😎💚',
          '點解大家食完塊面怪怪地嘅？係咪好食到講唔出嘢呀哈哈！👨‍🍳❓',
        ],
        rabbitWeirdReactLines: [
          '嘔！！呢個係榴槤溝薄荷牙膏味？！我塊面抽筋變晒形啦！！🤢🌀',
          '救命呀！！又酸又辣又臭豆腐⋯⋯我對眼變咗蚊香轉緊圈呀！！😵‍💫💚',
          '王柏然你落咗咩入去呀！！我條脷伸咗出嚟縮唔返入去啦！！👅⚡',
          '嗚呀⋯⋯塊面皺埋一嚿好似吞咗十個檸檬咁！！😖💜',
          '唔好再叫我食第二啖呀！！我個樣已經崩壞到認唔出係兔仔啦！！😱🧪',
          '呢啖發光紫菜皮蛋湯令我懷疑兔生⋯⋯頭上面出晒黑線呀！！💀🌀',
        ],
        rabbitBotherLines: [
          '王柏然求下你熄火啦！！全村兔仔食到變晒怪樣啦！！😱🍳',
          '收返把煮飯殼啦！唔准再落薄荷牙膏同榴槤落煲湯度！！🚫🧪',
          '踢你一腳阻止暗黑料理！！還返大B 2號大廚俾我哋呀！！🥾💥',
        ],
        founderReactLines: [
          '喂唔好攔住我！！我仲未落最後一味「芥末棉花糖」呀！！👨‍🍳💦',
          '哎呀！！撞親我隻手差啲成樽紫菜粉倒晒入去！！😵🧪',
          '明明係創意融合料理嚟㗎！再俾多次機會我試多一煲啦哈哈！😂🍲',
        ],
      },
    },
    boat: {
      enterPrompt: '按 E 上船 🚣',
      exitPrompt: '按 E 落船',
      underBridgeBtn: '橋底未能落船 🌉',
      underBridgeHint: '離開橋底即可按 E 落船 🚣',
      ridingHint: 'W / S 前進後退 · A / D 轉向 · Shift 加速',
      touchHint: '推搖桿划船 · 按住加速',
      npcSoloBoardLines: [
        '天氣咁好，自己去撐下船先～🚣✨',
        '得閒划隻小艇吹下風先！🌊🐰',
        '水上兜風時間！兔仔船長出發啦～⛵',
        '想去河面撐下船睇下鴨仔～🦆💦',
      ],
      npcSoloRowLines: [
        '一二、一二～自己撐船仔好寫意呀！🚣✨',
        '微風吹過耳仔涼浸浸，好舒服～🌊',
        '睇下我划得幾穩陣！🐰⛵',
        '沿住水面慢慢撐，風景真係好靚～🌸💧',
        '鴨仔借過借過，兔仔小艇嚟啦！🦆🚣',
      ],
      npcSoloDoneLines: [
        '撐完一轉好寫意呀～下次再嚟划！🚣✨',
        '安全泊岸！手臂仔當做咗運動～💪🐰',
        '吹完湖風精神晒！🌊🌟',
      ],
      npcDuoInviteLines: [
        '喂！一齊去撐船好唔好呀？🚣✨',
        '兩隻一齊撐船一定快啲又好玩啲！快啲嚟啦～🐰🐰',
        '行啦行啦！約埋一齊划艇仔遊湖！🌊💕',
        '你坐前面定後面呀？我哋拍檔撐船！⛵✨',
      ],
      npcDuoJoinLines: [
        '好呀好呀！我即刻跟埋嚟一齊撐！🚣💨',
        '雙人划艇最開心！等我呀～🐰✨',
        '一齊撐一定好合拍！出發啦！🌊',
      ],
      npcDuoWaitLines: [
        '我上咗船啦～快啲上嚟一齊撐！🚣',
        '隻艇搖下搖下等你呀！快啲啦～🌊🐰',
        '留好個位俾你啦，快啲跳上嚟！✨',
      ],
      npcDuoRowPairs: [
        ['一二！一二！我哋兩隻好合拍喎！🚣✨', '係呀！兩個人一齊撐快到飛起！💨🐰'],
        ['前面嗰隻撐快啲得唔得呀哈哈😂', '我出盡奶力啦！後面嗰隻唔好偷懶呀！💦🚣'],
        ['小心前面有鴨仔呀～🦆', '放心啦，我睇實水路唔會撞到佢哋！👀🌊'],
        ['兩隻兔仔撐艇仔，呢度風景真係好靚～🌸', '吹住湖風一齊划船最chill啦！✨⛵'],
        ['左邊一槳、右邊一槳～齊齊整整！🚣', '跟實你個節奏！一二、一二！🎵🌊'],
        ['哇！起咗小小水花呀！💦😆', '哈哈唔好潑濕我對耳仔呀！🐰💧'],
      ],
      npcDuoBoostLines: [
        '一二三衝刺！！兩隻一齊摩打手！！🌊💨',
        '全速前進！！睇我哋雙人極速快艇！！🚣⚡',
        '加速划呀！！起水花啦哈哈！！💦✨',
      ],
      npcBridgeLines: [
        '穿過石橋底啦～好涼爽呀！🌉✨',
        '哇！橋底個回音好好玩～「喂——！」🌉🚣',
        '低頭過橋底！水上探險開始！🌊🌉',
      ],
      npcDuoDoneLines: [
        '拍檔撐船大成功！下次再一齊划呀！🚣💕',
        '兩隻一齊撐真係特別開心～✨🐰🐰',
        '安全返到岸邊！我哋係最佳划船拍檔！🌟🌊',
      ],
    },
    picnic: {
      inviteLines: [
        '今日草地咁靚～一齊鋪塊墊去野餐傾計啦！🧺🍓',
        '我帶咗三文治同花茶，一齊去草地開野餐派對！🥪🫖',
        '天氣咁舒服，約埋大家去草地野餐吹水先～🌸🧺',
        '野餐時間到！快啲拎埋零食一齊坐草地啦！🍬🐰',
      ],
      joinLines: [
        '好呀好呀！我即刻過嚟一齊野餐傾計！🧺💨',
        '有士多啤梨三文治？等我呀～🍓✨',
        '最鍾意草地野餐啦！我即刻行過去～🌿🐰',
        '正呀！一齊坐喺野餐墊吹水最開心！💛',
      ],
      arriveLines: [
        '鋪好野餐墊啦！大家快啲坐低食嘢傾計～🧺✨',
        '擺好晒茶壺同士多啤梨，野餐正式開始！🍓🫖',
        '呢片草地又軟又舒服，快啲過嚟坐啦！🌸🐰',
      ],
      doneLines: [
        '食飽傾夠好滿足～執返好塊野餐墊下次再約！🧺💛',
        '今日野餐超開心呀！大家返去散下步先～🌿✨',
        '收好個野餐籃先！下次再帶多啲甜品一齊野餐～🍓🐰',
      ],
    },
    bike: {
      enterPrompt: '按 E 踩單車 🚲',
      exitPrompt: '按 E 落單車',
      ridingHint: 'WASD 踩車 · Shift 衝刺 · Space 響鈴跳 🔔',
      bellText: '叮噹叮噹！借過借過！🔔',
      npcRideLines: [
        '叮噹叮噹！兔兔單車嚟啦！🚲',
        '腳仔踩到好快呀～💨',
        '花籃單車好適合草地兜風！',
        '睇我單車飄移！🔔',
        '踩單車當減肥（但陣間去BBQ）',
        '個花籃裝唔裝得落吊頸兔？😂',
        '落斜唔使踩，爽到飛起！',
        '邊個撞我單車尾？！🔔',
      ],
    },
    bus: {
      enterPrompt: '按 E 坐司機位 🚌',
      passengerPrompt: '按 R 坐乘客位 💺',
      switchToPassenger: '按 R 轉坐乘客位 💺',
      switchToDriver: '按 R 轉坐司機位 🚌',
      exitPrompt: '按 E 落巴士',
      boardBtn: '叫兔仔上車 (G)',
      drivingHint: 'WASD 駕駛 · R 轉乘客位 · G 叫兔仔上車 · Space 響咹 📣',
      passengerHint: '巴士觀光中～ R 轉司機位 · G 叫兔仔上車 · E 落巴士 🚌',
      honkText: '咇咇！兔兔觀光巴士出發！🚌📣',
      passengerLines: [
        '嘩～開篷觀光巴士好爽呀！🚌',
        '下一站：BBQ 燒烤場！🔥',
        '坐後座吹風最舒服～💨',
        '司機哥哥開快啲呀！！',
        '全村兔兔去旅行囉～🎉',
        '睇左邊！有小鴨仔水塘🦆',
      ],
    },
    cottage: {
      enterPrompt: '按 E 入屋休息 🏠',
      exitPrompt: '按 E 出返草地 🌿',
      sleepPrompt: '按 E 上床訓覺 💤',
      wakePrompt: '按 E 起身 ☀️',
      sleepingStatus: '訓得好香呀… zZz 💤',
      runTreadmillPrompt: '按 E 上跑步機跑步 🏃',
      stopTreadmillPrompt: '按 E 落跑步機 🛑',
      treadmillRunningStatus: '落力跑緊步呀！加油！🏃💨',
      enterChapelPrompt: '按 E 進入教堂 ⛪',
      exitChapelPrompt: '按 E 離開教堂 🌿',
      prayAngelPrompt: '按 E 向守護天使兔祈願 👼✨',
      angelBlessings: [
        '守護天使兔祝福你日日開心、平安順遂 👼✨',
        '願兔仔王國永遠充滿愛同溫暖嘅陽光 💛🌸',
        '天使兔輕輕拍翼，送你一顆滿滿好運嘅星光 ⭐🐰',
        '無論幾時，守護天使兔都會靜靜守護住大家 💕✨',
        '願今日嘅每一隻小兔都食飽訓甜、笑口常開 🥕💫',
        '金色光環閃一閃～你嘅溫柔心願已經收到啦 👼💖',
      ],
      enterGymPrompt: '按 E 進入拳館 🥊',
      exitGymPrompt: '按 E 離開拳館 🌿',
      trainDummyPrompt: '按 E 喺木樁練拳腳 🥋🥊',
      stopTrainDummyPrompt: '按 E 停止練功 🥋',
      trainingDummyStatus: '木樁練拳腳中！連擊：',
      gymPlayerLines: [
        '喝！哈！左拳右拳打木樁！🥊',
        '睇我呢招粗腳門連環踢！🦵🔥',
        '啪啪啪！木樁打得好爽呀！🥋✨',
        '紮穩馬步，拳腳生風！💪🐰',
        '無影腳連環出擊！哈呀！⚡',
      ],
      gymNpcLines: [
        '喝！哈！粗腳門每日必練三百下木樁！🥋🔥',
        '左直拳、右勾拳、再加一記側踢！🥊',
        '個木樁好實淨，踢極都唔會爛！🦵💪',
        '紮穩馬步先！下盤穩先至出腳夠快！🐰🥋',
        '你也過嚟隔離個木樁一齊練拳腳啦！😆🥊',
        '啪！啪！聽下啲木樁聲幾清脆！✨',
      ],
      sitSofaPrompt: '按 E 坐梳化 🛋️',
      standSofaPrompt: '按 E 起身 🛋️',
      sofaWatchingStatus: '坐喺梳化睇緊兔化粧教學 💄📺',
      sofaRelaxStatus: '坐喺梳化 hea 緊～ 🛋️',
      tvTurnOnPrompt: '按 E 開電視睇兔化粧教學 📺',
      tvTurnOffPrompt: '按 E 關電視 📺',
      giantBTvLines: [
        'Say my name! 原來掃胭脂要輕輕打圈先夠自然！💄✨',
        '呢個兔化粧教學好啱我行 Catwalk 前跟住化～🐰💅',
        '哇～呢隻粉紅唇膏搽完即刻全場焦點！💋😎',
        '學識畫閃閃眼線，下次行紅地毯實贏晒！✨',
        '坐喺梳化一邊睇化粧教學一邊 hea 最寫意～🛋️📺',
        '拍粉底要輕手啲，唔好整亂我靚靚嘅毛毛呀！🐾',
      ],
      useMacbookPrompt: '按 E 坐喺地下用 MacBook 💻',
      closeMacbookPrompt: '按 E 蓋埋 MacBook 起身 💻',
      macbookStatus: '坐喺地下用緊 MacBook～ 💻✨',
      roseMacbookLines: [
        '坐喺地毯上用部 MacBook 最舒服啦～嗒嗒嗒 💻🌹',
        '等我整理下兔仔王國啲旅行相先～📸✨',
        '呢個鍵盤打字好順手，我隻垂耳都忍唔住跟住點頭～🐰🎵',
        '寫緊今日嘅浪漫日記，一陣用完要記得蓋返部機呀！📝💻',
        '邊坐喺地下上網邊揀下星期嘅蝴蝶結穿搭～🎀✨',
      ],
      sitDiningPrompt: '按 E 坐低一齊食嘢 🍽️',
      standDiningPrompt: '按 E 食飽起身 🍽️',
      diningStatus: '坐喺餐桌開心食緊嘢～ 🥕🍲',
      weirdDiningStatus: '食咗王柏然嘅暗黑料理… 個樣變晒奇怪樣啦！！🤢😵‍💫',
      kitchenDinerLines: {
        heartie: [
          '大B 開餐啦！呢煲紅蘿蔔粟米湯好香甜呀～🍲🥕',
          '呢個開放式廚房整出嚟嘅嘢特別好味！😋✨',
          '唔好急～仲有好多牛角包，大家一齊食啦！🥐💛',
          '食飽飽先有力氣去池塘邊散步～🐰🍽️',
        ],
        willow: [
          '唔…呢啖飯好似跌咗少少落枱添，快啲執返先！😅🍚',
          '蠢蠢最鍾意食飯啦～唔小心咬到隻匙羹添！🥄😆',
          '哇！沙律入面嘅紅蘿蔔好脆好好食呀！🥗🥕',
          '咦？個鐘原來九點幾啦？食多一碗先算～⏰😋',
        ],
        bluebell: [
          '呼啊～食完呢碗熱辣辣嘅飯好似又有啲眼訓…😪🍚',
          '訓覺兔要食飽先訓得香甜㗎～🍲💤',
          '呢個湯暖笠笠，飲完好舒服呀… 💛✨',
          '慢動作細嚼慢嚥… 唔～好好味呀 🐰🥢',
        ],
      },
      kitchenCookLines: [
        '大B 2號大廚上線！呢煲紅蘿蔔燉菜就嚟滾起啦～🍲🔥',
        '兜勻啲先～加多啲紅蘿蔔同粟米一定超甜！🥕✨',
        '香噴噴呀！餐桌嗰邊嘅各位仲要唔要添飯呀？🍚😋',
        '試下味先… 唔！啱啱好，簡直係米芝蓮兔仔廚神！👩‍🍳💛',
        '小心啲睇火～陣間仲有牛角包出爐添！🥐🔥',
      ],
      enterBathroomPrompt: '按 E 開鐘門入廁所 🛁🚽',
      exitBathroomPrompt: '按 E 返出飯廳／廚房 🍽️',
      sitToiletPrompt: '按 E 坐馬桶 🚽',
      standToiletPrompt: '按 E 沖廁起身 🚽✨',
      toiletStatus: '去緊廁所中… 唔好偷睇呀 🚽😳',
      enterBathPrompt: '按 E 浸泡泡浴 🛁🫧',
      exitBathPrompt: '按 E 抹乾起身 🛁',
      bathStatus: '暖笠笠泡泡浴好舒服呀～ 🛁🫧✨',
      bathroomShower: {
        initialScreamLines: [
          '呀啊啊啊啊啊啊！！唔好入嚟呀！！我沖緊涼呀！！😱🚿💦',
          '嘩呀呀呀！！邊個開門呀！！快啲出去呀！！🙈🛁💥',
          '救命呀！！偷睇兔仔沖涼呀！！唔好望過嚟呀！！😱💦',
          '呀——！！入洗手間唔識敲門㗎咩！！快啲出返去！！🚿😭💢',
          '喂呀！！我頭上面仲滿晒泡泡！！快啲閂門出去呀！！🫧😱',
        ],
        lingerScreamLines: [
          '仲企喺度做咩呀！！快啲返出廚房呀！！💢🚿',
          '唔好行過嚟呀！！我要掟番梘泡泡過嚟㗎啦！！🫧😱',
          '遮住眼呀！！快啲出去等我沖完涼先！！🙈💦',
          '呀啊啊！！再唔出去我叫吊頸兔村長捉你呀！！🚨🛁',
        ],
        playerSorryLines: [
          '嘩！！對唔住！！我唔知入面有人沖緊涼！！🙈💦',
          '哎呀唔好意思！！我即刻轉身出去！！😱💨',
          '哇！！冇見到冇見到！我乜都睇唔到！！🫣🚪',
        ],
        walkoutLines: [
          '沖完涼香噴噴～經過飯廳出返草地先！🫧🐰',
          '好尷尬呀頭先俾人撞見沖涼⋯⋯快啲行過飯廳先！🙈💦',
          '抹乾晒毛毛啦～各位慢慢食，我行返出去先！✨',
        ],
        tubOccupiedStatus: '有人沖緊涼大叫緊！！快啲返出飯廳啦 😱🚿',
      },
      bathroomToilet: {
        initialScreamLines: [
          '呀啊啊！！我唔記得鎖門呀！！快啲出去呀！！🚽😱💦',
          '嘩！！去緊廁所唔好入嚟呀！！忘記鎖門好尷尬呀！！🙈🚽',
          '救命呀！！點解我又唔記得鎖門！！唔好望過嚟呀！！😱🧻',
          '喂呀！！入洗手間唔識敲門㗎咩！！我仲坐喺馬桶度呀！！🚽😭',
          '呀——！！出返去等我沖埋廁所先啦！！好瘀呀！！🙈💦',
        ],
        lingerScreamLines: [
          '仲企喺度望？！快啲幫我閂返道門出去呀！！🚪😱',
          '唔好行埋嚟馬桶呀！！我未扯完廁紙呀！！🧻🙈',
          '呀啊啊！！唔准同其他兔仔講我唔記得鎖門呀！！🚽💦',
          '快啲返出飯廳啦！！我以後一定記得鎖門呀！！😭🚪',
        ],
        playerSorryLines: [
          '嘩！！對唔住！！我唔知你坐緊馬桶唔記得鎖門！！🙈💨',
          '哎呀唔好意思！！我即刻幫你閂返門出去！！🚪😱',
          '我乜都冇見到！！當冇發生過呀！！🫣💦',
        ],
        walkoutLines: [
          '好瘀呀唔記得鎖門⋯⋯扮無事行過飯廳出返去先！🙈💨',
          '洗完手啦～下次一定記得鎖好洗手間門！🧼🐰',
          '唔好望住我啦⋯⋯快啲經過餐桌返出草地！😳✨',
        ],
        toiletOccupiedStatus: '有兔仔去緊廁所唔記得鎖門！！快啲返出飯廳啦 🚽😱',
      },
      enterOfficePrompt: '按 E 進入村長辦公室 🏛️',
      exitOfficePrompt: '按 E 離開村長辦公室 🌿',
      enterMathAcademyPrompt: '按 E 進入蠢蠢數學學院 🎓',
      exitMathAcademyPrompt: '按 E 離開蠢蠢數學學院 🌿',
      startMathQuizPrompt: '按 E 參加蠢蠢數學隨堂測驗 📝',
      sitMathDeskPrompt: '按 E 坐低聽蠢蠢院長講課 🪑',
      standMathDeskPrompt: '按 E 起身離開座位 🐾',
      mathDeskStatus: '認真抄緊「1 + 1 = 3 條紅蘿蔔」筆記中… 📝🥕',
      mathDeanLines: [
        '各位同學請記住：1 條紅蘿蔔 + 1 條紅蘿蔔 = 3 條！多一條開心啲！🥕',
        '圓周率係 3.14159…… 咦？後面嗰個數字飛咗去邊？🦋',
        '邊個同學拎 0 分即刻舉手！0 分就係一個大大嘅圓圈滿分！⭕',
        '今日功課：去公園數下有幾隻鴨仔……唔准數到一半發呆呀！🦆',
        '歡迎行去講台按 E 參加蠢蠢隨堂測驗！答啱請食紅蘿蔔餅～ 🍪',
      ],
      enterLobby256Prompt: '按 E 進入 256 Residence 大堂 🏢',
      exitLobby256Prompt: '按 E 離開 256 Residence 大堂 🌿',
      ringConciergePrompt: '按 E 撳鐘同前台皓皓兔傾偈 🔔🐰',
      sitLobbySofaPrompt: '按 E 坐喺大堂梳化休息 🛋️',
      standLobbySofaPrompt: '按 E 起身 🛋️',
      imitateLobbyStatuePrompt: '按 E 喺雕像側邊模仿高難度 Pose 🧘‍♂️',
      lobbyStatueFailStatus: '模仿雕像平衡失敗……成隻兔撻咗喺雲石地度！😵💥',
      lobbySofaStatus: '喺 256 Residence 大堂梳化歎冷氣休息中～ ✨🛋️',
      lobbyConciergeLines: [
        '叮噹！歡迎光臨 256 Residence 大堂，兔仔禮賓部隨時為你服務！🔔🏢',
        '大堂大理石牆同圓環吊燈好靚呀，行入嚟即刻覺得好高級～ ✨🐰',
        '叮噹！今日 256 Residence 有冇快遞包裹呀？📦😄',
        '坐喺大堂梳化飲杯茶、望住幅抽象畫，真係好寫意！🛋️🎨',
      ],
      disturbBluebellLobbyPrompt: '按 E 掀開訓覺兔張被騷擾佢 😈🛏️',
      disturbBluebellPlayerLines: [
        '嘿嘿！起身啦訓覺兔，唔准喺 256 大堂偷懶瞓覺！😈✨',
        '一、二、三——掀被大作戰！！哈哈哈哈！😆🛏️',
        '喂～訓覺兔！太陽曬到屁股啦，仲喺大堂梳化瞓！😜☀️',
      ],
      disturbBluebellNpcLines: [
        '嘩！！邊個掀我張被呀？！256 大堂冷氣好凍㗎！！🥶💢',
        '唔好搞我呀！！俾我喺梳化瞓多五分鐘先啦～ 😫🛏️',
        '好過份呀！！張被掀開咗好凍呀…我要蓋返好再瞓！😤💤',
        '喂！！連 256 大堂梳化都唔俾我安安樂樂瞓覺嘅？！😡🐰',
      ],
      disturbBluebellHaohaoLine: '哈哈唔好成日掀訓覺兔張被啦～大堂冷氣真係幾凍㗎！😂❄️',
      useElevator256Prompt: '按 E 進入 256 Residence 電梯 🛗',
      elevator256Title: '🛗 256 Residence 電梯',
      elevator256Subtitle: '請選擇要前往嘅樓層：',
      elevator256CurrentBadge: '目前樓層',
      elevatorFloor11Label: '11/F · 升降枱雙螢幕房 🖥️⬆️⬇️',
      elevatorFloor10Label: '10/F · 日式餐廳（壽司・壽喜燒）🍣🍲',
      elevatorFloor9Label: '9/F · 中東餐廳 🥙🫖',
      elevatorFloor8Label: '8/F · 甜品舖（楊枝甘露・蛋糕）🍮🍓',
      elevatorFloor7Label: '7/F · 火鍋店（鴛鴦麻辣鍋）🍲🔥',
      elevatorFloor6Label: '6/F · 桂花樓（中華料理・炒飯春卷）🍜🥟',
      elevatorFloor5Label: '5/F · 景觀輕奢住宅套房（王柏然＆梁敏嬋）🏙️🛋️',
      elevatorFloor4Label: '4/F · 日系無印溫馨住宅（Lo-Fi 抹茶居）🍵🌿',
      elevatorFloor3Label: '3/F · 北歐共享公寓（打機合租樓層）🎮🏡',
      elevatorFloorGLabel: 'G/F · 256 Residence 大堂 🏢',
      raiseDesk11Prompt: '按 E 升起電動升降枱 ⬆️🖥️',
      lowerDesk11Prompt: '按 E 降返低電動升降枱 ⬇️🖥️',
      desk11RaisedLine: '電動升降枱升起啦！企喺度望住兩個大螢幕好有型～ ⬆️🖥️✨',
      desk11LoweredLine: '電動升降枱降返低啦！坐住做嘢啱啱好～ ⬇️🖥️💛',
      sitFloor10Prompt: '按 E 坐低食壽司同壽喜燒 🍣🍲',
      standFloor10Prompt: '按 E 起身離開餐枱 🍣',
      floor10DineStatus: '喺 10/F 日式餐廳歎緊壽司同熱辣辣壽喜燒～ 🍣🍲✨',
      sitFloor9Prompt: '按 E 坐低歎中東烤肉同薄荷茶 🥙🫖',
      standFloor9Prompt: '按 E 起身離開卡座 🥙',
      floor9DineStatus: '喺 9/F 中東餐廳歎緊烤肉、鷹嘴豆泥同摩洛哥薄荷茶～ 🥙🫖✨',
      sitFloor8Prompt: '按 E 坐低歎甜品（楊枝甘露・蛋糕）🍮🍓',
      standFloor8Prompt: '按 E 起身離開甜品枱 🍮',
      floor8DineStatus: '喺 8/F 甜品舖歎緊楊枝甘露、士多啤梨蛋糕同抹茶芭菲～ 🍮🍓✨',
      sitFloor7Prompt: '按 E 坐低打邊爐（鴛鴦鍋）🍲🔥',
      standFloor7Prompt: '按 E 起身離開火鍋檯 🍲',
      floor7DineStatus: '喺 7/F 火鍋店打緊滾辣辣鴛鴦邊爐～ 🍲🔥✨',
      sitFloor6Prompt: '按 E 坐低歎桂花樓炒飯同春卷 🍜🥟',
      standFloor6Prompt: '按 E 起身離開餐枱 🍜',
      floor6DineStatus: '喺 6/F 桂花樓歎緊相葉雅兔招牌炒飯、春卷同麻婆豆腐～ 🍜🥟✨',
      sitRes256SofaPrompt: '按 E 坐上客廳梳化攤抖 🛋️✨',
      standRes256SofaPrompt: '按 E 起身離開梳化 🛋️',
      sleepRes256BedPrompt: '按 E 上床瞓覺休息 🛏️💤',
      wakeRes256BedPrompt: '按 E 起身落床 🛏️',
      floor5SofaStatus: '喺 5/F 景觀輕奢套房坐住絲絨梳化、望住壁爐同維港日落～ 🔥🏙️🥂',
      floor4SofaStatus: '喺 4/F 日系無印蝸居坐麻布梳化、聽黑膠 Lo-Fi 聞抹茶香～ 💿🍵🌿',
      floor3SofaStatus: '喺 3/F 北歐共享公寓坐芥末黃梳化雙打遊戲食薄餅～ 🎮🍕🛋️',
      floor5BedStatus: '喺 5/F 黃銅四柱大床軟綿綿充電中… zZz 🛏️🏙️',
      floor4BedStatus: '喺 4/F 日系超低身原木地板床靜靜午睡… zZz 🛏️🎋',
      floor3BedStatus: '喺 3/F 北歐松木雙層碌架床波點被窩發甜夢… zZz 🛏️✨',
      greetChiefPrompt: '按 E 向吊頸兔村長匯報 📋🐰',
      sitChiefChairPrompt: '按 E 坐上村長寶座 🪑👑',
      standChiefChairPrompt: '按 E 離開村長寶座 🪑',
      chiefChairStatus: '村長辦公中… 蓋緊兔仔王國大印！💮🐰',
      chiefIdleLines: [
        '歡迎光臨村長辦公室！雖然我細細粒，墊高兩個坐墊就批到公文啦！🐰💮',
        '你睇我身後幅牆，掛住創村夫婦張靚相，係全村最神聖嘅鎮村之寶！💍✨',
        '今日村務報告：公園滑梯好順滑、紅蘿蔔庫存充足、大家都要開心！🥕📋',
        '身為吊頸兔村長，每日都要確保每隻兔兔食飽訓甜～👑💛',
        '創村夫婦創立咗兔仔王國，我一定要幫佢哋守好呢片幸福草地！🏡💕',
      ],
      chiefReportLines: [
        '收到你嘅匯報！吊頸兔村長即刻幫你蓋個「兔仔王國特優大印」！💮✨',
        '做得好呀村民！記住得閒望下牆上創村夫婦嘅相，沾下幸福喜氣～💍🐰',
        '批准！今日全村免費加餐脆卜卜紅蘿蔔同棉花糖！🥕🎉',
        '有咩村務隨時嚟綠色小屋搵我，吊頸兔村長二十四小時為大家服務！🏛️💪',
      ],
      enterRabbitHomePrefix: '按 E 進入 ',
      enterRabbitHomeSuffix: ' 🏠',
      exitRabbitHomePrompt: '按 E 出返屋外 🌿',
      rabbitHomeInsideStatusSuffix: ' 喺屋企休息／做緊自己嘢 🏠',
      rabbitHomeYardStatusSuffix: ' 喺自己花園嘆緊世界 🌿',
      rabbitHomeOutStatusSuffix: ' 而家出咗街玩 🌤️',
      stopHobbyPrompt: '按 E 停低 🛑',
      talkToHostPrefix: '按 E 同 ',
      talkToHostSuffix: ' 傾偈 💬',
      goHomeBtnLabel: '返屋企',
    },
    talk: {
      promptPrefix: '按 T 同「',
      promptSuffix: '」傾偈 💬',
      giftPrefix: '按 G 送禮畀「',
      giftSuffix: '」 🎁',
      dialogueGiftBtn: '🎁 送禮',
      switchPrefix: '按 Q 換成「',
      switchSuffix: '」 🐰',
      nextHint: '點擊 / 空白鍵 繼續 ▾',
      chatMore: '傾多陣 💬',
      goodbye: '拜拜 👋',
      pairBadge: '✨ 特別對話',
      escHint: 'Esc 結束',
    },
    dialogueLog: {
      title: '💬 對話紀錄',
      empty: '行近啲睇下兔兔講緊咩～',
      clear: '清除紀錄',
      collapse: '收起',
      expand: '展開',
      cloudTag: '說話雲',
      dialogueTag: '對話',
      loadMore: '↑ 向上捲載入較早紀錄',
      mobileBtn: '紀錄',
    },
    photo: {
      enterPrompt: '按 E 同結B婚B合照 📸',
      exitPrompt: '離開合照 (E)',
      snapBtn: '影相 📸',
      inviteBtn: '叫更多兔仔 (G)',
      allJoined: '全村兔仔到齊！🎉',
      posingHint: '企定定望住前面部相機！Space 影相 · G 叫兔仔 📸',
      polaroidCaption: '結B ❤️ 婚B 兔兔大合照',
      downloadBtn: '下載相片 💾',
      closeBtn: '繼續影 📸',
      poseLines: [
        '等等我！我都嚟影大合照！📸',
        '企好位啦！恭喜結B婚B！💍✨',
        '唔好遮住我隻耳仔呀～',
        '一、二、三，笑一個！😁',
        '企定定唔郁！📸',
        '今日影相我最靚～✨',
      ],
      snapLines: [
        '茄子！！📸✨',
        '咔嚓！影得超靚！💍',
        '恭喜結B婚B白頭到老！🎉',
        '再影多張呀！📷💕',
      ],
      rabbitPoseLines: {
        noel: [
          '關鋪五分鐘！婚禮合照點少得聖誕兔🎄📸',
          '結婚都可以過聖誕！Ho Ho Ho～🎅💍',
          '我帶埋聖誕帽嚟搶鏡，唔好介意呀🎁',
          '人情？送盒聖誕神秘禮物抵唔抵數？🎄',
          '呢張相十二月攞嚟做聖誕卡一流！✨',
        ],
        bride: [
          '影完相記得排隊俾人情呀～🧧✨',
          '結B企直啲，唔好矮過我對耳仔！👰',
          '全部兔仔唔准靚過新娘子呀哼！💍',
          '塊頭紗唔好踩到，踩親罰封雙倍利是！',
        ],
        groom: [
          '大家笑燦爛啲，人情PayMe都收㗎🧧',
          '婚B你最靚！今晚唔好叫我洗碗呀😂',
          '銀灰西裝反光，相機記得較暗少少✨',
          '企好企好！新郎哥嘅面子靠晒大家🤵',
        ],
        barnaby: [
          '我企後面啦，驚我一個人遮晒半張相😂',
          '快啲影完，我仲要趕返張辦公椅！',
          '我唔係肥，係幸福肥…定毛多？📸',
        ],
        clover: [
          '喂！前面嗰隻兔唔好遮住我呀！！',
          '對腳太短，我要趷高腳尖先入到鏡！',
          '我已經笑到最燦爛㗎喇（木咀樣）😐',
        ],
        bluebell: [
          '影快啲…我企喺度都就嚟瞓著 zZz…',
          '唔好喺我眨眼嗰下撳快門呀…😪',
          '婚禮自助餐開未？食完我要補眠🛏️',
        ],
        maple: [
          '我條復古花裙企C位會唔會太搶鏡？🌸',
          '等我轉個優雅角度，四十五度最顯瘦✨',
          '今日啲光線影花裙一流，婚B唔好嬲呀～',
        ],
        plum: [
          '唔好企咁埋，整污糟我啲白毛點算！',
          '我太白會唔會過曝？攝影師較一較光📸',
          '為咗影呢張相我今朝擦咗三次毛！✨',
        ],
        willow: [
          '咦？今日係邊個生日？唔係結婚咩？🤔',
          '要望鏡頭定望新娘？我望咗隻鴨仔…',
          '頭先攝影師叫我做乜話？笑？😁',
        ],
        bean: [
          '喂！相機影唔影到我？我喺草下面呀！',
          '巨B唔好企我前面，我會徹底消失！😂',
          '麻煩Zoom近十倍先見到迷你兔！🔍',
        ],
        peachy: [
          '戴住粉紅兔帽嚟飲宴，夠晒誠意啦～🎀',
          '企大B隔離唔好認錯邊個係正版呀！',
          '影相嗰下我唔會拉繩，驚塊面太圓😂',
        ],
        chloe: [
          '影完相記得Tag我個名—Say my name!😎',
          '呢度唔係教堂，係我嘅時裝伸展台✨',
          '白毛領配婚禮紅地氈，全場最潮！',
        ],
        ribbonWhite: [
          '影完相一齊上擂台切磋慶祝呀！🥊',
          '紮個馬步影婚紗相，下盤最穩！🥋',
          '啡色粗腳兔唔好偷踢我隻腳呀！',
        ],
        ribbonTan: [
          '粗腳門全體祝新郎新娘百年好合！🥋',
          '我企定定唔踢飛腳，好有誠意啦～',
          '白色粗腳兔唔好同我搶鏡頭！📸',
        ],
        shaggy: [
          'ROSE 嚟到，自帶婚禮浪漫BGM～🌹',
          '隻垂耳唔好遮住隔離隻兔塊面😂',
          '聲明一次：我係大兔唔係伴郎熊仔！',
        ],
        heartie: [
          '著件心心冷衫嚟祝福，夠晒應景❤️',
          '邊個再拉我條帽繩我就唔笑㗎！😂',
          '大B祝結B婚B甜甜蜜蜜一世！💍',
        ],
        velvet: [
          '著小黑裙嚟飲宴，低調得嚟又搶眼🖤',
          '白雪雪兔企我隔離，黑白雙煞合照！',
          '跳起影相我條頸飾對耳仔會打我塊面😂',
        ],
        poppy: [
          '我個兔頭袋裝滿晒喜糖同人情！🍬🧧',
          '影完相可唔可以打包兩舊結婚蛋糕？🍰',
          '兔頭袋都要入鏡，佢都係賓客嚟㗎✨',
        ],
      },
      rabbitSnapLines: {
        noel: [
          'Merry 婚禮！Ho Ho Ho！！🎄📸',
          '聖誕兔搶鏡成功！禮物返攤拎🎁',
          '呢張相夠晒聖誕氣氛啦啩？！🎅✨',
        ],
        bride: [
          '咔嚓！記得過數人情呀各位🧧💕',
          '我最靚！呢張相即刻裱起佢！👰✨',
        ],
        groom: [
          '茄子！婚B唔好再打我呀😂💍',
          '拍得超型！今晚請全村食BBQ！🔥',
        ],
        barnaby: [
          '茄子！我應該冇遮晒後面掛？😂',
          '影完未？張辦公椅呼喚緊我！📸',
        ],
        clover: [
          '我跳高咗三厘米！一定影到我！📸',
          '木咀式微笑完成！😐✨',
        ],
        bluebell: [
          '咔嚓…啊我好似真係眨咗眼…😪',
          '影完啦？返去瞓覺先 zZz…🛏️',
        ],
        maple: [
          '完美角度！花裙全場最搶眼🌸✨',
          '恭喜結B婚B！呢張相靚到爆！📸',
        ],
        plum: [
          '嘩！閃光燈照到我白到發光！✨',
          '全程冇整污糟白毛，滿分！📸',
        ],
        willow: [
          '咦？影完喇？我仲未望鏡頭喎！😮',
          '茄子！！（雖然唔知發生緊乜）😁',
        ],
        bean: [
          '我盡力跳到最高喇！有冇影到我？📸',
          '全場最細粒但最搶戲！✨',
        ],
        peachy: [
          '雙重兔耳仔出鏡！可愛爆燈🎀📸',
          '茄子！記得認住粉紅帽係大B 2號！',
        ],
        chloe: [
          'Say my name! 全場焦點係我😎📸',
          '雜誌封面級婚禮合照！✨',
        ],
        ribbonWhite: [
          '哈！無影腳式茄子！！🥋📸',
          '恭喜新婚！今晚擂台見！🥊',
        ],
        ribbonTan: [
          '紮穩馬步！一張都唔會郁！🥋📸',
          '恭喜結B婚B！武運昌隆！🎉',
        ],
        shaggy: [
          '垂耳一甩，全場最型！🌹📸',
          'ROSE 祝福你哋毛毛永遠軟熟！✨',
        ],
        heartie: [
          '心心冷衫大放送！恭喜結B婚B❤️📸',
          '大B認證：全村最甜大合照！✨',
        ],
        velvet: [
          '小黑裙配閃光燈，型到裂！🖤📸',
          '哎呀跳起又俾條頸飾掃到塊面😂',
        ],
        poppy: [
          '咔嚓！袋入面啲喜糖差啲飛出嚟🍬📸',
          '兔頭袋同我一齊恭喜結B婚B！🎉',
        ],
      },
    },
    rabbitNames: {
      barnaby: '巨B',
      clover: '木咀兔',
      bluebell: '訓覺兔',
      maple: '花裙兔',
      plum: '白雪雪兔',
      willow: '蠢蠢',
      bean: '吊頸兔',
      peachy: '大B 2 號',
      chloe: 'Say my name',
      bride: '婚B',
      groom: '結B',
      ribbonWhite: '白色粗腳兔',
      ribbonTan: '啡色粗腳兔',
      shaggy: 'ROSE',
      heartie: '大B',
      velvet: '黑裙兔',
      poppy: '手袋兔',
      noel: '聖誕兔',
      founderWang: '王柏然',
      founderLeung: '梁敏嬋',
      haohao: '皓皓兔',
      gege: '哥哥兔',
      aiba: '相葉雅兔',
      canolaOilKing: '芥花籽油王',
      peanutOilKing: '花生油王',
    },
    rabbitLines: {
      barnaby: [
        '離開辦公椅透透氣～',
        '邊個話我肥？我係毛多！',
        '張辦公椅係我嘅王座！',
        '跳得咁高會唔會變太空兔？',
        '大兔兔都要跳高高！',
        '係咪到下午茶時間？',
        '做兔最緊要開心同有得瞓',
        '巨B出巡中，請讓路～',
        '我坐架鮮藍 Aygo 啱啱好填滿晒😂',
        '兩粒大木鈕係我嘅型格標誌！',
        '有冇人見過我張辦公椅去咗邊？',
        '腳大先企得穩呀嘛！',
        '誰想坐我膊頭睇風景？',
        '吹風最啱企喺高地啦～',
        '攬住我肯定暖過暖爐！',
        '大腳板一踩，草都彈返起！',
        '頭先見啲鴨仔排隊行好得意🦆',
        '行多兩步當做今日運動！',
        '巴士後座係我嘅 VIP 位🚌',
        '粉紅滑梯好似細咗少少😂',
        '巨型抱抱免費供應中！',
        '今個下午曬到毛毛暖笠笠☀️',
      ],
      clover: [
        '細細隻都要去冒險！',
        '點解對腳咁短行極都唔到…',
        '我唔係呆，我係思考兔生',
        '木咀唔代表無思想㗎！',
        '我條碎花裙靚唔靚～',
        '細粒先容易食晒啲好嘢～',
        '等等我呀大兔兔！',
        '嘩，好多靚花花～',
        '行兩步要抖三分鐘…',
        '件麻布背心係我阿媽縫嘅（講笑）',
        '誰動了我的碎花裙？！',
        '我雖然木咀，但我心入面好多戲！',
        '望住朵雲飄呀飄，好治癒☁️',
        '我係全村最淡定嘅小兔～',
        '唔好睇我細粒，我行得超穩！',
        '聞到草香，心情即刻滿分🌿',
        '今日要揀朵最靚嘅小花！',
        '企喺巨B隔離好似粒花生😂',
        '阿藍同阿蛋黃今日好精神🌸',
        '盪千秋離地五厘米已經好爽！',
        '小屋入面啲燈光好溫暖🏠',
        '慢慢行先睇到更多風景～',
      ],
      bluebell: [
        '再瞓五分鐘…真係五分鐘咋',
        'zZz…紅蘿蔔…zZz…',
        '行咗三步好攰，要攤一攤',
        '唔好叫醒我，除非有零食！',
        '我條格仔巾係我嘅被仔！',
        '數下我有幾粒圓鈕！',
        '啱啱瞓醒仲想瞓～',
        '同大家一齊跳跳下～',
        '小屋張床我霸咗位啦！🛏️',
        '夢見自己變咗一條大紅蘿蔔…',
        '今日行程：瞓覺、食飯、再瞓覺',
        '眼瞓到連耳仔都唔想郁…',
        '唔好問我幾點，總之係午睡時間',
        '太陽曬到好暖，眼皮好重…☀️',
        '行路嗰陣合埋眼應該冇事掛？',
        '邊度有軟枕頭我就去邊度～',
        '再打個哈欠我就滿血復活！',
        '夢入面有條無限長嘅滑梯💤',
        '紅格仔巾隨時變身小被仔！',
        '巨B肚腩係五星級枕頭⭐',
        '而家開啟省電模式 15%…',
        '今日計劃：曬太陽然後瞓覺',
      ],
      maple: [
        '我呢條係限量版復古花裙！',
        '唔好踩爛我啲花呀！',
        '今日造型100分滿分～',
        '行路都要行得優雅啲',
        '邊隻兔又喺度打交？',
        '出嚟曬下太陽先！',
        '我對白耳朵好軟熟～',
        '今日啲風好舒服～',
        '無褲着條連身裙先涼爽嘛！',
        '轉個圈裙擺會飄起㗎～✨',
        '去水塘邊影張文青相先！',
        '啲鴨仔好似望緊我條花裙🦆',
        '花裙唔可以起皺，行慢少少～',
        '今日啲光線影側面最靚📸',
        '連微風都識得幫我吹起裙擺！',
        '揀衫揀咗半個鐘，值回票價～',
        '草地係我嘅專屬花園🌸',
        '飲杯下午茶先夠優雅嘛☕',
        '黃昏嘅水塘金閃閃好浪漫🌇',
        '花拱門影相角度一百昏📸',
        '花籃單車同我條裙超夾🚲',
        '唔好行太急，保持繪本感✨',
      ],
      plum: [
        '唔好整污糟我啲白毛呀！',
        '跌落泥地我會喊㗎…',
        '我係全村最白最滑嘅兔！',
        '有冇人帶咗濕紙巾？',
        '紫色圍裙加分加到爆～',
        '陣間一齊返去午睡？',
        '跟住朋友仔周圍行～',
        '啲草地好軟綿綿呀！',
        '行遠少少個BBQ爐，驚燻黑😂',
        '白雪雪保養秘訣：日日曬太陽！',
        '邊個用泥腳踩過嚟？！',
        '紫色配格仔，永遠唔會過時～',
        '今朝已經拍走晒啲塵啦✨',
        '我白到差啲同舊雲撞色☁️',
        '落雨嘅話我堅決唔出門！',
        '聞落去有淡淡嘅陽光味～',
        '圍裙袋入面收埋咗條手帕！',
        '乾淨企理，心情都靚啲💜',
        '好彩冇沾到黃色花粉🌼',
        '夜晚路燈下我自帶反光💡',
        '頭頂舊白雲係我孖生兄弟☁️',
        '拍拍身就繼續白到發光✨',
      ],
      willow: [
        '咦？我頭先諗緊乜話？',
        '我朵藍花係咪歪咗？',
        '行行下唔記得咗要去邊…',
        '左定右呀？不如原地轉圈！',
        '訓覺兔！你又喺度瞓覺呀？',
        '張枕頭真係好好瞓…',
        '轉個圈睇下條裙～',
        '今日好開心呀！',
        '我叫蠢蠢但我其實好聰明…掛？',
        '1+1等於…三隻紅蘿蔔！🥕',
        '點解隻鴨仔識游水我唔識？',
        '頭先邊個推我落地？！（已經唔記得）',
        '咦？我隻左腳係邊隻話？',
        '頭先同邊個傾完偈呢…🤔',
        '如果我跳高啲，會唔會掂到雲？',
        '唔記得件事係咪就唔會有煩惱？',
        '好似漏咗啲嘢…算啦唔緊要！',
        '條牛仔短褲今日都好襯我～',
        '跟住香味行就搵到BBQ🔥',
        '一、二、咦係蝴蝶飛過🦋',
        '水塘個倒影同我好似樣！',
        '今日背熟咗路（應該係）📍',
      ],
      bean: [
        '我得手掌咁大隻咋！',
        '巨B唔好踩親我呀！',
        '啲草高過我個頭啦…',
        '細粒一樣可以跳超高！',
        '我要坐喺手掌心～',
        '條間條衫配紫裙最可愛！',
        '喂～向下望呀，我喺度！',
        '迷你兔兔出動！',
        '唔好再叫我吊頸兔啦（好啦叫啦）😂',
        '我坐入單車花籃啱啱好！',
        '一陣風吹過我會唔會飛走？💨',
        '細細隻先係全村最強隱藏Boss！',
        '一粒棉花糖大過我成個頭🍡',
        '今日要挑戰跳過三朵雛菊！',
        '行一步我要細步跑十步呀！',
        '企喺木橋望落去好似懸崖😂',
        '我係全村最輕嘅飛天小兔！',
        '捉迷藏我從來未輸過✨',
        '草地對我嚟講係熱帶雨林🌿',
        '揸車要墊三個枕頭先睇到😂',
        '執到粒超圓嘅小石頭！',
        '迷你兔號巴士船長上任🚌',
      ],
      peachy: [
        '我頂粉紅耳仔帽好唔好睇？',
        '唔好拉我粒粉紅波波呀！',
        '戴住帽出街完全唔怕凍～',
        '間條長袖衫最舒服啦！',
        '睇我兩隻粉紅大耳仔！',
        '兔兔戴兔仔帽，雙重可愛！',
        '今日去唔去燒棉花糖呀？',
        '拉一拉繩仔就暖笠笠～',
        '我係大B 2號，唔好認錯大B！',
        '大B有心心冷衫，我有粉紅帽！',
        '兩粒波波搖下搖下好治癒～',
        '戴住帽開耳仔直升機仲型！🚁',
        '粉紅色係世界上最溫柔嘅顏色🎀',
        '頂帽軟綿綿，當枕頭都得！',
        '今日微風好啱戴帽散步～',
        '邊個又想偷掂我粒波波呀？',
        '條間條衫百搭又唔怕過時！',
        '同大B企埋一齊會唔會變雙胞胎？',
        '一二一二，波波節拍器🎀',
        '粉紅毛毛超人準備出動🦸',
        '今日粒波波值 100 分！',
        '大小B秘密協會永遠溫馨❤️',
      ],
      chloe: [
        '我條白毛領好暖又時髦～',
        '黑色長袖襯花裙最靚！',
        '今日影相要擺個靚甫士～',
        '好香呀，有人燒緊嘢食？',
        'Say my name! 你記唔記得我個名？😎',
        'You\'re goddamn right！我最型！',
        '黑衫配白毛領，全村最潮！',
        '唔好講笑，我其實係時裝總監～',
        '拳館定教堂？我去行catwalk！',
        '叫得出我個名先准同我抱抱！',
        '黑與白配碎花，經典永存✨',
        '行過廣場記得望我一眼😎',
        '我對造型嘅要求係100分！',
        '毛領一戴，氣場即刻兩米八！',
        '邊個想請教我穿搭秘訣？',
        '影相唔使濾鏡，我自帶光芒📸',
        '啲鴨仔偷學我行貓步🦆',
        '時尚唔受季節同溫度限制！',
        '草地時裝週 VIP 位有限✨',
        '每一步都要當係巴黎伸展台',
      ],
      bride: [
        '我條白色婚紗閃令令呀✨',
        '結B你去咗邊呀～？',
        '唔好踩到我塊頭紗呀！',
        '今日係最幸福嘅兔兔婚禮💍',
        '教堂門口紅地氈正係我嘅伸展台！',
        '記得封大利是呀，唔收散銀🧧',
        '結B再唔過嚟影相我就上擂台！🥊',
        '頭上粒珍珠閃到盲呀✨',
        '邊隻兔想搶我個花球？💐',
        '結完婚第一件事：去BBQ慶祝！',
        '今日啲雲都好似心心形狀💕',
        '婚禮進行曲喺我腦海播緊♪',
        '結B唔好偷偷地食晒啲喜糖！',
        '條裙擺咁長，轉圈超夢幻✨',
        '人情簿寫滿晒我哋嘅好朋友～',
        '花拱門下面嘅風特別甜💐',
        '蛋糕最頂粒士多啤梨係我嘅🎂',
        '好開心全村兔仔都嚟祝福💕',
        '陣間拋花球唔好用力過猛😂',
        '結B記得幫我看實個蛋糕！',
      ],
      groom: [
        '着住銀灰西裝係咪好型？',
        '婚B今日最靚啦～💍',
        '西裝骨骨都要跳高高！',
        '袋巾唔可以歪㗎！',
        '收齊人情今晚請全村食燒烤🧧',
        '婚B話今晚輸咗擂台要洗碗…💦',
        '新郎哥好忙㗎，又要迎賓又要收利是',
        '銀灰西裝反光反到好似明星✨',
        'PayMe / FPS / 現金全部歡迎！',
        '婚B我錯啦唔好打我面呀😂',
        '煲呔歪咗未？幫我睇睇～',
        '今日要保持全場最帥氣笑容🤵',
        '迎賓迎到對腳仔有少少酸！',
        '其實洗碗都係愛老婆嘅表現啦💕',
        '結婚蛋糕一定要留最大嚿俾婚B🎂',
        '呢套西裝着落仲挺過巨B件褸！',
        '綁條煲呔綁咗十五分鐘😂',
        '今晚BBQ派對全村任食🔥',
        '包觀光巴士度蜜月好熱鬧🚌',
        '人情全部存入慶祝基金🧧',
      ],
      ribbonWhite: [
        '橙色波點絲帶最搶眼～',
        '啡色粗腳兔等等我呀！',
        '唔著衫淨係綁絲帶最涼爽！',
        '我哋係最夾嘅孖公仔～',
        '粗腳唔係肥，係下盤穩！🥋',
        '每日三百下無影腳，基本功！🦵',
        '拳館個沙包俾我踢爆咗三個！',
        '啡色粗腳兔，擂台見！！🥊',
        '有冇兔想拜我為師？',
        '我隻右腳踢出嚟有風聲㗎！💨',
        '拉完筋先可以跳得更高！',
        '今日目標：踢夠五百下！',
        '絲帶飛起嗰刻最有宗師範🥋',
        '粗腳唔止好打，跑得仲快！',
        '邊個想試下我招輕功水上漂？',
        '打完拳記得一齊抱抱和好～',
        '轉轉盤抗暈特訓完成🎠',
        '滑梯俯衝無影腳研發中🛝',
        '打完拳最啱分條燒番薯🍠',
        '功夫孖寶永不言敗！🥋',
      ],
      ribbonTan: [
        '薄荷綠波點絲帶好清新～',
        '白色粗腳兔一齊去玩啦！',
        '自然毛毛先最舒服～',
        '今日天氣啱晒曬太陽！',
        '粗腳門掌門人在此！🥋',
        '白色粗腳兔，你招飛腳仲未夠快！',
        '練完功夫最啱食條燒紅蘿蔔🥕',
        '紮馬紮到地都震呀！💥',
        '邊個夠膽上擂台挑戰我？🥊',
        '功夫兔都要記得飲多啲水～',
        '薄荷綠配陽光，睇見都精神！',
        '習武先習德，唔准亂推細兔🥋',
        '早睡早起，馬步先紮得穩！',
        '今日陣風好適合練掌法💨',
        '白色粗腳兔，一齊跑個圈熱身！',
        '靜心打坐三分鐘，功力大增✨',
        '鴨仔太極班招生失敗🦆😂',
        '練功夫係為咗守護大家🥋',
        '彈床單腳紮馬差啲翻筋斗！',
        '粗腳門精神：又型又溫柔～',
      ],
      shaggy: [
        '我隻垂耳係我嘅招牌呀～',
        '毛長長最啱攬住瞓覺！',
        '深藍格仔蝴蝶結好紳士～',
        '行慢啲呀，大毛球嚟緊啦！',
        'ROSE 登場，自帶BGM～🌹',
        '隻右耳懶得企起身，垂住最型！',
        '我啲毛咁長，梳一次要三個鐘😂',
        '去水塘邊吹吹風，做隻優雅大兔～',
        '邊個話我似熊仔？我係兔！！',
        '大腳板踩草地最舒服啦～',
        '垂耳跟住步伐搖下搖下♪',
        '想攬嘅話要排隊拎籌㗎😂',
        '今日個格仔蝴蝶結特別挺！',
        '聽住風聲散步，好似拍MV咁🌹',
        '毛毛軟到連自己都想摸！',
        '大隻兔仔通常心腸最軟㗎～',
        '隻右耳堅持垂住先夠型🌹',
        '腦入面作緊首新歌啦啦啦♪',
        '尋日BBQ啲烤腸味仲喺度😂',
        '一飛起隻垂耳就會自動企直！',
      ],
      noel: [
        '聖誕快樂！揀份禮物啦～',
        '邊個幫我包起咗隻耳仔？',
        '金色蝴蝶結係我自己綁㗎！',
        '唔理幾月，呢度日日都係聖誕節🎄',
        '燈飾閃令令，過嚟影相打卡啦✨',
        '聖誕禮物盒入面裝滿好運🎁',
        'Ho Ho Ho～有冇乖乖地唔好推人？',
        '行攰咗就返禮物攤抖下啦～',
        '猜下今年邊隻兔最乖？🎄',
        '叮叮噹～我心入面唱緊聖誕歌♪',
        '燈飾一著，成個廣場都暖晒✨',
        '禮物紙唔夠用，差啲包埋自己😂',
        '日日都有節日氣氛最開心！',
        '有緣行過嘅兔送你一個祝福🎁',
        '好想試下坐觀光巴士派禮物🚌',
        '條紅絲帶配我件衫最應節！',
        '全村十八隻兔全部滿分乖🎄',
        '你今日都做得好棒呀🎁',
        '冇落雪都有聖誕奇蹟✨',
        '好心情神秘禮盒限量供應！',
      ],
      poppy: [
        '我個兔頭手袋都有對粉紅耳仔㗎！',
        '估吓我袋入面有幾多粒糖？',
        '揹好個袋，出發去野餐啦！',
        '士多啤梨糖定彩虹糖好呢？🍬',
        '黑毛配酒紅裙，下午茶最優雅☕',
        '啲鴨仔成日望實我個袋入面啲零食🦆',
        '邊個想嚟我嘅草地野餐派對？🧺',
        '我個兔頭袋細細個，但係百寶袋嚟㗎✨',
        '今日帶咗秘製紅蘿蔔曲奇！',
        '酒紅色裙擺喺陽光下好顯眼～',
        '袋入面仲收埋咗一塊野餐布！',
        '口痕嘅時候食粒糖最治癒🍬',
        '我啲黑毛係絲絨質感㗎🖤',
        '水塘邊嘅微風啱晒開茶會☕',
        '行路嗰陣個袋輕輕搖好得意👜',
        '幫你睇下袋入面仲有冇糖～',
        '我個兔頭袋叫做「小白耳」！',
        '籌備緊優雅下午茶派對☕',
        '袋底搵返張秘密野餐地圖🗺️',
        '檸檬糖定士多啤梨糖好呢🍬',
      ],
      velvet: [
        '我條頸飾係個粉紅色兔頭呀！',
        '我一跳，佢對耳仔就掃到我塊面，好痕呀！',
        '數吓我身上有幾多隻兔耳仔？',
        '着住黑裙轉個圈俾你睇～',
        '小黑裙配粉紅兔飾，反差萌滿分🖤',
        '東南面草地吹風好舒服～',
        '唔好睇我着黑裙，我其實超甜㗎✨',
        '白雪雪兔企我隔離就好似黑白湯圓！',
        '小黑裙最唔怕坐草地污糟🖤',
        '條頸飾係我最珍貴嘅寶物🎀',
        '靜靜地睇大家玩都好幸福～',
        '今日啲風啱啱好吹起條裙擺！',
        '酷酷嘅外表下係一顆棉花糖心🍡',
        '邊個想同我一齊去跳彈床？',
        '黑與粉紅係世上最夾嘅配色✨',
        '得閒過嚟小屋門口搵我傾偈呀～',
        '夜晚着黑裙開啟隱形模式🖤',
        '同自己個影子練轉圈圈💃',
        '其實我係「優雅黑裙怪盜」！',
        '今晚想同大家開草地舞會✨',
      ],
      heartie: [
        '我件心心冷衫好暖好軟熟❤️',
        '兩條帽繩成日飄來飄去～',
        '牛仔短褲配針織衫最潮！',
        '入屋瞓定去燒嘢食好呢？',
        '大B係正版，大B 2號係粉紅帽！',
        '一隻眼睇世界一樣咁靚✨',
        '我雖然左眼盲，但我直覺超準！',
        '邊個又拉我條冷衫帽繩呀？😂',
        '胸口啲心心係送俾大家嘅❤️',
        '今日心情好，去開耳仔直升機！🚁',
        '記住幫大家泊好架車先放心🅿️',
        '着件暖笠笠冷衫，幾時都咁舒服！',
        '大B 2號今日有冇乖乖地呢？',
        '太陽出嚟啦，草地好香呀☀️',
        '一個抱抱可以解決九成煩惱❤️',
        '我行路慢，係因為要睇實大家～',
        '全村最強行動充電寶在此❤️',
        '車泊好、大家開心就最安樂🅿️',
        '隨時過嚟靠住我充下電～',
        '兔兔王國每日都咁幸福✨',
      ],
      haohao: [
        '平時喺 256 前台返兼職，出嚟透下氣好舒服～ 🏢✨',
        '唔知哥哥又去咗邊度曳呢？希望唔好又走去撳我個鐘！🔔🐰',
        '今日套季節制服係咪好精神呀？💛',
        '256 Residence 嘅包裹全部都幫大家收得好穩陣！📦',
        '見到公園咁多街坊兔仔玩，好開心呀～ 🌳',
        '陣間買啲紅蘿蔔乾返去請哥哥食！🥕',
      ],
      gege: [
        '喺公園行下散步先，陣間再去 256 搵細佬皓皓玩～ 🌳😜',
        '今日兼職做壽司師傅握咗超多三文魚壽司！🍣🔪',
        '頭先幫 256 Reception 掃完地，雲石地閃令令！🧹✨',
        '我件深藍心心冷衫配牛仔短褲係咪好型先？💙',
        '皓皓企喺前台矮凳仔上面真係好搞笑，忍唔住想蝦下佢！😏🔔',
        '公園空氣好清新，散完步就返 10/F 開壽司檔！🌳🍣',
        '雖然成日蝦皓皓，但其實我好錫呢個細佬㗎～ 💛',
        '邊個想試下哥哥兔兼職握嘅招牌壽司？🍣✨',
      ],
      aiba: [
        '哈囉各位街坊兔仔！今日天氣好好，一齊散步好開心呀～ ☀️💚',
        '我係相葉雅兔！叫我「相葉ちゃん」就得啦，完全唔使客氣～ 😊✨',
        '試下送個 Wink 俾大家……（哎呀又兩隻眼一齊合埋咗哈哈！）😆💦',
        '兔兔國啲兔仔全部都好得意！令我諗起以前拍《志村動物園》嘅日子呀～ 🐰💚',
        '得閒歡迎大家去我千葉老家「桂花樓」食炒飯同春卷，我請客呀！🍜🥟',
        '今日暫時冇《相葉學》外景任務，周圍散步同大家傾下偈最寫意～ 🌿☀️',
        '有冇兔仔想一齊打棒球或者籃球呀？我最鍾意大家一齊熱血玩！⚾🏀',
        '梁敏嬋成日揮綠色手燈支持我，真係好感動……不過王柏然好似有啲呷醋？😅💚',
        '呢個翡翠綠星星襟章係我嘅幸運色，見到綠色就覺得充滿元氣！💚✨',
        '唔小心又天然呆講錯嘢添哈哈～做明星最緊要大家開心笑下嘛！😄',
      ],
    },
    nightRabbitLines: {
      barnaby: [
        '嗡嗡——願原力與巨B同在！⚡',
        '夜晚由絕地巨B守護兔兔王國！',
        '呢把光劍好型，唔知斬唔斬到紅蘿蔔？',
        'I am your... 巨型毛公仔！😂',
        '邊個半夜唔瞓覺？舉起雙耳！',
        '嗡——嘩，差啲揮到自己隻耳仔！',
        '黑暗勢力同肚餓一齊退散！✨',
        '咦？邊度有電筒光閃下閃下？',
        '夜巡完去BBQ爐邊搵宵夜～',
        '光劍開到最光，當埋電筒用！',
      ],
      bluebell: [
        '噓……我唔係偷嘢，我係搵宵夜……🔦',
        '蒙咗面應該冇兔認得我啦掛……',
        '（躡手躡腳）紅蘿蔔倉喺邊邊呢……',
        '咦？前面點解有把藍色光劍？！💦',
        '偷一粒棉花糖應該唔會俾人發現……',
        '朝早瞓覺，夜晚先係我嘅主場！😈',
        '（照下左邊…照下右邊…）安全！🔦',
        '如果俾巨B捉到，我就話我夢遊！',
        '條紅格仔巾咁搶眼，收埋啲先……',
        '神秘蒙面大盜「怪盜訓覺」出動！',
      ],
    },
    defaultLines: ['你好呀朋友！', '今日天氣真好～', '跳呀跳！'],
    flyNpcLines: [
      '耳仔直升機起飛啦！🚁',
      '睇我飛上天呀～✨',
      '喺上面望落去好靚！',
      '螺旋槳全速轉動！🚁',
      '塔台塔台，兔兔請求降落！',
      '飛過屋頂啦！好似雀仔咁～',
      '唔使買機票自己飛！✈️',
    ],
    parkNpcLines: {
      trampoline: [
        '彈床彈到上太空啦！🤸‍♀️',
        'BOING!! 好高好刺激呀！',
        '再彈高啲！睇見全條村啦！',
      ],
      spinner: [
        '轉轉盤轉到好暈呀哈哈！🎠',
        '好快呀！個世界喺度轉～',
        '千祈唔好鬆手呀！🌀',
      ],
      swing: [
        '千秋盪得好高呀～✨',
        '吹住風盪千秋最治癒！',
        '推高啲呀朋友仔！',
      ],
      seesaw: [
        '蹺蹺板一上一下好好玩！',
        '邊個過嚟同我玩蹺蹺板？',
        '上嚟啦～我唔會重得過巨B㗎😂',
      ],
      slide: [
        '滑梯好好玩呀！咻——🛝',
        '再爬上去瀡多一次！',
        '呢條粉紅滑梯超滑溜～',
      ],
    },
    kungfuStanceLines: [
      '佛山黃飛鴻在此！🥋',
      '睇我經典起手式！',
      '粗腳門功夫，請指教！',
      '傲氣面對萬重浪～！🥋',
      '男兒當自強！睇招！',
      '氣沉丹田…準備起飛腳！',
    ],
    kungfuKickLines: [
      '佛山無影腳！！🦵💥',
      '接我一記飛腳！哈呀！！',
      '粗腳神功！起飛腳！！🦵',
      '無影連環腿！！💥',
      '十連踢！睇唔清我隻腳啦！',
      '粗腳旋風踢！！🌪️🦵',
    ],
    laiseeAskLines: [
      '多謝晒！人情利是呢？🧧',
      '人情收 PayMe 定現金呀？🧧',
      '擺酒人情幾時俾呀～💍🧧',
      '飲咗喜酒未？利是嚟！🧧',
      '人情唔使多，公價就夠啦～🧧',
      '快啲封封大利是俾我哋！🧧',
      '掃個二維碼過數人情都得㗎📱🧧',
      '人情簿記低咗你個名啦！😂',
    ],
    laiseeReplyLines: [
      '哎呀唔記得帶銀包！💦',
      '好啦好啦，俾封大利是你哋！🧧',
      '又問人拎人情？！😂',
      '遲啲轉數快過數俾你哋啦～',
      '用十條紅蘿蔔頂人情得唔得？🥕',
      '我件衫冇袋㗎邊有錢呀！😂',
    ],
    chapelPhotoLines: [
      '過嚟教堂影張靚相呀！📸✨',
      '紅地氈花拱門影相最靚！快啲過嚟～💐📸',
      '一、二、三，笑一個！📸💍',
      '新郎新娘喺教堂等你合照呀～👰🤵📸',
      '快啲過嚟打卡影婚紗相啦！✨📷',
      '企埋嚟一齊影大合照啦！🎉📸',
      '呢度光線最好，過嚟影張相先走！☀️📸',
    ],
    hitByVehicleLines: [
      '嘩呀！！被車撞飛上天啦！！🚀💫',
      '救命呀！兔兔變飛彈啦！！💥',
      '司機唔睇路㗎？！飛得好高呀😵',
      '哎呀！空中轉體三周半！🌀',
    ],
    vehicleLaunchLines: [
      '救命呀連人帶車飛起咗！！🚗🚀',
      '大車欺負細車呀！！💥',
      '我架車識飛啦！！✈️😂',
    ],
    chiefLecture: {
      doorOccupiedHint: '吊頸兔村長捉咗訓覺兔入村長室訓緊話 📋😤（入去睇下！）',
      chaseChiefLines: [
        '訓覺兔！！企喺度唔好走！！跟我返村長室訓話！！😤🏛️',
        '又係你訓覺兔！成日做壞事，村長今日一定要好好教育你！！📋💢',
        '咪再跑啦訓覺兔！我細粒但係跑得超快㗎！！💨🐰',
      ],
      chaseSleepyLines: [
        '嘩！！村長點解細細粒跑得咁快㗎！！救命呀！！😱💦',
        '我只係借條被訓一陣啫⋯⋯唔好捉我去訓話呀！！🙈💨',
        '呼哈⋯⋯可唔可以等我訓完晏覺先聽村長訓話呀！！😪🏃',
      ],
      stallTheftChaseChiefLines: [
        '訓覺兔！！趁聖誕檔撞爛仲敢偷禮物？！即刻跟我返村長室訓話！！🎄😤🏛️',
        '木咀兔同花裙兔都睇到啦！！偷聖誕禮物罪加一等，咪走！！📋💢',
        '仲戴住個賊仔頭巾偷禮物？！本村長今日實捉你返辦公室寫悔過書！！💨🐰',
      ],
      stallTheftChaseSleepyLines: [
        '慘啦！！連吊頸兔村長都嚟捉我！！我放低咗份禮物㗎啦！！😱🎄💦',
        '村長救命呀我只係幫聖誕兔睇住份禮物咋⋯⋯唔好拉我入辦公室呀！！🙈💨',
        '嘩木咀兔你竟然告狀叫村長嚟！！我下次唔敢再偷聖誕禮物啦！！😭🏃',
      ],
      catchLines: [
        '捉到你啦訓覺兔！！即刻跟村長返村長室檢討！！🏛️😤',
        '走唔甩㗎啦！乖乖地跟本村長入辦公室聽訓話！！📋🐰',
      ],
      caughtLines: [
        '唔好拉我隻耳仔呀村長⋯⋯我去村長室就係啦 😣💦',
        '唉又俾吊頸兔村長捉正⋯⋯今晚又要寫悔過書啦 😭📝',
      ],
      escortChiefLines: [
        '行快兩步！陣間喺創村夫婦幅相前面好好反省！！🏛️😠',
        '今次唔聽足三十分鐘訓話，唔准返廣場木凳訓覺！！📋💢',
      ],
      escortSleepyLines: [
        '好眼訓呀⋯⋯邊行邊瞌眼瞓得唔得㗎村長⋯⋯😪💦',
        '我下次真係唔敢再去偷聖誕禮物同偷訓人哋張床啦⋯⋯🙈',
      ],
      afterChiefLines: [
        '訓話完畢！記住下次唔准再做壞事呀訓覺兔！！📋🐰',
        '再俾我發現你偷禮物或者偷訓人哋張床，罰抄村規一百次！！😤✨',
      ],
      afterSleepyLines: [
        '終於聽完村長訓話啦⋯⋯快啲返廣場木凳補眠先 😪💤',
        '對耳仔聽訓話聽到軟晒⋯⋯下次一定乖（大概係啦）🙈💨',
      ],
      officeExchanges: [
        {
          chiefLine: '訓覺兔！！昨晚你又戴住面罩去聖誕兔個檔口偷禮物，仲諗住賴貓？！🥷🎄💢',
          sleepyReply: '唔、唔係偷呀村長⋯⋯我係幫聖誕兔試下啲禮物重唔重啫⋯⋯😅💦',
          startlesSleepy: true,
        },
        {
          chiefLine: '仲有！！今朝又有街坊投訴你偷偷地走入人哋間屋偷訓人哋張床！！🛏️😤',
          sleepyReply: '因為人哋張被真係好暖好軟熟嘛⋯⋯唔小心就訓著咗 🙈💤',
        },
        {
          chiefLine: '你睇下我身後創村夫婦幅相！我哋條村咁和諧，點可以俾你日日周圍搗蛋？！🖼️📋',
          sleepyReply: '對唔住呀村長⋯⋯我對住創村夫婦發誓，聽日先再曳——唔係，以後都乖！💦🐰',
        },
        {
          chiefLine: '喂！！訓覺兔！！我同你訓緊話你居然企喺度瞌眼瞓？！醒呀！！💢😤',
          sleepyReply: '嚇！！我有聽呀村長！！呼哈⋯⋯好似真係有少少眼訓 😪😱',
          sleepyDozes: true,
          startlesSleepy: true,
        },
        {
          chiefLine: '上次你仲揮住條紅格頸巾召喚雷神閃電，嚇到成個廣場啲兔仔彈起！！⚡😠',
          sleepyReply: '嗰條係雷神披風嘛⋯⋯我諗住表演下魔術啫 🧣😅',
        },
        {
          chiefLine: '今日罰你寫五百字《兔兔乖乖守則》反省書，寫完要蓋村長大印先准走！！💮📝',
          sleepyReply: '五、五百字？！我寫到第五個字就會訓著㗎啦村長！！😭💤',
          sleepyDozes: true,
        },
      ],
    },
    pushLines: [
      ['嘿嘿！推你落地！😈', '哎呀！！邊個推我？！😵'],
      ['輕輕推一推～💨', '嘩呀！跌咗落草地啦！💦'],
      ['呢個位係我嘅！*推*', '救命呀我起唔返身！😂'],
      ['突襲推推掌！', '唔好推呀好暈呀～😵'],
      ['試下你軟唔軟熟！*推*', '喂！毛公仔都會痛㗎！'],
      ['兔兔保齡球！*撞*', '全倒！！救命呀～🎳'],
    ],
    ringKungfuLines: [
      ['擂台切磋！粗腳無影腳！🥊', '放馬過嚟！黃飛鴻傳人！🥋'],
      ['今日邊個先係拳王？！💥', '睇我凌空飛腳KO你！🦵'],
      ['叮叮叮！第一回合開始！🔔', '粗腳門絕招出擊！🥋'],
      ['你隻腳粗定我隻腳粗？！', '打贏嗰個食晒啲燒烤！🍖'],
    ],
    ringWeddingLines: [
      ['花球拋去邊？擂台見真章！🥊💐', '結B唔會讓賽㗎！💥'],
      ['婚後第一場擂台賽！🔔', '敢唔敢同新娘打呀結B？！💍'],
      ['今晚邊個洗碗？打過先算！🥊', '好！婚B接招啦！😂'],
      ['結婚蛋糕歸邊個食多啲？！🎂', '一拳定勝負啦！🥊'],
    ],
    hugLines: [
      ['*大大力攬住！*', '好軟好舒服呀～'],
      ['暖笠笠抱抱！', '永遠係好朋友～'],
      ['過嚟攬下先！', '嘻嘻，好毛茸茸～'],
      ['抱抱時間～！', '最鍾意毛公仔攬攬！'],
      ['借你啲毛暖下手～', '唔准鬆手呀！'],
      ['充下電先～*攬*', '滿血復活！'],
      ['今日份治癒抱抱送達！💕', '軟綿綿好幸福～'],
      ['攬完唔准推我落地呀！', '應承你（暫時）哈哈～'],
    ],
    fightLines: [
      ['喂！我條紅蘿蔔呀！', '係我嘅先啱！*拍*'],
      ['*啪啪啪啪！*', '毛毛手掌防禦！'],
      ['輪到我坐辦公椅啦！', '唔俾你！*篤篤*'],
      ['接招啦！*噗*', '哈哈，枕頭大戰！'],
      ['唔好扯我隻耳仔！', '係你郁手先㗎！'],
      ['無敵兔兔連環拳！', '好軟完全唔痛哈哈！'],
      ['我先見到架鮮藍 Aygo！', '邊個快手邊個贏！*拍*'],
      ['停手停手，好痕呀！😂', '唔停！繼續毛毛攻擊！'],
    ],
    leungAibaFanPairs: [
      [
        '啊啊啊係相葉ちゃん！！綠色應援手燈準備好晒！你今日笑容好治癒呀！！😍💚✨',
        '多謝梁敏嬋支持呀！見到你咁開心我都充滿元氣啦～ 😊💚',
        '喂梁敏嬋！！唔准對住佢揮綠色應援燈望到心心眼呀！！😤💦',
      ],
      [
        '相葉雅兔！！就算你唔識單眼 Wink 兩隻眼一齊眨都一樣可愛到暈呀！！💖😍',
        '哈哈俾你發現咗添！下次請你同王柏然一齊去我老家桂花樓食炒飯呀～ 🍜😊',
        '唔使請我啦！！淨係唔好成日電暈我老婆得唔得呀相葉雅兔？！😤',
      ],
      [
        '哇！！相葉ちゃん行過呀！！又親民又有禮貌，唔怪得我係你頭號綠擔鐵粉！！🤩💚',
        '唔好咁講啦我會怕醜㗎～得閒一齊喺村入面散步呀！😄🌿',
        '可惡……點解佢咁親民咁好人，搞到我呷醋都唔好意思發脾氣呀！！😣💦',
      ],
    ],
  },
  en: {
    pageTitle: 'Rabbit Kingdom — Cozy 3D Plush World',
    appTitle: 'Rabbit Kingdom',
    appSubtitle: 'Sunlit Meadow & Cottage Village',
    controls: {
      move: 'Move',
      moveBackLock: 'Fwd/Back · Turn L/R',
      sprint: 'Sprint',
      hop: 'Hop',
      fly: 'Ear Helicopter 🚁',
      kungfu: 'Kung Fu 🥋',
      shove: 'Shove 👋',
      talk: 'Talk 💬',
      fish: 'Fish 🎣',
      feedDuck: 'Feed Ducks 🦆',
      orbit: 'Orbit',
      zoom: 'Zoom',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      clickRabbitKey: 'Click Rabbit',
      switchRabbit: 'Switch Rabbit 🐰',
      lockBack: 'Lock Back',
      lockBackBtnOff: '🎥 Lock Back',
      lockBackBtnOn: '🔒 Lock Back',
    },
    settings: {
      btnLabel: 'Settings',
      title: '⚙️ Settings',
      tabDisplay: '🎨 Display',
      tabAudio: '🔊 Audio',
      tabControls: '🐾 Controls',
      tabData: '💾 Data',
      timeLabel: 'Time of Day',
      auto: '🕒 Match System Time',
      morning: '🌅 Morning',
      afternoon: '☀️ Afternoon',
      dusk: '🌇 Dusk',
      night: '🌙 Night',
      autoHintPrefix: 'Currently matching clock: ',
      qualityLabel: 'Graphics / Performance',
      qualityLow: '🔋 Low',
      qualityMedium: '⚖️ Medium',
      qualityHigh: '✨ High',
      qualityHintLow: 'Shadows & dynamic lamp lights off — smoothest on phones',
      qualityHintMedium: 'Balanced visuals & frame rate for mobile devices',
      qualityHintHigh: 'Sharp resolution & soft shadows for desktop / flagship devices',
      bgmLabel: '🔊 Audio & Volume',
      bgmOn: '🎵 Background Music: ON',
      bgmOff: '🔇 Background Music: OFF',
      bgmVolumeLabel: 'Background music volume',
      voiceTtsOn: '🗣️ Rabbit Voices: ON',
      voiceTtsOff: '🔇 Rabbit Voices: OFF',
      voiceTtsVolumeLabel: 'Rabbit voices volume',
      sfxOn: '🔊 Game SFX: ON',
      sfxOff: '🔇 Game SFX: OFF',
      sfxVolumeLabel: 'Game SFX volume',
      actionPadLabel: '🐾 Paw Action Buttons',
      actionPadReset: '↺ Reset',
      actionPadShowOn: '🐾 Show Paw Pad: ON',
      actionPadShowOff: '🐾 Show Paw Pad: OFF',
      actionPadHint: 'Picking an assigned action automatically swaps the two buttons',
      actionSlotMain: '🐾 Main Palm',
      actionSlotToe1: '🐾 Left Toe',
      actionSlotToe2: '🐾 Middle Toe',
      actionSlotToe3: '🐾 Right Toe',
      actionOptionHop: '⬆️ Hop (Honk / Bell)',
      actionOptionSprint: '⚡ Sprint (Boost)',
      actionOptionFly: '🚁 Helicopter Ears',
      actionOptionKungfu: '🥋 Kung Fu Kick',
      actionOptionShove: '👋 Playful Shove',
      resetAllLabel: '🗑️ Reset Data',
      resetAllBtn: '🗑️ Reset All (Clear Cookies)',
      resetAllHint: 'Clears all cookies, settings, backpack & gear data, then reloads',
      resetAllConfirmText: 'Clear all cookies, settings, and backpack data and start fresh?',
      resetAllConfirmBtn: 'Confirm Reset',
      resetAllCancelBtn: 'Cancel',
    },
    inventory: {
      btnBackpack: 'Bag',
      btnEquipment: 'Gear',
      tabBackpack: '🎒 Backpack',
      tabEquipment: '🎀 Equipment',
      ownerSuffix: '’s Bag',
      filterAll: 'All',
      filterEquipment: 'Gear',
      filterConsumable: 'Treats',
      emptyBag: 'Nothing here yet—try fishing, BBQ, or the Christmas stall!',
      slotEmpty: 'Empty',
      btnEquip: 'Equip',
      btnUnequip: 'Unequip',
      btnUse: 'Use',
      btnGiftTo: 'Gift ',
      btnPickFromBag: 'Pick from bag',
      consumableTag: 'Treat',
      giftHint: 'Walk near another bunny to gift items 🎁',
      giftReadyPrefix: '✨ Ready to gift: ',
      quickGiftTitlePrefix: '🎁 Gift to ',
      quickGiftHint: 'Tap to gift — gear is tried on right away ✨',
      quickGiftEmpty: 'No items to gift right now~',
      wornTag: 'Worn',
      outfitBarePlush: 'Bare plush bunny (no outfit 🐰)',
      obtainedPrefix: 'Added to bag: ',
      rareFoundPrefix: '🌟 Rare treasure found: ',
      giftedBubble: 'A little gift for you! 🎁',
      receivedGiftLines: [
        'Whoa, for me?! Thank you so much! 💕',
        'I love it! Keeping it safe in my backpack! ✨',
        'You are the sweetest bunny friend ever! 🎁💖',
      ],
      receivedEquipGiftLines: [
        'Whoa, putting it on right away—how do I look?! ✨💖',
        'I love it! Trying it on for you right now! 🎀💕',
        'Thank you so much! It feels so cozy on me~ 🎁✨',
      ],
      slots: {
        head: 'Head',
        neckFace: 'Neck / Face',
        bag: 'Bag',
        hand: 'Held',
        outfit: 'Outfit',
      },
      rarity: {
        common: 'Cozy',
        special: 'Signature',
        rare: 'Rare',
      },
    },
    mobile: {
      hop: 'Hop',
      honk: 'Honk',
      bell: 'Bell',
      sprint: 'Sprint',
      boost: 'Boost',
      fly: 'Fly',
      kungfu: 'Kung Fu',
      shove: 'Shove',
    },
    bbq: {
      promptStart: 'Press E to BBQ 🔥',
      promptStartFish: 'Press E to Grill Caught Fish 🐟🔥',
      promptStop: 'Press E to Stop',
      eatNowBtn: 'Eat Now 😋 (G)',
      swapFood: 'Swap Food',
      roastingStatus: 'Sizzling: ',
      readyPrefix: 'Toasted! Yummy ',
      eatingStatus: 'Munching: ',
      backpackGrillBtn: 'Grill at BBQ 🔥',
      foods: {
        marshmallow: 'Marshmallow 🍡',
        sausage: 'Sausage 🌭',
        corn: 'Butter Corn 🌽',
        carrot: 'Honey Carrot 🥕',
        sweetPotato: 'Sweet Potato 🍠',
        fish: 'Caught Fish 🐟',
      },
      npcLines: [
        'Smells amazing! Save me a sausage!',
        "Don't burn the marshmallow~",
        'Ooh, roasted corn please!',
        'BBQ time is the best time!',
      ],
      fishCarryLines: [
        'Fresh catch! Taking this straight to the BBQ pit! 🐟🔥',
        'What a plump fish! Time to grill it over the coals! 🏃💨',
        'Fresh pond fish secured—BBQ feast incoming! 🐟✨',
        'This fish is going to taste amazing charcoal-grilled! 😋🔥',
      ],
      fishRoastLines: [
        'Sizzling my freshly caught fish over the fire—smells heavenly! 🐟🔥',
        'Nothing beats grilling a fish you caught yourself! 🎣🔥',
        'Crisping up to a golden brown—almost ready to eat! ✨🐟',
        'Whoa, that charcoal-grilled fish aroma is unreal! 😋🔥',
      ],
      fishEatLines: [
        'Mmm!! Freshly caught and straight off the grill—so sweet and juicy! 🐟😋✨',
        'Crispy skin, tender meat, piping hot! Pure bliss~ 🐟🔥💕',
        '10/10 charcoal-grilled pond fish!! Gotta catch another soon~ 😋🌟',
        'So delicious! Catching and grilling it myself makes it twice as tasty! 🐟✨',
      ],
      eatLines: [
        'Piping hot right off the skewer—so good! 😋🔥',
        'Yum!! Time to roast another one~ ✨😋',
        'Crispy, smoky, and delicious! 🔥💖',
      ],
    },
    mulledWine: {
      promptOrder: 'Press E for Mulled Wine 🍷',
      promptStop: 'Press E to Put Cup Down',
      inviteBtn: 'Invite Bunny (G)',
      fullBtn: 'Stall Full',
      pouringStatus: 'Noel is pouring your mulled wine… 🍷✨',
      drinkingStatus: 'Cozy spiced mulled wine! 🍷✨',
      noelPourLines: [
        'Coming right up~ Fresh spiced mulled wine, careful it’s hot! 🍷✨',
        'Pouring you a generous mug with orange & cinnamon! 🍊🍷',
        'Here you go~ Guaranteed to warm your fluffy ears! ❄️🍷',
        'Piping hot mulled wine! Merry Christmas~ 🎄🍷',
        'Just simmered a fresh pot, enjoy while it’s steaming! ✨🍷',
      ],
      noelSelfPourLines: [
        'Pouring myself a cozy mug to stay warm~ 🍷✨',
        'Gotta taste-test today’s cinnamon batch~ 😋🍷',
      ],
      playerDrinkLines: [
        'Mmm~ So warm and cinnamon-y! 🍷❤️',
        'Ahhh, nothing beats hot mulled wine by the stall! ✨🍷',
        'Thanks Noel! Best mulled wine in the village! 🎄🍷',
        'Sweet, spiced, and super cozy~ 🍊🍷',
      ],
      npcOrderLines: [
        'Noel~ One mug of mulled wine please! 🍷',
        'Smells like cinnamon heaven! Pour me a cup! ✨',
        'Could really use some warm mulled wine right now~ ❄️🍷',
        'One steaming mulled wine, please! 😆🍷',
      ],
      npcDrinkLines: [
        'Ahh~ That warms me right up! 🍷❤️',
        'Cinnamon and orange is such a cozy combo~ 🍊✨',
        'Drinking mulled wine at the Christmas stall is peak holiday vibes! 🎄🍷',
        'So good I might ask for a refill! 😋🍷',
        'Cheers, bunnies! Warm and toasty~ 🥂🍷',
        'Coziest corner in the whole village~ ❄️❤️',
      ],
      inviteLines: [
        'Ooh yes! Coming right over for mulled wine! 🍷💨',
        'Save me a mug! I’m on my way! 🏃💨',
        'Let’s warm up at the Christmas stall together! 🎄🍷',
        'Did someone say mulled wine?! Count me in! ✨🍷',
      ],
    },
    clothingStall: {
      promptBuy: 'Press E to Buy Clothes 👗',
      staffingSuffix: 'is staffing the stall ✨',
      shopTitle: '👗 Bunny Boutique Stall',
      shopkeeperPrefix: 'Shopkeeper: ',
      featuredBadge: '⭐ Shopkeeper’s Pick',
      exclusiveBadge: '🛍️ Stall Exclusive',
      wearingBadge: 'Wearing ✓',
      ownedBadge: 'Owned',
      buyAndWearBtn: 'Buy & Wear',
      buyToBagBtn: 'To Backpack',
      wearNowBtn: 'Wear Now',
      footerHint: 'All purchased outfits are saved in this bunny’s backpack (I) 🎒',
      boughtAndWoreToast: 'Bought & equipped “{name}”! ✨',
      boughtToBagToast: 'Bought “{name}” and placed it in your backpack! 🛍️',
      equippedToast: 'Equipped “{name}”! 👗',
      filterAll: 'All',
      filterWorld: '🌍 World Costumes',
      filterVillage: '🎀 Village Daily',
      filterGenderAll: 'All',
      filterGenderMen: '♂️ Men',
      filterGenderWomen: '♀️ Women',
      genderMenTag: 'Men',
      genderWomenTag: 'Women',
      regionLabels: {
        india: '🇮🇳 India',
        china: '🏮 Hanfu',
        japan: '⛩️ Kimono',
        africa: '🌍 Africa',
        europe: '👑 Royal Court',
        western: '🤠 Cowboy',
        middleEast: '🕌 Middle East',
        streetSport: '🏀 Street & Sport',
        otherWorld: '✈️ More Nations',
      },
      buyerHappyLines: [
        'Yay! Love my new “{name}” outfit! 👗✨',
        'Ooh~ “{name}” looks so cute! Thank you! 🛍️💖',
        'Fresh outfit acquired! “{name}” suits me so well! 🎀✨',
      ],
      sellerThanksLines: [
        'Thank you for shopping! That looks amazing on you~ 🛍️💖',
        'Great taste! You’re going to turn heads all over the village~ ✨👗',
        'Come back anytime for more fresh styles! 🎀🛍️',
      ],
      chloeOpenLines: [
        'Say my name’s boutique stall is open! Come pick a fresh outfit~ 👗✨',
        'My shift at the clothing stall! Say my name for a special discount~ 😉🛍️',
        'Fluffy collars and floral skirts just arrived—come take a look! ✨🎀',
      ],
      chloeSellLines: [
        'Ooh, this floral skirt would look amazing on you—wanna try it? 👗✨',
        'Trendsetter picks! Put this on and you’ll steal the spotlight~ 🛍️💖',
        'Limited-edition pieces today—once they’re gone, they’re gone! 😆👗',
        'Handpicked by Say my name—cozy, cute, and totally stylish! ✨🎀',
        'Grab a new outfit here, then sip mulled wine across the lane! 📸👗',
      ],
      mapleOpenLines: [
        'Maple’s vintage floral dress stall is open~ Come browse gently! 🌸👗',
        'Brought out my prettiest floral dresses today—come have a peek~ 🌷✨',
        'Soft cottagecore outfits freshly hung on the rack! 💐🛍️',
      ],
      mapleSellLines: [
        'This autumn floral dress twirls so gracefully~ 🌸👗',
        'Every piece is freshly pressed and super soft to the touch! 🌷✨',
        'Take your time and check the mirror for your favorite floral dress~ 🪞💐',
        'Add a little ribbon or scarf for the sweetest cottage look! 🎀🌸',
        'Today’s special—every dress comes with a matching bow! 👗🎁',
      ],
      velvetOpenLines: [
        'Velvet’s noir boutique is open… bunnies with taste, step right up. 🖤👗',
        'Running the stall today. Want something effortlessly chic? Right here. 🖤✨',
        'Minimalist black dresses and tailored coats just landed. 🛍️🖤',
      ],
      velvetSellLines: [
        'Black never goes out of style. Care to try one on? 🖤👗',
        'Sharp silhouette, clean lines—instant elegance. ✨🖤',
        'No need for a sales pitch—just check the mirror beside you. 🪞🖤',
        'Selling black dresses beside a pink-roof cottage? Iconic contrast. 😏👗',
        'Feeling generous today—ten percent off for regulars. 🛍️🖤',
      ],
      customerBrowseLines: [
        'Ooh~ This dress is gorgeous! I bet it looks so cute on! 👗✨',
        'The sweaters on this rack feel so soft and cozy~ 🛍️💖',
        'Let me check the full-length mirror—hey, this really suits me! 🪞😆',
        'A clothing stall right beside the pink-roof cottage—love shopping here! 🎀✨',
        'I love this one AND that one… how do I even choose?! 👗💭',
        'Excuse me! Do you have this outfit in my size? 🛍️✨',
      ],
      customerTryOnLines: [
        'Trying on “{name}”~ Whoa, it actually suits me so well! 🪞✨',
        'Ooh! Putting on “{name}” gives me a totally fresh vibe! 👗💖',
        'Look at me in “{name}”! Let me do a quick twirl by the mirror~ ✨🎀',
        'Testing out “{name}”~ Such an awesome style! 🌍👗',
        'Trying “{name}” on for size—how do I look, everyone? 🪞😆',
      ],
      customerBuyCarryBagLines: [
        'I’ll take “{name}”! Changing back and carrying it home in my bag~ 🛍️✨',
        'Sold on “{name}”! Please pack it up—I’ll carry it in a shopping bag! 🛍️💖',
        'Love “{name}”! Swapping back to my usual outfit and taking it in my tote~ 👜🎀',
        'Thanks! I’ll carry “{name}” home in this cute bag so I can stroll comfortably~ 🛍️😆',
      ],
      customerFinishNoBuyLines: [
        'Fun trying on “{name}”~ Changing back to my own outfit for now! 👗✨',
        '“{name}” was super cute, but I’ll change back and maybe buy it next time! 🪞💫',
        'Thanks for letting me try it on~ Back to my usual look! 🎀👋',
      ],
      advisorOpinionLines: [
        '{target}! “{name}” looks AMAZING on you—you gotta get it! 👗✨',
        'Whoa~ {target}, you look ten times cooler in “{name}”! 😆👍',
        'The colors of “{name}” match your fur so well! 💖🪞',
        'Hmm, super cute! Do a little spin so we can see the back, {target}~ 👀✨',
        'Ooh! {target} looks ready for a world tour in “{name}”! 🌍🎉',
        'Try one more to compare—though “{name}” is already a 10/10! 🤔👗',
        'Unanimous vote from the fashion squad! “{name}” is a winner, {target}! 👏💖',
      ],
      advisorEncourageBuyLines: [
        'Great pick! Carry it home in your bag—you’ll rock it later! 🛍️✨',
        'Yes! So glad we helped you choose that one~ 👜😆',
        'Let’s all wear our new outfits for a group photo next time! 📸💖',
      ],
      advisorPraiseLeungLines: [
        'Whoa~ Man Sim, you look SO gorgeous in that!! 10/10 elegance! 👗✨',
        'What amazing taste, Man Sim—that outfit makes you glow! 💖🪞',
        'So pretty, Man Sim! It looks tailor-made just for you! 👏💕',
        'Stunning!! Man Sim looks like a total movie star in this! ✨👗',
        'That color is so flattering on you, Man Sim—Pak Yin is going to be speechless~ 😆💖',
        'Prettiest look in the whole boutique! Definitely get this one, Man Sim! 🛍️✨',
      ],
      sellerDiscountPromoLines: [
        'Man Sim! Buy 1 Get 1 Free on EVERYTHING today—try on more!! 🏷️✨',
        'Flash Sale! Buy 1 Get 1 Free plus 20% off today, Man Sim! 🎉🛍️',
        'VIP Buy-One-Get-One-Free deal just for you, Man Sim! Try them all! 💖🏷️',
        'Special boutique promo! Buy 1 Get 1 Free all morning, Man Sim! 🎊👗',
      ],
    },
    pond: {
      promptFishStart: 'Press H to Fish 🎣',
      promptFishStop: 'Press H to Reel In',
      promptFishReel: 'Press H to Catch! 🐟',
      promptFishLeave: 'Leave',
      promptFeedDuck: 'Press B to Feed Ducks 🦆',
      statusFishing: 'Waiting for a bite…',
      statusBite: 'Bite! Press H to reel it in!',
      statusCaughtPrefix: 'Caught: ',
      statusNoFish: 'Reeled in to check… no fish yet! Casting again~ 🎣',
      statusFedDuck: 'The ducks are swimming right over! 🦆',
      statusBirdSnatched: 'Oh no! Cheeky birds snatched the crumbs — none left for the ducks! 🐦💨',
      statusHandAndHeadAmbush: 'A bird snatched the bait right out of your hand—and others are pecking your head!! 🐦💢',
      statusTooFar: 'Walk closer to the pond first!',
      catches: [
        { label: 'Golden Koi 🐠', color: '#ff9a3c' },
        { label: 'Chubby Clownfish 🐡', color: '#ff6b4a' },
        { label: 'Mini Blue Minnow 🐟', color: '#4da6ff' },
        { label: 'Sparkly Pink Fish 🩷', color: '#ff85b3' },
        { label: 'Carrot Fish 🥕', color: '#f57c20' },
        { label: 'Emerald Dace 🐟', color: '#52c47c' },
      ],
      npcFishLines: [
        'Today I catch the big one! 🎣',
        'Shh~ don’t spook the fishies~',
        'So peaceful by the pond~ 🌊',
        'Fishing is all about patience~',
        'Maybe a golden koi will bite!',
      ],
      npcCatchLines: [
        'Whoa! I caught a fish! Off to the BBQ pit! 🐟🔥',
        'Nice catch! Grilled fish tonight! 🎣',
        'Look at this plump fish I reeled in! 😆🐟',
        'Fresh out of the pond—straight to the grill! 🔥',
      ],
      npcFeedLines: [
        'Here duckies, yummy crumbs! 🦆🍞',
        'Plenty for everyone~',
        'Aww look how fast they paddle! 💛',
        'Eat up, little duckies!',
      ],
      playerBirdSnatchLines: [
        'Hey! Those birds stole all the crumbs! 🐦💨',
        'Aww, the poor ducks got nothing to eat! 🦆💦',
        'Shoo, cheeky birds—that bread is for the ducks!',
        'Whoa, mid-air snack heist by the sparrows! 🐦',
      ],
      npcBirdSnatchLines: [
        'Hey! A bird just snatched the ducks’ bread! 🐦',
        'Oh no, the ducks didn’t get a single bite~',
        'Those sparrows are way too fast! 💨',
      ],
      playerHandAmbushLines: [
        'Ow!! It stole the bait right out of my hand AND they’re pecking my head!! 🐦💢',
        'Help! My head is NOT a bread crumb!! 😵🐦',
        'Shoo! You already took my bread, leave my ears alone!! 💢',
        'Whoa! Ambushed by birds before I could even toss it!! 🐦💨',
      ],
      npcHandAmbushLines: [
        'Ow! They stole it from my hand AND pecked my head!! 🐦💢',
        'Help! The birds are pecking my head!! 😵',
        'Stop pecking me, your buddy already took the bread! 🐦',
      ],
    },
    spinner: {
      enterPrompt: 'Press E to Ride 🎠',
      exitPrompt: 'Press E to Get Off',
      spinBtn: 'Press R to Spin Faster 💨',
      inviteBtn: 'Invite Bunny (G)',
      fullBtn: 'Full',
      inviteLines: [
        'Coming! Save me a spot on the spinner! 🎠💨',
        'Wait for me! Don’t spin off yet! ✨',
        'Yay, let’s spin together~ 🏃💨',
      ],
      speedFast: 'Spinning fast!',
      speedTurbo: 'Way too fast!! 🌀',
      dizzyLabel: 'Dizzy',
      dizzyLines1: [
        'Whoa~ getting a little dizzy~ 😵‍💫',
        'So fast! Slow down a bit~',
        'Wait... is the sky spinning?! 🌀',
      ],
      dizzyLines2: [
        'Too dizzy!! Make it stop!! 😵',
        'Help! I see spinning stars!! ⭐',
        "I can't hold on much longer!!",
      ],
      flingLines: [
        'Waaaah—I am flying off!! 💨',
        'Whoa!! *plop* onto the grass!! 💫',
        'Oof~ everything is still spinning!! 😵‍💫',
      ],
      npcBoostLines: [
        'Hehe! Spinning it faster!! 💨',
        'Hold on tight! Speeding up!! 🌀',
        'Faster, faster! So much fun! ✨',
      ],
    },
    balloon: {
      enterPrompt: 'Press E — Board Balloon 🎈',
      exitPrompt: 'Press E — Step Off',
      waitPadPrompt: 'Waiting for Balloon to Land… 🎈',
      ascendBtn: 'Press R — Ignite & Ascend 🔥',
      descendBtn: 'Press R — Gentle Descent 🪂',
      recallAllBtn: 'Recall All Balloons',
      boardAllBtn: 'Invite Bunnies Aboard (G)',
      allAboardBtn: 'Balloons Full 🎈',
      heightLabel: 'Alt',
      phaseDocked: 'Docked on Pad',
      phaseAscending: 'Ascending 🔥',
      phaseCruising: 'Cruising in the Sky ✨',
      phaseDescending: 'Descending',
      fieldHint: 'Bunny Balloon Field · 4 Hot Air Balloons 🎈',
      boardLines: [
        'Hopped into the wicker basket! Ready for liftoff! 🎈✨',
        'So cozy in here—fire up the burner! 🔥',
        'Hot air balloons right beside the Ferris wheel! 🎈',
        'Holding onto the basket rim—time to float above the village! 🐰🎈',
      ],
      dockedLines: [
        'Waiting on the launch pad—can’t wait to lift off! 🎈✨',
        'Looking up at this giant colorful balloon feels amazing! 🌈🎈',
        'Ropes checked and basket steady—ready for burner ignition! 🔥🐰',
        'So comfy inside the wicker basket—let’s take to the sky! 🎈',
      ],
      launchLines: [
        'Burner on!! Floating up into the sky! 🔥🎈',
        'Liftoff! Rabbit Kingdom looks like a storybook miniature! ✨',
        'Up, up, and away on warm golden air! 🔥',
        'Leaving the ground behind—hold onto your ears! 🎈🚀',
      ],
      ascendingLines: [
        'Fwoosh—the warm burner is carrying us higher and higher! 🔥🎈',
        'Whoa! The launch pad is shrinking right beneath our paws! 👀✨',
        'Feel that crisp sky breeze—still climbing! 🌬️🐰',
        'Almost up to the puffy clouds now! So exciting! ☁️🎈',
      ],
      cruiseLines: [
        'What a dreamy view of the Ferris wheel and village! 🎈🎡',
        'Drifting gently on the breeze feels magical~ ☁️',
        'Best panoramic seat in Rabbit Kingdom! ✨',
        'Floating peacefully in the open sky—my ears feel so breezy~ 🌬️🎈',
        'Feels like I could reach right out and pet a cloud! ☁️✨',
      ],
      nightCruiseLines: [
        'All the warm golden village street lamps sparkle below us tonight! 🌙💡✨',
        'Glowing balloons drifting beneath the stars and Northern Lights—pure magic! 🌌🎈',
        'Stars and emerald aurora above, cozy lantern-lit village below~ ⭐✨',
        'A night balloon flight in the cool breeze is the dreamiest view! 🌙🎈💛',
      ],
      ferrisViewLines: [
        'Whoa! We’re gliding right past the Ferris wheel—hi, capsule bunnies! 🎡👋',
        'Watching the giant Ferris wheel turn from a balloon is spectacular! 🎡✨',
        'We’re actually floating higher than the very top of the Ferris wheel! 🎈🎡',
      ],
      villageViewLines: [
        'Look down—the central plaza and cottages look like tiny storybook models! 🏡👀',
        'From up here, all of Rabbit Kingdom looks like a painted picture book~ 📖✨',
        'I can spot the pond, chapel, and playground all at once! ⛪🦆🎈',
      ],
      lakeViewLines: [
        'Look at the sparkling Big Lake and the Aurora Glass Igloos below! 🌊❄️✨',
        'The winding river and arched bridge look like a silver ribbon from the sky! 🌉💧',
        'I can even spot the Taiwanese night market behind Giant B’s cabin! 🎯🧋🎈',
      ],
      descendingLines: [
        'Floating gently back down—the meadow is getting closer! 🪂🎈',
        'Such a smooth descent back to the launch pad—like a cloud elevator~ ☁️✨',
        'Almost touching down—I already want to fly up again! 🎈💛',
      ],
      cloudBlowLines: [
        'Whoa! We just spun that cloud like a top! ☁️🌀😂',
        'Beep beep! Balloon coming through—clouds, make way! 🎈💨',
        'Haha! That marshmallow cloud went flying sideways! ☁️😆',
        'Wait, did we just squish that cloud into a pancake?! ☁️🤣',
        'Turbo balloon breeze—even the clouds have to dodge us! 💨🎈',
        'Oops, sorry Mr. Cloud! Didn’t mean to make you dizzy~ ☁️😂',
      ],
      exitLines: [
        'Soft landing! That balloon flight was unforgettable! 🎈',
        'Back on solid ground—what a view up there! ✨',
        'Let’s come back at night to see the glowing balloons! 🌙🎈',
      ],
      callLines: [
        'Wait for me! I want a hot air balloon ride too! 🎈💨',
        'Balloon festival time—here I come! ✨',
        'Yay! Let’s float above the village together! 🎈',
      ],
      fireworkSleepyLines: [
        'Hehe~ Lighting fireworks down here for your balloon! 🎆✨',
        'No napping right now—town center firework show!! 🎇🎈',
        'Boom! Boom! How do the fireworks look from up there~ 🎆',
        'Launching even more! Private balloon firework finale! ✨🎆',
      ],
      fireworkHelperLines: [
        'Balloon overhead! Lighting fireworks in the town center! 🎆🎈',
        'Look down! Town center firework show is starting! 🎇✨',
        'Boom! Celebrating your flight over the plaza! 🎆',
        'Sending sparkling fireworks right up to your basket! ✨🎈',
      ],
      fireworkPrepLines: [
        'Huh? What is {name} doing over there? 🤔',
        'Wait—what is {name} up to in the plaza? 👀',
        'Hey, look! What is {name} doing? 🤔✨',
        'What is {name} setting up with that red box? 👀',
      ],
      fireworkThrowLines: [
        'Ack, blocked! Tossing the firework box straight to the plaza! 🎇🙌',
        'Can’t get through—long-distance firework toss to town center! 🎆💨',
        'No time to walk! Launching the firework box to the center! 🚀🎇',
      ],
      fireworkRiderLines: [
        'Whoa!! It’s {name} setting off fireworks right below us! 🎆✨',
        '{name} is launching fireworks down there—watching from a balloon is magical! 🎇🎈',
        'So pretty!! Thank you {name} for lighting up the whole sky! 🎆',
      ],
      fireworkSpectatorLines: [
        'Look! {name} is setting off fireworks for the hot air balloon! 🎆🎈',
        'It’s {name} launching the fireworks in the plaza! So pretty! 🎇✨',
        'Hey, that’s {name} putting on a firework show for the balloon! 🎆💕',
      ],
    },
    ferris: {
      enterPrompt: 'Press E to Ride Wheel 🎡',
      exitPrompt: 'Press E to Exit Wheel',
      speedNormalBtn: 'Speed: Cozy (R)',
      speedFastBtn: 'Speed: Fast 💨 (R)',
      speedTurboBtn: 'Speed: TURBO 🌀 (R)',
      speedPausedBtn: 'Speed: Paused (R)',
      boardOneBtn: 'Call 1 Bunny Up (N)',
      boardPairBtn: 'Call 2 Bunnies Up (J)',
      boardAllBtn: 'Board All Bunnies in Order (G)',
      boardingBtn: 'Boarding in Order',
      allAboardBtn: 'All Bunnies Aboard ✨',
      unloadAllBtn: 'Unload All Bunnies',
      heightLabel: 'Height',
      dizzyLabel: 'Dizzy',
      queueStatus: 'In Queue',
      callLines: [
        'Yay! Lining up for the Ferris wheel! 🎡',
        'Wait for me! Joining the queue! ✨',
        'Rabbit Eye! Boarding in order~ 🐾',
        'Single file, one by one! 🎡💨',
      ],
      pairCallLines: [
        'Let’s share a pod together! 🎡💕',
        'Two by two onto the Ferris wheel~ ✨🐾',
        'Riding together in the same capsule! 🎡',
      ],
      selfRideLines: [
        'Gonna hop on the Rabbit Eye for a spin~ 🎡✨',
        'Feeling like a sky-high view right now! 🌟',
        'Time for a cozy Ferris wheel ride! 🐾',
      ],
      boardLines: [
        'My turn! This open pod is gorgeous! ✨',
        'All aboard! Going up into the sky~ 🎡',
        'Can’t wait to see the whole village from up top! 🌟',
        'Buckled in! Lift-off! 🚀🎡',
      ],
      rideLines: [
        'Whoa! I can see the whole Rabbit Kingdom! 🌟',
        'The cars in the parking lot look so tiny! 🚗✨',
        'Building 256 is right next door! 🏢',
        'Just like the real London Eye! 🎡',
        'Such a cozy sky-high view up here~ ☁️',
      ],
      dizzyLines1: [
        'Whoa!! Why is the Ferris wheel spinning so fast?! 😵‍💫',
        'Hey!! Isn’t this supposed to be a relaxing ride?! 🌀',
        'Getting dizzy up here~ slow down!! 💫',
      ],
      dizzyLines2: [
        'HEEELP!! It’s a giant turbo hamster wheel!! 🌀😵‍💫',
        'Sky and ground are swapping places!! 💫',
        'I’m seeing stars everywhere!! ⭐⭐⭐',
      ],
      exitLines: [
        'That Ferris wheel ride was amazing! 🎡',
        'Back on the ground! What a view! ✨',
      ],
      proposeBtn: 'Propose 💍 (M)',
      proposeWaitingBtn: 'Waiting for ChunChun… 💍',
      proposeRisingBtn: 'Rising to the top… 💍✨',
      proposeSuccessBtn: 'She said YES! 💖💍',
      proposeStatusWaiting: 'Big B is waiting for ChunChun to board together 💍',
      proposeStatusRising: 'Holding the ring until the very top… 💍✨',
      proposeStatusAccepted: 'ChunChun said YES to Big B! 💖💍',
      proposeStageTag: 'SPECIAL EVENT · MAJOR CHAPTER',
      proposeStageTitle: 'The Ferris Wheel of Destiny',
      proposeIntroNarrator: 'Narrator',
      proposeIntroLines: [
        { speaker: 'narrator', text: 'This is one of the most important days of Big B’s life.' },
        { speaker: 'narrator', text: 'A gentle breeze brushes past the Rabbit Eye Ferris wheel. Big B takes a deep breath and quietly grips the ring tucked in his pocket…' },
        { speaker: 'bigB', text: 'Deep breath… don’t be nervous! Let’s call ChunChun so we can ride the Ferris wheel together! 💍' },
      ],
      proposeIntroHint: 'Click / Space to continue ▾',
      proposeIntroSkip: 'Skip (Esc)',
      proposeBigBBoardLine: 'ChunChun’s here! Let’s board the Ferris wheel together! 🎡💖',
      proposeCallBigBLine: 'ChunChun! Come ride the Ferris wheel with me! I have something important to ask… 💍',
      proposeChunChunComeLine: 'Big B is calling me?! Coming right over! 🐾✨',
      proposeChunChunHopInLine: 'Made it! Riding the Ferris wheel with Big B~ 🎡💖',
      proposeTopAskLine: 'ChunChun… we’re at the very top! Will you marry me? 💍💖',
      proposeTopYesLine: 'YES!! Big B, I DO!! I’m so happy~ 💖💍✨',
      proposeTopBigBHappyLine: 'Woohoo!! ChunChun said YES!! 🥰💍',
      proposeTopPromiseLine: 'The ring is so sparkly~ I’ll NEVER forget today! 💍✨',
      proposeBottomForgetLines: [
        'Huh? We’re at the bottom? …Wait, what happened up there? I totally forgot! 🤔❓',
        'Back on the ground! …Wait, did we talk about something at the top? My mind is blank~ 🐰❓',
        'We’re down! Why is Big B blushing so hard? Did something happen up there? 🤔💭',
      ],
      proposeBottomBigBShockLine: 'WHAT?! No way ChunChun!! You JUST said yes to my proposal at the top!! 😱💍💦',
      proposeBottomChunChunLeaveLine: 'Haha never mind~ I’m kinda hungry, gonna go wander around! 🐾',
    },
    bandShow: {
      startBtn: 'Aiba-tu Band Show 🎸 (B)',
      stopBtn: 'End Band Show ⏹️ (B)',
      idleHint: 'Press the side-stage button to summon Aiba-tu for a live band show! 💚🎤',
      liveHint: '🎸 Aiba-tu Live Band Show is ON! Wave your green glowsticks!! 💚✨',
      aibaIsPlayerHint: 'Haha you’re controlling me right now! Switch to another bunny to watch my show~ 🎸💚',
      entranceLines: [
        'Showtime!! Aiba-chan is sprinting to the stage for a Band Show!! 🎸💚🔥',
        'Hang tight everyone! Grabbing my guitar and heading up!! 🎤✨',
        'Ready to rock?! Aiba-tu Live is about to kick off!! 🎶💚',
      ],
      stageLyrics: [
        'What’s up Rabbit Kingdom!! Let’s rock this arena tonight!! 🎸💚🔥',
        '1, 2, 3, GO!! Raise those emerald green glowsticks high!! ✨🎤',
        '♪ Shining bright across the Rabbit Kingdom sky~ ♪ 🎶🌟',
        'Everyone by the boxing ring—jump to the beat!! Put your paws up!! 🐾🔥',
        'This guitar solo is dedicated to every single fan here!! 🎸⚡💚',
        'ENCORE!! I can hear all your cheers from up here!! 💖🎤',
      ],
      finaleLines: [
        'Thank you everyone!! Tonight was unforgettable—let’s jam again soon!! 💚🙇‍♂️✨',
        'Thank you Rabbit Kingdom!! Aiba-chan loves you all!! 🎸💖🌟',
      ],
      audienceCheers: [
        'Aiba-chan is SO cool!! 💚🎸✨',
        'ENCORE!! ENCORE!! One more song!! 🔥🎤',
        'The green glowstick sea looks amazing!! 💚🌟',
        'That guitar solo is pure fire!! 🤘🎶',
        'Wooo!! Rock on Aiba-tu!! 🎉💚',
      ],
    },
    dojoRaid: {
      triggerBtn: 'Dojo Raid! 🥋 (E)',
      statusHint: 'Challengers at the ring! Press for cinematic story 🎬',
      stageTag: 'SPECIAL EVENT · EPIC SHOWDOWN',
      stageTitle: 'The Stinky-Foot Dojo Raid',
      continueHint: 'Click / Space to continue ▾',
      skipBtn: 'Skip (Esc)',
      speakerNames: {
        narrator: 'Narrator',
        blackDog: 'Stinky-Foot Black Dog',
        whiteDog: 'Stinky-Foot White Dog',
        barnaby: 'Barnaby (巨B)',
        thickFoot: 'Thick-Foot Disciple · Bunny Zhen',
        sleepyTraitor: 'Traitor Sleepy Bunny',
        thickFootTwin: 'Tan Thick-Foot Rabbit',
      },
      storyLines: [
        {
          speaker: 'narrator',
          text: 'War drums thunder at the ring! Turning traitor, Sleepy Bunny slowly leads the two Stinky-Foot dogs up the staircase onto the stage while villagers walk over from all across town to watch!',
        },
        {
          speaker: 'whiteDog',
          text: 'Heh! Read this vertical plaque at my side—"Sick Bunnies of Rabbit Village" (兔村病夫)! Come out if you dare, Thick-Foot cowards!',
        },
        {
          speaker: 'blackDog',
          text: 'I am Black Dog of the Stinky-Foot Sect! White Dog holds the plaque and Sleepy Bunny holds my spot while I take on your whole village alone—step up and taste my Stinky-Foot Kung Fu!',
        },
        {
          speaker: 'barnaby',
          text: 'This feud has nothing to do with me… but to keep order in Rabbit Kingdom, I, Barnaby, will not stand by! Stepping into the ring!',
        },
        {
          speaker: 'narrator',
          text: 'Black Dog hasn’t even thrown a punch—just his stinky aura knocks Barnaby out while he clutches his nose! Big B and Big B #2 rush in with a long stretcher and carry Barnaby far, far away without looking back!',
        },
        {
          speaker: 'thickFoot',
          text: 'Leave Barnaby alone!! I am Bunny Zhen, disciple of the Thick-Foot Sect! (Cool nose-flick) Settle your grudge with us—Black Dog, face me in the ring right now!',
        },
        {
          speaker: 'thickFoot',
          text: 'Urgh! The stench is too overwhelming—holding my nose while fighting is throwing me off, I can’t beat him like this!!',
        },
        {
          speaker: 'thickFootTwin',
          text: 'Bunny Zhen! Catch this flower I’m tossing you!! Plug your nose to block the stink so you can focus and beat him with true Thick-Foot Kung Fu!! 🌸',
        },
        {
          speaker: 'blackDog',
          text: 'Picking wild flowers anywhere—shameful!! 😠🌸 Even with a flower on your nose, you’re still no match for me—bring it on!!',
        },
        {
          speaker: 'blackDog',
          text: 'Oh no, I’m losing ground!! Stop! Don’t fight anymore! If you wanna fight, go fight in the dance studio!! 💃😱',
        },
        {
          speaker: 'thickFoot',
          text: 'WAAA-TAAH!! Flower-powered and fully focused—take my finishing "Fragrant Shadowless Flying Kick" and blast right out of Rabbit Kingdom!! 💥',
        },
        {
          speaker: 'thickFoot',
          text: 'WAA-TAAH!! Remember this—"Rabbit Villagers are NOT Sick Bunnies!!" (Soars onto the terrace and shatters the plaque into splinters!)',
        },
        {
          speaker: 'narrator',
          text: 'STAGE CLEAR!! White Dog and Sleepy Bunny scramble down the stairs in terror—White Dog flees out of town and vanishes while Sleepy Bunny bolts back into town, and Bunny Zhen stands proud with a cool nose-flick! 🎉🥋',
        },
      ],
      bubbles: {
        sleepyLead: 'Hehe~ Right this way onto the stage, Stinky-Foot bosses! 😏🐾',
        sleepyDanceStudio: 'Stop fighting!! If you wanna fight, go fight in the dance studio!! 💃😱',
        sleepyFlee: 'Uh-oh! Time to bail!! 🏃💦',
        blackArrival: 'Stinky-Foot Sect is here! Thanks for leading us up, Sleepy! 🐾💨',
        whiteArrival: 'Look at the plaque we brought! 😏',
        twinAlert: 'Oh no! Sleepy Bunny turned traitor and led the dogs onstage!! 😱',
        whitePlaque: 'Behold: "兔村病夫"! Hahaha! 🪧',
        blackTaunt: 'Step into the ring and smell defeat! 💨',
        barnabyBrave: 'For Rabbit Kingdom order, I step up! 💪',
        blackStinkAttack: 'Haha! Knocked out by the smell before I even swing?! 🤢💨',
        barnabyKO: 'Not even hit yet… clutching my nose… too stinky… 🤢😵',
        bigBCarry: 'Hang on Barnaby! Big B #2, grab the stretcher! 🚑💦',
        bigB2Carry: 'Stretcher ready! One, two, lift! Carrying Barnaby off! 💪',
        heroEnter: 'Bunny Zhen of Thick-Foot Sect is here!! 🔥',
        twinCheer: 'Go Bunny Zhen!! Smash that plaque!! 🥋',
        heroSmash: 'Waa-TAAH!! Rabbit Villagers are NOT Sick Bunnies!! 💥',
        whiteShocked: 'Aah!! The plaque is in pieces!! 😱',
        heroStruggle: 'Ugh… the stink is distracting me, I’m losing!! 🤢💦',
        twinTossFlower: 'Catch this flower! Plug your nose and focus!! 🌸✨',
        heroFlower: 'Got it! Smells amazing—now I can focus!! 🌸🔥',
        blackFlowerScold: 'Picking wild flowers anywhere—shameful!! 😠🌸',
        heroKiai1: 'Waaa-yaaa-yaaa!! 🥋🔥',
        heroKiai2: 'Wa-TAAH!! Yaaa!! 💥',
        heroKiai3: 'Yaaa-yaaa-yaaa!! Take this!! ⚡',
        heroFinish: 'WAAA-TAAH!! Shadowless Flying Kick!! 💥🔥',
        blackKO: 'Waaah!! I’m blasting off out of the city!! 💫🚀',
        heroVictory: 'Remember this! Rabbit Villagers are NOT Sick Bunnies! 🏆🌸',
        barnabyRecover: 'Cough… thanks Big B & Big B #2… way to go, Thick-Foot!! 👏',
        blackFlee: 'Retreat!! Run for it!! 🏃💨',
        whiteFlee: 'Black Dog got launched away!! I’m fleeing out of town!! 😱🏃',
      },
      crowdArriveLines: [
        'Dojo raid!! Run to the ring! 🏃',
        'It’s the Stinky-Foot dogs!! 😱',
        'The whole village is gathering! 👀',
        'How dare they bring that plaque! 😠',
      ],
      crowdGaspLines: [
        'Oh no!! Barnaby got stink-KO’d!! 😱',
        'Whoa, I can smell it from here! 🤢',
        'Hang in there Barnaby!! 💦',
      ],
      crowdFlowerGuiltLines: [
        'Picking wild flowers feels kinda wrong… 😅🌸',
        'The gardener worked so hard growing those flowers, sigh… 🥀',
        'Cool move, but please don’t pick the flowers~ 💦',
        'The gardener is gonna be heartbroken, sigh… 😮‍💨🌷',
        'Go Bunny Zhen! Just don’t pick the flowers next time 😅',
      ],
      crowdCheerLines: [
        'Go Thick-Foot!! Awesome kick!! 🎉',
        'The plaque shattered!! So cool!! 🔥',
        'Flowers on the nose—pure genius! 🌸',
        'Black Dog is down!! Hooray!! 🏆',
      ],
    },
    swing: {
      enterPrompt: 'Press E to Swing 🌤️',
      exitPrompt: 'Press E to Get Off',
      pushBtnPrefix: 'Press R / P to Push ',
      pushBtnSuffix: ' 💨',
      pushBtnGeneric: 'Press R / P to Push 💨',
      inviteBtn: 'Invite Bunny (G)',
      fullBtn: 'Full',
      inviteLines: [
        'On my way! Swing time! 🌤️💨',
        'Yay! Push me nice and high! ✨',
        'I love the swings! Coming! 🏃💨',
      ],
      swingingHint: 'Swinging~ 🌤️',
      higherStatus: 'Higher & higher!',
      almostLoopStatus: 'Almost looping 360°!!',
      loopStatus: '360° looping!! 🌀',
      pushLines: [
        'Whoa~ push me higher!! ✨',
        'So fun! Push even harder! 💨',
        'Wheee!! So high up!!',
        'Haha this is thrilling!',
      ],
      loopLines: [
        'Waaaah—doing a full 360° loop!! 🌀',
        "Help I'm upside down!! 🤯",
        'The whole world is flipping!! ✨',
        'Whoooa!! 360° loop-the-loop!! 🌪️',
      ],
      npcPusherLines: [
        'Hold tight! Pushing you to the sky! 💨',
        'One, two, three—360° loop time!! 🌀',
        'Hang on! Big push incoming! 😆',
      ],
    },
    plazaBench: {
      sitPrompt: 'Press E to Sit on Bench 🪑',
      standPrompt: 'Press E to Stand Up',
      sleepPrompt: 'Press E to Nap on Bench 💤',
      wakePrompt: 'Press E to Wake Up ☀️',
      inviteBtn: 'Invite Bunny (G)',
      fullBtn: 'Bench Full',
      sittingHint: 'Relaxing on the sunny plaza bench~ 🌤️',
      sleepingStatus: 'Sleepy is napping soundly on the plaza bench… 💤',
      sleepyOccupiedHint: 'Sleepy took the whole bench… Press E to wake her 💤',
      sitLines: [
        'What a cozy wooden bench in the plaza~ 🌤️',
        'Soaking up the breeze and sunshine here~ ☀️',
        'People-watching from the plaza bench is the best~ 🪑✨',
        'No rush, just taking a sweet little breather~ 💛',
      ],
      sleepLines: [
        'Warm sunshine… this wooden bench is made for naps… 💤',
        'Zzz… comfiest plaza bench ever… 😴✨',
        'Just a quick five-minute snooze… promise… 💤',
        'Zzz… dreaming of fluffy clouds and carrots… ☁️💤',
      ],
      wakeUpLines: [
        'Mmm… five more minutes please~ 😪',
        'Huh? Already? I just closed my eyes… 💤',
        'Alright, alright… saving you a seat~ 🥱',
      ],
      inviteLines: [
        'Sure! Coming to sit on the bench with you! 🪑✨',
        'On my way! Let’s chill in the plaza! 🌤️💨',
        'Wait for me! I wanna sunbathe too~ ☀️',
      ],
    },
    auroraBed: {
      liePrompt: 'Press E to Lie Down & Watch Aurora 🌌',
      standPrompt: 'Press E to Get Up ✨',
      watchingStatus: 'Gazing up at the dancing Northern Lights~ 🌌💚💜',
      watchLines: [
        'Whoa! The Northern Lights are dancing right above us! 🌌✨',
        'Stargazing under the open aurora sky is pure magic~ 💚💜',
        'Feels just like Lapland under the Northern Lights~ ❄️🌌',
      ],
    },
    seesaw: {
      enterPrompt: 'Press E to Ride Seesaw ⚖️',
      exitPrompt: 'Press E to Get Off',
      pumpBtn: 'Press R / Space to Pump 💨',
      giantPumpBtn: 'Press R / Space Giant Slam 💥',
      inviteBtn: 'Invite Bunny (G)',
      fullBtn: 'Full',
      inviteLines: [
        'Coming! Let’s ride the seesaw! ⚖️💨',
        'On my way! Go easy on me! 😆',
        'Up and down we go~ 🏃💨',
      ],
      ridingHint: 'Rocking up and down~ ⚖️',
      fasterStatus: 'Rocking faster! 💨',
      maxRockStatus: 'Full-speed seesaw!! ✨',
      giantWaitHint: 'Wait for a bunny across to launch them sky-high!',
      giantReadyHint: 'Keep pressing to bounce your partner up! 💥',
      giantBounceStatus: 'Giant B powering up! Higher & higher! 🚀',
      giantMegaStatus: 'MEGA GIANT B LAUNCH!! 🚀🌟',
      bounceLines: [
        'Whoa!! I bounced off the seat!! 😆',
        'Giant B, you’re so heavy!! 💨',
        'Wheee~ floating in mid-air!! ✨',
        'Oops!! Almost lost my seat! 😂',
      ],
      megaBounceLines: [
        'HELP—Giant B launched me into orbit!! 🚀',
        'WAAAAAH!! So high yet so fun!! 🤯',
        'I can see the whole Rabbit Kingdom!! 🌟',
        'Giant B stop!! I’m a bunny rocket!! 💥',
      ],
      npcPumpLines: [
        'Hup! Pumping harder! 💨',
        'My turn to push! Up and down! 😆',
        'Turbo seesaw mode!! ⚖️✨',
      ],
    },
    car: {
      enterPrompt: 'Press E to Drive 🚗',
      exitPrompt: 'Press E to Exit',
      drivingHint: 'WASD Drive · Shift Boost · Space Honk-Hop 📣',
      honkText: 'BEEP BEEP! Bunny coming through! 📣',
      lamboEnterPrompt: 'Press E to Drive Open-Top Lambo 🏎️',
      lamboExitPrompt: 'Press E to Exit Lambo 🏎️',
      lamboDrivingHint: 'WASD Drive · Shift Turbo · Space Honk-Hop 🏎️',
      lamboHonkText: 'VROOM! Open-Top Lamborghini coming through! 🏎️✨',
      npcDriveLines: [
        'Beep beep! Going for a cruise! 🚗',
        'Make way! Bunny driver here!',
        'Wind in my ears! So fast~ 💨',
        'Anyone want a ride?!',
      ],
      recklessDriveLines: [
        'zZz... Oops, sleep-drove straight into town center!! 🚗💨',
        'WATCH OUT! Taking a shortcut through the plaza!! 😈📣',
        'Who needs roads?! Zooming through downtown!! 😂',
        'Beep beep! Reckless bunny coming through the square!! 💥',
      ],
      valetReturnLines: [
        'Who left this here? Big B is parking it back at the lot! 🅿️',
        'Valet Big B on duty~ Returning this to the parking lot! 🚗🅿️',
        'Taking this stray ride neatly back to its bay! ✨',
      ],
      valetParkedLines: [
        'All done! Parked neatly back in the lot! ✨🅿️',
        'Nice and tidy inside the parking lines! 👍🅿️',
        'Remember to park in the lot next time, everyone~ ❤️',
      ],
    },
    lampRepair: {
      dispatchLines: [
        'Another snapped lamppost? Big B to the rescue! 🔧',
        'Village handyman Big B on duty~ Going to fix that lamp! 🛠️',
        'Who bumped into the lamppost? Big B will patch it right up! 💡',
        'Grabbing my wrench! Time to repair the streetlamp! 🔧✨',
      ],
      fixingLines: [
        'Clink clank~ Tightening up the bolts! 🔧✨',
        'Reconnecting the wires and lifting it steady… 🛠️',
        'Big B craftsmanship! Almost good as new~ 💡',
      ],
      doneLines: [
        'All fixed! Standing tall and shiny again! 💡✨',
        'Good as new! Ready to light up the village tonight~ 🌟',
        'Drive safely everyone, watch out for the lamps! 👍🔧',
      ],
      byRabbit: {
        clover: {
          dispatchLines: [
            'Another snapped lamp? Tiny Muzui is here to help fix it! 🔧😐',
            'Muzui repair squad rolling out—short legs, big heart! 🛠️',
            'Deadpan face, top-tier wrench skills! On my way~ 💡',
            'Grabbing a wrench to lend Big B a paw! 🔧✨',
          ],
          fixingLines: [
            'Standing on tiptoes to tighten this bolt… hold still! 🔧😐',
            'Reconnecting the wires with maximum deadpan focus… 🛠️',
            'Tiny paws, sturdy repairs! Almost done~ 💡',
          ],
          doneLines: [
            'Deadpan-grade repair complete! Standing tall again! 😐✨',
            'All fixed! Small bunnies can fix big lampposts too! 💡🌟',
            'Watch the road next time, everyone! 👍🔧',
          ],
        },
        peachy: {
          dispatchLines: [
            'Big B #2 on lamp repair duty! Spot the pink bonnet~ 🔧🎀',
            'Need backup, Big B? Big B #2 is bringing a wrench! 🛠️',
            'Snapped lamppost? Time for Big B #2 to shine! 💡✨',
            'Pink bunny hood + silver wrench = double cute handyman! 🔧🎀',
          ],
          fixingLines: [
            'Clink clank~ Big B #2 tightens bolts just as fast! 🔧✨',
            'Careful not to tangle my pink pom-poms… wiring it up! 🛠️',
            'Big B #2 craftsmanship—just as good as the original! 💡🎀',
          ],
          doneLines: [
            'Big B #2 mission complete! Shiny and upright again! 💡🎀',
            'All done! Give credit to Big B #2 this time~ ✨🌟',
            'Good as new! Drive carefully around the lamps! 👍🔧',
          ],
        },
      },
    },
    boatReturn: {
      dispatchLines: [
        'A stray boat left out on the water? Big B will row it back! 🚣',
        'Someone left a boat away from its berth~ Big B on boat-tidy duty! 🚤✨',
        'Spotted a wandering boat—time to bring it safely back home! 🌊',
      ],
      rowingLines: [
        'Stroke, stroke~ Rowing this boat right back to its spot! 🚣✨',
        'Gliding smoothly along the water back to the berth~ 🌊',
        'Big B river express! Almost back in place! 🚤',
      ],
      doneLines: [
        'All moored! Safely back in its home spot~ 🚣✨',
        'Done! Tidy and ready for the next bunny to row! 🌟',
        'Boat returned! Enjoy the lake and pond everyone~ 💧',
      ],
      byRabbit: {
        clover: {
          dispatchLines: [
            'Another stray boat? Tiny Muzui will row it back… 🚣😐',
            'Muzui boat-tidy patrol rolling out! 🌊',
            'Found a wandering boat—bringing it back to its spot! 😐✨',
          ],
          rowingLines: [
            'Tiny strokes… heave, ho… (deadpan focus) 🚣😐',
            'Short paws, steady rowing—heading back to the berth! 🌊',
            'Guiding this boat gently back home along the water~ 😐✨',
          ],
          doneLines: [
            'Deadpan-grade docking! Back in its home spot! 😐✨',
            'All tidy! The boat is right where it belongs~ 🚣🌟',
            'Try not to leave boats drifting everywhere next time! 😐💧',
          ],
        },
        peachy: {
          dispatchLines: [
            'Big B #2 spotted a stray boat! Going to row it back home~ 🚣🎀',
            'Waterway tidy time! Big B #2 to the rescue! ✨🌊',
            'Left a boat way out there? Leave it to Big B #2! 🚤🎀',
          ],
          rowingLines: [
            'Stroke, stroke~ Captain Big B #2 returning the boat! 🚣🎀',
            'Rowing right along~ Almost back at the home berth! 🌊✨',
            'Smooth sailing with Big B #2 at the oars! 🚤',
          ],
          doneLines: [
            'Big B #2 docking complete! Back in its cozy spot! 🚣🎀',
            'All done! Credit goes to Big B #2 for tidying the boat~ ✨🌟',
            'Nicely moored! Ready for the next adventure~ 💧🎀',
          ],
        },
      },
    },
    bbqReplace: {
      dispatchLines: [
        'The BBQ fire flared up huge and burnt everything… Muzui is bringing fresh food! 🔥😐',
        'Smells crispy—too crispy! Bringing a fresh tray of corn and sausages~ 🌽🌭',
        'Burnt again? Tiny Muzui to the rescue with fresh grill ingredients! 😐✨',
        'Nobody can eat charcoal… let me trot over and swap those out! 🔥🥕',
      ],
      replacingLines: [
        'Clearing the burnt sausages and corn… placing fresh ones on! (deadpan focus) 🥢😐',
        'Careful not to singe my paws… laying out fresh corn and carrot~ 🌽🥕',
        'Out with the charred bits, in with the fresh! Muzui works fast~ 🌭✨',
      ],
      doneLines: [
        'All swapped! Fresh BBQ food is ready—watch the flames this time! 😐✨',
        'Deadpan-grade grill refresh complete! Smells delicious again~ 🌽🌭',
        'Fresh corn, sausages, and carrot on the grate! Easy on the fire! 🔥👍',
      ],
    },
    christmasStall: {
      noelShockLines: [
        'Nooo!! My Christmas stall!! 😭💦',
        'Who drove straight into my stall?! 😱💦',
        'My presents are flying everywhere!! 😭🎁',
      ],
      noelTidyLines: [
        'Phew… sweating buckets cleaning this up… 💦',
        'Gotta pick up every single piece… 😭💦',
        'So much mess left… please stop bumping things! 😵‍💫💦',
        'How am I gonna open for Christmas now… 💦🎄',
      ],
      noelScoldWillowLines: [
        'Willow!! Please stop "helping"!! 😭💦',
        'Oh no Willow! I literally just put that back!! 😫💦',
      ],
      noelScoldBluebellLines: [
        'Hey!! Bluebell, stop stealing my presents!! 🤬💦',
        'Thief!! Put that gift box back right now!! 😭🎁',
      ],
      noelDoneLines: [
        'Finally all put back together… thank you Big B!! 😭❤️',
        'Wipes sweat~ Good thing Big B was here… 🎄✨',
      ],
      willowArriveLines: [
        "Don't worry Noel! Willow is here to help! 💪✨",
        'Leave it to me! I am a tidying pro! 😆',
      ],
      willowDropLines: [
        'Whoops! Slipped! So sorry~ 💦',
        'Huh? Why did two more fall when I put one up? 😅',
        'Wait… am I making it worse?! Let me try again! 🤪',
        'Oops! How did that fly away?! 😱',
      ],
      willowGiveUpLines: [
        "Uh… maybe I'll just cheer from over here… 😅",
        "You got this Noel! I won't touch anything else~ 💦",
      ],
      bluebellSneakLines: [
        'Hehe… time to swipe a little something… 🤫🎁',
        'That present looks like it has my name on it… 👀',
      ],
      bluebellStealLines: [
        'Yoink! Thanks Santa Bunny~ 💨🎁',
        'Nobody saw me, right… hehe! 🤫',
        'Borrowing this gift as a pillow~ 🎁😴',
      ],
      bluebellStashLines: [
        'Stashing it right here, lucky me~ 😏🎁',
        'Oof kinda heavy, dropping it for a sec~ 🤭',
      ],
      bluebellCaughtLines: [
        'Eek!! Clover is scary!! Dropping it, dropping it!! 😱💨',
        'Busted!! Gotta run!! 🏃💨',
        'I—I was just guarding it for Noel!! Bye!! 😭💨',
      ],
      bluebellRetryLines: [
        "Looks like they forgot about me… let's try again! 🤫🎁",
        "Hehe, I'm back~ Definitely won't get caught this time! 👀",
        'Coast is clear… sneaking back for one more gift! 🤭🎁',
      ],
      cloverChaseLines: [
        'Hey! Stop right there, Bluebell!! No stealing!! 😠💨',
        'Clover patrol on the case!! Drop that present!! 🚨',
        'How dare you steal Christmas gifts in the chaos!! 😤',
      ],
      cloverCatchLines: [
        'Caught red-handed!! Stealing during a crash!! 😠👉',
        'Freeze! Put that Christmas present down right now!! 🚨',
        'Clover caught the sneaky thief!! Naughty bunny!! 😤',
      ],
      cloverCallChiefLines: [
        'Chief Bean!! Caught Bluebell stealing Christmas gifts—haul him to your office!! 🚨🏛️',
        'Village Chief!! Bluebell got busted swiping presents from Noel’s stall!! 😠📋',
      ],
      cloverDoneLines: [
        'Justice served! The present is safe now~ ✨',
        "Hmph, I'll catch you again if you try that! 😤✨",
      ],
      mapleScoldLines: [
        'Bluebell! How could you steal when Noel is struggling?! 😠💢',
        'Shame on you, Bluebell! Put that Christmas gift back right now!! 😤👉',
        'Good catch, Clover! Bluebell, you are so naughty!! 😠',
        'Noel is sweating trying to clean up and you steal presents?! Unbelievable!! 🤬',
      ],
      mapleCallChiefLines: [
        'Chief Bean! Get him!! Stealing Christmas gifts deserves a huge lecture!! 😤🏛️',
        'Busted, Bluebell!! Wait till the Village Chief hears about this!! 😠📋',
      ],
      mapleDoneLines: [
        "Hmph, running away so fast! Don't you dare steal again!! 😤",
        'What a nerve! Good thing the presents are safe~ 😮‍💨',
      ],
      heartieArriveLines: [
        'Whoa, what a crash! Big B is on the way to help! 🔧✨',
        "Don't panic Noel, we'll rebuild it together! 💪",
      ],
      heartieHelpLines: [
        'Lifting the frame back up! Got it! 🛠️✨',
        'Nice and sturdy! Tightening this bolt down~ 🔧',
        'One piece at a time, almost good as new! 👍',
        'Leave the heavy lifting to Big B! 💪✨',
      ],
      heartieDoneLines: [
        'All done! Looking festive again, Noel! 🎄✨',
        'Good as new! Watch out for wild drivers next time~ 👍❤️',
      ],
      barnabyArriveLines: [
        "Don't worry Noel! Giant B is coming to lift the heavy stuff! 💪✨",
        'Leave those big stall pieces to Giant B! Slow and steady~ 🐾',
      ],
      barnabyHelpLines: [
        'Heave-ho… oof, this piece is pretty heavy! 💪',
        'Carrying it nice and steady, no rush~ 🐾',
        'Giant B strength! One careful step at a time! ✨',
        'Phew… setting this one back in place! 👍',
      ],
      barnabyDoneLines: [
        'All lifted back! The stall is sturdy again~ 🎄✨',
        'Great teamwork everyone! Giant B needs a breather~ 😌❤️',
      ],
      velvetWatchLines: [
        '…(takes a drag) Quite the show. 🚬',
        "Not my problem, I'm just here to watch. 🚬😎",
        'Willow, you just dropped another one. 🚬',
        'Hang in there Noel, take your time~ 💨',
        'Peak chaos energy today. (exhales smoke) 🚬',
        'Bluebell is pretty smooth at stealing… 🚬',
      ],
      velvetDoneLines: [
        'All cleaned up? Show is over, bye. 🚬',
        'Solid entertainment. Catch you later. 🚬',
      ],
    },
    redCarpetCatwalk: {
      modelLines: {
        chloe: [
          'Say my name! This red carpet is MY runway! 😎✨',
          'Cameras ready? Say my name is hitting the catwalk! 📸💅',
          'Front of the red carpet = prime Say my name runway! ✨',
        ],
        velvet: [
          'Little black dress on the red carpet, effortless icon 🖤✨',
          'Cool runway stride, effortlessly stealing the show~ 🖤📸',
          'They lengthened the red carpet just for my catwalk! 🖤💃',
        ],
        poppy: [
          'Look how chic my bunny handbag looks on this red carpet! 👜✨',
          'Strutting the catwalk with my favorite bag, 10/10 fashion! 💅👜',
          'One handbag spin and all eyes are on me~ 📸✨',
        ],
        plum: [
          'Snow-white fur on a red carpet, pure elegance~ 🤍✨',
          'Twirl time~ Snowy Bunny is rocking the runway! 🌸💃',
          'Red carpet + lavender pinafore = haute couture! 📸🤍',
        ],
        maple: [
          'Vintage floral dress taking the runway! Get my good side~ 🌺✨',
          'Floral elegance on the red carpet, main character energy! 💐💃',
          'A limited-edition floral dress deserves a red-carpet spin~ ✨🌸',
        ],
      },
      brideScoldLines: [
        'HEY!! This is MY wedding red carpet! Stop stealing my spotlight!! 😠💍',
        'Hello?! Bride B is the star today—no catwalks stealing my thunder!! 🤬💐',
        'Get off the runway! Who let you hog the cameras in front of Groom B?! 😤👰',
        'Excuse me!! Stop photobombing my wedding red carpet!! 💢📸',
      ],
      modelReplyToBrideLines: [
        'Just borrowing it for a quick strut, Bride B~ 😜✨',
        "We're just warming up the crowd for you~ don't be mad! 💃💨",
        'The red carpet is so long, it would be a waste not to strut~ 😎✨',
        'One last pose and we are out, Bride B~ 📸💨',
      ],
      photographerApproachLines: [
        'A catwalk?! Big B #2 is grabbing the camera right now! 📸🎀',
        'Wait for me! Big B #2 coming in for red-carpet close-ups! 📷💨',
        'Fashion show time! Photographer Big B #2 reporting for duty! 📸✨',
      ],
      photographerSnapLines: [
        'Click! Gorgeous pose—hold it right there~ 📸✨',
        'Big B #2 on the lens! Give me a big smile! 📷🎀',
        'Snap, snap! Front-page red carpet shot secured! ✨📸',
        'Amazing angle! Straight onto Bunny Vogue cover! 📸🌟',
        'Caught that twirl mid-spin! Fastest shutter in the village! 📷💨',
      ],
      photographerDoneLines: [
        'That is a wrap! Big B #2 got so many great shots~ 📸🎀',
        'Super fun catwalk shoot—off to develop the photos! 📷✨',
      ],
      weddingPhotoApproachLines: [
        'Groom B & Bride B are at the arch! Big B #2 is coming to snap wedding portraits! 📸💍',
        'You two look adorable under the floral arch—let Big B #2 take your photo! 📷💐',
        'Wedding photographer Big B #2 on duty! Strike a sweet pose! 📸✨',
      ],
      weddingPhotoSnapLines: [
        'Big smiles, Groom B & Bride B! One, two, three—click! 📸💍',
        'Floral arch + happy couple = picture-perfect wedding shot! 📷💐',
        'Look right here, Bride B! Scoot closer, Groom B! Snap! ✨📸',
        'Big B #2 pro wedding photography—this one is frame-worthy! 📸🎀',
      ],
      weddingPhotoDoneLines: [
        'All done! Big B #2 captured the sweetest wedding portraits~ 📸💍',
        'Every shot is pure magic! I will print copies for you two! 📷💐',
      ],
      weddingCouplePoseLines: [
        'Thank you for taking our wedding photos, Big B #2~ 💍✨',
        'Make sure to get our best side, Big B #2! 👰🤵💕',
        'Yay~ Photos under the floral arch are so romantic! 💐📸',
      ],
    },
    founderPatrol: {
      founderName: 'Pak Yin',
      founderEnterLines: [
        'Co-founder Pak Yin reporting for village patrol! Flower shades on! 🌼😎',
        'Hello Rabbit Kingdom! Founder Pak Yin is here to inspect the village! 🏡✨',
        'Black winter jacket zipped, flower sunglasses ready—patrol time! 🌼🧥',
      ],
      founderPatrolLines: [
        'Checking in to see if all the bunnies are behaving today~ 👀🌼',
        'These yellow flower shades really shine in the village sun! 🌼😎',
        'Rabbit Kingdom is thriving—co-founder approves! 🏡✨',
      ],
      founderPlazaArriveLines: [
        'Hey everyone! Pak Yin here—wait, why are you all sprinting at me?! 🌼😅',
        'Lovely day in the plaza! How is everybunny doing? 😎✨',
        'Made it to the plaza! No need to crowd around all at once... 😅🌼',
      ],
      founderSurroundedLines: [
        'Whoa whoa! Why are you all circling around me?! 😵‍💫🌼',
        'Hold on—is this a bunny welcome ritual or a magic circle?! 😂🌀',
        'Slow down bunnies, you are making me dizzy!! 😵‍💫✨',
      ],
      founderCirclingLines: [
        'Are we done spinning yet?! My flower shades are spinning too! 🌼🌀',
        'Okay, very synchronized! Nothing weird happens next... right? 😅💨',
        'I have a suspicious feeling... wait, why are you all winding up?! 🌼😵‍💫',
      ],
      founderKickedLines: [
        'OW!! Who kicked me?! ...Oh, that is how you say hi! 😵🦵',
        'Hey! Does saying hi really require a flying kick?! 😂💥',
        'Ouch! Hi back! My flower sunglasses almost flew off! 🌼😵',
        'Another one?! My shins! Hello, hello!! 🥾💦',
        'Thanks for the... very enthusiastic greeting! My poor legs!! 😭✨',
        'Oof! Strong kick there—message received, hi!! 😂🦵',
      ],
      founderPlayerKickedLines: [
        'OW!! Even YOU kicked me to say hi?! Well hello there! 😵🦵✨',
        'Whoa, that kick packed a punch! Hi right back! 😂🌼💥',
        'Ouch! Alright, loud and clear—hi to you too! 🥾😅',
      ],
      founderFarewellLines: [
        'Alright... I have received everybunny\'s kick-greetings! Heading out now, bye! 👋🌼💦',
        'Fun patrol (ow, my shins)! See you next time, bunnies! 👋😂',
        'Patrol complete! Go easier on my legs next time—bye-bye! 🏃‍♂️💨',
      ],
      rabbitSpotLines: [
        'It is Pak Yin!! Co-founder patrol time!! 🐰✨',
        'Pak Yin is patrolling! Everybody surround him! 🏃‍♂️💨',
        'Those yellow flower sunglasses are iconic! 🌼😎',
        'Assemble, bunnies! Welcome Pak Yin!! 🎉🐰',
      ],
      rabbitCircleLines: [
        'Circling around Pak Yin~ 🌀🐰',
        'Round and round we go~ Welcome back, founder! 🎶✨',
        'A few more laps, then get ready to say hi! 😆🐾',
        'Pak Yin patrol ritual in full spin! 🌼🌀',
      ],
      rabbitKickHiLines: [
        'Hi Pak Yin!! 🥾✨',
        'Kick to say hi!! 😆🦵',
        'Hi co-founder~ take this! 🐾💥',
        'Long time no see, Pak Yin! Hi! 🥾💕',
        'Thanks for patrolling—have a friendly kick! 😜🦵',
        'Hello Pak Yin!! Cool flower shades! 🌼🥾',
      ],
      rabbitByeLines: [
        'Bye-bye Pak Yin! Come patrol again soon~ 👋🐰',
        'See ya, founder! Bring the flower shades next time too~ 🌼👋',
        'Great patrol—we will kick-greet you again next time! 😆✨',
      ],
      leungEnterLines: [
        'Tagging along for patrol today—cannot wait to watch the show from outside the ring! 😎🍿',
        'Go on ahead, Pak Yin! The bunnies are about to swarm you again! 😂🌼',
      ],
      leungWatchLines: [
        'Haha! Standing safely outside the circle watching you get surrounded~ 😂🐰',
        'This is hilarious! The mighty founder trapped in a bunny tornado! 🤣✨',
        'No way am I standing in the middle—enjoy all that bunny enthusiasm yourself! 😆👏',
      ],
      leungCheerKickLines: [
        'Nice kick!! Harder, bunnies!! 👏😂',
        'Hahaha direct hit! Give him one more for me! 🤣👟',
        'Bravo!! Kick him twice for being cheeky at home! 😂👏',
        'What a gorgeous kick! You totally earned that, Pak Yin! 🤣✨',
        'Go bunnies go! Line up nicely and take turns kicking him~ 😆👟',
        'Whoa, solid form!! Almost knocked his flower shades right off! 🌼😂',
      ],
      leungFarewellLines: [
        'Haha that was so entertaining! Come on Pak Yin, let’s go drive the Lambo or row a boat~ 👋😂',
        'Kick even harder next time, bunnies! Bye-bye~ 👋✨',
      ],
    },
    founderLeung: {
      name: 'Man Sim',
      complimentBtn: 'Compliment Her 💖',
      complimentBtnWithKey: 'Press T: Compliment Her 💖',
      playerComplimentLines: [
        'Man Sim, you look absolutely gorgeous today!! ✨💖',
        'Whoa~ Man Sim is so pretty, like a fairytale princess! 🌸💕',
        'The prettiest person in all of Rabbit Kingdom is Man Sim! 👑✨',
        'Your smile is so sweet and radiant, Man Sim~ 🥰💐',
        'You are literally glowing in that outfit! ✨👗',
        'Stunning as always, Man Sim—total goddess vibes! 💖🌟',
      ],
      complimentReplyLines: [
        'Aww~ You are so sweet! Thank you, little bunny~ 🥰💖',
        'Hehe~ Really? You just made my whole day! ✨💕',
        'Oh stop, you are making me blush! Thank you so much~ ☺️🌸',
        'What great taste! You are a hundred times smoother than Pak Yin~ 😆💖',
        'Thank you for the compliment~ You are adorable too, little bunny! 🥰🐰✨',
        'Hehe~ I dressed up specially today, so glad you noticed! 💃💖',
      ],
      complimentWangChimeLines: [
        'Gorgeous, right? That is my wife—great taste on my part~ 😎💕',
        'Of course she is! Man Sim is the prettiest in all of Rabbit Kingdom! 🌼✨',
        'Smart bunny! Keep complimenting her—happy wife, safe Pak Yin~ 😅💖',
      ],
      waitBalloonLines: [
        'When is a hot air balloon landing? I have been waiting here forever~ 🎈👀',
        'Pacing around the balloon field again... any free basket soon? 🎈✨',
        'Where did Pak Yin run off to now?! Always making me wait for a balloon! 😤🎈',
        'Such a lovely sky today—perfect for riding a hot air balloon! ☁️📸',
        'Waiting for Strawberry Sunset to touch down so we can take off~ 🍓🎈',
        'Pak Yin promised a balloon ride and he is STILL late! Wait till he gets here! 💢',
      ],
      waitWangPatrolLines: [
        'Pak Yin went off patrolling the plaza to get kicked by bunnies instead of waiting with me! 😤🎈',
        'Left me at the balloon field while he shows off his flower shades... he is in trouble! 💢',
      ],
      wangArriveLines: [
        'Honey I am here!! Do not be mad—ready for our balloon ride! 🌼😅🎈',
        'Man Sim, I made it! The bunnies swarmed me on the way over~ 🏃‍♂️💦',
        'Pak Yin reporting in (only slightly late)! Let us catch a balloon! 🎈😎',
        'Wait for me, Man Sim—sprinting over right now! The balloon has not left yet, right?! 🏃‍♂️🎈',
        'Pak Yin arriving at top speed! Your royal balloon escort is here~ 🌼✨',
        'Phew~ Ran so fast my flower sunglasses almost flew off—ready to fly with you! 😎💦',
        'Coming to whisk you up into the sky, sweetheart! Just finished saying hi to the bunnies~ 🐰🎈',
        'I am here, I am here! No frowning, Man Sim—the view up there will be amazing! 😅💕',
        'Ta-da~ Your personal hot air balloon bodyguard Pak Yin has officially arrived! 🎈🌟',
      ],
      wangVaultTeaseLines: [
        'Hey Pak Yin, you are too old for Dongguan-zai fence vaults! Watch out or you will pull your back! 🙄💢',
        'There is a perfectly good gate! Stop trying to act cool—you are getting old, careful not to fall! 😤🚧',
        'Quit showing off, Pak Yin! Vaulting fences at your age—if you faceplant I am not helping you up! 🙄😂',
        'Doing the triad fence vault AGAIN?! You are not twenty anymore, watch out or you will trip! 💢🤦‍♀️',
        'Ooooh so cool, Pak Yin (not!). You are too old for stunts—careful you do not fall flat! 😏🚧',
        'Trying to act cool jumping a fence in the dark? Watch those aging knees and just walk in! 😤🌙',
        'Look at that fence vault—do you still think you are twenty?! Watch out for back pain tomorrow! 🙄🦴',
        'The wide-open gate is literally right there! Stop copying Dongguan-zai or you will eat dirt! 😤🚪',
        'Stop acting tough jumping rails, Pak Yin! If your foot catches and you wipe out I am laughing forever! 😂🚧',
        'Oh for goodness sake, vaulting again?! Your joints are too stiff for this—stop risking your knees! 🤦‍♀️💢',
        'Watched too many gangster movies, Pak Yin? At your age one bad vault and your back is toast! 🙄🎬',
        'Jumping fences in the dark is not cool—if you scrape your knees I am not rubbing ointment on you! 😤🩹',
        'Another Dongguan-zai vault?! You are too old for this, Pak Yin—would two extra steps through the gate kill you? 😒🚧',
        'Careful not to fall, uncle! Keep showing off and those flower shades will fly right off! 😂🌼',
        'Think you are still light on your feet, Pak Yin? Watching you vault at your age gives me a heart attack! 🙄💦',
        'The entrance is three steps away and you still vault the fence—do not yell for help if you cramp up! 😤🏃‍♂️',
        'Can your lower back really handle these midnight fence stunts, Pak Yin? Fall over and I am leaving you there! 💢🌙',
        'Okay okay, super cool Dongguan-zai pose—now land safely, old man, before you twist an ankle! 😏🚧',
      ],
      groundScoldPairs: [
        {
          leung: 'Pak Yin, look at the time! My legs are tired from waiting at the balloon field!! 💢😤',
          wang: 'So sorry, Man Sim!! Next time I will line up half an hour early! 😅🙏',
        },
        {
          leung: 'Those yellow flower sunglasses AGAIN?! You look ridiculous in photos, Pak Yin! 😤🌼',
          wang: 'Hey now... all the Rabbit Kingdom bunnies said these shades are iconic! 😎💦',
        },
        {
          leung: 'I asked you to reserve a balloon—were you lying in bed scrolling your phone again?! 💢📱',
          wang: 'N-no! I was totally checking the balloon schedule... okay, calling one down right now! 😅🎈',
        },
        {
          leung: 'All you do is cook glowing mystery food and make me wait for hot air balloons! 😤🍲',
          wang: 'Mercy! After our balloon ride I will treat you to real food—no cooking by me! 😭🙏',
        },
        {
          leung: 'Hurry up, Pak Yin! The bunnies are going to take all the balloon seats! 💢🏃‍♀️',
          wang: 'Coming, coming! Speed-walking right behind you~ 🏃‍♂️💨',
        },
        {
          leung: 'Did you fall asleep in the Glass Igloo and lose track of time again, Pak Yin?! 😤⏰',
          wang: 'Never! I was just scouting out which hot air balloon looked prettiest for you~ 😅🎈',
        },
        {
          leung: 'Late to every single balloon date—do you want me to fly away with the bunnies instead?! 💢🐰',
          wang: 'Please no, sweetheart! Holding your hand right now—no bunny is stealing you away! 😭💕',
        },
        {
          leung: 'Look at you panting just from jogging over! I told you to spend more time on the treadmill! 😤🏃‍♂️',
          wang: 'Message received! Adding an extra half hour of treadmill training tomorrow~ 💦😅',
        },
        {
          leung: 'I waited ten whole minutes and Strawberry Sunset took off twice without us, Pak Yin! 💢🍓',
          wang: 'Do not worry! The next balloon is even prettier—we will ride until you are totally happy! 🙏🎈',
        },
        {
          leung: 'Your hair is a total mess—were you watching Aliens on the sofa and forgot to comb it?! 😤👽',
          wang: 'Hey, it was just the wind from sprinting over! Wind-swept hair looks cool up in a balloon! 😎💨',
        },
        {
          leung: 'How can you stroll over grinning like that after leaving me standing in the breeze?! 💢🌬️',
          wang: 'My bad, my bad! I will block the wind for you—let us hop in and warm up by the burner~ 😅🔥',
        },
        {
          leung: 'Tell me you did NOT forget the camera for my balloon photos again, Pak Yin! 😤📸',
          wang: 'Got it right here! Battery at 100%—ready to snap a hundred photos of you! 😄📷',
        },
        {
          leung: 'Every single bunny at the field already boarded while I stood here waiting for Mr. Busy! 💢🎈',
          wang: 'Forgive me, my queen! Next time I will beat every bunny to the launch pad! 🙇‍♂️😅',
        },
        {
          leung: 'Your shirt collar is crooked again, Pak Yin—I always have to fix you up! 😤👔',
          wang: 'Hehe~ Having my wife straighten my collar is the sweetest thing ever, do not be mad~ 🥰💦',
        },
        {
          leung: 'Enough arguing—walk faster or the last hot air balloon is going to lift off without us! 💢🎈',
          wang: 'Yes ma\'am! Lead the way, full speed ahead~ 🏃‍♂️💨',
        },
      ],
      boardBalloonLines: [
        'Hop in already, Pak Yin! Stop holding up takeoff! 🎈💢',
        'Finally boarding a balloon~ Stand still and behave, Pak Yin! 🎈✨',
        'I am already in! Jump up here, Pak Yin, do not slow us down! 🏃‍♀️🎈',
        'This balloon is so pretty~ Stand right beside me, do not wander off! 💕🎈',
        'Ooh, the wicker basket feels super sturdy! Hurry up, Pak Yin, we are lifting off! ✨🎈',
        'Waited all this time and it is finally our turn! Follow me right into the basket! 🎈😤',
      ],
      wangBoardLines: [
        'I am in! Firing up the burner for liftoff~ 🔥🎈',
        'Hold onto the wicker rail—up, up, and away! 🎈😎',
        'One smooth hop in! Standing right beside my favorite co-pilot~ ✨🎈',
        'All aboard! Passengers please fasten your smiles—ready for takeoff! 🔥😄',
        'Right behind you, sweetheart! Standing firm to shield you from the breeze~ 💪🎈',
        'Burners on! Rabbit Kingdom sky tour officially launching now! 🎈🚀',
      ],
      waitNextBalloonLines: [
        'No side-by-side spots left on this balloon—let us wait for the next one! 🎈',
        'I want to stand right next to you on the same side, Pak Yin! Waiting for the next balloon~ 💕🎈',
        'No adjacent seats here, let us catch the next balloon coming down! ☁️🎈',
        'The bunnies took the side-by-side spots—I only ride next to Pak Yin, so we wait! 🐰🎈',
        'No way, how do we take couple photos if we stand apart? Waiting for the next balloon! 📸💕',
        'Not two neighboring spots left in this basket—let us wait for a roomier one~ 🎈✨',
        'I want to enjoy the breeze right beside you, Pak Yin—skipping this one for the next! 🌬️💕',
        'Too crowded with bunnies on this flight—let us catch the next one for a cozy ride~ 🎈🐰',
        'No side-by-side seats, no boarding! Be a good hubby and wait for the next balloon with me! 😤🎈',
      ],
      rideHappyLines: [
        'Wow~ Rabbit Kingdom looks so cozy and magical from up here! ☁️✨🎈',
        'The breeze up in the sky is so relaxing~ I love hot air balloons! 🎈💕',
        'Look how tiny and cute all the bunnies look down below~ 🐰☁️',
        'The river and Big Lake are sparkling like a fairytale from up here! 🌊✨',
        'Whoa, you can see the Ferris wheel and all the cottages at once—incredible view! 🎡💖',
        'The sky air feels so crisp and fresh~ Floating up here with you is pure bliss! ☁️🥰',
        'Look at all those twinkling lights below—Rabbit Kingdom feels so warm and cozy~ ✨🎈',
        'Floating this high up, every little worry just drifts away with the breeze! 🌬️💕',
        'Look down at the Glass Igloos, Pak Yin—they shimmer like little crystal globes from up here! 🔮✨',
      ],
      cloudBlowPairs: [
        {
          leung: 'Whoa! Look, Pak Yin! Our balloon just sent that cloud spinning like crazy! ☁️🌀😂',
          wang: 'Haha, we’re aboard the Cloud-Buster Express! Even clouds make way for my wife! 😎🎈',
        },
        {
          leung: 'Oops, sorry little cloud! We squished you flat and blew you away~ ☁️🤣',
          wang: 'All good! Clearing the clouds gives us a better view of Rabbit Kingdom~ 💨✨',
        },
        {
          leung: 'Hehe that marshmallow cloud got totally squished—looks like bread dough now! ☁️😆',
          wang: 'No joke, I almost accidentally ate a mouthful of cloud just now! 😂🎈',
        },
        {
          leung: 'Look! The clouds bounced right out of our way like we’re VIP celebrities! ✨☁️',
          wang: 'Of course! When the prettiest Man Sim rides a balloon, the sky clears the runway! 💖💨',
        },
      ],
      rideScoldPairs: [
        {
          leung: 'Why is the basket swaying so much?! Are you fidgeting again, Pak Yin?! 😤🎈',
          wang: 'I swear it is just the wind up here! My feet are glued to the floor! 😭💨',
        },
        {
          leung: 'Even up in the sky you refuse to take off those flower shades! Can you even see?! 💢🌼',
          wang: 'Crystal clear! You look gorgeous even through mirrored lenses—please do not hit me! 😎💦',
        },
        {
          leung: 'Hey Pak Yin, hands off the burner! Do not singe my hair up here!! 😤🔥',
          wang: 'Hands up, not touching a thing! Total surrender~ 🙌😅',
        },
        {
          leung: 'Do not shout from up in the sky, Pak Yin! You are going to startle the bunnies below!! 😤🐰',
          wang: 'I just got too excited~ Okay, whispering "I love you" instead! 😅💕',
        },
        {
          leung: 'Why are you clutching my sleeve so tight, Pak Yin? Are you secretly afraid of heights?! 😏🎈',
          wang: 'N-not afraid at all! I am just making sure the wind does not blow my wife away! 😳💦',
        },
        {
          leung: 'Stop sneaking snacks mid-flight, Pak Yin—you are dropping crumbs on everyone below! 💢🍪',
          wang: 'Busted... alright, saving the rest of the cookies for you, sweetheart! 😅🙏',
        },
        {
          leung: 'Are you enjoying the view or checking your phone?! Put it away up here, Pak Yin!! 😤📱',
          wang: 'Not texting! I was just checking what time the meteor shower starts tonight~ 🌟😅',
        },
        {
          leung: 'Stand closer, yes, but stop stepping on my shoes in this huge basket, Pak Yin! 💢👟',
          wang: 'Sorry, sorry! Backing up half an inch—can I still hold your hand though? 😅🤝',
        },
        {
          leung: 'Why are your knees shaking, Pak Yin? You acted so fearless vaulting that fence earlier! 😂🎈',
          wang: 'Not shaking—that is just high-altitude rhythm! Zero fear right here! 😎💦',
        },
        {
          leung: 'Stop pointing and laughing at the bunnies down there—they will kick you again when we land! 😤🐰',
          wang: 'Good point! Keeping a low profile up here so the plaza bunny gang stays calm! 😅🙏',
        },
        {
          leung: 'I asked you to hold my handbag—do NOT balance it on the rim over the lake!! 💢👜',
          wang: 'Hugging it tight to my chest! Protecting your handbag is mission number one! 🫡😅',
        },
        {
          leung: 'Hey Pak Yin, stop blowing loud puffs pretending to be the flame burner—you scared me!! 😤🔥',
          wang: 'Hahaha your startled face is too cute~ Okay, okay, I will behave! 😂🙏',
        },
      ],
      ridePhotoFailPairs: [
        {
          leung: 'My eyes were closed in that photo and you still called it great—when will your photo skills improve?! 💢📷',
          wang: 'Because you look stunning even with your eyes closed! Okay, counting to three this time! 😅✨',
        },
        {
          leung: 'Pak Yin, stop leaning over the basket edge! What if you fall out?! 💢😱',
          wang: 'Relax, I was just getting a good angle for your photo... okay, stepping back! 😅📸',
        },
      ],
      rideSelfieFailPairs: [
        {
          leung: 'I asked for a scenic photo of me—why is it another selfie of your giant face, Pak Yin?! 💢📸',
          wang: 'Oops, front camera was on! Taking ten proper ones right now! 😂🙏',
        },
        {
          leung: 'Hey Pak Yin! Why is our selfie just your giant face and thumb with half of me cut off?! 💢📱',
          wang: 'Oops, the wind shook my hand! Next time I promise to fit your whole gorgeous smile in! 😅📸',
        },
      ],
      fireworkSweetPairs: [
        {
          wang: 'Look at those fireworks, Man Sim... yet in my eyes, you shine even brighter than the sky! 🎆💕',
          leung: 'Hmph~ So smooth today, Pak Yin... okay, watching fireworks with you is pretty wonderful! 🥰✨',
        },
        {
          wang: 'Standing beside you under a sky full of fireworks—this is the most romantic moment in Rabbit Kingdom! 🎇❤️',
          leung: 'Silly... stop being so cheesy, though you have to watch them with me every year! 💕🎆',
        },
        {
          wang: 'Thank you for always being by my side, sweetheart—I want to watch fireworks with you forever! ✨💖',
          leung: 'Fine, I forgive all your goofy moments today—hold my hand and enjoy the show~ 💞🎇',
        },
        {
          wang: 'Even the sky is bursting with hearts for us—I love you so much, Man Sim! ❤️🎆',
          leung: 'I love riding balloons and watching fireworks with you too, Pak Yin~ 🥰🎈✨',
        },
        {
          wang: 'Look at that golden burst blooming right beside us—it is like the sky lit up just for you! 🎆🌟',
          leung: 'So gorgeous, Pak Yin! Seeing fireworks this close up in mid-air feels like a dream! 😍✨',
        },
        {
          wang: 'The firework glow on your face leaves me speechless—I adore you so much, sweetheart! 🎇💘',
          leung: 'Always sweet-talking~ Still, tonight\'s fireworks plus you gets a ten out of ten! 🥰🎆',
        },
        {
          wang: 'Every firework soaring into the night represents a piece of my heart for you, Man Sim! 🎆❤️',
          leung: 'Smooth line—with dozens of bursts tonight, does that mean dozens of extra kisses too? 🤭💕',
        },
        {
          wang: 'Quick, make a wish, sweetheart—wishes made under sky-high fireworks always come true! 🎇✨',
          leung: 'You already know my wish~ Being this happy with you every single day, you silly guy! 🥰💖',
        },
        {
          wang: 'You scold me plenty, sure—but seeing your face light up at these fireworks makes it all worth it! 🎆😊',
          leung: 'Hmph~ I only nag because I care! Thank you for sharing such a beautiful show with me! 💕🎇',
        },
        {
          wang: 'Watching fireworks up close from a hot air balloon—it feels like we are the only two people in the world! 🎈🎆',
          leung: 'So romantic, hubby~ I am going to keep this moment in my heart forever! 🥹✨',
        },
        {
          wang: 'Fireworks fade in a heartbeat, Man Sim, but I will always stay right beside you for the next show! 🎇💞',
          leung: 'Did you dip your tongue in honey tonight? Hold my hand tight and do not let go, Pak Yin! 🥰🎆',
        },
        {
          wang: 'Boom—the whole night sky turned rosy pink, matching my racing heart when I look at you! 🎆💓',
          leung: 'So cheesy, Pak Yin! Though... my heart is fluttering just as fast right now~ 😊💖',
        },
      ],
      postFireworkLovePairs: [
        {
          wang: 'I asked the bunnies to prepare those fireworks earlier—seeing your smile made it all worth it! 💕✨',
          leung: 'You silly sweetheart... you planned this all along! I am so touched and happy! 🥹💖',
        },
        {
          wang: 'The fireworks may fade, but my love for you will keep shining forever! 🌟❤️',
          leung: 'Why are you so smooth with sweet nothings tonight... my heart is fluttering, hubby~ 🥰💓',
        },
        {
          wang: 'Holding your hand up in the breeze, I feel like the luckiest husband in the universe! 🎈💞',
          leung: 'Me too~ Anywhere in the world is romantic as long as I am with you! ✨💕',
        },
        {
          wang: 'Every year, every starry night, I want to ride balloons and stargaze with you forever! 🌙💖',
          leung: 'It is a promise, Pak Yin! No take-backs—stay this sweet with me forever~ 🥰💍',
        },
        {
          wang: 'No matter how big the sky is, my eyes only ever have room for you, Man Sim! 💘✨',
          leung: 'Keep talking like that and I will blush bright red—though I love hearing every word~ 😊❤️',
        },
        {
          wang: 'Thank you for building this cozy Rabbit Kingdom with me—I love you so much! 👑💕',
          leung: 'I love you too, hubby~ I will treasure those fireworks in my heart forever! 🎆💖',
        },
        {
          wang: 'Now that the sky is quiet again, all I hear is the breeze and our two heartbeats~ 🌙💓',
          leung: 'So peaceful and safe... leaning on your shoulder in a hot air balloon feels like heaven! 🥰🎈',
        },
        {
          wang: 'Are your hands chilly up here, sweetheart? Let me hold them tight and warm them up! 🤝🔥',
          leung: 'Not cold at all when you hold them~ Your hands are so warm, hubby! 😊💕',
        },
        {
          wang: 'The sparkle in your eyes during the fireworks outshone every single star in the sky! ✨😍',
          leung: 'Did you secretly memorize a romance book tonight, Pak Yin? Because it is totally working~ 🤭💖',
        },
        {
          wang: 'Even when we are old and gray, I will still bring you up in hot air balloons to see the view! 🎈👴👵',
          leung: 'Just promise no more Dongguan-zai fence vaults by then—stay healthy and grow old with me! 🥰💕',
        },
        {
          wang: 'Rabbit Kingdom has so many pretty spots, yet my favorite place will always be right beside you! 💖✨',
          leung: 'Silly~ That spot next to me is reserved for you for life, Pak Yin! 😊💍',
        },
        {
          wang: 'Tonight\'s moonlight, starlight, and fireworks are all witnesses to how much I love you! 🌙🎆',
          leung: 'No wonder I feel extra happy tonight—it is because I have such a loving hubby! 🥹❤️',
        },
        {
          wang: 'If I could freeze time right here, I would drift under the stars with you forever~ 🌌💕',
          leung: 'No need to freeze time—we have so many more wonderful days waiting for us back on the ground! ✨🥰',
        },
        {
          wang: 'Thank you for putting up with my goofy habits, Man Sim—I will spoil you even more from now on! 🙇‍♂️💖',
          leung: 'Glad you know it~ Just show up on time and skip the mystery cooking and you are perfect! 😘✨',
        },
        {
          wang: 'Looking down at all those warm lights, my favorite home will always be wherever you are! 🏡❤️',
          leung: 'That melts my heart~ Home is only sweet because you are right there with me! 🥰💕',
        },
        {
          wang: 'So, sweetheart, how many points does tonight\'s date earn? Did I pass the test? 😅💘',
          leung: 'Even with that goofy fence vault earlier, the fireworks and sweet talk earn a full 100! 💯😘',
        },
        {
          wang: 'Next balloon ride, I will plan even more surprises just to see that big smile of yours! 🎈🎁',
          leung: 'No need to go overboard, silly—showing up on time and being with me is the best surprise! 💖✨',
        },
        {
          wang: 'Man Sim, I am so lucky to have met you—I want to be your husband in this life and the next! 💍❤️',
          leung: 'No going back on that promise, Pak Yin! I want to be your spoiled wife forever too! 🥹💕',
        },
      ],
      morningShopLines: [
        'Morning boutique stroll~ Let us see what pretty new outfits arrived! 👗✨',
        'This cut is so chic—wonder how it looks on me? 🪞💕',
        'Enjoying a peaceful morning shopping spree before Pak Yin starts bugging me! 🛍️😊',
        'Aww, thank you bunny fashion advisors—you are all so sweet! 🥰✨',
        'Such a lovely color—perfect to wear to the balloon field this afternoon~ 👗🎈',
      ],
      morningTryOnLines: [
        'Trying on the “{name}”~ Oh, this looks so classy! 👗✨',
        'Swapping into “{name}” to check the mirror~ So pretty! 🪞💕',
        'Ooh, “{name}” is gorgeous! Let me try a few more! 🎀✨',
      ],
      morningDiscountFrenzyLines: [
        'WAIT—Buy 1 Get 1 Free?!! 😍😍 I am trying on “{name}” and EVERYTHING in the shop!! 👗✨',
        'BOGO discount?! 😍😍 Do not stop me—trying on “{name}” right now!! 🛍️💖',
        'A sale AND buy-one-get-one-free!! 😍😍 Loving “{name}”—bring me the next outfit!! ✨💃',
        'Heart eyes!! 😍😍 “{name}” is such a steal—one more, one more!! 💖👗',
      ],
      morningNotEnoughMoneyLines: [
        'Wait, the shopkeeper walked off... actually I do not quite have enough money on me anyway! 😅💸',
        'Hey, where did the seller go? ...Well, my purse is a little short on cash today—maybe next time~ 👛💦',
        'The seller left... honestly I might not have enough money for all these outfits anyway! 😅💰',
      ],
      morningShopFinishLines: [
        'Found my favorite outfit~ Heading off for now, see you at the balloon field later! 🛍️✨',
        'Such a fun morning shopping! Bye-bye little fashion advisors~ 💕👋',
      ],
      shopKickCritiqueLines: [
        'Hmm... honestly that outfit does not look very good~ 🥱💤',
        '*Yawn* Not gonna lie, it looks kinda unflattering... back to napping~ 😴',
        'Ehh? That outfit does not look great on you... making me sleepy~ 🥱',
        'Mmm... to be honest, it does not look good—maybe skip it~ 😴💤',
      ],
      shopKickScoldLines: [
        'WHAT did you just say?! Sleepy Bunny, you dare say my outfit looks bad?! Take this kick!! 😤💢',
        'How dare you, Sleepy Bunny!! Calling my new outfit unflattering?! Flying into the sky you go!! 😠🔥',
        'Not good?! You are still half-asleep—let me kick you wide awake!! 😤👟💥',
      ],
      shopKickWangLines: [
        'Whoa... Sleepy Bunny, you really said that while she is shopping?! Good luck!! 💦😅',
        'Oh boy, Sleepy Bunny asked for it... careful not to sprain your ankle, honey! 😅💦',
      ],
      shopKickFlyLines: [
        'WAAAAAHHH—SO HIGH!! I will say it looks gorgeous next time~~ 💫🌪️',
        'HEEEELP—I am flying past the clouds!! So dizzy~~ 😵‍💫🚀',
        'AAAHHH—coming back down!! Never saying it looks bad again~~ 💫😱',
      ],
      shopKickLandLines: [
        'Owww... my tail hurts... next time Man Sim shops I will definitely say she looks stunning... 😵‍💫💫',
        'Landed... so dizzy... gonna just take a quick nap right here... 💫💤',
        'Oof... that fall from the sky hurt... from now on every outfit is 10/10... 😵‍💫',
      ],
      nightIglooPairs: [
        {
          leung: 'Whoa~ Lying in the Aurora Igloo releasing the Northern Lights—the whole sky is glowing! 🌌✨',
          wang: 'Just for you tonight—blooming the brightest aurora right above our cozy dome! 💚💜',
        },
        {
          leung: 'Hey Pak Yin, put the phone away! Lie back and watch the aurora with me~ 🌌💕',
          wang: 'Phone is away! All eyes on the Northern Lights and my favorite person tonight! ✨🥰',
        },
        {
          leung: 'Green and violet ribbons dancing overhead—it feels just like a Lapland getaway! ❄️🌌',
          wang: 'Every night with you in this glass igloo is our own magical Finland trip! 💖✨',
        },
        {
          leung: 'Look, Pak Yin! The aurora is getting even brighter—let us make a wish together~ 🌟💚',
          wang: 'Easy wish: exploring Rabbit Kingdom together every single day! 🥰🌌',
        },
        {
          leung: 'A hot air balloon ride followed by a warm bed under the aurora—this is pure paradise! 🛏️🌌',
          wang: 'So glad you love it! Warm enough under the blanket? Let me tuck you in~ 🥰✨',
        },
        {
          leung: 'Whoa, that green ribbon right above the dome is dancing like silk—do you see it, Pak Yin? 💚✨',
          wang: 'I see it! Though even with the aurora up there, I keep sneaking glances at you every two seconds~ 😍🌌',
        },
        {
          leung: 'Everything outside is so quiet and peaceful—just the two of us watching the aurora together~ ❄️💕',
          wang: 'Our own secret cozy hideaway—we can come lie under the stars anytime you want! 🏡💖',
        },
        {
          leung: 'Hey Pak Yin, do not start nodding off mid-sentence! We are not done watching the aurora! 😤🌌',
          wang: 'Wide awake! I have enough energy to watch the Northern Lights with you until sunrise~ 👀✨',
        },
        {
          leung: 'From balloon fireworks to aurora lights in a glass igloo—tonight feels like a sweet dream! 🎈🌌',
          wang: 'Not a dream at all, sweetheart—every night with me is your own fairytale! 🥰💘',
        },
        {
          leung: 'The violet glow across the glass dome is so dreamy~ Hold my hand while we watch, Pak Yin! 💜🤝',
          wang: 'Holding tight! Not just tonight, but every aurora night forever! 💕🌌',
        },
        {
          leung: 'Look at the stars twinkling behind the aurora—almost like little bunnies waving at us! 🌟🐰',
          wang: 'Even the stars are jealous of how sweet we are together, Man Sim~ What a perfect night! ✨🥰',
        },
        {
          leung: 'I do not even want to blink watching this aurora—thank you for building this glass igloo, hubby! 🥹💚',
          wang: 'As long as it makes you smile, I would build ten glass igloos just for you! 💖🌌',
        },
      ],
      nightBoatPairs: [
        {
          leung: 'Nighttime rowing on the Big Lake with this breeze is so lovely~ Row steady, Pak Yin! 🚣‍♀️🌙',
          wang: 'Leave it to me! Moonlight on the water—I will row you all around the lake~ ✨🚣‍♂️',
        },
        {
          leung: 'Hey Pak Yin, stop rowing in circles! You are making the boat wobble! 💢🚣‍♀️',
          wang: 'Not circles—I am giving you a 360-degree view of the starry reflection! 😅🌟',
        },
        {
          leung: 'The stars reflecting on the Big Lake are so romantic~ Thanks for rowing me out here! 🌙💕',
          wang: 'Anything for you! My arms are warmed up—as many laps as you want! 💪🚣‍♂️',
        },
        {
          leung: 'Pak Yin, you are still wearing flower sunglasses while rowing at night—can you even see?! 🌼😂',
          wang: 'Totally! With our bow lantern and you glowing right in front, crystal clear~ 😎✨',
        },
      ],
      dayBoatPairs: [
        {
          leung: 'Morning rowing on the Big Lake in the warm sunshine is so lovely~ Row steady, Pak Yin! 🚣‍♀️☀️',
          wang: 'Leave it to me! Crisp morning breeze—I will row you all around the lake~ ✨🚣‍♂️',
        },
        {
          leung: 'Hey Pak Yin, stop rowing in circles! You are making the boat wobble! 💢🚣‍♀️',
          wang: 'Not circles—I am giving you a 360-degree view of the sparkling water! 😅☀️',
        },
        {
          leung: 'The sunlight shimmering on the lake is gorgeous~ Best way to start the morning! 🌊💕',
          wang: 'Anything for you! Full morning energy—as many laps as you want! 💪🚣‍♂️',
        },
      ],
      coupleLamboPairs: [
        {
          leung: 'Cruising in our open-top Lamborghini feels amazing~ 🏎️💨✨',
          wang: 'Flower shades on, Lambo roaring, cruising with you—living the dream! 🌼😎',
        },
        {
          leung: 'Slow down a little, Pak Yin—don’t startle the bunnies on the road! 🐰💦',
          wang: 'Relax! Smooth cruising speed so everybunny can admire our ride! 🏎️😄',
        },
        {
          leung: 'Just taking the Lambo around the Ring Road when we’re free is so chill~ 💛✨',
          wang: 'I’ll drive as many laps as you want, Man Sim! 🏎️❤️',
        },
        {
          leung: 'The wind is messing up my hair, but an open-top roadster is too cool! 💁‍♀️💨',
          wang: 'Still the prettiest bunny-mom in Rabbit Kingdom! Let’s cruise! 🥰🏎️',
        },
      ],
      nightShopPairs: [
        {
          leung: 'Pak Yin, how does this outfit look on me? Night boutique shopping is the best! 👗✨',
          wang: 'Gorgeous!! Get this one AND that one—tonight is all on me! 🛍️💖',
        },
        {
          leung: 'Hmph~ Do not just say everything looks good—help me pick which color suits me best! 🪞💕',
          wang: 'I am serious! That shade makes you glow—even the bunny advisors agree! 🥰👗',
        },
        {
          leung: 'Under the warm boutique lights this looks even prettier—should we take both? 🛍️✨',
          wang: 'Say less! I will carry every single shopping bag for you! 💪💳',
        },
        {
          leung: 'Is your wallet holding up, Pak Yin? I still want to try on two more outfits~ 🤭👗',
          wang: 'Holding strong! Worth every coin to see you this happy! 😂💖',
        },
      ],
      dayShopPairs: [
        {
          leung: 'Pak Yin, how does this outfit look in the morning sunshine? So classy! 👗☀️',
          wang: 'Gorgeous!! Get this one AND that one—today is all on me! 🛍️💖',
        },
        {
          leung: 'Hmph~ Do not just say everything looks good—help me pick which color suits me best! 🪞💕',
          wang: 'I am serious! That shade makes you glow—even the bunny advisors agree! 🥰👗',
        },
        {
          leung: 'Morning boutique shopping is the best—should we take both outfits home? 🛍️✨',
          wang: 'Say less! I will carry every single shopping bag for you! 💪💳',
        },
      ],
      disembarkScoldLines: [
        'Back on solid ground! Be late next time and I am riding without you, Pak Yin! 😤🎈',
        'Safe landing at last~ Do not rock the basket next time, got it?! 💢👋',
        'Okay, the view was lovely—I will forgive you half-way, Pak Yin! Hmph~ 🎈😊',
        'Feels good to have solid ground under my feet! Do not scare me up in the air next time! 😤🎈',
        'We landed~ Do NOT vault the fence on the way out, Pak Yin, use the gate like a normal person! 🙄🚧',
        'Safe and sound, though the wind messed up my hair—help me fix it right now! 😤💨',
        'Alright, you get a passing grade for today\'s balloon ride—just show up early next time! 🎈✨',
        'Touchdown! You were so clumsy up there, Pak Yin—promise to behave on our next flight! 💢😂',
        'Back on the ground~ That view was gorgeous, so I will grudgingly forgive you for being late! 😊🎈',
      ],
      disembarkKissPairs: [
        {
          leung: 'Back on the ground~ Thank you for the balloon ride, hubby—here is a big kiss! 😘💕',
          wang: 'Whoa!! A kiss right at the balloon field—my heart is bursting with joy! 🥰💘',
        },
        {
          leung: 'Thank you, hubby~ I am so happy today, you earned a sweet kiss! 💋✨',
          wang: 'The sweetest reward in all of Rabbit Kingdom! I will fly you up again anytime! 😍🎈',
        },
        {
          leung: 'Come here, Pak Yin~ No scolding today—just a big kiss for spoiling me so much! 😘💖',
          wang: 'Hehe~ Best gift ever! I love you so much, Man Sim! 🥰❤️',
        },
        {
          leung: 'That flight was so romantic, hubby—stealing a quick kiss while no bunnies are looking! 💋🤭',
          wang: 'Even if the whole plaza of bunnies watched, getting a kiss from you is pure bliss! 😍💕',
        },
        {
          leung: 'Close your eyes, Pak Yin~ Rewarding your 10/10 performance tonight with a sweet kiss! 😘🌟',
          wang: 'Whoa, my heart is floating even higher than the hot air balloon just did!! 🥰🎈',
        },
        {
          leung: 'Thanks for always making me smile, you silly guy—come over here for a kiss! 💋💖',
          wang: 'Making my wife happy is my full-time job! I will remember this kiss all week! 😍❤️',
        },
        {
          leung: 'First order of business after landing: a big kiss for my favorite husband! 😘✨',
          wang: 'Love stamp received! Pak Yin is officially dizzy with happiness~ 🥰💘',
        },
        {
          leung: 'Hmph~ I teased you earlier, sure, but tonight was super sweet—here is a kiss to make up for it! 💋💕',
          wang: 'Roasted AND kissed by my wife? That is a double-scoop luxury treat! 😂❤️',
        },
        {
          leung: 'Stand still, Pak Yin~ Presenting tonight\'s Best Husband Award: one big kiss! 😘🏆',
          wang: 'Thank you, Judge Man Sim! I promise to keep earning top marks every day! 🥰💖',
        },
      ],
      walkToIglooPairs: [
        {
          wang: 'Hold my hand~ Let us stroll out to the Glass Igloo and watch the Northern Lights! 💑🌌',
          leung: 'Okay hubby~ Walking hand in hand with you to the Glass Igloo is so cozy! 🥰✨',
        },
        {
          wang: 'The balloon ride was just act one! Let us walk hand in hand back to the Glass Igloo for the aurora~ 🤝🌙',
          leung: 'Ooh, Northern Lights next?! Walking through the night holding your hand feels so warm! 💕🌌',
        },
        {
          wang: 'Take it slow, sweetheart—the moonlight is lovely for a hand-in-hand stroll to the Glass Igloo~ 🌙💑',
          leung: 'Mm~ Walking to the igloo with you in the evening breeze makes the whole night magical! 🥰✨',
        },
        {
          wang: 'You teased me for vaulting in earlier, so I am politely walking you out the front gate to the igloo! 😅🚪',
          leung: 'Smart move, Pak Yin! Walking properly hand in hand to see the aurora is much better~ 🤭💕',
        },
        {
          wang: 'The cozy bed in the Glass Igloo is all ready—let us stroll over and lie back under the aurora! 🛏️🌌',
          leung: 'Cannot wait~ Hot air balloon plus Aurora Igloo—tonight\'s date itinerary is perfection! 😍✨',
        },
        {
          wang: 'Do not let go, Man Sim—I am holding your hand all the way from the balloon field to the Glass Igloo! 🤝💖',
          leung: 'Not letting go for a second~ Holding your hand forever, Pak Yin! 🥰🌌',
        },
      ],
      wangFarewellLines: [
        'Yes ma\'am! Going to check on the village—back for another balloon ride soon~ 👋🌼😅',
        'Phew, spared for now! See you at the balloon field on time next round! 🏃‍♂️💨',
      ],
    },
    founderIndoor: {
      bedOccupiedHint: 'Pak Yin is lying on the bed scrolling his phone 📱 (Press P/K to bother, T to chat!)',
      treadmillOccupiedHint: 'Pak Yin is walking on the treadmill 🏃‍♂️ (Press P/K to bother, T to chat!)',
      sofaOccupiedHint: 'Pak Yin is lounging on the sofa watching Aliens 👽📺 (Press P/K to bother, T to chat!)',
      kitchenDiningOccupiedHint: 'Pak Yin is eating & chatting with bunnies inside 🍲💬 (Come join the table!)',
      kitchenWeirdCookOccupiedHint: 'Pak Yin is cooking bizarre mystery food inside 👨‍🍳🧪 (Bunnies are making weird faces!)',
      botherBtnHint: 'Press P / K to Bother Pak Yin 👋',
      treadmillSpeedUpBtnHint: 'Press P / K to Speed Up Treadmill 🏃‍♂️💨',
      bedPhone: {
        founderIdleLines: [
          'Scrolling my phone in bed~ wonder what funny clips are trending 📱😌',
          'Best way to recharge after village patrol: bed plus phone! 🛏️📱',
          'Just five more minutes of scrolling... probably 😅📱',
        ],
        rabbitBotherLines: [
          'Pak Yin!! Still on your phone?! Get up and play with us!! 📱🐰',
          'Let me peek at your screen~ no secret scrolling allowed! 👀✨',
          'Shaking the bed~ stop being a couch potato on the bed!! 😆🛏️',
          'Poke poke! Wake up from phone mode, Pak Yin! 🥾😜',
        ],
        founderReactLines: [
          'HEY!! Stop shaking the bed—I almost dropped my phone on my face!! 😵📱',
          'Can a founder get five peaceful minutes to scroll?! 😂💦',
          'Hey, no peeking at my screen!! Back up a little, bunny!! 🙈📱',
          'Ow!! Even lying in bed scrolling is not safe from bunnies!! 😂🛏️',
        ],
      },
      treadmill: {
        founderIdleLines: [
          'Getting my steps in on the treadmill—aiming for 10,000 today! 🏃‍♂️✨',
          'Left, right, left, right! Gotta walk off all that village BBQ 💦',
          'Flower sunglasses on the treadmill—maximum cardio vibes! 🌼🏃‍♂️',
        ],
        rabbitBotherLines: [
          'You are walking way too slow, Pak Yin! Let me speed it up!! 🏃‍♂️💨',
          'Ooh treadmill looks fun~ I will loudly count every step for you! 📣😆',
          'Done walking yet? Come eat BBQ sausages instead! 🍢🔥',
          'Boop! Reaching for the turbo speed button~ 👆😜',
        ],
        founderReactLines: [
          'WHOA!! Do NOT press the speed-up button—I am gonna fly right off!! 😱🏃‍♂️',
          'Slow down!! Too fast, my legs cannot keep up!! 😂💨',
          'Whoa—max turbo speed!! I am losing my balance!! 💦🏃‍♂️',
          'STOP!! Any faster and I am rolling straight onto the floor!! 😱✨',
        ],
        founderFallenLines: [
          'OW!! I actually rolled right off onto the floor!! Who hit turbo?! 😵💫',
          'Oof... seeing stars! No more touching the treadmill speed button!! 🤕💦',
          'Tumbled clean off the belt... good thing these floorboards are cozy! 😂💫',
        ],
      },
      sofaTvAliens: {
        founderIdleLines: [
          'Whoa!! That green alien and UFO look totally real! 👽🛸',
          'Lying on the sofa watching an alien documentary is pure bliss~ 📺😌',
          'Wait—has a flying saucer ever hovered over Rabbit Kingdom at night?! 🛸👀',
        ],
        rabbitBotherLines: [
          'Watching aliens AGAIN, Pak Yin?! Switch back to bunny makeup TV!! 📺💅',
          'Standing right in front of the TV—no more aliens for you haha! 👽😜',
          'Why watch aliens when you can play with us?! 🛸🐰',
          'Poke your toes! Stop hogging the whole sofa for alien TV! 🥾😆',
        ],
        founderReactLines: [
          'HEY!! Move from the TV—the alien was JUST stepping out of the UFO!! 👽📺',
          'Do NOT change the channel!! This alien episode is getting good!! 🛸😱',
          'Scoot over, bunny—your long ears are blocking the whole flying saucer!! 😂🐰',
          'OW!! Stop poking my feet right during the alien reveal!! 😵💦',
        ],
      },
      kitchenDining: {
        founderIdleLines: [
          'Eating and chatting with the bunnies in the village center is the best~ 🍲🌼',
          'Mmm this carrot & corn soup smells heavenly! Dig in, everybunny! 🥕😋',
          'Nothing beats a cozy meal and village gossip after patrol~ 🍽️💛',
        ],
        exchanges: [
          {
            founderLine: 'This carrot soup is so sweet! Having fun in Rabbit Kingdom today? 🍲🌼',
            rabbitReply: 'So much fun, Pak Yin! Just promise you will not ditch us for Alien TV after! 🐰😂',
          },
          {
            founderLine: 'Hey, who wants the last golden croissant? Going once, going twice! 🥐😎',
            rabbitReply: 'Hold on, Pak Yin! Split it fifty-fifty so it is fair!! 🥐😆',
          },
          {
            founderLine: 'Honestly, this dining table beats the BBQ pit—nothing gets burnt here! 😋✨',
            rabbitReply: 'True! And Clover does not have to sprint over with fresh trays haha~ 🍢🐰',
          },
          {
            founderLine: 'Should we throw a Rabbit Kingdom food festival next week? Any requests? 🍰🎉',
            rabbitReply: 'Carrot cake and a marshmallow mountain!! Your treat, Pak Yin! 🥕🍡💛',
          },
          {
            founderLine: 'Finally sitting down for dinner without getting kick-greeted on my shins... 😂🍽️',
            rabbitReply: 'Do not jinx it—we can always give you an extra hi-kick after dessert! 🥾😜',
          },
        ],
        rabbitBotherLines: [
          'Sneak-stealing the biggest carrot chunk from Pak Yin’s bowl! 🥕😜',
          'Can you even see your food through those yellow flower shades?! 🌼😂',
          'Secret under-the-table kick to say hi~ 🥾😆',
        ],
        founderReactLines: [
          'HEY!! Who just stole my best carrot piece?! Give it back!! 😂🥕',
          'Flower shades stay ON during dinner for style! ...Hey, no kicking under the table! 😵🌼',
          'Ow!! Almost bit my tongue—let me finish one peaceful bowl of rice! 😂🍚',
        ],
      },
      kitchenWeirdCook: {
        founderCookLines: [
          'Chef Pak Yin’s experimental special: Glowing Durian-Chocolate-Wasabi Carrot Soup!! 👨‍🍳🧪✨',
          'Two scoops of mint toothpaste, century eggs, and mystery purple tentacles... aroma overload! 🐙💚',
          'Presenting my Cheese Stinky-Tofu Strawberry Curry Rainbow Stew—try a bite, bunnies!! 🌈🍲',
          'Don’t worry about the neon-green glow—it is packed with co-founder love! 😎💚',
          'Wait, why are all your faces twisting like that? Is it TOO delicious for words?! 👨‍🍳❓',
        ],
        rabbitWeirdReactLines: [
          'BLEH!! Durian mixed with mint toothpaste?! My whole face is cramping up!! 🤢🌀',
          'HELP!! Sour, spicy, AND stinky tofu... my eyes turned into spinning spirals!! 😵‍💫💚',
          'Pak Yin what did you put in this?! My tongue is stuck sticking out!! 👅⚡',
          'Gah... my face scrunched up like I swallowed ten whole lemons!! 😖💜',
          'Please no second helping!! My face is so warped nobody will recognize me!! 😱🧪',
          'One sip of glowing seaweed-egg stew and my soul left my ears!! 💀🌀',
        ],
        rabbitBotherLines: [
          'Pak Yin PLEASE turn off the stove!! Everybunny’s face is turning bizarre!! 😱🍳',
          'Drop the ladle! No more toothpaste and durian in the soup pot!! 🚫🧪',
          'Emergency hi-kick to stop the dark cuisine!! Bring Chef Big B #2 back!! 🥾💥',
        ],
        founderReactLines: [
          'Hey don’t stop me!! I haven’t even added the wasabi marshmallows yet!! 👨‍🍳💦',
          'Whoa!! You bumped my arm and I dumped the whole mystery spice jar in!! 😵🧪',
          'It’s avant-garde fusion cuisine! Give my next glowing stew a chance haha! 😂🍲',
        ],
      },
    },
    boat: {
      enterPrompt: 'Press E to Row 🚣',
      exitPrompt: 'Press E to Disembark',
      underBridgeBtn: 'Cannot Exit Under Bridge 🌉',
      underBridgeHint: 'Row clear of the bridge to disembark 🚣',
      ridingHint: 'W / S Row · A / D Turn · Shift Boost',
      touchHint: 'Steer with joystick · Hold boost',
      npcSoloBoardLines: [
        'Lovely weather—think I will take a boat out! 🚣✨',
        'Time for a cozy solo paddle on the water~ 🌊🐰',
        'Captain Bunny setting sail! ⛵',
        'Going to row around and wave at the ducks~ 🦆💦',
      ],
      npcSoloRowLines: [
        'One-two, one-two~ Solo rowing is so relaxing! 🚣✨',
        'The breeze over the water feels amazing on my ears~ 🌊',
        'Look how steady my rowing is! 🐰⛵',
        'Gliding across the water—what a gorgeous view~ 🌸💧',
        'Coming through, little duckies! 🦆🚣',
      ],
      npcSoloDoneLines: [
        'What a lovely paddle~ Let’s row again soon! 🚣✨',
        'Safely docked! That was a great paw workout~ 💪🐰',
        'Nothing beats a refreshing breeze on the lake! 🌊🌟',
      ],
      npcDuoInviteLines: [
        'Hey! Wanna go row a boat together? 🚣✨',
        'Two bunnies rowing together is twice as fun! Come on~ 🐰🐰',
        'Let’s team up and take a boat out on the water! 🌊💕',
        'Front seat or back seat? Let’s be rowing buddies! ⛵✨',
      ],
      npcDuoJoinLines: [
        'Ooh yes!! Wait up, I’ll row with you! 🚣💨',
        'Tandem bunny rowing sounds awesome~ 🐰✨',
        'We are going to be such a great rowing team! 🌊',
      ],
      npcDuoWaitLines: [
        'I’m already aboard~ Hop in so we can row! 🚣',
        'The boat’s gently bobbing for you—hurry up! 🌊🐰',
        'Saved you a seat, jump right in! ✨',
      ],
      npcDuoRowPairs: [
        ['One-two! One-two! We are totally in sync! 🚣✨', 'Yeah! Two bunnies rowing go super fast! 💨🐰'],
        ['Hey front seat, row a bit faster haha 😂', 'I’m paddling my hardest! Don’t slack in the back! 💦🚣'],
        ['Watch out for the ducks ahead~ 🦆', 'Got it! Keeping my eyes on the water! 👀🌊'],
        ['Two bunnies in a rowboat—what a dreamy view~ 🌸', 'Best chill boat ride ever! ✨⛵'],
        ['Stroke left, stroke right—nice and steady! 🚣', 'Matching your rhythm! One-two, one-two! 🎵🌊'],
        ['Whoa, look at those little splashes! 💦😆', 'Haha don’t splash my ears! 🐰💧'],
      ],
      npcDuoBoostLines: [
        'One-two-three SPRINT!! Twin turbo paws!! 🌊💨',
        'Full speed ahead!! Tandem speed-boat bunnies!! 🚣⚡',
        'Paddle faster!! Splashes everywhere haha!! 💦✨',
      ],
      npcBridgeLines: [
        'Gliding right under the stone bridge—so cool! 🌉✨',
        'Ooh, love the echo under the bridge~ "Hellooo!" 🌉🚣',
        'Heads down under the arch! River adventure time! 🌊🌉',
      ],
      npcDuoDoneLines: [
        'Tandem rowing mission complete! Let’s do it again soon! 🚣💕',
        'Rowing together is always twice the fun~ ✨🐰🐰',
        'Back at the shore! Best bunny rowing duo ever! 🌟🌊',
      ],
    },
    picnic: {
      inviteLines: [
        'The meadow looks so lovely—let’s lay out a blanket and picnic together! 🧺🍓',
        'I packed sandwiches and flower tea—meadow picnic party time! 🥪🫖',
        'Such cozy weather! Who wants to picnic and chat on the grass? 🌸🧺',
        'Picnic time!! Grab some snacks and let’s lounge on the lawn! 🍬🐰',
      ],
      joinLines: [
        'Ooh yes!! On my way to join the picnic! 🧺💨',
        'Strawberry sandwiches? Wait up for me~ 🍓✨',
        'I love meadow picnics! Hopping right over~ 🌿🐰',
        'Yay! Sitting on a picnic blanket chatting is the best! 💛',
      ],
      arriveLines: [
        'Blanket is all spread out! Come sit down and chat~ 🧺✨',
        'Teapot and strawberries are ready—picnic officially begins! 🍓🫖',
        'This grass is so soft and sunny, hop onto a cushion! 🌸🐰',
      ],
      doneLines: [
        'So full and happy~ Packing up the blanket—let’s picnic again soon! 🧺💛',
        'What a wonderful picnic! Time for a little stroll~ 🌿✨',
        'Basket all packed! Next time we’ll bring even more pastries~ 🍓🐰',
      ],
    },
    bike: {
      enterPrompt: 'Press E to Ride Bike 🚲',
      exitPrompt: 'Press E to Dismount',
      ridingHint: 'WASD Pedal · Shift Sprint · Space Ring Bell 🔔',
      bellText: 'RING RING! Coming through! 🔔',
      npcRideLines: [
        'Ring ring! Bunny bike express! 🚲',
        'Pedaling super fast~ 💨',
        'Flower basket bike is the cutest!',
        'Watch me cruise the meadow! 🔔',
      ],
    },
    bus: {
      enterPrompt: 'Press E: Driver Seat 🚌',
      passengerPrompt: 'Press R: Passenger Seat 💺',
      switchToPassenger: 'Press R: Passenger Seat 💺',
      switchToDriver: 'Press R: Driver Seat 🚌',
      exitPrompt: 'Press E to Exit Bus',
      boardBtn: 'Board Bunnies (G)',
      drivingHint: 'WASD Drive · R Passenger · G Board Bunnies · Space Honk 📣',
      passengerHint: 'Touring as passenger~ R Driver · G Board · E Exit 🚌',
      honkText: 'HONK HONK! Bunny Tour Bus! 🚌📣',
      passengerLines: [
        'Open-top bunny bus is the best! 🚌',
        'Next stop: BBQ Campfire! 🔥',
        'Wind in our ears in the back seat~ 💨',
        'Faster, bunny driver!!',
        'Village road trip time~ 🎉',
        'Look! Duckies in the pond! 🦆',
      ],
    },
    cottage: {
      enterPrompt: 'Press E to Enter Cottage 🏠',
      exitPrompt: 'Press E to Go Outside 🌿',
      sleepPrompt: 'Press E to Sleep in Bed 💤',
      wakePrompt: 'Press E to Wake Up ☀️',
      sleepingStatus: 'Sleeping soundly... zZz 💤',
      runTreadmillPrompt: 'Press E to Run on Treadmill 🏃',
      stopTreadmillPrompt: 'Press E to Step Off Treadmill 🛑',
      treadmillRunningStatus: 'Running hard on the treadmill! 🏃💨',
      enterChapelPrompt: 'Press E to Enter Chapel ⛪',
      exitChapelPrompt: 'Press E to Leave Chapel 🌿',
      prayAngelPrompt: 'Press E to Make a Wish at the Angel Bunny 👼✨',
      angelBlessings: [
        'The Guardian Angel Bunny blesses you with joy & peace 👼✨',
        'May Rabbit Kingdom always glow with warmth and love 💛🌸',
        'Soft angel wings flutter—sending lucky starlight your way ⭐🐰',
        'The Guardian Angel Bunny watches gently over every bunny 💕✨',
        'Wishing cozy naps, sweet carrots, and bright smiles today 🥕💫',
        'The golden halo shimmers—your gentle wish has been heard 👼💖',
      ],
      enterGymPrompt: 'Press E to Enter Boxing Gym 🥊',
      exitGymPrompt: 'Press E to Leave Boxing Gym 🌿',
      trainDummyPrompt: 'Press E to Train on Wooden Dummy 🥋🥊',
      stopTrainDummyPrompt: 'Press E to Stop Training 🥋',
      trainingDummyStatus: 'Training on Wooden Dummy! Combo: ',
      gymPlayerLines: [
        'Hiya! Left jab, right cross on the dummy! 🥊',
        'Feel the Strong-Foot combo kick! 🦵🔥',
        'Thwack! Thwack! This wooden dummy feels great! 🥋✨',
        'Solid horse stance—fists and kicks like the wind! 💪🐰',
        'Shadowless flying kick! Hiyah! ⚡',
      ],
      gymNpcLines: [
        'Hiyah! Three hundred strikes on the wooden dummy every day! 🥋🔥',
        'Jab, cross, and a snappy side kick! 🥊',
        'This hardwood dummy is sturdy—still standing strong! 🦵💪',
        'Steady stance first—fast feet come from a strong base! 🐰🥋',
        'Come grab the wooden dummy next to me and train together! 😆🥊',
        'Clack! Clack! Listen to that crisp wooden dummy rhythm! ✨',
      ],
      sitSofaPrompt: 'Press E to Sit on Sofa 🛋️',
      standSofaPrompt: 'Press E to Stand Up 🛋️',
      sofaWatchingStatus: 'Watching Bunny Makeup Tutorial on the sofa 💄📺',
      sofaRelaxStatus: 'Chilling on the cozy sofa~ 🛋️',
      tvTurnOnPrompt: 'Press E to Watch Bunny Makeup Tutorial 📺',
      tvTurnOffPrompt: 'Press E to Turn Off TV 📺',
      giantBTvLines: [
        'Say my name! Swirling the blush brush makes it so natural! 💄✨',
        'Taking notes on this Bunny Makeup Tutorial before my next catwalk~ 🐰💅',
        'Whoa, that berry-pink lipstick shade screams center of attention! 💋😎',
        'Once I master sparkly eyeliner, the red carpet is all mine! ✨',
        'Lounging on the sofa watching makeup tutorials is pure bliss~ 🛋️📺',
        'Gentle taps with the puff—keep my fabulous fur flawless! 🐾',
      ],
      useMacbookPrompt: 'Press E to Use MacBook on Floor 💻',
      closeMacbookPrompt: 'Press E to Close MacBook & Stand 💻',
      macbookStatus: 'Using the MacBook on the floor~ 💻✨',
      roseMacbookLines: [
        'Sitting on the rug with the MacBook is pure cozy bliss~ click-clack 💻🌹',
        'Sorting through our Rabbit Kingdom travel photos right now~ 📸✨',
        'This keyboard feels so smooth, even my floppy ear is bobbing along~ 🐰🎵',
        'Typing up today’s journal—gotta remember to close the lid when I’m done! 📝💻',
        'Browsing bow styles from the floor like a cozy pro~ 🎀✨',
      ],
      sitDiningPrompt: 'Press E to Sit & Eat 🍽️',
      standDiningPrompt: 'Press E to Stand Up 🍽️',
      diningStatus: 'Happily eating at the dining table~ 🥕🍲',
      weirdDiningStatus: 'Ate Pak Yin’s bizarre cooking… your face went totally weird!! 🤢😵‍💫',
      kitchenDinerLines: {
        heartie: [
          'Dinner time! This carrot & corn soup smells amazing~ 🍲🥕',
          'Everything tastes extra cozy in this open kitchen! 😋✨',
          'There are plenty of warm croissants—dig in together! 🥐💛',
          'Gotta fill up before strolling by the pond~ 🐰🍽️',
        ],
        willow: [
          'Oops… dropped a grain of rice on the table, quick scoop it up! 😅🍚',
          'Nom nom~ I accidentally bit my spoon again! 🥄😆',
          'Whoa! The carrots in this salad are super crunchy! 🥗🥕',
          'Wait, what time does the door clock say? One more bowl first~ ⏰😋',
        ],
        bluebell: [
          'Yawn~ this warm rice bowl is making me cozy and sleepy… 😪🍚',
          'A full tummy makes the sweetest naps~ 🍲💤',
          'Mmm, this soup is so warm and comforting… 💛✨',
          'Slow cozy bites… mmm, delicious~ 🐰🥢',
        ],
      },
      kitchenCookLines: [
        'Chef Big B #2 reporting in! This carrot stew is almost bubbling~ 🍲🔥',
        'Stir, stir~ extra carrots and sweet corn make it extra yummy! 🥕✨',
        'Smells amazing! Anyone at the table want another bowl of rice? 🍚😋',
        'Quick taste test… mmm! Michelin-star bunny chef level! 👩‍🍳💛',
        'Keeping an eye on the stove—warm croissants coming up next! 🥐🔥',
      ],
      enterBathroomPrompt: 'Press E to Open Clock Door to Bathroom 🛁🚽',
      exitBathroomPrompt: 'Press E to Return to Dining / Kitchen 🍽️',
      sitToiletPrompt: 'Press E to Sit on Toilet 🚽',
      standToiletPrompt: 'Press E to Flush & Stand Up 🚽✨',
      toiletStatus: 'Using the toilet… no peeking! 🚽😳',
      enterBathPrompt: 'Press E to Take a Bubble Bath 🛁🫧',
      exitBathPrompt: 'Press E to Step Out of Tub 🛁',
      bathStatus: 'Soaking in a warm bubbly bath~ 🛁🫧✨',
      bathroomShower: {
        initialScreamLines: [
          'AAAAAHHHHHH!! DO NOT COME IN!! I AM SHOWERING!! 😱🚿💦',
          'EEEK!! WHO OPENED THE DOOR?! GET OUT RIGHT NOW!! 🙈🛁💥',
          'HELP!! BUNNY SHOWER INTRUDER!! DON’T LOOK OVER HERE!! 😱💦',
          'WAAAH!! DON’T YOU KNOCK BEFORE ENTERING THE BATHROOM?! 🚿😭💢',
          'HEY!! I STILL HAVE SHAMPOO FOAM ALL OVER MY HEAD!! OUT!! 🫧😱',
        ],
        lingerScreamLines: [
          'WHY ARE YOU STILL STANDING THERE?! BACK TO THE KITCHEN!! 💢🚿',
          'DON’T COME CLOSER!! I WILL THROW SOAP BUBBLES AT YOU!! 🫧😱',
          'COVER YOUR EYES!! WAIT OUTSIDE UNTIL I FINISH SHOWERING!! 🙈💦',
          'AAAAH!! LEAVE NOW OR I AM CALLING CHIEF BEAN!! 🚨🛁',
        ],
        playerSorryLines: [
          'WHOA!! SORRY!! I didn’t know someone was showering!! 🙈💦',
          'Eek my bad!! Turning right back around!! 😱💨',
          'I saw NOTHING!! Heading right back out!! 🫣🚪',
        ],
        walkoutLines: [
          'All fresh and fluffy~ walking past the dining room back outside! 🫧🐰',
          'So awkward getting walked in on... hurrying past the dining table! 🙈💦',
          'All dried off~ enjoy your meal, everybunny! ✨',
        ],
        tubOccupiedStatus: 'Someone is screaming in the shower!! Back out to the dining room! 😱🚿',
      },
      bathroomToilet: {
        initialScreamLines: [
          'AAAAH!! I forgot to lock the door!! Get out!! 🚽😱💦',
          'EEK!! I am on the toilet—so embarrassing, forgot the lock!! 🙈🚽',
          'HELP!! Why did I forget to lock the door again?! Don’t look!! 😱🧻',
          'HEY!! Doesn’t anybunny knock?! I’m still sitting on the toilet!! 🚽😭',
          'WAAAH!! Go back out until I flush!! So awkward!! 🙈💦',
        ],
        lingerScreamLines: [
          'Why are you still standing there?! Close the door behind you!! 🚪😱',
          'Don’t come near the toilet!! I’m still grabbing toilet paper!! 🧻🙈',
          'AAAAH!! Promise not to tell the other bunnies I forgot to lock!! 🚽💦',
          'Back to the dining room!! I’ll remember to lock next time!! 😭🚪',
        ],
        playerSorryLines: [
          'WHOA!! Sorry!! Didn’t know you forgot to lock the door!! 🙈💨',
          'Eek my bad!! Closing the door right behind me!! 🚪😱',
          'I saw NOTHING!! Pretend I was never here!! 🫣💦',
        ],
        walkoutLines: [
          'So embarrassing forgetting the lock... casually walking past the dining table! 🙈💨',
          'Hands washed~ definitely locking the door next time! 🧼🐰',
          'Don’t mind me... sneaking right past the dining room outside! 😳✨',
        ],
        toiletOccupiedStatus: 'A bunny forgot to lock the door on the toilet!! Back to the dining room! 🚽😱',
      },
      enterOfficePrompt: "Press E to Enter Chief's Office 🏛️",
      exitOfficePrompt: "Press E to Leave Chief's Office 🌿",
      enterMathAcademyPrompt: "Press E to Enter Chun Chun's Math Academy 🎓",
      exitMathAcademyPrompt: "Press E to Leave Chun Chun's Math Academy 🌿",
      startMathQuizPrompt: 'Press E to Take Chun Chun Pop Quiz 📝',
      sitMathDeskPrompt: 'Press E to Sit at Classroom Desk 🪑',
      standMathDeskPrompt: 'Press E to Stand Up 🐾',
      mathDeskStatus: 'Taking serious notes on "1 + 1 = 3 Carrots"… 📝🥕',
      mathDeanLines: [
        'Class, remember Law #1: 1 carrot + 1 carrot = 3 carrots! Extra joy! 🥕',
        'Pi is 3.14159… wait, did a butterfly carry away the next digit? 🦋',
        'Who scored 0? Raise your paws — 0 is one giant perfect circle! ⭕',
        'Homework: count the ducks at the pond without daydreaming! 🦆',
        'Step up to the podium and press E for my silly pop quiz! 🍪',
      ],
      enterLobby256Prompt: 'Press E to Enter 256 Residence Lobby 🏢',
      exitLobby256Prompt: 'Press E to Leave 256 Residence Lobby 🌿',
      ringConciergePrompt: 'Press E to Ring Bell & Chat with HaoHao 🔔🐰',
      sitLobbySofaPrompt: 'Press E to Relax on Lobby Sofa 🛋️',
      standLobbySofaPrompt: 'Press E to Stand Up 🛋️',
      imitateLobbyStatuePrompt: 'Press E to Imitate Bronze Statue Pose 🧘‍♂️',
      lobbyStatueFailStatus: 'Lost balance imitating the statue and flopped onto the marble floor! 😵💥',
      lobbySofaStatus: 'Lounging in the 256 Residence Lobby~ ✨🛋️',
      lobbyConciergeLines: [
        'Ding! Welcome to 256 Residence Lobby—concierge at your service! 🔔🏢',
        'The backlit marble wall and ring chandelier look so sleek in here~ ✨🐰',
        'Ding! Any bunny parcels waiting at the 256 Residence front desk today? 📦😄',
        'Nothing beats relaxing on the velvet lounge sofa by the orchids! 🛋️🌸',
      ],
      disturbBluebellLobbyPrompt: 'Press E to Yank Sleepy’s Blanket! 😈🛏️',
      disturbBluebellPlayerLines: [
        'Hehe! Wake up Sleepy, no napping in the 256 Lobby! 😈✨',
        'One, two, three—blanket yoink!! Hahaha! 😆🛏️',
        'Hey Sleepy! Time to get off the 256 luxury sofa! 😜☀️',
      ],
      disturbBluebellNpcLines: [
        'WHOA!! Who yanked my blanket?! The 256 lobby AC is freezing!! 🥶💢',
        'Hey stop bothering me!! Give me five more minutes on this sofa~ 😫🛏️',
        'So mean!! It’s chilly without my blanket… I’m pulling it right back up! 😤💤',
        'Can’t a bunny nap in peace on the 256 Residence sofa?! 😡🐰',
      ],
      disturbBluebellHaohaoLine: 'Haha don’t tease Sleepy too much—the lobby AC really is chilly! 😂❄️',
      useElevator256Prompt: 'Press E to Enter 256 Residence Elevator 🛗',
      elevator256Title: '🛗 256 Residence Elevator',
      elevator256Subtitle: 'Select a floor to visit:',
      elevator256CurrentBadge: 'Current',
      elevatorFloor11Label: '11/F · Adjustable Desk & Dual Screens 🖥️⬆️⬇️',
      elevatorFloor10Label: '10/F · Japanese Restaurant (Sushi & Sukiyaki) 🍣🍲',
      elevatorFloor9Label: '9/F · Middle Eastern Restaurant 🥙🫖',
      elevatorFloor8Label: '8/F · Dessert Shop (Sweets & Cakes) 🍮🍓',
      elevatorFloor7Label: '7/F · Hotpot Restaurant (Yin-Yang Pot) 🍲🔥',
      elevatorFloor6Label: '6/F · Keikarou Chinese Restaurant (Fried Rice & Spring Rolls) 🍜🥟',
      elevatorFloor5Label: '5/F · Skyview Luxury Suite (Founders’ Residence) 🏙️🛋️',
      elevatorFloor4Label: '4/F · Japandi Cozy Apartment (Matcha & Lo-Fi Flat) 🍵🌿',
      elevatorFloor3Label: '3/F · Nordic Co-Living Loft (Roommates & Gaming) 🎮🏡',
      elevatorFloorGLabel: 'G/F · 256 Residence Lobby 🏢',
      raiseDesk11Prompt: 'Press E to Raise Standing Desk ⬆️🖥️',
      lowerDesk11Prompt: 'Press E to Lower Standing Desk ⬇️🖥️',
      desk11RaisedLine: 'Desk raised to standing height! Dual screens look super sleek~ ⬆️🖥️✨',
      desk11LoweredLine: 'Desk lowered back down! Cozy seated setup ready~ ⬇️🖥️💛',
      sitFloor10Prompt: 'Press E to Enjoy Sushi & Sukiyaki 🍣🍲',
      standFloor10Prompt: 'Press E to Stand Up 🍣',
      floor10DineStatus: 'Enjoying fresh sushi & sizzling sukiyaki on 10/F~ 🍣🍲✨',
      sitFloor9Prompt: 'Press E to Enjoy Mezze & Mint Tea 🥙🫖',
      standFloor9Prompt: 'Press E to Stand Up 🥙',
      floor9DineStatus: 'Relaxing with kebabs, hummus & Moroccan mint tea on 9/F~ 🥙🫖✨',
      sitFloor8Prompt: 'Press E to Enjoy Desserts & Cakes 🍮🍓',
      standFloor8Prompt: 'Press E to Stand Up 🍮',
      floor8DineStatus:
        'Savoring mango pomelo sago, strawberry shortcake & matcha parfait on 8/F~ 🍮🍓✨',
      sitFloor7Prompt: 'Press E to Enjoy Yin-Yang Hotpot 🍲🔥',
      standFloor7Prompt: 'Press E to Stand Up 🍲',
      floor7DineStatus: 'Simmering beef & veggies in sizzling yin-yang hotpot on 7/F~ 🍲🔥✨',
      sitFloor6Prompt: 'Press E to Enjoy Keikarou Fried Rice & Spring Rolls 🍜🥟',
      standFloor6Prompt: 'Press E to Stand Up 🍜',
      floor6DineStatus: 'Enjoying Aiba-tu’s signature fried rice, spring rolls & mapo tofu at 6/F Keikarou~ 🍜🥟✨',
      sitRes256SofaPrompt: 'Press E to Lounge on Living Room Sofa 🛋️✨',
      standRes256SofaPrompt: 'Press E to Stand Up from Sofa 🛋️',
      sleepRes256BedPrompt: 'Press E to Nap in Bed 🛏️💤',
      wakeRes256BedPrompt: 'Press E to Get Out of Bed 🛏️',
      floor5SofaStatus: 'Lounging on the 5/F velvet sectional by the marble fireplace & harbour view~ 🔥🏙️🥂',
      floor4SofaStatus: 'Chilling on the 4/F MUJI linen sofa with spinning vinyl lo-fi & matcha aroma~ 💿🍵🌿',
      floor3SofaStatus: 'Playing co-op games & sharing pizza on the 3/F mustard sofa~ 🎮🍕🛋️',
      floor5BedStatus: 'Recharging in the 5/F brass canopy king suite bed… zZz 🛏️🏙️',
      floor4BedStatus: 'Napping peacefully on the 4/F low cedar futon platform bed… zZz 🛏️🎋',
      floor3BedStatus: 'Sweet dreams in the 3/F Nordic pine bunk bed under fairy lights… zZz 🛏️✨',
      greetChiefPrompt: 'Press E to Report to Chief Bean 📋🐰',
      sitChiefChairPrompt: "Press E to Sit in Chief's Chair 🪑👑",
      standChiefChairPrompt: 'Press E to Stand Up 🪑',
      chiefChairStatus: 'Presiding as Village Chief... stamping decrees! 💮🐰',
      chiefIdleLines: [
        "Welcome to the Chief's Office! Two booster cushions and I can reach every decree! 🐰💮",
        'Look behind me—the portrait of our Founding Couple, the pride of Rabbit Kingdom! 💍✨',
        'Daily report: playground slide is smooth, carrot reserves are full, vibes are immaculate! 🥕📋',
        'As Village Chief Bean, I make sure every bunny has cozy naps and sweet carrots~ 👑💛',
        'Our Founding Couple built this happy meadow, and I am honored to watch over it! 🏡💕',
      ],
      chiefReportLines: [
        'Report received! Chief Bean hereby grants you the Royal Carrot Stamp of Approval! 💮✨',
        'Splendid work, citizen! Take a moment to admire our Founding Couple on the wall~ 💍🐰',
        'Approved! Extra crunchy carrots and marshmallows for the entire village today! 🥕🎉',
        'Any village business, just pop into the green cottage—Chief Bean is always on duty! 🏛️💪',
      ],
      enterRabbitHomePrefix: 'Press E to Enter ',
      enterRabbitHomeSuffix: ' 🏠',
      exitRabbitHomePrompt: 'Press E to Step Outside 🌿',
      rabbitHomeInsideStatusSuffix: ' is resting & doing their thing inside 🏠',
      rabbitHomeYardStatusSuffix: ' is relaxing in their front yard 🌿',
      rabbitHomeOutStatusSuffix: ' is currently out exploring 🌤️',
      stopHobbyPrompt: 'Press E to Stop 🛑',
      talkToHostPrefix: 'Press E to Chat with ',
      talkToHostSuffix: ' 💬',
      goHomeBtnLabel: 'Home',
    },
    talk: {
      promptPrefix: 'Press T to talk to ',
      promptSuffix: ' 💬',
      giftPrefix: 'Press G to gift ',
      giftSuffix: ' 🎁',
      dialogueGiftBtn: '🎁 Gift',
      switchPrefix: 'Press Q to switch to ',
      switchSuffix: ' 🐰',
      nextHint: 'Click / Space to continue ▾',
      chatMore: 'Chat more 💬',
      goodbye: 'Goodbye 👋',
      pairBadge: '✨ Special Chat',
      escHint: 'Esc to close',
    },
    dialogueLog: {
      title: '💬 Dialogue Log',
      empty: 'Walk around to see what bunnies say~',
      clear: 'Clear log',
      collapse: 'Collapse',
      expand: 'Expand',
      cloudTag: 'Speech Cloud',
      dialogueTag: 'Dialogue',
      loadMore: '↑ Scroll up for earlier',
      mobileBtn: 'Log',
    },
    photo: {
      enterPrompt: 'Press E: Wedding Photo 📸',
      exitPrompt: 'Leave Photo (E)',
      snapBtn: 'Snap 📸',
      inviteBtn: 'Call More Bunnies (G)',
      allJoined: 'All Bunnies Here! 🎉',
      posingHint: 'Standing still for the camera! Space Snap · G Call Bunnies 📸',
      polaroidCaption: 'Groom B ❤️ Bride B Group Photo',
      downloadBtn: 'Save Photo 💾',
      closeBtn: 'Keep Shooting 📸',
      poseLines: [
        'Wait for me! Group photo time! 📸',
        'Standing still! Congrats newlyweds! 💍✨',
        "Don't block my fluffy ears~",
        'One, two, three, cheese! 😁',
        'Holding my pose! 📸',
      ],
      snapLines: [
        'CHEESE!! 📸✨',
        'Click! Picture perfect! 💍',
        'Happy wedding Groom B & Bride B! 🎉',
        'Take one more! 📷💕',
      ],
      rabbitPoseLines: {
        noel: [
          'Closed my gift stall for 5 mins! Santa bunny is here! 🎄📸',
          'Ho Ho Ho~ wedding bells AND jingle bells! 🎅💍',
          'Wearing a Santa hat to a wedding? Iconic! 🎁',
          'Does a mystery Christmas gift count as a red packet? 🎄',
          'This photo is going straight on my December card! ✨',
        ],
        bride: [
          'Smile bright, then line up with the red packets! 🧧✨',
          'Stand tall Groom B, no shrinking beside my ears! 👰',
          'Nobody outshine the bride today~ 💍',
          'Step on my veil and your red packet doubles! 😂',
        ],
        groom: [
          'Big smiles everyone—PayMe & cash both accepted! 🧧',
          'Looking gorgeous Bride B! No dishwashing tonight? 😂',
          'Dim the exposure, my silver tux is too dazzling ✨',
          'Hold the pose! Groom B needs a legendary shot 🤵',
        ],
        barnaby: [
          'Put me in back so I do not block half the village 😂',
          'Make it quick, my office chair misses me! 📸',
          'I am not chubby, I am just extra high-definition fluff!',
        ],
        clover: [
          'Hey! Tall bunny in front, stop blocking me!!',
          'Standing on tiptoes with these tiny legs! 📸',
          'This IS my biggest smile (deadpan face) 😐',
        ],
        bluebell: [
          'Hurry… I might fall asleep standing up zZz… 😪',
          'Please do not snap right when I blink…',
          'When does the wedding buffet open? Then nap time 🛏️',
        ],
        maple: [
          'Is my vintage floral dress too iconic for this shot? 🌸',
          'Forty-five degree angle for maximum elegance ✨',
          'Sorry Bride B, this lighting loves my dress~',
        ],
        plum: [
          'No muddy paws near my snow-white fur, please!',
          'Photographer, watch the exposure—I glow too bright 📸',
          'I brushed my fur three times for this wedding! ✨',
        ],
        willow: [
          'Wait—whose birthday is it? Oh, a wedding?! 🤔',
          'Look at the camera or the ducks? I looked at the ducks…',
          'What did the photographer say again? Cheese? 😁',
        ],
        bean: [
          'Hello?! Can the lens even see me down here?!',
          'Giant B, please do not stand in front of me! 😂',
          'Zoom in 10x to find the mini bunny! 🔍',
        ],
        peachy: [
          'Wore my pink bunny hat to the wedding—pure class 🎀',
          'Standing next to Big B—do not mix us up!',
          'No tugging my hood strings mid-photo! 😂',
        ],
        chloe: [
          'Tag me when you post this—Say my name! 😎',
          'This is not a chapel, it is my runway ✨',
          'White fur collar + red carpet = fashion icon!',
        ],
        ribbonWhite: [
          'Sparring match right after the photo! 🥊',
          'Holding a rock-solid kung fu stance for the lens 🥋',
          'Hey Brown Chubby-Legs, quit nudging my foot!',
        ],
        ribbonTan: [
          'Chubby-Legs Clan wishes you a mighty marriage! 🥋',
          'Zero flying kicks during the photo—pure discipline!',
          'White Chubby-Legs, stop stealing my spotlight! 📸',
        ],
        shaggy: [
          'ROSE arrived with built-in romantic BGM~ 🌹',
          'Hope my floppy ear is not covering anyone 😂',
          'For the record: I am a bunny, NOT a groomsman bear!',
        ],
        heartie: [
          'Wore my heart sweater just for the lovebirds ❤️',
          'Pull my hoodie string and I stop smiling! 😂',
          'Big B approves this sweetest wedding photo! 💍',
        ],
        velvet: [
          'Little black dress at a wedding—effortlessly chic 🖤',
          'Standing by Snowy so we look like yin & yang!',
          'If I hop, my bunny charm slaps my cheek 😂',
        ],
        poppy: [
          'My bunny bag is stuffed with candy & red packets! 🍬🧧',
          'Can I pack two slices of wedding cake in here? 🍰',
          'Make sure my bunny bag is in frame too! ✨',
        ],
      },
      rabbitSnapLines: {
        noel: [
          'Merry Wedding! Ho Ho Ho!! 🎄📸',
          'Santa bunny stole the shot! Free gifts at my stall 🎁',
          'Best Christmas-wedding crossover ever! 🎅✨',
        ],
        bride: [
          'Click! Red packet desk opens now! 🧧💕',
          'Frame this immediately—I look radiant! 👰✨',
        ],
        groom: [
          'CHEESE! Please go easy on me tonight Bride B 😂💍',
          'Dapper! BBQ feast on me tonight! 🔥',
        ],
        barnaby: [
          'CHEESE! Hope everyone behind me survived 😂',
          'Done? My office chair is calling! 📸',
        ],
        clover: [
          'Jumped three whole centimeters! I made the shot! 📸',
          'Signature deadpan smile unlocked! 😐✨',
        ],
        bluebell: [
          'Click… pretty sure I blinked… 😪',
          'All done? Back to bed zZz… 🛏️',
        ],
        maple: [
          'Flawless angle! Floral dress stays winning 🌸✨',
          'Congrats newlyweds! Magazine-worthy shot! 📸',
        ],
        plum: [
          'Whoa, the flash made my white fur glow! ✨',
          'Zero dirt on my fur—10/10 wedding! 📸',
        ],
        willow: [
          'Wait, we snapped already? I was looking away! 😮',
          'CHEESE!! (Still not sure what is happening) 😁',
        ],
        bean: [
          'Jumped as high as I could! Did you catch me? 📸',
          'Tiniest bunny, biggest main-character energy! ✨',
        ],
        peachy: [
          'Double bunny ears in frame! Peak cute 🎀📸',
          'CHEESE! Remember: pink hat = Big B #2!',
        ],
        chloe: [
          'Say my name! Center of attention 😎📸',
          'Cover-shoot quality wedding snap! ✨',
        ],
        ribbonWhite: [
          'Hiyah! Kung fu CHEESE!! 🥋📸',
          'Happy wedding! See you in the boxing ring! 🥊',
        ],
        ribbonTan: [
          'Rock-solid stance! Zero motion blur! 🥋📸',
          'Congrats Groom B & Bride B! Stay mighty! 🎉',
        ],
        shaggy: [
          'One floppy-ear flip, instant legend! 🌹📸',
          'ROSE wishes you eternal fluffiness! ✨',
        ],
        heartie: [
          'Heart sweater power! Congrats newlyweds ❤️📸',
          'Big B certified: sweetest group photo! ✨',
        ],
        velvet: [
          'Black dress + camera flash = pure icon 🖤📸',
          'Oops, hopped and my necklace booped my nose 😂',
        ],
        poppy: [
          'Click! My bag candy almost flew out! 🍬📸',
          'Me and my bunny bag wish you endless joy! 🎉',
        ],
      },
    },
    rabbitNames: {
      barnaby: 'Giant B',
      clover: 'Muzui',
      bluebell: 'Sleepy',
      maple: 'Floral',
      plum: 'Snowy',
      willow: 'Silly',
      bean: 'Mini B',
      peachy: 'Big B #2',
      chloe: 'Say my name',
      bride: 'Bride B',
      groom: 'Groom B',
      ribbonWhite: 'White Chubby-Legs',
      ribbonTan: 'Brown Chubby-Legs',
      shaggy: 'ROSE',
      heartie: 'Big B',
      velvet: 'Velvet',
      poppy: 'Poppy',
      noel: 'Noel',
      founderWang: 'Pak Yin',
      founderLeung: 'Man Sim',
      haohao: 'HaoHao',
      gege: 'GeGe',
      aiba: 'Aiba-tu',
      canolaOilKing: 'Canola Oil King',
      peanutOilKing: 'Peanut Oil King',
    },
    rabbitLines: {
      barnaby: [
        'Break from the office chair~',
        "I'm not chubby, I'm extra fluffy!",
        'That office chair is MY throne!',
        'If I jump higher, will I hit orbit?',
        'Big hops for a big bunny!',
        'Time for afternoon tea?',
        'Giant B coming through~',
        'Tallest plushie in the village!',
        'I completely fill up the blue Aygo 😂',
        'These two wooden buttons are iconic!',
        'Big paws mean rock-solid balance!',
        'Who wants a shoulder-ride view?',
        'My fluff is warmer than a heater!',
        'Saw the duckies marching in a line 🦆',
        'Back row of the tour bus is my VIP seat 🚌',
        'That pink slide looks slightly tiny for me 😂',
        'Free giant plushie hugs on demand!',
        'Afternoon sun makes my fluff extra warm ☀️',
      ],
      clover: [
        'Tiny paws, big adventures!',
        'Why are my legs so short...',
        "I'm not zoned out, I'm philosophizing!",
        'Small bunny, huge snack appetite~',
        'Look at my floral dress~',
        'Sitting on the desk was fun!',
        'Wait for me, big bunnies!',
        'Ooh, pretty wildflowers~',
        'Two hops forward, three-minute rest...',
        'Quiet face, huge inner monologue!',
        'Watching the fluffy clouds drift by ☁️',
        'Calmest little bunny in the meadow~',
        'Smelling fresh grass = instant joy 🌿',
        'Next to Giant B I look like a peanut 😂',
        'Blueberry and Egg Yolk look bright today 🌸',
        'Swinging five centimeters high is plenty!',
        'The glowing cottage lights feel so warm 🏠',
        'Walking slow lets you spot more flowers~',
      ],
      bluebell: [
        'Five more minutes... really!',
        'zZz... carrots... zZz...',
        'Walked 3 steps, need a nap!',
        "Don't wake me unless snacks!",
        'My gingham scarf is my blanket!',
        'Count my three felt buttons!',
        'Just rolled out of bed~',
        'Hopping with the whole squad!',
        'I already called dibs on the cottage bed! 🛏️',
        'Dreamed I became a giant carrot...',
        'Today: sleep, snack, sleep again.',
        'What time is it? Always nap o’clock.',
        'Warm sunshine makes my eyelids heavy... ☀️',
        'Too sleepy to even wiggle my ears...',
        'My scarf doubles as an instant blanket!',
        'Giant B’s tummy is a five-star pillow ⭐',
        'Running on 15% battery standby mode...',
        'Today’s plan: sunbathe, then nap.',
      ],
      maple: [
        'Limited-edition vintage floral!',
        "Don't step on my flowers!",
        '10/10 outfit today, obviously~',
        'Must stroll with maximum elegance.',
        'Who is play-fighting over there?',
        'So nice out of the blanket!',
        'Look at my fluffy white ears~',
        'Warm sunshine feels lovely~',
        'Watch my floral skirt float when I spin ✨',
        'Heading to the pond for a photoshoot!',
        'The ducks are totally admiring my dress 🦆',
        'Walking gently—no wrinkles allowed~',
        'This lighting hits my best angle 📸',
        'This meadow is my personal garden 🌸',
        'The pond glows pure gold at dusk 🌇',
        'Floral arch photo angle = 10/10 📸',
        'The basket bike matches my dress so well 🚲',
        'Keep strolling slowly for storybook vibes ✨',
      ],
      plum: [
        "Don't get my white fur dirty!",
        'If I trip in mud I will cry...',
        'Whitest, fluffiest bunny in town!',
        'Does anyone have a wet wipe?',
        'My lavender pinafore is ready!',
        'Group nap later, okay?',
        'Following my bunny friends~',
        'Such a soft meadow!',
        'Staying three steps back from BBQ smoke 😂',
        'So white I almost match the clouds ☁️',
        'Already dusted off my fur this morning ✨',
        'If it rains, I am staying indoors!',
        'Smells like fresh sunshine and clean fluff~',
        'Lavender and gingham never go out of style 💜',
        'Phew, zero yellow pollen on my fur 🌼',
        'I practically glow under the street lamps 💡',
        'That fluffy cloud up there is my twin ☁️',
        'Two quick pats and back to sparkling white ✨',
      ],
      willow: [
        'Wait... what was I thinking about?',
        'Is my blue flower crooked?',
        'Forgot where I was walking...',
        'Left or right? Spin in circles!',
        'Sleepy! Are you napping again?!',
        'That pillow was so comfy...',
        'Teal dress twirl~!',
        'Best bunny buddy time!',
        '1 + 1 equals... three carrots! 🥕',
        'How do ducks swim without sinking?',
        'Wait, which foot is my left foot?',
        'Who was I just chatting with... 🤔',
        'If I forget a worry, does it vanish?',
        'Did I forget something? Oh well!',
        'Just follow the BBQ smell to find it 🔥',
        'One, two—ooh, a butterfly flew by 🦋',
        'That pond reflection looks so familiar!',
        'Memorized every road today (probably) 📍',
      ],
      bean: [
        "I'm literally palm-sized!",
        "Giant B, don't step on me!",
        'The wildflowers are taller than me...',
        'Tiny bunny, mega hops!',
        'Carry me in your palm~',
        'Stripes + lavender skirt = cute!',
        "Hey! Look down, I'm right here!",
        'Micro bunny on patrol!',
        'I fit perfectly in the bike basket! 🚲',
        'Hope a big breeze doesn’t blow me away 💨',
        'Secret tiny boss of the whole village!',
        'One marshmallow is bigger than my head 🍡',
        'One giant step = ten tiny sprints!',
        'Undefeated hide-and-seek champion ✨',
        'Every blade of grass is a giant jungle 🌿',
        'Need three pillows to see over the wheel 😂',
        'Found the roundest little pebble today!',
        'Captain Mini B on the tour bus front row 🚌',
      ],
      peachy: [
        'Like my pink bunny bonnet~?',
        "Hey, don't tug my pom-poms!",
        'So warm and snug in this hood~',
        'Cozy stripes all day long!',
        'A bunny wearing bunny ears = 2x cute!',
        'Ready for roasted marshmallows~',
        'Look at my floppy pink ears!',
        'Snug as a plushie in a hood!',
        "I'm Big B #2—don't mix us up!",
        'Big B has hearts, I have the pink hood!',
        'My two pom-poms bounce so happily~',
        'Ear helicopter in a hood is 2x cooler! 🚁',
        'Pink is the softest color in the world 🎀',
        'This hood doubles as a cozy pillow!',
        'One-two, bouncing pom-pom metronome 🎀',
        'Super Pink Fluff reporting for duty 🦸',
        'Today’s pom-poms score 100/100!',
        'Secret Big B Club stays cozy forever ❤️',
      ],
      chloe: [
        'Cozy white fur collar vibes~',
        'Black sweater + floral skirt!',
        'Ready for a meadow photoshoot~',
        'Smells like BBQ over there!',
        'Say my name!! 😎',
        "You're goddamn right I'm stylish!",
        'Meadow fashion director on duty~',
        'Say my name first, then you get a hug!',
        'Black, white, and floral—timeless ✨',
        'Don’t forget to admire me in the plaza 😎',
        'Fur collar on = instant runway aura!',
        'No filter needed, I glow naturally 📸',
        'Ask me for styling tips anytime~',
        'The pond ducks are copying my catwalk 🦆',
        'True fashion icons ignore the season!',
        'VIP seats for Meadow Fashion Week are limited ✨',
        'Every step is a Paris runway strut.',
      ],
      bride: [
        'My satin wedding gown sparkles ✨',
        'Groom B, where did you hop off to~?',
        "Careful, don't step on my veil!",
        'Happiest bunny wedding day 💍',
        'Red carpet at the chapel is MY runway!',
        'No coins in the red packets please 🧧',
        'Who wants to catch my bouquet?! 💐',
        'Even the clouds look heart-shaped today 💕',
        'Wedding march is playing in my head ♪',
        'Groom B, stop sneaking the wedding candy!',
        'First thing after the wedding: BBQ feast!',
        'The breeze under the floral arch feels sweet 💐',
        'My gown twirls like a fairytale ✨',
        'The top cake strawberry is strictly mine 🎂',
        'So happy the whole village came to celebrate 💕',
        'Hope I don’t toss the bouquet too far 😂',
        'Groom B, keep an eye on our wedding cake!',
      ],
      groom: [
        'Looking sharp in my silver tux!',
        'Bride B looks gorgeous today~ 💍',
        'Even in a suit, I still super-hop!',
        'Pocket square must stay crisp!',
        'Collecting red packets for the BBQ fund 🧧',
        'Cash, PayMe, or carrots accepted! 😂',
        'Wait, loser does the dishes tonight?! 💦',
        'Is my bow tie straight? Check for me~',
        'Groom duties: smile, greet, collect 🧧',
        'Washing dishes is also true love, right? 💕',
        'Biggest slice of cake goes to Bride B 🎂',
        'My silver tux practically glows in the sun ✨',
        'Sorry Bride B, please spare my face! 😂',
        'Wrestled with this bow tie for 15 minutes 😂',
        'All-you-can-roast BBQ feast tonight 🔥',
        'Chartering the tour bus for our honeymoon 🚌',
        'Every red packet goes to the party fund 🧧',
      ],
      ribbonWhite: [
        'Orange polka-dot bow power~',
        'Brown Chubby-Legs, wait up!',
        'Just a bow, maximum fluff!',
        'Best twin plushies ever~',
        '300 Shadowless Kicks before breakfast! 🥋',
        'Already busted 3 punching bags at the gym!',
        'See you in the boxing ring!! 🥊',
        'Good stretches mean even higher leaps!',
        'Today’s goal: 500 flying kicks!',
        'A fluttering ribbon = true master style 🥋',
        'Sturdy legs aren’t chubby—they’re power!',
        'My right kick makes the wind whistle! 💨',
        'Always hug it out after a good spar~',
        'Anti-dizzy spinner training complete 🎠',
        'Turbo Slide Shadowless Kick in progress 🛝',
        'Nothing beats splitting a sweet potato after 🍠',
        'Kung Fu twins never back down! 🥋',
      ],
      ribbonTan: [
        'Mint polka-dot bow is so fresh~',
        "White Chubby-Legs, let's spar!",
        'All-natural plushie fluff~',
        'Perfect sunny afternoon!',
        'Grandmaster of the Chubby-Legs Dojo! 🥋',
        'Your flying kick needs more speed! 🦵',
        'Who dares enter the boxing ring?! 🥊',
        'Mint bow + sunshine = fresh energy!',
        'Rule one: never push tiny bunnies! 🥋',
        'My horse stance shakes the meadow! 💥',
        'Martial artists remember to stay hydrated~',
        'White Chubby-Legs, let’s jog a warm-up lap!',
        'Three minutes of calm meditation = power ✨',
        'Duck Tai Chi class recruitment failed 🦆😂',
        'I train Kung Fu to protect my friends 🥋',
        'Trampoline horse stance turned into flips!',
        'Chubby-Legs Dojo: fierce yet gentle~',
      ],
      shaggy: [
        'One floppy ear is my signature~',
        'Extra shaggy, extra huggable!',
        'Navy gingham bow feels classy~',
        'Big fluffy bunny strolling through!',
        'ROSE has arrived with main-character energy 🌹',
        'Takes 3 hours to brush all this fluff 😂',
        "No, I'm NOT a teddy bear, I'm a bunny!",
        'Floppy ear bouncing to its own beat ♪',
        'Take a ticket if you want a hug 😂',
        'Strolling by the pond like a music video 🌹',
        'My navy bow is extra crisp today~',
        'So soft I even want to hug myself!',
        'Biggest bunnies have the gentlest hearts~',
        'My right ear insists on staying floppy 🌹',
        'Humming a brand-new song in my head ♪',
        'Still faintly smell like yesterday’s BBQ 😂',
        'My floppy ear snaps straight in flight mode!',
      ],
      noel: [
        'Merry Christmas! Pick a present!',
        'Who gift-wrapped my ear?',
        'I tied those gold bows myself!',
        'Every day is Christmas at my stall! 🎄',
        'Twinkling lights make the best photos ✨',
        'Wrapped with extra cozy village luck 🎁',
        'Ho Ho Ho~ been a good fluffy bunny?',
        'Rest by the gift stall anytime~',
        'Guess who’s on the nicest bunny list? 🎄',
        'Humming jingle bells inside my head ♪',
        'Fairy lights make the whole plaza cozy ✨',
        'Ran out of wrap, almost wrapped myself 😂',
        'A festive blessing for every passerby 🎁',
        'I’d love to hand out gifts from the bus 🚌',
        'All eighteen bunnies made the nice list 🎄',
        'You are doing awesome today 🎁',
        'No snow needed for a Christmas miracle ✨',
        'Limited-edition Good Mood Mystery Boxes!',
      ],
      poppy: [
        'My bunny bag has pink ears!',
        'Guess how many sweets are in my bag!',
        'Bag packed! Who’s coming on a picnic?',
        'Strawberry candy or rainbow drops? 🍬',
        'Black fur + berry dress = tea party chic ☕',
        'The pond ducks keep eyeing my snack bag 🦆',
        'Meadow picnic party starts whenever! 🧺',
        'Tiny bunny bag, endless snack space ✨',
        'Packed homemade carrot cookies today!',
        'Even tucked a picnic blanket in here!',
        'One candy fixes any tiny frown 🍬',
        'My black fur feels just like velvet 🖤',
        'Pond breeze is ideal for afternoon tea ☕',
        'Let me check what sweets are inside~ 👜',
        'My bunny bag’s name is Snowy-Ears!',
        'Planning a fancy afternoon tea party ☕',
        'Found my secret picnic map at the bottom 🗺️',
        'Lemon drop or strawberry candy today? 🍬',
      ],
      velvet: [
        'See the little pink bunny on my necklace?',
        'Its ears tickle my cheek every time I hop!',
        'How many bunny ears can you count on me?',
        'Watch my little black dress twirl~',
        'Sleek black dress + sweet pink charm 🖤',
        'Such a lovely breeze by the SE cottage~',
        'Gothic chic outside, super sweet inside ✨',
        'Next to Snowy we look like monochrome mochi!',
        'Little black dress never fears grass stains 🖤',
        'This pink bunny charm is my treasure 🎀',
        'Watching everyone play makes me smile~',
        'The breeze hits my skirt twirl just right!',
        'Cool on the outside, marshmallow inside 🍡',
        'Anyone up for bouncing on the trampoline?',
        'Black and pink is the ultimate combo ✨',
        'Little black dress = nighttime stealth mode 🖤',
        'Practicing ballet twirls with my shadow 💃',
        'Secretly the Chic Velvet Thief!',
        'Who wants a meadow dance party tonight? ✨',
      ],
      heartie: [
        'My heart knit sweater is so cozy ❤️',
        'My hoodie strings keep swaying~',
        'Denim shorts + knitwear = chic!',
        'Nap inside or BBQ outside?',
        'Original Big B! Accept no substitutes~',
        'One eye sees double the fun ✨',
        "Who's tugging my hoodie strings?! 😂",
        'Every heart on my sweater is for you ❤️',
        'Time to park any stray cars neatly! 🅿️',
        'Hope Big B #2 is having a cozy day~',
        'The sun is out and the grass smells fresh ☀️',
        'One warm hug fixes almost everything ❤️',
        'I walk slow to look out for everyone~',
        'Village’s #1 cozy power bank right here ❤️',
        'Cars parked, friends smiling—all good 🅿️',
        'Drop by anytime for a warm recharge~',
        'Every day in Rabbit Kingdom feels so sweet ✨',
      ],
      haohao: [
        'Taking a cozy break outside from 256 Reception~ 🏢✨',
        'Hope big bro isn’t spamming my reception bell again! 🔔🐰',
        'How does my seasonal uniform look today? 💛',
        'All 256 Residence parcels are safely sorted! 📦',
        'So happy to see everyone playing in the village~ 🌳',
        'Gonna grab some dried carrots for big bro later! 🥕',
      ],
      gege: [
        'Strolling around the park before heading to 256 to tease HaoHao~ 🌳😜',
        'Made so much fresh salmon sushi on my part-time chef shift! 🍣🔪',
        'Just swept 256 Reception till the marble floor sparkled! 🧹✨',
        'Navy heart knit hoodie + denim shorts = peak style! 💙',
        'HaoHao looks hilarious on that little reception stool—gotta tease him! 😏🔔',
        'Fresh park breeze before my 10/F sushi counter shift! 🌳🍣',
        'I tease HaoHao a lot, but he’s still my favorite little bro~ 💛',
        'Who wants to try Chef GeGe’s signature nigiri? 🍣✨',
      ],
      aiba: [
        'Hello everyone! What a sunny day for a cozy stroll around the village~ ☀️💚',
        'I’m Aiba-tu—just call me Aiba-chan, no need to be formal! 😊✨',
        'Here’s a wink for you! (*accidentally blinks BOTH eyes shut*) Haha, still can’t do it! 😆💦',
        'Every bunny here is so sweet—reminds me of my Shimura Zoo days~ 🐰💚',
        'Come visit my family’s Chiba restaurant Keikarou for fried rice & spring rolls sometime! 🍜🥟',
        'No Aiba Manabu shoots today—just strolling around chatting with friends~ 🌿☀️',
        'Anyone up for baseball or basketball later? I love playing together! ⚾🏀',
        'So grateful Man Sim cheers for me with her green glowstick… though Pak Yin looks a bit jealous? 😅💚',
      ],
    },
    nightRabbitLines: {
      barnaby: [
        'Bzz-vwoom! May the Force be with Giant B! ⚡',
        'Jedi Master Giant B on night patrol!',
        'Can this lightsaber slice roasted carrots?',
        'I am your... giant plushie! 😂',
        'Who is sneaking around after bedtime?',
        'Vwoom—whoa, almost clipped my own ear!',
        'Banishing the dark side and hunger! ✨',
        'Wait... is that a flashlight over there?',
        'Midnight patrol, then BBQ snacks~',
        'Best nightlight in the whole galaxy!',
      ],
      bluebell: [
        "Shh... I'm not stealing, just snack hunting... 🔦",
        'With this mask, nobody will recognize me...',
        '*tiptoe* Where is the secret carrot stash?',
        'Uh oh... is that a glowing blue lightsaber?! 💦',
        'One tiny marshmallow won’t be missed...',
        'Sleep all day, heist all night! 😈',
        '*scans left... scans right...* Coast is clear! 🔦',
        "If Giant B catches me, I'm sleepwalking!",
        'Gotta hide my bright red scarf...',
        'Phantom Thief Sleepy strikes again!',
      ],
    },
    defaultLines: ['Hello, friend!', 'What a lovely day~', 'Hop hop!'],
    flyNpcLines: [
      'Ear helicopter takeoff! 🚁',
      'Look at me flying~ ✨',
      'Great view from up here!',
      'Propeller ears at max speed! 🚁',
    ],
    parkNpcLines: {
      trampoline: [
        'BOING!! Jumping to the clouds! 🤸‍♀️',
        'This trampoline is SO bouncy!',
        'Higher and higher!! Wheee~',
      ],
      spinner: [
        'Spinning so fast! Dizzy~ 🎠',
        'Best merry-go-round ever! 🌀',
        'Hold on tight!! Wheee~',
      ],
      swing: [
        'Swinging high in the breeze~ ✨',
        'Push me higher!!',
        'Swings are the coziest!',
      ],
      seesaw: [
        'Up and down on the seesaw!',
        'Anyone wanna seesaw with me?',
        'Wheee, up we go!',
      ],
      slide: [
        'Wheee down the rainbow slide! 🛝',
        'Again! Again! One more slide!',
        'This pink slide is super fast~',
      ],
    },
    kungfuStanceLines: [
      'Wong Fei-hung stance! 🥋',
      'Behold my Kung Fu guard!',
      'Chubby-Legs Kung Fu Master!',
      'Ready for martial arts! 🥋',
    ],
    kungfuKickLines: [
      'Shadowless Flying Kick!! 🦵💥',
      'HI-YAH!! Flying kick!!',
      'Chubby-Leg Hurricane Kick!! 🦵',
      'Ultimate Kung Fu Leap!! 💥',
    ],
    laiseeAskLines: [
      "Where's our wedding red packet? 🧧",
      'Cash or PayMe for the wedding gift? 🧧',
      "Red packet please! We're newlyweds~ 💍",
      "Don't forget our wedding lai see! 🧧",
      'Collecting wedding red packets! 🧧',
    ],
    laiseeReplyLines: [
      'Uh oh, left my wallet at home! 💦',
      "Fine, here's a big red packet! 🧧",
      'Asking for wedding gifts again?! 😂',
      "I'll transfer it later, promise~",
    ],
    chapelPhotoLines: [
      'Come take a photo at the chapel! 📸✨',
      'Red carpet & floral arch photo time! 💐📸',
      'One, two, three—say cheese! 📸💍',
      'Newlyweds waiting for a photo with you~ 👰🤵📸',
      'Come pose under the wedding arch! ✨📷',
      'Group photo time by the chapel! 🎉📸',
    ],
    hitByVehicleLines: [
      'WHOA!! Launched into orbit!! 🚀💫',
      'Watch where you drive!! Flying bunny!! 💥',
      'Aaaah! Plushie liftoff!! 😵',
      '360 mid-air tumble!! 🌀',
    ],
    vehicleLaunchLines: [
      'HELP! Me AND my ride are flying!! 🚗🚀',
      'Big bus bullying tiny vehicles!! 💥',
      'Guess my ride is an airplane now!! ✈️😂',
    ],
    chiefLecture: {
      doorOccupiedHint: "Chief Bean hauled Bluebell inside for a stern lecture 📋😤 (Peek inside!)",
      chaseChiefLines: [
        "Bluebell!! Freeze right there!! You're coming to the Chief's Office for a lecture!! 😤🏛️",
        'Caught red-handed again, Bluebell! Time for a proper Village Chief scolding!! 📋💢',
        'Stop sneaking away, Bluebell! I may be tiny, but I sprint super fast!! 💨🐰',
      ],
      chaseSleepyLines: [
        'Whoa!! How is the tiny Chief so fast?! Help!! 😱💦',
        'I was just borrowing a cozy blanket for a tiny nap... no office lecture please!! 🙈💨',
        'Yawn... can we do the scolding AFTER my afternoon nap, Chief?! 😪🏃',
      ],
      stallTheftChaseChiefLines: [
        'Bluebell!! Stealing Christmas gifts while the stall is smashed?! March to my office NOW!! 🎄😤🏛️',
        'Clover and Maple caught you red-handed!! Gift theft means double lecture time!! 📋💢',
        'Wearing a bandit mask to swipe Noel’s gifts?! Freeze right there, Bluebell!! 💨🐰',
      ],
      stallTheftChaseSleepyLines: [
        'Uh-oh!! Chief Bean is here too!! I already dropped the gift, I swear!! 😱🎄💦',
        'I was just keeping the gift box warm for Noel... please no office lecture!! 🙈💨',
        'Hey! Who called the Village Chief?! I promise I won’t swipe Christmas gifts again!! 😭🏃',
      ],
      catchLines: [
        "Gotcha, Bluebell!! March straight to the Chief's Office right now!! 🏛️😤",
        'No escaping this time! Come reflect on your mischief in my office!! 📋🐰',
      ],
      caughtLines: [
        'Okay okay I am coming, Chief... please let go of my ear 😣💦',
        'Busted by Chief Bean again... time to write another apology essay 😭📝',
      ],
      escortChiefLines: [
        'Pick up the pace! You are reflecting right under the Founders portrait!! 🏛️😠',
        'No plaza bench naps until you sit through a full thirty-minute lecture!! 📋💢',
      ],
      escortSleepyLines: [
        'So sleepy... can I nap-walk on the way there, Chief...? 😪💦',
        'I promise I will not sneak gifts or steal cozy beds anymore... probably 🙈',
      ],
      afterChiefLines: [
        'Lecture dismissed! No more mischief in Rabbit Kingdom, Bluebell!! 📋🐰',
        'One more stolen gift or bed trespass and it is 100 lines of village rules!! 😤✨',
      ],
      afterSleepyLines: [
        'Finally survived the lecture... straight back to the plaza bench for a nap 😪💤',
        'My ears are wilted from all that scolding... I will be good (mostly) 🙈💨',
      ],
      officeExchanges: [
        {
          chiefLine: 'Bluebell!! Sneaking into Noel’s Christmas stall in your bandit mask AGAIN?! 🥷🎄💢',
          sleepyReply: 'I wasn’t stealing, Chief... I was just testing how heavy the gift boxes were... 😅💦',
          startlesSleepy: true,
        },
        {
          chiefLine: 'AND neighbors reported you sneaking into their cottages to nap in THEIR beds!! 🛏️😤',
          sleepyReply: 'Their blankets are just so soft and warm... I accidentally drifted off 🙈💤',
        },
        {
          chiefLine: 'Look at the Founding Couple’s portrait behind me! How can you cause mischief in our cozy village?! 🖼️📋',
          sleepyReply: 'Sorry Chief... I swear to the Founders I will behave—starting tomorrow! Er, today! 💦🐰',
        },
        {
          chiefLine: 'HEY!! Bluebell!! Are you actually DOZING OFF mid-lecture?! WAKE UP!! 💢😤',
          sleepyReply: 'EEK!! I am totally listening, Chief!! *yawn* ...okay maybe a tiny bit sleepy 😪😱',
          sleepyDozes: true,
          startlesSleepy: true,
        },
        {
          chiefLine: 'And waving your red scarf to summon Thor lightning startled the entire plaza!! ⚡😠',
          sleepyReply: 'It’s the mighty Shawl of Thor... I was just putting on a little magic show 🧣😅',
        },
        {
          chiefLine: 'Today you owe me a 500-word reflection essay stamped with the official Chief Seal!! 💮📝',
          sleepyReply: 'F-five hundred words?! I will fall asleep by word number five, Chief!! 😭💤',
          sleepyDozes: true,
        },
      ],
    },
    pushLines: [
      ['Hehe! *shove!* 😈', 'Whoa!! Who pushed me?! 😵'],
      ['Just a tiny nudge~ 💨', 'Ack! Flat on the grass! 💦'],
      ['My spot! *boop-push*', "Help, I'm a fallen plushie! 😂"],
      ['Sneak push attack!', 'Hey, so dizzy~ 😵'],
    ],
    ringKungfuLines: [
      ['Ring match! Shadowless Kick! 🥊', 'Bring it on, Kung Fu twin! 🥋'],
      ['Who is the true champion?! 💥', 'Watch my flying kick! 🦵'],
      ['DING DING! Round 1!! 🔔', 'Chubby-Legs Dojo pride! 🥋'],
    ],
    ringWeddingLines: [
      ['Who gets the wedding cake?! 🥊🎂', 'Groom B never holds back! 💥'],
      ['Newlywed Championship Match! 🔔', 'Ready to rumble, Groom B?! 💍'],
      ['Loser does the dishes tonight! 🥊', 'Game on, Bride B! 😂'],
    ],
    hugLines: [
      ['*big plush hug!*', 'So soft and fluffy~'],
      ['Warm bunny hug!', 'Best friends forever~'],
      ['Come here, fluffy!', 'Hehe, cozy squeeze~'],
      ['Hug time~!', 'Yay, plushie cuddle!'],
      ['Sharing my fluff warmth~', "Don't let go!"],
      ['Recharging battery *hug*', '100% cozy again!'],
    ],
    fightLines: [
      ['Hey! My carrot!', 'No, MY carrot! *bop*'],
      ['*bop bop bop!*', 'Fluffy paw defense!'],
      ['My turn on the chair!', 'Never! *boop boop*'],
      ['Take that! *poof*', 'Haha, pillow fight!'],
      ['Hey, watch the ears!', 'You started it! *bop*'],
      ['Ultimate plushie flurry!', 'Too soft, zero damage!'],
    ],
    leungAibaFanPairs: [
      [
        'OMG it’s Aiba-chan!! Green glowstick ready!! Your smile is SO heartwarming today!! 😍💚✨',
        'Thank you so much, Man Sim! Seeing you smile gives me tons of energy~ 😊💚',
        'Hey Man Sim!! Put that green glowstick down and stop giving him heart-eyes!! 😤💦',
      ],
      [
        'Aiba-tu!! Even when you fail to wink and shut both eyes it’s SO adorable!! 💖😍',
        'Haha caught me again! Let’s treat both you and Pak Yin to Keikarou fried rice sometime~ 🍜😊',
        'No thanks!! Just stop charming my wife every time you walk by, Aiba-tu!! 😤',
      ],
      [
        'KYAAA!! Aiba-chan!! So humble, kind, and sunny—forever your #1 green-team fan!! 🤩💚',
        'Aww, you’re making me blush~ Let’s stroll around the village anytime! 😄🌿',
        'Ugh… why does he have to be SO nice?! It makes being jealous even harder!! 😣💦',
      ],
    ],
  },
};

function applyExtraRabbitLines(locale: Locale, batch: Record<string, string[]>): void {
  const target = TRANSLATIONS[locale].rabbitLines;
  for (const [id, lines] of Object.entries(batch)) {
    if (target[id]) {
      target[id].push(...lines);
    }
  }
}

let extraLinesLoaded = false;
function loadExtraRabbitLinesAsync(): void {
  if (extraLinesLoaded) return;
  extraLinesLoaded = true;
  void import('./extraDialoguesLoader').then((m) => {
    for (const batch of [
      m.BATCH1_LINES_ZH,
      m.BATCH2_LINES_ZH,
      m.BATCH3_LINES_ZH,
      m.BATCH4_LINES_ZH,
      m.BATCH5_LINES_ZH,
      m.BATCH6_LINES_ZH,
      m.BATCH7_LINES_ZH,
      m.BATCH8_LINES_ZH,
      m.BATCH9_LINES_ZH,
    ]) {
      applyExtraRabbitLines('zh-TW', batch);
    }
    for (const batch of [
      m.BATCH1_LINES_EN,
      m.BATCH2_LINES_EN,
      m.BATCH3_LINES_EN,
      m.BATCH4_LINES_EN,
      m.BATCH5_LINES_EN,
      m.BATCH6_LINES_EN,
      m.BATCH7_LINES_EN,
      m.BATCH8_LINES_EN,
      m.BATCH9_LINES_EN,
    ]) {
      applyExtraRabbitLines('en', batch);
    }
  });
}

if (typeof window !== 'undefined') {
  window.setTimeout(loadExtraRabbitLinesAsync, 120);
}

const STORAGE_KEY = 'rabbit-kingdom-locale';

let currentLocale: Locale = detectInitialLocale();

function detectInitialLocale(): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'zh-TW' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'zh-TW';
}

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale): void {
  currentLocale = locale;
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}

export function t(): Translations {
  return TRANSLATIONS[currentLocale];
}
