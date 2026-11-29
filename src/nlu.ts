import {
  BadgeIndianRupee,
  Building2,
  Zap,
} from 'lucide-react'

export type State =
  | 'HOME' | 'BILL_PAYMENT' | 'ELECTRICITY' | 'CONSUMER' | 'AMOUNT' | 'METHOD' | 'CONFIRM' | 'SUCCESS'
  | 'TRAVEL' | 'TRAVEL_SEARCH' | 'TRAVEL_RESULTS' | 'TRAVEL_CONFIRM' | 'TRAVEL_SUCCESS'
  | 'SHOPPING' | 'SHOP_CONFIRM' | 'SHOP_SUCCESS'
  | 'BANK' | 'BANK_SEND' | 'BANK_CONFIRM' | 'BANK_SUCCESS'

export type Language = 'hi' | 'en' | 'hinglish'
export type BillType = 'electricity' | 'gas' | 'mobile'

export type PaymentMethod = 'upi' | 'card' | 'netbanking'

export type GoalFlow =
  | { kind: 'bill'; billType?: BillType; paymentMethod?: PaymentMethod }
  | { kind: 'travel'; travelMode?: 'train' | 'bus'; from?: string; to?: string; rideIndex?: number }
  | { kind: 'shopping'; itemId?: string; itemName?: string }
  | { kind: 'bank'; action: 'send' | 'balance'; payee?: string; amount?: string }

export type MobilePlan = { id: string; price: number; validity: string; data: string; label: string }

export const MOBILE_PLANS: MobilePlan[] = [
  { id: 'plan-199', price: 199, validity: '28 days', data: '1.5 GB/day', label: '₹199 · 28 days (1.5 GB/day)' },
  { id: 'plan-299', price: 299, validity: '28 days', data: '2 GB/day', label: '₹299 · 28 days (2 GB/day)' },
  { id: 'plan-666', price: 666, validity: '84 days', data: '1.5 GB/day', label: '₹666 · 84 days (1.5 GB/day)' },
]

export type TransactionKind = 'electricity' | 'gas' | 'mobile' | 'train' | 'bus' | 'shopping' | 'bank'

export interface TransactionRecord {
  id: string
  title: string
  category: string
  amount: number
  timestamp: string
  status: 'Success'
  kind: TransactionKind
}

export type Ride = { id: string; name: string; time: string; duration: string; fare: number }
export type Grocery = { id: string; name: string; unit: string; price: number; keywords: RegExp }

export interface QuickChip {
  label: string
  query: string
}

export interface Guidance {
  isWrongScreen: boolean
  stepKey: string
  highlightIds: string[]
  allowedClickIds: string[]
  text: string
  chips?: QuickChip[]
}

export const BALANCE = 8420

export const TRAINS: Ride[] = [
  { id: 't1', name: 'Deccan Express', time: '06:10 → 09:40', duration: '3h 30m', fare: 185 },
  { id: 't2', name: 'Intercity Superfast', time: '11:25 → 14:50', duration: '3h 25m', fare: 240 },
  { id: 't3', name: 'Evening Passenger', time: '17:45 → 21:30', duration: '3h 45m', fare: 120 },
]

export const BUSES: Ride[] = [
  { id: 'b1', name: 'Shivneri AC Bus', time: '07:00 → 10:30', duration: '3h 30m', fare: 380 },
  { id: 'b2', name: 'Express Non-AC', time: '12:15 → 16:00', duration: '3h 45m', fare: 250 },
  { id: 'b3', name: 'Night Sleeper', time: '22:30 → 02:15', duration: '3h 45m', fare: 450 },
]

export const GROCERIES: Grocery[] = [
  { id: 'g1', name: 'Rice', unit: '1 kg', price: 60, keywords: /\brice\b|chawal|chaawal|chaval|basmati|चावल/i },
  { id: 'g2', name: 'Wheat flour (Atta)', unit: '5 kg', price: 240, keywords: /wheat|flour|atta|aata|\bata\b|gehu|gehun|roti|आटा|गेहूं|गेहूँ/i },
  { id: 'g3', name: 'Toor dal', unit: '1 kg', price: 140, keywords: /\bdal\b|daal|toor|tuar|arhar|lentil|दाल|तूर|अरहर/i },
  { id: 'g4', name: 'Sugar', unit: '1 kg', price: 45, keywords: /sugar|chini|cheeni|shakkar|meetha|चीनी|शक्कर/i },
  { id: 'g5', name: 'Cooking oil', unit: '1 litre', price: 130, keywords: /\boil\b|\btel\b|cooking\s*oil|mustard|sunflower|refined|तेल/i },
  { id: 'g6', name: 'Tea', unit: '250 g', price: 110, keywords: /\btea\b|chai|chaay|patti|चाय/i },
  { id: 'g7', name: 'Milk', unit: '1 litre', price: 60, keywords: /\bmilk\b|doodh|dudh|dood|dairy|दूध/i },
  { id: 'g8', name: 'Salt', unit: '1 kg', price: 25, keywords: /\bsalt\b|namak|नमक/i },
]

export const BILLS = {
  electricity: {
    title: 'Electricity', titleHi: 'बिजली (Electricity)', provider: 'Tata Power', region: 'West Maharashtra', icon: Zap,
    numberLabel: 'Consumer number', numberLabelHi: 'उपभोक्ता नंबर', placeholder: 'Enter 10-digit number', fetchLabel: 'Fetch bill',
    amountLabel: 'Bill amount', amount: 1240, note: 'Due 28 Nov 2026', fromLabel: 'Bill from',
    numberRowLabel: 'Consumer', fallbackNumber: '4258190201', successText: 'Your Tata Power bill was paid successfully.',
  },
  gas: {
    title: 'Gas', titleHi: 'गैस (City Gas)', provider: 'City Gas', region: 'Maharashtra', icon: Building2,
    numberLabel: 'Customer number', numberLabelHi: 'ग्राहक नंबर', placeholder: 'Enter 10-digit number', fetchLabel: 'Fetch bill',
    amountLabel: 'Bill amount', amount: 850, note: 'Due 05 Dec 2026', fromLabel: 'Bill from',
    numberRowLabel: 'Customer', fallbackNumber: '7001234567', successText: 'Your City Gas bill was paid successfully.',
  },
  mobile: {
    title: 'Mobile recharge', titleHi: 'मोबाइल रिचार्ज', provider: 'Prepaid Mobile', region: 'All India', icon: BadgeIndianRupee,
    numberLabel: 'Mobile number', numberLabelHi: 'मोबाइल नंबर', placeholder: 'Enter 10-digit mobile number', fetchLabel: 'Show plan',
    amountLabel: 'Recharge amount', amount: 299, note: 'Validity 28 days', fromLabel: 'Recharge for',
    numberRowLabel: 'Mobile', fallbackNumber: '9876543210', successText: 'Your mobile recharge was successful.',
  },
} as const

export interface FieldErrors {
  [fieldId: string]: string
}

export interface ValidationResult {
  valid: boolean
  errors: FieldErrors
  firstInvalidId: string | null
  summary: string
}

const msg = (language: Language, hi: string, en: string, hinglish: string) =>
  language === 'hi' ? hi : language === 'en' ? en : hinglish

export function isValidIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(value.trim())
}

export function isValidUpiId(value: string): boolean {
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(value.trim())
}

export function validateTravelSearch(
  fromCity: string,
  toCity: string,
  travelDate: string,
  travelMode: 'train' | 'bus' | null,
  language: Language,
): ValidationResult {
  const errors: FieldErrors = {}
  const from = fromCity.trim()
  const to = toCity.trim()

  if (!travelMode) {
    return {
      valid: false,
      errors: { 'travel-mode': msg(language, 'कृपया Train या Bus चुनें।', 'Please select Train or Bus.', 'Kripya Train ya Bus chunein.') },
      firstInvalidId: null,
      summary: msg(language, 'पहले Train या Bus चुनें।', 'Please choose Train or Bus first.', 'Pehle Train ya Bus chunein.'),
    }
  }

  if (from.length < 2) {
    errors['from-input'] = msg(
      language,
      'कृपया शुरुआती शहर (From) लिखें।',
      'Please enter a starting city.',
      'Kripya starting city (From) likhein.',
    )
  }

  if (to.length < 2) {
    errors['to-input'] = msg(
      language,
      'कृपया मंज़िल (To) लिखें।',
      'Please enter a destination city.',
      'Kripya destination city (To) likhein.',
    )
  } else if (from.length >= 2 && from.toLowerCase() === to.toLowerCase()) {
    errors['to-input'] = msg(
      language,
      'शुरुआती शहर और मंज़िल एक जैसे नहीं हो सकते।',
      'Starting and destination cities cannot be the same.',
      'Starting aur destination city ek jaisi nahi ho sakti.',
    )
  }

  if (!travelDate.trim()) {
    errors['travel-date-input'] = msg(
      language,
      'कृपया यात्रा की तारीख चुनें।',
      'Please select a travel date.',
      'Kripya travel date chunein.',
    )
  }

  const firstInvalidId = Object.keys(errors)[0] ?? null
  return {
    valid: firstInvalidId === null,
    errors,
    firstInvalidId,
    summary: firstInvalidId ? errors[firstInvalidId] : '',
  }
}

export function validateBillInput(
  billType: BillType,
  consumerNumber: string,
  selectedPlanId: string | null,
  language: Language,
): ValidationResult {
  const errors: FieldErrors = {}
  const trimmed = consumerNumber.trim()

  if (billType === 'mobile') {
    if (!trimmed) {
      errors['consumer-input'] = msg(
        language,
        'कृपया 10 अंकों का मोबाइल नंबर डालें।',
        'Please enter a 10-digit mobile number.',
        'Kripya 10-digit mobile number daalein.',
      )
    } else if (!isValidIndianMobile(trimmed)) {
      errors['consumer-input'] = msg(
        language,
        'सही 10 अंकों का भारतीय मोबाइल नंबर डालें (6, 7, 8 या 9 से शुरू)।',
        'Enter a valid 10-digit Indian mobile number starting with 6-9.',
        'Sahi 10-digit Indian mobile number daalein (6, 7, 8 ya 9 se shuru).',
      )
    }

    if (!selectedPlanId) {
      errors['mobile-plans'] = msg(
        language,
        'कृपया नीचे से कोई एक रिचार्ज प्लान चुनें।',
        'Please select a recharge plan below.',
        'Kripya neeche se koi ek recharge plan chunein.',
      )
    }
  } else {
    const labelHi = billType === 'electricity' ? 'उपभोक्ता नंबर' : 'ग्राहक नंबर'
    const labelEn = billType === 'electricity' ? 'consumer number' : 'customer number'
    if (!trimmed) {
      errors['consumer-input'] = msg(
        language,
        `कृपया अपना ${labelHi} डालें।`,
        `Please enter your ${labelEn}.`,
        `Kripya apna ${labelEn} daalein.`,
      )
    } else if (!/^\d{8,12}$/.test(trimmed)) {
      errors['consumer-input'] = msg(
        language,
        `सही ${labelHi} डालें (8 से 12 अंक होने चाहिए)।`,
        `Enter a valid ${labelEn} (8 to 12 digits).`,
        `Sahi ${labelEn} daalein (8 se 12 digits hone chahiye).`,
      )
    }
  }

  const firstInvalidId = Object.keys(errors)[0] ?? null
  return {
    valid: firstInvalidId === null,
    errors,
    firstInvalidId,
    summary: firstInvalidId ? errors[firstInvalidId] : '',
  }
}

export function validateBankTransfer(
  payee: string,
  amountStr: string,
  balance: number,
  language: Language,
): ValidationResult {
  const errors: FieldErrors = {}
  const trimmedPayee = payee.trim()
  const amount = Number(amountStr)

  if (!trimmedPayee) {
    errors['payee-input'] = msg(
      language,
      'कृपया मोबाइल नंबर या UPI ID डालें।',
      'Please enter a mobile number or UPI ID.',
      'Kripya mobile number ya UPI ID daalein.',
    )
  } else if (!isValidIndianMobile(trimmedPayee) && !isValidUpiId(trimmedPayee)) {
    errors['payee-input'] = msg(
      language,
      'सही 10 अंकों का मोबाइल नंबर या UPI ID (जैसे name@upi) डालें।',
      'Enter a valid 10-digit mobile number or UPI ID (e.g. name@upi).',
      'Sahi 10-digit mobile number ya UPI ID (jaise name@upi) daalein.',
    )
  }

  if (!amountStr.trim() || Number.isNaN(amount) || amount <= 0) {
    errors['amount-input'] = msg(
      language,
      'कृपया ₹0 से ज़्यादा की सही राशि डालें।',
      'Please enter a valid amount greater than ₹0.',
      'Kripya ₹0 se zyada ki sahi rakam daalein.',
    )
  } else if (amount > balance) {
    errors['amount-input'] = msg(
      language,
      `यह राशि आपके बैलेंस ₹${balance.toLocaleString('en-IN')} से ज़्यादा है।`,
      `This amount exceeds your balance of ₹${balance.toLocaleString('en-IN')}.`,
      `Yeh amount aapke balance ₹${balance.toLocaleString('en-IN')} se zyada hai.`,
    )
  }

  const firstInvalidId = Object.keys(errors)[0] ?? null
  return {
    valid: firstInvalidId === null,
    errors,
    firstInvalidId,
    summary: firstInvalidId ? errors[firstInvalidId] : '',
  }
}

export function validateCartCheckout(
  cart: Record<string, number>,
  groceries: Grocery[],
  language: Language,
): ValidationResult {
  const entries = groceries.filter((item) => (cart[item.id] ?? 0) > 0)
  const total = entries.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0)
  if (entries.length === 0 || total <= 0) {
    const err = msg(
      language,
      'ऑर्डर करने से पहले कम से कम एक सामान जोड़ें।',
      'Please add at least one item to your cart before continuing.',
      'Order karne se pehle kam se kam ek item cart me add karein.',
    )
    return { valid: false, errors: { 'shop-cart': err }, firstInvalidId: 'grocery-search', summary: err }
  }
  return { valid: true, errors: {}, firstInvalidId: null, summary: '' }
}

export const UI_TEXT = {
  en: {
    ready: 'Hi! I am Saarthi, your voice & chat assistant. Ask me anything like "I want to go to Mumbai", "pay gas bill", "buy milk", or "send money".',
    completed: 'Great job! Your transaction is successfully completed. Would you like to use another service?',
    notFound: 'I did not quite catch that. Try saying things like "I want to go to Pune", "pay light bill", "buy atta", or "check balance".',
    wrongScreen: 'You clicked the wrong button. Please tap the green Back button to go back.',
    backOnTrack: 'Good, we are back. ',
    wrongSameScreen: 'You clicked the wrong button. ',
    placeholder: 'Ask Saarthi anything...',
    tapSpeak: 'Tap to speak',
    listening: 'Listening... tap to send',
    micUnsupported: 'Microphone is not supported in this browser. Please type your message below.',
    micBlocked: 'Microphone access was blocked. Please allow mic permission or type below.',
    micNoSpeech: 'I could not hear anything clearly. Tap the mic and speak whenever you are ready.',
    starterChips: [
      { label: 'Pay gas bill', query: 'I want to pay gas bill' },
      { label: 'Go to Mumbai', query: 'I want to go to Mumbai' },
      { label: 'Buy milk', query: 'I want to buy milk' },
      { label: 'Send money', query: 'I want to send money' },
    ] as QuickChip[],
  },
  hi: {
    ready: 'नमस्ते! मैं सारथी हूँ, आपका स्मार्ट सहायक। आप कुछ भी पूछ सकते हैं — जैसे "मुझे मुंबई जाना है", "बिजली का बिल भरना है", "दूध लेना है" या "पैसे भेजने हैं"।',
    completed: 'बहुत बढ़िया! आपका काम successfully complete हो गया है। क्या आप कोई और service use करना चाहेंगे?',
    notFound: 'मैं समझ नहीं पाया। आप ऐसे बोल सकते हैं — "मुझे पुणे जाना है", "लाइट का पैसा देना है", "आटा मंगवाना है", या "बैलेंस देखना है"।',
    wrongScreen: 'आपने गलत बटन दबाया है। कृपया वापस जाने के लिए हरे रंग के Back बटन पर क्लिक करें।',
    backOnTrack: 'ठीक है, हम वापस आ गए हैं। ',
    wrongSameScreen: 'आपने गलत बटन दबाया है। ',
    placeholder: 'सारथी से कुछ भी पूछें...',
    tapSpeak: 'बोलने के लिए दबाएं',
    listening: 'सुन रहा हूँ... भेजने के लिए दबाएं',
    micUnsupported: 'इस ब्राउज़र में माइक उपलब्ध नहीं है। आप नीचे लिख सकते हैं।',
    micBlocked: 'माइक की अनुमति नहीं मिली। कृपया अनुमति दें या नीचे लिखें।',
    micNoSpeech: 'मुझे आपकी आवाज़ सुनाई नहीं दी। माइक दबाएं और आराम से बोलें।',
    starterChips: [
      { label: 'गैस बिल भरना है', query: 'मुझे गैस बिल भरना है' },
      { label: 'मुंबई जाना है', query: 'मुझे मुंबई जाना है' },
      { label: 'दूध खरीदना है', query: 'मुझे दूध लेना है' },
      { label: 'पैसे भेजने हैं', query: 'मुझे पैसे भेजने हैं' },
    ] as QuickChip[],
  },
  hinglish: {
    ready: 'Namaste! Main Saarthi hoon, aapka assistant. Aap kuch bhi bol sakte hain — jaise "mujhe mumbai jana hai", "light ka bill bharna hai", "doodh lena hai", ya "paise bhejna hai".',
    completed: 'Bahut badhiya! Aapka kaam successfully complete ho gaya hai. Kya aap koi aur service use karna chahenge?',
    notFound: 'Main samajh nahi paya. Aise bolkar try karein — "mujhe pune jana hai", "gas ka paisa dena hai", "atta mangwana hai", ya "balance check karna hai".',
    wrongScreen: 'Aapne galat button click kiya hai. Wapas jaane ke liye green Back button par click karein.',
    backOnTrack: 'Theek hai, hum wapas aa gaye hain. ',
    wrongSameScreen: 'Aapne galat button click kiya hai. ',
    placeholder: 'Saarthi se kuch bhi poochein...',
    tapSpeak: 'Bolne ke liye dabayein',
    listening: 'Sun raha hoon... bhejne ke liye dabayein',
    micUnsupported: 'Is browser me mic support nahi hai. Aap neeche type kar sakte hain.',
    micBlocked: 'Mic ki permission nahi mili. Permission allow karein ya neeche type karein.',
    micNoSpeech: 'Aawaz saaf nahi aayi. Mic dabakar aaram se bolein.',
    starterChips: [
      { label: 'Gas bill bharna hai', query: 'mujhe gas bill bharna hai' },
      { label: 'Mumbai jana hai', query: 'mujhe mumbai jana hai' },
      { label: 'Doodh lena hai', query: 'mujhe doodh lena hai' },
      { label: 'Paise bhejna hai', query: 'mujhe paise bhejna hai' },
    ] as QuickChip[],
  },
} as const

const KNOWN_CITIES = [
  'mumbai', 'pune', 'delhi', 'new delhi', 'bangalore', 'bengaluru', 'hyderabad',
  'chennai', 'kolkata', 'ahmedabad', 'surat', 'jaipur', 'lucknow', 'nagpur',
  'nashik', 'indore', 'bhopal', 'patna', 'ranchi', 'goa', 'thane', 'kalyan',
  'vadodara', 'chandigarh', 'varanasi', 'kanpur', 'agra', 'thane', 'lonavala',
  'kolhapur', 'solapur', 'aurangabad', 'satara', 'shirdi', 'udaipur', 'jodhpur',
]

const NON_CITY_WORDS = new Set([
  'mujhe', 'mjhe', 'me', 'main', 'hum', 'humein', 'hume', 'i', 'we', 'my',
  'want', 'need', 'have', 'going', 'go', 'travel', 'trip', 'visit', 'reach',
  'ticket', 'tickets', 'train', 'bus', 'rail', 'book', 'booking', 'karna',
  'krna', 'hai', 'hain', 'ho', 'ka', 'ke', 'ki', 'ko', 'se', 'tak', 'to',
  'from', 'for', 'towards', 'aaj', 'kal', 'parso', 'abhi', 'subah', 'shaam',
  'raat', 'wahan', 'kahan', 'idhar', 'udhar', 'bahar', 'ghar', 'office',
  'bill', 'pay', 'bharna', 'dena', 'lena', 'kharidna', 'bhejna', 'paise',
  'please', 'plz', 'pls', 'yaar', 'bhai', 'saarthi', 'jaldi', 'sasta',
  'jane', 'jaane', 'jana', 'jaana', 'nikalna', 'pahunchna', 'chalo', 'chalna',
])

function capitalizeCity(word: string): string {
  return word
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

function extractTravelEntities(rawText: string): { from?: string; to?: string; hasCitySignal: boolean } {
  const clean = rawText.replace(/[?!.,]/g, ' ').replace(/\s+/g, ' ').trim()
  const lower = clean.toLowerCase()

  // 1) Explicit "X to Y" or "X se Y"
  const routeMatch = lower.match(/\b([a-z]{3,})\s+(?:to|se|tak)\s+([a-z]{3,})\b/i)
  if (routeMatch && !NON_CITY_WORDS.has(routeMatch[1]) && !NON_CITY_WORDS.has(routeMatch[2])) {
    return {
      from: capitalizeCity(routeMatch[1]),
      to: capitalizeCity(routeMatch[2]),
      hasCitySignal: true,
    }
  }

  // 2) "<city> jana/jaana/nikalna/pahunchna/chalo/ke liye"
  const destBeforeVerb = lower.match(/\b([a-z]{3,})\s+(?:jana|jaana|jaane|jane|jaunga|jaungi|nikalna|pahunchna|chalo|chalna|ke\s+liye)\b/i)
  if (destBeforeVerb && !NON_CITY_WORDS.has(destBeforeVerb[1])) {
    return { to: capitalizeCity(destBeforeVerb[1]), hasCitySignal: true }
  }

  // 3) "to/towards/visit/reach <city>"
  const destAfterPrep = lower.match(/\b(?:to|towards|visit|reach|for)\s+([a-z]{3,})\b/i)
  if (destAfterPrep && !NON_CITY_WORDS.has(destAfterPrep[1])) {
    return { to: capitalizeCity(destAfterPrep[1]), hasCitySignal: true }
  }

  // 4) Devanagari city names / common Indian cities anywhere in text
  const hindiCities: Array<[RegExp, string]> = [
    [/मुंबई|बंबई/i, 'Mumbai'],
    [/पुणे/i, 'Pune'],
    [/दिल्ली/i, 'Delhi'],
    [/बेंगलुरु|बंगलौर/i, 'Bangalore'],
    [/हैदराबाद/i, 'Hyderabad'],
    [/चेन्नई/i, 'Chennai'],
    [/कोलकाता/i, 'Kolkata'],
    [/जयपुर/i, 'Jaipur'],
    [/लखनऊ/i, 'Lucknow'],
    [/नागपुर/i, 'Nagpur'],
    [/नाशिक/i, 'Nashik'],
    [/गोवा/i, 'Goa'],
    [/सूरत/i, 'Surat'],
    [/अहमदाबाद/i, 'Ahmedabad'],
    [/पटना/i, 'Patna'],
    [/रांची/i, 'Ranchi'],
    [/इंदौर/i, 'Indore'],
    [/भोपाल/i, 'Bhopal'],
  ]
  for (const [pattern, name] of hindiCities) {
    if (pattern.test(rawText)) {
      return { to: name, hasCitySignal: true }
    }
  }

  const foundCities = KNOWN_CITIES.filter((c) => new RegExp(`\\b${c}\\b`, 'i').test(lower))
  if (foundCities.length >= 2) {
    return { from: capitalizeCity(foundCities[0]), to: capitalizeCity(foundCities[1]), hasCitySignal: true }
  }
  if (foundCities.length === 1) {
    return { to: capitalizeCity(foundCities[0]), hasCitySignal: true }
  }

  return { hasCitySignal: false }
}

function detectBillType(text: string): BillType | undefined {
  // Prefer the most explicit utility phrase first. Speech recognition can append
  // words from Saarthi's spoken question, so electricity must win if both terms
  // appear in the same captured transcript.
  if (/electricity|electric\s*city|electric\s*bill|bijli|bijlee|bijalee|\blight\s*bill\b|\bpower\s*bill\b|tata\s*power|बिजली|इलेक्ट्रिसिटी|विद्युत|लाइट/i.test(text)) {
    return 'electricity'
  }
  if (/mobile|phone|sim|prepaid|postpaid|recharge|data\s*pack|net\s*pack|talktime|validity|jio|airtel|\bvi\b|bsnl|मोबाइल|रिचार्ज|फ़ोन|सिम|डेटा/i.test(text)) {
    return 'mobile'
  }
  if (/\bgas\b|city\s*gas|gas\s*bill|cylinder|lpg|png|cng|pipeline|गैस|सिलेंडर|सिटी\s*गैस/i.test(text)) {
    return 'gas'
  }
  return undefined
}

export type ParsedAction =
  | { type: 'reset' }
  | { type: 'help_repeat' }
  | { type: 'change_details' }
  | { type: 'contextual_question'; answer: string }
  | { type: 'fill_consumer'; consumerNumber: string }
  | { type: 'fill_bank'; payee?: string; amount?: string }
  | { type: 'goal'; goal: GoalFlow; replyNote?: string }
  | { type: 'unknown' }

export function parseUserTurn(
  rawText: string,
  screen: State,
  currentGoal: GoalFlow | null,
  language: Language,
): ParsedAction {
  const trimmed = rawText.trim()
  if (!trimmed) return { type: 'unknown' }
  const text = trimmed.toLowerCase()

  if (/^(cancel|stop|reset|clear|exit|quit|band\s*karo|ruko|home|रद्द|बंद|रुक)/i.test(text)) {
    return { type: 'reset' }
  }

  // A wrong selection should trigger recovery guidance, never an automatic navigation.
  const isWrongOption =
    /\b(wrong\s*(option|button|one)|selected\s*the\s*wrong|clicked\s*the\s*wrong|tapped\s*the\s*wrong|made\s*a\s*mistake|undo\s*(that|it)|go\s*back)\b/i.test(text) ||
    /(galat\s*(option|button|select|click|tap|chun|chuna)|maine\s*galat|galti\s*se|wrong\s*option|गलत\s*(विकल्प|बटन|चुन)|गलती\s*से)/i.test(text)

  if (isWrongOption) {
    return { type: 'change_details' }
  }

  // User asking to change details (NEVER automatically overwrite details!)
  const isChangeDetails =
    /\b(change\s*(details|journey|station|city|date|number|mobile)|edit\s*(details|journey)|modify|details\s*change|journey\s*change|badalna|badlo|बदलना|बदलो|डिटेल्स\s*बदल)\b/i.test(text) ||
    /mujhe\s*(journey|details|station|city|date|number)\s*(change|badalna)/i.test(text)

  if (isChangeDetails) {
    return { type: 'change_details' }
  }

  // User asking "previous step par jaana hai" / "back jana hai" / "peeche"
  if (/\b(previous\s*step|go\s*back|wapas\s*jana|peeche\s*jana|wapas\s*chalo|पीछे|वापस)\b/i.test(text)) {
    return { type: 'change_details' }
  }

  // Contextual questions during active transaction: "where to click?", "how to pay?", "where is search button?", "where to enter details?"
  if (/\b(search\s*button\s*kahan|kahan\s*hai\s*search|where\s*is\s*search)\b/i.test(text)) {
    const ans =
      language === 'hi'
        ? 'Search बटन नीचे नीले रंग में है। अपनी डिटेल्स भरने के बाद उस पर क्लिक करें।'
        : language === 'en'
          ? 'The Search button is at the bottom in blue. Tap it after entering your details.'
          : 'Search button neeche blue color me hai. Details enter karne ke baad uspar click karein.'
    return { type: 'contextual_question', answer: ans }
  }

  if (/\b(kahan\s*(bharna|likhna|enter)|where\s*to\s*(enter|fill|type)|ye\s*details\s*kahan)\b/i.test(text)) {
    const ans =
      language === 'hi'
        ? 'सामने दिए गए इनपुट बॉक्स में जानकारी दर्ज करें। आप बोलकर भी बता सकते हैं।'
        : language === 'en'
          ? 'Enter the information in the highlighted input box on your screen, or tell me by voice.'
          : 'Screen par diye gaye box me information enter karein, ya bolkar batayein.'
    return { type: 'contextual_question', answer: ans }
  }

  if (/\b(payment\s*kaise|how\s*to\s*pay|pay\s*kaise)\b/i.test(text)) {
    const ans =
      language === 'hi'
        ? 'आप UPI, कार्ड या नेट बैंकिंग से भुगतान कर सकते हैं। स्क्रीन पर दिए गए बटन पर क्लिक करें।'
        : language === 'en'
          ? 'You can pay using UPI, Card, or Net banking. Select your preferred method on the screen.'
          : 'Aap UPI, Card ya Net banking se pay kar sakte hain. Screen par diya gaya method chunein.'
    return { type: 'contextual_question', answer: ans }
  }

  // Contextual short confirmations / "what should I do next?" in English, Hindi, Hinglish
  const isHelpOrNextQuery =
    /^(ok|okay|haan|ha|yes|ji|theek|thik|sahi|next|aage|batao|samajh\s*gaya|हाँ|हां|ठीक|आगे|बताओ)$/i.test(text) ||
    /\b(what\s*(to|should\s*i)\s*do|what\s*next|now\s*what|what\s*now|which\s*button|where\s*(to|should\s*i)\s*(click|tap|press)|i\s*am\s*stuck|stuck|help\s*me|guide\s*me|repeat|say\s*again|explain\s*again)\b/i.test(text) ||
    /\b(ab\s*kya|aage\s*kya|kya\s*(karu|karun|kare|karein|karna|karna\s*chahiye|karna\s*hai|dabau|dabaun|dabana|click)|kahan\s*(click|dabau|dabaun)|kaha\s*(click|dabau|dabaun)|kaun\s*sa\s*button|samajh\s*(nahi|nai)|madad|phir\s*se|dobara|ek\s*baar\s*phir|samjhao|bataiye)\b/i.test(text) ||
    /(अब\s*क्या|आगे\s*क्या|क्या\s*(करूं|करूँ|करें|करे|करना|करना\s*चाहिए|दबाऊं|दबाऊँ|दबाना)|कहाँ\s*(क्लिक|दबाऊं|दबाऊँ)|कौन\s*सा\s*बटन|समझ\s*नहीं|मदद|फिर\s*से|दोबारा|समझाइए|समझाओ)/i.test(text)

  if (isHelpOrNextQuery) {
    return { type: 'help_repeat' }
  }

  // Contextual numeric entry when inside bill consumer number step
  if (currentGoal?.kind === 'bill' && screen === 'ELECTRICITY') {
    const numMatch = text.match(/\b(\d{6,12})\b/)
    if (numMatch) {
      return { type: 'fill_consumer', consumerNumber: numMatch[1] }
    }
  }

  // Correct a destination naturally during an active travel flow.
  // Keep the chosen mode and starting city; only update the destination the user corrected.
  if (currentGoal?.kind === 'travel') {
    const soundsLikeCorrection = /\b(nahi|nahin|actually|instead|change|rather|not\s*this|no)\b|नहीं|असल में|बदल/i.test(text)
    if (soundsLikeCorrection) {
      const correctedRoute = extractTravelEntities(trimmed)
      if (correctedRoute.hasCitySignal && correctedRoute.to) {
        return {
          type: 'goal',
          goal: { ...currentGoal, to: correctedRoute.to },
          replyNote: language === 'en'
            ? `Got it. I have changed the destination to ${correctedRoute.to}. `
            : language === 'hi'
              ? `समझ गया। मंज़िल ${correctedRoute.to} कर दी है। `
              : `Samajh gaya. Destination ${correctedRoute.to} kar di hai. `,
        }
      }
    }
  }

  // Contextual travel mode selection when on TRAVEL screen (assistant asked "Train ya Bus?")
  if (currentGoal?.kind === 'travel' && screen === 'TRAVEL') {
    const mentionsTrain = /\btrain\b|railway|\brail\b|deccan|intercity|rajdhani|shatabdi|ट्रेन|रेल/i.test(text)
    const mentionsBus = /\bbus\b|buses|shivneri|volvo|sleeper|बस/i.test(text)
    if (mentionsTrain && !mentionsBus) {
      return { type: 'goal', goal: { ...currentGoal, travelMode: 'train' } }
    }
    if (mentionsBus && !mentionsTrain) {
      return { type: 'goal', goal: { ...currentGoal, travelMode: 'bus' } }
    }
    // Unclear answer while waiting for Bus/Train choice — re-ask without restarting
    if (!currentGoal.travelMode) {
      return { type: 'help_repeat' }
    }
  }

  // Contextual bill type selection when on BILL_PAYMENT screen (assistant asked "which bill?")
  if (currentGoal?.kind === 'bill' && screen === 'BILL_PAYMENT') {
    const detectedBill = detectBillType(text)
    if (detectedBill) {
      return { type: 'goal', goal: { ...currentGoal, billType: detectedBill } }
    }
    // Unclear answer while waiting for bill type — re-ask without restarting
    if (!currentGoal.billType) {
      return { type: 'help_repeat' }
    }
  }

  // Contextual payment method selection when on AMOUNT screen (UPI / Card / Net banking)
  if (currentGoal?.kind === 'bill' && screen === 'AMOUNT') {
    if (/\bupi\b|gpay|phonepe|paytm|bhim|यूपीआई/i.test(text)) {
      return { type: 'goal', goal: { ...currentGoal, paymentMethod: 'upi' } }
    }
    if (/\bcard\b|credit|debit|visa|mastercard|rupay|कार्ड/i.test(text)) {
      return { type: 'goal', goal: { ...currentGoal, paymentMethod: 'card' } }
    }
    if (/net\s*bank|netbanking|banking|नेट\s*बैंकिंग/i.test(text)) {
      return { type: 'goal', goal: { ...currentGoal, paymentMethod: 'netbanking' } }
    }
    if (!currentGoal.paymentMethod) {
      return { type: 'help_repeat' }
    }
  }

  // Contextual ride selection when on TRAVEL_RESULTS
  if (currentGoal?.kind === 'travel' && screen === 'TRAVEL_RESULTS') {
    // "pehla" / "first" / cheapest
    if (/sasta|cheap|lowest|pehla|pehle|first|1st|\bek\b|पहला|सस्ता/i.test(text)) {
      return { type: 'goal', goal: { ...currentGoal, rideIndex: 0 } }
    }
    if (/second|doosra|doosre|2nd|दूसरा/i.test(text) || /intercity|express\s*non/i.test(text)) {
      return { type: 'goal', goal: { ...currentGoal, rideIndex: 1 } }
    }
    if (/third|teesra|teesre|3rd|night|evening|तीसरा/i.test(text)) {
      return { type: 'goal', goal: { ...currentGoal, rideIndex: 2 } }
    }
    // Match by ride name keywords
    const rideNames = currentGoal.travelMode === 'bus'
      ? [/shivneri|ac\s*bus/i, /express|non.ac/i, /sleeper|night/i]
      : [/deccan/i, /intercity|superfast/i, /passenger|evening/i]
    for (let i = 0; i < rideNames.length; i++) {
      if (rideNames[i].test(text)) return { type: 'goal', goal: { ...currentGoal, rideIndex: i } }
    }
  }

  // Contextual city-only reply during travel search
  if (currentGoal?.kind === 'travel' && screen === 'TRAVEL_SEARCH' && trimmed.split(/\s+/).length <= 3) {
    const route = extractTravelEntities(trimmed)
    const singleWord = text.replace(/[^a-z]/g, '')
    if (route.to || route.from) {
      return { type: 'goal', goal: { ...currentGoal, ...route } }
    }
    if (singleWord.length >= 3 && !NON_CITY_WORDS.has(singleWord) && !/\b(train|bus)\b/i.test(singleWord)) {
      return { type: 'goal', goal: { ...currentGoal, to: capitalizeCity(singleWord) } }
    }
  }

  // Contextual bank payee/amount reply during BANK_SEND
  if (currentGoal?.kind === 'bank' && screen === 'BANK_SEND') {
    const upi = text.match(/([a-z0-9._-]+@[a-z]+)/i)?.[1]
    const phone = text.match(/\b([6-9]\d{9})\b/)?.[1]
    const amt = text.replace(/\b[6-9]\d{9}\b/g, '').match(/\b(\d{1,6})\b/)?.[1]
    if (upi || phone || amt) {
      return { type: 'fill_bank', payee: upi ?? phone, amount: amt }
    }
  }

  // ─── Semantic Scoring across the 4 Domains ───
  const groceryMatch = GROCERIES.find((item) => item.keywords.test(text))
  const billType = detectBillType(text)
  const travelEntities = extractTravelEntities(trimmed)
  const isTrain = /\btrain\b|railway|\brail\b|deccan|intercity|ट्रेन|रेल/i.test(text)
  const isBus = /\bbus\b|buses|shivneri|sleeper|बस/i.test(text)

  let travelScore = 0
  if (isTrain || isBus) travelScore += 4
  if (/ticket|travel|journey|trip|tour|visit|yatra|safar|ghumne|ghoomne|commute|station|stand|टिकट|यात्रा|सफर/i.test(text)) travelScore += 4
  if (/jana|jaana|jaane|jane|jaunga|jaungi|nikalna|pahunchna|chalo|chalna|going\s*to|\bgo\s+to\b|reach|जाना|जाने|निकलना|पहुंचना|चलना/i.test(text)) travelScore += 3
  if (travelEntities.hasCitySignal) travelScore += 3

  let billScore = 0
  if (billType) billScore += 5
  if (/\bbill\b|bills|utility|dues|pending|kharcha|bhugtan|बिल|भुगतान/i.test(text)) billScore += 4
  if (/bharna|bhar|jama|chuka|chukana|payment|\bpay\b|भरना|जमा|पेमेंट/i.test(text) && !/bhej|transfer|dost|mummy|papa|bhai|friend|send/i.test(text)) {
    billScore += 2
  }

  let shopScore = 0
  if (groceryMatch) shopScore += 6
  if (/grocery|groceries|shop|shopping|ration|rasoi|kitchen|saman|saaman|sabzi|subzi|khatam|kharid|khareed|mangwa|bazaar|किराना|शॉपिंग|खरीद|सामान|राशन|रसोई|खत्म|मंगवा/i.test(text)) {
    shopScore += 4
  }
  if (/\border\b|lena\s*hai|chahiye|लेना|चाहिए/i.test(text) && (groceryMatch || /saman|khana|ghar/i.test(text))) {
    shopScore += 2
  }

  let bankScore = 0
  const isBalanceIntent = /balance|kitna\s*paisa|kitne\s*paise|kitna\s*bacha|baki|बैलेंस|कितने\s*पैसे|बचे/i.test(text)
  if (isBalanceIntent) bankScore += 6
  // Accept common Hinglish spellings and speech-to-text variations for sending money.
  // For example: "paise bhejne hai", "paise behne hai", "paisa bhejna hai".
  if (/send\s*money|money\s*(send|transfer)|transfer|paise\s*(?:bhej\w*|behne|bejne)|paisa\s*(?:bhej\w*|behne|bejne)|rupaye\s*(?:bhej\w*|behne|bejne)|rupees|bhejna|bhejne|bhejo|\bbank\b|khata|खाता|बैंक|पैसे\s*(?:भेज\w*|भेजने)|भेजने|ट्रांसफर/i.test(text)) {
    bankScore += 5
  }
  if (/\b[a-z0-9._-]+@[a-z]+\b/i.test(text) || /\b[6-9]\d{9}\b/.test(text)) bankScore += 4

  // Boost contextual active goal on short follow-ups
  if (currentGoal?.kind === 'travel' && (isTrain || isBus)) travelScore += 3
  if (currentGoal?.kind === 'bill' && billType) billScore += 3
  if (currentGoal?.kind === 'shopping' && groceryMatch) shopScore += 3

  const scores = [
    { kind: 'travel' as const, score: travelScore },
    { kind: 'bill' as const, score: billScore },
    { kind: 'shopping' as const, score: shopScore },
    { kind: 'bank' as const, score: bankScore },
  ].sort((a, b) => b.score - a.score)

  const winner = scores[0]
  if (winner.score < 3) {
    return { type: 'unknown' }
  }

  if (winner.kind === 'travel') {
    const mode = isTrain ? 'train' : isBus ? 'bus' : (currentGoal?.kind === 'travel' ? currentGoal.travelMode : undefined)
    const goal: GoalFlow = {
      kind: 'travel',
      travelMode: mode,
      from: travelEntities.from,
      to: travelEntities.to,
    }
    const destText = travelEntities.to
      ? language === 'hi'
        ? `समझ गया, आपको ${travelEntities.to} जाना है! `
        : language === 'en'
          ? `Got it, you want to travel to ${travelEntities.to}! `
          : `Samajh gaya, aapko ${travelEntities.to} jaana hai! `
      : undefined
    return { type: 'goal', goal, replyNote: destText }
  }

  if (winner.kind === 'bill') {
    return {
      type: 'goal',
      goal: {
        kind: 'bill',
        billType: billType ?? (currentGoal?.kind === 'bill' ? currentGoal.billType : undefined),
      },
    }
  }

  if (winner.kind === 'shopping') {
    return {
      type: 'goal',
      goal: {
        kind: 'shopping',
        itemId: groceryMatch?.id,
        itemName: groceryMatch?.name,
      },
    }
  }

  // Bank
  const upi = text.match(/([a-z0-9._-]+@[a-z]+)/i)?.[1]
  const phone = text.match(/\b([6-9]\d{9})\b/)?.[1]
  const amt = text.replace(/\b[6-9]\d{9}\b/g, '').match(/\b(\d{1,6})\b/)?.[1]
  return {
    type: 'goal',
    goal: {
      kind: 'bank',
      action: isBalanceIntent ? 'balance' : 'send',
      payee: upi ?? phone,
      amount: amt,
    },
  }
}

export function inferGoalFromScreen(screen: State): GoalFlow | null {
  if (screen.startsWith('TRAVEL')) return { kind: 'travel' }
  if (
    screen === 'BILL_PAYMENT' ||
    screen === 'ELECTRICITY' ||
    screen === 'CONSUMER' ||
    screen === 'AMOUNT' ||
    screen === 'METHOD' ||
    screen === 'CONFIRM' ||
    screen === 'SUCCESS'
  ) {
    return { kind: 'bill' }
  }
  if (screen.startsWith('SHOP')) return { kind: 'shopping' }
  if (screen.startsWith('BANK')) return { kind: 'bank', action: 'send' }
  return null
}

export function backButtonIdForScreen(screen: State): string {
  if (screen === 'CONFIRM' || screen === 'TRAVEL_CONFIRM' || screen === 'SHOP_CONFIRM' || screen === 'BANK_CONFIRM') {
    return 'confirm-cancel-btn'
  }
  if (screen === 'HOME') return 'topbar-back-btn'
  return 'page-back-btn'
}

export function getGuidance(
  screen: State,
  goal: GoalFlow | null,
  language: Language,
  opts: {
    billType: BillType
    consumerNumber: string
    selectedPlanId?: string | null
    travelMode: 'train' | 'bus' | null
    fromCity: string
    toCity: string
    travelDate: string
    groceryQuery: string
    filteredItems: Grocery[]
    cart: Record<string, number>
    cartCount: number
    payee: string
    sendAmount: string
    canSend: boolean
    focusedFieldId: string | null
    rides?: Ride[]
  },
): Guidance {
  if (!goal) {
    return {
      isWrongScreen: false,
      stepKey: 'IDLE',
      highlightIds: [],
      allowedClickIds: [],
      text: UI_TEXT[language].ready,
      chips: [...UI_TEXT[language].starterChips],
    }
  }

  const pick = (hi: string, en: string, hinglish: string) =>
    language === 'hi' ? hi : language === 'en' ? en : hinglish

  if (goal.kind === 'bill') {
    const validScreens: State[] = ['HOME', 'BILL_PAYMENT', 'ELECTRICITY', 'CONSUMER', 'AMOUNT', 'METHOD', 'CONFIRM', 'SUCCESS']
    const wrongBranch =
      !validScreens.includes(screen) ||
      (['ELECTRICITY', 'CONSUMER', 'AMOUNT', 'METHOD', 'CONFIRM', 'SUCCESS'].includes(screen) &&
        goal.billType !== undefined &&
        opts.billType !== goal.billType)

    if (wrongBranch) {
      return {
        isWrongScreen: true,
        stepKey: `WRONG:${screen}`,
        highlightIds: [backButtonIdForScreen(screen)],
        allowedClickIds: [backButtonIdForScreen(screen), 'topbar-back-btn'],
        text: UI_TEXT[language].wrongScreen,
      }
    }

    if (screen === 'HOME') {
      return {
        isWrongScreen: false,
        stepKey: 'BILL:HOME',
        highlightIds: ['bill-payments'],
        allowedClickIds: ['bill-payments'],
        text: pick(
          'बिल भरने के लिए हरे रंग के Bill Payments बटन पर क्लिक करें।',
          'Tap the green Bill Payments button to pay your bill.',
          'Bill bharne ke liye green Bill Payments button par click karein.',
        ),
      }
    }

    if (screen === 'BILL_PAYMENT') {
      if (goal.billType) {
        const b = BILLS[goal.billType]
        const id = goal.billType === 'electricity' ? 'electricity-service' : goal.billType === 'gas' ? 'gas-service' : 'mobile-recharge'
        return {
          isWrongScreen: false,
          stepKey: `BILL:SELECT:${goal.billType}`,
          highlightIds: [id],
          allowedClickIds: [id, 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            `अब हरे रंग के ${b.titleHi} बटन पर क्लिक करें।`,
            `Tap the green ${b.title} button.`,
            `Ab green ${b.title} (${b.provider}) button par click karein.`,
          ),
        }
      }
      return {
        isWrongScreen: false,
        stepKey: 'BILL:SELECT:ANY',
        highlightIds: [],
        allowedClickIds: ['electricity-service', 'gas-service', 'mobile-recharge', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'आप कौन सा बिल भरना चाहेंगे? Electricity bill, Gas bill या Mobile Recharge?',
          'Which bill would you like to pay? Electricity bill, Gas bill, or Mobile Recharge?',
          'Aap konsa bill bharna chahenge? Electricity bill, Gas bill ya Mobile Recharge?',
        ),
        chips: [
          { label: 'Electricity', query: 'electricity bill' },
          { label: 'City Gas', query: 'gas bill' },
          { label: 'Mobile recharge', query: 'mobile recharge' },
        ],
      }
    }

    const activeBill = BILLS[opts.billType]
    if (screen === 'ELECTRICITY') {
      const needsNumber = opts.consumerNumber.trim().length === 0 || opts.focusedFieldId === 'consumer-input'
      if (needsNumber) {
        return {
          isWrongScreen: false,
          stepKey: `BILL:NUM:${opts.billType}`,
          highlightIds: ['consumer-input'],
          allowedClickIds: ['consumer-input', 'mobile-plans', 'fetch-bill-btn', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            `हरे बॉक्स में अपना ${activeBill.numberLabelHi} डालें (या मुझे नंबर बताएं)।`,
            `Enter your ${activeBill.numberLabel} in the green box (or tell me the number).`,
            `Green box me apna ${activeBill.numberLabel} daalein (ya mujhe number batayein).`,
          ),
        }
      }
      if (opts.billType === 'mobile' && !opts.selectedPlanId) {
        return {
          isWrongScreen: false,
          stepKey: 'BILL:PLAN:mobile',
          highlightIds: [],
          allowedClickIds: ['consumer-input', 'mobile-plans', 'plan-199', 'plan-299', 'plan-666', 'fetch-bill-btn', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            'अब नीचे दिए गए रिचार्ज प्लान में से कोई एक प्लान चुनें।',
            'Now choose a recharge plan from the options below.',
            'Ab neeche diye gaye recharge plans me se koi ek plan chunein.',
          ),
        }
      }
      return {
        isWrongScreen: false,
        stepKey: `BILL:FETCH:${opts.billType}`,
        highlightIds: ['fetch-bill-btn'],
        allowedClickIds: ['consumer-input', 'mobile-plans', 'plan-199', 'plan-299', 'plan-666', 'fetch-bill-btn', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          `बहुत बढ़िया! अब हरे रंग के ${activeBill.fetchLabel} बटन पर क्लिक करें।`,
          `Great! Now tap the green ${activeBill.fetchLabel} button.`,
          `Bahut badhiya! Ab green ${activeBill.fetchLabel} button par click karein.`,
        ),
      }
    }

    if (screen === 'CONSUMER') {
      return {
        isWrongScreen: false,
        stepKey: 'BILL:CONSUMER',
        highlightIds: ['continue-consumer'],
        allowedClickIds: ['continue-consumer', 'consumer-input', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'बिल राशि दिख रही है। आगे बढ़ने के लिए हरे Continue बटन पर क्लिक करें।',
          'Your bill amount is ready. Tap the green Continue button.',
          'Bill amount dikh raha hai. Aage badhne ke liye green Continue button par click karein.',
        ),
      }
    }

    if (screen === 'AMOUNT') {
      if (goal.paymentMethod) {
        const methodId =
          goal.paymentMethod === 'upi'
            ? 'upi-method'
            : goal.paymentMethod === 'card'
              ? 'card-method'
              : 'netbanking-method'
        const methodName =
          goal.paymentMethod === 'upi' ? 'UPI' : goal.paymentMethod === 'card' ? 'Credit or debit card' : 'Net banking'
        return {
          isWrongScreen: false,
          stepKey: `BILL:AMOUNT:${goal.paymentMethod}`,
          highlightIds: [methodId],
          allowedClickIds: [methodId, 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            `अब हरे रंग के ${methodName} बटन पर क्लिक करें।`,
            `Tap the green ${methodName} button.`,
            `Ab green ${methodName} button par click karein.`,
          ),
        }
      }
      return {
        isWrongScreen: false,
        stepKey: 'BILL:AMOUNT:ANY',
        highlightIds: [],
        allowedClickIds: ['upi-method', 'card-method', 'netbanking-method', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'आप किस तरीके से भुगतान करना चाहेंगे? UPI, Card या Net banking में से एक चुनें या बोलें।',
          'How would you like to pay? Choose or say UPI, Card, or Net banking.',
          'Aap kis tarah payment karna chahenge? UPI, Card ya Net banking me se ek chunein ya bolein.',
        ),
        chips: [
          { label: 'UPI', query: 'upi' },
          { label: 'Card', query: 'card' },
          { label: 'Net banking', query: 'net banking' },
        ],
      }
    }

    if (screen === 'METHOD') {
      return {
        isWrongScreen: false,
        stepKey: 'BILL:METHOD',
        highlightIds: ['review-pay'],
        allowedClickIds: ['review-pay', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'जानकारी देखें और हरे Continue to payment बटन पर क्लिक करें।',
          'Check the details and tap the green Continue to payment button.',
          'Details check karein aur green Continue to payment button par click karein.',
        ),
      }
    }

    if (screen === 'CONFIRM') {
      return {
        isWrongScreen: false,
        stepKey: 'BILL:CONFIRM',
        highlightIds: ['confirm-payment'],
        allowedClickIds: ['confirm-payment', 'confirm-cancel-btn', 'topbar-back-btn'],
        text: pick(
          'पुष्टि करने के लिए हरे Confirm & pay बटन पर क्लिक करें।',
          'Confirm only if you started this payment. Tap the green Confirm & pay button.',
          'Agar aapne hi yeh payment shuru kiya hai, toh green Confirm & pay button par click karein.',
        ),
      }
    }

    return {
      isWrongScreen: false,
      stepKey: 'BILL:SUCCESS',
      highlightIds: ['success-close'],
      allowedClickIds: ['success-close', 'topbar-back-btn'],
      text: pick(
        'आपका बिल भुगतान पूरा हो गया! समाप्त करने के लिए हरे Done बटन पर क्लिक करें।',
        'Your bill payment is complete! Tap the green Done button.',
        'Aapka bill pay ho gaya hai! Finish karne ke liye green Done button par click karein.',
      ),
    }
  }

  if (goal.kind === 'travel') {
    const validScreens: State[] = ['HOME', 'TRAVEL', 'TRAVEL_SEARCH', 'TRAVEL_RESULTS', 'TRAVEL_CONFIRM', 'TRAVEL_SUCCESS']
    const wrongBranch =
      !validScreens.includes(screen) ||
      (['TRAVEL_SEARCH', 'TRAVEL_RESULTS', 'TRAVEL_CONFIRM', 'TRAVEL_SUCCESS'].includes(screen) &&
        goal.travelMode !== undefined &&
        opts.travelMode !== goal.travelMode)

    if (wrongBranch) {
      return {
        isWrongScreen: true,
        stepKey: `WRONG:${screen}`,
        highlightIds: [backButtonIdForScreen(screen)],
        allowedClickIds: [backButtonIdForScreen(screen), 'topbar-back-btn'],
        text: UI_TEXT[language].wrongScreen,
      }
    }

    if (screen === 'HOME') {
      return {
        isWrongScreen: false,
        stepKey: 'TRAVEL:HOME',
        highlightIds: ['travel-service'],
        allowedClickIds: ['travel-service'],
        text: pick(
          'यात्रा और टिकट बुकिंग के लिए हरे Travel बटन पर क्लिक करें।',
          'Tap the green Travel button to plan your trip.',
          'Safar ya ticket booking ke liye green Travel button par click karein.',
        ),
      }
    }

    if (screen === 'TRAVEL') {
      if (goal.travelMode) {
        const id = goal.travelMode === 'train' ? 'train-option' : 'bus-option'
        const label = goal.travelMode === 'train' ? 'Train' : 'Bus'
        return {
          isWrongScreen: false,
          stepKey: `TRAVEL:MODE:${goal.travelMode}`,
          highlightIds: [id],
          allowedClickIds: [id, 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            `अब हरे रंग के ${label} बटन पर क्लिक करें।`,
            `Tap the green ${label} button.`,
            `Ab green ${label} button par click karein.`,
          ),
        }
      }
      return {
        isWrongScreen: false,
        stepKey: 'TRAVEL:MODE:ANY',
        highlightIds: [],
        allowedClickIds: ['train-option', 'bus-option', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'आप Bus से जाना चाहेंगे या Train से? बोलकर बताएं या नीचे से चुनें।',
          'Would you like to go by Bus or Train? Tell me or tap one below.',
          'Aap Bus se jaana chahenge ya Train se? Bolkar batayein ya neeche se chunein.',
        ),
        chips: [
          { label: 'Train', query: 'train' },
          { label: 'Bus', query: 'bus' },
        ],
      }
    }

    if (screen === 'TRAVEL_SEARCH') {
      const needFrom = opts.fromCity.trim().length < 2 || opts.focusedFieldId === 'from-input'
      const needTo = !needFrom && (opts.toCity.trim().length < 2 || opts.toCity.trim().toLowerCase() === opts.fromCity.trim().toLowerCase() || opts.focusedFieldId === 'to-input')
      const needDate = !needFrom && !needTo && (!opts.travelDate.trim() || opts.focusedFieldId === 'travel-date-input')
      if (needFrom) {
        return {
          isWrongScreen: false,
          stepKey: 'TRAVEL:FROM',
          highlightIds: ['from-input'],
          allowedClickIds: ['from-input', 'to-input', 'travel-date-input', 'travel-search-btn', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            'हरे From बॉक्स में लिखें कि आप कहाँ से यात्रा शुरू करेंगे।',
            'Enter your starting place in the green From box.',
            'Green From box me likhein ki aapko kahan se jaana hai.',
          ),
        }
      }
      if (needTo) {
        return {
          isWrongScreen: false,
          stepKey: 'TRAVEL:TO',
          highlightIds: ['to-input'],
          allowedClickIds: ['from-input', 'to-input', 'travel-date-input', 'travel-search-btn', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            'अब हरे To बॉक्स में अपनी मंज़िल (जहाँ जाना है) लिखें।',
            'Now enter your destination in the green To box.',
            'Ab green To box me apni destination (jahan jaana hai) likhein.',
          ),
        }
      }
      if (needDate) {
        return {
          isWrongScreen: false,
          stepKey: 'TRAVEL:DATE',
          highlightIds: ['travel-date-input'],
          allowedClickIds: ['from-input', 'to-input', 'travel-date-input', 'travel-search-btn', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            'अब हरे Date बॉक्स में यात्रा की तारीख चुनें।',
            'Now select your travel date in the green Date box.',
            'Ab green Date box me safar ki tareekh chunein.',
          ),
        }
      }
      return {
        isWrongScreen: false,
        stepKey: 'TRAVEL:SEARCH',
        highlightIds: ['travel-search-btn'],
        allowedClickIds: ['from-input', 'to-input', 'travel-date-input', 'travel-search-btn', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'सब तैयार है! अब हरे Search बटन पर क्लिक करें।',
          'All set! Now tap the green Search button.',
          'Sab ready hai! Ab green Search button par click karein.',
        ),
      }
    }

    if (screen === 'TRAVEL_RESULTS') {
      const rideList = opts.rides ?? (goal.travelMode === 'bus' ? BUSES : TRAINS)
      const mode = goal.travelMode === 'bus' ? (language === 'hi' ? 'बस' : 'bus') : (language === 'hi' ? 'ट्रेन' : 'train')

      // If user has already chosen a specific ride via voice, highlight it
      if (goal.rideIndex !== undefined && goal.rideIndex !== null) {
        const targetIdx = goal.rideIndex
        const targetId = targetIdx === 0 ? 'first-result-book' : `ride-book-${targetIdx}`
        const chosen = rideList[targetIdx]
        return {
          isWrongScreen: false,
          stepKey: `TRAVEL:RESULTS:${targetIdx}`,
          highlightIds: [targetId],
          allowedClickIds: ['first-result-book', 'ride-book-1', 'ride-book-2', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            `${chosen?.name ?? 'यह विकल्प'} के सामने हरे Book बटन पर क्लिक करें।`,
            `Tap the green Book button next to ${chosen?.name ?? 'your chosen option'}.`,
            `${chosen?.name ?? 'Is option'} ke saamne green Book button par click karein.`,
          ),
        }
      }

      // No ride chosen yet — ask user which one, list options
      const optionLines = rideList.map((r, i) => {
        const num = language === 'hi' ? ['पहला', 'दूसरा', 'तीसरा'][i] ?? `${i + 1}वाँ` : ['First', 'Second', 'Third'][i] ?? `${i + 1}th`
        return `${num}: ${r.name} — ₹${r.fare}`
      }).join(', ')

      return {
        isWrongScreen: false,
        stepKey: 'TRAVEL:RESULTS:CHOOSE',
        highlightIds: [],
        allowedClickIds: ['first-result-book', 'ride-book-1', 'ride-book-2', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          `कौन सी ${mode} चुनेंगे? बोलें — ${optionLines}। या सीधे Book बटन दबाएं।`,
          `Which ${mode} would you like? Say — ${optionLines}. Or tap a Book button directly.`,
          `Kaun si ${mode} chahiye? Bolein — ${optionLines}. Ya seedha Book button dabayein.`,
        ),
        chips: rideList.map((r, i) => ({
          label: r.name,
          query: i === 0 ? 'pehla' : i === 1 ? 'second' : 'third',
        })),
      }
    }

    if (screen === 'TRAVEL_CONFIRM') {
      return {
        isWrongScreen: false,
        stepKey: 'TRAVEL:CONFIRM',
        highlightIds: ['travel-confirm'],
        allowedClickIds: ['travel-confirm', 'confirm-cancel-btn', 'topbar-back-btn'],
        text: pick(
          'टिकट की जानकारी देखें और हरे Confirm & pay बटन पर क्लिक करें।',
          'Check your ticket details and tap the green Confirm & pay button.',
          'Ticket details check karein aur green Confirm & pay button par click karein.',
        ),
      }
    }

    return {
      isWrongScreen: false,
      stepKey: 'TRAVEL:SUCCESS',
      highlightIds: ['success-close'],
      allowedClickIds: ['success-close', 'topbar-back-btn'],
      text: pick(
        'आपका टिकट बुक हो गया! समाप्त करने के लिए हरे Done बटन पर क्लिक करें।',
        'Your ticket is booked! Tap the green Done button to finish.',
        'Aapka ticket book ho gaya hai! Finish karne ke liye green Done button par click karein.',
      ),
    }
  }

  if (goal.kind === 'shopping') {
    const validScreens: State[] = ['HOME', 'SHOPPING', 'SHOP_CONFIRM', 'SHOP_SUCCESS']
    if (!validScreens.includes(screen)) {
      return {
        isWrongScreen: true,
        stepKey: `WRONG:${screen}`,
        highlightIds: [backButtonIdForScreen(screen)],
        allowedClickIds: [backButtonIdForScreen(screen), 'topbar-back-btn'],
        text: UI_TEXT[language].wrongScreen,
      }
    }

    if (screen === 'HOME') {
      return {
        isWrongScreen: false,
        stepKey: 'SHOP:HOME',
        highlightIds: ['shopping-service'],
        allowedClickIds: ['shopping-service'],
        text: pick(
          'सामान खरीदने के लिए हरे रंग के Shopping बटन पर क्लिक करें।',
          'Tap the green Shopping button to buy groceries.',
          'Grocery lene ke liye green Shopping button par click karein.',
        ),
      }
    }

    if (screen === 'SHOPPING') {
      const allOrderIds = opts.filteredItems.map((i) => `order-item-${i.id}`)
      if (goal.itemId) {
        const itemQty = opts.cart[goal.itemId] ?? 0
        if (itemQty === 0) {
          const targetBtnId = `order-item-${goal.itemId}`
          return {
            isWrongScreen: false,
            stepKey: `SHOP:ITEM:${goal.itemId}`,
            highlightIds: [targetBtnId],
            allowedClickIds: [targetBtnId, ...allOrderIds, 'grocery-search', 'grocery-search-input', 'shop-confirm-order-btn', 'page-back-btn', 'topbar-back-btn'],
            text: pick(
              `${goal.itemName} के सामने हरे रंग के Add बटन पर क्लिक करें।`,
              `Tap the green Add button next to ${goal.itemName}.`,
              `${goal.itemName} ke saamne green Add button par click karein.`,
            ),
          }
        }
        return {
          isWrongScreen: false,
          stepKey: `SHOP:ADDED:${goal.itemId}:${opts.cartCount}`,
          highlightIds: ['shop-confirm-order-btn'],
          allowedClickIds: ['shop-confirm-order-btn', ...allOrderIds, 'grocery-search', 'grocery-search-input', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            `${goal.itemName} जुड़ गया! आप और सामान जोड़ सकते हैं या हरे Confirm order बटन पर क्लिक करें।`,
            `${goal.itemName} is added! You can add more items or tap the green Confirm order button.`,
            `${goal.itemName} add ho gaya! Aap aur items add kar sakte hain ya green Confirm order button par click karein.`,
          ),
        }
      }

      if (opts.cartCount > 0) {
        return {
          isWrongScreen: false,
          stepKey: `SHOP:CART:${opts.cartCount}`,
          highlightIds: ['shop-confirm-order-btn'],
          allowedClickIds: ['shop-confirm-order-btn', ...allOrderIds, 'grocery-search', 'grocery-search-input', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            `आपने ${opts.cartCount} सामान चुने हैं। और सामान जोड़ें या हरे Confirm order बटन पर क्लिक करें।`,
            `You selected ${opts.cartCount} item(s). Add more items or tap the green Confirm order button.`,
            `Aapne ${opts.cartCount} item select kiye hain. Aur add karein ya green Confirm order button par click karein.`,
          ),
        }
      }

      if (opts.groceryQuery.trim().length > 0 && opts.filteredItems.length > 0) {
        const first = opts.filteredItems[0]
        return {
          isWrongScreen: false,
          stepKey: `SHOP:FILTERED:${first.id}`,
          highlightIds: [`order-item-${first.id}`],
          allowedClickIds: [...allOrderIds, 'grocery-search', 'grocery-search-input', 'page-back-btn', 'topbar-back-btn'],
          text: pick(
            `${first.name} के लिए हरे Add बटन पर क्लिक करें।`,
            `Tap the green Add button for ${first.name}.`,
            `${first.name} lene ke liye green Add button par click karein.`,
          ),
        }
      }
      return {
        isWrongScreen: false,
        stepKey: 'SHOP:PICK',
        highlightIds: ['grocery-search'],
        allowedClickIds: [...allOrderIds, 'grocery-search', 'grocery-search-input', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'हरे Search बॉक्स में सामान खोजें, या किसी भी सामान के Add बटन पर क्लिक करें। आप कई सामान चुन सकते हैं।',
          'Search in the green box, or tap Add on any items below. You can select multiple items.',
          'Green Search box me item search karein, ya neeche kisi bhi item ke Add button par click karein. Aap ek saath kai items chun sakte hain.',
        ),
        chips: [
          { label: 'Milk', query: 'milk' },
          { label: 'Rice', query: 'rice' },
          { label: 'Atta', query: 'atta' },
        ],
      }
    }

    if (screen === 'SHOP_CONFIRM') {
      return {
        isWrongScreen: false,
        stepKey: 'SHOP:CONFIRM',
        highlightIds: ['shop-pay'],
        allowedClickIds: ['shop-pay', 'confirm-cancel-btn', 'topbar-back-btn'],
        text: pick(
          'अपना ऑर्डर जांचें और हरे Place order & pay बटन पर क्लिक करें।',
          'Review your order and tap the green Place order & pay button.',
          'Apna order check karein aur green Place order & pay button par click karein.',
        ),
      }
    }

    return {
      isWrongScreen: false,
      stepKey: 'SHOP:SUCCESS',
      highlightIds: ['success-close'],
      allowedClickIds: ['success-close', 'topbar-back-btn'],
      text: pick(
        'आपका ऑर्डर हो गया! समाप्त करने के लिए हरे Done बटन पर क्लिक करें।',
        'Your order is placed! Tap the green Done button to finish.',
        'Aapka order ho gaya! Finish karne ke liye green Done button par click karein.',
      ),
    }
  }

  // Bank flow
  const validScreens: State[] = ['HOME', 'BANK', 'BANK_SEND', 'BANK_CONFIRM', 'BANK_SUCCESS']
  if (!validScreens.includes(screen)) {
    return {
      isWrongScreen: true,
      stepKey: `WRONG:${screen}`,
      highlightIds: [backButtonIdForScreen(screen)],
      allowedClickIds: [backButtonIdForScreen(screen), 'topbar-back-btn'],
      text: UI_TEXT[language].wrongScreen,
    }
  }

  if (screen === 'HOME') {
    return {
      isWrongScreen: false,
      stepKey: 'BANK:HOME',
      highlightIds: ['bank-service'],
      allowedClickIds: ['bank-service'],
      text: pick(
        'आगे बढ़ने के लिए हरे रंग के Bank बटन पर क्लिक करें।',
        'Tap the green Bank button to continue.',
        'Aage badhne ke liye green Bank button par click karein.',
      ),
    }
  }

  if (screen === 'BANK') {
    if (goal.action === 'balance') {
      return {
        isWrongScreen: false,
        stepKey: 'BANK:BALANCE',
        highlightIds: ['bank-balance'],
        allowedClickIds: ['bank-balance', 'send-money-btn', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'आपका बैलेंस ₹8,420 हरे बॉक्स में दिख रहा है। पैसे भेजने के लिए Send money पर क्लिक करें।',
          'Your balance is ₹8,420, shown in the green box. Tap Send money if you want to transfer.',
          'Aapka balance ₹8,420 green box me dikh raha hai. Paise bhejne ke liye Send money par click karein.',
        ),
      }
    }
    return {
      isWrongScreen: false,
      stepKey: 'BANK:SEND_BTN',
      highlightIds: ['send-money-btn'],
      allowedClickIds: ['send-money-btn', 'page-back-btn', 'topbar-back-btn'],
      text: pick(
        'पैसे भेजने के लिए हरे Send money बटन पर क्लिक करें।',
        'Tap the green Send money button.',
        'Paise bhejne ke liye green Send money button par click karein.',
      ),
    }
  }

  if (screen === 'BANK_SEND') {
    const needPayee = opts.payee.trim().length === 0 || opts.focusedFieldId === 'payee-input'
    const needAmount = !needPayee && (!opts.canSend || opts.focusedFieldId === 'amount-input')
    if (needPayee) {
      return {
        isWrongScreen: false,
        stepKey: 'BANK:PAYEE',
        highlightIds: ['payee-input'],
        allowedClickIds: ['payee-input', 'amount-input', 'send-continue', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'हरे बॉक्स में मोबाइल नंबर या UPI ID डालें।',
          'Enter the mobile number or UPI ID in the green box.',
          'Green box me mobile number ya UPI ID daalein.',
        ),
      }
    }
    if (needAmount) {
      return {
        isWrongScreen: false,
        stepKey: 'BANK:AMT',
        highlightIds: ['amount-input'],
        allowedClickIds: ['payee-input', 'amount-input', 'send-continue', 'page-back-btn', 'topbar-back-btn'],
        text: pick(
          'अब हरे बॉक्स में भेजने की राशि डालें।',
          'Now enter the amount in the green box.',
          'Ab green box me amount daalein.',
        ),
      }
    }
    return {
      isWrongScreen: false,
      stepKey: 'BANK:CONT',
      highlightIds: ['send-continue'],
      allowedClickIds: ['payee-input', 'amount-input', 'send-continue', 'page-back-btn', 'topbar-back-btn'],
      text: pick(
        'सब तैयार है! अब हरे Continue बटन पर क्लिक करें।',
        'All set! Now tap the green Continue button.',
        'Sab ready hai! Ab green Continue button par click karein.',
      ),
    }
  }

  if (screen === 'BANK_CONFIRM') {
    return {
      isWrongScreen: false,
      stepKey: 'BANK:CONFIRM',
      highlightIds: ['bank-confirm'],
      allowedClickIds: ['bank-confirm', 'confirm-cancel-btn', 'topbar-back-btn'],
      text: pick(
        'पैसे भेजने के लिए हरे Confirm & send बटन पर क्लिक करें।',
        'Tap the green Confirm & send button to send the money.',
        'Paise bhejne ke liye green Confirm & send button par click karein.',
      ),
    }
  }

  return {
    isWrongScreen: false,
    stepKey: 'BANK:SUCCESS',
    highlightIds: ['success-close'],
    allowedClickIds: ['success-close', 'topbar-back-btn'],
    text: pick(
      'पैसे भेज दिए गए! समाप्त करने के लिए हरे Done बटन पर क्लिक करें।',
      'Your money has been sent! Tap the green Done button.',
      'Paise bhej diye gaye! Finish karne ke liye green Done button par click karein.',
    ),
  }
}
