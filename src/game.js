export const GRID_SIZE = 20;

export const MOVE_INTERVAL_MS = Object.freeze({ easy: 180, normal: 130, hard: 85 });

export const GameStatus = Object.freeze({
  READY: 'READY',
  RUNNING: 'RUNNING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
  WON: 'WON',
});

const POINTS_PER_FOOD = 10;
const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function sameCell(first, second) {
  return first.x === second.x && first.y === second.y;
}

function cellIndex({ x, y }) {
  return y * GRID_SIZE + x;
}

// random returns a number in [0, 1) and is called only when placing food.
function placeFood(snake, random) {
  const occupied = new Set(snake.map(cellIndex));
  const emptyCells = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const cell = { x, y };
      if (!occupied.has(cellIndex(cell))) emptyCells.push(cell);
    }
  }
  return emptyCells[Math.floor(random() * emptyCells.length)];
}

export function createGame(random) {
  const snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  return {
    status: GameStatus.READY,
    snake,
    direction: 'right',
    queuedDirection: null,
    food: placeFood(snake, random),
    score: 0,
  };
}

export function startGame(game) {
  return game.status === GameStatus.READY ? { ...game, status: GameStatus.RUNNING } : game;
}

export function pauseGame(game) {
  if (game.status !== GameStatus.RUNNING) return game;
  return { ...game, status: GameStatus.PAUSED, queuedDirection: null };
}

export function resumeGame(game) {
  if (game.status !== GameStatus.PAUSED) return game;
  return { ...game, status: GameStatus.RUNNING, queuedDirection: null };
}

export function queueDirection(game, direction) {
  if (game.status !== GameStatus.RUNNING || game.queuedDirection !== null ||
      direction === game.direction || !Object.hasOwn(DIRECTIONS, direction)) {
    return game;
  }

  const current = DIRECTIONS[game.direction];
  const requested = DIRECTIONS[direction];
  if (current.x + requested.x === 0 && current.y + requested.y === 0) return game;

  return { ...game, queuedDirection: direction };
}

export function tickGame(game, random) {
  if (game.status !== GameStatus.RUNNING) return game;

  const direction = game.queuedDirection ?? game.direction;
  const delta = DIRECTIONS[direction];
  const head = { x: game.snake[0].x + delta.x, y: game.snake[0].y + delta.y };
  const outside = head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE;
  const nextGame = { ...game, direction, queuedDirection: null };
  if (outside) return { ...nextGame, status: GameStatus.GAME_OVER };

  const eatsFood = game.food !== null && sameCell(head, game.food);
  // A normal move vacates the old tail cell in the same tick.
  const remainingSnake = eatsFood ? game.snake : game.snake.slice(0, -1);
  if (remainingSnake.some((cell) => sameCell(head, cell))) {
    return { ...nextGame, status: GameStatus.GAME_OVER };
  }

  const snake = [head, ...remainingSnake];
  if (!eatsFood) return { ...nextGame, snake };

  const score = game.score + POINTS_PER_FOOD;
  if (snake.length === GRID_SIZE * GRID_SIZE) {
    return { ...nextGame, status: GameStatus.WON, snake, score, food: null };
  }

  return { ...nextGame, snake, score, food: placeFood(snake, random) };
}
