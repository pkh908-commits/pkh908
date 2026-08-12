import React, { useState, useEffect } from 'react';
import { DailyLog } from '../types';
import { Wallet, Fuel, Save } from 'lucide-react';

interface DailyLogManagerProps {
  logs: DailyLog[];
  onAddLog: (log: DailyLog) => void;
  onDeleteLog: (id: string) => void;
  selectedDate?: string;
  isDarkMode: boolean;
}

export const DailyLogManager: React.FC<DailyLogManagerProps> = ({
  logs,
  onAddLog,
  onDeleteLog,
  selectedDate,
  isDarkMode,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState<string>(selectedDate || todayStr);
  const [cardIncome, setCardIncome] = useState<string>('150000');
  const [cashIncome, setCashIncome] = useState<string>('30000');
  const [appIncome, setAppIncome] = useState<string>('60000');
  const [lpgCost, setLpgCost] = useState<string>('45000');
  const [mealCost, setMealCost] = useState<string>('12000');
  const [driveKm, setDriveKm] = useState<string>('220');
  const [tripsCount, setTripsCount] = useState<string>('18');
  const [memo, setMemo] = useState<string>('주간 야간 우회 도로 운행');
  const DEFAULT_TARGET_KEY = 'taxi_default_target_revenue';

  const [targetRevenue, setTargetRevenue] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(DEFAULT_TARGET_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    }
    return 220000;
  });

  const handleTargetRevenueChange = (val: number) => {
    setTargetRevenue(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEFAULT_TARGET_KEY, val.toString());
    }
  };

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Auto-Save Option
  const AUTO_SAVE_KEY = 'busan_taxi_auto_save_enabled';
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(AUTO_SAVE_KEY);
      return saved !== null ? saved === 'true' : true;
    }
    return true;
  });
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<string | null>(null);

  const handleAutoSaveToggle = (enabled: boolean) => {
    setIsAutoSaveEnabled(enabled);
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTO_SAVE_KEY, enabled ? 'true' : 'false');
    }
  };

  // Sync selectedDate prop if passed from parent
  useEffect(() => {
    if (selectedDate) {
      setDate(selectedDate);
    }
  }, [selectedDate]);

  // When date changes, load existing log if found
  useEffect(() => {
    const existing = logs.find((l) => l.date === date);
    if (existing) {
      setCardIncome(existing.cardIncome.toString());
      setCashIncome(existing.cashIncome.toString());
      setAppIncome(existing.appIncome.toString());
      setLpgCost(existing.lpgCost.toString());
      setMealCost(existing.mealCost.toString());
      setDriveKm((existing.driveKm || 0).toString());
      setTripsCount((existing.tripsCount || 0).toString());
      setMemo(existing.memo || '');
    } else if (date !== todayStr) {
      setCardIncome('0');
      setCashIncome('0');
      setAppIncome('0');
      setLpgCost('0');
      setMealCost('0');
      setDriveKm('0');
      setTripsCount('0');
      setMemo('');
    }
  }, [date, logs]);

  const numCard = Number(cardIncome) || 0;
  const numCash = Number(cashIncome) || 0;
  const numApp = Number(appIncome) || 0;
  const numLpg = Number(lpgCost) || 0;
  const numMeal = Number(mealCost) || 0;

  const totalIncome = numCard + numCash + numApp;
  const totalExpense = numLpg + numMeal;
  const netProfit = totalIncome - totalExpense;
  const targetPercent = Math.min(Math.round((totalIncome / (targetRevenue || 1)) * 100), 100);

  const saveCurrentLogSilent = () => {
    const newLog: DailyLog = {
      id: Date.now().toString(),
      date,
      cardIncome: numCard,
      cashIncome: numCash,
      appIncome: numApp,
      lpgCost: numLpg,
      mealCost: numMeal,
      driveKm: Number(driveKm) || 0,
      tripsCount: Number(tripsCount) || 0,
      memo,
      createdAt: new Date().toISOString(),
    };
    onAddLog(newLog);
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setLastAutoSaveTime(timeStr);
  };

  useEffect(() => {
    if (!isAutoSaveEnabled) return;

    const interval = setInterval(() => {
      const now = new Date();
      if (now.getHours() === 23 && now.getMinutes() >= 58) {
        saveCurrentLogSilent();
      }
    }, 30000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && isAutoSaveEnabled) {
        saveCurrentLogSilent();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAutoSaveEnabled, date, numCard, numCash, numApp, numLpg, numMeal, driveKm, tripsCount, memo]);

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    saveCurrentLogSilent();
    alert('오늘의 운행 일지가 저장되었습니다!');
  };

  const handleCopyReport = (log: DailyLog) => {
    const totalInc = log.cardIncome + log.cashIncome + log.appIncome;
    const totalExp = log.lpgCost + log.mealCost;
    const net = totalInc - totalExp;

    const text = `[부산 택시 운행일지 - ${log.date}]
• 총매출: ${totalInc.toLocaleString()}원 (카드:${log.cardIncome.toLocaleString()} / 현금:${log.cashIncome.toLocaleString()} / 앱:${log.appIncome.toLocaleString()})
• 지출: ${totalExp.toLocaleString()}원 (가스:${log.lpgCost.toLocaleString()} / 식비:${log.mealCost.toLocaleString()})
• 순수익: ${net.toLocaleString()}원
• 주행거리: ${log.driveKm || 0}km (${log.tripsCount || 0}건)
• 메모: ${log.memo || '-'}`;

    navigator.clipboard.writeText(text);
    setCopiedId(log.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const thisMonthPrefix = new Date().toISOString().substring(0, 7);
  const monthlyLogs = logs.filter((l) => l.date.startsWith(thisMonthPrefix));
  const monthTotalIncome = monthlyLogs.reduce((acc, l) => acc + l.cardIncome + l.cashIncome + l.appIncome, 0);
  const monthTotalExpense = monthlyLogs.reduce((acc, l) => acc + l.lpgCost + l.mealCost, 0);
  const monthNetProfit = monthTotalIncome - monthTotalExpense;

  return (
    <div className={`rounded-2xl p-3 sm:p-5 border transition-all max-w-4xl mx-auto ${
      isDarkMode ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
    }`}>
      {/* Top Title Header */}
      <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <Wallet className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" />
          <h2 className="text-base sm:text-lg font-bold">일일 매출 & 지출 장부</h2>
        </div>

        <div className="bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/30 text-xs">
          <span className="text-slate-400 block text-[10px]">이번 달 누적 순수익</span>
          <span className="font-extrabold text-amber-400 text-xs sm:text-sm">
            {monthNetProfit.toLocaleString()}원
          </span>
        </div>
      </div>



      {/* Input Form Section (Clean, Smartphone-Optimized) */}
      <form onSubmit={handleSaveLog} className="space-y-3 sm:space-y-4">
        {/* Row 1: Date & Target */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              운행 날짜
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`w-full h-11 px-3 rounded-xl text-sm border font-bold ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-700 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              } outline-hidden`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-400">
                오늘 목표 매출 (원)
              </label>
              <span className="text-[10px] text-amber-500 font-bold">고정 설정됨</span>
            </div>
            <input
              type="number"
              step="10000"
              value={targetRevenue}
              onChange={(e) => handleTargetRevenueChange(Number(e.target.value))}
              placeholder="220000"
              className={`w-full h-11 px-3 rounded-xl text-sm border font-bold ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-700 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              } outline-hidden`}
            />
          </div>
        </div>

        {/* Row 2: Incomes Section */}
        <div className={`p-3.5 rounded-xl border ${
          isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-emerald-50/40 border-emerald-200'
        }`}>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-bold text-emerald-400 flex items-center">
              매출 입력 (카드 / 현금 / 앱)
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                💳 카드 매출
              </label>
              <input
                type="number"
                step="1000"
                value={cardIncome}
                onChange={(e) => setCardIncome(e.target.value)}
                placeholder="0"
                className={`w-full h-11 px-2.5 rounded-lg text-sm font-bold border ${
                  isDarkMode ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-300'
                } outline-hidden`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                💵 현금 매출
              </label>
              <input
                type="number"
                step="1000"
                value={cashIncome}
                onChange={(e) => setCashIncome(e.target.value)}
                placeholder="0"
                className={`w-full h-11 px-2.5 rounded-lg text-sm font-bold border ${
                  isDarkMode ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-300'
                } outline-hidden`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                📱 앱 호출 매출
              </label>
              <input
                type="number"
                step="1000"
                value={appIncome}
                onChange={(e) => setAppIncome(e.target.value)}
                placeholder="0"
                className={`w-full h-11 px-2.5 rounded-lg text-sm font-bold border ${
                  isDarkMode ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-300'
                } outline-hidden`}
              />
            </div>
          </div>
        </div>

        {/* Row 3: Expenses Section */}
        <div className={`p-3.5 rounded-xl border ${
          isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-rose-50/40 border-rose-200'
        }`}>
          <h3 className="text-xs font-bold text-rose-400 mb-2 flex items-center">
            <Fuel className="w-3.5 h-3.5 mr-1" /> 지출 입력 (LPG / 전기 충전비 / 식비·잡비)
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                ⛽ LPG / 전기 충전 금액
              </label>
              <input
                type="number"
                step="1000"
                value={lpgCost}
                onChange={(e) => setLpgCost(e.target.value)}
                placeholder="0"
                className={`w-full h-11 px-3 rounded-lg text-sm font-bold border ${
                  isDarkMode ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-300'
                } outline-hidden`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                🍚 식비 및 기타 지출
              </label>
              <input
                type="number"
                step="1000"
                value={mealCost}
                onChange={(e) => setMealCost(e.target.value)}
                placeholder="0"
                className={`w-full h-11 px-3 rounded-lg text-sm font-bold border ${
                  isDarkMode ? 'bg-slate-950 border-slate-700' : 'bg-white border-slate-300'
                } outline-hidden`}
              />
            </div>
          </div>
        </div>

        {/* Row 4: Memo */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">
            오늘 특이사항 메모
          </label>
          <input
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="주간 야간 우회 도로 운행"
            className={`w-full h-11 px-3 rounded-xl text-xs font-bold border ${
              isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-300'
            } outline-hidden`}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full h-13 rounded-xl bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-black text-base shadow-lg transition-all active:scale-98 flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Save className="w-5 h-5" />
          <span>오늘 운행 일지 저장하기</span>
        </button>

      </form>
    </div>
  );
};
