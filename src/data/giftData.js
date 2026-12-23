/* ═══════════════════════════════════════════════════════════════════
   GIFT CONFIGURATION — the only file you need to edit to create a
   brand-new personalised gift. Nothing in the React components
   hardcodes content: everything flows from this object.

   Images:   put files in  public/images/  and reference them as
             "/images/your-photo.jpg"  (or paste any https URL).
   Audio:    put a file in  public/audio/   and set music.src to
             "/audio/your-song.mp3" (or paste any https URL).
   Sections: flip any entry in `sections` to false to hide it.
═══════════════════════════════════════════════════════════════════ */

export const giftData = {
  /* ── People ─────────────────────────────────────────────────── */
  sender: "دانيال",
  recipient: "أميليا",
  occasion: "عيد سنينا اللي مع بعض",
  siteTitle: "لأميليا — هدية معمولة بإيدي",

  /* ── Theme ──────────────────────────────────────────────────── */
  theme: {
    ink: "#2c1a17", // deep chocolate — primary text
    inkSoft: "#6e5a52", // muted cocoa — secondary text
    ivory: "#f8f3ec", // page background
    cream: "#f1e8dc", // alt section background
    rose: "#b98086", // muted rose accent
    roseSoft: "#e4c6c1", // dusty pink — highlights
    gold: "#b08d57", // subtle gold — lines & details
    wine: "#5a1f2e", // deep burgundy — dark panels
  },

  /* ── Section visibility & order ──────────────────────────────
     Disable any section by setting it to false. The navigation,
     the final "replay" and the active-dot tracker adapt automatically. */
  sections: {
    hero: true,
    story: true,
    gallery: true,
    letters: true,
    quiz: true,
    music: true,
    birthdayCake: true,
    final: true,
  },

  /* ── A. Intro / gift opening ───────────────────────────────── */
  intro: {
    recipientLabel: "إلى",
    message: "في شي صغير عم يستناك. خد نفس — وافتحه.",
    button: "افتح هديتك",
    coverImage: "/images/01-fireworks-together.jpg",
    coverAlt: "ورق كريمي عليه بتلات بلون الخمري",
    signature: "بكل حبي",
  },
  intro: {
    enabled: true,

    title: "Happy Birthday",
    subtitle: "لأجمل شخص بحياتي ❤️",

    instruction: "أدخل الرقم السري لفتح هديتك",

    secretCode: "140825",

    hint: "بتتذكر هداك اليوم المميز؟",

    successMessage: "عرفتها! ❤️",
    errorMessage: "مو هاد الرقم، جرب مرة تانية ❤️",
  },
  /* ── B. Hero ────────────────────────────────────────────────── */
  hero: {
    eyebrow: "A LITTLE GIFT, FULL OF MEMORIES",
    headlineLines: ["من أول ذكرى،", "لآخر ضحكة"],
    headlineAccent: "كلها بتستاهل تنحكى.",
    subtitle:
      "لأن في أيام ما لازم تمرّ متل غيرها، حضرتلك هالمساحة لنرجع نعيش أحلى لحظاتنا ونحتفل فيها.",

    scrollLabel: "خلينا نتذكر",
    portrait: "/images/Sunset Overlook Together.png",
    portraitAlt: "أضوية دافية على الغروب",
    detail: "/images/04-heart-shadow.jpg",
    detailAlt: "بتلات ع ورق كريمي",
    detailCaption: "من أول يوم",
  },

  /* ── C. Our Story ───────────────────────────────────────────── */

  story: {
    eyebrow: "شوية ذكريات",
    title: "أيام منّا",
    intro: "كم يوم من اللي ما بننسى، وكل واحد إله حكاية بنضحك كل ما نتذكرها.",

    moments: [
      {
        date: "آذار 2021",
        title: "من أول قهوة",
        description:
          "قلنا قهوة سريعة وبنفلّ، وطلعت القعدة ساعات. ما حدا فينا كان مفكّر إنها بداية شي.",
        image: "/images/02-memory-scrapbook.jpg",
        alt: "صور وذكريات من أول لقاء",
      },
    ],
  },

  /* ── D. Memory Gallery ──────────────────────────────────────── */
  gallery: {
    eyebrow: "الفصل الثاني",
    title: "معرض صغير",
    subtitle: "مجموعة مختارة من اللحظات اللي بضلّها بفولدر المفضل عندي.",
    // Each image declares its own proportion for an editorial masonry.
    // Supported: 'portrait' | 'landscape' | 'square' | 'tall'
    images: [
      {
        src: "/images/02-birthday-cake.jpg",
        ratio: "portrait",
        caption: "الليلة اللي ضيّعنا فيها الوقت",
        alt: "أضوية ليلية",
      },

      {
        src: "/images/Sunset Overlook Together.png",
        ratio: "landscape",
        caption: "الساحل، قبل ما الشمس تغيب بشوي",
        alt: "ساحل ذهبي",
      },

      {
        src: "/images/06-for-you-flowers.jpg",
        ratio: "tall",
        caption: "صباحات الكتان",
        alt: "طيّات كتان ناعمة",
      },
    ],
  },

  /* ── E. Personal Letters ────────────────────────────────────── */
  letters: {
    eyebrow: "الفصل الثالث",
    title: "رسايل بحبّك توصلك",
    subtitle: "شغلات حقيقية بحسّها، كتبتها لتضلّي عندك.",
    // `seal` is the short word/symbol printed on the wax seal
    items: [
      {
        label: "رسالة رقم ١",
        seal: "I",
        subject: "عن الأيام العادية",
        date: "يوم ثلاثاء",
        paragraphs: [
          "بدي تعرفي إن نسختي المفضلة منك هي العادية: نعسانة، شعرك مش معبّى، وعم تهمسي عند الغلاية.",
          "كنت أتخيّل الحب شي صاخب. هلق بظنّ إنه هيك — ضو المطبخ شغّال، وفنجان قهوة تاني بدون ما تطلب.",
          "شكراً إنك خليتي العادي شي يستاهل إنه يضل.",
        ],
        signature: "دايماً — د.",
      },
      {
        label: "رسالة رقم ٢",
        seal: "II",
        subject: "عن كيف غيّرتِني",
        date: "يوم أحد",
        paragraphs: [
          "كنت حريص كتير ع وقتي. بعدين إنتِ إجيتي وخليتيني بدي أصرفه كله ع ضهرات هادية.",
          "علّمتِني ضحك قبل ما جاوب، وإنه قول الشغلات الحلوة بصوت عالي بدل ما أفكرها بس.",
          "إذا صرت إنسان ألطف، فهيدا بفضلِك.",
        ],
        signature: "بكل قلبي — د.",
      },
      {
        label: "رسالة رقم ٣",
        seal: "III",
        subject: "عن كل شي جاي",
        date: "اليوم",
        paragraphs: [
          "ما بعرف شو بالضبط جاي. غلطات أقل بالطريق، يمكن. مشاوير طويلة أكتر. وكلب، بالآخر، إن شاء الله.",
          "اللي بعرفه إنه بدي كون واقف جنبك وقت يوصل.",
          "فهاي وعدي، بأصغر الكلمات وأصدقها: مهما كان الجاي — أنا بختاره معك.",
        ],
        signature: "إلك — د.",
      },
    ],
    // Hidden message that appears after every letter has been read
  },

  /* ── F. Couple Quiz ─────────────────────────────────────────── */

  /* ── F. Couple Quiz ─────────────────────────────────────────── */
  quiz: {
    eyebrow: "الفصل الرابع",
    title: "بتعرفيني منيح؟",
    subtitle: "خمس أسئلة… وفرّجينا قدّيش بتفهمي تلميحاتي",

    // Short labels drawn on the result card.
    resultLabels: {
      eyebrow: "علامتك النهائية",
      score: "إجابات صح",
      restart: "جربي تاني",
    },

    // Tiny reaction lines that pop up after picking an answer.
    reaction: {
      right: "يا سلام!",
      wrong: "أوووف...",
    },

    // Text on the "next" button. Last question switches to `nextLast`.
    next: "بعده",
    nextLast: "شوفي علامتك",

    questions: [
      {
        question: "لما أقول «ما في شي، عادي»، شو بكون بقصد؟",
        options: [
          "فعلاً ما في شي",
          "في شي كبير بس ناطرة تسأل",
          "موضوع تافه بس علق براسي",
          "أنا جوعانة",
        ],
        correct: 1,
        feedback: "«عادي» هي أخطر كلمة بالقاموس.",
      },
      {
        question: "لما أقول «اعملي اللي بدك ياه»، شو يعني؟",
        options: [
          "حرية كاملة",
          "فخ اختبار ذكاء",
          "اقتراح مبطّن",
          "بس لا تختاري هداك الخيار",
        ],
        correct: 3,
        feedback: "الجواب الآمن دايماً هو ترجع تسأل شو بتفضّل.",
      },
      {
        question: "لما أكتب «أوكي» لحالها، بدون قلب ولا نقطة؟",
        options: [
          "موافقة سريعة",
          "زعل تحت الإنشاء",
          "سمعت بس مو مقتنعة",
          "بطارية التلفون أو المزاج خلصت",
        ],
        correct: 1,
        feedback: "النقطة لحالها بتغيّر المعنى ١٨٠ درجة.",
      },
      {
        question: "لما أقول «رح أجهز خلال ٥ دقايق»، كم بتكون بالواقع؟",
        options: [
          "٥ دقايق حرفياً",
          "٢٠ دقيقة",
          "٤٥ دقيقة مع تغيير اللوك مرتين",
          "لسا ما فتحت الخزانة",
        ],
        correct: 2,
        feedback: "هاد السؤال له معامل تصحيح تلقائي.",
      },
      {
        question: "لما أسأل «شو بدنا ناكل اليوم؟» شو بتكون النية؟",
        options: [
          "فعلاً محتارة",
          "بدي حدا يقرر عني",
          "بدي أكل شي معين بس مستحية أطلبه",
          "جوعانة حلو مو أكل",
        ],
        correct: 1,
        feedback: "لو قلت «أي شي»، رح يرجع السؤال ينطرح من جديد.",
      },
    ],

    results: {
      high: {
        threshold: 100,
        title: "مترجمة معتمدة!",
        message: "خمسة من خمسة… ما عاد يمرق عليكي ولا تلميح، ختمناها بامتياز.",
      },
      mid: {
        threshold: 50,
        title: "نص صح، نص غلط",
        message: "قريبة كتير… باقي لك كم موقف وتصيري تقرئي أفكاري من أول نظرة.",
      },
      low: {
        threshold: 0,
        title: "مين أنتِ؟",
        message: "واضح بدنا جلسة ترجمة مكثفة… يلا نعيد الدرس من أول وجديد.",
      },
    },
  },

  /* ── H. Music ───────────────────────────────────────────────── */
  music: {
    src: "/audio/our-song.wav", // local file or https URL
    cover: "/images/Gemini_Generated_Image_1fda523d96cf4599.jpeg",
    startAt: 0, // seconds — never autoplays
    eyebrow: "الموسيقى",
  },

  /* ── I. Birthday Cake Surprise ──────────────────────────────── */
  birthdayCake: {
    eyebrow: "الفصل السادس",
    title: "تمنّي أمنية",
    // Personalised line shown under the title. `{name}` is replaced by `recipient`.
    recipient: "أميليا",
    message: "وهلق صار وقت الكيكة، {name}.",
    // Shown for a moment after the cake is clicked.
    wishMessage: "تمنّي أمنية!",
    // Text on the button that blows the candles out.
    blowLabel: "اطفي الشمعات",
    // Shown while candles are still lit. `{n}` is replaced by the number of lit candles.
    // Shown once every candle is out.
    candleMessage: "انطفوا كلهم. يا رب أمنيتك تتحقق عن قريب.",
    // The hidden note revealed after the candles are blown out.
    hidden: {
      eyebrow: "رسالة صغيرة إلك",
      title: "كل سنة وانتي سالمة، {name}.",
      message:
        "يا رب تكون هالسنة خفيفة ومليانة ضحك، ومضوية قد ما بيّنتِ الضو على أيامي.",
    },
    replayLabel: "اطفيهم مرة تانية",
    doneLabel: "سكّري الرسالة",
    hint: "اضغطي على الكيكة لنبلّش الاحتفال.",
    // Number of candles on the cake (1–9 looks best).
    candles: 5,
    // Cake palette — any CSS colour works.
    colors: {
      frosting: "#f8f1e6", // top drip & pearls
      sponge: "#d9b48f", // cake body
      filling: "#b98086", // raspberry layer
      plate: "#efe4d2", // porcelain plate
      candle: "#5a1f2e", // candle body
      candleStripe: "#f8f3ec",
      flame: "#f2b556", // outer flame glow
      flameCore: "#fff3c4", // inner flame
    },
    // Paper confetti + sparkle colours.
    confetti: [
      "#b08d57",
      "#b98086",
      "#e4c6c1",
      "#5a1f2e",
      "#f2d8a7",
      "#d98b8f",
      "#f8f3ec",
    ],
  },

  /* ── J. Final message ───────────────────────────────────────── */
  final: {
    title: "وهلّق صرنا هون.",
    message: ["عملت كل هالشي لأني ما قدرت احطّنا بكرت. في شي كتير كبير."],
    images: [
      {
        src: "/images/Gemini_Generated_Image_6fe10e17cfac6740.jpeg",
        alt: "ساحل ذهبي",
      },
      {
        src: "/images/Gemini_Generated_Image_48640fd0dfc37939.jpeg",
        alt: "بتلات ع ورق",
      },
    ],
    // A last interaction before the replay button appears
    surprise: {
      prompt: "آخر شي. اضغطي واستمري",
      holdLabel: "اضغطي مطوّل لتفتحي آخر سر صغير",
      revealTitle: "لقيتيه.",
      revealMessage: "أحلى شي بهالهدية مو عالموقع أصلاً. هو إنتِ.",
      doneLabel: "إغلاق",
    },
    replayLabel: "شغّلي الهدية كلها من جديد",
    footerNote: "معمولة بحب، تفصيلة صغيرة ورا تفصيلة.",

    /* ── My favorite part: the Certificate of Chaos ─────────────
       Auto-opens once when the visitor reaches the end of this section.
       `certificate` lives at the top level of giftData (see below). */
  },

  /* ── K. Certificate of Chaos (mock award popup) ─────────────── */
  certificate: {
    enabled: true,
    // Label of the small reopen button that appears in the footer after closing.
    reopenLabel: "عرض الشهادة مرة ثانية",

    // All strings are optional — sensible Arabic defaults live in CertificateModal.jsx.
    // `{name}` is replaced by `giftData.recipient`.
    eyebrow: "شهادة الفوضى",
    kicker: "بشكلٍ رسمي وغير رسمي",
    awardPrefix: "تُمنح هذه الشهادة لـ",
    dateLabel: "التاريخ",
    signatureLabel: "التوقيع",
    sealHint: "اضغطي على الخاتم لتختّمي الشهادة",
    sealedNote: "مختومة ومُعتمدة بلا رجعة",
    changeTitle: "بدّلي اللقب",
    copyLabel: "انسخي الشهادة",
    copiedLabel: "انسخت!",
    shareLabel: "شاركيها",
    sharedLabel: "جاهزة للمشاركة",
    copyErrorLabel: "ما زبط النسخ",
    closeLabel: "إغلاق",
    footerNote: "سارية المفعول إلى ما لا نهاية · بلا تاريخ انتهاء",

    // Funny preset titles cycled by the "بدّلي اللقب" button.
    // Leave `title` unset to allow cycling; set `title` (+ `reason`) to lock one custom award.
    titles: [
      {
        title: "شهادة رسمية بالحلاوة",
        reason: "بسبب قدرتك الخارقة على تحويل أي يوم عادي إلى ذكرى ما بتننسى.",
      },
      {
        title: "وسام قلب بلا حدود",
        reason: "لأن قلبك أوسع من كل الأعذار، وبيحب بلا شروط ولا حساب.",
      },
      {
        title: "جائزة الضحكة اللي بتعدي",
        reason: "لأن ضحكتك بتوصل قبل ما توصل، وبتغيّر مزاج أي مكان.",
      },
      {
        title: "لقب: حلوة بلا منافس",
        reason: "لأن هالجائزة ما في بعدها منافسة أصلاً… وبكل ثقة.",
      },
    ],
  },

  /* ── Navigation ────────────────────────────────────────────── */
  navigation: {
    monogram: "D & A", // short mark shown on the side rail
    // Labels for the side dots — order follows `sections` above.
    labels: {
      hero: "البداية",
      story: "قصتنا",
      gallery: "المعرض",
      letters: "الرسايل",
      quiz: "اللعبة",
      music: "الموسيقى",
      birthdayCake: "عيد ميلاد",
      final: "الختام",
    },
  },
};
