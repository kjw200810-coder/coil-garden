import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BEST_SCORE_KEY, createBestScores } from '../src/storage.js';

function memoryStorage(initialValue) {
  const values = new Map([[BEST_SCORE_KEY, initialValue]]);
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, value); },
  };
}

test('persists independent, nondecreasing records and reads them back in a new session', () => {
  const storage = memoryStorage();
  const scores = createBestScores(() => storage);
  scores.record('easy', 20);
  scores.record('easy', 10);
  scores.record('normal', 10);
  scores.record('hard', 30);

  assert.deepEqual(JSON.parse(storage.getItem(BEST_SCORE_KEY)), { easy: 20, normal: 10, hard: 30 });
  const reloaded = createBestScores(() => storage);
  assert.equal(reloaded.get('easy'), 20);
  assert.equal(reloaded.get('normal'), 10);
  assert.equal(reloaded.get('hard'), 30);
});

test('falls back for malformed JSON, missing scores and invalid field values', () => {
  for (const input of ['{broken', 'null', '[]', '20', '{}']) {
    const scores = createBestScores(() => memoryStorage(input));
    assert.deepEqual(['easy', 'normal', 'hard'].map(scores.get), [0, 0, 0]);
  }
  const storage = memoryStorage('{"easy":12,"normal":"30","hard":-4,"unexpected":99}');
  const scores = createBestScores(() => storage);
  assert.deepEqual(['easy', 'normal', 'hard'].map(scores.get), [12, 0, 0]);
  for (const value of [0, -10, 1.5, Infinity, '100', Number.MAX_SAFE_INTEGER + 1]) {
    scores.record('normal', value);
  }
  scores.record('constructor', 500);
  scores.record('hard', 10);
  assert.deepEqual(JSON.parse(storage.getItem(BEST_SCORE_KEY)), { easy: 12, normal: 0, hard: 10 });
});

test('retains session scores when access to the LocalStorage getter throws', () => {
  const scores = createBestScores(() => { throw new Error('Access denied'); });
  assert.equal(scores.get('easy'), 0);
  scores.record('easy', 10);
  scores.record('easy', 5);
  assert.equal(scores.get('easy'), 10);
  assert.equal(scores.get('normal'), 0);
});

test('retains session scores when reads fail and avoids overwriting unreadable records', () => {
  let writes = 0;
  const scores = createBestScores(() => ({
    getItem() { throw new Error('Read failed'); },
    setItem() { writes += 1; },
  }));
  scores.record('hard', 25);
  assert.equal(scores.get('hard'), 25);
  assert.equal(writes, 0);
});

test('retains the higher session score when writes fail and preserves the stored value', () => {
  const saved = '{"easy":30,"normal":20,"hard":50}';
  const storage = {
    getItem() { return saved; },
    setItem() { throw new Error('Quota exceeded'); },
  };
  const scores = createBestScores(() => storage);
  scores.record('normal', 40);
  scores.record('normal', 30);
  assert.equal(scores.get('normal'), 40);
  assert.equal(scores.get('hard'), 50);
  assert.equal(createBestScores(() => storage).get('normal'), 20);
});

test('merges newer stored records when another instance scored after initialization', () => {
  const storage = memoryStorage();
  const first = createBestScores(() => storage);
  const second = createBestScores(() => storage);
  first.record('normal', 30);
  second.record('hard', 10);
  assert.deepEqual(JSON.parse(storage.getItem(BEST_SCORE_KEY)), { easy: 0, normal: 30, hard: 10 });
});
