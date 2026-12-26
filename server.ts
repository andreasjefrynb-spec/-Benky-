import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// CORS middleware for mobile and cross-origin reliability
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, PUT, DELETE");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// In-memory TTS cache: key -> base64 WAV string
const ttsCache = new Map<string, string>();
const MAX_CACHE_SIZE = 2500;

// Track quota cooldown to prevent spamming the Gemini API when free tier quota is hit
let ttsQuotaExhaustedUntil = 0;

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

/**
 * Wraps raw linear 16-bit PCM buffer into standard WAV container
 */
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1): Buffer {
  const byteRate = sampleRate * numChannels * 2;
  const blockAlign = numChannels * 2;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34); // 16-bit
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

/**
 * Phonetic corrections for Gemini TTS so speech model never mispronounces tricky Kanji or particles
 */
const SERVER_PHONETIC_CORRECTIONS: [RegExp, string][] = [
  [/^は$/g, 'わ'],
  [/^へ$/g, 'え'],
  [/^を$/g, 'お'],
  [/^[「『【](は)[」』】]$/g, 'わ'],
  [/^[「『【](へ)[」』】]$/g, 'え'],
  [/^[「『【](を)[」』】]$/g, 'お'],
  [/([私彼彼女誰あなたこれそれあれどれ皆みな皆さん山田佐藤田中鈴木誰先生])は/g, '$1 わ'],
  [/([\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF])は(\s*[、。！？!?\s]|$)/g, '$1 わ$2'],
  [/([日本東京大阪京都学校会社家うち駅病院コンビニ空港ホテル公園])へ/g, '$1 え'],
  [/へ([行いき来く帰かえ][\u3040-\u309F]*)/g, 'え$1'],
  [/(^|[^\d])1日([^\d]|$)/g, '$1ついたち$2'],
  [/(^|[^\d])一日([^\d]|$)/g, '$1ついたち$2'],
  [/(^|[^\d])2日([^\d]|$)/g, '$1ふつか$2'],
  [/(^|[^\d])二日([^\d]|$)/g, '$1ふつか$2'],
  [/(^|[^\d])3日([^\d]|$)/g, '$1みっか$2'],
  [/(^|[^\d])三日([^\d]|$)/g, '$1みっか$2'],
  [/(^|[^\d])4日([^\d]|$)/g, '$1よっか$2'],
  [/(^|[^\d])四日([^\d]|$)/g, '$1よっか$2'],
  [/(^|[^\d])5日([^\d]|$)/g, '$1いつか$2'],
  [/(^|[^\d])五日([^\d]|$)/g, '$1いつか$2'],
  [/(^|[^\d])6日([^\d]|$)/g, '$1むいか$2'],
  [/(^|[^\d])六日([^\d]|$)/g, '$1むいか$2'],
  [/(^|[^\d])7日([^\d]|$)/g, '$1なのか$2'],
  [/(^|[^\d])七日([^\d]|$)/g, '$1なのか$2'],
  [/(^|[^\d])8日([^\d]|$)/g, '$1ようか$2'],
  [/(^|[^\d])八日([^\d]|$)/g, '$1ようか$2'],
  [/(^|[^\d])9日([^\d]|$)/g, '$1ここのか$2'],
  [/(^|[^\d])九日([^\d]|$)/g, '$1ここのか$2'],
  [/(^|[^\d])10日([^\d]|$)/g, '$1とおか$2'],
  [/(^|[^\d])十日([^\d]|$)/g, '$1とおか$2'],
  [/(^|[^\d])14日([^\d]|$)/g, '$1じゅうよっか$2'],
  [/(^|[^\d])十四日([^\d]|$)/g, '$1じゅうよっか$2'],
  [/(^|[^\d])20日([^\d]|$)/g, '$1はつか$2'],
  [/(^|[^\d])二十日([^\d]|$)/g, '$1はつか$2'],
  [/(^|[^\d])24日([^\d]|$)/g, '$1にじゅうよっか$2'],
  [/(^|[^\d])二十四日([^\d]|$)/g, '$1にじゅうよっか$2'],
  [/(^|[^\d])1人([^\d]|$)/g, '$1ひとり$2'],
  [/(^|[^\d])一人([^\d]|$)/g, '$1ひとり$2'],
  [/(^|[^\d])2人([^\d]|$)/g, '$1ふたり$2'],
  [/(^|[^\d])二人([^\d]|$)/g, '$1ふたり$2'],
  [/(^|[^\d])4人([^\d]|$)/g, '$1よにん$2'],
  [/(^|[^\d])四人([^\d]|$)/g, '$1よにん$2'],
  [/(^|[^\d])4時([^\d]|$)/g, '$1よじ$2'],
  [/(^|[^\d])四時([^\d]|$)/g, '$1よじ$2'],
  [/(^|[^\d])7時([^\d]|$)/g, '$1しちじ$2'],
  [/(^|[^\d])七時([^\d]|$)/g, '$1しちじ$2'],
  [/(^|[^\d])9時([^\d]|$)/g, '$1くじ$2'],
  [/(^|[^\d])九時([^\d]|$)/g, '$1くじ$2'],
  [/(^|[^\d])4分([^\d]|$)/g, '$1よんぷん$2'],
  [/(^|[^\d])四分([^\d]|$)/g, '$1よんぷん$2'],
  [/何人/g, 'なんにん'],
  [/何時/g, 'なんじ'],
  [/何分/g, 'なんぷん'],
  [/何歳/g, 'なんさい'],
  [/何日/g, 'なんにち'],
  [/何月/g, 'なんがつ'],
  [/何曜日/g, 'なんようび'],
  [/何年/g, 'なんねん'],
  [/何ですか/g, 'なんですか'],
  [/何で/g, 'なんで'],
  [/一昨日/g, 'おととい'],
  [/昨日/g, 'きのう'],
  [/今日/g, 'きょう'],
  [/明日/g, 'あした'],
  [/明後日/g, 'あさって'],
  [/今朝/g, 'けさ'],
  [/今晩/g, 'こんばん'],
  [/今年/g, 'ことし'],
  [/去年/g, 'きょねん'],
  [/来年/g, 'らいねん'],
  [/上手/g, 'じょうず'],
  [/下手/g, 'へた'],
  [/行って/g, 'いって'],
  [/行きます/g, 'いきます'],
  [/行きません/g, 'いきません'],
  [/行きました/g, 'いきました'],
  [/行かない/g, 'いかない'],
  [/行った/g, 'いった'],
  [/辛い/g, 'からい'],
  [/大人/g, 'おとな'],
  [/時計/g, 'とけい'],
  [/眼鏡/g, 'めがね'],
  [/煙草/g, 'たばこ'],
  [/部屋/g, 'へや'],
  [/友達/g, 'ともだち'],
  [/家族/g, 'かぞく'],
  [/誰/g, 'だれ'],
  [/一日中/g, 'いちにちじゅう'],
  [/一言/g, 'ひとこと'],
  [/二人組/g, 'ふたりぐみ'],
  [/見方/g, 'みかた'],
  [/読み方/g, 'よみかた'],
  [/使い方/g, 'つかいかた'],
  [/食べ方/g, 'たべかた'],
  [/話し方/g, 'はなしかた'],
  [/行事/g, 'ぎょうじ'],
  [/流行/g, 'りゅうこう'],
  [/行動/g, 'こうどう'],
  [/一生懸命/g, 'いっしょうけんめい'],
  [/今度/g, 'こんど'],
  [/今回/g, 'こんかい'],
  [/今学期/g, 'こんがっき'],
  [/大雨/g, 'おおあめ'],
  [/大雪/g, 'おおゆき'],
  [/地震/g, 'じしん'],
  [/気をつける/g, 'きをつける'],
  [/気に入る/g, 'きにいる'],
  [/気にしないで/g, 'きにしないで'],
  [/間に合う/g, 'まにあう'],
  [/役に立つ/g, 'やくにたつ'],
  [/思い出す/g, 'おもいだす'],
  [/片付ける/g, 'かたづける'],
  [/申し込む/g, 'もうしこむ'],
  [/問い合わせ/g, 'といあわせ'],
  [/受付/g, 'うけつけ'],
  [/案内所/g, 'あんないじょ'],
  [/手続き/g, 'てつづき'],
  [/両替/g, 'りょうがえ'],
  [/遠慮/g, 'えんりょ'],
  [/無理/g, 'むり'],
  [/複雑/g, 'ふくざつ'],
  [/単純/g, 'たんじゅん'],
  [/正直/g, 'しょうじき'],
  [/熱心/g, 'ねっしん'],
  [/適当/g, 'てきとう'],
  [/邪魔/g, 'じゃま'],
  [/我慢/g, 'がまん'],
  [/お礼/g, 'おれい'],
  [/お祝い/g, 'おいわい'],
  [/お見舞い/g, 'おみまい'],
];

/**
 * Clean Japanese text and apply phonetic disambiguation for natural TTS output
 */
function sanitizeJapaneseText(raw: unknown, explicitReading?: unknown): string {
  const rawStr = typeof raw === 'string' ? raw : (raw ? String(raw) : '');
  const readingStr = typeof explicitReading === 'string' ? explicitReading : undefined;

  if (!rawStr && !readingStr) return "";

  // If explicit kana reading is provided, clean and prioritize it
  if (readingStr) {
    let pure = readingStr.replace(/[\(（][^）\)]*[a-zA-Z/][^）\)]*[\)）]/g, " ");
    pure = pure.replace(/[a-zA-Z\s\-_\/|、]/g, "").trim();
    if (/[\u3040-\u309F\u30A0-\u30FF]/.test(pure)) {
      return pure;
    }
  }

  let t = rawStr.trim();

  // Pattern: Kanji with reading in parentheses e.g. "一人 (ひとり / hitori)"
  const kanaParenthesisMatch = t.match(/^([^\(（]+)[\(（]([\u3040-\u309F\u30A0-\u30FF\u30FC\s]+)\s*[\/|、]?[a-zA-Z\s\-']*[）\)]/);
  if (kanaParenthesisMatch && kanaParenthesisMatch[2]) {
    return kanaParenthesisMatch[2].replace(/\s+/g, "").trim();
  }

  // Ruby style
  t = t.replace(/[\u4E00-\u9FAF]+[\(（]([\u3040-\u309F\u30A0-\u30FF\u30FC]+)[\)）]/g, "$1");
  t = t.replace(/[\u4E00-\u9FAF]+\[([\u3040-\u309F\u30A0-\u30FF\u30FC]+)\]/g, "$1");

  // Strip romaji / parentheses translations
  t = t.replace(/[\(（][^）\)]*[a-zA-Z/][^）\)]*[\)）]/g, " ");
  t = t.replace(/[〜~]/g, "");
  t = t.replace(/・/g, "");
  t = t.replace(/[「」『』【】〔〕〈〉《》\"']/g, " ");
  t = t.replace(/[\(（]([^\)）]*)[\)）]/g, " $1 ");
  t = t.replace(/\[(.*?)\]/g, " $1 ");

  // Phonetic substitutions
  for (const [pattern, replacement] of SERVER_PHONETIC_CORRECTIONS) {
    t = t.replace(pattern, replacement);
  }

  t = t.replace(/[a-zA-Z_\-\/\\:;*#@+=]/g, " ");
  t = t.replace(/\s+/g, " ").trim();

  return t || rawStr.trim();
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    cachedItems: ttsCache.size,
  });
});

// Gemini Realistic Conversational TTS Endpoint
app.post("/api/tts", async (req, res) => {
  try {
    const { text, reading, voice } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Text is required", fallback: true });
    }

    const cleanText = sanitizeJapaneseText(text, reading);
    if (!cleanText) {
      return res.status(400).json({ error: "No speakable text provided", fallback: true });
    }

    // Supported voices: 'Kore', 'Zephyr', 'Puck', 'Fenrir', 'Charon'
    const allowedVoices = ["Kore", "Zephyr", "Puck", "Fenrir", "Charon"];
    const selectedVoice = allowedVoices.includes(voice) ? voice : "Kore";

    const cacheKey = `${selectedVoice}:${cleanText}`;
    if (ttsCache.has(cacheKey)) {
      const cachedAudio = ttsCache.get(cacheKey)!;
      return res.json({
        audio: cachedAudio,
        mimeType: "audio/wav",
        voice: selectedVoice,
        cached: true,
      });
    }

    // If Gemini TTS is currently on quota cooldown, immediately fallback without making API calls
    if (Date.now() < ttsQuotaExhaustedUntil) {
      return res.status(200).json({
        fallback: true,
        voice: selectedVoice,
        quotaExceeded: true,
        retryAfter: Math.ceil((ttsQuotaExhaustedUntil - Date.now()) / 1000),
      });
    }

    const ai = getAI();
    if (!ai) {
      return res.status(200).json({
        error: "GEMINI_API_KEY is not configured",
        fallback: true,
        voice: selectedVoice,
      });
    }

    // Request natural conversational speech from Gemini TTS models
    const promptText = `Say naturally and clearly in authentic native Tokyo Japanese with natural pitch accent: ${cleanText}`;
    const candidateModels = [
      "gemini-3.1-flash-tts-preview",
      "gemini-2.5-flash-preview-tts",
    ];

    let response: any = null;
    let lastError: any = null;

    for (const modelName of candidateModels) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: [{ parts: [{ text: promptText }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: selectedVoice },
              },
            },
          },
        });
        if (response?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data) {
          break; // successfully generated audio!
        }
      } catch (err: any) {
        lastError = err;
      }
    }

    if (!response?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data) {
      const errStr = String(lastError?.message || lastError || "");
      const isQuota =
        lastError?.status === 429 ||
        errStr.includes("429") ||
        errStr.includes("RESOURCE_EXHAUSTED") ||
        errStr.includes("quota") ||
        errStr.includes("Quota");

      if (isQuota) {
        let retrySeconds = 45; // brief 45s cooldown
        const retryMatch = errStr.match(/retry in ([0-9.]+)s/i) || errStr.match(/retryDelay['":\s]+(\d+)s/i);
        if (retryMatch && retryMatch[1]) {
          retrySeconds = Math.max(Math.ceil(parseFloat(retryMatch[1])), 10);
        }

        ttsQuotaExhaustedUntil = Date.now() + retrySeconds * 1000;
        return res.status(200).json({
          fallback: true,
          voice: selectedVoice,
          quotaExceeded: true,
          retryAfter: retrySeconds,
        });
      }

      return res.status(200).json({
        fallback: true,
        voice: selectedVoice,
      });
    }

    const pcmBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!pcmBase64) {
      return res.status(200).json({
        error: "No audio data returned by Gemini TTS",
        fallback: true,
        voice: selectedVoice,
      });
    }

    // Convert raw 24kHz 16-bit PCM to standard playable WAV
    const pcmBuffer = Buffer.from(pcmBase64, "base64");
    const wavBuffer = pcmToWav(pcmBuffer, 24000, 1);
    const wavBase64 = wavBuffer.toString("base64");

    // Cache result
    if (ttsCache.size >= MAX_CACHE_SIZE) {
      const firstKey = ttsCache.keys().next().value;
      if (firstKey) ttsCache.delete(firstKey);
    }
    ttsCache.set(cacheKey, wavBase64);

    return res.json({
      audio: wavBase64,
      mimeType: "audio/wav",
      voice: selectedVoice,
      cached: false,
    });
  } catch (error: any) {
    const errSummary = String(error?.message || error || "").slice(0, 80);
    console.info("[TTS Service] Fallback active:", errSummary);
    return res.status(200).json({
      error: "Audio fallback mode",
      fallback: true,
      voice: "Kore",
    });
  }
});

// Gemini AI Real-time Translator Endpoint
app.post("/api/translate", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Text is required for translation" });
    }

    const ai = getAI();
    if (!ai) {
      return res.status(503).json({ error: "Gemini API is not configured on the server" });
    }

    const queryText = text.trim();
    const promptText = `You are an expert Japanese-Indonesian translator and language teacher.
Translate the following input: "${queryText}"

If the input is in Indonesian or English, translate it into natural, correct Japanese.
If the input is in Japanese, translate it into natural, correct Indonesian.

Provide the response in the requested JSON structure.
- "japanese": the polite/formal/standard form (bentuk sopan/formal, e.g. using です/ます).
- "reading": the pronunciation entirely in hiragana for the formal form.
- "romaji": the Romaji transliteration for the formal form.
- "casualJapanese": the casual/non-formal form (bentuk kasual/akrab, e.g. using plain/dictionary form).
- "casualReading": the pronunciation entirely in hiragana for the casual form.
- "casualRomaji": the Romaji transliteration for the casual form.
- "meaning": the clear meaning in Indonesian.
- "explanation": a very brief grammatical breakdown in Indonesian (e.g. explaining particles, word roots, and the difference between the formal and casual forms). Keep it concise (max 2 sentences).`;

    const candidateModels = [
      "gemini-3.5-flash",       // Native container model
      "gemini-3.8-flash",
      "gemini-3.1-flash-lite",
      "gemini-flash-latest",
      "gemini-3.1-pro-preview"
    ];

    let response: any = null;

    for (const modelName of candidateModels) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: [{ parts: [{ text: promptText }] }],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                japanese: { type: "STRING" },
                reading: { type: "STRING" },
                romaji: { type: "STRING" },
                casualJapanese: { type: "STRING" },
                casualReading: { type: "STRING" },
                casualRomaji: { type: "STRING" },
                meaning: { type: "STRING" },
                explanation: { type: "STRING" }
              },
              required: [
                "japanese", "reading", "romaji", 
                "casualJapanese", "casualReading", "casualRomaji", 
                "meaning", "explanation"
              ]
            }
          }
        });
        if (response) {
          break; // successfully generated response
        }
      } catch {
        console.info(`[Model Route Transition] Model ${modelName} transitioned to next candidate channel.`);
      }
    }

    if (!response) {
      console.info("[Translation Service] Gemini models rate-limited (429). Trying public translation API proxy...");
      const publicResult = await fetchPublicApiTranslation(queryText);
      if (publicResult) {
        return res.json(publicResult);
      }
      return res.json(getOfflineTranslation(queryText));
    }

    const responseText = response.text || response?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!responseText) {
      const publicResult = await fetchPublicApiTranslation(queryText);
      if (publicResult) {
        return res.json(publicResult);
      }
      return res.json(getOfflineTranslation(queryText));
    }

    const parsedJson = JSON.parse(responseText.trim());
    return res.json(parsedJson);
  } catch (error: any) {
    console.warn("[Translation Service Fallback]:", error?.message || error);
    const queryText = req.body?.text || "";
    const publicResult = await fetchPublicApiTranslation(queryText);
    if (publicResult) {
      return res.json(publicResult);
    }
    return res.json(getOfflineTranslation(queryText));
  }
});

async function fetchPublicApiTranslation(queryText: string) {
  try {
    const isJapanese = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9faf]/.test(queryText);
    const langPair = isJapanese ? "ja|id" : "id|ja";
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(queryText)}&langpair=${langPair}`;
    const resp = await fetch(url);
    const data = await resp.json();
    if (data && data.responseData && data.responseData.translatedText && !data.responseData.translatedText.includes("MYMEMORY WARNING")) {
      const translated = data.responseData.translatedText.trim();
      return {
        japanese: isJapanese ? queryText : translated,
        reading: isJapanese ? queryText : translated,
        romaji: isJapanese ? queryText : translated,
        casualJapanese: isJapanese ? queryText : translated,
        casualReading: isJapanese ? queryText : translated,
        casualRomaji: isJapanese ? queryText : translated,
        meaning: isJapanese ? translated : queryText,
        explanation: `Terjemahan online presisi untuk "${queryText}".`
      };
    }
  } catch (e) {
    console.warn("Public translation API proxy error:", e);
  }
  return null;
}

function getOfflineTranslation(queryText: string) {
  const q = (queryText || "").toLowerCase().trim();

  // Pattern matching for phrases
  if (q.includes("tidak bisa") && (q.includes("hp") || q.includes("smartphone") || q.includes("ponsel"))) {
    return {
      japanese: "スマホで翻訳ができません",
      reading: "すまほでほんやくができません",
      romaji: "Sumaho de hon'yaku ga dekimasen",
      casualJapanese: "スマホで翻訳できない",
      casualReading: "すまほでほんやくできない",
      casualRomaji: "Sumaho de hon'yaku dekinai",
      meaning: "Terjemahan tidak bisa di ponsel / HP",
      explanation: "Menggunakan partikel で (de) untuk alat/media, dan bentuk potensial negatif できません (dekimasen) dari kata kerja できる (bisa)."
    };
  }

  if (q.includes("terjemahan") || q.includes("menerjemahkan")) {
    return {
      japanese: "翻訳します",
      reading: "ほんやくします",
      romaji: "Hon'yaku shimasu",
      casualJapanese: "翻訳する",
      casualReading: "ほんやくする",
      casualRomaji: "Hon'yaku suru",
      meaning: "Menerjemahkan / Terjemahan",
      explanation: "Kata benda 翻訳 (hon'yaku) digabung dengan kata kerja する (suru) untuk aktivitas menerjemahkan."
    };
  }

  if (q === "tidak bisa") {
    return {
      japanese: "できません",
      reading: "できません",
      romaji: "Dekimasen",
      casualJapanese: "できない",
      casualReading: "できない",
      casualRomaji: "Dekinai",
      meaning: "Tidak bisa / Tidak mampu",
      explanation: "Bentuk potensial negatif dari kata kerja できます (dapat/bisa)."
    };
  }

  if (q === "bisa") {
    return {
      japanese: "できます",
      reading: "できます",
      romaji: "Dekimasu",
      casualJapanese: "できる",
      casualReading: "できる",
      casualRomaji: "Dekiru",
      meaning: "Bisa / Mampu",
      explanation: "Bentuk potensial positif (Ichidan) untuk kemampuan."
    };
  }

  const dict: Record<string, any> = {
    "sisir": {
      "japanese": "櫛",
      "reading": "くし",
      "romaji": "kushi",
      "casualJapanese": "櫛",
      "casualReading": "くし",
      "casualRomaji": "kushi",
      "meaning": "Sisir (alat rambut)",
      "explanation": "Kata benda bahasa Jepang untuk sisir rambut."
    },
    "makan": {
      "japanese": "食べます",
      "reading": "たべます",
      "romaji": "tabemasu",
      "casualJapanese": "食べる",
      "casualReading": "たべる",
      "casualRomaji": "taberu",
      "meaning": "Makan",
      "explanation": "Kata kerja golongan 2 (Ichidan) untuk aktivitas makan."
    },
    "minum": {
      "japanese": "飲みます",
      "reading": "のみます",
      "romaji": "nomimasu",
      "casualJapanese": "飲む",
      "casualReading": "のむ",
      "casualRomaji": "nomu",
      "meaning": "Minum",
      "explanation": "Kata kerja golongan 1 (Godan) untuk aktivitas minum."
    },
    "air": {
      "japanese": "水",
      "reading": "みず",
      "romaji": "mizu",
      "casualJapanese": "水",
      "casualReading": "みず",
      "casualRomaji": "mizu",
      "meaning": "Air",
      "explanation": "Kata benda untuk air minum."
    },
    "buku": {
      "japanese": "本",
      "reading": "ほん",
      "romaji": "hon",
      "casualJapanese": "本",
      "casualReading": "ほん",
      "casualRomaji": "hon",
      "meaning": "Buku",
      "explanation": "Kata benda untuk buku bacaan."
    },
    "rumah": {
      "japanese": "家",
      "reading": "いえ",
      "romaji": "ie",
      "casualJapanese": "家",
      "casualReading": "いえ",
      "casualRomaji": "ie",
      "meaning": "Rumah / Tempat tinggal",
      "explanation": "Kata benda untuk rumah."
    },
    "sekolah": {
      "japanese": "学校",
      "reading": "がっこう",
      "romaji": "gakkou",
      "casualJapanese": "学校",
      "casualReading": "がっこう",
      "casualRomaji": "gakkou",
      "meaning": "Sekolah",
      "explanation": "Kata benda untuk institusi pendidikan."
    },
    "halo": {
      "japanese": "こんにちは",
      "reading": "こんにちは",
      "romaji": "konnichiwa",
      "casualJapanese": "やあ",
      "casualReading": "やあ",
      "casualRomaji": "yaa",
      "meaning": "Halo / Selamat siang",
      "explanation": "Salam umum dalam bahasa Jepang."
    },
    "terima kasih": {
      "japanese": "ありがとうございます",
      "reading": "ありがとうございます",
      "romaji": "arigatou gozaimasu",
      "casualJapanese": "ありがとう",
      "casualReading": "ありがとう",
      "casualRomaji": "arigatou",
      "meaning": "Terima kasih",
      "explanation": "Ungkapan rasa terima kasih yang sopan."
    },
    "selamat pagi": {
      "japanese": "おはようございます",
      "reading": "おはようございます",
      "romaji": "ohayou gozaimasu",
      "casualJapanese": "おはよう",
      "casualReading": "おはよう",
      "casualRomaji": "ohayou",
      "meaning": "Selamat pagi",
      "explanation": "Salam pagi hari."
    },
    "selamat malam": {
      "japanese": "こんばんは",
      "reading": "こんばんは",
      "romaji": "konbanwa",
      "casualJapanese": "こんばんは",
      "casualReading": "こんばんは",
      "casualRomaji": "konbanwa",
      "meaning": "Selamat malam",
      "explanation": "Salam di malam hari."
    },
    "maaf": {
      "japanese": "すみません",
      "reading": "すみません",
      "romaji": "sumimasen",
      "casualJapanese": "ごめんね",
      "casualReading": "ごめんね",
      "casualRomaji": "gomen ne",
      "meaning": "Maaf / Permisi",
      "explanation": "Ungkapan permohonan maaf atau memanggil seseorang."
    },
    "mobil": {
      "japanese": "車",
      "reading": "くるま",
      "romaji": "kuruma",
      "casualJapanese": "車",
      "casualReading": "くるま",
      "casualRomaji": "kuruma",
      "meaning": "Mobil",
      "explanation": "Kata benda untuk mobil."
    },
    "kereta": {
      "japanese": "電車",
      "reading": "でんしゃ",
      "romaji": "densha",
      "casualJapanese": "電車",
      "casualReading": "でんしゃ",
      "casualRomaji": "densha",
      "meaning": "Kereta",
      "explanation": "Kata benda untuk kereta listrik."
    }
  };

  if (dict[q]) return dict[q];

  return {
    "japanese": queryText,
    "reading": queryText,
    "romaji": queryText,
    "casualJapanese": queryText,
    "casualReading": queryText,
    "casualRomaji": queryText,
    "meaning": `Terjemahan untuk "${queryText}"`,
    "explanation": `Hasil instan untuk "${queryText}". Silakan gunakan kata kunci spesifik untuk penjelasan tata bahasa mendalam.`
  };
}

// ============================================================================
// JFT-BASIC CBT ENGINE (LIVE GOOGLE FORM PARSER, MEDIA PROXY & SUBMISSION)
// ============================================================================
type JftSectionKey = "moji_goi" | "kaiwa_hyougen" | "choukai" | "dokkai";

const JFT_SECTION_META: Record<
  JftSectionKey,
  { shortLabel: string; enTitle: string; jpTitle: string; idTitle: string }
> = {
  moji_goi: {
    shortLabel: "Scri...",
    enTitle: "Script and Vocabulary",
    jpTitle: "文字と語彙",
    idTitle: "Huruf & Kosakata",
  },
  kaiwa_hyougen: {
    shortLabel: "Co...",
    enTitle: "Conversation and Expression",
    jpTitle: "会話と表現",
    idTitle: "Percakapan & Ekspresi",
  },
  choukai: {
    shortLabel: "List...",
    enTitle: "Listening Comprehension",
    jpTitle: "聴解",
    idTitle: "Menyimak (Audio)",
  },
  dokkai: {
    shortLabel: "Rea...",
    enTitle: "Reading Comprehension",
    jpTitle: "読解",
    idTitle: "Pemahaman Bacaan",
  },
};

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]{2,}/g, " ")
      .trim()
  );
}

function isAllowedGoogleFormUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return false;
    if (u.hostname === "forms.gle") return u.pathname.length > 1;
    if (u.hostname === "docs.google.com" && u.pathname.startsWith("/forms/")) return true;
    return false;
  } catch {
    return false;
  }
}

function isAllowedFormImageUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:") return false;
    if (u.hostname === "docs.google.com" && u.pathname.startsWith("/forms-images-rt/")) return true;
    if (/^lh[0-9]+\.googleusercontent\.com$/.test(u.hostname)) return true;
    return false;
  } catch {
    return false;
  }
}

function isValidDriveFileId(id: string): boolean {
  return /^[A-Za-z0-9_-]{10,120}$/.test(id);
}

function detectSectionFromHeader(headerText: string, current: JftSectionKey): JftSectionKey {
  const t = headerText.toUpperCase();
  if (t.includes("SESI 1") || t.includes("MOJI") || t.includes("文字")) return "moji_goi";
  if (t.includes("SESI 2") || t.includes("KAIWA") || t.includes("会話")) return "kaiwa_hyougen";
  if (t.includes("SESI 3") || t.includes("CHOUKAI") || t.includes("COKAI") || t.includes("AUDIO") || t.includes("聴解"))
    return "choukai";
  if (t.includes("SESI 4") || t.includes("DOKKAI") || t.includes("読解")) return "dokkai";
  const order: JftSectionKey[] = ["moji_goi", "kaiwa_hyougen", "choukai", "dokkai"];
  const idx = order.indexOf(current);
  return idx >= 0 && idx < order.length - 1 ? order[idx + 1] : current;
}

const driveFolderCache = new Map<string, { files: Array<{ name: string; fileId: string }>; cachedAt: number }>();

async function resolveDriveFolderAudio(folderId: string, trackHint?: number): Promise<string | undefined> {
  if (!isValidDriveFileId(folderId)) return undefined;
  let cached = driveFolderCache.get(folderId);
  if (!cached || Date.now() - cached.cachedAt > 15 * 60 * 1000) {
    try {
      const resp = await fetch(`https://drive.google.com/drive/folders/${folderId}`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      if (!resp.ok) return undefined;
      const folderHtml = await resp.text();
      const files: Array<{ name: string; fileId: string }> = [];
      const seen = new Set<string>();
      for (const m of folderHtml.matchAll(/aria-label="([^"]+\.(?:mp3|m4a|wav|ogg|aac))[^"]*"[^>]*ssk='[^']*:([A-Za-z0-9_-]{15,60})(?:-\d+)*'/gi)) {
        const name = m[1];
        const fileId = m[2];
        if (isValidDriveFileId(fileId) && !seen.has(fileId)) {
          seen.add(fileId);
          files.push({ name, fileId });
        }
      }
      cached = { files, cachedAt: Date.now() };
      driveFolderCache.set(folderId, cached);
    } catch {
      return undefined;
    }
  }

  if (!cached || cached.files.length === 0) return undefined;
  if (trackHint !== undefined) {
    const matched = cached.files.find((f) => new RegExp(`^0*${trackHint}\\b`, "i").test(f.name.trim()));
    if (matched) return matched.fileId;
  }
  return cached.files[0]?.fileId;
}

async function parseGoogleFormToJftExam(html: string, finalUrl: string) {
  const match = html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*(\[[\s\S]*?\]);\s*<\/script>/);
  if (!match) {
    throw new Error("Struktur formulir tidak terbaca atau membutuhkan login Google terlebih dahulu.");
  }

  const data = JSON.parse(match[1]);
  const formMeta = data[1] || [];
  const formTitle = String(formMeta[8] || data[3] || "Latihan Soal JFT-Basic");
  const formDesc = String(formMeta[0] || "").trim();
  const rawItems: any[] = Array.isArray(formMeta[1]) ? formMeta[1] : [];

  const fvv = html.match(/name="fvv"\s+value="([^"]+)"/)?.[1] || "1";
  const fbzx = html.match(/name="fbzx"\s+value="([^"]+)"/)?.[1] || "";
  const pageHistory = html.match(/name="pageHistory"\s+value="([^"]+)"/)?.[1] || "0";

  const actionMatch = html.match(/action="(https:\/\/docs\.google\.com\/forms\/[^"]+\/formResponse)"/);
  let formActionUrl = actionMatch ? decodeHtmlEntities(actionMatch[1]) : "";
  if (!formActionUrl) {
    const baseMatch = finalUrl.match(/(https:\/\/docs\.google\.com\/forms\/d\/e\/[^/?#]+)/);
    formActionUrl = baseMatch ? `${baseMatch[1]}/formResponse` : finalUrl.replace(/\/viewform.*$/, "/formResponse");
  }

  // Extract rendered DOM listitems with data-params (1-to-1 with question items)
  // Strip everything from <script onwards on the final block so FB_PUBLIC_LOAD_DATA_ links never leak into the last question!
  const allListItems = html
    .split('<div class="Qr7Oae" role="listitem">')
    .slice(1)
    .map((li) => li.split(/<\/form>|<script\b/i)[0] || li);
  const questionBlocks = allListItems.filter((li) => li.includes('data-params="%.@.'));

  const sectionsMap: Record<
    JftSectionKey,
    {
      key: JftSectionKey;
      shortLabel: string;
      enTitle: string;
      jpTitle: string;
      idTitle: string;
      introNote?: string;
      questions: any[];
    }
  > = {
    moji_goi: { key: "moji_goi", ...JFT_SECTION_META.moji_goi, questions: [] },
    kaiwa_hyougen: { key: "kaiwa_hyougen", ...JFT_SECTION_META.kaiwa_hyougen, questions: [] },
    choukai: { key: "choukai", ...JFT_SECTION_META.choukai, questions: [] },
    dokkai: { key: "dokkai", ...JFT_SECTION_META.dokkai, questions: [] },
  };

  let activeSection: JftSectionKey = "moji_goi";
  let qBlockCursor = 0;
  let globalCounter = 0;

  for (const item of rawItems) {
    const itemType = item?.[3];

    // Section / Description block (type 6)
    if (itemType === 6) {
      const headerTitle = String(item?.[1] || "");
      const headerDesc = item?.[2] ? String(item[2]).trim() : "";
      activeSection = detectSectionFromHeader(`${headerTitle} ${headerDesc}`, activeSection);
      if (headerDesc && !sectionsMap[activeSection].introNote) {
        sectionsMap[activeSection].introNote = headerDesc;
      }
      continue;
    }

    // Multiple-choice / Checkbox / Dropdown questions (2, 3, 4)
    if (itemType === 2 || itemType === 3 || itemType === 4) {
      const blockHtml = questionBlocks[qBlockCursor] || "";
      qBlockCursor++;

      const entryObj = item?.[4]?.[0];
      const entryId = entryObj?.[0] ? String(entryObj[0]) : String(item?.[0] || qBlockCursor);
      const rawOptions: any[] = Array.isArray(entryObj?.[1]) ? entryObj[1] : [];

      // Split block around role="radiogroup" to distinguish question image vs option images
      const rgIdx = blockHtml.indexOf('role="radiogroup"');
      const stimMatches = [
        ...blockHtml.matchAll(/<img[^>]+src="(https:\/\/docs\.google\.com\/forms-images-rt\/[^"]+)"/g),
      ]
        .filter((m) => rgIdx === -1 || (m.index ?? 0) < rgIdx)
        .map((m) => decodeHtmlEntities(m[1]));

      const stimulusImageUrl =
        stimMatches.length > 0 ? `/api/jft-form/image?url=${encodeURIComponent(stimMatches[0])}` : undefined;

      // Option-level images matched via docssharedWizToggleLabeledContainer
      const optContainers = blockHtml.split("docssharedWizToggleLabeledContainer").slice(1);
      const optImageByIndex: Record<number, string> = {};
      const optImageByValue: Record<string, string> = {};
      optContainers.forEach((chunk, idx) => {
        const imgMatch = chunk.match(/<img[^>]+src="(https:\/\/docs\.google\.com\/forms-images-rt\/[^"]+)"/);
        if (imgMatch) {
          const proxied = `/api/jft-form/image?url=${encodeURIComponent(decodeHtmlEntities(imgMatch[1]))}`;
          optImageByIndex[idx] = proxied;
          const valMatch = chunk.match(/data-value="([^"]+)"/);
          if (valMatch) {
            optImageByValue[decodeHtmlEntities(valMatch[1])] = proxied;
          }
        }
      });

      const cleanTitle = String(item?.[1] || "")
        .replace(/https?:\/\/drive\.google\.com\S+/gi, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      const cleanDesc = item?.[2]
        ? String(item[2])
            .replace(/https?:\/\/drive\.google\.com\S+/gi, "")
            .trim()
        : undefined;

      // Extract Google Drive audio links embedded inside the question block
      const driveIdSet = new Set<string>([
        ...[...blockHtml.matchAll(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/g)]
          .map((m) => m[1])
          .filter(isValidDriveFileId),
        ...[...blockHtml.matchAll(/drive\.google\.com\/(?:open|uc)\?(?:[^"'\s]*&)?id=([A-Za-z0-9_-]+)/g)]
          .map((m) => m[1])
          .filter(isValidDriveFileId),
      ]);

      // If a Choukai question links to a Google Drive folder (e.g. "5. AUDIO" -> folder), resolve the numbered MP3 inside it
      if (driveIdSet.size === 0) {
        const folderMatches = [...blockHtml.matchAll(/drive\.google\.com\/drive\/folders\/([A-Za-z0-9_-]+)/g)];
        const trackNumMatch = cleanTitle.match(/^\s*(\d+)\s*[\.\)]/);
        const trackHint = trackNumMatch ? parseInt(trackNumMatch[1], 10) : undefined;
        for (const fm of folderMatches) {
          const resolvedId = await resolveDriveFolderAudio(fm[1], trackHint);
          if (resolvedId) {
            driveIdSet.add(resolvedId);
          }
        }
      }

      const driveIds = Array.from(driveIdSet);

      const options = rawOptions.map((opt, idx) => {
        const optVal = String(opt?.[0] ?? "");
        return {
          text: optVal,
          value: optVal,
          imageUrl: optImageByValue[optVal] || optImageByIndex[idx],
        };
      });

      globalCounter++;
      const sectionList = sectionsMap[activeSection].questions;
      sectionList.push({
        id: `q_${item?.[0] || globalCounter}`,
        itemId: String(item?.[0] || globalCounter),
        entryId,
        sectionKey: activeSection,
        numberInSection: sectionList.length + 1,
        globalNumber: globalCounter,
        title: cleanTitle,
        description: cleanDesc || undefined,
        imageUrl: stimulusImageUrl,
        audioDriveIds: driveIds,
        options,
      });
    }
  }

  // Carry forward shared MP3 audio for multi-question Choukai items (e.g., "audio untuk 2 soal" follow-up questions)
  let lastChoukaiAudioIds: string[] = [];
  for (const q of sectionsMap.choukai.questions) {
    if (q.audioDriveIds.length > 0) {
      lastChoukaiAudioIds = q.audioDriveIds;
    } else if (
      lastChoukaiAudioIds.length > 0 &&
      !/^\s*\d+\s*[\.\)]\s*AUDIO\b/i.test(q.title) &&
      !/^\s*AUDIO\b/im.test(q.title)
    ) {
      q.audioDriveIds = [...lastChoukaiAudioIds];
      q.isSharedAudio = true;
    }
  }

  const orderedKeys: JftSectionKey[] = ["moji_goi", "kaiwa_hyougen", "choukai", "dokkai"];
  const sections = orderedKeys.map((k) => sectionsMap[k]).filter((s) => s.questions.length > 0);

  return {
    title: formTitle,
    description: formDesc,
    formUrl: finalUrl,
    formActionUrl,
    fvv,
    fbzx,
    pageHistory,
    sections,
    totalQuestions: globalCounter,
  };
}

const jftFormCache = new Map<string, { parsed: any; cachedAt: number }>();

app.post("/api/jft-form/load", async (req, res) => {
  try {
    const rawUrl = String(req.body?.url || "").trim();
    if (!isAllowedGoogleFormUrl(rawUrl)) {
      return res.status(400).json({ error: "URL harus berasal dari forms.gle atau docs.google.com/forms." });
    }

    const cached = jftFormCache.get(rawUrl);
    if (cached && Date.now() - cached.cachedAt < 10 * 60 * 1000 && !req.body?.refresh) {
      return res.json(cached.parsed);
    }

    const response = await fetch(rawUrl, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept-Language": "id,en;q=0.9,ja;q=0.8",
      },
    });

    if (!response.ok || !isAllowedGoogleFormUrl(response.url)) {
      return res.status(400).json({ error: `Gagal memuat soal (HTTP ${response.status}).` });
    }

    const html = await response.text();
    const parsed = await parseGoogleFormToJftExam(html, response.url);
    jftFormCache.set(rawUrl, { parsed, cachedAt: Date.now() });

    return res.json(parsed);
  } catch (err: any) {
    console.error("[JFT Form Load Error]:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Gagal mengurai soal dari link Google Form." });
  }
});

app.get("/api/jft-form/image", async (req, res) => {
  try {
    const targetUrl = String(req.query.url || "");
    if (!isAllowedFormImageUrl(targetUrl)) {
      return res.status(403).send("Forbidden image URL");
    }

    const imgRes = await fetch(targetUrl, {
      headers: {
        Referer: "https://docs.google.com/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!imgRes.ok) {
      return res.status(imgRes.status).send("Failed to fetch image");
    }

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const buf = Buffer.from(await imgRes.arrayBuffer());
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.send(buf);
  } catch (err) {
    return res.status(500).send("Image proxy error");
  }
});

app.get("/api/jft-form/audio", async (req, res) => {
  try {
    const fileId = String(req.query.id || "");
    if (!isValidDriveFileId(fileId)) {
      return res.status(400).send("Invalid audio file ID");
    }

    const headers: Record<string, string> = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    };
    if (req.headers.range) {
      headers.Range = String(req.headers.range);
    }

    const audioRes = await fetch(`https://drive.google.com/uc?export=download&id=${fileId}`, {
      redirect: "follow",
      headers,
    });

    if (!audioRes.ok && audioRes.status !== 206) {
      return res.status(audioRes.status).send("Audio unavailable");
    }

    const contentType = audioRes.headers.get("content-type") || "audio/mpeg";
    if (contentType.includes("text/html")) {
      return res.status(404).send("Audio preview membutuhkan akses Google Drive");
    }

    res.status(audioRes.status);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "public, max-age=3600");
    const contentLength = audioRes.headers.get("content-length");
    if (contentLength) res.setHeader("Content-Length", contentLength);
    const contentRange = audioRes.headers.get("content-range");
    if (contentRange) res.setHeader("Content-Range", contentRange);

    const buf = Buffer.from(await audioRes.arrayBuffer());
    return res.send(buf);
  } catch (err) {
    return res.status(500).send("Audio proxy error");
  }
});

app.post("/api/jft-form/submit", async (req, res) => {
  try {
    const { formActionUrl, fvv, fbzx, pageHistory, answers } = req.body || {};
    if (
      typeof formActionUrl !== "string" ||
      !formActionUrl.startsWith("https://docs.google.com/forms/") ||
      !formActionUrl.endsWith("/formResponse")
    ) {
      return res.status(400).json({ error: "URL pengiriman form tidak valid." });
    }

    const params = new URLSearchParams();
    if (fvv) params.set("fvv", String(fvv));
    if (fbzx) params.set("fbzx", String(fbzx));
    if (pageHistory) params.set("pageHistory", String(pageHistory));

    if (answers && typeof answers === "object") {
      for (const [entryId, value] of Object.entries(answers)) {
        if (/^\d+$/.test(entryId) && typeof value === "string" && value.length > 0) {
          params.set(`entry.${entryId}`, value);
        }
      }
    }

    const submitRes = await fetch(formActionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Referer: formActionUrl.replace("/formResponse", "/viewform"),
      },
      body: params.toString(),
      redirect: "follow",
    });

    const submitHtml = await submitRes.text();
    const viewScoreMatch = submitHtml.match(/https:\/\/docs\.google\.com\/forms\/d\/e\/[^"'\s<>]+\/viewscore\?viewscore=[^"'\s<>]+/);
    const viewScoreUrl = viewScoreMatch ? decodeHtmlEntities(viewScoreMatch[0]) : undefined;

    let totalPoints: number | undefined;
    let maxPoints: number | undefined;
    const reviewItems: Array<{
      title: string;
      userAnswer: string;
      correctAnswer?: string;
      isCorrect?: boolean;
      pointsText?: string;
    }> = [];

    if (viewScoreUrl) {
      const vsRes = await fetch(viewScoreUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      const vsHtml = await vsRes.text();

      // Parse total points badge (e.g. "Total points 42/54" or "Poin total 42/54" or "42/54")
      const totalMatch =
        vsHtml.match(/(?:Total points|Poin total)[\s\S]{0,160}?(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/i) ||
        vsHtml.match(/class="[^"]*v118Qb[^"]*"[^>]*>\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/i);
      if (totalMatch) {
        totalPoints = parseFloat(totalMatch[1]);
        maxPoints = parseFloat(totalMatch[2]);
      }

      // Parse per-question grading blocks
      const scoreBlocks = vsHtml.split('<div class="Qr7Oae" role="listitem">').slice(1);
      for (const block of scoreBlocks) {
        const headingMatch = block.match(/role="heading"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/);
        const titleText = headingMatch ? stripTags(headingMatch[1]) : "";
        const pointsMatch = block.match(/(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);
        const isCorrectByAria = /aria-label="(?:Correct|Benar)"/i.test(block);
        const isWrongByAria = /aria-label="(?:Incorrect|Salah)"/i.test(block);
        let isCorrect: boolean | undefined = isCorrectByAria ? true : isWrongByAria ? false : undefined;
        if (isCorrect === undefined && pointsMatch) {
          isCorrect = parseFloat(pointsMatch[1]) >= parseFloat(pointsMatch[2]) && parseFloat(pointsMatch[2]) > 0;
        }

        // Find checked/selected radio text
        const selectedMatch = block.match(/aria-checked="true"[^>]*data-value="([^"]+)"/) ||
          block.match(/data-value="([^"]+)"[^>]*aria-checked="true"/);
        const userAnswer = selectedMatch ? decodeHtmlEntities(selectedMatch[1]) : "-";

        // Find Correct answer section if present
        const correctBlockMatch = block.match(/(?:Correct answer|Jawaban yang benar)([\s\S]{0,1200})/i);
        let correctAnswer: string | undefined;
        if (correctBlockMatch) {
          const ansTextMatch = correctBlockMatch[1].match(/class="[^"]*aDTYNe[^"]*"[^>]*>([\s\S]*?)<\/span>/);
          if (ansTextMatch) {
            correctAnswer = stripTags(ansTextMatch[1]);
          }
        }

        if (titleText || userAnswer !== "-" || correctAnswer) {
          reviewItems.push({
            title: titleText,
            userAnswer,
            correctAnswer,
            isCorrect,
            pointsText: pointsMatch ? `${pointsMatch[1]}/${pointsMatch[2]}` : undefined,
          });
        }
      }
    }

    const scaledScore250 =
      totalPoints !== undefined && maxPoints && maxPoints > 0
        ? Math.round((totalPoints / maxPoints) * 250)
        : undefined;

    return res.json({
      submitted: true,
      viewScoreUrl,
      totalPoints,
      maxPoints,
      scaledScore250,
      items: reviewItems,
      message:
        totalPoints !== undefined && maxPoints !== undefined
          ? `Jawaban berhasil dikirim ke Google Form. Skor Anda: ${totalPoints}/${maxPoints}.`
          : "Jawaban berhasil dikirim! Anda dapat meninjau rincian skor.",
    });
  } catch (err: any) {
    console.error("[JFT Submit Error]:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Gagal mengirim jawaban ujian." });
  }
});

// Vite middleware and static serving
async function startServer() {
  const distPath = path.join(process.cwd(), "dist");
  const distIndexPath = path.join(distPath, "index.html");
  const hasBuiltDist = fs.existsSync(distIndexPath);

  if (process.env.NODE_ENV === "production" || (hasBuiltDist && process.env.FORCE_VITE_DEV !== "true")) {
    app.use(
      "/assets",
      express.static(path.join(distPath, "assets"), {
        maxAge: "7d",
        immutable: true,
      })
    );
    app.use(express.static(distPath, { maxAge: "1h", index: false }));
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(distIndexPath);
    });
    console.log("Serving compiled dist/ bundle (fast, rate-limit safe).");
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
