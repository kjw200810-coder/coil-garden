import { GRID_SIZE } from './game.js';

const BOARD_COLOR = '#173f36';
const GRID_COLOR = '#204b40';
const SNAKE_COLOR = '#a8e6af';
const HEAD_COLOR = '#d6f7bd';
const APPLE_COLOR = '#ff725f';

function drawApple(context, { x, y }) {
  context.save();
  context.translate(x + 0.5, y + 0.5);

  context.fillStyle = APPLE_COLOR;
  context.beginPath();
  context.moveTo(0, -0.21);
  context.bezierCurveTo(-0.54, -0.53, -0.57, 0.27, -0.23, 0.42);
  context.quadraticCurveTo(-0.11, 0.47, 0, 0.38);
  context.quadraticCurveTo(0.11, 0.47, 0.23, 0.42);
  context.bezierCurveTo(0.57, 0.27, 0.54, -0.53, 0, -0.21);
  context.fill();

  context.strokeStyle = '#ffcb97';
  context.lineWidth = 0.07;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(0, -0.20);
  context.quadraticCurveTo(-0.04, -0.32, 0.02, -0.44);
  context.moveTo(-0.28, -0.04);
  context.quadraticCurveTo(-0.26, -0.15, -0.17, -0.17);
  context.stroke();

  context.fillStyle = '#b7ef86';
  context.beginPath();
  context.moveTo(0.01, -0.28);
  context.quadraticCurveTo(0.06, -0.48, 0.34, -0.45);
  context.quadraticCurveTo(0.25, -0.23, 0.01, -0.28);
  context.fill();
  context.restore();
}

function drawSnake(context, snake) {
  const head = snake[0];
  const neck = snake[1];
  const tail = snake[snake.length - 1];
  const beforeTail = snake[snake.length - 2];

  context.save();
  context.translate(tail.x + 0.5, tail.y + 0.5);
  context.rotate(Math.atan2(beforeTail.y - tail.y, beforeTail.x - tail.x));
  context.fillStyle = SNAKE_COLOR;
  context.beginPath();
  context.moveTo(-0.4, 0);
  context.bezierCurveTo(-0.22, -0.18, 0.2, -0.32, 0.83, -0.31);
  context.lineTo(0.83, 0.31);
  context.bezierCurveTo(0.2, 0.32, -0.22, 0.18, -0.4, 0);
  context.fill();
  context.restore();

  context.lineWidth = 0.64;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.strokeStyle = SNAKE_COLOR;
  context.beginPath();
  context.moveTo(beforeTail.x + 0.5, beforeTail.y + 0.5);
  for (let index = snake.length - 3; index >= 0; index -= 1) {
    const { x, y } = snake[index];
    context.lineTo(x + 0.5, y + 0.5);
  }
  context.stroke();

  context.fillStyle = '#70bc8c';
  for (let index = 1; index < snake.length - 1; index += 1) {
    const { x, y } = snake[index];
    context.beginPath();
    context.ellipse(x + 0.5, y + 0.5, 0.13, 0.10, 0, 0, 2 * Math.PI);
    context.fill();
  }

  context.save();
  context.translate(head.x + 0.5, head.y + 0.5);
  context.rotate(Math.atan2(head.y - neck.y, head.x - neck.x));

  context.strokeStyle = '#ff9a91';
  context.lineWidth = 0.065;
  context.beginPath();
  context.moveTo(0.38, 0);
  context.lineTo(0.58, 0);
  context.lineTo(0.67, -0.07);
  context.moveTo(0.58, 0);
  context.lineTo(0.67, 0.07);
  context.stroke();

  context.fillStyle = HEAD_COLOR;
  context.beginPath();
  context.ellipse(0.025, 0, 0.44, 0.36, 0, 0, 2 * Math.PI);
  context.fill();

  for (const eyeY of [-0.18, 0.18]) {
    context.fillStyle = '#fffdf5';
    context.beginPath();
    context.arc(0.16, eyeY, 0.13, 0, 2 * Math.PI);
    context.fill();
    context.fillStyle = BOARD_COLOR;
    context.beginPath();
    context.arc(0.20, eyeY, 0.075, 0, 2 * Math.PI);
    context.fill();
  }
  context.restore();
}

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

  context.save();
  context.scale(cellWidth, cellHeight);
  if (game.food) drawApple(context, game.food);
  drawSnake(context, game.snake);
  context.restore();
}
