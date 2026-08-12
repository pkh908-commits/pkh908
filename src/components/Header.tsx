import React, { useState, useEffect } from 'react';
import { ShiftConfig } from '../types';
import { Calendar, Lightbulb, Moon, Sun, Car, Smartphone, X, Check, Share, Download } from 'lucide-react';

interface HeaderProps {
  shiftConfig: ShiftConfig;
  onOpenShiftModal: () => void;
  onOpenIdeaBox: () => void;
  isDarkMode: boolean;
  setIsDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Header: React.FC<HeaderProps> = ({
  shiftConfig,
  onOpenShiftModal,
  onOpenIdeaBox,
  isDarkMode,
  setIsDarkMode,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [isWorkingToday, setIsWorkingToday] = useState<boolean>(true);
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
      setDateStr(
        now.toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          weekday: 'short',
        })
      );

      // Simple calculation for today's shift
      if (shiftConfig.shiftType === '3부제') {
        const base = new Date(shiftConfig.baseOffDate);
        const diffTime = Math.floor((now.getTime() - base.getTime()) / (1000 * 3600 * 24));
        const mod = ((diffTime % 3) + 3) % 3;
        setIsWorkingToday(mod !== 0);
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [shiftConfig]);

  return (
    <>
      <header className={`sticky top-0 z-30 transition-colors duration-200 border-b ${
        isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
      } shadow-sm pt-[calc(0.625rem+env(safe-area-inset-top,12px))] pb-2.5 sm:py-3`}>
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xl shadow-md">
              <Car className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight">부산 택시 기사 도우미</h1>
                {/* Theme Toggle Button next to title */}
                <button
                  onClick={() => setIsDarkMode((prev) => !prev)}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    isDarkMode
                      ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                  aria-label="야간/주간 모드 전환"
                  title={isDarkMode ? '주간 모드로 전환' : '야간 모드로 전환'}
                >
                  {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                <span>{dateStr} <span className="font-mono font-semibold ml-1">{timeStr}</span></span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  클라우드 DB 동기화 중
                </span>
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* App Install Guide Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
          <div
            className={`w-full max-w-lg p-6 rounded-2xl border shadow-2xl space-y-5 ${
              isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg">스마트폰 홈 화면에 어플 설치하기</h3>
                  <p className="text-xs text-slate-400">스토어 다운로드 없이 아이콘으로 바로 실행할 수 있습니다.</p>
                </div>
              </div>

              <button
                onClick={() => setShowInstallModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Share URL Copy */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center">
                  <Share className="w-4 h-4 mr-1.5" /> 핸드폰 전송용 웹 URL
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('앱 주소가 복사되었습니다! 카카오톡이나 문자메시지로 나에게 보내기 후 클릭하세요.');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-black hover:bg-amber-400 transition-all cursor-pointer"
                >
                  주소 복사
                </button>
              </div>
              <p className="text-[11px] font-mono text-slate-600 dark:text-slate-300 break-all select-all">
                {window.location.href}
              </p>
            </div>

            {/* Installation Instructions for Android vs iPhone */}
            <div className="space-y-4">
              {/* Android Section */}
              <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/50 space-y-2">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                  <Download className="w-4 h-4" />
                  <span>삼성 갤럭시 / 안드로이드 (크롬, 인터넷 앱)</span>
                </div>
                <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed font-medium">
                  <li>스마트폰으로 본 웹사이트 주소에 접속합니다.</li>
                  <li>
                    브라우저 상단 또는 하단의 <strong className="text-amber-400">점 3개(⋮) 메뉴</strong> 또는{' '}
                    <strong className="text-amber-400">설정 아이콘</strong>을 누릅니다.
                  </li>
                  <li>
                    <strong className="text-emerald-400">"앱 설치"</strong> 또는{' '}
                    <strong className="text-emerald-400">"홈 화면에 추가"</strong>를 누르면 바탕화면에 어플 아이콘이
                    생성됩니다!
                  </li>
                </ol>
              </div>

              {/* iPhone Section */}
              <div className="p-4 rounded-xl border border-slate-700 bg-slate-800/50 space-y-2">
                <div className="flex items-center space-x-2 text-blue-400 font-bold text-sm">
                  <Smartphone className="w-4 h-4" />
                  <span>아이폰 (Safari 사파리 브라우저)</span>
                </div>
                <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed font-medium">
                  <li>아이폰 Safari(사파리)로 접속합니다.</li>
                  <li>
                    하단 중앙의 <strong className="text-amber-400">공유 버튼(□↑)</strong>을 누릅니다.
                  </li>
                  <li>
                    메뉴를 아래로 내려 <strong className="text-blue-400 font-bold">"홈 화면에 추가"</strong>를 선택하면
                    아이폰 홈 화면에 앱이 설치됩니다.
                  </li>
                </ol>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowInstallModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all cursor-pointer border border-slate-700"
              >
                확인했습니다
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

