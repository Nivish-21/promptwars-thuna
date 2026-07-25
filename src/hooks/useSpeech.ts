"use client";

import { useEffect, useState } from "react";

type SpeechRecognitionEventLike = Event & {
  results: SpeechRecognitionResultList;
};
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export function useSpeech(lang: "en" | "ml") {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const speechAvailable =
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!speechAvailable) return;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, [speechAvailable]);

  const targetLang = lang === "ml" ? "ml-IN" : "en-IN";
  const matchedVoice = voices.find(
    (voice) =>
      voice.lang === targetLang || voice.lang.toLowerCase().startsWith(lang),
  );
  // No installed voice actually speaks Malayalam: the browser would silently
  // substitute a different-language voice and mispronounce the text, which is
  // worse than not offering playback at all.
  const ttsAvailable = speechAvailable && (lang !== "ml" || !!matchedVoice);

  function speak(text: string) {
    if (!ttsAvailable) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLang;
    if (matchedVoice) utterance.voice = matchedVoice;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }

  function listen(onTranscript: (transcript: string) => void) {
    const candidate = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition =
      candidate.SpeechRecognition ?? candidate.webkitSpeechRecognition;
    if (!Recognition) return false;
    const recognition = new Recognition();
    recognition.lang = lang === "ml" ? "ml-IN" : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) =>
      onTranscript(event.results[0][0].transcript);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    setIsListening(true);
    recognition.start();
    return true;
  }

  return {
    speak,
    stopSpeaking,
    listen,
    isSpeaking,
    isListening,
    speechAvailable,
    ttsAvailable,
  };
}
