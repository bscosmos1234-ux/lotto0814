import React from 'react';
import { getBallColorInfo } from '../utils/lottoAlgorithm';
import { Pin, Plus } from 'lucide-react';

export default function LottoBall({ number, isFixed = false, isBonus = false, size = 'md', className = '' }) {
  const colorInfo = getBallColorInfo(number);

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs font-bold',
    md: 'w-11 h-11 text-base font-extrabold',
    lg: 'w-14 h-14 text-xl font-black',
  };

  return (
    <div className={`relative inline-flex items-center justify-center rounded-full lotto-ball-3d ${colorInfo.class} ${sizeClasses[size] || sizeClasses.md} ${isBonus ? 'ring-2 ring-purple-400 ring-offset-2 ring-offset-slate-900' : ''} ${className}`}>
      <span>{number}</span>
      {isFixed && (
        <div 
          className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 rounded-full p-0.5 shadow-md ring-2 ring-slate-900"
          title="고정 번호"
        >
          <Pin className="w-2.5 h-2.5 fill-current" />
        </div>
      )}
      {isBonus && (
        <div 
          className="absolute -top-2 -right-1 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-full px-1 py-0.5 text-[9px] font-black shadow-lg border border-purple-300 tracking-tighter"
          title="보너스 번호"
        >
          +보너스
        </div>
      )}
    </div>
  );
}
