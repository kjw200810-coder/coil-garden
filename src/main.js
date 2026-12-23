import {
  createGame, GameStatus, MOVE_INTERVAL_MS, pauseGame, queueDirection, resumeGame, startGame, tickGame,
} from './game.js';
import { bindSwipe, keyboardDirection } from './input.js';
import { drawBoard } from './renderer.js';
import { createBestScores } from './storage.js';

const SCREEN = {
  [GameStatus.READY]: { status: '시작 대기', action: '시작' },
  [GameStatus.RUNNING]: { status: '플레이 중', action: '일시정지' },
  [GameStatus.PAUSED]: { status: '일시정지', action: '계속하기' },
  [GameStatus.GAME_OVER]: { status: '게임 종료', action: '다시 시작' },
  [GameStatus.WON]: { status: '정원을 모두 채웠습니다!', action: '다시 시작' },
};

const board = document.querySelector('#board');
const context = board.getContext('2d');
const actionButton = document.querySelector('#game-action');
const homeButton = document.querySelector('#go-home');
const difficultySelect = document.querySelector('#difficulty');
const status = document.querySelector('#game-status');
const score = document.querySelector('#score');
const bestScore = document.querySelector('#best-score');
const directionButtons = document.querySelectorAll('[data-direction]');

if (context) {
  const bestScores = createBestScores();
  let game = createGame(Math.random);
  let difficulty = difficultySelect.value;
  let frameId = null;
  let nextMove = 0;

  function turn(direction) {
    game = queueDirection(game, direction);
  }

  const setSwipeEnabled = bindSwipe(board, turn);
  for (const button of directionButtons) {
    button.addEventListener('click', () => turn(button.dataset.direction));
  }

  const redrawBoard = () => drawBoard(context, game);

  function updateScores() {
    score.textContent = game.score;
    bestScore.textContent = bestScores.get(difficulty);
  }

  function updateScreen() {
    const screen = SCREEN[game.status];
    const playing = game.status === GameStatus.RUNNING;
    const finished = game.status === GameStatus.GAME_OVER || game.status === GameStatus.WON;
    status.textContent = finished
      ? screen.status + ' · 최종 점수 ' + game.score + '점'
      : screen.status;
    actionButton.textContent = screen.action;
    homeButton.hidden = !finished && game.status !== GameStatus.PAUSED;
    difficultySelect.disabled = game.status !== GameStatus.READY;
    board.classList.toggle('is-playing', playing);
    setSwipeEnabled(playing);
    for (const button of directionButtons) button.disabled = !playing;
    updateScores();
  }

  function frame(now) {
    frameId = null;
    if (game.status !== GameStatus.RUNNING) return;

    if (now >= nextMove) {
      const previous = game;
      const stepMs = MOVE_INTERVAL_MS[difficulty];
      game = tickGame(game, Math.random);
      // Keep the step cadence, but discard missed steps after a long frame.
      nextMove = now - nextMove >= stepMs ? now + stepMs : nextMove + stepMs;
      redrawBoard();
      if (game.score !== previous.score) {
        bestScores.record(difficulty, game.score);
        updateScores();
      }
      if (game.status !== previous.status) {
        updateScreen();
        actionButton.focus({ preventScroll: true });
      }
    }

    if (game.status === GameStatus.RUNNING) frameId = requestAnimationFrame(frame);
  }

  function beginMovement() {
    nextMove = performance.now() + MOVE_INTERVAL_MS[difficulty];
    frameId = requestAnimationFrame(frame);
    board.focus({ preventScroll: true });
    redrawBoard();
    updateScreen();
  }

  function pauseMovement() {
    cancelAnimationFrame(frameId);
    frameId = null;
    game = pauseGame(game);
    updateScreen();
  }

  function resumeMovement() {
    if (document.hidden || frameId !== null) return;
    game = resumeGame(game);
    beginMovement();
  }

  actionButton.addEventListener('click', () => {
    switch (game.status) {
      case GameStatus.RUNNING:
        pauseMovement();
        break;
      case GameStatus.PAUSED:
        resumeMovement();
        break;
      default:
        if (document.hidden || frameId !== null) return;
        if (game.status !== GameStatus.READY) game = createGame(Math.random);
        game = startGame(game);
        beginMovement();
    }
  });

  homeButton.addEventListener('click', () => {
    if (homeButton.hidden) return;
    game = createGame(Math.random);
    redrawBoard();
    updateScreen();
    difficultySelect.focus({ preventScroll: true });
  });

  difficultySelect.addEventListener('change', () => {
    if (game.status !== GameStatus.READY || !Object.hasOwn(MOVE_INTERVAL_MS, difficultySelect.value)) return;
    difficulty = difficultySelect.value;
    updateScores();
  });

  board.addEventListener('keydown', (event) => {
    const playing = game.status === GameStatus.RUNNING;
    if (event.code === 'Space' && (playing || game.status === GameStatus.PAUSED) &&
        !event.altKey && !event.ctrlKey && !event.metaKey && !event.isComposing) {
      event.preventDefault();
      if (event.repeat) return;
      if (playing) pauseMovement();
      else resumeMovement();
      return;
    }

    if (!playing) return;
    const direction = keyboardDirection(event);
    if (!direction) return;

    event.preventDefault();
    turn(direction);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.status === GameStatus.RUNNING) pauseMovement();
  });

  new ResizeObserver(redrawBoard).observe(board);

  function watchPixelRatio() {
    const resolution = matchMedia('(resolution: ' + window.devicePixelRatio + 'dppx)');
    resolution.addEventListener('change', () => {
      redrawBoard();
      watchPixelRatio();
    }, { once: true });
  }

  watchPixelRatio();
  redrawBoard();
  updateScreen();
  actionButton.disabled = false;
} else {
  status.textContent = '게임 보드를 표시할 수 없습니다.';
}
