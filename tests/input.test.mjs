import assert from 'node:assert/strict';
import { test } from 'node:test';
import { swipeDirection } from '../src/input.js';

test('ignores taps and swipes below 24 CSS pixels on both axes', () => {
  for (const [x, y] of [[0, 0], [23, 0], [0, -23], [-23, 23]]) {
    assert.equal(swipeDirection(x, y), undefined);
  }
});

test('accepts exactly 24 CSS pixels in each direction', () => {
  assert.equal(swipeDirection(-24, 0), 'left');
  assert.equal(swipeDirection(24, 0), 'right');
  assert.equal(swipeDirection(0, -24), 'up');
  assert.equal(swipeDirection(0, 24), 'down');
});

test('chooses the axis with the largest displacement and uses horizontal for ties', () => {
  assert.equal(swipeDirection(-40, 25), 'left');
  assert.equal(swipeDirection(25, -40), 'up');
  assert.equal(swipeDirection(30, -30), 'right');
});
