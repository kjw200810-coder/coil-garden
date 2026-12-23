import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame, GameStatus, GRID_SIZE, MOVE_INTERVAL_MS, pauseGame, queueDirection, resumeGame, startGame, tickGame } from '../src/game.js';

const firstEmptyCell = () => 0;

function noRandomDraw() {
  assert.fail('This action should not draw a random number.');
}

function runningGame() {
  return startGame(createGame(firstEmptyCell));
}

test('creates the PRD starting state and does not advance before start', () => {
  const ready = createGame(firstEmptyCell);
  assert.equal(GRID_SIZE, 20);
  assert.equal(ready.status, GameStatus.READY);
  assert.deepEqual(ready.snake, [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }]);
  assert.equal(ready.direction, 'right');
  assert.equal(ready.queuedDirection, null);
  assert.equal(ready.score, 0);
  assert.deepEqual(ready.food, { x: 0, y: 0 });
  assert.strictEqual(queueDirection(ready, 'up'), ready);
  assert.strictEqual(tickGame(ready, noRandomDraw), ready);

  const running = startGame(ready);
  assert.deepEqual(running, { ...ready, status: GameStatus.RUNNING });
  assert.strictEqual(startGame(running), running);
});

test('moves one cell per tick in all four directions and keeps its length', () => {
  let game = runningGame();
  const moves = [
    ['right', { x: 11, y: 10 }],
    ['up', { x: 11, y: 9 }],
    ['left', { x: 10, y: 9 }],
    ['down', { x: 10, y: 10 }],
  ];

  for (const [direction, expectedHead] of moves) {
    const previous = game;
    game = tickGame(queueDirection(game, direction), noRandomDraw);
    assert.deepEqual(game.snake, [expectedHead, ...previous.snake.slice(0, -1)]);
    assert.equal(game.direction, direction);
    assert.equal(game.queuedDirection, null);
    assert.equal(game.score, 0);
    assert.deepEqual(game.food, previous.food);
  }
});

test('ignores reverse, repeated and unknown directions before accepting one turn per tick', () => {
  const game = runningGame();
  for (const direction of ['left', 'right', 'diagonal', 'constructor']) {
    assert.strictEqual(queueDirection(game, direction), game);
  }

  const queued = queueDirection(game, 'up');
  assert.equal(game.queuedDirection, null);
  assert.equal(queued.direction, 'right');
  assert.equal(queued.queuedDirection, 'up');
  assert.strictEqual(queueDirection(queued, 'down'), queued);
  assert.strictEqual(queueDirection(queued, 'left'), queued);

  const turned = tickGame(queued, noRandomDraw);
  assert.deepEqual(turned.snake[0], { x: 10, y: 9 });
  assert.strictEqual(queueDirection(turned, 'down'), turned);
  assert.equal(queueDirection(turned, 'left').queuedDirection, 'left');
});

test('gives each empty cell exactly one initial food index', () => {
  const { snake } = createGame(firstEmptyCell);
  const occupied = new Set(snake.map(({ x, y }) => y * GRID_SIZE + x));
  const emptyCount = GRID_SIZE ** 2 - snake.length;
  const foodCells = new Set();

  for (let index = 0; index < emptyCount; index += 1) {
    const { food } = createGame(() => (index + 0.5) / emptyCount);
    const cell = food.y * GRID_SIZE + food.x;
    assert.ok(food.x >= 0 && food.x < GRID_SIZE && food.y >= 0 && food.y < GRID_SIZE);
    assert.ok(!occupied.has(cell));
    foodCells.add(cell);
  }

  assert.equal(foodCells.size, emptyCount);
});

test('eating retains the tail, adds ten points and spawns food outside the grown snake', () => {
  const initial = startGame(createGame(() => (208.5 / 397)));
  assert.deepEqual(initial.food, { x: 11, y: 10 });

  // Index 208 skips the four cells occupied by the grown snake in row ten.
  const grown = tickGame(initial, () => 208.5 / 396);
  assert.deepEqual(grown.snake, [{ x: 11, y: 10 }, ...initial.snake]);
  assert.equal(grown.score, 10);
  assert.equal(grown.status, GameStatus.RUNNING);
  assert.deepEqual(grown.food, { x: 12, y: 10 });
  assert.equal(initial.score, 0);
  assert.equal(initial.snake.length, 3);
});

test('ends the game at all four walls without committing the out-of-bounds move', () => {
  const cases = [
    { direction: 'up', head: { x: 10, y: 0 }, tail: [{ x: 10, y: 1 }, { x: 10, y: 2 }] },
    { direction: 'down', head: { x: 10, y: 19 }, tail: [{ x: 10, y: 18 }, { x: 10, y: 17 }] },
    { direction: 'left', head: { x: 0, y: 10 }, tail: [{ x: 1, y: 10 }, { x: 2, y: 10 }] },
    { direction: 'right', head: { x: 19, y: 10 }, tail: [{ x: 18, y: 10 }, { x: 17, y: 10 }] },
  ];

  for (const { direction, head, tail } of cases) {
    const game = { ...runningGame(), direction, snake: [head, ...tail] };
    const ended = tickGame(game, noRandomDraw);
    assert.deepEqual(ended, { ...game, status: GameStatus.GAME_OVER });
    assert.strictEqual(tickGame(ended, noRandomDraw), ended);
    assert.strictEqual(queueDirection(ended, 'up'), ended);
  }
});

const bentSnake = [
  { x: 2, y: 2 },
  { x: 2, y: 3 },
  { x: 1, y: 3 },
  { x: 1, y: 2 },
];

test('ends the game when turning into a body cell that remains occupied', () => {
  const game = { ...runningGame(), direction: 'up', snake: [...bentSnake, { x: 1, y: 1 }] };
  const ended = tickGame(queueDirection(game, 'left'), noRandomDraw);
  assert.equal(ended.status, GameStatus.GAME_OVER);
  assert.equal(ended.queuedDirection, null);
  assert.deepEqual(ended.snake, game.snake);
  assert.equal(ended.score, game.score);
});

test('allows turning into the tail cell vacated on the same tick', () => {
  const game = { ...runningGame(), direction: 'up', snake: bentSnake };
  const moved = tickGame(queueDirection(game, 'left'), noRandomDraw);
  assert.equal(moved.status, GameStatus.RUNNING);
  assert.deepEqual(moved.snake, [bentSnake.at(-1), ...bentSnake.slice(0, -1)]);
  assert.equal(moved.score, game.score);
});

test('wins after eating the final food and makes no further random draws', () => {
  const path = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let column = 0; column < GRID_SIZE; column += 1) {
      const x = y % 2 === 0 ? column : GRID_SIZE - 1 - column;
      path.push({ x, y });
    }
  }

  const [food, ...snake] = path.reverse();
  const game = { ...runningGame(), direction: 'left', snake, food, score: 3960 };
  const won = tickGame(game, noRandomDraw);
  assert.equal(won.status, GameStatus.WON);
  assert.deepEqual(won.snake, path);
  assert.equal(won.snake.length, GRID_SIZE ** 2);
  assert.equal(won.score, 3970);
  assert.equal(won.food, null);
  assert.strictEqual(tickGame(won, noRandomDraw), won);
  assert.strictEqual(queueDirection(won, 'up'), won);
});

test('ignores movement and direction changes while paused', () => {
  const paused = pauseGame(queueDirection(runningGame(), 'up'));
  assert.equal(paused.status, GameStatus.PAUSED);
  assert.equal(paused.queuedDirection, null);
  assert.strictEqual(tickGame(paused, noRandomDraw), paused);
  assert.strictEqual(queueDirection(paused, 'down'), paused);
});

test('resumes without a queued turn and preserves the board and score', () => {
  const turned = tickGame(queueDirection(runningGame(), 'up'), noRandomDraw);
  const paused = pauseGame(queueDirection(turned, 'left'));
  const resumed = resumeGame(paused);
  assert.deepEqual(resumed, { ...turned, status: GameStatus.RUNNING });
  assert.strictEqual(resumeGame(resumed), resumed);
  assert.strictEqual(pauseGame(paused), paused);
  assert.deepEqual(tickGame(resumed, noRandomDraw).snake[0], { x: 10, y: 8 });
});

test('uses the PRD difficulty intervals', () => {
  assert.deepEqual(MOVE_INTERVAL_MS, { easy: 180, normal: 130, hard: 85 });
});
