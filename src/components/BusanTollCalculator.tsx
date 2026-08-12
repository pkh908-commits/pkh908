import React, { useState } from 'react';
import { BUSAN_TOLL_ROADS, BUSAN_ROUTE_ESTIMATES } from '../data/busanData';
import { MapPin, Navigation, Info, DollarSign, ArrowRight, ShieldAlert, Search } from 'lucide-react';

interface BusanTollCalculatorProps {
  isDarkMode: boolean;
}

export const BusanTollCalculator: React.FC<BusanTollCalculatorProps> = ({ isDarkMode }) => {
  const [activeTab, setActiveTab] = useState<'routes' | 'tolls'>('routes');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [includeTolls, setIncludeTolls] = useState<boolean>(true);

  const filteredTolls = BUSAN_TOLL_ROADS.filter(
    (t) => t.name.includes(searchTerm) || t.district.includes(searchTerm) || t.note.includes(searchTerm)
  );

  const filteredRoutes = BUSAN_ROUTE_ESTIMATES.filter(
    (r) =>
      r.fromName.includes(searchTerm) ||
      r.toName.includes(searchTerm) ||
      r.recommendedTolls.some((toll) => toll.includes(searchTerm))
  );

  return (
    <div className={`rounded-2xl p-4 sm:p-6 border transition-all ${
      isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <Navigation className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-bold">부산 유료도로 & 주요 경로 요금 안내</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            광안대교·부산항대교 등 통행료 승객 부담 규정 및 김해공항·부산역·해운대 주요 구간 예상 요금
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('routes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'routes'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            주요 구간 요금 계산
          </button>
          <button
            onClick={() => setActiveTab('tolls')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'tolls'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            부산 유료도로·교량 총정리
          </button>
        </div>
      </div>

      {/* Search Bar & Options */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={activeTab === 'routes' ? "출발지/목적지 검색 (예: 공항, 해운대)" : "유료도로 검색 (예: 광안대교)"}
            className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs font-semibold border ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700 text-white'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            } outline-hidden`}
          />
        </div>

        {activeTab === 'routes' && (
          <label className="flex items-center space-x-2 text-xs font-bold cursor-pointer self-end sm:self-center">
            <input
              type="checkbox"
              checked={includeTolls}
              onChange={(e) => setIncludeTolls(e.target.checked)}
              className="w-4 h-4 text-amber-500 rounded focus:ring-amber-500"
            />
            <span>통행료 합산하여 예상 요금 표시</span>
          </label>
        )}
      </div>

      {/* Content 1: Route Estimator */}
      {activeTab === 'routes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRoutes.map((route) => {
            const finalFare = route.estimatedFareMedium + (includeTolls ? route.totalTollFee : 0);

            return (
              <div
                key={route.id}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all hover:border-amber-500/50 ${
                  isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div>
                  {/* Origin -> Destination */}
                  <div className="flex items-center space-x-2 text-sm font-extrabold mb-2 text-slate-900 dark:text-white">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs">
                      출발
                    </span>
                    <span>{route.fromName}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                    <span>{route.toName}</span>
                  </div>

                  {/* Distance & Time */}
                  <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400 mb-3">
                    <span>약 {route.approxDistanceKm} km</span>
                    <span>•</span>
                    <span>약 {route.approxTimeMin} 분 소요</span>
                    {route.recommendedTolls.length > 0 && (
                      <>
                        <span>•</span>
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">
                          {route.recommendedTolls.join(', ')} 경유
                        </span>
                      </>
                    )}
                  </div>

                  {/* Fare breakdown */}
                  <div className="bg-amber-500/10 p-3 rounded-lg border border-amber-500/20 mb-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        중형 택시 예상 요금
                      </span>
                      <span className="text-lg font-black text-amber-600 dark:text-amber-400">
                        약 {finalFare.toLocaleString()} 원
                      </span>
                    </div>
                    {route.totalTollFee > 0 && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 text-right mt-0.5">
                        (미터기 요금 약 {route.estimatedFareMedium.toLocaleString()}원 + 통행료 {route.totalTollFee.toLocaleString()}원)
                      </p>
                    )}
                  </div>

                  {/* Driver tip */}
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    💡 <span className="font-semibold">운행 팁:</span> {route.tips}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Content 2: Busan Toll Roads List */}
      {activeTab === 'tolls' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTolls.map((toll) => (
            <div
              key={toll.id}
              className={`p-4 rounded-xl border transition-all ${
                isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center">
                  <MapPin className="w-4 h-4 mr-1 text-amber-500" />
                  {toll.name}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-semibold">
                  {toll.passengerPays ? '승객 부담' : '기사 부담'}
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 font-medium">
                위치: {toll.district} ({toll.operatingHours})
              </p>

              <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/60">
                  <span className="text-slate-500 block text-[10px]">중형/소형 요금</span>
                  <span className="font-extrabold text-amber-600 dark:text-amber-400">
                    {toll.smallCarFee.toLocaleString()} 원
                  </span>
                </div>

                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900/60">
                  <span className="text-slate-500 block text-[10px]">대형 요금</span>
                  <span className="font-extrabold text-amber-600 dark:text-amber-400">
                    {toll.largeCarFee.toLocaleString()} 원
                  </span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start space-x-1">
                <Info className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{toll.note}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Regulations Note Box */}
      <div className={`mt-6 p-4 rounded-xl border text-xs leading-relaxed ${
        isDarkMode ? 'bg-amber-950/20 border-amber-800/40 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'
      }`}>
        <div className="flex items-center space-x-2 font-bold mb-1">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>부산광역시 여객자동차운수사업 관련 법규 안내</span>
        </div>
        <p>
          승객의 요구로 유료도로를 통행할 경우, 통행료는 승객 부담이 원칙입니다. 미터기 영수증 발행 시 유료도로 요금 버튼을 눌러 승객 합산 결제를 이용할 수 있습니다.
        </p>
      </div>
    </div>
  );
};
