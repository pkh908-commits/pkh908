import React, { useState, useEffect } from 'react';
import { ShiftConfig, DailyLog, IdeaNote } from './types';
import { Header } from './components/Header';
import { ShiftCalculator } from './components/ShiftCalculator';
import { DailyLogManager } from './components/DailyLogManager';
import { CctvView } from './components/CctvView';
import { IdeaBoxModal } from './components/IdeaBoxModal';
import { Calendar, Wallet, Video } from 'lucide-react';
import {
  saveShiftConfigToCloud,
  subscribeShiftConfig,
  saveDailyLogToCloud,
  deleteDailyLogFromCloud,
  subscribeDailyLogs,
  saveIdeaNoteToCloud,
  deleteIdeaNoteFromCloud,
  subscribeIdeaNotes,
} from './lib/firebase';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const exitMessage = '오늘도 고생 많으셨습니다.';
      e.preventDefault();
      e.returnValue = exitMessage;
      return exitMessage;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);
  const [activeTab, setActiveTab] = useState<
    'shift' | 'log' | 'cctv'
  >('shift');
  const [selectedLogDate, setSelectedLogDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Shift Configuration State
  const [shiftConfig, setShiftConfig] = useState<ShiftConfig>(() => {
    const saved = localStorage.getItem('busan_taxi_shift_config');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      shiftType: '3부제',
      groupName: '2조',
      baseOffDate: new Date().toISOString().split('T')[0],
      cycleDays: 3,
    };
  });

  // Daily Logs State
  const [logs, setLogs] = useState<DailyLog[]>(() => {
    const saved = localStorage.getItem('busan_taxi_daily_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    const todayStr = new Date().toISOString().split('T')[0];
    return [
      {
        id: '1',
        date: todayStr,
        cardIncome: 160000,
        cashIncome: 35000,
        appIncome: 45000,
        lpgCost: 45000,
        mealCost: 11000,
        driveKm: 210,
        tripsCount: 17,
        memo: '김해공항 및 해운대 장거리 손님 2건 운행',
        createdAt: new Date().toISOString(),
      },
    ];
  });

  // Driver Ideas State
  const [ideas, setIdeas] = useState<IdeaNote[]>(() => {
    const saved = localStorage.getItem('busan_taxi_ideas');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      {
        id: 'idea_1',
        title: '야간 할증 시간(23시~04시) 메인 화면 알림',
        content: '심야 할증 시 미터기 조작 및 요금 산정 시 기사 실수 방지 안내가 팝업되었으면 함.',
        category: '새로운기능아이디어',
        status: '의견등록',
        createdAt: '2026-08-10',
      },
      {
        id: 'idea_2',
        title: '부산 자비콜 및 주요 기사 콜 메모 기능',
        content: '자주 가는 단골 승객 위치나 단속 카메라 유의 지점 간편 메모패드.',
        category: '새로운기능아이디어',
        status: '의견등록',
        createdAt: '2026-08-10',
      },
    ];
  });

  const [isShiftModalOpen, setIsShiftModalOpen] = useState<boolean>(false);
  const [isIdeaBoxOpen, setIsIdeaBoxOpen] = useState<boolean>(false);

  // Firebase Real-time Subscriptions
  useEffect(() => {
    // 1. Shift Config Listener
    const unsubShift = subscribeShiftConfig((cloudConfig) => {
      if (cloudConfig) {
        setShiftConfig(cloudConfig);
        localStorage.setItem('busan_taxi_shift_config', JSON.stringify(cloudConfig));
      }
    });

    // 2. Daily Logs Listener
    const unsubLogs = subscribeDailyLogs((cloudLogs) => {
      if (cloudLogs && cloudLogs.length > 0) {
        setLogs(cloudLogs);
        localStorage.setItem('busan_taxi_daily_logs', JSON.stringify(cloudLogs));
      } else if (cloudLogs && cloudLogs.length === 0) {
        // Initial seed to Cloud
        logs.forEach((log) => {
          saveDailyLogToCloud(log).catch(console.error);
        });
      }
    });

    // 3. Idea Notes Listener
    const unsubIdeas = subscribeIdeaNotes((cloudIdeas) => {
      if (cloudIdeas && cloudIdeas.length > 0) {
        setIdeas(cloudIdeas);
        localStorage.setItem('busan_taxi_ideas', JSON.stringify(cloudIdeas));
      } else if (cloudIdeas && cloudIdeas.length === 0) {
        ideas.forEach((idea) => {
          saveIdeaNoteToCloud(idea).catch(console.error);
        });
      }
    });

    return () => {
      unsubShift();
      unsubLogs();
      unsubIdeas();
    };
  }, []);

  const handleUpdateShiftConfig = (newConfig: ShiftConfig) => {
    setShiftConfig(newConfig);
    localStorage.setItem('busan_taxi_shift_config', JSON.stringify(newConfig));
    saveShiftConfigToCloud(newConfig).catch((err) => console.error('Cloud save shift config error:', err));
  };

  const handleAddLog = (newLog: DailyLog) => {
    setLogs((prev) => {
      const idx = prev.findIndex((l) => l.date === newLog.date);
      let updated: DailyLog[];
      if (idx >= 0) {
        updated = [...prev];
        updated[idx] = { ...updated[idx], ...newLog };
      } else {
        updated = [...prev, newLog];
      }
      localStorage.setItem('busan_taxi_daily_logs', JSON.stringify(updated));
      return updated;
    });
    saveDailyLogToCloud(newLog).catch((err) => console.error('Cloud save log error:', err));
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => {
      const filtered = prev.filter((l) => l.id !== id);
      localStorage.setItem('busan_taxi_daily_logs', JSON.stringify(filtered));
      return filtered;
    });
    deleteDailyLogFromCloud(id).catch((err) => console.error('Cloud delete log error:', err));
  };

  const handleAddIdea = (newIdea: IdeaNote) => {
    setIdeas((prev) => {
      const updated = [newIdea, ...prev];
      localStorage.setItem('busan_taxi_ideas', JSON.stringify(updated));
      return updated;
    });
    saveIdeaNoteToCloud(newIdea).catch((err) => console.error('Cloud save idea error:', err));
  };

  const handleDeleteIdea = (id: string) => {
    setIdeas((prev) => {
      const filtered = prev.filter((i) => i.id !== id);
      localStorage.setItem('busan_taxi_ideas', JSON.stringify(filtered));
      return filtered;
    });
    deleteIdeaNoteFromCloud(id).catch((err) => console.error('Cloud delete idea error:', err));
  };

  const handleSendIdeaToAi = (_aiPromptText: string) => {
    // AI 비서 탭 제거됨
  };

  if (isInitialLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white select-none">
        <div className="relative flex items-center justify-center mb-6">
          <div className="absolute inset-0 rounded-3xl bg-amber-500/20 blur-xl animate-pulse"></div>
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-2xl shadow-amber-500/40 transform transition-transform animate-bounce">
            <span className="text-5xl">🚕</span>
          </div>
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white mb-1.5">부산 택시 운행 비서</h1>
        <p className="text-xs font-bold text-amber-400 tracking-wider mb-8">안전 운행 & 매출 관리 시스템</p>
        <div className="flex items-center space-x-2">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></div>
          <span className="text-xs font-bold text-slate-400">데이터를 준비하고 있습니다...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${
      isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      {/* Top Header */}
      <Header
        shiftConfig={shiftConfig}
        onOpenShiftModal={() => setActiveTab('shift')}
        onOpenIdeaBox={() => setIsIdeaBoxOpen(true)}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-4 sm:space-y-6 pb-24">
        {/* Tab Content Views */}
        <div className="transition-all duration-300">
          {activeTab === 'shift' && (
            <ShiftCalculator
              shiftConfig={shiftConfig}
              onUpdateShiftConfig={handleUpdateShiftConfig}
              logs={logs}
              onSelectDateForLog={(dateStr) => {
                setSelectedLogDate(dateStr);
                setActiveTab('log');
              }}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === 'log' && (
            <DailyLogManager
              logs={logs}
              onAddLog={handleAddLog}
              onDeleteLog={handleDeleteLog}
              selectedDate={selectedLogDate}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === 'cctv' && <CctvView isDarkMode={isDarkMode} />}
        </div>
      </main>

      {/* Fixed Bottom Quick Navigation Bar for Drivers */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-1 py-1 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-2xl flex items-center justify-around max-w-7xl mx-auto">
        <button
          onClick={() => setActiveTab('shift')}
          className={`flex flex-col items-center justify-center py-1.5 px-4 rounded-xl transition-all ${
            activeTab === 'shift' ? 'text-amber-400 font-black scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calendar className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] tracking-tight">달력</span>
        </button>

        <button
          onClick={() => setActiveTab('log')}
          className={`flex flex-col items-center justify-center py-1.5 px-4 rounded-xl transition-all ${
            activeTab === 'log' ? 'text-amber-400 font-black scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wallet className="w-5 h-5 mb-0.5" />
          <span className="text-[11px] tracking-tight">오늘매출</span>
        </button>

        <button
          onClick={() => setActiveTab('cctv')}
          className={`flex flex-col items-center justify-center py-1.5 px-4 rounded-xl transition-all ${
            activeTab === 'cctv' ? 'text-amber-400 font-black scale-105' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Video className="w-5 h-5 mb-0.5 text-amber-400 animate-pulse" />
          <span className="text-[11px] tracking-tight font-bold text-amber-400">CCTV</span>
        </button>
      </nav>

      {/* Idea Proposal Modal */}
      <IdeaBoxModal
        isOpen={isIdeaBoxOpen}
        onClose={() => setIsIdeaBoxOpen(false)}
        ideas={ideas}
        onAddIdea={handleAddIdea}
        onDeleteIdea={handleDeleteIdea}
        onSendToAi={handleSendIdeaToAi}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}

