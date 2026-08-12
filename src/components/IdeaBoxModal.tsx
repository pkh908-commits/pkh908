import React, { useState } from 'react';
import { IdeaNote } from '../types';
import { Lightbulb, Plus, Trash2, X, Send, Sparkles, CheckCircle, Clock } from 'lucide-react';

interface IdeaBoxModalProps {
  isOpen: boolean;
  onClose: () => void;
  ideas: IdeaNote[];
  onAddIdea: (idea: IdeaNote) => void;
  onDeleteIdea: (id: string) => void;
  onSendToAi: (ideaContent: string) => void;
  isDarkMode: boolean;
}

export const IdeaBoxModal: React.FC<IdeaBoxModalProps> = ({
  isOpen,
  onClose,
  ideas,
  onAddIdea,
  onDeleteIdea,
  onSendToAi,
  isDarkMode,
}) => {
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [category, setCategory] = useState<IdeaNote['category']>('새로운기능아이디어');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newIdea: IdeaNote = {
      id: Date.now().toString(),
      title,
      content,
      category,
      status: '의견등록',
      createdAt: new Date().toLocaleDateString('ko-KR'),
    };

    onAddIdea(newIdea);
    setTitle('');
    setContent('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
      <div
        className={`w-full max-w-2xl max-h-[90vh] rounded-2xl border shadow-2xl overflow-hidden flex flex-col ${
          isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-amber-500/10">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-amber-500 text-slate-950">
              <Lightbulb className="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <h2 className="text-lg font-bold">부산 택시 기사님의 앱 아이디어 제안함</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                기사님이 만들고 싶은 기능을 자유롭게 남기시면 AI 개발자가 하나씩 반영해 드립니다!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {/* New Idea Input Form */}
          <form onSubmit={handleSubmit} className="p-4 rounded-xl border bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 space-y-3">
            <h3 className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center">
              <Plus className="w-4 h-4 mr-1" /> 새로운 어플 아이디어 추가하기
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="아이디어 제목 (예: 야간 할증 자동 알림 기능)"
                  className={`w-full px-3 py-2 rounded-lg text-xs font-bold border ${
                    isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'
                  } outline-hidden`}
                />
              </div>

              <div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className={`w-full px-3 py-2 rounded-lg text-xs font-bold border ${
                    isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'
                  } outline-hidden`}
                >
                  <option value="새로운기능아이디어">💡 새로운 기능</option>
                  <option value="부제계산">📅 부제 계산</option>
                  <option value="매출장">💰 매출/지출장</option>
                  <option value="부산경로/요금">🗺️ 경로 및 요금</option>
                  <option value="승객응대">🗣️ 외국인 승객응대</option>
                </select>
              </div>
            </div>

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              placeholder="상세 내용을 적어주세요! (예: 밤 11시부터 새벽 2시 사이 할증 적용시간 알림과 자비콜/카카오콜 연동 메모가 있었으면 좋겠어)"
              className={`w-full p-3 rounded-lg text-xs font-medium border ${
                isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'
              } outline-hidden`}
            />

            <button
              type="submit"
              disabled={!title.trim() || !content.trim()}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all disabled:opacity-50 flex items-center justify-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>아이디어 등록하기</span>
            </button>
          </form>

          {/* List of Ideas */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-between">
              <span>기사님의 아이디어 목록 ({ideas.length}개)</span>
            </h3>

            <div className="space-y-3">
              {ideas.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl">
                  아직 등록된 아이디어가 없습니다. 위 서식에서 떠오르는 아이디어를 편하게 적어주세요!
                </div>
              ) : (
                ideas.map((idea) => (
                  <div
                    key={idea.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                      isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400">
                            {idea.category}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {idea.title}
                          </h4>
                        </div>
                        <span className="text-[10px] text-slate-400">{idea.createdAt}</span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                        {idea.content}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-700/60">
                      <button
                        onClick={() => {
                          onSendToAi(`다음 택시 기사님의 어플 아이디어를 검토하고 개발 구현 방향 및 기능을 제안해줘: [제목]: ${idea.title} [내용]: ${idea.content}`);
                          onClose();
                        }}
                        className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center space-x-1"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI 개발자와 이 아이디어 상담하기</span>
                      </button>

                      <button
                        onClick={() => onDeleteIdea(idea.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-500 transition-colors"
                        title="삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
