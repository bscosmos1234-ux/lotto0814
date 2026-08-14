import React, { useState } from 'react';
import { Pin, Ban, Trash2, Sliders, CheckCircle2, AlertCircle } from 'lucide-react';
import { getBallColorInfo } from '../utils/lottoAlgorithm';

export default function NumberSelector({
  fixedNumbers,
  setFixedNumbers,
  excludedNumbers,
  setExcludedNumbers,
  drawCount,
  setDrawCount,
  baseWeight,
  setBaseWeight
}) {
  const [activeTab, setActiveTab] = useState('fixed'); // 'fixed' or 'excluded'

  const toggleNumber = (num) => {
    if (activeTab === 'fixed') {
      if (fixedNumbers.includes(num)) {
        setFixedNumbers(fixedNumbers.filter(n => n !== num));
      } else {
        if (fixedNumbers.length >= 5) {
          alert('고정 번호는 최대 5개까지 설정 가능합니다.');
          return;
        }
        if (excludedNumbers.includes(num)) {
          setExcludedNumbers(excludedNumbers.filter(n => n !== num));
        }
        setFixedNumbers([...fixedNumbers, num].sort((a, b) => a - b));
      }
    } else {
      if (excludedNumbers.includes(num)) {
        setExcludedNumbers(excludedNumbers.filter(n => n !== num));
      } else {
        if (excludedNumbers.length >= 10) {
          alert('제외 번호는 최대 10개까지 설정 가능합니다.');
          return;
        }
        if (fixedNumbers.includes(num)) {
          setFixedNumbers(fixedNumbers.filter(n => n !== num));
        }
        setExcludedNumbers([...excludedNumbers, num].sort((a, b) => a - b));
      }
    }
  };

  const clearAll = () => {
    setFixedNumbers([]);
    setExcludedNumbers([]);
  };

  return (
    <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/10 shadow-xl mb-8">
      {/* Top Controls Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-6 h-6 text-indigo-400" />
            고정 & 제외 번호 설정
          </h2>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            원하는 번호를 포함하거나(최대 5개) 추첨에서 완전 제외(최대 10개)할 수 있습니다.
          </p>
        </div>

        {/* Mode Toggle Buttons */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 self-start lg:self-auto">
          <button
            onClick={() => setActiveTab('fixed')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition ${
              activeTab === 'fixed'
                ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Pin className="w-4 h-4" />
            고정 번호 ({fixedNumbers.length}/5)
          </button>

          <button
            onClick={() => setActiveTab('excluded')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition ${
              activeTab === 'excluded'
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Ban className="w-4 h-4" />
            제외 번호 ({excludedNumbers.length}/10)
          </button>

          {(fixedNumbers.length > 0 || excludedNumbers.length > 0) && (
            <button
              onClick={clearAll}
              className="p-2.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition"
              title="모든 고정/제외 번호 초기화"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mode Status Info Banner */}
      <div className={`p-4 rounded-2xl border mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs md:text-sm ${
        activeTab === 'fixed'
          ? 'bg-sky-950/40 border-sky-500/30 text-sky-200'
          : 'bg-rose-950/40 border-rose-500/30 text-rose-200'
      }`}>
        <div className="flex items-center gap-2">
          {activeTab === 'fixed' ? (
            <Pin className="w-4 h-4 text-sky-400 shrink-0" />
          ) : (
            <Ban className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>
            {activeTab === 'fixed'
              ? '선택된 고정 번호는 모든 5개 게임(A~E)에 필수 포함됩니다.'
              : '선택된 제외 번호는 추첨 리스트(1~45)에서 완전히 제거됩니다.'}
          </span>
        </div>

        {/* Selected badging summary */}
        <div className="flex items-center gap-2 flex-wrap">
          {activeTab === 'fixed' && fixedNumbers.map(n => (
            <span key={n} className="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 font-bold text-sky-300">
              #{n}
            </span>
          ))}
          {activeTab === 'excluded' && excludedNumbers.map(n => (
            <span key={n} className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 font-bold text-rose-300 line-through">
              #{n}
            </span>
          ))}
          {((activeTab === 'fixed' && fixedNumbers.length === 0) || (activeTab === 'excluded' && excludedNumbers.length === 0)) && (
            <span className="text-slate-400 text-xs italic">선택된 번호 없음</span>
          )}
        </div>
      </div>

      {/* 1~45 Number Grid */}
      <div className="grid grid-cols-5 sm:grid-cols-9 md:grid-cols-15 gap-2 md:gap-2.5 mb-6">
        {Array.from({ length: 45 }, (_, i) => i + 1).map(num => {
          const isFixed = fixedNumbers.includes(num);
          const isExcluded = excludedNumbers.includes(num);
          const colorInfo = getBallColorInfo(num);

          let btnStyle = "bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 hover:bg-slate-700";
          if (isFixed) {
            btnStyle = "bg-sky-500 text-slate-950 font-extrabold border-sky-300 shadow-lg shadow-sky-500/30 scale-105";
          } else if (isExcluded) {
            btnStyle = "bg-rose-950/80 text-rose-400/60 border-rose-900/80 line-through opacity-60";
          }

          return (
            <button
              key={num}
              onClick={() => toggleNumber(num)}
              className={`relative h-10 md:h-12 rounded-xl border flex flex-col items-center justify-center transition-all duration-150 text-xs md:text-sm font-bold ${btnStyle}`}
            >
              <span>{num}</span>
              {/* Color indicator bar at bottom */}
              <div 
                className="w-4 h-1 rounded-full mt-0.5 opacity-80"
                style={{ backgroundColor: colorInfo.hex }}
              />
              {isFixed && (
                <span className="absolute -top-1 -right-1 text-[9px] bg-sky-300 text-slate-950 rounded-full px-1 font-black">
                  고정
                </span>
              )}
              {isExcluded && (
                <span className="absolute -top-1 -right-1 text-[9px] bg-rose-600 text-white rounded-full px-1 font-bold">
                  제외
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Fine-Tuning Algorithm Parameters */}
      <div className="pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Draw Range Slider */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
          <div className="flex justify-between items-center mb-2 text-xs md:text-sm">
            <span className="font-semibold text-slate-300">분석 당첨 회차 범위</span>
            <span className="text-amber-400 font-bold">최근 {drawCount}회차</span>
          </div>
          <input
            type="range"
            min="10"
            max="50"
            step="5"
            value={drawCount}
            onChange={(e) => setDrawCount(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>10회</span>
            <span>30회 (기본)</span>
            <span>50회</span>
          </div>
        </div>

        {/* Base Weight Adjustment */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
          <div className="flex justify-between items-center mb-2 text-xs md:text-sm">
            <span className="font-semibold text-slate-300">기본 가중치 (Base Weight)</span>
            <span className="text-indigo-400 font-bold">+{baseWeight}</span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            step="0.5"
            value={baseWeight}
            onChange={(e) => setBaseWeight(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <p className="text-[10px] text-slate-400 mt-1">
            * 기본 가중치가 높을수록 덜 나온 번호에도 추첨 기회가 고르게 부여됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}
