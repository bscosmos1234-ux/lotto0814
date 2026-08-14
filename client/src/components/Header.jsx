import React from 'react';
import { Sparkles, Dices, RefreshCw, BarChart3, Info } from 'lucide-react';

export default function Header({ latestDrwNo, drawCount, isFallback, isLoading, onRefreshStats }) {
  return (
    <header className="relative overflow-hidden glass-panel rounded-3xl p-6 md:p-8 mb-8 border border-white/10 shadow-2xl">
      {/* Background ambient lighting */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/30 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold tracking-wide mb-3">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            AI 가중치 무작위 추출 (Weighted Random Sampling)
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-indigo-300 bg-clip-text text-transparent">
              LOTTO 6/45
            </span>
            <span className="text-2xl md:text-3xl font-bold text-slate-300">생성기</span>
          </h1>

          <p className="mt-2 text-sm md:text-base text-slate-400 max-w-2xl">
            동행복권 최신 당첨 번호의 출현 빈도수(Hot/Cold)를 반영하여 통계적 확률이 적용된 
            <span className="text-amber-300 font-semibold"> 5개 게임(A~E)</span>을 스마트하게 추첨합니다.
          </p>
        </div>

        {/* Stats status card */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto bg-slate-900/80 p-4 rounded-2xl border border-slate-800 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">동행복권 연동 회차</span>
                {isFallback && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30" title="API 지연시 데이터베이스 시뮬레이션 적용">
                    시뮬레이션
                  </span>
                )}
              </div>
              <div className="text-lg font-bold text-white flex items-center gap-1.5">
                {latestDrwNo ? `${latestDrwNo}회` : '불러오는 중...'}
                <span className="text-xs font-normal text-slate-400">
                  (최근 {drawCount}회차 분석)
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onRefreshStats}
            disabled={isLoading}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition flex items-center justify-center gap-1 text-xs border border-slate-700 disabled:opacity-50"
            title="통계 데이터 새로고침"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
            <span className="sm:hidden">새로고침</span>
          </button>
        </div>
      </div>
    </header>
  );
}
