import React, { useState } from 'react';
import { BUSAN_LPG_STATIONS, BUSAN_REST_SPOTS } from '../data/busanData';
import { Fuel, Coffee, Phone, Navigation, Clock, Check, Search, ShieldCheck } from 'lucide-react';

interface LpgAndRestFinderProps {
  isDarkMode: boolean;
}

export const LpgAndRestFinder: React.FC<LpgAndRestFinderProps> = ({ isDarkMode }) => {
  const [category, setCategory] = useState<'lpg' | 'rest'>('lpg');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('전체');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const districts = ['전체', '사상구', '해운대구', '남구', '영도구', '강서구', '북구', '금정구', '동구', '수영구'];

  const filteredLpg = BUSAN_LPG_STATIONS.filter((st) => {
    const matchesDistrict = selectedDistrict === '전체' || st.district === selectedDistrict;
    const matchesSearch = st.name.includes(searchTerm) || st.address.includes(searchTerm);
    return matchesDistrict && matchesSearch;
  });

  const filteredRest = BUSAN_REST_SPOTS.filter((st) => {
    const matchesDistrict = selectedDistrict === '전체' || st.district === selectedDistrict;
    const matchesSearch = st.name.includes(searchTerm) || st.description.includes(searchTerm);
    return matchesDistrict && matchesSearch;
  });

  return (
    <div className={`rounded-2xl p-4 sm:p-6 border transition-all ${
      isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
    }`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <Fuel className="w-6 h-6 text-amber-500" />
            <h2 className="text-xl font-bold">LPG / 전기 충전소 & 기사 쉼터·식당 찾기</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            24시간 LPG/전기차 충전소, 급속충전기, 세차장, 택시복지쉼터 및 기사식당 위치 안내
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setCategory('lpg')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 ${
              category === 'lpg'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Fuel className="w-3.5 h-3.5" />
            <span>LPG / 전기 충전소 ({filteredLpg.length})</span>
          </button>
          <button
            onClick={() => setCategory('rest')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 ${
              category === 'rest'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>기사 쉼터 & 식당 ({filteredRest.length})</span>
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
        {/* District Chips */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full pb-2 sm:pb-0 scrollbar-none">
          {districts.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDistrict(d)}
              className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-all border ${
                selectedDistrict === d
                  ? 'bg-amber-500 border-amber-600 text-slate-950 shadow-xs'
                  : isDarkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="상호명/도로명 검색"
            className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs font-semibold border ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700 text-white'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            } outline-hidden`}
          />
        </div>
      </div>

      {/* List Display */}
      {category === 'lpg' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLpg.map((st) => (
            <div
              key={st.id}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{st.name}</h3>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      st.isOpen24h
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-500/20 text-slate-500'
                    }`}
                  >
                    {st.isOpen24h ? '24시간 영업' : '일반영업'}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 font-medium">
                  {st.address} ({st.district})
                </p>

                {/* Price tag */}
                {st.pricePerLiterApprox && (
                  <div className="inline-block bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-extrabold text-xs px-2.5 py-1 rounded-lg mb-3">
                    추정 L당 : {st.pricePerLiterApprox.toLocaleString()} 원
                  </div>
                )}

                {/* Amenities */}
                <div className="flex flex-wrap gap-1.5 text-[11px] mb-3">
                  {st.hasCarWash && (
                    <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 font-semibold">
                      🚿 세차장
                    </span>
                  )}
                  {st.hasRestroom && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-semibold">
                      🚻 화장실
                    </span>
                  )}
                  {st.hasCafeteria && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-semibold">
                      ☕ 휴게실/자판기
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2 border-t border-slate-200 dark:border-slate-700/60 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Phone className="w-3.5 h-3.5 text-amber-500" />
                <span>{st.phone}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRest.map((st) => (
            <div
              key={st.id}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center">
                    <Coffee className="w-4 h-4 mr-1 text-amber-500" />
                    {st.name}
                  </h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 font-extrabold">
                    {st.category}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  {st.address} ({st.district})
                </p>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
                  {st.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700/60 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  주차 가능 여부: <span className="font-bold text-emerald-500">{st.hasParking ? '가능 (무료/전용)' : '주변 주차'}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
