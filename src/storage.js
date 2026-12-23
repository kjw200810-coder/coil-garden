import { MOVE_INTERVAL_MS } from './game.js';

export const BEST_SCORE_KEY = 'coil-garden.best.v1';
const DIFFICULTIES = Object.keys(MOVE_INTERVAL_MS);

function validScore(score) {
  return Number.isSafeInteger(score) && score >= 0;
}

function readScores(storage) {
  const raw = storage.getItem(BEST_SCORE_KEY);
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    // A malformed value is equivalent to missing scores.
  }

  return Object.fromEntries(DIFFICULTIES.map((difficulty) => {
    const score = saved?.[difficulty];
    return [difficulty, validScore(score) ? score : 0];
  }));
}

export function createBestScores(getStorage = () => window.localStorage) {
  let scores;
  try {
    scores = readScores(getStorage());
  } catch {
    scores = Object.fromEntries(DIFFICULTIES.map((difficulty) => [difficulty, 0]));
  }

  return {
    get(difficulty) {
      return scores[difficulty];
    },

    record(difficulty, score) {
      if (!Object.hasOwn(scores, difficulty) || !validScore(score) || score <= scores[difficulty]) return;

      scores[difficulty] = score;
      try {
        const storage = getStorage();
        const saved = readScores(storage);
        for (const level of DIFFICULTIES) {
          scores[level] = Math.max(scores[level], saved[level]);
        }
        storage.setItem(BEST_SCORE_KEY, JSON.stringify(scores));
      } catch {
        // Keep this session's records when the browser cannot write them.
      }
    },
  };
}
