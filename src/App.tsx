import { type FormEvent, type MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleUserRound,
  CreditCard,
  Home,
  Landmark,
  Languages,
  Maximize2,
  Mic,
  Minimize2,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Square,
  TrainFront,
  WalletCards,
  Zap,
  Bus,
  Building2,
  BadgeIndianRupee,
} from 'lucide-react'
import './App.css'
import {
  BALANCE,
  BILLS,
  BUSES,
  GROCERIES,
  MOBILE_PLANS,
  TRAINS,
  UI_TEXT,
  getGuidance,
  inferGoalFromScreen,
  parseUserTurn,
  validateBankTransfer,
  validateBillInput,
  validateCartCheckout,
  validateTravelSearch,
  type BillType,
  type FieldErrors,
  type GoalFlow,
  type Language,
  type PaymentMethod,
  type QuickChip,
  type Ride,
  type State,
  type TransactionKind,
  type TransactionRecord,
} from './nlu'

interface ChatTurn {
  id: number
  role: 'user' | 'assistant'
  text: string
  chips?: QuickChip[]
}

const TX_STORAGE_KEY = 'paysetu_recent_transactions_v1'

function loadStoredTransactions(): TransactionRecord[] {
  try {
    const raw = localStorage.getItem(TX_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function formatTxTimestamp(date: Date): string {
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

function pickBestIndianVoice(voices: SpeechSynthesisVoice[], lang: Language): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null
  if (lang === 'hi' || lang === 'hinglish') {
    return (
      voices.find((v) => v.lang.toLowerCase() === 'hi-in' && /google|microsoft|swara|madhur|natural/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase() === 'hi-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      voices.find((v) => v.lang.toLowerCase() === 'en-in' && /google|microsoft|neerja|prabhat|natural/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
      null
    )
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in' && /google|microsoft|neerja|prabhat|rishi|veena|natural/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  )
}

const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`
const rupeesExact = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const TODAY_ISO = new Date().toISOString().split('T')[0]

function App() {
  const [screen, setScreen] = useState<State>('HOME')
  const appTheme = screen === 'HOME' ? 'home' : ['BILL_PAYMENT', 'ELECTRICITY', 'CONSUMER', 'AMOUNT', 'METHOD', 'CONFIRM', 'SUCCESS'].includes(screen) ? 'bills' : ['TRAVEL', 'TRAVEL_SEARCH', 'TRAVEL_RESULTS', 'TRAVEL_CONFIRM', 'TRAVEL_SUCCESS'].includes(screen) ? 'travel' : ['SHOPPING', 'SHOP_CONFIRM', 'SHOP_SUCCESS'].includes(screen) ? 'shopping' : 'bank'
  const [language, setLanguage] = useState<Language>('hinglish')
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [assistantExpanded, setAssistantExpanded] = useState(false)
  const [panelDock, setPanelDock] = useState<'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'>('bottom-right')
  const [calloutHindi, setCalloutHindi] = useState(true)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [liveTranscript, setLiveTranscript] = useState('')
  const [chatInput, setChatInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeGoal, setActiveGoal] = useState<GoalFlow | null>(null)
  const [awaitingServiceChoice, setAwaitingServiceChoice] = useState(false)
  const [recoveredFromWrong, setRecoveredFromWrong] = useState(false)
  const [focusedFieldId, setFocusedFieldId] = useState<string | null>(null)

  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([
    { id: 1, role: 'assistant', text: UI_TEXT.hinglish.ready, chips: [...UI_TEXT.hinglish.starterChips] },
  ])

  const [consumerNumber, setConsumerNumber] = useState('')
  const [billType, setBillType] = useState<BillType>('electricity')
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null)
  const [billFetched, setBillFetched] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null)
  const [typing, setTyping] = useState(false)
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [travelMode, setTravelMode] = useState<'train' | 'bus' | null>(null)
  const [fromCity, setFromCity] = useState('')
  const [toCity, setToCity] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null)
  const [groceryQuery, setGroceryQuery] = useState('')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [payee, setPayee] = useState('')
  const [sendAmount, setSendAmount] = useState('')

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [validationHighlightId, setValidationHighlightId] = useState<string | null>(null)
  const [transactions, setTransactions] = useState<TransactionRecord[]>(loadStoredTransactions)
  const [showAllTx, setShowAllTx] = useState(false)

  const recognitionRef = useRef<any>(null)
  const speechBufferRef = useRef('')
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const speechFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const micActiveRef = useRef(false)
  const assistantOpenRef = useRef(false)
  const voiceSessionActiveRef = useRef(false)
  const isSpeakingRef = useRef(false)
  const ignoreRecognitionEndRef = useRef(false)
  const consecutiveErrorCountRef = useRef(0)
  const handleUserQueryRef = useRef<(rawText: string) => void>(() => {})
  const startRecognitionRef = useRef<() => void>(() => {})
  const chatScrollRef = useRef<HTMLDivElement | null>(null)
  const panelRef = useRef<HTMLElement | null>(null)
  const turnIdRef = useRef(2)
  const lastGuidedStepRef = useRef<string>('IDLE')
  const saarthiEngagedRef = useRef(false)
  const skipNextAutoReplyRef = useRef(false)
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])
  const txRecordedRef = useRef(false)

  const rides = travelMode === 'bus' ? BUSES : TRAINS
  const fromName = fromCity.trim()
  const toName = toCity.trim()
  const selectedPlan = useMemo(
    () => MOBILE_PLANS.find((p) => p.id === selectedPlanId) ?? null,
    [selectedPlanId],
  )
  const activeBillAmount = billType === 'mobile' && selectedPlan ? selectedPlan.price : BILLS[billType].amount
  const filteredItems = useMemo(
    () => GROCERIES.filter((item) => item.name.toLowerCase().includes(groceryQuery.trim().toLowerCase())),
    [groceryQuery],
  )
  const cartEntries = useMemo(
    () => GROCERIES.filter((item) => (cart[item.id] ?? 0) > 0).map((item) => ({ item, qty: cart[item.id] })),
    [cart],
  )
  const cartCount = useMemo(() => cartEntries.reduce((sum, entry) => sum + entry.qty, 0), [cartEntries])
  const cartTotal = useMemo(() => cartEntries.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0), [cartEntries])
  const addToCart = (itemId: string) => {
    setFieldErrors((prev) => {
      if (!prev['shop-cart']) return prev
      const copy = { ...prev }
      delete copy['shop-cart']
      return copy
    })
    setCart((prev) => ({ ...prev, [itemId]: (prev[itemId] ?? 0) + 1 }))
  }
  const removeFromCart = (itemId: string) =>
    setCart((prev) => {
      const next = (prev[itemId] ?? 0) - 1
      if (next <= 0) {
        const copy = { ...prev }
        delete copy[itemId]
        return copy
      }
      return { ...prev, [itemId]: next }
    })
  const amountNumber = Number(sendAmount)
  const amountTooHigh = amountNumber > BALANCE
  const canSend = payee.trim().length > 0 && amountNumber > 0 && !amountTooHigh

  const clearFieldError = useCallback((id: string) => {
    setFieldErrors((prev) => {
      if (!prev[id]) return prev
      const copy = { ...prev }
      delete copy[id]
      return copy
    })
    setValidationHighlightId((prev) => (prev === id ? null : prev))
  }, [])

  const recordTransaction = useCallback(
    (entry: { title: string; category: string; amount: number; kind: TransactionKind }) => {
      if (txRecordedRef.current) return
      txRecordedRef.current = true
      const newTx: TransactionRecord = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: entry.title,
        category: entry.category,
        amount: entry.amount,
        timestamp: formatTxTimestamp(new Date()),
        status: 'Success',
        kind: entry.kind,
      }
      setTransactions((prev) => {
        const updated = [newTx, ...prev]
        try {
          localStorage.setItem(TX_STORAGE_KEY, JSON.stringify(updated))
        } catch {
          // Ignore storage quota errors
        }
        return updated
      })
    },
    [],
  )

  const guidance = useMemo(
    () =>
      getGuidance(screen, activeGoal, language, {
        billType,
        consumerNumber,
        selectedPlanId,
        travelMode,
        fromCity,
        toCity,
        travelDate,
        groceryQuery,
        filteredItems,
        cart,
        cartCount,
        payee,
        sendAmount,
        canSend,
        focusedFieldId,
        rides,
      }),
    [
      screen,
      activeGoal,
      language,
      billType,
      consumerNumber,
      selectedPlanId,
      travelMode,
      fromCity,
      toCity,
      travelDate,
      groceryQuery,
      filteredItems,
      cart,
      cartCount,
      payee,
      sendAmount,
      canSend,
      focusedFieldId,
      rides,
    ],
  )

  const abortRecognition = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
    if (recognitionRef.current || micActiveRef.current) {
      ignoreRecognitionEndRef.current = true
      try {
        recognitionRef.current?.abort?.()
        recognitionRef.current?.stop?.()
      } catch {
        // Ignore already stopped recognition
      }
    }
    recognitionRef.current = null
    micActiveRef.current = false
    setListening(false)
    speechBufferRef.current = ''
    setLiveTranscript('')
  }, [])

  /* Speak ONLY when user is actively using Saarthi and NOT manually typing into app fields */
  const speak = useCallback((text: string, force = false) => {
    const resumeAfterSpeech = () => {
      if (speechFallbackTimerRef.current) {
        clearTimeout(speechFallbackTimerRef.current)
        speechFallbackTimerRef.current = null
      }
      isSpeakingRef.current = false
      setSpeaking(false)
      if (assistantOpenRef.current && voiceSessionActiveRef.current && !micActiveRef.current) {
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current)
        restartTimerRef.current = setTimeout(() => {
          restartTimerRef.current = null
          if (assistantOpenRef.current && voiceSessionActiveRef.current && !isSpeakingRef.current && !micActiveRef.current) {
            startRecognitionRef.current()
          }
        }, 250)
      }
    }

    if (!assistantOpen || !saarthiEngagedRef.current || (typing && !force)) {
      return
    }
    if (!('speechSynthesis' in window) || !text) {
      resumeAfterSpeech()
      return
    }

    // Prevent recognition from capturing Saarthi's own voice
    abortRecognition()
    if (speechFallbackTimerRef.current) {
      clearTimeout(speechFallbackTimerRef.current)
      speechFallbackTimerRef.current = null
    }
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    const isIndianHindi = language === 'hi' || language === 'hinglish'
    utterance.lang = isIndianHindi ? 'hi-IN' : 'en-IN'

    const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices()
    const best = pickBestIndianVoice(voices, language)
    if (best) {
      utterance.voice = best
      utterance.lang = best.lang
    }

    // Comfortable, natural Indian speech rate
    utterance.rate = language === 'hi' ? 0.88 : language === 'hinglish' ? 0.90 : 0.92
    utterance.pitch = 1.0
    utterance.volume = 1.0

    isSpeakingRef.current = true
    setSpeaking(true)

    let settled = false
    const settle = () => {
      if (settled) return
      settled = true
      resumeAfterSpeech()
    }
    utterance.onend = settle
    utterance.onerror = settle

    // Safety fallback in case a browser drops speechSynthesis.onend
    const estimatedMs = Math.min(18000, Math.max(3000, text.length * 85))
    speechFallbackTimerRef.current = setTimeout(settle, estimatedMs)

    window.speechSynthesis.speak(utterance)
  }, [abortRecognition, assistantOpen, language, typing])

  const appendTurn = useCallback((role: 'user' | 'assistant', text: string, chips?: QuickChip[], shouldSpeak = false, forceSpeak = false) => {
    setChatHistory((prev) => {
      const last = prev[prev.length - 1]
      if (role === 'assistant' && last?.role === 'assistant' && last.text === text) {
        return prev
      }
      const nextId = turnIdRef.current++
      return [...prev.slice(-24), { id: nextId, role, text, chips }]
    })
    if (role === 'assistant' && shouldSpeak) {
      speak(text, forceSpeak)
    }
  }, [speak])

  /* Scroll chat thread to latest turn */
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }, [chatHistory, liveTranscript, listening])

  /* Reply automatically after every step transition ONLY while a Saarthi-guided flow is active */
  useEffect(() => {
    if (!activeGoal) {
      lastGuidedStepRef.current = 'IDLE'
      return
    }
    if (typing) return

    const stepIdentity = `${guidance.stepKey}:${language}`
    if (stepIdentity === lastGuidedStepRef.current) return
    lastGuidedStepRef.current = stepIdentity

    if (skipNextAutoReplyRef.current) {
      skipNextAutoReplyRef.current = false
      return
    }

    const replyText =
      recoveredFromWrong && !guidance.isWrongScreen
        ? `${UI_TEXT[language].backOnTrack}${guidance.text}`
        : guidance.text

    appendTurn('assistant', replyText, guidance.chips, true)
  }, [activeGoal, assistantOpen, guidance.stepKey, guidance.isWrongScreen, guidance.text, guidance.chips, recoveredFromWrong, language, typing, appendTurn])

  const handleUserQuery = useCallback((rawText: string) => {
    const trimmed = rawText.trim()
    if (!trimmed) return

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    setTyping(false)
    setFocusedFieldId(null)

    saarthiEngagedRef.current = true
    appendTurn('user', trimmed)

    // After a completed task, treat a clear negative answer as the user's choice to end Saarthi.
    const saysNoToAnotherService =
      /^(no|nope|nahi|nahin|nhi|nahee|nahi chahiye|nahin chahiye|nhi chahiye|no thanks|no thank you|not now|bas|बस|नहीं|नही|नहीं चाहिए|नही चाहिए)(?:\s+(?:koi|aur|service|chahiye|thanks|thank you))*[.!\s]*$/i.test(trimmed) ||
      /\b(koi\s+aur\s+service\s+(?:nahi|nahin|nhi)\s+chahiye|aur\s+service\s+nahi\s+chahiye)\b/i.test(trimmed)

    if (awaitingServiceChoice && saysNoToAnotherService) {
      setAwaitingServiceChoice(false)
      voiceSessionActiveRef.current = false
      assistantOpenRef.current = false
      abortRecognition()
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      setSpeaking(false)
      setAssistantOpen(false)
      appendTurn('assistant', language === 'hi' ? 'ठीक है। आपका दिन शुभ हो!' : language === 'en' ? 'Alright. Have a great day!' : 'Theek hai! Aapka din shubh ho.', undefined, false)
      return
    }

    if (awaitingServiceChoice) setAwaitingServiceChoice(false)

    const parsed = parseUserTurn(trimmed, screen, activeGoal, language)

    if (parsed.type === 'reset') {
      setRecoveredFromWrong(false)
      setFieldErrors({})
      setValidationHighlightId(null)
      setActiveGoal(null)
      setScreen('HOME')
      lastGuidedStepRef.current = 'IDLE'
      appendTurn('assistant', UI_TEXT[language].ready, [...UI_TEXT[language].starterChips], true, true)
      return
    }

    if (parsed.type === 'help_repeat') {
      if (!activeGoal && screen !== 'HOME') {
        const inferred = inferGoalFromScreen(screen)
        if (inferred) {
          setActiveGoal(inferred)
          const inferredGuidance = getGuidance(screen, inferred, language, {
            billType,
            consumerNumber,
            selectedPlanId,
            travelMode,
            fromCity,
            toCity,
            travelDate,
            groceryQuery,
            filteredItems,
            cart,
            cartCount,
            payee,
            sendAmount,
            canSend,
            focusedFieldId: null,
            rides,
          })
          skipNextAutoReplyRef.current = true
          lastGuidedStepRef.current = `${inferredGuidance.stepKey}:${language}`
          appendTurn('assistant', inferredGuidance.text, inferredGuidance.chips, true, true)
          return
        }
      }
      appendTurn('assistant', guidance.text, guidance.chips, true, true)
      return
    }

    if (parsed.type === 'fill_consumer') {
      clearFieldError('consumer-input')
      setConsumerNumber(parsed.consumerNumber)
      return
    }

    if (parsed.type === 'fill_bank') {
      if (parsed.payee) {
        clearFieldError('payee-input')
        setPayee(parsed.payee)
      }
      if (parsed.amount) {
        clearFieldError('amount-input')
        setSendAmount(parsed.amount)
      }
      return
    }

    if (parsed.type === 'change_details') {
      const changeMsg =
        language === 'hi'
          ? 'कोई बात नहीं। पिछली स्क्रीन पर जाने के लिए Back बटन दबाएं। आपकी पहले भरी हुई जानकारी सुरक्षित रहेगी। सही विकल्प चुनने के बाद मैं आगे गाइड करूँगा।'
          : language === 'en'
            ? 'No problem. Tap the Back button to return to the previous screen. Your entered details will stay saved. Choose the correct option and I will guide you from there.'
            : 'Koi baat nahi. Pichhli screen par jaane ke liye Back button dabaiye. Aapki pehle bhari hui details safe rahengi. Sahi option choose karein, main wahi se aage guide karunga.'
      appendTurn('assistant', changeMsg, undefined, true, true)
      return
    }

    if (parsed.type === 'contextual_question') {
      appendTurn('assistant', `${parsed.answer} ${guidance.text}`, guidance.chips, true, true)
      return
    }

    if (parsed.type === 'unknown') {
      const contextualReply =
        screen === 'HOME'
          ? language === 'hi'
            ? 'Aap mujhse keh sakte hain: “Mujhe Pune jana hai”, “Mujhe bill bharna hai”, “Mujhe shopping karni hai” ya “Mujhe paise bhejne hain”. Main aapko yahin se guide karunga.'
            : language === 'en'
              ? 'You can say: “I want to travel to Pune”, “I want to pay a bill”, “I want to shop”, or “I want to send money”. I will guide you from here.'
              : 'Aap bol sakte hain: “Mujhe Pune jana hai”, “Mujhe bill bharna hai”, “Mujhe shopping karni hai” ya “Mujhe paise bhejne hain”. Main aapko yahin se guide karunga.'
          : guidance.text
      appendTurn('assistant', contextualReply, activeGoal ? guidance.chips : [...UI_TEXT[language].starterChips], true, true)
      return
    }

    // Apply parsed goal & compute immediate assistant reply for the new goal
    const nextGoal = parsed.goal
    const nextFrom = nextGoal.kind === 'travel' && nextGoal.from ? nextGoal.from : fromCity
    const nextTo = nextGoal.kind === 'travel' && nextGoal.to ? nextGoal.to : toCity
    const nextGroceryQuery = nextGoal.kind === 'shopping' && nextGoal.itemId ? '' : groceryQuery
    const nextPayee = nextGoal.kind === 'bank' && nextGoal.payee ? nextGoal.payee : payee
    const nextAmount = nextGoal.kind === 'bank' && nextGoal.amount ? nextGoal.amount : sendAmount

    if (nextGoal.kind === 'travel') {
      if (nextGoal.from) {
        clearFieldError('from-input')
        setFromCity(nextGoal.from)
      }
      if (nextGoal.to) {
        clearFieldError('to-input')
        setToCity(nextGoal.to)
      }
    }
    if (nextGoal.kind === 'shopping' && nextGoal.itemId) {
      setGroceryQuery('')
    }
    if (nextGoal.kind === 'bank') {
      if (nextGoal.payee) {
        clearFieldError('payee-input')
        setPayee(nextGoal.payee)
      }
      if (nextGoal.amount) {
        clearFieldError('amount-input')
        setSendAmount(nextGoal.amount)
      }
    }

    setRecoveredFromWrong(false)
    setActiveGoal(nextGoal)

    const nextGuidance = getGuidance(screen, nextGoal, language, {
      billType,
      consumerNumber,
      selectedPlanId,
      travelMode,
      fromCity: nextFrom,
      toCity: nextTo,
      travelDate,
      groceryQuery: nextGroceryQuery,
      filteredItems,
      cart,
      cartCount,
      payee: nextPayee,
      sendAmount: nextAmount,
      canSend: nextPayee.trim().length > 0 && Number(nextAmount) > 0 && Number(nextAmount) <= BALANCE,
      focusedFieldId: null,
      rides,
    })

    const reply = parsed.replyNote ? `${parsed.replyNote}${nextGuidance.text}` : nextGuidance.text
    skipNextAutoReplyRef.current = true
    lastGuidedStepRef.current = `${nextGuidance.stepKey}:${language}`
    appendTurn('assistant', reply, nextGuidance.chips, true, true)

  }, [
    activeGoal,
    abortRecognition,
    appendTurn,
    awaitingServiceChoice,
    billType,
    canSend,
    cart,
    cartCount,
    clearFieldError,
    consumerNumber,
    filteredItems,
    fromCity,
    groceryQuery,
    guidance.chips,
    guidance.text,
    language,
    payee,
    rides,
    screen,
    selectedPlanId,
    sendAmount,
    toCity,
    travelDate,
    travelMode,
  ])

  const handleChatSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!chatInput.trim()) return
    const text = chatInput
    setChatInput('')
    handleUserQuery(text)
  }

  const stopMicAndCommit = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
    const captured = speechBufferRef.current.trim()
    speechBufferRef.current = ''
    setLiveTranscript('')
    ignoreRecognitionEndRef.current = true
    micActiveRef.current = false
    setListening(false)
    try {
      recognitionRef.current?.stop()
    } catch {
      // Ignore already stopped recognition
    }
    recognitionRef.current = null
    if (captured) {
      handleUserQueryRef.current(captured)
    }
  }, [])

  const startRecognitionSession = useCallback(() => {
    if (!assistantOpenRef.current || !voiceSessionActiveRef.current) return
    if (isSpeakingRef.current || micActiveRef.current || recognitionRef.current) return

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      saarthiEngagedRef.current = true
      voiceSessionActiveRef.current = false
      appendTurn('assistant', UI_TEXT[language].micUnsupported, undefined, false)
      return
    }

    saarthiEngagedRef.current = true
    speechBufferRef.current = ''
    setLiveTranscript('')

    const recognition = new SpeechRecognition()
    recognition.lang = language === 'en' ? 'en-IN' : 'hi-IN'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    const resetSpeechPauseTimer = (ms: number) => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = setTimeout(() => {
        if (micActiveRef.current && speechBufferRef.current.trim()) {
          stopMicAndCommit()
        }
      }, ms)
    }

    recognition.onstart = () => {
      micActiveRef.current = true
      setListening(true)
    }

    recognition.onresult = (event: any) => {
      let finals = ''
      let interim = ''
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i]
        if (res.isFinal) {
          finals += `${res[0].transcript} `
        } else {
          interim += res[0].transcript
        }
      }
      const combined = `${finals}${interim}`.trim()
      speechBufferRef.current = combined
      setLiveTranscript(combined)
      consecutiveErrorCountRef.current = 0
      if (combined) {
        // Once user speaks, allow a natural pause before auto-submitting
        resetSpeechPauseTimer(finals.trim() && !interim.trim() ? 1600 : 3000)
      }
    }

    recognition.onerror = (event: any) => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current)
        silenceTimerRef.current = null
      }
      micActiveRef.current = false
      setListening(false)
      recognitionRef.current = null

      if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
        voiceSessionActiveRef.current = false
        ignoreRecognitionEndRef.current = true
        speechBufferRef.current = ''
        setLiveTranscript('')
        appendTurn('assistant', UI_TEXT[language].micBlocked, undefined, false)
        return
      }
      if (event?.error === 'aborted' && ignoreRecognitionEndRef.current) {
        return
      }
      consecutiveErrorCountRef.current += 1
    }

    recognition.onend = () => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current)
        silenceTimerRef.current = null
      }
      const leftover = speechBufferRef.current.trim()
      speechBufferRef.current = ''
      setLiveTranscript('')
      micActiveRef.current = false
      setListening(false)
      recognitionRef.current = null

      if (ignoreRecognitionEndRef.current) {
        ignoreRecognitionEndRef.current = false
        return
      }

      if (leftover) {
        handleUserQueryRef.current(leftover)
        return
      }

      // Automatically restart recognition if session is still active and Saarthi isn't speaking
      if (
        assistantOpenRef.current &&
        voiceSessionActiveRef.current &&
        !isSpeakingRef.current &&
        consecutiveErrorCountRef.current <= 4
      ) {
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current)
        restartTimerRef.current = setTimeout(() => {
          restartTimerRef.current = null
          startRecognitionRef.current()
        }, 500)
      } else if (
        assistantOpenRef.current &&
        voiceSessionActiveRef.current &&
        consecutiveErrorCountRef.current > 4
      ) {
        voiceSessionActiveRef.current = false
        appendTurn(
          'assistant',
          language === 'hi'
            ? 'माइक्रोफ़ोन बार-बार रुक रहा है। कृपया माइक बटन दबाकर फिर से कोशिश करें।'
            : language === 'en'
              ? 'The microphone keeps stopping. Please tap the mic button to try again.'
              : 'Mic baar-baar ruk raha hai. Kripya mic button dabakar dobara try karein.',
          undefined,
          false,
        )
      }
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      recognitionRef.current = null
      micActiveRef.current = false
      setListening(false)
    }
  }, [appendTurn, language, stopMicAndCommit])

  const startListening = () => {
    // Interrupt Saarthi speech if user taps mic while Saarthi is speaking
    if (isSpeakingRef.current) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      if (speechFallbackTimerRef.current) {
        clearTimeout(speechFallbackTimerRef.current)
        speechFallbackTimerRef.current = null
      }
      isSpeakingRef.current = false
      setSpeaking(false)
      voiceSessionActiveRef.current = true
      startRecognitionSession()
      return
    }

    if (listening || micActiveRef.current) {
      if (speechBufferRef.current.trim()) {
        stopMicAndCommit()
      } else {
        voiceSessionActiveRef.current = false
        abortRecognition()
      }
      return
    }

    voiceSessionActiveRef.current = true
    consecutiveErrorCountRef.current = 0
    startRecognitionSession()
  }

  /* Sync assistantOpenRef */
  useEffect(() => {
    assistantOpenRef.current = assistantOpen
  }, [assistantOpen])

  /* Preload voices (Chrome/Android loads them async) & cleanup on unmount */
  useEffect(() => {
    if ('speechSynthesis' in window) {
      const updateVoices = () => {
        voicesRef.current = window.speechSynthesis.getVoices()
      }
      updateVoices()
      window.speechSynthesis.addEventListener('voiceschanged', updateVoices)
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', updateVoices)
        assistantOpenRef.current = false
        voiceSessionActiveRef.current = false
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current)
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current)
        if (speechFallbackTimerRef.current) clearTimeout(speechFallbackTimerRef.current)
        window.speechSynthesis.cancel()
        try {
          recognitionRef.current?.abort?.()
          recognitionRef.current?.stop()
        } catch {
          // Ignore cleanup stop errors
        }
      }
    }
    return () => {
      assistantOpenRef.current = false
      voiceSessionActiveRef.current = false
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current)
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current)
      if (speechFallbackTimerRef.current) clearTimeout(speechFallbackTimerRef.current)
      try {
        recognitionRef.current?.abort?.()
        recognitionRef.current?.stop()
      } catch {
        // Ignore cleanup stop errors
      }
    }
  }, [])

  const isGreen = (id: string) => guidance.highlightIds.includes(id)
  const greenHL = (id: string) => {
    const classes: string[] = []
    if (isGreen(id)) classes.push('voice-found')
    if (validationHighlightId === id || fieldErrors[id]) classes.push('field-invalid')
    return classes.join(' ')
  }

  const navigateStep = (nextScreen: State) => {
    // A user navigation must not inherit the one-time duplicate-reply guard from the previous screen.
    skipNextAutoReplyRef.current = false
    lastGuidedStepRef.current = ''
    setRecoveredFromWrong(false)
    setFieldErrors({})
    setValidationHighlightId(null)
    if (!activeGoal && nextScreen !== 'HOME') {
      const inferred = inferGoalFromScreen(nextScreen)
      if (inferred) setActiveGoal(inferred)
    }
    setScreen(nextScreen)
  }

  const navigateBack = (nextScreen: State) => {
    // Re-announce guidance when the user returns to a previous screen.
    skipNextAutoReplyRef.current = false
    lastGuidedStepRef.current = ''
    setFieldErrors({})
    setValidationHighlightId(null)
    setRecoveredFromWrong(guidance.isWrongScreen)
    if (nextScreen === 'BILL_PAYMENT' && activeGoal?.kind === 'bill') {
      setActiveGoal({ kind: 'bill' })
    }
    setScreen(nextScreen)
  }

  const goHome = () => {
    setFieldErrors({})
    setValidationHighlightId(null)
    txRecordedRef.current = false
    if (!guidance.isWrongScreen) {
      setActiveGoal(null)
      setRecoveredFromWrong(false)
      lastGuidedStepRef.current = 'IDLE'
      setScreen('HOME')
      return
    }
    navigateBack('HOME')
  }

  /* Clear the Travel / Shopping / Bank forms and return Home after a finished journey */
  const finishFlow = () => {
    const wasGuided = assistantOpen || saarthiEngagedRef.current
    setSelectedRide(null)
    setCart({})
    setFromCity('')
    setToCity('')
    setTravelDate('')
    setTravelMode(null)
    setGroceryQuery('')
    setPayee('')
    setSendAmount('')
    setConsumerNumber('')
    setSelectedPlanId(null)
    setBillFetched(false)
    setSelectedPaymentMethod(null)
    setFieldErrors({})
    setValidationHighlightId(null)
    txRecordedRef.current = false
    setRecoveredFromWrong(false)
    setActiveGoal(null)
    setAwaitingServiceChoice(wasGuided)
    lastGuidedStepRef.current = 'IDLE'
    setScreen('HOME')
    if (wasGuided) {
      appendTurn('assistant', UI_TEXT[language].completed, [...UI_TEXT[language].starterChips], true, true)
    }
  }

  const notifyValidationFailure = (errors: FieldErrors, firstInvalidId: string | null, summary: string) => {
    setFieldErrors(errors)
    setValidationHighlightId(firstInvalidId)
    saarthiEngagedRef.current = true
    appendTurn('assistant', summary, undefined, true, true)
  }

  const openBill = useCallback((type: BillType) => {
    // Keep guidance synchronized with the newly selected bill screen.
    skipNextAutoReplyRef.current = false
    lastGuidedStepRef.current = ''
    if (type !== billType) {
      setConsumerNumber('')
      setSelectedPlanId(null)
    }
    setBillFetched(false)
    setSelectedPaymentMethod(null)
    txRecordedRef.current = false
    skipNextAutoReplyRef.current = false
    setBillType(type)
    setActiveGoal({ kind: 'bill', billType: type })
    setRecoveredFromWrong(false)
    setFieldErrors({})
    setValidationHighlightId(null)
    setScreen('ELECTRICITY')
  }, [billType])

  useEffect(() => {
    handleUserQueryRef.current = handleUserQuery
    startRecognitionRef.current = startRecognitionSession
  }, [handleUserQuery, startRecognitionSession, openBill])

  const handleBillFetch = () => {
    const res = validateBillInput(billType, consumerNumber, selectedPlanId, language)
    if (!res.valid) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary)
      return
    }
    setBillFetched(true)
    navigateStep('CONSUMER')
  }

  const handleBillConsumerContinue = () => {
    const res = validateBillInput(billType, consumerNumber, selectedPlanId, language)
    if (!billFetched || !res.valid) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary)
      setScreen('ELECTRICITY')
      return
    }
    navigateStep('AMOUNT')
  }

  const handleSelectPaymentMethod = (method: PaymentMethod) => {
    setSelectedPaymentMethod(method)
    if (activeGoal?.kind === 'bill') {
      setActiveGoal({ ...activeGoal, paymentMethod: method })
    }
    navigateStep('METHOD')
  }

  const handleBillConfirm = () => {
    const res = validateBillInput(billType, consumerNumber, selectedPlanId, language)
    if (!billFetched || !res.valid || !selectedPaymentMethod) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary || 'Please complete bill details first.')
      return
    }
    const meta = BILLS[billType]
    const txTitle =
      billType === 'electricity' ? 'Electricity Bill' : billType === 'gas' ? 'Gas Bill' : 'Mobile Recharge'
    const txCat =
      billType === 'mobile'
        ? `Mobile · ${consumerNumber.trim()}`
        : `${meta.provider} · ${consumerNumber.trim()}`
    recordTransaction({
      title: txTitle,
      category: txCat,
      amount: activeBillAmount,
      kind: billType,
    })
    navigateStep('SUCCESS')
  }

  const bill = BILLS[billType]
  const BillIcon = bill.icon

  /* Keep Saarthi silent and hidden while manually typing inside app inputs */
  const startTyping = (event: { target: EventTarget }) => {
    const el = event.target as HTMLElement
    if (el.tagName !== 'INPUT') return
    if (el.id) setFocusedFieldId(el.id)
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)

    // Pause voice capture while the user is entering form details.
    abortRecognition()
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    if (speechFallbackTimerRef.current) {
      clearTimeout(speechFallbackTimerRef.current)
      speechFallbackTimerRef.current = null
    }
    isSpeakingRef.current = false
    setSpeaking(false)
    setTyping(true)
  }
  const stopTyping = (event: { target: EventTarget }) => {
    const el = event.target as HTMLElement
    if (el.tagName !== 'INPUT') return
    setFocusedFieldId(null)
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    typingTimerRef.current = setTimeout(() => {
      setTyping(false)
      // Resume the same active voice session after the user finishes typing.
      if (assistantOpenRef.current && voiceSessionActiveRef.current) {
        startRecognitionRef.current()
      }
    }, 500)
  }

  const openTravel = (mode: 'train' | 'bus') => {
    setTravelMode(mode)
    setSelectedRide(null)
    txRecordedRef.current = false
    setActiveGoal({ kind: 'travel', travelMode: mode })
    navigateStep('TRAVEL_SEARCH')
  }

  const handleTravelSearch = () => {
    const res = validateTravelSearch(fromCity, toCity, travelDate, travelMode, language)
    if (!res.valid) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary)
      return
    }
    navigateStep('TRAVEL_RESULTS')
  }

  const handleTravelBook = (ride: Ride) => {
    const res = validateTravelSearch(fromCity, toCity, travelDate, travelMode, language)
    if (!res.valid || !ride) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary)
      return
    }
    setSelectedRide(ride)
    navigateStep('TRAVEL_CONFIRM')
  }

  const handleTravelConfirm = () => {
    const res = validateTravelSearch(fromCity, toCity, travelDate, travelMode, language)
    if (!res.valid || !selectedRide || !travelMode) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary || 'Please select a valid ride first.')
      return
    }
    recordTransaction({
      title: travelMode === 'train' ? 'Train Ticket' : 'Bus Ticket',
      category: `${selectedRide.name} · ${fromCity.trim()} → ${toCity.trim()}`,
      amount: selectedRide.fare,
      kind: travelMode,
    })
    navigateStep('TRAVEL_SUCCESS')
  }

  const handleShopCheckout = () => {
    const res = validateCartCheckout(cart, GROCERIES, language)
    if (!res.valid) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary)
      return
    }
    txRecordedRef.current = false
    navigateStep('SHOP_CONFIRM')
  }

  const handleShopConfirm = () => {
    const res = validateCartCheckout(cart, GROCERIES, language)
    if (!res.valid) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary)
      return
    }
    recordTransaction({
      title: 'Grocery Purchase',
      category: `${cartCount} ${cartCount === 1 ? 'item' : 'items'} · Groceries`,
      amount: cartTotal,
      kind: 'shopping',
    })
    navigateStep('SHOP_SUCCESS')
  }

  const handleBankContinue = () => {
    const res = validateBankTransfer(payee, sendAmount, BALANCE, language)
    if (!res.valid) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary)
      return
    }
    txRecordedRef.current = false
    navigateStep('BANK_CONFIRM')
  }

  const handleBankConfirm = () => {
    const res = validateBankTransfer(payee, sendAmount, BALANCE, language)
    if (!res.valid) {
      notifyValidationFailure(res.errors, res.firstInvalidId, res.summary)
      return
    }
    recordTransaction({
      title: 'Bank Transfer',
      category: `UPI · ${payee.trim()}`,
      amount: Number(sendAmount),
      kind: 'bank',
    })
    navigateStep('BANK_SUCCESS')
  }

  /* Catch accidental clicks on non-navigating wrong buttons/areas ONLY during active Saarthi guidance */
  const handleAppAreaClick = (event: MouseEvent<HTMLElement>) => {
    if (!activeGoal || guidance.isWrongScreen) return
    const target = event.target as HTMLElement
    if (target.closest('.saarthi-layer, .open-saarthi')) return

    const interactive = target.closest(
      'button, input, .search, .recent, .balance-row, .balance-card',
    ) as HTMLElement | null
    if (!interactive) return

    const clickedId = interactive.id || (interactive.closest('[id^="order-item-"]')?.id ?? '')
    if (clickedId && guidance.allowedClickIds.includes(clickedId)) {
      return
    }

    const navigatingIds = new Set([
      'bill-payments', 'travel-service', 'shopping-service', 'bank-service',
      'electricity-service', 'gas-service', 'mobile-recharge',
      'plan-199', 'plan-299', 'plan-666',
      'fetch-bill-btn', 'continue-consumer', 'upi-method', 'card-method', 'netbanking-method', 'review-pay', 'confirm-payment',
      'train-option', 'bus-option', 'travel-search-btn', 'first-result-book', 'ride-book-1', 'ride-book-2', 'travel-confirm',
      'shop-confirm-order-btn', 'shop-pay', 'send-money-btn', 'send-continue', 'bank-confirm', 'success-close',
      'page-back-btn', 'topbar-back-btn', 'confirm-cancel-btn',
    ])
    if (clickedId && (navigatingIds.has(clickedId) || clickedId.startsWith('order-item-'))) {
      return
    }

    appendTurn('assistant', `${UI_TEXT[language].wrongSameScreen}${guidance.text}`, guidance.chips, true)
  }

  const switchLanguage = (nextLang: Language) => {
    setLanguage(nextLang)
    if (!activeGoal) {
      appendTurn('assistant', UI_TEXT[nextLang].ready, [...UI_TEXT[nextLang].starterChips], false)
    }

    // Speech recognition keeps the language it had when its session was created.
    // Restart it so the next spoken turn uses the newly selected language.
    if (assistantOpenRef.current && voiceSessionActiveRef.current) {
      abortRecognition()
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      if (speechFallbackTimerRef.current) {
        clearTimeout(speechFallbackTimerRef.current)
        speechFallbackTimerRef.current = null
      }
      isSpeakingRef.current = false
      setSpeaking(false)
      setTimeout(() => {
        if (assistantOpenRef.current && voiceSessionActiveRef.current) {
          startRecognitionRef.current()
        }
      }, 300)
    }
  }

  const cycleLanguage = () => {
    switchLanguage(language === 'hi' ? 'hinglish' : language === 'hinglish' ? 'en' : 'hi')
  }

  /* Continuously alternate floating launcher label between Hindi and English */
  useEffect(() => {
    if (assistantOpen) return
    const timer = setInterval(() => setCalloutHindi((prev) => !prev), 2400)
    return () => clearInterval(timer)
  }, [assistantOpen])

  /* Auto-dodge: move Saarthi panel away if it overlaps any green-highlighted element */
  useEffect(() => {
    if (!assistantOpen) return
    const timer = setTimeout(() => {
      const panelEl = panelRef.current
      if (!panelEl) return
      const hlRects = guidance.highlightIds
        .map((id) => document.getElementById(id)?.getBoundingClientRect())
        .filter((r): r is DOMRect => Boolean(r && r.width > 0 && r.height > 0))

      if (hlRects.length === 0) {
        setPanelDock('bottom-right')
        return
      }

      const pw = panelEl.offsetWidth || 220
      const ph = panelEl.offsetHeight || 140
      const vw = window.innerWidth
      const vh = window.innerHeight
      const shellLeft = Math.max(0, (vw - 440) / 2)
      const shellRight = Math.min(vw, shellLeft + 440)
      const margin = 10
      const pad = 14

      const candidates: Array<{ dock: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'; left: number; top: number }> = [
        { dock: 'bottom-right', left: shellRight - pw - margin, top: vh - ph - 82 },
        { dock: 'bottom-left', left: shellLeft + margin, top: vh - ph - 82 },
        { dock: 'top-right', left: shellRight - pw - margin, top: 72 },
        { dock: 'top-left', left: shellLeft + margin, top: 72 },
      ]

      const overlapsAny = (left: number, top: number) =>
        hlRects.some((r) => !(left + pw + pad < r.left || left - pad > r.right || top + ph + pad < r.top || top - pad > r.bottom))

      const best = candidates.find((c) => !overlapsAny(c.left, c.top))
      if (best) {
        setPanelDock(best.dock)
      }
    }, 60)
    return () => clearTimeout(timer)
  }, [assistantOpen, assistantExpanded, screen, guidance.highlightIds])

  return (
    <main className={`app-shell ${assistantOpen ? 'has-assistant' : ''}`} data-app-theme={appTheme} onClick={handleAppAreaClick}>
      <header className="topbar">
        <button id="topbar-back-btn" className={`icon-button back-button ${greenHL('topbar-back-btn')}`} aria-label="Back" onClick={goHome}><ArrowLeft size={20} />{isGreen('topbar-back-btn') && <span className="green-indicator" />}</button>
        <div className="brand"><span className="brand-mark"><Zap size={16} fill="currentColor" /></span><span>PaySetu</span></div>
        <button id="profile-btn" className="icon-button" aria-label="Profile"><CircleUserRound size={22} /></button>
      </header>

      <section className="app-content" onFocus={startTyping} onBlur={stopTyping}>
        {screen === 'HOME' && (
          <>
            <div id="balance-display" className={`balance-row ${greenHL('balance-display')}`}>
              <div><span className="eyebrow">Welcome</span><h1>Quick Pay</h1></div>
              <div className="balance"><span>Balance</span><strong>₹8,420</strong></div>
              {isGreen('balance-display') && <span className="green-indicator" />}
            </div>
            <div id="search-bar" className={`search search-active ${greenHL('search-bar')}`}>
              <Search size={19} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true) }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
                placeholder="Search for a service"
                aria-label="Search for a service"
              />
              {isGreen('search-bar') && <span className="green-indicator" />}
              {searchOpen && searchQuery.trim().length > 0 && (() => {
                const q = searchQuery.trim().toLowerCase()
                const suggestions: { label: string; desc: string; action: () => void }[] = []
                const travelKW = ['ticket', 'travel', 'train', 'bus', 'yatra', 'safar', 'jana', 'journey', 'booking', 'mumbai', 'pune', 'delhi', 'station', 'gaadi']
                const billKW = ['bill', 'bijli', 'electricity', 'gas', 'mobile', 'recharge', 'payment', 'bharna', 'light', 'current', 'bijlee']
                const shopKW = ['shop', 'shopping', 'grocery', 'groceries', 'milk', 'doodh', 'atta', 'rice', 'chawal', 'sabzi', 'vegetable', 'saman', 'kirana', 'essentials', 'daily']
                const bankKW = ['bank', 'send', 'money', 'paisa', 'transfer', 'bhejo', 'upi', 'balance', 'account', 'khata']
                if (travelKW.some(k => q.includes(k))) suggestions.push({ label: '🚆 Travel', desc: 'Book train & bus tickets', action: () => { setSearchQuery(''); setSearchOpen(false); navigateStep('TRAVEL') } })
                if (billKW.some(k => q.includes(k))) suggestions.push({ label: '🏛️ Bill Payments', desc: 'Pay utility bills', action: () => { setSearchQuery(''); setSearchOpen(false); navigateStep('BILL_PAYMENT') } })
                if (shopKW.some(k => q.includes(k))) suggestions.push({ label: '🛍️ Shopping', desc: 'Daily essentials & groceries', action: () => { setSearchQuery(''); setSearchOpen(false); navigateStep('SHOPPING') } })
                if (bankKW.some(k => q.includes(k))) suggestions.push({ label: '🏦 Bank', desc: 'Accounts & send money', action: () => { setSearchQuery(''); setSearchOpen(false); navigateStep('BANK') } })
                if (suggestions.length === 0) suggestions.push({ label: 'No results', desc: 'Try: bill, travel, shopping, bank', action: () => {} })
                return (
                  <div className="search-dropdown">
                    {suggestions.map((s) => (
                      <button key={s.label} type="button" className="search-suggestion" onMouseDown={(e) => { e.preventDefault(); s.action() }}>
                        <strong>{s.label}</strong><span>{s.desc}</span>
                      </button>
                    ))}
                  </div>
                )
              })()}
            </div>
            <h2>Explore services</h2>
            <div className="service-grid">
              <button id="bill-payments" className={`service-card ${greenHL('bill-payments')}`} onClick={() => navigateStep('BILL_PAYMENT')}>
                <span className="service-icon service-bills"><Landmark size={24} /></span><strong>Bill Payments</strong><span>Utility & more</span>
                {isGreen('bill-payments') && <span className="green-indicator" />}
              </button>
              <button id="travel-service" className={`service-card ${greenHL('travel-service')}`} onClick={() => navigateStep('TRAVEL')}>
                <span className="service-icon service-travel"><TrainFront size={24} /></span><strong>Travel</strong><span>Trains & buses</span>
                {isGreen('travel-service') && <span className="green-indicator" />}
              </button>
              <button id="shopping-service" className={`service-card ${greenHL('shopping-service')}`} onClick={() => navigateStep('SHOPPING')}>
                <span className="service-icon service-shopping"><ShoppingBag size={24} /></span><strong>Shopping</strong><span>Daily essentials</span>
                {isGreen('shopping-service') && <span className="green-indicator" />}
              </button>
              <button id="bank-service" className={`service-card ${greenHL('bank-service')}`} onClick={() => navigateStep('BANK')}>
                <span className="service-icon service-bank"><WalletCards size={24} /></span><strong>Bank</strong><span>Accounts</span>
                {isGreen('bank-service') && <span className="green-indicator" />}
              </button>
            </div>
            <div id="recent-payments" className={`recent ${greenHL('recent-payments')}`}>
              <div className="section-heading">
                <h2>Recent payments</h2>
                {transactions.length > 5 && (
                  <button id="recent-view-all" type="button" onClick={() => setShowAllTx((prev) => !prev)}>
                    {showAllTx ? 'Show less' : `View all (${transactions.length})`}
                  </button>
                )}
              </div>
              {transactions.length === 0 ? (
                <div className="recent-empty">
                  <p>No recent payments yet. Completed transactions will appear here.</p>
                </div>
              ) : (
                (showAllTx ? transactions : transactions.slice(0, 5)).map((tx) => {
                  const TxIcon =
                    tx.kind === 'electricity'
                      ? Zap
                      : tx.kind === 'gas'
                        ? Building2
                        : tx.kind === 'mobile'
                          ? BadgeIndianRupee
                          : tx.kind === 'train'
                            ? TrainFront
                            : tx.kind === 'bus'
                              ? Bus
                              : tx.kind === 'shopping'
                                ? ShoppingBag
                                : WalletCards
                  return (
                    <div key={tx.id} className="payment-row">
                      <span className="utility-logo"><TxIcon size={18} /></span>
                      <div>
                        <strong>{tx.title}</strong>
                        <span>{tx.category} · {tx.timestamp}</span>
                      </div>
                      <div className="payment-amount">
                        <strong>{rupees(tx.amount)}</strong>
                        <span className="tx-status">{tx.status}</span>
                      </div>
                    </div>
                  )
                })
              )}
              {isGreen('recent-payments') && <span className="green-indicator" />}
            </div>
          </>
        )}

        {screen === 'BILL_PAYMENT' && (
          <div className="journey-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={goHome}><ArrowLeft size={17} /> All services{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>Bill Payments</h1><p className="page-subtitle">Pay your utility bills quickly</p>
            <div className="category-list">
              <button id="electricity-service" className={`category-row ${greenHL('electricity-service')}`} onClick={() => openBill('electricity')}><span className="category-icon"><Zap size={22} /></span><div><strong>Electricity</strong><span>View and pay bills</span></div><ChevronRight size={20} />{isGreen('electricity-service') && <span className="green-indicator" />}</button>
              <button id="gas-service" className={`category-row ${greenHL('gas-service')}`} onClick={() => openBill('gas')}><span className="category-icon"><Building2 size={22} /></span><div><strong>Gas</strong><span>Household gas (City Gas)</span></div><ChevronRight size={20} />{isGreen('gas-service') && <span className="green-indicator" />}</button>
              <button id="mobile-recharge" className={`category-row ${greenHL('mobile-recharge')}`} onClick={() => openBill('mobile')}><span className="category-icon"><BadgeIndianRupee size={22} /></span><div><strong>Mobile recharge</strong><span>Prepaid & postpaid</span></div><ChevronRight size={20} />{isGreen('mobile-recharge') && <span className="green-indicator" />}</button>
            </div>
          </div>
        )}

        {(screen === 'ELECTRICITY' || screen === 'CONSUMER' || screen === 'AMOUNT') && (
          <div className="journey-page form-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={() => navigateBack('BILL_PAYMENT')}><ArrowLeft size={17} /> {bill.title}{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <div className="provider-head"><span className="provider-logo"><BillIcon size={24} /></span><div><h1>{bill.provider}</h1><p>{bill.region}</p></div></div>
            <label htmlFor="consumer-input">{bill.numberLabel}</label>
            <input
              id="consumer-input"
              className={`text-input ${greenHL('consumer-input')}`}
              inputMode="numeric"
              value={consumerNumber}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, '').slice(0, billType === 'mobile' ? 10 : 12)
                setConsumerNumber(digits)
                setBillFetched(false)
                clearFieldError('consumer-input')
              }}
              placeholder={bill.placeholder}
            />
            {fieldErrors['consumer-input'] && <p className="field-hint" role="alert">{fieldErrors['consumer-input']}</p>}

            {screen === 'ELECTRICITY' && billType === 'mobile' && (
              <div id="mobile-plans" className={`plan-picker ${greenHL('mobile-plans')}`}>
                <label>Select recharge plan</label>
                <div className="category-list">
                  {MOBILE_PLANS.map((plan) => {
                    const isSelected = selectedPlanId === plan.id
                    return (
                      <button
                        key={plan.id}
                        id={plan.id}
                        type="button"
                        className={`category-row plan-row ${isSelected ? 'plan-selected' : ''}`}
                        onClick={() => {
                          setSelectedPlanId(plan.id)
                          clearFieldError('mobile-plans')
                        }}
                      >
                        <span className="category-icon"><BadgeIndianRupee size={20} /></span>
                        <div>
                          <strong>{rupees(plan.price)} · {plan.validity}</strong>
                          <span>{plan.data}</span>
                        </div>
                        {isSelected ? <Check size={18} /> : <ChevronRight size={20} />}
                      </button>
                    )
                  })}
                </div>
                {fieldErrors['mobile-plans'] && <p className="field-hint" role="alert">{fieldErrors['mobile-plans']}</p>}
              </div>
            )}

            {screen === 'CONSUMER' && (
              <div className="bill-summary">
                <span>{bill.amountLabel}</span>
                <strong>{rupeesExact(activeBillAmount)}</strong>
                <span>{billType === 'mobile' && selectedPlan ? `Validity ${selectedPlan.validity} · ${selectedPlan.data}` : bill.note}</span>
              </div>
            )}
            {screen === 'CONSUMER' && <button id="continue-consumer" className={`primary-button ${greenHL('continue-consumer')}`} onClick={handleBillConsumerContinue}>Continue <ChevronRight size={18} />{isGreen('continue-consumer') && <span className="green-indicator" />}</button>}
            {screen === 'ELECTRICITY' && <button id="fetch-bill-btn" className={`primary-button ${greenHL('fetch-bill-btn')}`} onClick={handleBillFetch}>{bill.fetchLabel}{isGreen('fetch-bill-btn') && <span className="green-indicator" />}</button>}
          </div>
        )}

        {screen === 'AMOUNT' && (
          <div className="journey-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={() => navigateBack('CONSUMER')}><ArrowLeft size={17} /> Bill details{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>Pay {rupees(activeBillAmount)}</h1><p className="page-subtitle">Choose a payment method</p>
            <div className="payment-options">
              <button id="upi-method" className={`payment-option ${greenHL('upi-method')}`} onClick={() => handleSelectPaymentMethod('upi')}><span className="category-icon"><Zap size={22} /></span><div><strong>UPI</strong><span>Pay using any UPI app</span></div><ChevronRight size={20} />{isGreen('upi-method') && <span className="green-indicator" />}</button>
              <button id="card-method" className={`payment-option ${greenHL('card-method')}`} onClick={() => handleSelectPaymentMethod('card')}><span className="category-icon"><CreditCard size={22} /></span><div><strong>Credit or debit card</strong><span>Visa, Mastercard & RuPay</span></div><ChevronRight size={20} />{isGreen('card-method') && <span className="green-indicator" />}</button>
              <button id="netbanking-method" className={`payment-option ${greenHL('netbanking-method')}`} onClick={() => handleSelectPaymentMethod('netbanking')}><span className="category-icon"><Landmark size={22} /></span><div><strong>Net banking</strong><span>All major banks</span></div><ChevronRight size={20} />{isGreen('netbanking-method') && <span className="green-indicator" />}</button>
            </div>
          </div>
        )}

        {screen === 'METHOD' && (
          <div className="journey-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={() => navigateBack('AMOUNT')}><ArrowLeft size={17} /> Payment method{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>Confirm payment</h1>
            <div className="review-card">
              <div><span>{bill.fromLabel}</span><strong>{bill.provider}</strong></div>
              <div><span>{bill.numberRowLabel}</span><strong>{consumerNumber.trim()}</strong></div>
              <div><span>Method</span><strong>{selectedPaymentMethod === 'card' ? 'Card' : selectedPaymentMethod === 'netbanking' ? 'Net banking' : 'UPI'}</strong></div>
              <div><span>Total</span><strong>{rupeesExact(activeBillAmount)}</strong></div>
            </div>
            <button id="review-pay" className={`primary-button danger-button ${greenHL('review-pay')}`} onClick={() => navigateStep('CONFIRM')}><ShieldCheck size={18} /> Continue to payment{isGreen('review-pay') && <span className="green-indicator" />}</button>
          </div>
        )}

        {screen === 'CONFIRM' && (
          <div className="journey-page confirmation-page">
            <div className="warning-icon"><ShieldCheck size={28} /></div>
            <span className="eyebrow">Safety confirmation</span><h1>Pay {rupeesExact(activeBillAmount)}?</h1>
            <p>Saarthi will never enter or read your OTP. Confirm only if you initiated this payment.</p>
            <button id="confirm-payment" className={`primary-button ${greenHL('confirm-payment')}`} onClick={handleBillConfirm}><Check size={18} /> Confirm & pay{isGreen('confirm-payment') && <span className="green-indicator" />}</button>
            <button id="confirm-cancel-btn" className={`secondary-button ${greenHL('confirm-cancel-btn')}`} onClick={() => navigateBack('METHOD')}>Cancel{isGreen('confirm-cancel-btn') && <span className="green-indicator" />}</button>
          </div>
        )}

        {screen === 'SUCCESS' && (
          <div className="journey-page confirmation-page success-page">
            <div className="success-icon"><Check size={34} /></div>
            <span className="eyebrow">Payment complete</span><h1>{rupees(activeBillAmount)} paid</h1><p>{bill.successText}</p>
            <button id="success-close" className={`primary-button ${greenHL('success-close')}`} onClick={finishFlow}>Done{isGreen('success-close') && <span className="green-indicator" />}</button>
          </div>
        )}

        {/* ─── TRAVEL ─── */}
        {screen === 'TRAVEL' && (
          <div className="journey-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={goHome}><ArrowLeft size={17} /> All services{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>Travel</h1><p className="page-subtitle">Book train and bus tickets</p>
            <div className="category-list">
              <button id="train-option" className={`category-row ${greenHL('train-option')}`} onClick={() => openTravel('train')}><span className="category-icon"><TrainFront size={22} /></span><div><strong>Train</strong><span>Search and book tickets</span></div><ChevronRight size={20} />{isGreen('train-option') && <span className="green-indicator" />}</button>
              <button id="bus-option" className={`category-row ${greenHL('bus-option')}`} onClick={() => openTravel('bus')}><span className="category-icon"><Bus size={22} /></span><div><strong>Bus</strong><span>Search and book tickets</span></div><ChevronRight size={20} />{isGreen('bus-option') && <span className="green-indicator" />}</button>
            </div>
          </div>
        )}

        {screen === 'TRAVEL_SEARCH' && (
          <div className="journey-page form-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={() => navigateBack('TRAVEL')}><ArrowLeft size={17} /> Travel{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>{travelMode === 'bus' ? 'Bus tickets' : 'Train tickets'}</h1>
            <label htmlFor="from-input">From</label>
            <input
              id="from-input"
              className={`text-input ${greenHL('from-input')}`}
              value={fromCity}
              onChange={(event) => {
                setFromCity(event.target.value)
                clearFieldError('from-input')
                clearFieldError('to-input')
              }}
              placeholder={travelMode === 'bus' ? 'From city (e.g. Mumbai)' : 'From station (e.g. Mumbai)'}
            />
            {fieldErrors['from-input'] && <p className="field-hint" role="alert">{fieldErrors['from-input']}</p>}

            <label htmlFor="to-input">To</label>
            <input
              id="to-input"
              className={`text-input ${greenHL('to-input')}`}
              value={toCity}
              onChange={(event) => {
                setToCity(event.target.value)
                clearFieldError('to-input')
              }}
              placeholder={travelMode === 'bus' ? 'To city (e.g. Pune)' : 'To station (e.g. Pune)'}
            />
            {fieldErrors['to-input'] && <p className="field-hint" role="alert">{fieldErrors['to-input']}</p>}

            <label htmlFor="travel-date-input">Travel date</label>
            <input
              id="travel-date-input"
              type="date"
              min={TODAY_ISO}
              className={`text-input ${greenHL('travel-date-input')}`}
              value={travelDate}
              onChange={(event) => {
                setTravelDate(event.target.value)
                clearFieldError('travel-date-input')
              }}
            />
            {fieldErrors['travel-date-input'] && <p className="field-hint" role="alert">{fieldErrors['travel-date-input']}</p>}

            <button id="travel-search-btn" className={`primary-button ${greenHL('travel-search-btn')}`} onClick={handleTravelSearch}><Search size={18} /> Search{isGreen('travel-search-btn') && <span className="green-indicator" />}</button>
          </div>
        )}

        {screen === 'TRAVEL_RESULTS' && (
          <div className="journey-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={() => navigateBack('TRAVEL_SEARCH')}><ArrowLeft size={17} /> Search{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>{fromName} → {toName}</h1>
            <p className="page-subtitle">{rides.length} {travelMode === 'train' ? 'trains' : 'buses'} available · {travelDate}</p>
            <div className="category-list">
              {rides.map((ride, index) => {
                const btnId = index === 0 ? 'first-result-book' : `ride-book-${index}`
                return (
                  <div key={ride.id} className="list-card">
                    <div className="list-info"><strong>{ride.name}</strong><span>{ride.time} · {ride.duration}</span></div>
                    <strong className="list-price">{rupees(ride.fare)}</strong>
                    <button id={btnId} className={`small-button ${greenHL(btnId)}`} onClick={() => handleTravelBook(ride)}>Book{isGreen(btnId) && <span className="green-indicator" />}</button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {screen === 'TRAVEL_CONFIRM' && selectedRide && (
          <div className="journey-page confirmation-page">
            <div className="warning-icon"><ShieldCheck size={28} /></div>
            <span className="eyebrow">Safety confirmation</span><h1>Pay {rupees(selectedRide.fare)}?</h1>
            <div className="review-card">
              <div><span>{travelMode === 'train' ? 'Train' : 'Bus'}</span><strong>{selectedRide.name}</strong></div>
              <div><span>Route</span><strong>{fromName} → {toName}</strong></div>
              <div><span>Date</span><strong>{travelDate}</strong></div>
              <div><span>Time</span><strong>{selectedRide.time}</strong></div>
              <div><span>Fare</span><strong>{rupees(selectedRide.fare)}</strong></div>
            </div>
            <p>Saarthi will never enter or read your OTP. Confirm only if you started this booking.</p>
            <button id="travel-confirm" className={`primary-button ${greenHL('travel-confirm')}`} onClick={handleTravelConfirm}><Check size={18} /> Confirm & pay{isGreen('travel-confirm') && <span className="green-indicator" />}</button>
            <button id="confirm-cancel-btn" className={`secondary-button ${greenHL('confirm-cancel-btn')}`} onClick={() => navigateBack('TRAVEL_RESULTS')}>Cancel{isGreen('confirm-cancel-btn') && <span className="green-indicator" />}</button>
          </div>
        )}

        {screen === 'TRAVEL_SUCCESS' && selectedRide && (
          <div className="journey-page confirmation-page success-page">
            <div className="success-icon"><Check size={34} /></div>
            <span className="eyebrow">Ticket booked</span><h1>{rupees(selectedRide.fare)} paid</h1>
            <p>Your {travelMode === 'train' ? 'train' : 'bus'} ticket from {fromName} to {toName} ({travelDate}) is booked on {selectedRide.name}.</p>
            <button id="success-close" className={`primary-button ${greenHL('success-close')}`} onClick={finishFlow}>Done{isGreen('success-close') && <span className="green-indicator" />}</button>
          </div>
        )}

        {/* ─── SHOPPING (Groceries) ─── */}
        {screen === 'SHOPPING' && (
          <div className="journey-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={goHome}><ArrowLeft size={17} /> All services{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>Groceries</h1><p className="page-subtitle">Daily essentials · select one or more items</p>
            <div id="grocery-search" className={`search grocery-search ${greenHL('grocery-search')}`}>
              <Search size={19} />
              <input id="grocery-search-input" value={groceryQuery} onChange={(event) => setGroceryQuery(event.target.value)} placeholder="Search for an item" aria-label="Search for an item" />
              {isGreen('grocery-search') && <span className="green-indicator" />}
            </div>
            {fieldErrors['shop-cart'] && <p className="field-hint" role="alert">{fieldErrors['shop-cart']}</p>}
            <div className="category-list">
              {filteredItems.length === 0 && <p className="page-subtitle">No items found. Try another word.</p>}
              {filteredItems.map((item) => {
                const btnId = `order-item-${item.id}`
                const qty = cart[item.id] ?? 0
                return (
                  <div key={item.id} className="list-card">
                    <div className="list-info"><strong>{item.name}</strong><span>{item.unit}</span></div>
                    <strong className="list-price">{rupees(item.price)}</strong>
                    {qty === 0 ? (
                      <button id={btnId} className={`small-button ${greenHL(btnId)}`} onClick={() => addToCart(item.id)}>
                        Add{isGreen(btnId) && <span className="green-indicator" />}
                      </button>
                    ) : (
                      <div id={btnId} className={`qty-stepper ${greenHL(btnId)}`}>
                        <button type="button" className="qty-btn" aria-label={`Remove ${item.name}`} onClick={() => removeFromCart(item.id)}>−</button>
                        <span className="qty-val">{qty}</span>
                        <button type="button" className="qty-btn" aria-label={`Add ${item.name}`} onClick={() => addToCart(item.id)}>+</button>
                        {isGreen(btnId) && <span className="green-indicator" />}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            {cartCount > 0 && (
              <div className="cart-summary-bar">
                <div className="cart-summary-info">
                  <strong>{cartCount} {cartCount === 1 ? 'item' : 'items'} in order</strong>
                  <span>Total: {rupees(cartTotal)}</span>
                </div>
                <button
                  id="shop-confirm-order-btn"
                  className={`primary-button ${greenHL('shop-confirm-order-btn')}`}
                  onClick={handleShopCheckout}
                >
                  <Check size={18} /> Confirm order ({rupees(cartTotal)})
                  {isGreen('shop-confirm-order-btn') && <span className="green-indicator" />}
                </button>
              </div>
            )}
          </div>
        )}

        {screen === 'SHOP_CONFIRM' && cartCount > 0 && (
          <div className="journey-page confirmation-page">
            <div className="warning-icon"><ShieldCheck size={28} /></div>
            <span className="eyebrow">Confirm order</span><h1>Pay {rupees(cartTotal)}?</h1>
            <div className="review-card">
              {cartEntries.map(({ item, qty }) => (
                <div key={item.id}>
                  <span>{item.name} × {qty} ({item.unit})</span>
                  <strong>{rupees(item.price * qty)}</strong>
                </div>
              ))}
              <div><span>Total</span><strong>{rupees(cartTotal)}</strong></div>
            </div>
            <p>Saarthi will never enter or read your OTP. Pay only if you placed this order.</p>
            <button id="shop-pay" className={`primary-button ${greenHL('shop-pay')}`} onClick={handleShopConfirm}><Check size={18} /> Place order & pay{isGreen('shop-pay') && <span className="green-indicator" />}</button>
            <button id="confirm-cancel-btn" className={`secondary-button ${greenHL('confirm-cancel-btn')}`} onClick={() => navigateBack('SHOPPING')}>Add more items{isGreen('confirm-cancel-btn') && <span className="green-indicator" />}</button>
          </div>
        )}

        {screen === 'SHOP_SUCCESS' && cartCount > 0 && (
          <div className="journey-page confirmation-page success-page">
            <div className="success-icon"><Check size={34} /></div>
            <span className="eyebrow">Order placed</span><h1>{rupees(cartTotal)} paid</h1>
            <p>Your order for {cartEntries.map(({ item, qty }) => `${item.name} (×${qty})`).join(', ')} has been placed.</p>
            <button id="success-close" className={`primary-button ${greenHL('success-close')}`} onClick={finishFlow}>Done{isGreen('success-close') && <span className="green-indicator" />}</button>
          </div>
        )}

        {/* ─── BANK ─── */}
        {screen === 'BANK' && (
          <div className="journey-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={goHome}><ArrowLeft size={17} /> All services{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>Bank</h1><p className="page-subtitle">Your account</p>
            <div id="bank-balance" className={`balance-card ${greenHL('bank-balance')}`}><span>Available balance</span><strong>{rupees(BALANCE)}</strong>{isGreen('bank-balance') && <span className="green-indicator" />}</div>
            <button id="send-money-btn" className={`primary-button ${greenHL('send-money-btn')}`} onClick={() => navigateStep('BANK_SEND')}><Send size={18} /> Send money{isGreen('send-money-btn') && <span className="green-indicator" />}</button>
          </div>
        )}

        {screen === 'BANK_SEND' && (
          <div className="journey-page form-page">
            <button id="page-back-btn" className={`back-link ${greenHL('page-back-btn')}`} onClick={() => navigateBack('BANK')}><ArrowLeft size={17} /> Bank{isGreen('page-back-btn') && <span className="green-indicator" />}</button>
            <h1>Send money</h1>
            <label htmlFor="payee-input">Mobile number or UPI ID</label>
            <input
              id="payee-input"
              className={`text-input ${greenHL('payee-input')}`}
              value={payee}
              onChange={(event) => {
                setPayee(event.target.value)
                clearFieldError('payee-input')
              }}
              placeholder="e.g. 9876543210 or name@upi"
            />
            {fieldErrors['payee-input'] && <p className="field-hint" role="alert">{fieldErrors['payee-input']}</p>}

            <label htmlFor="amount-input">Amount (₹)</label>
            <input
              id="amount-input"
              className={`text-input ${greenHL('amount-input')}`}
              inputMode="numeric"
              value={sendAmount}
              onChange={(event) => {
                setSendAmount(event.target.value.replace(/\D/g, ''))
                clearFieldError('amount-input')
              }}
              placeholder="Enter amount"
            />
            {fieldErrors['amount-input'] ? (
              <p className="field-hint" role="alert">{fieldErrors['amount-input']}</p>
            ) : (
              amountTooHigh && <p className="field-hint" role="alert">This is more than your balance of {rupees(BALANCE)}.</p>
            )}
            <button id="send-continue" className={`primary-button ${greenHL('send-continue')}`} onClick={handleBankContinue}>Continue <ChevronRight size={18} />{isGreen('send-continue') && <span className="green-indicator" />}</button>
          </div>
        )}

        {screen === 'BANK_CONFIRM' && (
          <div className="journey-page confirmation-page">
            <div className="warning-icon"><ShieldCheck size={28} /></div>
            <span className="eyebrow">Safety confirmation</span><h1>Send {rupees(amountNumber)}?</h1>
            <div className="review-card">
              <div><span>To</span><strong>{payee.trim()}</strong></div>
              <div><span>Amount</span><strong>{rupees(amountNumber)}</strong></div>
            </div>
            <p>Saarthi will never enter or read your OTP or PIN. Confirm only if you want to send this money.</p>
            <button id="bank-confirm" className={`primary-button ${greenHL('bank-confirm')}`} onClick={handleBankConfirm}><Check size={18} /> Confirm & send{isGreen('bank-confirm') && <span className="green-indicator" />}</button>
            <button id="confirm-cancel-btn" className={`secondary-button ${greenHL('confirm-cancel-btn')}`} onClick={() => navigateBack('BANK_SEND')}>Cancel{isGreen('confirm-cancel-btn') && <span className="green-indicator" />}</button>
          </div>
        )}

        {screen === 'BANK_SUCCESS' && (
          <div className="journey-page confirmation-page success-page">
            <div className="success-icon"><Check size={34} /></div>
            <span className="eyebrow">Money sent</span><h1>{rupees(amountNumber)} sent</h1>
            <p>Your money was sent to {payee.trim()}.</p>
            <button id="success-close" className={`primary-button ${greenHL('success-close')}`} onClick={finishFlow}>Done{isGreen('success-close') && <span className="green-indicator" />}</button>
          </div>
        )}
      </section>

      <nav className="bottom-nav"><button id="nav-home" className={`${screen === 'HOME' ? 'active' : ''} ${greenHL('nav-home')}`} onClick={goHome}><Home size={20} /><span>Home</span>{isGreen('nav-home') && <span className="green-indicator" />}</button><button id="nav-payments" className={`${screen === 'BILL_PAYMENT' || screen === 'ELECTRICITY' || screen === 'CONSUMER' || screen === 'AMOUNT' || screen === 'METHOD' || screen === 'CONFIRM' || screen === 'SUCCESS' ? 'active' : ''} ${greenHL('nav-payments')}`} onClick={() => navigateStep('BILL_PAYMENT')}><WalletCards size={20} /><span>Payments</span>{isGreen('nav-payments') && <span className="green-indicator" />}</button><button id="nav-account" className={`${screen === 'BANK' || screen === 'BANK_SEND' || screen === 'BANK_CONFIRM' || screen === 'BANK_SUCCESS' ? 'active' : ''} ${greenHL('nav-account')}`} onClick={() => navigateStep('BANK')}><CircleUserRound size={20} /><span>Account</span>{isGreen('nav-account') && <span className="green-indicator" />}</button></nav>

      {assistantOpen && (
        <div className={`saarthi-layer ${typing ? 'is-typing' : ''}`}>
          <aside ref={panelRef} className={`saarthi-panel ga-panel dock-${panelDock} ${assistantExpanded ? 'expanded' : 'compact'}`}>
            <div className="saarthi-head">
              <div className="assistant-brand">
                <span className="robot-mini"><span /><i /></span>
                <div>
                  <strong>Saarthi</strong>
                  <span>{activeGoal ? 'Guiding you' : 'Voice guide'}</span>
                </div>
              </div>
              <div className="head-actions">
                <button aria-label="Change language" onClick={cycleLanguage} title="Switch Hindi / English"><Languages size={16} /></button>
                <button
                  aria-label={assistantExpanded ? 'Minimize assistant' : 'Expand assistant'}
                  title={assistantExpanded ? 'Half screen' : 'Full view'}
                  onClick={() => setAssistantExpanded((prev) => !prev)}
                >
                  {assistantExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>
                <button
                  aria-label="Close assistant"
                  onClick={() => {
                    assistantOpenRef.current = false
                    voiceSessionActiveRef.current = false
                    isSpeakingRef.current = false
                    setSpeaking(false)
                    if (speechFallbackTimerRef.current) {
                      clearTimeout(speechFallbackTimerRef.current)
                      speechFallbackTimerRef.current = null
                    }
                    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
                    abortRecognition()
                    setAssistantExpanded(false)
                    setAssistantOpen(false)
                  }}
                >×</button>
              </div>
            </div>

            <div className="lang-pills" role="group" aria-label="Language options">
              <button type="button" className={language === 'hi' ? 'active' : ''} onClick={() => switchLanguage('hi')}>हिंदी</button>
              <button type="button" className={language === 'hinglish' ? 'active' : ''} onClick={() => switchLanguage('hinglish')}>Hinglish</button>
              <button type="button" className={language === 'en' ? 'active' : ''} onClick={() => switchLanguage('en')}>English</button>
            </div>

            {assistantExpanded && (
              <>
                <div className="ga-body" ref={chatScrollRef}>
                  <div className="ga-hero">
                    <div className="robot-mini-stage" aria-hidden="true">
                      <div className="robot"><div className="robot-antenna" /><div className="robot-head"><div className="robot-eye left" /><div className="robot-eye right" /><div className="robot-mouth" /></div><div className="robot-neck" /><div className="robot-body"><div className="robot-core"><Sparkles size={17} /></div></div></div>
                    </div>
                    <div className="ga-dots" aria-hidden="true"><span /><span /><span /><span /></div>
                  </div>

                  <div className="chat-thread" aria-live="polite">
                    {chatHistory.map((turn, index) => {
                      const isLatest = index === chatHistory.length - 1
                      return (
                        <div key={turn.id} className={`chat-turn ${turn.role}`}>
                          <div className={`msg-bubble ${turn.role}`}>
                            {turn.role === 'assistant' && <span className="speaker-name">Saarthi</span>}
                            <p>{turn.text}</p>
                          </div>
                          {isLatest && turn.role === 'assistant' && turn.chips && turn.chips.length > 0 && (
                            <div className="quick-chips">
                              {turn.chips.map((chip) => (
                                <button key={chip.label} type="button" className="quick-chip" onClick={() => handleUserQuery(chip.query)}>
                                  {chip.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}

                    {listening && (
                      <div className="chat-turn user">
                        <div className="msg-bubble user live-hearing">
                          <p>{liveTranscript || '...'}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <form className="chat-input-row" onSubmit={handleChatSubmit}>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    placeholder={UI_TEXT[language].placeholder}
                    aria-label="Ask Saarthi"
                  />
                  <button type="submit" aria-label="Send message"><Send size={16} /></button>
                </form>
              </>
            )}

            {!assistantExpanded && listening && liveTranscript && (
              <div className="compact-live-transcript">{liveTranscript}</div>
            )}

            <div className="assistant-footer">
              <span className="language-tag">{language === 'hi' ? 'हिंदी' : language === 'hinglish' ? 'Hinglish' : 'English'}</span>
              <button type="button" className={`mic-button ${listening ? 'listening' : ''}`} onClick={startListening} aria-label={listening ? 'Stop and send' : 'Speak'}>
                {listening ? <Square size={18} fill="currentColor" /> : <Mic size={22} />}
              </button>
              <span className="mic-label">
                {speaking
                  ? (language === 'hi' ? 'सारथी बोल रहा है...' : language === 'en' ? 'Saarthi is speaking...' : 'Saarthi bol raha hai...')
                  : listening
                    ? UI_TEXT[language].listening
                    : UI_TEXT[language].tapSpeak}
              </span>
            </div>
          </aside>
        </div>
      )}

      {!assistantOpen && (
        <div className="saarthi-launcher">
          <div className="saarthi-callout">
            <span>{calloutHindi ? 'आपका सहायक' : 'Your Assistant'}</span>
          </div>
          <button
            className="open-saarthi"
            onClick={() => {
              assistantOpenRef.current = true
              voiceSessionActiveRef.current = true
              saarthiEngagedRef.current = true
              consecutiveErrorCountRef.current = 0
              setAssistantOpen(true)
              if (screen !== 'HOME') {
                if (!activeGoal) {
                  const inferred = inferGoalFromScreen(screen)
                  if (inferred) setActiveGoal(inferred)
                }
                lastGuidedStepRef.current = ''
              } else {
                setTimeout(() => {
                  if (assistantOpenRef.current && voiceSessionActiveRef.current && !isSpeakingRef.current) {
                    startRecognitionRef.current()
                  }
                }, 150)
              }
            }}
          >
            <span className="robot-mini"><span /><i /></span>
            <strong>Saarthi</strong>
          </button>
        </div>
      )}
    </main>
  )
}

export default App
