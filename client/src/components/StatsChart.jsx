import React from 'react';
import { Flame, Snowflake, BarChart2, TrendingUp } from 'lucide-react';
import LottoBall from './LottoBall';

export default function StatsChart({ stats, drawCount }) {
  if (!stats || !stats.counts) {
    return (
      <div className="glass-panel rounded-3xl p-6 text-center text-slate-500">
        통계 데이터를 로딩 중입니다...
      </div>
    );
  }

  const counts = stats.counts;
  const numberStats = Array.from({ length: 45 }, (_, i) => {
    const num = i + 1;
    return {
      number: num,
      count: counts[num] || 0
    };
  });

  // Calculate max count for relative bar heights
  const maxCount = Math.max(...numberStats.map(s => s.count), 1);

  // Sorted for Top 5 Hot and Bottom 5 Cold
  const sortedStats = [...numberStats].sort((a, b) => b.count - a.count);
  const hotTop5 = sortedStats.slice(0, 5);
  const coldBottom5 = [...sortedStats].reverse().slice(0, 5);

  return (
    <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/10 shadow-xl">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-indigo-400" />
            최근 {drawCount}회차 당첨 번호 출현 빈도 분석
          </h2>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            자주 출현한 번호일수록 가중치 무작위 추출 시 당첨 선택 확률이 높아집니다.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-300">최대 출현: <strong className="text-emerald-400">{maxCount}회</strong></span>
        </div>
      </div>

      {/* Hot & Cold Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Hot Numbers Top 5 */}
        <div className="glass-card rounded-2xl p-5 border border-rose-500/20 bg-rose-950/20">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 font-bold text-rose-400 text-sm md:text-base">
              <Flame className="w-5 h-5 text-rose-500 fill-rose-500/30 animate-pulse" />
              HOT NUMBERS (최다 출현 Top 5)
            </div>
            <span className="text-xs text-rose-300/70">가중치 상위</span>
          </div>

          <div className="flex items-center justify-around gap-2">
            {hotTop5.map(item => (
              <div key={item.number} className="flex flex-col items-center gap-1.5">
                <LottoBall number={item.number} size="sm" />
                <span className="text-xs font-bold text-rose-300">{item.count}회</span>
              </div>
            ))}
          </div>
        </div>

        {/* Cold Numbers Bottom 5 */}
        <div className="glass-card rounded-2xl p-5 border border-sky-500/20 bg-sky-950/20">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 font-bold text-sky-400 text-sm md:text-base">
              <Snowflake className="w-5 h-5 text-sky-400 animate-spin-slow" />
              COLD NUMBERS (최저 출현 Bottom 5)
            </div>
            <span className="text-xs text-sky-300/70">가중치 하위</span>
          </div>

          <div className="flex items-center justify-around gap-2">
            {coldBottom5.map(item => (
              <div key={item.number} className="flex flex-col items-center gap-1.5">
                <LottoBall number={item.number} size="sm" />
                <span className="text-xs font-bold text-sky-300">{item.count}회</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 1~45 Full Visual Frequency Heatmap Bar Chart */}
      <div>
        <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center justify-between">
          <span>전체 1~45 번호별 출현 횟수 차트</span>
          <span className="text-xs font-normal text-slate-500">* 그래프 높이가 높을수록 출현 빈도가 높음</span>
        </h3>

        <div className="grid grid-cols-9 sm:grid-cols-15 md:grid-cols-45 gap-1 items-end h-40 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
          {numberStats.map(item => {
            const heightPercent = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
            const isHot = hotTop5.some(h => h.number === item.number);
            const isCold = coldBottom5.some(c => c.number === item.number);

            let barBg = "bg-indigo-500/70 hover:bg-indigo-400";
            if (isHot) barBg = "bg-gradient-to-t from-rose-600 to-amber-400 shadow-md shadow-rose-500/30";
            if (isCold) barBg = "bg-gradient-to-t from-sky-600 to-cyan-400";

            return (
              <div
                key={item.number}
                className="group relative flex flex-col items-center justify-end h-full w-full"
              >
                {/* Tooltip on hover */}
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] py-1 px-2 rounded-lg border border-slate-700 pointer-events-none z-20 whitespace-nowrap shadow-xl">
                  #{item.number}번: {item.count}회 출현
                </div>

                {/* Vertical Bar */}
                <div
                  className={`w-full rounded-t-sm transition-all duration-300 ${barBg}`}
                  style={{ height: `${Math.max(heightPercent, 8)}%` }}
                />

                {/* Number Label */}
                <span className="text-[10px] text-slate-400 mt-1 font-mono group-hover:text-amber-300">
                  {item.number}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
