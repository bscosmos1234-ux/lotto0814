const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory cache for stats
let cachedStats = null;
let lastCacheTime = 0;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

// Helper to fetch single draw number from DHLottery API
async function fetchDrawNumber(drwNo) {
  try {
    const url = `https://www.dhlottery.co.kr/common.do?method=getLottoNumber&drwNo=${drwNo}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.returnValue === 'success') {
      return data;
    }
    return null;
  } catch (err) {
    console.error(`Error fetching draw ${drwNo}:`, err.message);
    return null;
  }
}

// Find latest draw number
async function findLatestDrawNo() {
  // Estimated base for 2026: ~1230. We probe forward from 1150 or binary search around 1200
  let low = 1100;
  let high = 1300;
  let latest = 1150;

  // Quick check high bound
  const highCheck = await fetchDrawNumber(high);
  if (highCheck) {
    latest = high;
    // Walk forward from high
    while (true) {
      const next = await fetchDrawNumber(latest + 1);
      if (!next) break;
      latest++;
    }
    return latest;
  }

  // Binary search between low and high
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const result = await fetchDrawNumber(mid);
    if (result) {
      latest = mid;
      low = mid + 1; // look higher
    } else {
      high = mid - 1; // look lower
    }
  }
  return latest;
}

// Generate deterministic fallback data if API is unreachable
function getFallbackStats(drawCount = 30) {
  const latestDrwNo = 1180;
  const recentDraws = [];
  const counts = {};
  for (let i = 1; i <= 45; i++) counts[i] = 0;

  // Pseudo random generator with seed
  let seed = 12345;
  function pseudoRandom() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }

  for (let i = 0; i < drawCount; i++) {
    const drwNo = latestDrwNo - i;
    const nums = new Set();
    while (nums.size < 6) {
      const n = Math.floor(pseudoRandom() * 45) + 1;
      nums.add(n);
    }
    const numbers = Array.from(nums).sort((a, b) => a - b);
    const bonus = Math.floor(pseudoRandom() * 45) + 1;
    
    numbers.forEach(n => counts[n]++);
    recentDraws.push({
      drwNo,
      drwNoDate: `2025-0${(i % 9) + 1}-15`,
      numbers,
      bnusNo: bonus
    });
  }

  return {
    latestDrwNo,
    drawCount,
    counts,
    recentDraws,
    isFallback: true
  };
}

// Aggregator function
async function aggregateStats(count = 30) {
  const now = Date.now();
  if (cachedStats && (now - lastCacheTime < CACHE_TTL) && cachedStats.drawCount === count) {
    return cachedStats;
  }

  try {
    const latestDrwNo = await findLatestDrawNo();
    if (!latestDrwNo || latestDrwNo < 1000) {
      console.log('Using fallback stats due to low latest draw no');
      return getFallbackStats(count);
    }

    const drawPromises = [];
    for (let i = 0; i < count; i++) {
      const drwNo = latestDrwNo - i;
      drawPromises.push(fetchDrawNumber(drwNo));
    }

    const results = await Promise.all(drawPromises);
    const validDraws = results.filter(d => d !== null);

    if (validDraws.length === 0) {
      console.log('Using fallback stats due to empty fetch results');
      return getFallbackStats(count);
    }

    const counts = {};
    for (let i = 1; i <= 45; i++) counts[i] = 0;

    const recentDraws = validDraws.map(d => {
      const numbers = [
        d.drwtNo1, d.drwtNo2, d.drwtNo3,
        d.drwtNo4, d.drwtNo5, d.drwtNo6
      ].sort((a, b) => a - b);

      numbers.forEach(n => {
        if (counts[n] !== undefined) counts[n]++;
      });

      return {
        drwNo: d.drwNo,
        drwNoDate: d.drwNoDate,
        numbers,
        bnusNo: d.bnusNo
      };
    });

    cachedStats = {
      latestDrwNo: validDraws[0].drwNo,
      drawCount: validDraws.length,
      counts,
      recentDraws,
      isFallback: false
    };
    lastCacheTime = now;
    return cachedStats;
  } catch (err) {
    console.error('Error aggregating stats:', err);
    return getFallbackStats(count);
  }
}

// API Routes
app.get('/api/lotto/stats', async (req, res) => {
  const count = parseInt(req.query.count, 10) || 30;
  const stats = await aggregateStats(count);
  res.json(stats);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Lotto Proxy Server running on http://localhost:${PORT}`);
});
