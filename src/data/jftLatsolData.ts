import { JftLatsolQuestion } from '../types';

export const jftLatsolQuestions: JftLatsolQuestion[] = [
  // =========================================================================
  // SESI 1: 文字と語彙 (MOJI & GOI — HURUF KANJI, KATAKANA & KOSAKATA)
  // =========================================================================
  {
    id: 'jft-mg-1',
    section: 'moji_goi',
    sectionLabel: 'Sesi 1 · Huruf & Kosakata',
    promptType: 'Cara Baca Kanji',
    questionJp: 'すみませんが、ここに 名前を【書】いて ください。',
    questionReading: 'Sumimasen ga, koko ni namae o [ka]ite kudasai.',
    questionId: 'Maaf, tolong tulis nama Anda di sini.',
    options: [
      { label: 'A', jp: 'かいて', reading: 'kaite', id: 'menulis' },
      { label: 'B', jp: 'きいて', reading: 'kiite', id: 'mendengar / bertanya' },
      { label: 'C', jp: 'よんで', reading: 'yonde', id: 'membaca' },
      { label: 'D', jp: 'みて', reading: 'mite', id: 'melihat' },
    ],
    correctIndex: 0,
    explanation: 'Kanji 「書く」 dibaca 「かく」(kaku) yang berarti menulis. Dalam bentuk -te menjadi 「書いて」(kaite).',
    tip: 'Bedakan 「聞く」(kiku = mendengar/bertanya) dan 「書く」(kaku = menulis).'
  },
  {
    id: 'jft-mg-2',
    section: 'moji_goi',
    sectionLabel: 'Sesi 1 · Huruf & Kosakata',
    promptType: 'Makna Kanji Konteks Kerja',
    questionJp: 'あしたは 【午前】 ９時に 工場へ 来て ください。',
    questionReading: 'Ashita wa [gozen] ku-ji ni koujou e kite kudasai.',
    questionId: 'Besok tolong datang ke pabrik pukul 9 pagi.',
    options: [
      { label: 'A', jp: 'ごご', reading: 'gogo', id: 'sore / PM' },
      { label: 'B', jp: 'ごぜん', reading: 'gozen', id: 'pagi / AM' },
      { label: 'C', jp: 'まいにち', reading: 'mainichi', id: 'setiap hari' },
      { label: 'D', jp: 'らいしゅう', reading: 'raishuu', id: 'minggu depan' },
    ],
    correctIndex: 1,
    explanation: '「午前」(gozen) berarti pagi hari / sebelum tengah hari (AM). Lawannya adalah 「午後」(gogo = PM).',
    tip: 'Perhatikan kanji 前 (mae/zen = sebelum) dan 後 (ato/go = sesudah).'
  },
  {
    id: 'jft-mg-3',
    section: 'moji_goi',
    sectionLabel: 'Sesi 1 · Huruf & Kosakata',
    promptType: 'Pemilihan Kosakata Tepat',
    questionJp: 'ドアが 開いて いて、とても 寒いです。ドアを（　　）ください。',
    questionReading: 'Doa ga aite ite, totemo samui desu. Doa o (      ) kudasai.',
    questionId: 'Pintunya terbuka dan sangat dingin. Tolong (      ) pintunya.',
    options: [
      { label: 'A', jp: 'けして', reading: 'keshite', id: 'mematikan (lampu/AC)' },
      { label: 'B', jp: 'とめて', reading: 'tomete', id: 'menghentikan' },
      { label: 'C', jp: 'しめて', reading: 'shimete', id: 'menutup' },
      { label: 'D', jp: 'おして', reading: 'oshite', id: 'mendorong / menekan' },
    ],
    correctIndex: 2,
    explanation: 'Untuk menutup pintu atau jendela digunakan kata kerja 「閉める」(shimeru) → 「しめて ください」(shimete kudasai).',
    tip: '「あける」(membuka) berpasangan dengan 「しめる」(menutup).'
  },
  {
    id: 'jft-mg-4',
    section: 'moji_goi',
    sectionLabel: 'Sesi 1 · Huruf & Kosakata',
    promptType: 'Pemahaman Katakana',
    questionJp: 'ゴミは 毎週 火曜日に （　　）の ゴミばこへ 出します。',
    questionReading: 'Gomi wa maishuu kayoubi ni (      ) no gomibako e dashimasu.',
    questionId: 'Sampah dibuang ke tempat sampah (      ) setiap hari Selasa.',
    options: [
      { label: 'A', jp: 'プラスチック', reading: 'purasuchikku', id: 'plastik' },
      { label: 'B', jp: 'エレベーター', reading: 'erebeetaa', id: 'lift' },
      { label: 'C', jp: 'エアコン', reading: 'eakon', id: 'AC / pendingin ruangan' },
      { label: 'D', jp: 'テーブル', reading: 'teeburu', id: 'meja' },
    ],
    correctIndex: 0,
    explanation: 'Di Jepang sampah dipilah ketat; 「プラスチック」(purasuchikku) adalah sampah plastik.',
    tip: 'Hafalkan katakana pemilahan sampah: ペットボトル (botol PET), カン (kaleng), ビン (botol kaca), プラスチック (plastik).'
  },
  {
    id: 'jft-mg-5',
    section: 'moji_goi',
    sectionLabel: 'Sesi 1 · Huruf & Kosakata',
    promptType: 'Kosakata Kehidupan & Kesehatan',
    questionJp: '昨日から 熱が あって、のどが （　　）です。',
    questionReading: 'Kinou kara netsu ga atte, nodo ga (      ) desu.',
    questionId: 'Sejak kemarin saya demam dan tenggorokan terasa (      ).',
    options: [
      { label: 'A', jp: 'いたい', reading: 'itai', id: 'sakit / nyeri' },
      { label: 'B', jp: 'あつい', reading: 'atsui', id: 'panas' },
      { label: 'C', jp: 'ねむい', reading: 'nemui', id: 'mengantuk' },
      { label: 'D', jp: 'おもい', reading: 'omoi', id: 'berat' },
    ],
    correctIndex: 0,
    explanation: 'Untuk menyatakan bagian tubuh yang sakit digunakan 「〜が いたいです」(〜ga itai desu).',
    tip: 'Pola keluhan klinik dokter di JFT-Basic sering menanyakan 「あたまが いたい」, 「おなかが いたい」, 「のどが いたい」.'
  },
  {
    id: 'jft-mg-6',
    section: 'moji_goi',
    sectionLabel: 'Sesi 1 · Huruf & Kosakata',
    promptType: 'Cara Baca Kanji',
    questionJp: '駅の 【東口】で 友だちと 会います。',
    questionReading: 'Eki no [higashiguchi] de tomodachi to aimasu.',
    questionId: 'Saya bertemu teman di pintu keluar timur stasiun.',
    options: [
      { label: 'A', jp: 'にしぐち', reading: 'nishiguchi', id: 'pintu barat' },
      { label: 'B', jp: 'みなみぐち', reading: 'minamiguchi', id: 'pintu selatan' },
      { label: 'C', jp: 'きたぐち', reading: 'kitaguchi', id: 'pintu utara' },
      { label: 'D', jp: 'ひがしぐち', reading: 'higashiguchi', id: 'pintu timur' },
    ],
    correctIndex: 3,
    explanation: '「東」(higashi = timur) + 「口」(kuchi/guchi = pintu keluar/masuk) dibaca 「ひがしぐち」(higashiguchi).',
    tip: '4 Arah mata angin pintu stasiun: 北口 (kitaguchi), 南口 (minamiguchi), 東口 (higashiguchi), 西口 (nishiguchi).'
  },

  // =========================================================================
  // SESI 2: 会話と表現 (KAIWA & HYOUGEN — PERCAKAPAN & EKSPRESI)
  // =========================================================================
  {
    id: 'jft-kh-1',
    section: 'kaiwa_hyougen',
    sectionLabel: 'Sesi 2 · Percakapan & Ekspresi',
    promptType: 'Melengkapi Dialog Tempat Kerja',
    questionJp: 'A: 「アンディさん、この 箱を あっちへ 運んで ください。」\nB: 「はい、（　　）。」',
    questionReading: 'A: Andi-san, kono hako o acchi e hakonde kudasai. / B: Hai, (      ).',
    questionId: 'A: "Andi, tolong pindahkan kotak ini ke sana." / B: "Baik, (      )."',
    options: [
      { label: 'A', jp: 'ごちそうさまでした', reading: 'gochisousama deshita', id: 'terima kasih atas hidangannya' },
      { label: 'B', jp: 'わかりました', reading: 'wakarimashita', id: 'baik, saya mengerti' },
      { label: 'C', jp: 'おじゃまします', reading: 'ojama shimasu', id: 'permisi masuk' },
      { label: 'D', jp: 'おだいじに', reading: 'odaiji ni', id: 'semoga lekas sembuh' },
    ],
    correctIndex: 1,
    explanation: 'Saat menerima instruksi kerja dari atasan/rekan, respons yang wajar adalah 「はい、わかりました」(Hai, wakarimashita = Baik, dimengerti).',
    tip: 'Jika berbicara dengan atasan lebih tinggi atau pelanggan, bentuk lebih sopan lagi adalah 「かしこまりました」.'
  },
  {
    id: 'jft-kh-2',
    section: 'kaiwa_hyougen',
    sectionLabel: 'Sesi 2 · Percakapan & Ekspresi',
    promptType: 'Pantangan Makanan & Agama',
    questionJp: 'A: 「この カレーには 豚肉が 入って いますか。」\nB: 「はい、入って いますよ。」\nA: 「すみません、わたしは （　　）。」',
    questionReading: 'A: Kono karee ni wa butaniku ga haitte imasu ka. / B: Hai, haitte imasu yo. / A: Sumimasen, watashi wa (      ).',
    questionId: 'A: "Apakah kari ini mengandung daging babi?" / B: "Ya, ada." / A: "Maaf, saya (      )."',
    options: [
      { label: 'A', jp: '豚肉は 食べられません', reading: 'butaniku wa taberaremasen', id: 'tidak bisa makan daging babi' },
      { label: 'B', jp: '豚肉が 大好きです', reading: 'butaniku ga daisuki desu', id: 'sangat suka daging babi' },
      { label: 'C', jp: 'これ、ぜんぶ 食べます', reading: 'kore, zenbu tabemasu', id: 'akan makan semuanya' },
      { label: 'D', jp: 'おいしいと 思います', reading: 'oishii to omoimasu', id: 'menurut saya enak' },
    ],
    correctIndex: 0,
    explanation: 'Untuk menyatakan pantangan/alergi secara jelas gunakan bentuk potensial negatif 「〜は 食べられません」(tidak bisa makan ~).',
    tip: 'Pola penting Irodori A1-A2: 「宗教の理由で 豚肉とお酒は 食べられません・飲めません」.'
  },
  {
    id: 'jft-kh-3',
    section: 'kaiwa_hyougen',
    sectionLabel: 'Sesi 2 · Percakapan & Ekspresi',
    promptType: 'Meminta Izin di Tempat Kerja',
    questionJp: 'A: 「すみません、ちょっと 気分が 悪いので、（　　）。」\nB: 「そうですか。大丈夫ですか。お大事に。」',
    questionReading: 'A: Sumimasen, chotto kibun ga warui node, (      ). / B: Sou desu ka. Daijoubu desu ka. Odaiji ni.',
    questionId: 'A: "Permisi, karena badan saya agak kurang enak, (      )." / B: "Oh begitu. Apa tidak apa-apa? Semoga lekas sembuh."',
    options: [
      { label: 'A', jp: 'お先に 帰っても いいですか', reading: 'osaki ni kaette mo ii desu ka', id: 'bolehkah saya pulang lebih dulu' },
      { label: 'B', jp: 'もう 一度 言って ください', reading: 'mou ichido itte kudasai', id: 'tolong ucapkan sekali lagi' },
      { label: 'C', jp: 'どこへ 行きますか', reading: 'doko e ikimasu ka', id: 'mau pergi ke mana' },
      { label: 'D', jp: 'いっしょに 帰りませんか', reading: 'issho ni kaerimasen ka', id: 'mau pulang bersama' },
    ],
    correctIndex: 0,
    explanation: 'Karena lawan bicara membalas dengan 「お大事に」(semoga lekas sembuh), pembicara meminta izin pulang awal karena sakit: 「〜ても いいですか」.',
    tip: 'Gunakan 「〜ので、〜ても いいですか」 saat menyampaikan alasan + meminta izin dengan sopan.'
  },
  {
    id: 'jft-kh-4',
    section: 'kaiwa_hyougen',
    sectionLabel: 'Sesi 2 · Percakapan & Ekspresi',
    promptType: 'Percakapan di Konbini / Kasir',
    questionJp: '店員: 「お弁当、温めますか。」\n客: 「あ、はい。（　　）。」',
    questionReading: 'Ten-in: Obentou, atatamemasu ka. / Kyaku: A, hai. (      ).',
    questionId: 'Kasir: "Bekal bentonya mau dihangatkan?" / Pembeli: "Ah, ya. (      )."',
    options: [
      { label: 'A', jp: 'おねがいします', reading: 'onegai shimasu', id: 'tolong (hangatkan)' },
      { label: 'B', jp: 'すみませんでした', reading: 'sumimasen deshita', id: 'mohon maaf atas kesalahan tadi' },
      { label: 'C', jp: 'ただいま', reading: 'tadaima', id: 'saya pulang' },
      { label: 'D', jp: 'おめでとうございます', reading: 'omedetou gozaimasu', id: 'selamat' },
    ],
    correctIndex: 0,
    explanation: 'Ketika kasir konbini menawarkan layanan (menghangatkan bento, memberi sumpit, dll.), jawaban setuju yang natural adalah 「はい、お願いします」.',
    tip: 'Jika menolak dengan sopan di konbini, gunakan 「いいえ、けっこうです」 atau 「そのままで いいです」.'
  },
  {
    id: 'jft-kh-5',
    section: 'kaiwa_hyougen',
    sectionLabel: 'Sesi 2 · Percakapan & Ekspresi',
    promptType: 'Menanyakan Cara Penggunaan',
    questionJp: 'A: 「すみません。この コピー機の （　　）が わかりません。教えて ください。」\nB: 「いいですよ。ここを 押して ください。」',
    questionReading: 'A: Sumimasen. Kono kopiiki no (      ) ga wakarimasen. Oshiete kudasai.',
    questionId: 'A: "Permisi. Saya tidak tahu (      ) mesin fotokopi ini. Tolong ajari saya."',
    options: [
      { label: 'A', jp: 'つかいかた', reading: 'tsukaikata', id: 'cara memakai' },
      { label: 'B', jp: 'たべかた', reading: 'tabekata', id: 'cara makan' },
      { label: 'C', jp: 'よみかた', reading: 'yomikata', id: 'cara membaca' },
      { label: 'D', jp: 'かきかた', reading: 'kakikata', id: 'cara menulis' },
    ],
    correctIndex: 0,
    explanation: 'Akar kata kerja bentuk-masu + 「かた」 berarti "cara melakukan ...". 「使う」(tsukau = memakai) → 「使い方」(tsukaikata = cara pakai).',
    tip: 'Contoh lain: 作り方 (tsukurikata = cara buat), 乗り方 (norikata = cara naik).'
  },
  {
    id: 'jft-kh-6',
    section: 'kaiwa_hyougen',
    sectionLabel: 'Sesi 2 · Percakapan & Ekspresi',
    promptType: 'Melapor Terlambat Datang',
    questionJp: '（電話で）\nA: 「すみません、事故で 電車が 止まって います。会社に １５分ぐらい （　　）。」\nB: 「わかりました。気をつけて 来て くださいね。」',
    questionReading: 'A: Sumimasen, jiko de densha ga tomatte imasu. Kaisha ni juugofun gurai (      ).',
    questionId: '(Di telepon) A: "Maaf, karena kecelakaan keretanya berhenti. Saya ke kantor kira-kira (      ) 15 menit."',
    options: [
      { label: 'A', jp: '遅れそうです', reading: 'okuresou desu', id: 'sepertinya akan terlambat' },
      { label: 'B', jp: '忘れました', reading: 'wasuremashita', id: 'sudah lupa' },
      { label: 'C', jp: '終わりました', reading: 'owarimashita', id: 'sudah selesai' },
      { label: 'D', jp: '休みました', reading: 'yasumimashita', id: 'sudah libur / istirahat' },
    ],
    correctIndex: 0,
    explanation: 'Bentuk 「V(masu-stem) + そうです」 menyatakan perkiraan berdasarkan situasi sekarang: 「遅れそうです」(okuresou desu = sepertinya akan terlambat).',
    tip: 'Dalam budaya kerja Jepang (Horenso), segera menelepon saat tahu akan terlambat adalah hal wajib.'
  },

  // =========================================================================
  // SESI 3: 聴解 (CHOUKAI — MENYIMAK AUDIO / LISTENING)
  // =========================================================================
  {
    id: 'jft-ck-1',
    section: 'choukai',
    sectionLabel: 'Sesi 3 · Menyimak (Audio)',
    promptType: 'Jadwal & Tempat Berkumpul',
    questionJp: '二人は あした どこで 会いますか。',
    questionReading: 'Futari wa ashita doko de aimasu ka.',
    questionId: 'Besok mereka berdua akan bertemu di mana?',
    audioLines: [
      { speaker: '女', jp: 'リキさん、あしたの バーベキュー、何時に 会いますか。', reading: 'Riki-san, ashita no baabekyuu, nan-ji ni aimasu ka.', id: 'Riki, untuk barbekyu besok kita ketemu jam berapa?' },
      { speaker: '男', jp: 'えっと、スーパーで 飲み物を 買いますから、１０時に 駅の 改札の前は どうですか。', reading: 'Etto, suupaa de nomimono o kaimasu kara, juu-ji ni eki no kaisatsu no mae wa dou desu ka.', id: 'Mmm, karena kita mau beli minuman di supermarket, bagaimana kalau jam 10 di depan gerbang tiket stasiun?' },
      { speaker: '女', jp: 'いいですね。じゃ、１０時に 改札の前で。', reading: 'Ii desu ne. Ja, juu-ji ni kaisatsu no mae de.', id: 'Bagus ya. Kalau begitu jam 10 di depan gerbang tiket.' }
    ],
    options: [
      { label: 'A', jp: 'スーパーの前', reading: 'Suupaa no mae', id: 'Depan supermarket' },
      { label: 'B', jp: '公園の入り口', reading: 'Kouen no iriguchi', id: 'Pintu masuk taman' },
      { label: 'C', jp: '駅の改札の前', reading: 'Eki no kaisatsu no mae', id: 'Depan gerbang tiket stasiun' },
      { label: 'D', jp: '会社の食堂', reading: 'Kaisha no shokudou', id: 'Kantin perusahaan' },
    ],
    correctIndex: 2,
    explanation: 'Pria mengusulkan 「駅の 改札の前」(di depan gerbang tiket stasiun) jam 10 sebelum pergi ke supermarket, dan wanita menyetujuinya.',
    tip: 'Perhatikan jebakan: "suupaa" disebut hanya sebagai rencana setelah bertemu, bukan titik temu.'
  },
  {
    id: 'jft-ck-2',
    section: 'choukai',
    sectionLabel: 'Sesi 3 · Menyimak (Audio)',
    promptType: 'Instruksi di Lingkungan Kerja',
    questionJp: '女の人は これから 何を しますか。',
    questionReading: 'Onna no hito wa korekara nani o shimasu ka.',
    questionId: 'Apa yang akan dilakukan oleh perempuan itu setelah ini?',
    audioLines: [
      { speaker: '男', jp: 'デウィさん、今日 お客さんが 来ますから、会議室を そうじして ください。', reading: 'Dewi-san, kyou okyakusan ga kimasu kara, kaigishitsu o souji shite kudasai.', id: 'Dewi, hari ini ada tamu datang, jadi tolong bersihkan ruang rapat.' },
      { speaker: '女', jp: 'はい。会議室は もう きれいに しました。', reading: 'Hai. Kaigishitsu wa mou kirei ni shimashita.', id: 'Baik. Ruang rapatnya sudah saya bersihkan.' },
      { speaker: '男', jp: 'あ、そうですか。じゃ、すみませんが、お茶の 準備を お願いします。', reading: 'A, sou desu ka. Ja, sumimasen ga, ocha no junbi o onegai shimasu.', id: 'Oh sudah ya. Kalau begitu maaf, tolong siapkan tehnya ya.' },
      { speaker: '女', jp: 'はい、わかりました。', reading: 'Hai, wakarimashita.', id: 'Baik, dimengerti.' }
    ],
    options: [
      { label: 'A', jp: '会議室を そうじする', reading: 'Kaigishitsu o souji suru', id: 'Membersihkan ruang rapat' },
      { label: 'B', jp: 'お茶を 準備する', reading: 'Ocha o junbi suru', id: 'Menyiapkan teh' },
      { label: 'C', jp: 'お客さんを 駅へ 迎えに 行く', reading: 'Okyakusan o eki e mukae ni iku', id: 'Menjemput tamu ke stasiun' },
      { label: 'D', jp: 'コピーを とる', reading: 'Kopii o toru', id: 'Membuat fotokopi' },
    ],
    correctIndex: 1,
    explanation: 'Dewi mengatakan ruang rapat 「もう きれいに しました」(sudah dibersihkan), sehingga tugas barunya setelah ini adalah 「お茶の 準備」(menyiapkan teh).',
    tip: 'Dalam Choukai JFT-Basic, dengarkan kata kunci "もう〜ました" (sudah selesai) untuk menghindari pilihan jebakan.'
  },
  {
    id: 'jft-ck-3',
    section: 'choukai',
    sectionLabel: 'Sesi 3 · Menyimak (Audio)',
    promptType: 'Pemesanan & Harga Makanan',
    questionJp: '男の人は ぜんぶで いくら 払いますか。',
    questionReading: 'Otoko no hito wa zenbu de ikura haraimasu ka.',
    questionId: 'Berapa total uang yang harus dibayar oleh pria tersebut?',
    audioLines: [
      { speaker: '男', jp: 'すみません、この コーヒーと パンを ください。', reading: 'Sumimasen, kono koohii to pan o kudasai.', id: 'Permisi, minta kopi dan roti ini.' },
      { speaker: '店員', jp: 'はい。コーヒーが ３００円、パンが ２５０円です。', reading: 'Hai. Koohii ga sanbyaku-en, pan ga nihyaku-gojuu-en desu.', id: 'Baik. Kopi 300 yen, roti 250 yen.' },
      { speaker: '店員', jp: 'あ、いま セットだと ５０円 安くなりますから、５００円に なります。', reading: 'A, ima setto da to gojuu-en yasuku narimasu kara, gohyaku-en ni narimasu.', id: 'Oh, sekarang kalau paket set lebih murah 50 yen, jadi totalnya 500 yen.' },
      { speaker: '男', jp: 'あ、よかった。じゃ、これで お願いします。', reading: 'A, yokatta. Ja, kore de onegai shimasu.', id: 'Oh syukurlah. Kalau begitu bayar pakai ini.' }
    ],
    options: [
      { label: 'A', jp: '３００円', reading: 'Sanbyaku-en', id: '300 yen' },
      { label: 'B', jp: '５００円', reading: 'Gohyaku-en', id: '500 yen' },
      { label: 'C', jp: '５５０円', reading: 'Gohyaku gojuu-en', id: '550 yen' },
      { label: 'D', jp: '６００円', reading: 'Roppyaku-en', id: '600 yen' },
    ],
    correctIndex: 1,
    explanation: 'Harga normal 300 + 250 = 550 yen, tetapi karena ada diskon paket set 50 yen (セットだと 50円 安くなります), total akhirnya menjadi 500 yen.',
    tip: 'Waspadai pengubahan harga terakhir seperti diskon (安くなります) atau tambahan ongkos kantong plastik.'
  },
  {
    id: 'jft-ck-4',
    section: 'choukai',
    sectionLabel: 'Sesi 3 · Menyimak (Audio)',
    promptType: 'Konsultasi di Klinik',
    questionJp: '男の人は 薬を いつ 飲みますか。',
    questionReading: 'Otoko no hito wa kusuri o itsu nomimasu ka.',
    questionId: 'Kapan pria itu harus minum obat?',
    audioLines: [
      { speaker: '医師', jp: 'かぜですね。この 薬を 出しますから、１日 ２回 飲んで ください。', reading: 'Kaze desu ne. Kono kusuri o dashimasu kara, ichi-nichi ni-kai nonde kudasai.', id: 'Ini masuk angin/flu ya. Saya resepkan obat ini, tolong minum 2 kali sehari.' },
      { speaker: '男', jp: 'はい。食事の あとに 飲みますか。', reading: 'Hai. Shokuji no ato ni nomimasu ka.', id: 'Baik. Diminum setelah makan?' },
      { speaker: '医師', jp: 'いいえ、朝ごはんの 前と、夜 寝る 前に 飲んで ください。', reading: 'Iie, asa-gohan no mae to, yoru neru mae ni nonde kudasai.', id: 'Bukan, minumlah sebelum sarapan pagi dan malam sebelum tidur.' }
    ],
    options: [
      { label: 'A', jp: '朝と 夜、食事の あと', reading: 'Asa to yoru, shokuji no ato', id: 'Pagi dan malam setelah makan' },
      { label: 'B', jp: '朝ごはんの前と 寝る前', reading: 'Asa-gohan no mae to neru mae', id: 'Sebelum sarapan dan sebelum tidur' },
      { label: 'C', jp: '昼と 夜、食事の 前', reading: 'Hiru to yoru, shokuji no mae', id: 'Siang dan malam sebelum makan' },
      { label: 'D', jp: '朝・昼・夜の ３回', reading: 'Asa, hiru, yoru no san-kai', id: '3 kali pagi, siang, malam' },
    ],
    correctIndex: 1,
    explanation: 'Dokter menolak pilihan setelah makan (いいえ), lalu memberi instruksi 「朝ごはんの前」(sebelum sarapan) dan 「夜 寝る前」(malam sebelum tidur).',
    tip: 'Kosakata aturan minum obat wajib JFT: 食前 (sebelum makan), 食後 (setelah makan), 寝る前 (sebelum tidur).'
  },
  {
    id: 'jft-ck-5',
    section: 'choukai',
    sectionLabel: 'Sesi 3 · Menyimak (Audio)',
    promptType: 'Pengumuman / Aturan Asrama',
    questionJp: 'この アパートで 気をつけなければ ならない ことは 何ですか。',
    questionReading: 'Kono apaato de ki o tsukenakereba naranai koto wa nan desu ka.',
    questionId: 'Hal apa yang harus diperhatikan di apartemen ini?',
    audioLines: [
      { speaker: '管理人', jp: 'ここは みんなが 住んで いる アパートですから、ルールを 守って ください。', reading: 'Koko wa minna ga sunde iru apaato desu kara, ruuru o mamotte kudasai.', id: 'Karena ini apartemen tempat banyak orang tinggal, tolong patuhi aturannya.' },
      { speaker: '管理人', jp: 'ゴミは 朝の ８時までに 出して ください。また、夜 １０時すぎに 大きい 音や 声で 話さないで ください。', reading: 'Gomi wa asa no hachi-ji made ni dashite kudasai. Mata, yoru juu-ji sugi ni ookii oto ya koe de hanasanaide kudasai.', id: 'Buanglah sampah paling lambat jam 8 pagi. Selain itu, lewat jam 10 malam jangan bersuara keras atau berisik.' }
    ],
    options: [
      { label: 'A', jp: '夜 １０時すぎに 静かに する', reading: 'Yoru juu-ji sugi ni shizuka ni suru', id: 'Menjaga ketenangan lewat jam 10 malam' },
      { label: 'B', jp: 'ゴミは 夜 ８時までに 出す', reading: 'Gomi wa yoru hachi-ji made ni dasu', id: 'Membuang sampah sebelum jam 8 malam' },
      { label: 'C', jp: 'アパートの中で 料理しない', reading: 'Apaato no naka de ryouri shinai', id: 'Tidak memasak di dalam apartemen' },
      { label: 'D', jp: '友だちを 部屋に 呼ばない', reading: 'Tomodachi o heya ni yobanai', id: 'Tidak mengundang teman ke kamar' },
    ],
    correctIndex: 0,
    explanation: 'Pengelola berpesan: sampah jam 8 PAGI (bukan malam!), dan lewat jam 10 malam dilarang berisik (夜 10時すぎに 大きい音や声で 話さないで ください).',
    tip: 'Selalu cek pasangan waktu 朝 (asa = pagi) vs 夜 (yoru = malam) pada soal pengumuman.'
  },
  {
    id: 'jft-ck-6',
    section: 'choukai',
    sectionLabel: 'Sesi 3 · Menyimak (Audio)',
    promptType: 'Cuaca & Rencana Liburan',
    questionJp: '土曜日の 天気は どうですか。',
    questionReading: 'Doyoubi no tenki wa dou desu ka.',
    questionId: 'Bagaimana perkiraan cuaca pada hari Sabtu?',
    audioLines: [
      { speaker: '女', jp: 'あしたは 金曜日ですね。週末は 雨が 降りますか。', reading: 'Ashita wa kinyoubi desu ne. Shuumatsu wa ame ga furimasu ka.', id: 'Besok hari Jumat ya. Akhir pekan nanti apakah turun hujan?' },
      { speaker: '男', jp: '天気予報では、土曜日は 一日中 いい 天気だそうです。でも、日曜日は 午後から 雨に なるそうですよ。', reading: 'Tenki yohou de wa, doyoubi wa ichinichijuu ii tenki da sou desu. Demo, nichiyoubi wa gogo kara ame ni naru sou desu yo.', id: 'Menurut ramalan cuaca, katanya hari Sabtu cerah sepanjang hari. Tapi hari Minggu mulai sore akan turun hujan.' }
    ],
    options: [
      { label: 'A', jp: '一日中 いい 天気', reading: 'Ichinichijuu ii tenki', id: 'Cerah sepanjang hari' },
      { label: 'B', jp: '午後から 雨', reading: 'Gogo kara ame', id: 'Hujan sejak sore hari' },
      { label: 'C', jp: '朝から 強い 風', reading: 'Asa kara tsuyoi kaze', id: 'Angin kencang sejak pagi' },
      { label: 'D', jp: '雪が 降る', reading: 'Yuki ga furu', id: 'Turun salju' },
    ],
    correctIndex: 0,
    explanation: 'Yang ditanyakan adalah hari SABTU (土曜日). Pria berkata: 「土曜日は 一日中 いい 天気だそうです」 (hari Sabtu cerah seharian).',
    tip: 'Pola 「〜そうです」 setelah kalimat biasa artinya "katanya / menurut info (ramalan cuaca)".'
  },

  // =========================================================================
  // SESI 4: 読解 (DOKKAI — PEMAHAMAN BACAAN, PESAN & PAPAN PENGUMUMAN)
  // =========================================================================
  {
    id: 'jft-dk-1',
    section: 'dokkai',
    sectionLabel: 'Sesi 4 · Membaca (Dokkai)',
    promptType: 'Pesan Chat dari Rekan Kerja',
    passageTitle: 'Pesan LINE dari Tanaka-san',
    passageJp: 'ブディさん、おはようございます。\n今日 午前中に 出荷（しゅっか）の 仕事が あります。\n９時に 工場の 入り口に 集まって ください。\n軍手（ぐんて）と 安全靴（あんぜんぐつ）を 忘れないで くださいね。',
    passageReading: 'Budi-san, ohayou gozaimasu. Kyou gozenchuu ni shukka no shigoto ga arimasu. Ku-ji ni koujou no iriguchi ni atsumatte kudasai. Gunte to anzengutsu o wasurenaide kudasai ne.',
    passageId: 'Budi, selamat pagi. Hari ini pagi ada pekerjaan pengiriman barang (shukka). Tolong berkumpul di pintu masuk pabrik pukul 9. Jangan lupa membawa sarung tangan kerja dan sepatu safety ya.',
    questionJp: 'ブディさんは ９時に 何を 持って 行かなければ なりませんか。',
    questionReading: 'Budi-san wa ku-ji ni nani o motte ikanakereba narimasen ka.',
    questionId: 'Apa yang harus dibawa Budi pada pukul 9?',
    options: [
      { label: 'A', jp: 'ノートと ペン', reading: 'Nooto to pen', id: 'Buku catatan dan pulpen' },
      { label: 'B', jp: '軍手と 安全靴', reading: 'Gunte to anzengutsu', id: 'Sarung tangan kerja dan sepatu safety' },
      { label: 'C', jp: 'ヘルメットと カメラ', reading: 'Herumetto to kamera', id: 'Helm proyek dan kamera' },
      { label: 'D', jp: 'お弁当と 傘', reading: 'Obentou to kasa', id: 'Bekal makan siang dan payung' },
    ],
    correctIndex: 1,
    explanation: 'Kalimat terakhir berbunyi: 「軍手と 安全靴を 忘れないで ください」(Jangan lupa sarung tangan kerja dan sepatu safety).',
    tip: 'Istilah K3 wajib SSW/JFT: 軍手 (gunte = sarung tangan kain), 安全靴 (anzengutsu = sepatu safety), ヘルメット (helm).'
  },
  {
    id: 'jft-dk-2',
    section: 'dokkai',
    sectionLabel: 'Sesi 4 · Membaca (Dokkai)',
    promptType: 'Papan Pengumuman Supermarket',
    passageTitle: 'さくらスーパー 営業時間のお知らせ',
    passageJp: '【さくらスーパー】\nいつも ご利用 ありがとう ございます。\n営業時間： 午前 ９：３０ ～ 午後 １０：００\n★毎週 水曜日は 野菜と くだものが ２０％ 引き！\n※１月１日・２日は お休みです。',
    passageReading: 'Sakura Suupaa Eigyou Jikan no Oshirase. Eigyou jikan: Gozen 9:30 ~ Gogo 10:00. Maishuu suiyoubi wa yasai to kudamono ga 20% biki! ※Ichigatsu tsuitachi, futsuka wa oyasumi desu.',
    passageId: 'Pemberitahuan Jam Buka Supermarket Sakura. Jam buka: 09.30 pagi - 10.00 malam. Setiap hari Rabu sayur dan buah diskon 20%! *Tanggal 1 & 2 Januari tutup.',
    questionJp: 'この スーパーについて 正しい ものは どれですか。',
    questionReading: 'Kono suupaa ni tsuite tadashii mono wa dore desu ka.',
    questionId: 'Manakah pernyataan yang benar mengenai supermarket ini?',
    options: [
      { label: 'A', jp: '水曜日に 魚が 安くなります。', reading: 'Suiyoubi ni sakana ga yasuku narimasu.', id: 'Hari Rabu ikan menjadi lebih murah.' },
      { label: 'B', jp: '夜は ９時半まで 開いて います。', reading: 'Yoru wa kuji-han made aite imasu.', id: 'Malam hari buka sampai pukul 9.30.' },
      { label: 'C', jp: '１月１日は 買い物が できません。', reading: 'Ichigatsu tsuitachi wa kaimono ga dekimasen.', id: 'Tanggal 1 Januari tidak bisa berbelanja.' },
      { label: 'D', jp: '水曜日は お休みです。', reading: 'Suiyoubi wa oyasumi desu.', id: 'Hari Rabu libur / tutup.' },
    ],
    correctIndex: 2,
    explanation: 'Tertulis jelas 「※1月1日・2日は お休みです」(Tanggal 1 & 2 Januari tutup/libur), sehingga pada 1 Januari tidak bisa berbelanja.',
    tip: 'Pahami simbol 「〜引き」(〜biki = diskon potongan harga) vs 「半額」(hangaku = setengah harga / 50%).'
  },
  {
    id: 'jft-dk-3',
    section: 'dokkai',
    sectionLabel: 'Sesi 4 · Membaca (Dokkai)',
    promptType: 'Jadwal Shift & Acara Asrama',
    passageTitle: 'ゴミ出しルール表（東寮）',
    passageJp: '●燃えるゴミ（もえるゴミ）： 月曜日・木曜日\n●燃えないゴミ（もえないゴミ）： 第１・第３ 水曜日\n●ペットボトル・カン・ビン： 毎週 金曜日\n※朝 ８時３０分までに 青いネットの下に 出して ください。',
    passageReading: 'Moeru gomi: Getsuyoubi, Mokuyoubi. Moenai gomi: Dai-ichi, Dai-san Suiyoubi. Petto botoru, kan, bin: Maishuu Kinyoubi. Asa hachi-ji sanjuppun made ni aoi netto no shita ni dashite kudasai.',
    passageId: 'Sampah bisa dibakar: Senin & Kamis. Sampah tidak bisa dibakar: Rabu minggu ke-1 & ke-3. Botol plastik, kaleng, kaca: Setiap Jumat. Keluarkan paling lambat jam 08.30 pagi di bawah jaring biru.',
    questionJp: '木曜日の 朝 ８時に 何を 出すことが できますか。',
    questionReading: 'Mokuyoubi no asa hachi-ji ni nani o dasu koto ga dekimasu ka.',
    questionId: 'Apa yang boleh dibuang pada hari Kamis pagi pukul 8.00?',
    options: [
      { label: 'A', jp: 'ペットボトル', reading: 'Petto botoru', id: 'Botol plastik PET' },
      { label: 'B', jp: '燃えるゴミ', reading: 'Moeru gomi', id: 'Sampah yang bisa dibakar' },
      { label: 'C', jp: '燃えないゴミ', reading: 'Moenai gomi', id: 'Sampah tidak bisa dibakar' },
      { label: 'D', jp: 'カンと ビン', reading: 'Kan to bin', id: 'Kaleng dan botol kaca' },
    ],
    correctIndex: 1,
    explanation: 'Pada hari Kamis (木曜日) sebelum jam 08.30 pagi, jadwalnya adalah untuk 「燃えるゴミ」(sampah yang bisa dibakar).',
    tip: 'Kuasai istilah hari Jepang (月火水木金土日) karena soal jadwal shift dan sampah selalu menggunakannya.'
  },
  {
    id: 'jft-dk-4',
    section: 'dokkai',
    sectionLabel: 'Sesi 4 · Membaca (Dokkai)',
    promptType: 'Email / Memo dari Atasan',
    passageTitle: '件名：来週の 研修（けんしゅう）について',
    passageJp: '新入社員（しんにゅうしゃいん）の みなさんへ\n来週の 月曜日（１０日）から ３日間、安全の 研修を します。\n場所は 本社の ３階 会議室です。\n時間： ９：００ ～ １６：００（昼休み １２：００～１３：００）\n※昼ごはんは 社員食堂で 食べられます（無料・むりょう）。',
    passageReading: 'Shinnyuu shain no minasan e. Raishuu no getsuyoubi (tooka) kara mikkakan, anzen no kenshuu o shimasu. Basho wa honsha no sangai kaigishitsu desu. Jikan: 9:00 ~ 16:00. Hirugohan wa shain shokudou de taberaremasu (muryou).',
    passageId: 'Kepada seluruh karyawan baru. Mulai Senin minggu depan (tgl 10) selama 3 hari akan ada pelatihan keselamatan kerja. Lokasi di ruang rapat lantai 3 kantor pusat. Jam 09.00-16.00 (istirahat 12.00-13.00). Makan siang tersedia di kantin karyawan (Gratis).',
    questionJp: 'この 研修について 合って いる ものは どれですか。',
    questionReading: 'Kono kenshuu ni tsuite atte iru mono wa dore desu ka.',
    questionId: 'Pernyataan mana yang sesuai tentang pelatihan tersebut?',
    options: [
      { label: 'A', jp: '研修は １０日から １２日までです。', reading: 'Kenshuu wa tooka kara juuninichi made desu.', id: 'Pelatihan berlangsung dari tgl 10 hingga tgl 12.' },
      { label: 'B', jp: '昼ごはんは 自分で お金を 払います。', reading: 'Hirugohan wa jibun de okane o haraimasu.', id: 'Makan siang harus bayar sendiri.' },
      { label: 'C', jp: '場所は １階の 食堂です。', reading: 'Basho wa ikkai no shokudou desu.', id: 'Lokasinya di kantin lantai 1.' },
      { label: 'D', jp: '時間は 午後 ４時半までです。', reading: 'Jikan wa gogo yoji-han made desu.', id: 'Waktunya sampai jam 4.30 sore.' },
    ],
    correctIndex: 0,
    explanation: 'Dimulai tanggal 10 selama 3 hari (3日間) berarti tanggal 10, 11, dan 12 (10日から 12日まで). Pilihan B salah karena tertulis 無料 (muryou = gratis).',
    tip: '「無料」(muryou) = gratis, 「有料」(yuuryou) = berbayar.'
  },
  {
    id: 'jft-dk-5',
    section: 'dokkai',
    sectionLabel: 'Sesi 4 · Membaca (Dokkai)',
    promptType: 'Label Kemasan & Aturan Penyimpanan',
    passageTitle: 'ラベル表示（お弁当の パッケージ）',
    passageJp: '商品名： からあげ弁当\n消費期限（しょうひきげん）： ２０２６年 １１月 １７日 午後 ８時\n保存方法（ほぞんほうほう）： １０℃以下で 保存して ください。\n★電子レンジで ２分 温めて 食べて ください。',
    passageReading: 'Shouhinmei: Karaage bentou. Shouhi kigen: 2026-nen 11-gatsu 17-nichi gogo hachi-ji. Hozon houhou: Juudo ika de hozon shite kudasai. Denshi renji de nifun atatamete tabete kudasai.',
    passageId: 'Nama produk: Bento Ayam Goreng Karaage. Batas aman konsumsi: 17 Nov 2026 pukul 8 malam. Cara penyimpanan: Simpan pada suhu di bawah 10°C. Hangatkan dengan microwave selama 2 menit lalu makan.',
    questionJp: 'この お弁当を いつまでに 食べた ほうが いいですか。',
    questionReading: 'Kono obentou o itsu made ni tabeta hou ga ii desu ka.',
    questionId: 'Paling lambat kapan bento ini sebaiknya dimakan?',
    options: [
      { label: 'A', jp: '１１月 １７日の 朝 ８時', reading: 'Juugatsu jyuushichinichi no asa hachi-ji', id: '17 November pukul 8 pagi' },
      { label: 'B', jp: '１１月 １７日の 夜 ８時', reading: 'Juuichigatsu juushichinichi no yoru hachi-ji', id: '17 November pukul 8 malam' },
      { label: 'C', jp: '１１月 ２０日の 午後 ２時', reading: 'Juuichigatsu hatsuka no gogo niji', id: '20 November pukul 2 siang' },
      { label: 'D', jp: '１０日以内に いつでも', reading: 'Tooka inai ni itsudemo', id: 'Kapan saja dalam 10 hari' },
    ],
    correctIndex: 1,
    explanation: 'Pada label tertulis 「消費期限：11月17日 午後8時」(batas konsumsi: 17 November pukul 8 malam / yoru hachi-ji).',
    tip: 'Bedakan 「消費期限」(shouhi kigen = batas aman konsumsi untuk makanan cepat basi) dan 「賞味期限」(shoumi kigen = batas cita rasa terbaik).'
  },
  {
    id: 'jft-dk-6',
    section: 'dokkai',
    sectionLabel: 'Sesi 4 · Membaca (Dokkai)',
    promptType: 'Papan Petunjuk Fasilitas Umum',
    passageTitle: '病院の 案内（あんない）',
    passageJp: '初めて 来た 方（かた）は、１番の うけつけに 保険証（ほけんしょう）を 出して ください。\n２回目からの 方は、機械（きかい）に 診察券（しんさつけん）を 入れて ください。\n※待合室（まちあいしつ）での 携帯電話（けいたいでんわ）の 通話は ご遠慮（えんりょ）ください。',
    passageReading: 'Hajimete kita kata wa, ichiban no uketsuke ni hokenshou o dashite kudasai. Nikaime kara no kata wa, kikai ni shinsatsuken o irete kudasai. Machiaishitsu de no keitai denwa no tsuuwa wa go-enryo kudasai.',
    passageId: 'Bagi yang baru pertama kali datang, silakan serahkan kartu asuransi ke loket resepsionis nomor 1. Bagi pasien kunjungan kedua dst, silakan masukkan kartu berobat ke mesin. Mohon tidak menelepon di ruang tunggu.',
    questionJp: '初めて この 病院へ 来た 人は、まず 何を しますか。',
    questionReading: 'Hajimete kono byouin e kita hito wa, mazu nani o shimasu ka.',
    questionId: 'Apa yang harus dilakukan pertama kali oleh orang yang baru pertama kali datang ke rumah sakit ini?',
    options: [
      { label: 'A', jp: '機械に 診察券を 入れる', reading: 'Kikai ni shinsatsuken o ireru', id: 'Memasukkan kartu berobat ke mesin' },
      { label: 'B', jp: '待合室で 電話を かける', reading: 'Machiaishitsu de denwa o kakeru', id: 'Menelepon di ruang tunggu' },
      { label: 'C', jp: '１番の うけつけに 保険証を 出す', reading: 'Ichiban no uketsuke ni hokenshou o dasu', id: 'Menyerahkan kartu asuransi di loket 1' },
      { label: 'D', jp: '薬局で 薬を もらう', reading: 'Yakkyoku de kusuri o morau', id: 'Mengambil obat di apotek' },
    ],
    correctIndex: 2,
    explanation: 'Untuk pasien pertama kali (初めて来た方) diarahkan: 「１番の うけつけに 保険証を 出して ください」(serahkan kartu asuransi kesehatan ke loket 1).',
    tip: 'Frasa 「〜は ご遠慮ください」(〜wa go-enryo kudasai) adalah ungkapan halus larangan ("Mohon untuk tidak melakukan ...").'
  }
];

export const JFT_SECTION_INFO = [
  {
    id: 'moji_goi' as const,
    jp: '文字と語彙',
    title: 'Sesi 1: Huruf & Kosakata',
    desc: 'Cara baca kanji, makna kata kerja/sifat, dan serapan katakana',
    targetCount: 6,
  },
  {
    id: 'kaiwa_hyougen' as const,
    jp: '会話と表現',
    title: 'Sesi 2: Percakapan & Ekspresi',
    desc: 'Melengkapi dialog sopan di tempat kerja, konbini, dan kehidupan sehari-hari',
    targetCount: 6,
  },
  {
    id: 'choukai' as const,
    jp: '聴解',
    title: 'Sesi 3: Menyimak (Audio)',
    desc: 'Memahami dialog audio pengumuman, jadwal shift, harga, dan klinik',
    targetCount: 6,
  },
  {
    id: 'dokkai' as const,
    jp: '読解',
    title: 'Sesi 4: Membaca (Dokkai)',
    desc: 'Memahami chat LINE atasan, papan toko, jadwal sampah, dan label kemasan',
    targetCount: 6,
  },
];

/**
 * Konversi jumlah benar ke skala skor resmi JFT-Basic (maksimal 250, batas lulus 200)
 */
export function calculateJftScaledScore(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 250);
}

export const DEFAULT_JFT_LATSOL_LINKS: import('../types').JftExternalLink[] = [
  {
    id: 'jft_pkg_1_tomarimasu',
    title: 'Paket 1 · TOMARIMASU',
    url: 'https://forms.gle/ZJcJfsB8RLB4Gchd6',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSeddHTLNCeD_A7wstHiAl5EzHF-dRzbivyTVzJxxpvyZB-abg/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi (Moji/Goi, Kaiwa, Choukai Kisi-kisi Teks, Dokkai)',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000001000,
  },
  {
    id: 'jft_pkg_2_benkyousimasu',
    title: 'Paket 2 · BENKYOUSIMASU',
    url: 'https://forms.gle/NQyHKPpDQkfdJzJ86',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdLsylhO120SJ-PXfpXItHtDSb7KppBa0RQNoyepZf0GvPkqg/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi (Moji/Goi, Kaiwa, Choukai Kisi-kisi Teks, Dokkai)',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000002000,
  },
  {
    id: 'jft_pkg_3_magarimasu',
    title: 'Paket 3 · MAGARIMASU',
    url: 'https://forms.gle/hx6WVQCPeBDgPEDB6',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfsCjd-Z9qgkof9AXPUeBiyJyG1vePAAzaGHpmMu5YGLjGktw/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi (Moji/Goi, Kaiwa, Choukai Naskah Dialog, Dokkai)',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000003000,
  },
  {
    id: 'jft_pkg_4_gakusei',
    title: 'Paket 4 · GAKUSEI',
    url: 'https://forms.gle/c6vL91yZPoHVCCon9',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdEQQeSuKgM79mGGyXZ14EqmHIZbfmAHREe_lcc0_Xde6GGzw/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi + Audio MP3 Choukai Asli',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000004000,
  },
  {
    id: 'jft_pkg_5_orimasu',
    title: 'Paket 5 · ORIMASU',
    url: 'https://forms.gle/eDHBxMXmwpyqJHCm6',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSelFkASlBx3zJI6gcz1EPLt5NJqmrI3Gg2jXroJNvuJTKWxaA/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi (Moji/Goi, Kaiwa, Choukai Kisi-kisi Teks, Dokkai)',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000005000,
  },
  {
    id: 'jft_pkg_6_hare',
    title: 'Paket 6 · HARE',
    url: 'https://forms.gle/kku61zbdkRJ1M2Pv8',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdBV2KsM8eyvCVVnxW0bPsjOru1w8vl4hi2IVTciKEr_VQbnQ/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi + Audio MP3 Choukai Asli',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000006000,
  },
  {
    id: 'jft_pkg_7_kompyuta',
    title: 'Paket 7 · KOMPYUTA',
    url: 'https://forms.gle/VmmixFDSgRtEVbYs5',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdlL_M97RK9oS-uKC0DGJsGRQvLdKdYmOCpa3ddOHW51iUvBA/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi (Moji/Goi, Kaiwa, Choukai Kisi-kisi Teks, Dokkai)',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000007000,
  },
  {
    id: 'jft_pkg_8_shimemasu',
    title: 'Paket 8 · SHIMEMASU',
    url: 'https://forms.gle/wofakbonhqyDRYnL7',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSf9PQKIUwWq5jE103heM6hUKYECF9CC7fn21OVMWbm86sRmRA/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi + Audio MP3 Choukai Asli',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000008000,
  },
  {
    id: 'jft_pkg_9_kumiteimasu',
    title: 'Paket 9 · KUMITEIMASU',
    url: 'https://forms.gle/shWK2MF8RsuYErPP8',
    embedUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSe9dfE9IBvNFxpoBysHW7lGqNBiIiiBm-2nRJ15Ekk5cVwI4g/viewform?embedded=true',
    category: 'Google Form',
    notes: 'Tryout 4 Sesi (Moji/Goi, Kaiwa, Choukai Kisi-kisi Teks, Dokkai)',
    completed: false,
    isBuiltIn: true,
    createdAt: 1700000009000,
  },
];

