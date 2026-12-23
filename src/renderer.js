import { GRID_SIZE } from './game.js';

const BOARD_COLOR = '#173f36';
const GRID_COLOR = '#204b40';
const SNAKE_COLOR = '#a8e6af';
const HEAD_COLOR = '#d6f7bd';
const FOOD_COLOR = '#ffcb66';

export function drawBoard(context, game) {
  const { canvas } = context;
  const { width, height } = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio;
  const pixelWidth = Math.max(1, Math.round(width * pixelRatio));
  const pixelHeight = Math.max(1, Math.round(height * pixelRatio));

  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

  const cellWidth = pixelWidth / GRID_SIZE;
  const cellHeight = pixelHeight / GRID_SIZE;
  context.fillStyle = BOARD_COLOR;
  context.fillRect(0, 0, pixelWidth, pixelHeight);

  context.fillStyle = GRID_COLOR;
  const lineWidth = Math.max(1, Math.round(pixelRatio));
  for (let index = 1; index < GRID_SIZE; index += 1) {
    const x = Math.round(index * cellWidth);
    const y = Math.round(index * cellHeight);
    context.fillRect(x, 0, lineWidth, pixelHeight);
    context.fillRect(0, y, pixelWidth, lineWidth);
  }

  const cellSize = Math.min(cellWidth, cellHeight);
  if (game.food) {
    context.fillStyle = FOOD_COLOR;
    context.beginPath();
    context.arc((game.food.x + 0.5) * cellWidth, (game.food.y + 0.5) * cellHeight,
      cellSize * 0.3, 0, 2 * Math.PI);
    context.fill();
  }

  const inset = cellSize * 0.1;
  game.snake.forEach(({ x, y }, index) => {
    context.fillStyle = index === 0 ? HEAD_COLOR : SNAKE_COLOR;
    context.beginPath();
    context.roundRect(x * cellWidth + inset, y * cellHeight + inset,
      cellWidth - 2 * inset, cellHeight - 2 * inset, cellSize * 0.22);
    context.fill();
  });
}
