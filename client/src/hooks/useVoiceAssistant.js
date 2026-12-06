import { useCallback, useEffect, useRef, useState } from 'react';
import { voiceLiveAdapter } from '../services/voiceLiveAdapter.js';

function cleanSpeechText(rawText) {
  return String(rawText || '')
    .replace(/\*\*/g, '')
    .replace(/[#`>_]/g, ' ')
    .replace(/₹/g, 'rupees ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function useVoiceAssistant({ language = 'en-IN', onFinalTranscript }) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [speakingState, setSpeakingState] = useState('idle'); // 'idle' | 'speaking' | 'paused'
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [ttsNotice, setTtsNotice] = useState('');

  const recognitionRef = useRef(null);
  const callbackRef = useRef(onFinalTranscript);
  callbackRef.current = onFinalTranscript;

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSttSupported = Boolean(SpeechRecognitionCtor);
  const isTtsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!isTtsSupported) return undefined;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices() || [];
      setVoices(list);
      const exactOrPrefix =
        list.find((v) => v.lang.toLowerCase() === language.toLowerCase()) ||
        list.find((v) => v.lang.toLowerCase().startsWith(language.split('-')[0].toLowerCase())) ||
        list.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (exactOrPrefix) {
        setSelectedVoiceURI((prev) => prev || exactOrPrefix.voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isTtsSupported, language]);

  // Reset selected voice preference cleanly when user switches language
  useEffect(() => {
    if (!voices.length) return;
    const langPrefix = language.split('-')[0].toLowerCase();
    const matched =
      voices.find((v) => v.lang.toLowerCase() === language.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matched) {
      setSelectedVoiceURI(matched.voiceURI);
      setTtsNotice('');
    } else {
      const fallbackEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      setSelectedVoiceURI(fallbackEn?.voiceURI || '');
      setTtsNotice(`Native ${language} voice unavailable in browser; using default voice fallback.`);
    }
  }, [language, voices]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore stop races
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const startListening = useCallback(() => {
    setVoiceError('');
    if (!SpeechRecognitionCtor) {
      setVoiceError('Voice input is unavailable in this browser. Please type your message below.');
      return;
    }

    if (isListening) {
      stopListening();
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = language;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
      };

      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalText += piece;
          } else {
            interim += piece;
          }
        }
        setInterimTranscript(interim.trim());
        if (finalText.trim()) {
          setInterimTranscript('');
          callbackRef.current?.(finalText.trim());
        }
      };

      recognition.onerror = (event) => {
        const code = event?.error || 'unknown';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setVoiceError('Microphone access was blocked. Allow microphone permission or type your question.');
        } else if (code === 'no-speech') {
          setVoiceError('No speech detected. Tap the microphone and speak clearly.');
        } else if (code === 'audio-capture') {
          setVoiceError('No working microphone found. Use text input below.');
        } else if (code !== 'aborted') {
          setVoiceError(`Voice recognition error (${code}). You can type your request below.`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      setIsListening(false);
      setVoiceError(err?.message || 'Unable to start voice recognition.');
    }
  }, [SpeechRecognitionCtor, isListening, language, stopListening]);

  const stopSpeaking = useCallback(() => {
    if (!isTtsSupported) return;
    window.speechSynthesis.cancel();
    setSpeakingState('idle');
  }, [isTtsSupported]);

  const pauseSpeaking = useCallback(() => {
    if (!isTtsSupported) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setSpeakingState('paused');
    }
  }, [isTtsSupported]);

  const resumeSpeaking = useCallback(() => {
    if (!isTtsSupported) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setSpeakingState('speaking');
    }
  }, [isTtsSupported]);

  const speak = useCallback(
    (text, targetLanguage = language) => {
      if (!isTtsSupported) {
        setTtsNotice('Speech synthesis is unavailable in this browser.');
        return;
      }
      const clean = cleanSpeechText(text);
      if (!clean) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = targetLanguage;
      utterance.rate = 1.0;

      const chosen =
        voices.find((v) => v.voiceURI === selectedVoiceURI) ||
        voices.find((v) => v.lang.toLowerCase() === targetLanguage.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetLanguage.split('-')[0].toLowerCase()));

      if (chosen) {
        utterance.voice = chosen;
      }

      utterance.onstart = () => setSpeakingState('speaking');
      utterance.onend = () => setSpeakingState('idle');
      utterance.onerror = () => setSpeakingState('idle');

      window.speechSynthesis.speak(utterance);
    },
    [isTtsSupported, language, selectedVoiceURI, voices]
  );

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      if (isTtsSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isTtsSupported]);

  return {
    isSttSupported,
    isTtsSupported,
    isListening,
    interimTranscript,
    voiceError,
    clearVoiceError: () => setVoiceError(''),
    startListening,
    stopListening,
    speakingState,
    speak,
    pauseSpeaking,
    resumeSpeaking,
    stopSpeaking,
    voices,
    selectedVoiceURI,
    setSelectedVoiceURI,
    ttsNotice,
    liveCapabilities: voiceLiveAdapter.getCapabilities()
  };
}
