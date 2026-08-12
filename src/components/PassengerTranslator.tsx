import React, { useState } from 'react';
import { DRIVER_PHRASES } from '../data/busanData';
import { Languages, Volume2, Globe, MessageSquare, Copy, Check } from 'lucide-react';

interface PassengerTranslatorProps {
  isDarkMode: boolean;
}

export const PassengerTranslator: React.FC<PassengerTranslatorProps> = ({ isDarkMode }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [lang, setLang] = useState<'english' | 'japanese' | 'chinese'>('english');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Prime speech synthesis voices for mobile browsers
  React.useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.getVoices();
        };
      }
    }
  }, []);

  const categories = ['전체', '목적지확인', '유료도로', '요금/결제', '안전/편의', '관광안내'];

  const filteredPhrases = DRIVER_PHRASES.filter(
    (p) => selectedCategory === '전체' || p.category === selectedCategory
  );

  const playAudioFallback = (text: string, langCode: string, id: string) => {
    try {
      const shortLang = langCode.split('-')[0];
      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${shortLang}&client=tw-ob`;
      const audio = new Audio(ttsUrl);
      audio.volume = 1.0;

      audio.onplay = () => setSpeakingId(id);
      audio.onended = () => setSpeakingId(null);
      audio.onerror = () => {
        setSpeakingId(null);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          setSpeakingId(null);
        });
      }
    } catch (err) {
      setSpeakingId(null);
    }
  };

  const speakText = (text: string, langCode: string, id: string) => {
    setSpeakingId(id);

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();

        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langCode;
        utterance.rate = 0.85;
        utterance.volume = 1.0;

        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          const matchedVoice = voices.find(
            (v) => v.lang.toLowerCase() === langCode.toLowerCase() || v.lang.startsWith(langCode.split('-')[0])
          );
          if (matchedVoice) {
            utterance.voice = matchedVoice;
          }
        }

        let hasStarted = false;

        utterance.onstart = () => {
          hasStarted = true;
          setSpeakingId(id);
        };

        utterance.onend = () => {
          setSpeakingId(null);
        };

        utterance.onerror = () => {
          if (!hasStarted) {
            playAudioFallback(text, langCode, id);
          } else {
            setSpeakingId(null);
          }
        };

        window.speechSynthesis.speak(utterance);

        // Smartphone WebKit safety timeout: if speech doesn't start in 350ms, trigger HTML5 TTS fallback
        setTimeout(() => {
          if (!hasStarted) {
            playAudioFallback(text, langCode, id);
          }
        }, 350);

        return;
      } catch (e) {
        console.warn('SpeechSynthesis error, fallback to audio element:', e);
      }
    }

    playAudioFallback(text, langCode, id);
  };

  const getLangCode = (l: 'english' | 'japanese' | 'chinese') => {
    if (l === 'english') return 'en-US';
    if (l === 'japanese') return 'ja-JP';
    return 'zh-CN';
  };

  return (
    <div className={`rounded-2xl p-4 sm:p-6 border transition-all ${
      isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <Languages className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-bold">외국인 승객 원터치 통역 카운터</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            운전 중 바로 읽기 편한 한글 발음 표기 및 버튼 클릭 시 승객에게 즉시 영어/일어/중국어 스피커 발음!
          </p>
        </div>

        {/* Target Language Toggle */}
        <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setLang('english')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              lang === 'english'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            🇺🇸 영어
          </button>
          <button
            onClick={() => setLang('japanese')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              lang === 'japanese'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            🇯🇵 일본어
          </button>
          <button
            onClick={() => setLang('chinese')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              lang === 'chinese'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            🇨🇳 중국어
          </button>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-3 mb-4 scrollbar-none">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCategory(c)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all border ${
              selectedCategory === c
                ? 'bg-amber-500 border-amber-600 text-slate-950 shadow-xs'
                : isDarkMode
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Phrases Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPhrases.map((item) => {
          const foreignText =
            lang === 'english' ? item.english : lang === 'japanese' ? item.japanese : item.chinese;
          const phonetic =
            lang === 'english'
              ? item.englishPhonetic
              : lang === 'japanese'
              ? item.japanesePhonetic
              : item.chinesePhonetic;

          const isSpeaking = speakingId === item.id;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400">
                    {item.category}
                  </span>
                  <button
                    onClick={() => speakText(foreignText, getLangCode(lang), item.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all shadow-xs ${
                      isSpeaking
                        ? 'bg-emerald-500 text-slate-950 animate-pulse'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950 active:scale-95'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{isSpeaking ? '재생 중...' : '소리로 들려주기'}</span>
                  </button>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                  🇰🇷 {item.korean}
                </h3>

                {/* Target Language Card */}
                <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-900/80 mb-2 border border-slate-200/60 dark:border-slate-800">
                  <p className="text-sm font-extrabold text-amber-600 dark:text-amber-400 mb-1">
                    {foreignText}
                  </p>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    🔊 한글 읽기: <span className="underline decoration-amber-500/50">{phonetic}</span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
