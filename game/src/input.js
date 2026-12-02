// Sprout & Seasons — mouse and keyboard input. The canvas is scaled by CSS,
// so every pointer position is mapped back into the 1280x720 view space.
export function createInput() {
  return {
    x: 640, y: 360,       // pointer in view space
    clicked: false,       // a click waiting to be consumed
    clickX: 0, clickY: 0,
    keys: {},
    pressed: {},          // keys pressed this frame
  };
}

export function bindInput(canvas, input) {
  const toView = (e) => {
    const r = canvas.getBoundingClientRect();
    input.x = ((e.clientX - r.left) / r.width) * 1280;
    input.y = ((e.clientY - r.top) / r.height) * 720;
  };
  canvas.addEventListener('pointermove', toView);
  canvas.addEventListener('pointerdown', (e) => {
    toView(e);
    input.clicked = true;
    input.clickX = input.x;
    input.clickY = input.y;
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys[e.key.toLowerCase()] = true;
    input.pressed[e.key.toLowerCase()] = true;
    if (e.key === ' ') e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    input.keys[e.key.toLowerCase()] = false;
  });
}

export function consumeClick(input) {
  if (!input.clicked) return null;
  input.clicked = false;
  return { x: input.clickX, y: input.clickY };
}

export function consumeKey(input, key) {
  if (!input.pressed[key]) return false;
  input.pressed[key] = false;
  return true;
}

export function endFrameInput(input) {
  input.pressed = {};
}

export function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
