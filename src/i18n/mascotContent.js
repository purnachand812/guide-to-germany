/** Otto the owl — personality-driven, localized tips shown in his speech bubble. */
export const MASCOT_NAME = 'Otto'

const messages = {
  welcome: {
    en: ["Hi, I'm Otto, your bureaucracy buddy! 🦉 Tap me anytime for a tip. I've survived German paperwork so you don't have to."],
    ar: ['مرحباً، أنا أوتو، رفيقك في المعاملات الرسمية! 🦉 اضغط عليّ في أي وقت للحصول على نصيحة. لقد نجوت من الأوراق الألمانية بدلاً عنك.'],
    tr: ['Merhaba, ben Otto, bürokrasi dostun! 🦉 İpucu için istediğin zaman bana dokun. Alman evrak işlerinden sağ çıktım, sen uğraşma.'],
    hi: ['नमस्ते, मैं ओटो हूँ, आपका ब्यूरोक्रेसी साथी! 🦉 सुझाव के लिए कभी भी मुझे टैप करें। मैंने जर्मन कागज़ी कार्रवाई झेली है ताकि आपको न झेलनी पड़े।'],
    uk: ['Привіт, я Отто, твій помічник у бюрократії! 🦉 Торкайся мене будь-коли, щоб отримати пораду. Я пережив німецький паперовий світ замість тебе.'],
    es: ['¡Hola, soy Otto, tu compañero para la burocracia! 🦉 Tócame cuando quieras para un consejo. He sobrevivido al papeleo alemán para que tú no tengas que hacerlo.'],
  },
  journey: {
    en: [
      "One step at a time — start with the one marked 'current'. Anmeldung usually comes first!",
      'Open any step to find its checklist, key German words, and roleplay practice.',
      'Bring every document on the checklist. German offices love complete paperwork. 📎',
    ],
    ar: [
      "خطوة تلو الأخرى — ابدأ بالخطوة المميزة بـ'الحالية'. عادةً يأتي Anmeldung أولاً!",
      'افتح أي خطوة لتجد قائمة التحقق، والكلمات الألمانية المهمة، وتدريب المحادثة.',
      'أحضر كل مستند في القائمة. المكاتب الألمانية تحب الأوراق المكتملة. 📎',
    ],
    tr: [
      "Adım adım — 'güncel' işaretli olanla başla. Genelde önce Anmeldung gelir!",
      'Kontrol listesi, önemli Almanca kelimeler ve rol yapma pratiği için herhangi bir adımı aç.',
      'Listedeki her belgeyi getir. Alman ofisleri eksiksiz evrakı sever. 📎',
    ],
    hi: [
      "एक बार में एक कदम — 'current' चिह्नित से शुरू करें। आमतौर पर Anmeldung पहले आता है!",
      'किसी भी चरण को खोलें: चेकलिस्ट, ज़रूरी जर्मन शब्द और रोलप्ले अभ्यास।',
      'चेकलिस्ट का हर दस्तावेज़ लाएँ। जर्मन कार्यालय पूरे कागज़ात पसंद करते हैं। 📎',
    ],
    uk: [
      "Крок за кроком — почни з позначеного 'поточний'. Зазвичай Anmeldung перший!",
      'Відкрий будь-який крок: чекліст, ключові німецькі слова та практика діалогів.',
      'Візьми кожен документ зі списку. Німецькі офіси люблять повний пакет паперів. 📎',
    ],
    es: [
      "Paso a paso — empieza por el marcado como 'actual'. ¡El Anmeldung suele ir primero!",
      'Abre cualquier paso para ver su lista, palabras clave en alemán y práctica de roleplay.',
      'Lleva todos los documentos de la lista. A las oficinas alemanas les encanta el papeleo completo. 📎',
    ],
  },
  deadlines: {
    en: [
      'Keep an eye on red badges — those are urgent. The 14-day Anmeldung window is the big one.',
      "Deadlines use your home country's timezone, so the countdown is accurate for you.",
    ],
    ar: [
      'راقب الشارات الحمراء — فهي عاجلة. مهلة الـ14 يوماً لـ Anmeldung هي الأهم.',
      'تعتمد المواعيد على المنطقة الزمنية لبلدك، لذا العد التنازلي دقيق بالنسبة لك.',
    ],
    tr: [
      'Kırmızı rozetlere dikkat et — onlar acil. 14 günlük Anmeldung süresi en önemlisi.',
      'Son tarihler ülkenin saat dilimini kullanır, böylece geri sayım senin için doğru olur.',
    ],
    hi: [
      'लाल बैज पर नज़र रखें — वे अत्यावश्यक हैं। 14-दिन की Anmeldung अवधि सबसे अहम है।',
      'समय सीमाएँ आपके देश के समय क्षेत्र का उपयोग करती हैं, इसलिए काउंटडाउन सटीक रहता है।',
    ],
    uk: [
      'Слідкуй за червоними позначками — вони термінові. 14-денне вікно Anmeldung найважливіше.',
      'Терміни рахуються за часовим поясом твоєї країни, тож відлік точний саме для тебе.',
    ],
    es: [
      'Vigila las insignias rojas — son urgentes. El plazo de 14 días del Anmeldung es el clave.',
      'Los plazos usan la zona horaria de tu país, así la cuenta atrás es exacta para ti.',
    ],
  },
  docs: {
    en: [
      'Your documents are encrypted on your device with your PIN. Not even I can peek! 🔒',
      "Upload your passport and contract here — I'll tick off matching checklist items for you.",
    ],
    ar: [
      'مستنداتك مشفّرة على جهازك برمزك السري. ولا حتى أنا أستطيع النظر إليها! 🔒',
      'ارفع جواز سفرك وعقدك هنا — وسأضع علامة على بنود القائمة المطابقة نيابةً عنك.',
    ],
    tr: [
      'Belgelerin cihazında PIN’inle şifreli. Ben bile göremem! 🔒',
      'Pasaportunu ve sözleşmeni buraya yükle — eşleşen kontrol listesi maddelerini senin için işaretlerim.',
    ],
    hi: [
      'आपके दस्तावेज़ आपके डिवाइस पर आपके PIN से एन्क्रिप्ट हैं। मैं भी नहीं झाँक सकता! 🔒',
      'अपना पासपोर्ट और अनुबंध यहाँ अपलोड करें — मैं मेल खाते चेकलिस्ट आइटम आपके लिए टिक कर दूँगा।',
    ],
    uk: [
      'Твої документи зашифровані на пристрої твоїм PIN. Навіть я не підгляну! 🔒',
      'Завантаж паспорт і договір тут — я відмічу відповідні пункти чекліста за тебе.',
    ],
    es: [
      'Tus documentos están cifrados en tu dispositivo con tu PIN. ¡Ni yo puedo mirar! 🔒',
      'Sube tu pasaporte y contrato aquí — marcaré por ti los elementos coincidentes de la lista.',
    ],
  },
  step: {
    en: [
      'Nervous about speaking German? Practice this exact conversation in the Roleplay tab. 🎭',
      'Tap the 🔗 official links to go straight to the right page — no endless searching.',
    ],
    ar: [
      'متوتر من التحدث بالألمانية؟ تدرّب على هذه المحادثة تحديداً في تبويب المحادثة. 🎭',
      'اضغط على 🔗 الروابط الرسمية للانتقال مباشرة إلى الصفحة الصحيحة — دون بحث مطوّل.',
    ],
    tr: [
      'Almanca konuşmaktan mı çekiniyorsun? Bu konuşmayı Rol Yapma sekmesinde prova et. 🎭',
      '🔗 resmi bağlantılara dokun ve doğrudan doğru sayfaya git — bitmek bilmeyen aramalar yok.',
    ],
    hi: [
      'जर्मन बोलने से घबराहट? इसी बातचीत का अभ्यास रोलप्ले टैब में करें। 🎭',
      'सही पेज पर सीधे जाने के लिए 🔗 आधिकारिक लिंक टैप करें — अंतहीन खोज नहीं।',
    ],
    uk: [
      'Хвилюєшся говорити німецькою? Відпрацюй саме цю розмову у вкладці рольових ігор. 🎭',
      'Торкайся 🔗 офіційних посилань, щоб одразу перейти на потрібну сторінку — без нескінченного пошуку.',
    ],
    es: [
      '¿Nervioso por hablar alemán? Practica justo esta conversación en la pestaña de Roleplay. 🎭',
      'Toca los 🔗 enlaces oficiales para ir directo a la página correcta — sin búsquedas interminables.',
    ],
  },
}

export function getMascotTips(contextKey, lang) {
  const group = messages[contextKey] || messages.journey
  return group[lang] || group.en
}
