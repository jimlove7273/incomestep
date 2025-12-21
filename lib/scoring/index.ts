// Product recommendation scoring logic

import { ProductScores } from '../../types/annuity';

export type QuestionAnswers = {
  wantsLifetimeIncome: boolean;
  incomeStartTimeframe: 'soon' | 'later' | 'flexible';
  marketLinkedPreference: boolean;
  guaranteePreference: 'high' | 'medium' | 'low';
  priority: 'highest-income' | 'stability' | 'flexibility';
};

/**
 * Calculate product recommendation scores based on user answers
 * @param answers - User's answers to the guided questions
 * @returns Scores for each product type
 */
export function calculateProductScores(
  answers: QuestionAnswers,
): ProductScores {
  const scores: ProductScores = {
    fia: 0,
    fixed: 0,
    myga: 0,
    dia: 0,
  };

  // Question 1: Do you want lifetime income or just growth?
  if (answers.wantsLifetimeIncome) {
    scores.dia += 3;
  } else {
    scores.fixed += 1;
    scores.myga += 1;
    scores.fia += 1;
  }

  // Question 2: When do you want income to start?
  switch (answers.incomeStartTimeframe) {
    case 'soon':
      scores.fixed += 2;
      scores.myga += 1;
      break;
    case 'later':
      scores.dia += 3;
      scores.fia += 1;
      break;
    case 'flexible':
      scores.fia += 2;
      break;
  }

  // Question 3: Are you okay with market-linked returns?
  if (answers.marketLinkedPreference) {
    scores.fia += 3;
  } else {
    scores.fixed += 2;
    scores.myga += 2;
    scores.dia += 1;
  }

  // Question 4: Do you need guarantees?
  switch (answers.guaranteePreference) {
    case 'high':
      scores.myga += 3;
      scores.dia += 2;
      scores.fixed += 1;
      break;
    case 'medium':
      scores.fia += 2;
      scores.fixed += 1;
      break;
    case 'low':
      scores.fia += 3;
      break;
  }

  // Question 5: What do you care more about?
  switch (answers.priority) {
    case 'highest-income':
      scores.fia += 2;
      scores.dia += 1;
      break;
    case 'stability':
      scores.myga += 3;
      scores.fixed += 2;
      scores.dia += 1;
      break;
    case 'flexibility':
      scores.fia += 3;
      break;
  }

  return scores;
}

/**
 * Get the best matching product based on scores
 * @param scores - Product scores
 * @returns The product with the highest score
 */
export function getBestMatch(scores: ProductScores): keyof ProductScores {
  const entries = Object.entries(scores);
  if (entries.length === 0) return 'fia'; // default

  let best: keyof ProductScores = entries[0][0] as keyof ProductScores;
  let bestScore = entries[0][1];

  for (const [product, score] of entries) {
    if (score > bestScore) {
      best = product as keyof ProductScores;
      bestScore = score;
    }
  }

  return best;
}

/**
 * Get the second best matching product based on scores
 * @param scores - Product scores
 * @returns The product with the second highest score
 */
export function getSecondBestMatch(
  scores: ProductScores,
): keyof ProductScores | null {
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return sorted.length > 1 ? (sorted[1][0] as keyof ProductScores) : null;
}
