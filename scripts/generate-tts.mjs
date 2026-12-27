import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// Load .env.local without external dependencies
function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const API_KEY = process.env.ELEVENLABS_API_KEY;

// ElevenLabs v4 voice profiles per rabbit (native Cantonese via languageCode: 'yue')
const VOICE_PROFILES = {
  // 蠢蠢 — custom voice
  willow: {
    displayName: '蠢蠢',
    voiceName: 'Custom Willow',
    voiceId: 'zKFoYl8cbmNOV24Pd47z',
    modelId: 'eleven_v4',
    languageCode: 'yue',
    defaultTag: '[cheerfully]',
    laughTag: '[giggles]',
    voiceSettings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  },
  // 大B — custom voice
  heartie: {
    displayName: '大B',
    voiceName: 'Custom Heartie',
    voiceId: 'iN00I1rG0iipkjK4TRQ9',
    modelId: 'eleven_v4',
    languageCode: 'yue',
    defaultTag: '[warmly]',
    laughTag: '[chuckles]',
    voiceSettings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  },
  // 旁白 — cinematic storyteller (warm romantic for Ferris wheel, dramatic kung fu for Dojo Raid)
  narrator: {
    displayName: '旁白',
    voiceName: 'Custom Narrator',
    voiceId: 'SPRXwABrRtJGzRFBpO1H',
    modelId: 'eleven_v4',
    languageCode: 'yue',
    defaultTag: '[warmly]',
    laughTag: '[chuckles]',
    voiceSettings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  },
};

// Keep exact handcrafted overrides & slugs for the initial verified samples so they are reused cleanly
const CUSTOM_OVERRIDES = {
  'willow|zh-TW|咦？你好呀！我頭先好似有句好重要嘅說話想同你講……': {
    slug: 'sample-01',
    ttsText: '[curious] 咦？你好呀！[cheerfully] 我頭先好似有句好重要嘅說話想同你講……',
  },
  'willow|zh-TW|……等我諗三秒……咦，係咩嚟㗎呢？算啦！總之見到你好開心！😄': {
    slug: 'sample-02',
    ttsText:
      '[thinking] ……等我諗三秒…… [curious] 咦，係咩嚟㗎呢？ [giggles] 算啦！[excited] 總之見到你好開心！',
  },
  'willow|zh-TW|呢題我識！！等於……三條紅蘿蔔！🥕🥕🥕': {
    slug: 'sample-03',
    ttsText: '[excited] 呢題我識！！[cheerfully] 等於……三條紅蘿蔔！[giggles]',
  },
  'heartie|zh-TW|嗨呀！我係正版大B～❤️你睇我件米白色心心冷衫，係咪好暖好治癒？': {
    slug: 'sample-01',
    ttsText: '[cheerfully] 嗨呀！我係正版大B！[warmly] 你睇我件米白色心心冷衫，係咪好暖好治癒？',
  },
  'heartie|zh-TW|胸口啲小紅心全部都係送俾好朋友嘅！': {
    slug: 'sample-02',
    ttsText: '[warmly] 胸口啲小紅心，全部都係送俾好朋友嘅！[chuckles]',
  },
  'heartie|zh-TW|完全唔會呀！一隻眼一樣睇到晒全村嘅陽光、花海同好朋友～✨': {
    slug: 'sample-03',
    ttsText: '[warmly] 完全唔會呀！[cheerfully] 一隻眼一樣睇到晒全村嘅陽光、花海同好朋友！',
  },
  // Narrator — tailored scene-specific ElevenLabs v3 emotion direction
  'narrator|zh-TW|這是大B一生中其中重要的一日。': {
    slug: 'ferris-intro-01',
    ttsText: '[softly] [warmly] 這是大B一生中，其中重要的一日。',
  },
  'narrator|zh-TW|微風輕輕吹過兔兔之眼摩天輪，大B深吸一口氣，悄悄握緊口袋裡準備已久的戒指……': {
    slug: 'ferris-intro-02',
    ttsText: '[warmly] 微風輕輕吹過兔兔之眼摩天輪，[softly] 大B深吸一口氣，悄悄握緊口袋裡準備已久的戒指……',
  },
  'narrator|zh-TW|擂台戰鼓驟響！訓覺兔竟然做起「兔奸」，鬼鬼祟祟由台下帶住臭腳門黑白雙犬一步步走上高台踢館，全村兔仔陸續從四方八面行過嚟圍觀！': {
    slug: 'dojo-story-01',
    ttsText:
      '[dramatically] 擂台戰鼓驟響！[suspenseful] 訓覺兔竟然做起「兔奸」，鬼鬼祟祟由台下帶住臭腳門黑白雙犬一步步走上高台踢館，[excited] 全村兔仔陸續從四方八面行過嚟圍觀！',
  },
  'narrator|zh-TW|點知黑狗連手都未出，單靠陣百年臭腳氣已經攻埋嚟——巨B未被打就掩住個鼻當場被臭低！大B同大B 2號即刻抬住長擔架衝上台，將巨B一路抬到老遠頭都唔回！': {
    slug: 'dojo-story-02',
    ttsText:
      '[dramatically] 點知黑狗連手都未出，單靠陣百年臭腳氣已經攻埋嚟！[surprised] 巨B未被打就掩住個鼻當場被臭低！[excited] 大B同大B 2號即刻抬住長擔架衝上台，將巨B一路抬到老遠頭都唔回！ [chuckles]',
  },
  'narrator|zh-TW|大場面過關！！白狗同訓覺兔嚇到急急腳跑落樓梯——白狗逃出城外消失無蹤，訓覺兔逃入城內，兔真鼻插鮮花帥氣掃鼻傲立擂台，全村歡呼慶祝！🎉🥋': {
    slug: 'dojo-story-03',
    ttsText:
      '[excited] 大場面過關！！[dramatically] 白狗同訓覺兔嚇到急急腳跑落樓梯！白狗逃出城外消失無蹤，訓覺兔逃入城內，[cheerfully] 兔真鼻插鮮花帥氣掃鼻傲立擂台，[excited] 全村歡呼慶祝！',
  },
};

function shortHash(str) {
  return crypto.createHash('sha1').update(str, 'utf8').digest('hex').slice(0, 8);
}

function loadTsModule(relEntry) {
  const out = esbuild.buildSync({
    entryPoints: [path.join(ROOT, relEntry)],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
  });
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', out.outputFiles[0].text);
  fn(mod.exports, require, mod);
  return mod.exports;
}

/**
 * Strips emojis and stage directions, then enriches Cantonese text with ElevenLabs v3 audio tags.
 */
function buildV3TaggedCantonese(rawText, profile) {
  let leadTag = '';
  let trailTag = '';

  // Detect emotional cues from emojis & text before stripping
  const hasLaughEmoji = /[😂🤣😆]/u.test(rawText);
  const hasHappyEmoji = /[😄😁😊🥳🎉✨🌟]/u.test(rawText);
  const hasWarmEmoji = /[❤️💕🥰💖🫶🥹]/u.test(rawText);
  const hasThinkEmoji = /[🤔❓🤨]/u.test(rawText);
  const hasNervousEmoji = /[💦😱😨😳🤯]/u.test(rawText);
  const hasSadEmoji = /[😫😢😭🥺😔]/u.test(rawText);
  const hasWhisperCue = /[🤫]/u.test(rawText) || /細聲/.test(rawText);
  const hasSleepyCue = /[😴💤]/u.test(rawText);
  const hasAngryCue = /[😤😡💢]/u.test(rawText);

  // Extract stage-direction cues inside （...） or *...*
  const stageMatches = [...rawText.matchAll(/（([^）]+)）|\*([^*]+)\*/g)];
  for (const m of stageMatches) {
    const cue = (m[1] || m[2] || '').trim();
    if (/笑|嘻|嘿/.test(cue)) trailTag = profile.laughTag;
    else if (/細聲|悄悄/.test(cue)) leadTag = '[whispers]';
    else if (/嘆氣|唉/.test(cue)) leadTag = '[sighs]';
    else if (/驚|嚇|震/.test(cue)) leadTag = '[gasps]';
    else if (/諗|發呆|望/.test(cue)) leadTag = '[thinking]';
  }

  // Strip stage directions unless doing so removes all spoken words
  let cleaned = rawText.replace(/（[^）]+）/g, ' ').replace(/\*[^*]+\*/g, ' ');
  // Strip emojis / pictographs / variation selectors / zero-width joiners
  cleaned = cleaned.replace(
    /[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D]/gu,
    ''
  );
  // Normalize whitespace & tildes
  cleaned = cleaned
    .replace(/～+/g, '！')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    cleaned = rawText
      .replace(/[（）*]/g, '')
      .replace(/[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D]/gu, '')
      .trim();
  }

  // Pick leading emotion tag if not set by stage direction
  if (!leadTag) {
    if (hasWhisperCue) leadTag = '[whispers]';
    else if (hasSleepyCue) leadTag = '[sleepily]';
    else if (hasNervousEmoji) leadTag = '[surprised]';
    else if (hasSadEmoji) leadTag = '[sighs]';
    else if (hasAngryCue) leadTag = '[indignantly]';
    else if (hasThinkEmoji || /^(咦|等等|點解|究竟|……)/.test(cleaned)) leadTag = '[curious]';
    else if (/！！|嘩|哇|耶|太好|好消息/.test(cleaned)) leadTag = '[excited]';
    else if (hasWarmEmoji) leadTag = '[warmly]';
    else if (hasHappyEmoji) leadTag = '[cheerfully]';
    else leadTag = profile.defaultTag;
  }

  // Pick trailing reaction tag for laughs / giggles
  if (!trailTag) {
    if (hasLaughEmoji || /哈哈|嘿嘿|嘻嘻/.test(cleaned)) {
      trailTag = profile.laughTag;
    }
  }

  return trailTag ? `${leadTag} ${cleaned} ${trailTag}` : `${leadTag} ${cleaned}`;
}

function collectDialogueLines(targetRabbits, locale = 'zh-TW') {
  const dialoguesMod = loadTsModule('src/i18n/dialogues.ts');
  const founderMod = loadTsModule('src/i18n/founderWangDialogues.ts');
  const translationsMod = loadTsModule('src/i18n/translations.ts');

  const {
    PAIR_DIALOGUES,
    RABBIT_DIALOGUES,
    NIGHT_PAIR_DIALOGUES,
    NIGHT_RABBIT_DIALOGUES,
    getScriptOpenings,
    normalizeLine,
  } = dialoguesMod;
  const { FOUNDER_WANG_DIALOGUES, normalizeFounderLine } = founderMod;
  const tr = translationsMod.TRANSLATIONS[locale];

  const targetSet = new Set(targetRabbits);
  const seen = new Map(); // key -> { rabbitId, locale, text, source }

  function addLine(rabbitId, text, source) {
    if (!targetSet.has(rabbitId)) return;
    if (typeof text !== 'string' || !text.trim()) return;
    const key = `${rabbitId}|${locale}|${text}`;
    if (!seen.has(key)) {
      seen.set(key, { rabbitId, locale, text, source });
    }
  }

  function extractScript(script, npcId, playerId, source) {
    if (!script) return;
    const openings = getScriptOpenings(script);
    for (const seq of openings) {
      for (const raw of seq) {
        const line = normalizeLine(raw);
        if (line.speaker === 'npc') addLine(npcId, line.text, source);
        else if (playerId) addLine(playerId, line.text, source);
      }
    }
    for (const choice of script.choices ?? []) {
      for (const raw of choice.reply ?? []) {
        const line = normalizeLine(raw);
        if (line.speaker === 'npc') addLine(npcId, line.text, source);
        else if (playerId) addLine(playerId, line.text, source);
      }
    }
    if (script.farewellCloud) {
      addLine(npcId, script.farewellCloud, `${source}:farewell`);
    }
  }

  // 1. Individual rabbit dialogues (day + night)
  for (const [poolName, pool] of [
    ['day', RABBIT_DIALOGUES[locale] ?? {}],
    ['night', NIGHT_RABBIT_DIALOGUES[locale] ?? {}],
  ]) {
    for (const rabbitId of targetRabbits) {
      const scripts = pool[rabbitId] ?? [];
      scripts.forEach((script, idx) => {
        extractScript(script, rabbitId, null, `${poolName}:${rabbitId}#${idx}`);
      });
    }
  }

  // 2. Pair dialogues (day + night) — both as NPC and as Player
  for (const [poolName, pool] of [
    ['pair-day', PAIR_DIALOGUES[locale] ?? {}],
    ['pair-night', NIGHT_PAIR_DIALOGUES[locale] ?? {}],
  ]) {
    for (const [pairKey, script] of Object.entries(pool)) {
      const [playerId, npcId] = pairKey.split(':');
      if (targetSet.has(playerId) || targetSet.has(npcId)) {
        extractScript(script, npcId, playerId, `${poolName}:${pairKey}`);
      }
    }
  }

  // 3. Founder Wang dialogues — player-specific lines spoken by targetRabbits
  const founderPack = FOUNDER_WANG_DIALOGUES[locale];
  if (founderPack?.byRabbit) {
    for (const rabbitId of targetRabbits) {
      const scripts = founderPack.byRabbit[rabbitId] ?? [];
      scripts.forEach((script, idx) => {
        for (const raw of script.opening ?? []) {
          const line = normalizeFounderLine(raw);
          if (line.speaker === 'player') {
            addLine(rabbitId, line.text, `founder:${rabbitId}#${idx}`);
          }
        }
        for (const choice of script.choices ?? []) {
          for (const raw of choice.reply ?? []) {
            const line = normalizeFounderLine(raw);
            if (line.speaker === 'player') {
              addLine(rabbitId, line.text, `founder:${rabbitId}#${idx}`);
            }
          }
        }
      });
    }
  }

  // 4. Character-specific floating speech clouds & special events in translations.ts
  if (tr) {
    const cloudPools = [
      ['rabbitLines', tr.rabbitLines],
      ['kitchenDinerLines', tr.cottage?.kitchenDinerLines],
      ['photoPoseLines', tr.photo?.rabbitPoseLines],
      ['photoSnapLines', tr.photo?.rabbitSnapLines],
    ];
    for (const [poolName, pool] of cloudPools) {
      if (!pool) continue;
      for (const rabbitId of targetRabbits) {
        const lines = pool[rabbitId] ?? [];
        for (const text of lines) {
          addLine(rabbitId, text, `cloud:${poolName}:${rabbitId}`);
        }
      }
    }

    // Ferris wheel proposal event (大B / heartie, 蠢蠢 / willow, 旁白 / narrator)
    if (tr.ferris) {
      for (const intro of tr.ferris.proposeIntroLines ?? []) {
        if (intro.speaker === 'bigB') {
          addLine('heartie', intro.text, 'event:ferris:proposeIntro');
        } else if (intro.speaker === 'narrator') {
          addLine('narrator', intro.text, 'event:ferris:proposeIntro');
        }
      }
      const heartieFerrisLines = [
        tr.ferris.proposeCallBigBLine,
        tr.ferris.proposeBigBBoardLine,
        tr.ferris.proposeTopAskLine,
        tr.ferris.proposeTopBigBHappyLine,
        tr.ferris.proposeBottomBigBShockLine,
      ];
      for (const text of heartieFerrisLines) {
        if (text) addLine('heartie', text, 'event:ferris:heartie');
      }
      const willowFerrisLines = [
        tr.ferris.proposeChunChunComeLine,
        tr.ferris.proposeChunChunHopInLine,
        tr.ferris.proposeTopYesLine,
        tr.ferris.proposeTopPromiseLine,
        ...(tr.ferris.proposeBottomForgetLines ?? []),
        tr.ferris.proposeBottomChunChunLeaveLine,
      ];
      for (const text of willowFerrisLines) {
        if (text) addLine('willow', text, 'event:ferris:willow');
      }
    }

    // Lamp repair routine (default pool belongs to 大B / heartie)
    if (tr.lampRepair) {
      for (const text of [
        ...(tr.lampRepair.dispatchLines ?? []),
        ...(tr.lampRepair.fixingLines ?? []),
        ...(tr.lampRepair.doneLines ?? []),
      ]) {
        addLine('heartie', text, 'event:lampRepair:heartie');
      }
    }

    // Dojo Raid cinematic event (旁白 / narrator + 大B stretcher line)
    if (tr.dojoRaid) {
      for (const line of tr.dojoRaid.storyLines ?? []) {
        if (line.speaker === 'narrator') {
          addLine('narrator', line.text, 'event:dojoRaid:narrator');
        }
      }
      if (tr.dojoRaid.bubbles?.bigBCarry) {
        addLine('heartie', tr.dojoRaid.bubbles.bigBCarry, 'event:dojoRaid:heartie');
      }
    }

    // Christmas stall event (蠢蠢 & 大B lines)
    if (tr.christmasStall) {
      for (const text of [
        ...(tr.christmasStall.willowArriveLines ?? []),
        ...(tr.christmasStall.willowDropLines ?? []),
        ...(tr.christmasStall.willowGiveUpLines ?? []),
      ]) {
        addLine('willow', text, 'event:christmasStall:willow');
      }
      for (const text of [
        ...(tr.christmasStall.heartieArriveLines ?? []),
        ...(tr.christmasStall.heartieHelpLines ?? []),
        ...(tr.christmasStall.heartieDoneLines ?? []),
      ]) {
        addLine('heartie', text, 'event:christmasStall:heartie');
      }
    }
  }

  return Array.from(seen.values());
}

async function synthesizeSpeech(profile, ttsText, attempt = 1) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${profile.voiceId}?output_format=mp3_44100_128`;
  const body = {
    text: ttsText,
    model_id: profile.modelId,
    voice_settings: profile.voiceSettings,
  };
  if (profile.languageCode) {
    body.language_code = profile.languageCode;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    if ((res.status === 409 || res.status === 429 || res.status >= 500) && attempt <= 6) {
      const delayMs = 2000 * attempt;
      console.warn(`  [retry ${attempt}] HTTP ${res.status}, waiting ${delayMs}ms...`);
      await new Promise((r) => setTimeout(r, delayMs));
      return synthesizeSpeech(profile, ttsText, attempt + 1);
    }
    throw new Error(`ElevenLabs HTTP ${res.status}: ${errText}`);
  }

  return Buffer.from(await res.arrayBuffer());
}

function writeManifest(entries) {
  const manifestPath = path.join(ROOT, 'src', 'data', 'ttsManifest.ts');
  const lines = [
    '// Auto-generated by scripts/generate-tts.mjs — do not edit by hand.',
    '// Maps `${rabbitId}|${locale}|${dialogueText}` -> relative path under public/',
    'export const TTS_MANIFEST: Record<string, string> = {',
  ];

  for (const [key, relPath] of Object.entries(entries)) {
    lines.push(`  ${JSON.stringify(key)}: ${JSON.stringify(relPath)},`);
  }
  lines.push('};', '');

  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, lines.join('\n'), 'utf8');
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const syncManifestOnly = args.includes('--sync-manifest');
  const force = args.includes('--force');
  const rabbitsArg = args.find((a) => a.startsWith('--rabbits='));
  const targetRabbits = rabbitsArg
    ? rabbitsArg.slice('--rabbits='.length).split(',').map((s) => s.trim()).filter(Boolean)
    : ['willow', 'heartie', 'narrator'];

  const items = collectDialogueLines(targetRabbits, 'zh-TW');

  // Build plan
  const countsByRabbit = {};
  let totalChars = 0;
  const plan = items.map((item) => {
    const profile = VOICE_PROFILES[item.rabbitId];
    if (!profile) throw new Error(`No voice profile for rabbitId: ${item.rabbitId}`);

    const manifestKey = `${item.rabbitId}|${item.locale}|${item.text}`;
    const hash = shortHash(manifestKey);
    const override = CUSTOM_OVERRIDES[manifestKey];
    const slug = override?.slug ?? 'line';
    const ttsText = override?.ttsText ?? buildV3TaggedCantonese(item.text, profile);
    const relPath = `audio/tts/${item.rabbitId}/${item.locale}/${slug}-${hash}.mp3`;
    const outPath = path.join(ROOT, 'public', relPath);

    countsByRabbit[item.rabbitId] = (countsByRabbit[item.rabbitId] || 0) + 1;
    totalChars += ttsText.length;

    return {
      ...item,
      profile,
      manifestKey,
      ttsText,
      relPath,
      outPath,
    };
  });

  console.log(`Found ${plan.length} unique Cantonese lines (${totalChars} tagged chars):`);
  for (const [id, cnt] of Object.entries(countsByRabbit)) {
    console.log(`  - ${VOICE_PROFILES[id].displayName} (${id}): ${cnt} lines`);
  }

  if (dryRun) {
    console.log('\nSample tagged lines:');
    for (const p of plan.slice(0, 10)) {
      console.log(`  [${p.profile.displayName}] ${p.ttsText}`);
    }
    return;
  }

  if (syncManifestOnly) {
    const existingManifest = {};
    const existingByRabbit = {};
    for (const job of plan) {
      if (fs.existsSync(job.outPath) && fs.statSync(job.outPath).size > 0) {
        existingManifest[job.manifestKey] = job.relPath;
        existingByRabbit[job.rabbitId] = (existingByRabbit[job.rabbitId] || 0) + 1;
      }
    }
    writeManifest(existingManifest);
    console.log(
      `Synced manifest with ${Object.keys(existingManifest).length}/${plan.length} existing MP3s:`,
      existingByRabbit
    );
    return;
  }

  if (!API_KEY) {
    console.error('Error: ELEVENLABS_API_KEY is missing. Add it to .env.local.');
    process.exit(1);
  }

  const manifest = {};
  let generatedCount = 0;
  let skippedCount = 0;
  let completed = 0;

  // Populate already-existing entries first so manifest stays complete on partial runs
  const queue = [];
  for (const job of plan) {
    fs.mkdirSync(path.dirname(job.outPath), { recursive: true });
    if (!force && fs.existsSync(job.outPath) && fs.statSync(job.outPath).size > 0) {
      manifest[job.manifestKey] = job.relPath;
      skippedCount++;
      completed++;
    } else {
      queue.push(job);
    }
  }

  console.log(`Skipping ${skippedCount} already-generated files; generating ${queue.length} new files...`);

  const CONCURRENCY = 2;
  let cursor = 0;

  async function worker() {
    while (cursor < queue.length) {
      const idx = cursor++;
      const job = queue[idx];
      const audioBuf = await synthesizeSpeech(job.profile, job.ttsText);
      fs.writeFileSync(job.outPath, audioBuf);
      manifest[job.manifestKey] = job.relPath;
      generatedCount++;
      completed++;
      console.log(
        `[${completed}/${plan.length}] ${job.profile.displayName} (${(audioBuf.length / 1024).toFixed(1)} KB): ${job.ttsText}`
      );
    }
  }

  try {
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker()));
  } finally {
    // Always flush manifest deterministically even if interrupted or quota runs out
    const sortedManifest = {};
    for (const job of plan) {
      if (manifest[job.manifestKey]) {
        sortedManifest[job.manifestKey] = manifest[job.manifestKey];
      }
    }
    writeManifest(sortedManifest);
    console.log(
      `Manifest flushed: ${Object.keys(sortedManifest).length}/${plan.length} entries (Generated: ${generatedCount}, Skipped: ${skippedCount})`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
