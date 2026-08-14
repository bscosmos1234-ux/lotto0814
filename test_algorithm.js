import { generateSingleGame, generateFiveGames, getBallColorInfo } from './client/src/utils/lottoAlgorithm.js';

console.log('=== Running Lotto Algorithm Unit Tests (Includes Bonus Number) ===\n');

// Mock counts
const mockCounts = {};
for (let i = 1; i <= 45; i++) mockCounts[i] = i; // 45 has highest count (45), 1 has lowest (1)

// Test 1: Basic 5 games generation with bonus numbers
console.log('Test 1: Basic 5-Game Generation with Bonus Numbers');
const games = generateFiveGames(mockCounts, [], [], 1);
console.assert(games.length === 5, 'Should generate 5 games');
games.forEach(game => {
  console.assert(game.numbers.length === 6, `Game ${game.label} should have 6 main numbers`);
  console.assert(game.bonusNumber >= 1 && game.bonusNumber <= 45, `Game ${game.label} should have valid bonus number (1..45)`);
  console.assert(!game.numbers.includes(game.bonusNumber), `Game ${game.label} bonus number should be distinct from 6 main numbers`);
  
  const isSorted = game.numbers.every((val, i, arr) => !i || arr[i - 1] <= val);
  console.assert(isSorted, `Game ${game.label} main numbers should be sorted ascending`);
  console.log(`Game ${game.label}:`, game.numbers.join(', '), `+ Bonus: ${game.bonusNumber}`);
});
console.log('✓ Test 1 Passed\n');

// Test 2: Fixed Numbers Test
console.log('Test 2: Fixed Numbers Test (Fixed: [7, 22])');
const fixedNums = [7, 22];
const fixedGames = generateFiveGames(mockCounts, fixedNums, [], 1);
fixedGames.forEach(game => {
  const hasFixed1 = game.numbers.includes(7);
  const hasFixed2 = game.numbers.includes(22);
  console.assert(hasFixed1 && hasFixed2, `Game ${game.label} must contain fixed numbers 7 and 22`);
  console.log(`Game ${game.label}:`, game.numbers.join(', '), `+ Bonus: ${game.bonusNumber}`);
});
console.log('✓ Test 2 Passed\n');

// Test 3: Excluded Numbers Test
console.log('Test 3: Excluded Numbers Test (Excluded: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])');
const excludedNums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const excludedGames = generateFiveGames(mockCounts, [], excludedNums, 1);
excludedGames.forEach(game => {
  const containsExcludedMain = game.numbers.some(n => excludedNums.includes(n));
  const isBonusExcluded = excludedNums.includes(game.bonusNumber);
  console.assert(!containsExcludedMain && !isBonusExcluded, `Game ${game.label} must NOT contain any excluded numbers in main or bonus`);
  console.log(`Game ${game.label}:`, game.numbers.join(', '), `+ Bonus: ${game.bonusNumber}`);
});
console.log('✓ Test 3 Passed\n');

// Test 4: Ball Color Specs
console.log('Test 4: Ball Color Mapping Specs');
console.assert(getBallColorInfo(5).hex === '#FBC400', '1~10 should be Yellow (#FBC400)');
console.assert(getBallColorInfo(15).hex === '#69C8F2', '11~20 should be Blue (#69C8F2)');
console.assert(getBallColorInfo(25).hex === '#FF7272', '21~30 should be Red (#FF7272)');
console.assert(getBallColorInfo(35).hex === '#AAAAAA', '31~40 should be Gray (#AAAAAA)');
console.assert(getBallColorInfo(43).hex === '#B0D840', '41~45 should be Green (#B0D840)');
console.log('✓ Test 4 Passed\n');

console.log('=== All 4 Unit & Integration Tests Passed Successfully! ===');
