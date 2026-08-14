import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import NumberSelector from './components/NumberSelector';
import GameResults from './components/GameResults';
import StatsChart from './components/StatsChart';
import { generateFiveGames } from './utils/lottoAlgorithm';

export default function App() {
  const [stats, setStats] = useState(null);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [drawCount, setDrawCount] = useState(30);
  const [baseWeight, setBaseWeight] = useState(1);

  const [fixedNumbers, setFixedNumbers] = useState([]);
  const [excludedNumbers, setExcludedNumbers] = useState([]);
  const [games, setGames] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);

  // Fetch stats from Express backend proxy
  const fetchStats = useCallback(async (countToFetch) => {
    setIsLoadingStats(true);
    try {
      const response = await fetch(`/api/lotto/stats?count=${countToFetch || drawCount}`);
      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch lotto stats, using local fallback:', err);
      // Fallback empty stats structure
      const fallbackCounts = {};
      for (let i = 1; i <= 45; i++) fallbackCounts[i] = Math.floor(Math.random() * 8) + 1;
      setStats({
        latestDrwNo: 1180,
        drawCount: countToFetch || 30,
        counts: fallbackCounts,
        recentDraws: [],
        isFallback: true
      });
    } finally {
      setIsLoadingStats(false);
    }
  }, [drawCount]);

  useEffect(() => {
    fetchStats(drawCount);
  }, [drawCount, fetchStats]);

  // Generate 5 games handler
  const handleGenerateGames = useCallback(() => {
    setIsDrawing(true);
    setTimeout(() => {
      const counts = stats ? stats.counts : {};
      const newGames = generateFiveGames(counts, fixedNumbers, excludedNumbers, baseWeight);
      setGames(newGames);
      setIsDrawing(false);
    }, 250); // slight animation delay
  }, [stats, fixedNumbers, excludedNumbers, baseWeight]);

  // Initial draw once stats arrive
  useEffect(() => {
    if (stats && games.length === 0) {
      handleGenerateGames();
    }
  }, [stats, games.length, handleGenerateGames]);

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <Header
        latestDrwNo={stats?.latestDrwNo}
        drawCount={stats?.drawCount || drawCount}
        isFallback={stats?.isFallback}
        isLoading={isLoadingStats}
        onRefreshStats={() => fetchStats(drawCount)}
      />

      {/* Main Content Layout */}
      <main className="space-y-8">
        {/* Fixed & Excluded Number Controls */}
        <NumberSelector
          fixedNumbers={fixedNumbers}
          setFixedNumbers={setFixedNumbers}
          excludedNumbers={excludedNumbers}
          setExcludedNumbers={setExcludedNumbers}
          drawCount={drawCount}
          setDrawCount={setDrawCount}
          baseWeight={baseWeight}
          setBaseWeight={setBaseWeight}
        />

        {/* 5-Game Extraction Results */}
        <GameResults
          games={games}
          onGenerate={handleGenerateGames}
          fixedNumbers={fixedNumbers}
          isDrawing={isDrawing}
        />

        {/* Statistics & Heatmap */}
        <StatsChart
          stats={stats}
          drawCount={stats?.drawCount || drawCount}
        />
      </main>

      {/* Footer */}
      <footer className="mt-12 text-center text-xs text-slate-500 py-6 border-t border-slate-800/60">
        <p>© 2026 로또 6/45 통계 기반 가중치 5게임 자동 생성기. All rights reserved.</p>
        <p className="mt-1 text-slate-600">
          동행복권(dhlottery.co.kr) 공공 데이터 연동 / 가중치 무작위 추출 알고리즘 적용
        </p>
      </footer>
    </div>
  );
}
