/**
 * Lotto Weighted Random Sampling Algorithm (Includes 6 Main Numbers + 1 Bonus Number)
 * 
 * @param {Object} counts - Map of number (1..45) to appearance count in recent draws
 * @param {Array<number>} fixedNumbers - Array of mandatory fixed numbers (max 5)
 * @param {Array<number>} excludedNumbers - Array of excluded numbers (max 10)
 * @param {number} baseWeight - Base weight added to each number (default: 1)
 * @returns {Object} { numbers: sorted 6 numbers, bonusNumber: single number }
 */
export function generateSingleGame(counts = {}, fixedNumbers = [], excludedNumbers = [], baseWeight = 1) {
  const mainSet = new Set(fixedNumbers);
  const fixedSet = new Set(fixedNumbers);
  const excludedSet = new Set(excludedNumbers);

  // Build candidate pool: 1..45 excluding fixed & excluded
  const candidates = [];
  for (let i = 1; i <= 45; i++) {
    if (!fixedSet.has(i) && !excludedSet.has(i)) {
      const count = counts[i] || 0;
      const weight = Math.max(0.1, count + baseWeight);
      candidates.push({ number: i, weight });
    }
  }

  // Draw 6 main numbers
  while (mainSet.size < 6 && candidates.length > 0) {
    const totalWeight = candidates.reduce((sum, item) => sum + item.weight, 0);
    
    if (totalWeight <= 0) {
      const randIdx = Math.floor(Math.random() * candidates.length);
      const chosen = candidates.splice(randIdx, 1)[0];
      mainSet.add(chosen.number);
      continue;
    }

    let rand = Math.random() * totalWeight;
    let chosenIdx = 0;

    for (let i = 0; i < candidates.length; i++) {
      rand -= candidates[i].weight;
      if (rand <= 0) {
        chosenIdx = i;
        break;
      }
    }

    const chosen = candidates.splice(chosenIdx, 1)[0];
    mainSet.add(chosen.number);
  }

  // Fallback if mainSet size < 6
  if (mainSet.size < 6) {
    for (let i = 1; i <= 45; i++) {
      if (mainSet.size >= 6) break;
      if (!mainSet.has(i) && !excludedSet.has(i)) {
        mainSet.add(i);
      }
    }
  }

  const sortedMainNumbers = Array.from(mainSet).sort((a, b) => a - b);

  // Draw 1 Bonus Number from remaining candidate pool
  const remainingCandidates = candidates.filter(item => !mainSet.has(item.number));
  let bonusNumber = null;

  if (remainingCandidates.length > 0) {
    const totalBonusWeight = remainingCandidates.reduce((sum, item) => sum + item.weight, 0);
    let rand = Math.random() * totalBonusWeight;
    let chosenIdx = 0;

    for (let i = 0; i < remainingCandidates.length; i++) {
      rand -= remainingCandidates[i].weight;
      if (rand <= 0) {
        chosenIdx = i;
        break;
      }
    }
    bonusNumber = remainingCandidates[chosenIdx].number;
  } else {
    // Fallback bonus number
    for (let i = 1; i <= 45; i++) {
      if (!mainSet.has(i) && !excludedSet.has(i)) {
        bonusNumber = i;
        break;
      }
    }
  }

  return {
    numbers: sortedMainNumbers,
    bonusNumber
  };
}

/**
 * Generate 5 games (A, B, C, D, E) with bonus numbers
 */
export function generateFiveGames(counts = {}, fixedNumbers = [], excludedNumbers = [], baseWeight = 1) {
  const gameLabels = ['A', 'B', 'C', 'D', 'E'];
  return gameLabels.map(label => {
    const { numbers, bonusNumber } = generateSingleGame(counts, fixedNumbers, excludedNumbers, baseWeight);
    return {
      label,
      numbers,
      bonusNumber,
      fixedNumbers: numbers.filter(n => fixedNumbers.includes(n))
    };
  });
}

/**
 * Get ball color class & hex according to standard Lotto ball rules
 */
export function getBallColorInfo(num) {
  if (num >= 1 && num <= 10) {
    return { class: 'ball-yellow', hex: '#FBC400', label: '1~10' };
  } else if (num >= 11 && num <= 20) {
    return { class: 'ball-blue', hex: '#69C8F2', label: '11~20' };
  } else if (num >= 21 && num <= 30) {
    return { class: 'ball-red', hex: '#FF7272', label: '21~30' };
  } else if (num >= 31 && num <= 40) {
    return { class: 'ball-gray', hex: '#AAAAAA', label: '31~40' };
  } else if (num >= 41 && num <= 45) {
    return { class: 'ball-green', hex: '#B0D840', label: '41~45' };
  }
  return { class: 'ball-gray', hex: '#AAAAAA', label: '' };
}
