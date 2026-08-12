import React, { useState } from 'react';
import { Bot, Send, Sparkles, AlertCircle, RefreshCw, Volume2, MessageSquare } from 'lucide-react';

interface AiDriverAssistantProps {
  isDarkMode: boolean;
}

export const AiDriverAssistant: React.FC<AiDriverAssistantProps> = ({ isDarkMode }) => {
  const [prompt, setPrompt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [response, setResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    { label: '✈️ 김해공항 ↔ 해운대 통행료&요금', text: '김해국제공항에서 해운대 엘시티까지 광안대교 경유 요금과 예상 시간 알려줘.' },
    { label: '🌉 광안대교 승객 통행료 규정', text: '택시 광안대교 진입 시 통행료 승객 부담 유무 및 미터기 유료 결제 방법 알려줘.' },
    { label: '📊 오늘 매출/충전비 손익 분석', text: '오늘 총매출 240,000원, LPG/전기 충전비 45,000원, 식비 12,000원 지출했어. 손익 평가해줘.' },
    { label: '🗣️ 외국인 승객 목적지 확인 영어', text: '외국인 승객이 탑승했을 때 친절하게 목적지를 묻고 광안대교를 건널지 물어보는 핵심 영문 문장 알려줘.' },
  ];

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || prompt;
    if (!textToSend.trim()) return;

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI 응답 수신 중 오류가 발생했습니다.');
      }

      setResponse(data.result);
      if (!customPrompt) setPrompt('');
    } catch (err: any) {
      setError(err.message || '오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const speakResponse = () => {
    if (!response || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(response.replace(/[*#]/g, ''));
    utterance.lang = 'ko-KR';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className={`rounded-2xl p-4 sm:p-6 border transition-all ${
      isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <Bot className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-bold">AI 부산택시 운행 메이트 (Gemini AI)</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            운행 중 궁금한 부산 도로 통행료, 예상 요금, 손익 분석 및 승객 대화법을 AI에게 물어보세요!
          </p>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs self-start sm:self-center border border-amber-500/30 flex items-center space-x-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gemini 3.6 Flash</span>
        </span>
      </div>

      {/* Quick Presets */}
      <div className="mb-4">
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
          ⚡ 기사님 자주 묻는 질문 추천
        </label>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(preset.text)}
              disabled={loading}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border text-left ${
                isDarkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-amber-100 hover:border-amber-300'
              } disabled:opacity-50`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <div className="mb-6">
        <div className="flex space-x-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="예: 김해공항에서 부산역까지 예상 택시비 얼마야?"
            disabled={loading}
            className={`flex-1 px-4 py-3 rounded-xl text-sm font-semibold border ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500 focus:border-amber-500'
                : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-amber-500'
            } outline-hidden`}
          />
          <button
            onClick={() => handleSend()}
            disabled={loading || !prompt.trim()}
            className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center space-x-1"
          >
            {loading ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>질문</span>
                <Send className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold mb-4 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* AI Response View */}
      {response && (
        <div className={`p-5 rounded-2xl border ${
          isDarkMode ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5 text-amber-500" />
              <span className="font-bold text-sm">AI 답변</span>
            </div>
            <button
              onClick={speakResponse}
              className="px-3 py-1 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center space-x-1 hover:bg-amber-500/30"
            >
              <Volume2 className="w-4 h-4" />
              <span>음성 읽어주기</span>
            </button>
          </div>

          <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium text-slate-800 dark:text-slate-100">
            {response}
          </div>
        </div>
      )}
    </div>
  );
};
