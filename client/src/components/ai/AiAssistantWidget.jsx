import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Check,
  Edit3,
  Globe,
  History,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  Play,
  Plus,
  Scale,
  Send,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { aiApi } from '../../api/services.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import {
  AI_LANGUAGES,
  AI_SUGGESTED_PROMPTS,
  AI_WELCOME_MESSAGE
} from '../../constants/aiLanguages.js';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant.js';
import {
  AiComparisonTable,
  AiProductCards,
  PendingCartConfirmationCard
} from './AiProductCards.jsx';

function renderSafeFormattedText(text) {
  const lines = String(text || '').split('\n');
  return lines.map((line, lineIdx) => {
    const segments = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <Fragment key={lineIdx}>
        {segments.map((seg, segIdx) => {
          if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
            return (
              <strong key={segIdx} className="font-bold text-adkart-navy">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          return <Fragment key={segIdx}>{seg}</Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </Fragment>
    );
  });
}

function getGuestSessionId() {
  const key = 'adkart_ai_guest_session';
  let existing = sessionStorage.getItem(key);
  if (!existing) {
    existing = `guest-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(key, existing);
  }
  return existing;
}

function makeWelcomeEntry() {
  return {
    id: 'welcome',
    role: 'assistant',
    text: AI_WELCOME_MESSAGE,
    language: 'en-IN',
    products: [],
    comparison: null,
    pendingAction: null
  };
}

export function AiAssistantWidget() {
  const { isAuthenticated } = useAuth();
  const { addItem, removeItem, updateQuantity } = useCart();
  const { showToast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [language, setLanguage] = useState('en-IN');
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([makeWelcomeEntry()]);
  const [historyList, setHistoryList] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [selectedCompareIds, setSelectedCompareIds] = useState([]);
  const [feedbackMap, setFeedbackMap] = useState({});

  const scrollRef = useRef(null);
  const sendMessageRef = useRef(null);

  const voice = useVoiceAssistant({
    language,
    onFinalTranscript: (spokenText) => {
      setInput(spokenText);
      sendMessageRef.current?.(spokenText, { spoken: true });
    }
  });

  useEffect(() => {
    if (scrollRef.current && isOpen && !isMinimized) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, isOpen, isMinimized]);

  const loadHistoryList = async () => {
    if (!isAuthenticated) {
      setHistoryList([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const data = await aiApi.history();
      setHistoryList(data.conversations || []);
    } catch {
      // Ignore transient history load error
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (showHistory && isAuthenticated) {
      loadHistoryList();
    }
  }, [showHistory, isAuthenticated]);

  const sendMessage = async (overrideText, options = {}) => {
    const cleanText = String(overrideText ?? input).trim();
    if (!cleanText || sending) return;

    setInput('');
    voice.clearVoiceError();

    const userEntry = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: cleanText,
      language
    };

    const nextMessages = [...messages, userEntry];
    setMessages(nextMessages);
    setSending(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-12)
        .map((m) => ({ role: m.role, text: m.text }));

      const lastProducts = [...messages]
        .reverse()
        .find((m) => Array.isArray(m.products) && m.products.length > 0)?.products;

      const data = await aiApi.chat({
        message: cleanText,
        language,
        conversationId: isAuthenticated ? conversationId : null,
        guestSessionId: isAuthenticated ? undefined : getGuestSessionId(),
        history: historyPayload,
        recentProductIds: lastProducts ? lastProducts.map((p) => p._id) : []
      });

      if (data.conversationId && isAuthenticated) {
        setConversationId(data.conversationId);
      }
      if (data.language) {
        setLanguage(data.language);
      }

      const assistantEntry = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        language: data.language || language,
        products: data.products || [],
        comparison: data.comparison || null,
        pendingAction: data.pendingAction || null,
        toolsUsed: data.toolsUsed || [],
        queryText: cleanText
      };

      setMessages((prev) => [...prev, assistantEntry]);

      if (autoSpeak || options.spoken) {
        voice.speak(data.reply, data.language || language);
      }
    } catch (error) {
      const errMsg =
        error?.response?.data?.message ||
        'I encountered a temporary connection issue. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: errMsg,
          language,
          products: []
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  sendMessageRef.current = sendMessage;

  const handleToggleCompare = (productId) => {
    setSelectedCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 4) {
        showToast('Select up to 4 products to compare.', 'info');
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleCompareSelected = async () => {
    if (selectedCompareIds.length < 2 || sending) return;
    setSending(true);
    try {
      const data = await aiApi.compare({ productIds: selectedCompareIds, language });
      setMessages((prev) => [
        ...prev,
        {
          id: `cmp-${Date.now()}`,
          role: 'assistant',
          text: `Here is your side-by-side comparison of ${data.products.length} selected ADKart products.`,
          language,
          products: [],
          comparison: data.comparison
        }
      ]);
      setSelectedCompareIds([]);
    } catch (error) {
      showToast(error?.response?.data?.message || 'Comparison failed.', 'error');
    } finally {
      setSending(false);
    }
  };

  // Explicit confirmation gate before mutating ADKart shopping cart
  const handleRequestAddToCart = (product) => {
    const pendingAction = {
      type: 'ADD_TO_CART',
      productId: product._id,
      slug: product.slug,
      title: product.title,
      brand: product.brand,
      image: product.image,
      sellingPrice: product.sellingPrice,
      price: product.price,
      discountPercent: product.discountPercent,
      stock: product.stock,
      quantity: 1,
      status: 'pending_confirmation',
      _productSnapshot: product
    };

    setMessages((prev) => [
      ...prev,
      {
        id: `confirm-${Date.now()}`,
        role: 'assistant',
        text: `Confirm before I add **${product.title}** to your ADKart shopping kart:`,
        language,
        products: [],
        pendingAction
      }
    ]);
  };

  const handleConfirmPendingAction = async (msgId, action) => {
    let ok = false;
    if (action.type === 'REMOVE_FROM_CART') {
      await removeItem(action.productId);
      ok = true;
    } else if (action.type === 'UPDATE_CART') {
      await updateQuantity(action.productId, action.quantity || 1);
      ok = true;
    } else {
      const productPayload = action._productSnapshot || {
        _id: action.productId,
        slug: action.slug,
        title: action.title,
        brand: action.brand,
        price: action.price || action.sellingPrice,
        discountPercent: action.discountPercent || 0,
        sellingPrice: action.sellingPrice,
        stock: action.stock ?? 10,
        images: action.image ? [{ url: action.image }] : []
      };
      ok = await addItem(productPayload, action.quantity || 1);
    }

    if (ok) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? { ...m, pendingAction: { ...m.pendingAction, status: 'confirmed' } }
            : m
        )
      );
    }
  };

  const handleCancelPendingAction = (msgId) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? { ...m, pendingAction: { ...m.pendingAction, status: 'cancelled' } }
          : m
      )
    );
  };

  const handleFeedback = async (msg, rating) => {
    setFeedbackMap((prev) => ({ ...prev, [msg.id]: rating }));
    try {
      await aiApi.feedback({
        rating,
        conversationId,
        queryText: msg.queryText || msg.text?.slice(0, 120),
        language: msg.language || language
      });
      showToast('Feedback saved. Thank you!', 'success');
    } catch {
      // ignore non-critical telemetry error
    }
  };

  const handleNewChat = () => {
    voice.stopSpeaking();
    setConversationId(null);
    setMessages([makeWelcomeEntry()]);
    setSelectedCompareIds([]);
    setShowHistory(false);
  };

  const handleLoadConversation = async (id) => {
    try {
      const data = await aiApi.historyDetail(id);
      const conv = data.conversation;
      setConversationId(conv._id);
      if (conv.language) setLanguage(conv.language);
      setMessages(
        conv.messages?.length
          ? conv.messages.map((m, i) => ({
              id: m._id || `${conv._id}-${i}`,
              role: m.role,
              text: m.text,
              language: m.language || conv.language,
              products: m.products || [],
              comparison: m.comparison || null,
              pendingAction: m.pendingAction || null
            }))
          : [makeWelcomeEntry()]
      );
      setShowHistory(false);
    } catch {
      showToast('Could not load saved conversation.', 'error');
    }
  };

  const handleRenameConversation = async (id) => {
    const clean = editingTitle.trim();
    if (!clean) {
      setEditingId(null);
      return;
    }
    try {
      await aiApi.updateHistory(id, { title: clean });
      setHistoryList((prev) =>
        prev.map((c) => (c._id === id ? { ...c, title: clean } : c))
      );
      setEditingId(null);
    } catch {
      showToast('Could not rename conversation.', 'error');
    }
  };

  const handleDeleteConversation = async (id) => {
    try {
      await aiApi.deleteHistory(id);
      setHistoryList((prev) => prev.filter((c) => c._id !== id));
      if (conversationId === id) {
        handleNewChat();
      }
      showToast('Conversation deleted.', 'info');
    } catch {
      showToast('Could not delete conversation.', 'error');
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          setIsMinimized(false);
        }}
        aria-label="Open ADKart AI Shopping Assistant"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full bg-adkart-navy hover:bg-adkart-navy-light text-white pl-3.5 pr-4 py-3 shadow-2xl border-2 border-adkart-orange transition transform hover:scale-[1.03]"
      >
        <span className="w-8 h-8 rounded-full bg-adkart-orange flex items-center justify-center shrink-0">
          <Sparkles size={17} className="text-white" />
        </span>
        <div className="text-left hidden sm:block">
          <p className="text-xs font-extrabold leading-none">ADKart AI</p>
          <p className="text-[10px] text-slate-300 mt-0.5 leading-none">Voice & Smart Shopper</p>
        </div>
      </button>
    );
  }

  return (
    <div
      className={`fixed z-50 transition-all ${
        isMinimized
          ? 'bottom-5 right-5 w-72'
          : isExpanded
          ? 'inset-3 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[680px] sm:h-[84vh]'
          : 'inset-x-2 bottom-2 top-14 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[430px] sm:h-[640px]'
      } flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-adkart-bg`}
    >
      {/* Header */}
      <div className="bg-adkart-navy text-white px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-adkart-orange flex items-center justify-center shrink-0">
            <Bot size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold truncate leading-tight">ADKart AI Assistant</h2>
            <p className="text-[10px] text-slate-300 truncate leading-tight">
              Gemini Smart Search • 7 Languages • Voice
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setAutoSpeak((v) => !v)}
            title={autoSpeak ? 'Mute automatic voice replies' : 'Auto-speak AI replies'}
            className={`p-1.5 rounded-lg transition ${
              autoSpeak ? 'bg-adkart-orange text-white' : 'text-slate-200 hover:bg-adkart-navy-light'
            }`}
          >
            {autoSpeak ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            title="Chat History"
            className={`p-1.5 rounded-lg transition ${
              showHistory ? 'bg-adkart-orange text-white' : 'text-slate-200 hover:bg-adkart-navy-light'
            }`}
          >
            <History size={15} />
          </button>
          <button
            type="button"
            onClick={handleNewChat}
            title="New Conversation"
            className="p-1.5 rounded-lg text-slate-200 hover:bg-adkart-navy-light transition"
          >
            <Plus size={15} />
          </button>
          {!isMinimized && (
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              title={isExpanded ? 'Compact size' : 'Expand window'}
              className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-200 hover:bg-adkart-navy-light transition"
            >
              {isExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsMinimized((v) => !v)}
            title={isMinimized ? 'Restore chat' : 'Minimize'}
            className="p-1.5 rounded-lg text-slate-200 hover:bg-adkart-navy-light transition text-xs font-bold px-2"
          >
            {isMinimized ? 'Open' : '—'}
          </button>
          <button
            type="button"
            onClick={() => {
              voice.stopSpeaking();
              voice.stopListening();
              setIsOpen(false);
            }}
            title="Close Assistant"
            className="p-1.5 rounded-lg text-slate-200 hover:bg-red-500/80 transition"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Language + Speech Toolbar */}
          <div className="bg-white border-b border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
            <label className="flex items-center gap-1.5 text-adkart-navy font-semibold">
              <Globe size={13} className="text-adkart-orange" />
              <select
                aria-label="Select AI Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-adkart-navy focus:outline-none focus:border-adkart-orange"
              >
                {AI_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </select>
            </label>

            {voice.speakingState !== 'idle' ? (
              <div className="flex items-center gap-1">
                {voice.speakingState === 'speaking' ? (
                  <button
                    type="button"
                    onClick={voice.pauseSpeaking}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-adkart-navy font-semibold"
                  >
                    <Pause size={12} />
                    Pause
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={voice.resumeSpeaking}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-adkart-orange font-semibold"
                  >
                    <Play size={12} />
                    Resume
                  </button>
                )}
                <button
                  type="button"
                  onClick={voice.stopSpeaking}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-semibold"
                >
                  <Square size={11} />
                  Stop
                </button>
              </div>
            ) : (
              voice.voices.length > 0 && (
                <select
                  aria-label="Select Speech Voice"
                  value={voice.selectedVoiceURI}
                  onChange={(e) => voice.setSelectedVoiceURI(e.target.value)}
                  className="max-w-[165px] truncate bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-adkart-muted focus:outline-none"
                >
                  {voice.voices.slice(0, 12).map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              )
            )}
          </div>

          {voice.ttsNotice && (
            <div className="bg-amber-50 border-b border-amber-200 px-3 py-1 text-[11px] text-amber-800">
              {voice.ttsNotice}
            </div>
          )}

          {/* History Drawer Overlay */}
          {showHistory ? (
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-white">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-adkart-navy">
                  Saved Chat History
                </h3>
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="text-xs font-semibold text-adkart-orange hover:underline"
                >
                  + Start Fresh Chat
                </button>
              </div>

              {!isAuthenticated ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-adkart-muted">
                  <p className="font-bold text-adkart-navy">Guest Temporary Session</p>
                  <p className="mt-1">
                    Sign in to save, rename, revisit, and manage your shopping conversations across devices.
                  </p>
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="inline-block mt-2.5 px-3 py-1.5 rounded-lg bg-adkart-navy text-white font-semibold"
                  >
                    Sign In
                  </Link>
                </div>
              ) : historyLoading ? (
                <p className="text-xs text-adkart-muted py-4 text-center">Loading conversations...</p>
              ) : historyList.length === 0 ? (
                <p className="text-xs text-adkart-muted py-4 text-center">
                  No saved conversations yet. Send a message to start one!
                </p>
              ) : (
                historyList.map((conv) => (
                  <div
                    key={conv._id}
                    className={`rounded-xl border p-2.5 transition ${
                      conversationId === conv._id
                        ? 'border-adkart-orange bg-orange-50/40'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {editingId === conv._id ? (
                        <div className="flex-1 flex items-center gap-1">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            className="flex-1 text-xs border border-slate-300 rounded px-2 py-1"
                          />
                          <button
                            type="button"
                            onClick={() => handleRenameConversation(conv._id)}
                            className="p-1 text-emerald-700"
                          >
                            <Check size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleLoadConversation(conv._id)}
                          className="flex-1 text-left min-w-0"
                        >
                          <p className="text-xs font-bold text-adkart-navy truncate">{conv.title}</p>
                          <p className="text-[11px] text-adkart-muted truncate mt-0.5">
                            {conv.lastMessagePreview}
                          </p>
                        </button>
                      )}

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(conv._id);
                            setEditingTitle(conv.title);
                          }}
                          title="Rename chat"
                          className="p-1 text-adkart-muted hover:text-adkart-navy"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteConversation(conv._id)}
                          title="Delete chat"
                          className="p-1 text-adkart-muted hover:text-red-600"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            /* Chat Messages Stream */
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-sm ${
                        isUser
                          ? 'bg-adkart-navy text-white rounded-br-sm'
                          : 'bg-white text-adkart-ink border border-slate-200 rounded-bl-sm'
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words">
                        {isUser ? msg.text : renderSafeFormattedText(msg.text)}
                      </div>

                      {!isUser && msg.id === 'welcome' && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {AI_SUGGESTED_PROMPTS.map((promptText) => (
                            <button
                              key={promptText}
                              type="button"
                              onClick={() => sendMessage(promptText)}
                              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-orange-50 hover:text-adkart-orange text-adkart-navy text-[11px] font-semibold border border-slate-200 transition text-left"
                            >
                              {promptText}
                            </button>
                          ))}
                        </div>
                      )}

                      {!isUser && msg.products?.length > 0 && (
                        <AiProductCards
                          products={msg.products}
                          selectedCompareIds={selectedCompareIds}
                          onToggleCompare={handleToggleCompare}
                          onRequestAddToCart={handleRequestAddToCart}
                          onNavigate={() => setIsMinimized(true)}
                        />
                      )}

                      {!isUser && msg.comparison && (
                        <AiComparisonTable comparison={msg.comparison} />
                      )}

                      {!isUser && msg.pendingAction && (
                        <PendingCartConfirmationCard
                          pendingAction={msg.pendingAction}
                          onConfirm={(act) => handleConfirmPendingAction(msg.id, act)}
                          onCancel={() => handleCancelPendingAction(msg.id)}
                        />
                      )}

                      {!isUser && msg.toolsUsed?.includes('getStorePolicies') && (
                        <div className="mt-2 pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px]">
                          <a
                            href="mailto:support@adkart.in?subject=ADKart%20Customer%20Support%20Escalation"
                            className="font-bold text-adkart-orange hover:underline"
                          >
                            Escalate to ADKart Support →
                          </a>
                          <Link to="/orders" className="font-semibold text-adkart-navy hover:underline">
                            Open My Orders
                          </Link>
                        </div>
                      )}
                    </div>

                    {!isUser && msg.id !== 'welcome' && (
                      <div className="mt-1 px-1 flex items-center gap-2 text-[11px] text-adkart-muted">
                        <button
                          type="button"
                          onClick={() => voice.speak(msg.text, msg.language || language)}
                          title="Read aloud"
                          className="inline-flex items-center gap-1 hover:text-adkart-navy"
                        >
                          <Volume2 size={12} />
                          Listen
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFeedback(msg, 'up')}
                          title="Helpful"
                          className={`p-0.5 rounded ${
                            feedbackMap[msg.id] === 'up'
                              ? 'text-emerald-600'
                              : 'hover:text-adkart-navy'
                          }`}
                        >
                          <ThumbsUp size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFeedback(msg, 'down')}
                          title="Not helpful"
                          className={`p-0.5 rounded ${
                            feedbackMap[msg.id] === 'down'
                              ? 'text-red-600'
                              : 'hover:text-adkart-navy'
                          }`}
                        >
                          <ThumbsDown size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}

              {sending && (
                <div className="flex items-start">
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-adkart-muted flex items-center gap-2 shadow-sm">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-adkart-orange animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-adkart-orange animate-bounce [animation-delay:120ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-adkart-orange animate-bounce [animation-delay:240ms]" />
                    </span>
                    Searching ADKart live catalog...
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Selected Compare Action Bar */}
          {selectedCompareIds.length >= 2 && !showHistory && (
            <div className="bg-orange-50 border-t border-orange-200 px-3 py-1.5 flex items-center justify-between text-xs shrink-0">
              <span className="font-semibold text-adkart-navy">
                {selectedCompareIds.length} products selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCompareIds([])}
                  className="text-adkart-muted hover:text-adkart-navy font-semibold"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleCompareSelected}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-adkart-navy text-white font-bold"
                >
                  <Scale size={12} />
                  Compare Now
                </button>
              </div>
            </div>
          )}

          {/* Voice Status / Error Banner */}
          {(voice.isListening || voice.voiceError) && !showHistory && (
            <div
              className={`px-3 py-1.5 text-[11px] flex items-center justify-between gap-2 border-t shrink-0 ${
                voice.isListening
                  ? 'bg-adkart-navy text-white border-adkart-navy-light'
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}
            >
              <span className="truncate">
                {voice.isListening
                  ? `Listening (${language})... ${voice.interimTranscript || 'Speak now'}`
                  : voice.voiceError}
              </span>
              {voice.voiceError && (
                <button type="button" onClick={voice.clearVoiceError} className="font-bold">
                  <X size={12} />
                </button>
              )}
            </div>
          )}

          {/* Composer */}
          {!showHistory && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="bg-white border-t border-slate-200 p-2.5 flex items-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={voice.startListening}
                title={voice.isListening ? 'Stop voice input' : `Speak in ${language}`}
                className={`p-2 rounded-xl border transition shrink-0 ${
                  voice.isListening
                    ? 'bg-red-600 text-white border-red-600 animate-pulse'
                    : voice.isSttSupported
                    ? 'bg-slate-50 text-adkart-navy border-slate-200 hover:border-adkart-orange'
                    : 'bg-slate-100 text-slate-400 border-slate-200'
                }`}
              >
                {voice.isListening ? <MicOff size={17} /> : <Mic size={17} />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask ADKart AI in 7 languages..."
                maxLength={1500}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm text-adkart-ink focus:outline-none focus:border-adkart-orange"
              />

              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="p-2 rounded-xl bg-adkart-orange hover:bg-adkart-orange-hover disabled:opacity-40 text-white transition shrink-0"
              >
                <Send size={17} />
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
