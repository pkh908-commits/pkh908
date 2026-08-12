import React, { useState } from 'react';
import { ShiftConfig, DailyLog } from '../types';
import { Calendar as CalendarIcon, CheckCircle2, Clock, AlertCircle, RefreshCw, ChevronLeft, ChevronRight, TrendingUp, DollarSign, PlusCircle, X, CalendarOff, Wallet } from 'lucide-react';

interface ShiftCalculatorProps {
  shiftConfig: ShiftConfig;
  onUpdateShiftConfig: (newConfig: ShiftConfig) => void;
  logs: DailyLog[];
  onSelectDateForLog?: (dateStr: string) => void;
  isDarkMode: boolean;
}

export const ShiftCalculator: React.FC<ShiftCalculatorProps> = ({
  shiftConfig,
  onUpdateShiftConfig,
  logs,
  onSelectDateForLog,
  isDarkMode,
}) => {
  // Modal state for selected date popup
  const [selectedDateForModal, setSelectedDateForModal] = useState<string | null>(null);

  // Custom manual off days set by driver (YYYY-MM-DD list)
  const [customOffDays, setCustomOffDays] = useState<string[]>(() => {
    const saved = localStorage.getItem('busan_taxi_custom_offs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const [currentYearMonth, setCurrentYearMonth] = useState<{ year: number; month: number }>(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
  });

  const toggleOffDay = (dateStr: string) => {
    setCustomOffDays((prev) => {
      const exists = prev.includes(dateStr);
      const updated = exists ? prev.filter((d) => d !== dateStr) : [...prev, dateStr];
      localStorage.setItem('busan_taxi_custom_offs', JSON.stringify(updated));
      return updated;
    });
  };

  // Calendar Days generator
  const getDaysInMonth = (year: number, month: number) => {
    const date = new Date(year, month - 1, 1);
    const days = [];
    const firstDayIndex = date.getDay(); // 0 is Sun
    const totalDays = new Date(year, month, 0).getDate();

    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      const monthStr = String(month).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      days.push(`${year}-${monthStr}-${dayStr}`);
    }
    return days;
  };

  const monthDays = getDaysInMonth(currentYearMonth.year, currentYearMonth.month);
  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();
  const realCurrentYear = now.getFullYear();
  const realCurrentMonth = now.getMonth() + 1;
  const isCurrentMonth = currentYearMonth.year === realCurrentYear && currentYearMonth.month === realCurrentMonth;

  const goToCurrentMonth = () => {
    setCurrentYearMonth({ year: realCurrentYear, month: realCurrentMonth });
  };

  const prevMonth = () => {
    setCurrentYearMonth((prev) => {
      if (prev.month === 1) return { year: prev.year - 1, month: 12 };
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const nextMonth = () => {
    setCurrentYearMonth((prev) => {
      if (prev.month === 12) return { year: prev.year + 1, month: 1 };
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  // Calculate monthly stats from logs for current selected month
  const targetPrefix = `${currentYearMonth.year}-${String(currentYearMonth.month).padStart(2, '0')}`;
  const monthLogs = logs.filter((l) => l.date.startsWith(targetPrefix));
  
  const monthTotalRevenue = monthLogs.reduce((acc, l) => acc + l.cardIncome + l.cashIncome + l.appIncome, 0);
  const monthTotalExpense = monthLogs.reduce((acc, l) => acc + l.lpgCost + l.mealCost, 0);
  const monthNetProfit = monthTotalRevenue - monthTotalExpense;
  const loggedDaysCount = monthLogs.length;

  // Find log for a specific date
  const getLogForDate = (dateStr: string): DailyLog | undefined => {
    return logs.find((l) => l.date === dateStr);
  };

  return (
    <div className={`rounded-2xl p-3 sm:p-5 border transition-all ${
      isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Title & Monthly Performance Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-2">
          <CalendarIcon className="w-5 h-5 text-amber-500 shrink-0" />
          <h2 className="text-base sm:text-lg font-bold tracking-tight">월별 매출 달력</h2>
        </div>

        {/* Monthly Performance Summary Pills */}
        <div className="flex items-center space-x-2 text-xs font-bold overflow-x-auto py-0.5">
          <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
            매출: +{monthTotalRevenue.toLocaleString()}원
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 whitespace-nowrap">
            지출: -{monthTotalExpense.toLocaleString()}원
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400 whitespace-nowrap font-black">
            순수익: {monthNetProfit.toLocaleString()}원
          </div>
        </div>
      </div>

      {/* Monthly Calendar View with Daily Revenues */}
      <div className="w-full space-y-2">
        {/* Calendar Header Controls */}
        <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={prevMonth}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-bold text-xs transition-all cursor-pointer active:scale-95"
            title="전달 매출 달력 확인"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-amber-500" />
            <span>이전달</span>
          </button>

          <div className="flex items-center space-x-1.5">
            <span className="text-sm sm:text-base font-black text-slate-950 dark:text-slate-100 tracking-tight">
              {currentYearMonth.year}년 {currentYearMonth.month}월
            </span>
            {!isCurrentMonth && (
              <button
                onClick={goToCurrentMonth}
                className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-black hover:bg-amber-400 transition-colors cursor-pointer"
                title="이번 달로 돌아가기"
              >
                이번달
              </button>
            )}
          </div>

          <button
            onClick={nextMonth}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-bold text-xs transition-all cursor-pointer active:scale-95"
            title="다음달 매출 달력 확인"
          >
            <span>다음달</span>
            <ChevronRight className="w-3.5 h-3.5 text-amber-500" />
          </button>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-black text-slate-500 py-1">
          <span className="text-rose-500">일</span>
          <span>월</span>
          <span>화</span>
          <span>수</span>
          <span>목</span>
          <span>금</span>
          <span className="text-sky-500">토</span>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {monthDays.map((dateStrItem, idx) => {
            if (!dateStrItem) {
              return <div key={`empty-${idx}`} className="h-12 sm:h-16 rounded-xl bg-transparent" />;
            }

            const dayNum = parseInt(dateStrItem.split('-')[2], 10);
            const isToday = dateStrItem === todayStr;
            const isOff = customOffDays.includes(dateStrItem);
            const log = getLogForDate(dateStrItem);

            const dailyRevenue = log ? log.cardIncome + log.cashIncome + log.appIncome : null;
            const dailyExpense = log ? log.lpgCost + log.mealCost : null;
            const dailyNet = dailyRevenue !== null && dailyExpense !== null ? dailyRevenue - dailyExpense : null;

            const cellTitle = [
              `${dateStrItem} ${isToday ? '(오늘)' : ''}`,
              isOff ? '휴무일' : '운행일',
              dailyRevenue !== null ? `매출: ${dailyRevenue.toLocaleString()}원` : '',
              dailyNet !== null ? `순수익: ${dailyNet.toLocaleString()}원` : '',
              log?.memo ? `특이사항: ${log.memo}` : ''
            ].filter(Boolean).join(' | ');

            return (
              <div
                key={dateStrItem}
                onClick={() => setSelectedDateForModal(dateStrItem)}
                title={cellTitle}
                className={`min-h-[3.6rem] sm:min-h-[4.8rem] p-1 sm:p-1.5 rounded-xl border flex flex-col justify-between transition-all cursor-pointer hover:border-amber-400 group ${
                  isToday
                    ? 'ring-2 ring-amber-500 ring-offset-1 dark:ring-offset-slate-900 font-bold'
                    : ''
                } ${
                  isOff
                    ? isDarkMode
                      ? 'bg-rose-950/40 border-rose-900/60 text-rose-200'
                      : 'bg-rose-50/90 border-rose-200 text-rose-900'
                    : isDarkMode
                    ? 'bg-slate-800/80 border-slate-700/80 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {/* Top row: Date number & status badges */}
                <div className="flex justify-between items-center leading-none">
                  <span className="text-xs sm:text-sm font-black">{dayNum}</span>
                  <div className="flex items-center space-x-0.5">
                    {isToday && (
                      <span className="text-[8px] sm:text-[9px] bg-amber-500 text-slate-950 px-1 rounded font-black leading-none">
                        오늘
                      </span>
                    )}
                    {isOff && (
                      <span className="text-[8px] sm:text-[9px] bg-rose-500 text-white px-1 rounded font-bold leading-none">
                        휴무
                      </span>
                    )}
                  </div>
                </div>

                {/* Memo indicator */}
                {log?.memo && log.memo.trim() !== '' && (
                  <div className="text-[9px] text-amber-500 font-bold truncate leading-tight my-0.5">
                    📝 {log.memo}
                  </div>
                )}

                {/* Bottom row: Daily Revenue Display */}
                <div className="text-right mt-auto pt-0.5">
                  {dailyRevenue !== null ? (
                    <div className="leading-tight">
                      <div className="text-[10px] sm:text-xs font-black text-emerald-600 dark:text-emerald-400">
                        +{(dailyRevenue / 10000).toFixed(dailyRevenue % 10000 === 0 ? 0 : 1)}만
                      </div>
                      {dailyNet !== null && (
                        <div className="text-[8px] sm:text-[9px] text-amber-600 dark:text-amber-400 font-bold hidden sm:block">
                          순 {(dailyNet / 10000).toFixed(dailyNet % 10000 === 0 ? 0 : 1)}만
                        </div>
                      )}
                    </div>
                  ) : isOff ? (
                    <span className="text-[9px] text-rose-400 font-medium">휴무</span>
                  ) : (
                    <span className="text-[9px] text-slate-400 opacity-40 group-hover:opacity-100 block">
                      +기록
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800/60">
          <p className="text-[10px] sm:text-[11px] flex items-center">
            <span className="px-1.5 py-0.2 text-[9px] font-black bg-amber-500 text-slate-950 rounded mr-1.5 shrink-0">안내</span>
            <span>날짜 터치시 매출작성 및 휴무일 변경</span>
          </p>

          <div className="flex items-center space-x-2 shrink-0 text-[10px]">
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>매출</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
              <span>휴무</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full border border-amber-500 inline-block" />
              <span>오늘</span>
            </div>
          </div>
        </div>
      </div>

      {/* Popup Modal for Selected Date Options */}
      {selectedDateForModal && (() => {
        const isOff = customOffDays.includes(selectedDateForModal);
        const log = getLogForDate(selectedDateForModal);
        const dailyRevenue = log ? log.cardIncome + log.cashIncome + log.appIncome : null;
        const dailyExpense = log ? log.lpgCost + log.mealCost : null;
        const dailyNet = dailyRevenue !== null && dailyExpense !== null ? dailyRevenue - dailyExpense : null;

        const [y, m, d] = selectedDateForModal.split('-');
        const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        const dayOfWeek = dayNames[dateObj.getDay()];

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
            <div className={`w-full max-w-md rounded-2xl border shadow-2xl p-5 sm:p-6 transition-all ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
            }`}>
              {/* Modal Header */}
              <div className="flex justify-between items-center pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-500">
                    <CalendarIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold">
                      {y}년 {parseInt(m, 10)}월 {parseInt(d, 10)}일 ({dayOfWeek})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      원하시는 작업을 선택해 주세요.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDateForModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Current Info Card */}
              <div className={`p-3.5 rounded-xl border mb-5 ${
                isOff
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
              }`}>
                <div className="flex justify-between items-center text-xs font-bold mb-1">
                  <span>현재 달력 표시 상태</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-black ${
                    isOff ? 'bg-rose-500 text-white' : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  }`}>
                    {isOff ? '🏖️ 휴무일 (자휴)' : '🚕 정상 운행일'}
                  </span>
                </div>

                <div className="text-xs mt-2 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-1.5">
                  {dailyRevenue !== null ? (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 dark:text-slate-400">기록된 매출/순수익:</span>
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                        +{dailyRevenue.toLocaleString()}원 (순: {dailyNet?.toLocaleString()}원)
                      </span>
                    </div>
                  ) : (
                    <span className="text-slate-400 block">아직 입력된 매출/지출 일지가 없습니다.</span>
                  )}

                  {log?.memo && log.memo.trim() !== '' && (
                    <div className="flex items-start space-x-1.5 pt-1 text-amber-600 dark:text-amber-400 font-medium">
                      <span className="shrink-0 font-bold">📝 특이사항 메모:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{log.memo}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Choice Buttons */}
              <div className="space-y-3">
                {/* Option 1: Toggle Off Day */}
                <button
                  onClick={() => {
                    toggleOffDay(selectedDateForModal);
                  }}
                  className={`w-full p-4 rounded-xl border text-left flex items-start space-x-3 transition-all hover:scale-[1.01] ${
                    isOff
                      ? 'bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  <CalendarOff className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-sm">
                      {isOff ? '🚕 정상 운행일로 변경하기' : '🏖️ 이 날짜를 휴무일(자휴)로 지정'}
                    </div>
                    <div className="text-xs opacity-80 mt-0.5">
                      {isOff ? '휴무 지정을 해제하고 달력에 다시 운행일로 표시합니다.' : '달력에 쉬는 날(휴무)로 빨갛게 표시합니다.'}
                    </div>
                  </div>
                </button>

                {/* Option 2: Navigate to Revenue & Expense Log */}
                <button
                  onClick={() => {
                    if (onSelectDateForLog) {
                      onSelectDateForLog(selectedDateForModal);
                    }
                    setSelectedDateForModal(null);
                  }}
                  className="w-full p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 text-left flex items-start space-x-3 transition-all hover:scale-[1.01]"
                >
                  <Wallet className="w-5 h-5 shrink-0 mt-0.5 text-amber-500" />
                  <div>
                    <div className="font-bold text-sm">
                      {log ? '✏️ 이 날짜 매출·지출 장부 수정하기' : '💰 이 날짜 매출·지출 장부 작성하기'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      장부 탭으로 이동하여 해당 날짜({selectedDateForModal})의 금액을 기입 및 수정합니다.
                    </div>
                  </div>
                </button>
              </div>

              {/* Modal Footer Close */}
              <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                <button
                  onClick={() => setSelectedDateForModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                >
                  창 닫기
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

