import React, { useState } from 'react';
import LottoBall from './LottoBall';
import { Copy, Check, Dices, Sparkles, Plus } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function GameResults({ games, onGenerate, fixedNumbers, isDrawing }) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.log('Confetti effect unavailable');
    }
  };

  const handleGenerateClick = () => {
    onGenerate();
    triggerConfetti();
  };

  const handleCopyAll = () => {
    if (!games || games.length === 0) return;
    const textToCopy = games
      .map(g => {
        const mains = g.numbers.map(n => String(n).padStart(2, '0')).join(', ');
        const bonus = g.bonusNumber ? ` + 보너스 ${String(g.bonusNumber).padStart(2, '0')}` : '';
        return `${g.label} : ${mains}${bonus}`;
      })
      .join('\n');

    navigator.clipboard.writeText(textToCopy);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleCopySingle = (game, idx) => {
    const mains = game.numbers.map(n => String(n).padStart(2, '0')).join(', ');
    const bonus = game.bonusNumber ? ` + 보너스 ${String(game.bonusNumber).padStart(2, '0')}` : '';
    const textToCopy = `${game.label} : ${mains}${bonus}`;
    
    navigator.clipboard.writeText(textToCopy);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/10 shadow-xl mb-8">
      {/* Top Header & Draw Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Dices className="w-7 h-7 text-amber-400 animate-spin-slow" />
            통계 기반 5게임 추첨 결과
          </h2>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            가중치 알고리즘을 통해 추출된 6개 당첨 번호 + 1개 보너스 번호 조합
          </p>
        </div>

        <div className="flex items-center gap-3">
          {games && games.length > 0 && (
            <button
              onClick={handleCopyAll}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs md:text-sm border border-slate-700 transition shadow-md"
            >
              {copiedAll ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">전체 복사 완료!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-amber-400" />
                  <span>5게임 전체 복사</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={handleGenerateClick}
            disabled={isDrawing}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-sm md:text-base shadow-xl shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98] transition duration-200 border border-amber-300"
          >
            <Sparkles className={`w-5 h-5 ${isDrawing ? 'animate-spin' : ''}`} />
            <span>{isDrawing ? '추첨 중...' : '🎰 5게임 생성하기'}</span>
          </button>
        </div>
      </div>

      {/* 5 Games Display List */}
      <div className="space-y-4">
        {games && games.length > 0 ? (
          games.map((game, idx) => (
            <div
              key={game.label}
              className="glass-card rounded-2xl p-4 md:p-5 flex flex-col lg:flex-row items-center justify-between gap-4 border border-slate-800/80 hover:border-slate-700 transition"
            >
              {/* Game Label Badge */}
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-black text-lg flex items-center justify-center shadow-md">
                  {game.label}
                </div>
                <span className="text-xs text-slate-400 font-semibold lg:hidden">
                  게임 {game.label}
                </span>
              </div>

              {/* Lotto Balls 6 Set + Bonus Ball */}
              <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap my-1 lg:my-0">
                {/* 6 Main Numbers */}
                {game.numbers.map((num) => (
                  <LottoBall
                    key={num}
                    number={num}
                    isFixed={fixedNumbers.includes(num)}
                    size="md"
                  />
                ))}

                {/* Plus Separator */}
                {game.bonusNumber && (
                  <div className="flex items-center justify-center px-1">
                    <Plus className="w-5 h-5 text-purple-400 font-bold animate-pulse" />
                  </div>
                )}

                {/* Bonus Number Ball */}
                {game.bonusNumber && (
                  <LottoBall
                    number={game.bonusNumber}
                    isBonus={true}
                    size="md"
                  />
                )}
              </div>

              {/* Individual Copy Button */}
              <button
                onClick={() => handleCopySingle(game, idx)}
                className="p-2.5 text-slate-400 hover:text-white bg-slate-900/60 hover:bg-slate-800 rounded-xl border border-slate-800 transition flex items-center gap-1.5 text-xs font-semibold self-end lg:self-center"
                title="이 게임 복사"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">복사됨</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span className="hidden sm:inline">복사</span>
                  </>
                )}
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-slate-500">
            <Dices className="w-12 h-12 mx-auto mb-3 opacity-40 animate-bounce-short" />
            <p className="text-base font-semibold">아직 생성된 번호가 없습니다.</p>
            <p className="text-xs text-slate-600 mt-1">
              상단의 "🎰 5게임 생성하기" 버튼을 눌러 추첨을 시작하세요.
            </p>
          </div>
        )}
      </div>

      {/* Color specification legend */}
      <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-4 md:gap-6 text-xs text-slate-400">
        <span className="font-semibold text-slate-300">공 색상 범례:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#FBC400]"></span>
          <span>1~10 (노랑)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#69C8F2]"></span>
          <span>11~20 (파랑)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#FF7272]"></span>
          <span>21~30 (빨강)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#AAAAAA]"></span>
          <span>31~40 (회색)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#B0D840]"></span>
          <span>41~45 (초록)</span>
        </div>
        <div className="flex items-center gap-1.5 pl-2 border-l border-slate-700">
          <span className="w-3 h-3 rounded-full bg-purple-500 ring-2 ring-purple-300"></span>
          <span className="text-purple-300 font-semibold">+보너스 번호</span>
        </div>
      </div>
    </div>
  );
}
