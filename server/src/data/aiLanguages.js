export const SUPPORTED_LANGUAGES = [
  { code: 'en-IN', name: 'English', nativeName: 'English', shortLabel: 'EN' },
  { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी', shortLabel: 'हि' },
  { code: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ', shortLabel: 'ಕ' },
  { code: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు', shortLabel: 'తె' },
  { code: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்', shortLabel: 'த' },
  { code: 'ml-IN', name: 'Malayalam', nativeName: 'മലയാളം', shortLabel: 'മ' },
  { code: 'mr-IN', name: 'Marathi', nativeName: 'मराठी', shortLabel: 'म' }
];

export const VALID_LANGUAGE_CODES = SUPPORTED_LANGUAGES.map((l) => l.code);

const MARATHI_HINTS = ['मला', 'आहे', 'किंमत', 'दाखवा', 'माझ्या', 'मोबाईल', 'लॅपटॉप', 'ऑर्डर'];

export function detectLanguageFromText(text, fallback = 'en-IN') {
  const input = String(text || '');
  if (/[\u0C80-\u0CFF]/.test(input)) return 'kn-IN';
  if (/[\u0C00-\u0C7F]/.test(input)) return 'te-IN';
  if (/[\u0B80-\u0BFF]/.test(input)) return 'ta-IN';
  if (/[\u0D00-\u0D7F]/.test(input)) return 'ml-IN';
  if (/[\u0900-\u097F]/.test(input)) {
    const lower = input.toLowerCase();
    return MARATHI_HINTS.some((w) => lower.includes(w)) ? 'mr-IN' : 'hi-IN';
  }
  return VALID_LANGUAGE_CODES.includes(fallback) ? fallback : 'en-IN';
}

export function getLanguageMeta(code) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0];
}

// Normalizes common regional shopping terms into English catalog keywords alongside original tokens
const MULTILINGUAL_TERM_MAP = [
  [/ಮೊಬೈಲ್|ಫೋನ್|ಸ್ಮಾರ್ಟ್‌?ಫೋನ್|మొబైల్|ఫోన్|மொபைல்|போன்|മൊബൈൽ|ഫോൺ|मोबाइल|मोबाईल|फोन|स्मार्टफोन/i, 'smartphone phone'],
  [/ಲ್ಯಾಪ್‌?ಟಾಪ್|లాప్‌?టాప్|लैपटॉप|लॅपटॉप|லேப்டாப்|ലാപ്‌?ടോപ്പ്/i, 'laptop'],
  [/ಹೆಡ್‌?ಫೋನ್|ఇయర్‌?ఫోన్|हेडफोन|इयरफोन|हैंड्सफ्री|ஹெட்போன்|ഹെഡ്‌?ഫോൺ/i, 'headphones earbuds wireless'],
  [/ವಾಚು|ಸ್ಮಾರ್ಟ್‌?ವಾಚ್|వాచ్|स्मार्टवॉच|घड़ी|वाच|வாட்ச்|വാച്ച്/i, 'smartwatch watch'],
  [/ಟಿವಿ|టీవీ|टीवी|टीव्ही|டிவி|ടിവി/i, 'smart tv television'],
  [/ಕ್ಯಾಮೆರಾ|కెమెరా|कैमरा|कॅमेरा|கேமரா|ക്യാമറ/i, 'camera'],
  [/ಕೀಬೋರ್ಡ್|కీబోర్డ్|कीबोर्ड|கீபோர்டு|കീബോർഡ്/i, 'keyboard gaming'],
  [/ವಾಷಿಂಗ್\s*ಮೆಷಿನ್|వాషింగ్\s*మెషీన్|वॉशिंग\s*मशीन|வாஷிங்\s*மெஷின்|വാഷിംഗ്\s*മെഷീൻ/i, 'washing machine'],
  [/ಶೂ|ಬೂಟು|షూస్|जूते|बूट|ஷூ|ഷൂ/i, 'shoes footwear'],
  [/ಬಟ್ಟೆ|ಶರ್ಟ್|బట్టలు|कपड़े|शर्ट|कपडे|உடைகள்|വസ്ത്രം/i, 'clothing shirt fashion'],
  [/ಆಫರ್|ಡಿಸ್ಕೌಂಟ್|ರಿಯಾಯಿತಿ|ఆఫర్|డిస్కౌంట్|छूट|ऑफर|सवलत|தள்ளுபடி|ஆஃபர்|ഡിസ്‌?കൗണ്ട്|ഓഫർ/i, 'discount deal offer'],
  [/ಒಳಗೆ|ಕೆಳಗೆ|లోపు|अंदर|कम|आत|खाली|உள்ளே|கீழ்|താഴെ|ഉള്ളിൽ/i, 'under']
];

export function normalizeMultilingualQuery(text) {
  let result = String(text || '').trim();
  const extraTokens = [];
  for (const [pattern, replacement] of MULTILINGUAL_TERM_MAP) {
    if (pattern.test(result)) {
      extraTokens.push(replacement);
    }
  }
  return {
    original: result,
    enrichedQuery: extraTokens.length ? `${result} ${extraTokens.join(' ')}` : result
  };
}

export const FALLBACK_TEMPLATES = {
  'en-IN': {
    foundProducts: (count) => `I found ${count} matching product(s) in the ADKart catalog. You can view details, compare specs, or add any item to your kart.`,
    noProducts: 'I could not find exact matching products in stock right now. Try adjusting your budget, category, or keywords.',
    needsAuth: 'Please sign in to your ADKart account so I can securely access your personal cart or orders.',
    comparisonReady: (count) => `Here is a side-by-side comparison of ${count} ADKart products using live catalog specifications.`,
    supportEscalation: 'If you need account-specific verification or further assistance, please contact ADKart Support (support@adkart.in) or check your order details.'
  },
  'hi-IN': {
    foundProducts: (count) => `मुझे ADKart कैटलॉग में ${count} उपयुक्त प्रोडक्ट मिले हैं। आप विवरण देख सकते हैं, तुलना कर सकते हैं या कार्ट में जोड़ सकते हैं।`,
    noProducts: 'अभी स्टॉक में बिल्कुल मेल खाने वाले प्रोडक्ट नहीं मिले। कृपया अपना बजट या कीवर्ड थोड़ा बदलकर देखें।',
    needsAuth: 'अपना कार्ट या ऑर्डर देखने के लिए कृपया अपने ADKart अकाउंट में साइन इन करें।',
    comparisonReady: (count) => `यहाँ लाइव डेटाबेस विवरण के आधार पर ${count} ADKart प्रोडक्ट्स की तुलना दी गई है।`,
    supportEscalation: 'अतिरिक्त सहायता के लिए कृपया ADKart कस्टमर सपोर्ट (support@adkart.in) से संपर्क करें।'
  },
  'kn-IN': {
    foundProducts: (count) => `ADKart ಕ್ಯಾಟಲಾಗ್‌ನಲ್ಲಿ ನಿಮಗಾಗಿ ${count} ಉತ್ಪನ್ನಗಳು ಲಭ್ಯವಿವೆ. ನೀವು ವಿವರಗಳನ್ನು ನೋಡಬಹುದು, ಹೋಲಿಕೆ ಮಾಡಬಹುದು ಅಥವಾ ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಬಹುದು.`,
    noProducts: 'ಈಗ ಸ್ಟಾಕ್‌ನಲ್ಲಿ ನಿಖರವಾಗಿ ಹೊಂದಿಕೆಯಾಗುವ ಉತ್ಪನ್ನಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಬಜೆಟ್ ಅಥವಾ ಪದಗಳನ್ನು ಬದಲಿಸಿ ಪ್ರಯತ್ನಿಸಿ.',
    needsAuth: 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಅಥವಾ ಆರ್ಡರ್ ವಿವರಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ನೋಡಲು ದಯವಿಟ್ಟು ADKart ಖಾತೆಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    comparisonReady: (count) => `ಲೈವ್ ಡೇಟಾಬೇಸ್ ಮಾಹಿತಿಯ ಆಧಾರದ ಮೇಲೆ ${count} ADKart ಉತ್ಪನ್ನಗಳ ಹೋಲಿಕೆ ಇಲ್ಲಿದೆ.`,
    supportEscalation: 'ಹೆಚ್ಚಿನ ಸಹಾಯಕ್ಕಾಗಿ ದಯವಿಟ್ಟು ADKart ಗ್ರಾಹಕ ಬೆಂಬಲವನ್ನು (support@adkart.in) ಸಂಪರ್ಕಿಸಿ.'
  },
  'te-IN': {
    foundProducts: (count) => `ADKart కేటలాగ్‌లో మీకు సరిపోయే ${count} ఉత్పత్తులు లభించాయి. మీరు వివరాలు చూడవచ్చు, పోల్చవచ్చు లేదా కార్ట్‌కు జోడించవచ్చు.`,
    noProducts: 'ప్రస్తుతం స్టాక్‌లో సరిపోయే ఉత్పత్తులు దొరకలేదు. దయచేసి బడ్జెట్ లేదా పదాలను మార్చి ప్రయత్నించండి.',
    needsAuth: 'మీ కార్ట్ లేదా ఆర్డర్ వివరాలను సురక్షితంగా చూడటానికి దయచేసి ADKart ఖాతాలో సైన్ ఇన్ చేయండి.',
    comparisonReady: (count) => `లైవ్ కేటలాగ్ వివరాల ఆధారంగా ${count} ADKart ఉత్పత్తుల పోలిక ఇక్కడ ఉంది.`,
    supportEscalation: 'మరింత సహాయం కోసం దయచేసి ADKart కస్టమర్ సపోర్ట్ (support@adkart.in) ను సంప్రదించండి.'
  },
  'ta-IN': {
    foundProducts: (count) => `ADKart பட்டியலில் உங்களுக்கான ${count} பொருட்கள் கிடைத்துள்ளன. விவரங்களைப் பார்க்கலாம், ஒப்பிடலாம் அல்லது கார்ட்டில் சேர்க்கலாம்.`,
    noProducts: 'தற்போது கையிருப்பில் பொருத்தமான பொருட்கள் கிடைக்கவில்லை. பட்ஜெட் அல்லது சொற்களை மாற்றி முயற்சிக்கவும்.',
    needsAuth: 'உங்கள் கார்ட் அல்லது ஆர்டர் விவரங்களைப் பார்க்க தயவுசெய்து ADKart கணக்கில் உள்நுழையவும்.',
    comparisonReady: (count) => `நேரடி தரவுகளின் அடிப்படையில் ${count} ADKart பொருட்களின் ஒப்பீடு இங்கே உள்ளது.`,
    supportEscalation: 'மேலும் உதவிக்கு ADKart வாடிக்கையாளர் சேவையை (support@adkart.in) தொடர்பு கொள்ளவும்.'
  },
  'ml-IN': {
    foundProducts: (count) => `ADKart കാറ്റലോഗിൽ നിങ്ങൾക്ക് അനുയോജ്യമായ ${count} ഉൽപ്പന്നങ്ങൾ കണ്ടെത്തി. വിവരങ്ങൾ കാണാനോ താരതമ്യം ചെയ്യാനോ കാർട്ടിലേക്ക് ചേർക്കാനോ കഴിയും.`,
    noProducts: 'നിലവിൽ സ്റ്റോക്കിൽ കൃത്യമായി പൊരുത്തപ്പെടുന്ന ഉൽപ്പന്നങ്ങൾ ലഭ്യമല്ല. ബജറ്റോ വാക്കുകളോ മാറ്റി വീണ്ടും ശ്രമിക്കുക.',
    needsAuth: 'നിങ്ങളുടെ കാർട്ട് അല്ലെങ്കിൽ ഓർഡർ വിവരങ്ങൾ കാണാൻ ദയവായി ADKart അക്കൗണ്ടിൽ സൈൻ ഇൻ ചെയ്യുക.',
    comparisonReady: (count) => `തത്സമയ കാറ്റലോഗ് വിവരങ്ങൾ പ്രകാരം ${count} ADKart ഉൽപ്പന്നങ്ങളുടെ താരതമ്യം ഇതാ.`,
    supportEscalation: 'കൂടുതൽ സഹായത്തിന് ADKart കസ്റ്റമർ സപ്പോർട്ടുമായി (support@adkart.in) ബന്ധപ്പെടുക.'
  },
  'mr-IN': {
    foundProducts: (count) => `ADKart कॅटलॉगमध्ये मला तुमच्यासाठी ${count} योग्य उत्पादने सापडली आहेत. तुम्ही तपशील पाहू शकता, तुलना करू शकता किंवा कार्टमध्ये जोडू शकता.`,
    noProducts: 'सध्या स्टॉकमध्ये जुळणारी उत्पादने सापडली नाहीत. कृपया बजेट किंवा शोध शब्द बदलून पहा.',
    needsAuth: 'तुमचे कार्ट किंवा ऑर्डर तपशील सुरक्षितपणे पाहण्यासाठी कृपया ADKart खात्यात साइन इन करा.',
    comparisonReady: (count) => `थेट डेटाबेस माहितीच्या आधारे ${count} ADKart उत्पादनांची तुलना खालीलप्रमाणे आहे.`,
    supportEscalation: 'अधिक मदतीसाठी कृपया ADKart ग्राहक समर्थनाशी (support@adkart.in) संपर्क साधा.'
  }
};
