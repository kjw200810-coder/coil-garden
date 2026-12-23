const KEY_DIRECTIONS = new Map([
  ['arrowup', 'up'],
  ['w', 'up'],
  ['arrowleft', 'left'],
  ['a', 'left'],
  ['arrowdown', 'down'],
  ['s', 'down'],
  ['arrowright', 'right'],
  ['d', 'right'],
]);

const MIN_SWIPE_DISTANCE = 24;

export function keyboardDirection(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return undefined;
  return KEY_DIRECTIONS.get(event.key.toLowerCase());
}

export function swipeDirection(deltaX, deltaY) {
  const horizontal = Math.abs(deltaX);
  const vertical = Math.abs(deltaY);
  if (Math.max(horizontal, vertical) < MIN_SWIPE_DISTANCE) return undefined;
  if (horizontal >= vertical) return deltaX < 0 ? 'left' : 'right';
  return deltaY < 0 ? 'up' : 'down';
}

export function bindSwipe(board, onDirection) {
  let enabled = false;
  let start = null;

  function clearSwipe() {
    if (!start) return;
    const { pointerId } = start;
    start = null;
    if (board.hasPointerCapture(pointerId)) board.releasePointerCapture(pointerId);
  }

  board.addEventListener('pointerdown', (event) => {
    if (!enabled || start || event.pointerType !== 'touch' || !event.isPrimary) return;
    const { clientX, clientY, pointerId } = event;
    start = { clientX, clientY, pointerId };
    board.setPointerCapture(pointerId);
  });

  board.addEventListener('pointerup', (event) => {
    if (start?.pointerId !== event.pointerId) return;
    const direction = swipeDirection(event.clientX - start.clientX, event.clientY - start.clientY);
    clearSwipe();
    if (direction) onDirection(direction);
  });

  function cancelSwipe(event) {
    if (start?.pointerId === event.pointerId) clearSwipe();
  }

  board.addEventListener('pointercancel', cancelSwipe);
  board.addEventListener('lostpointercapture', cancelSwipe);

  return (active) => {
    enabled = active;
    if (!active) clearSwipe();
  };
}
