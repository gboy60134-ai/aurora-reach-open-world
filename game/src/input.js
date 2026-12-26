// Keyboard and mouse: WASD / arrows move in screen space (so W is up on screen even
// though the world is isometric), E talks and delivers, F mounts, M is Noor's map,
// J is the task log, I the satchel, H help, P pause, N mute. Clicking the ground
// sets a walk-to point; clicking near a neighbour walks up and talks.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let clickPoint = null;

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (!keys.has(key)) pressed.add(key);
    keys.add(key);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', (event) => {
    clickPoint = { x: event.clientX, y: event.clientY };
  });

  return {
    // Screen-space direction, normalised; main.js rotates it into world space.
    direction() {
      let x = 0;
      let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      const len = Math.hypot(x, y);
      return len > 0 ? { x: x / len, y: y / len } : { x: 0, y: 0 };
    },
    sprinting() { return keys.has('shift'); },
    wasPressed(key) {
      if (pressed.has(key)) { pressed.delete(key); return true; }
      return false;
    },
    takeClick() {
      const point = clickPoint;
      clickPoint = null;
      return point;
    },
    clearFrame() { pressed.clear(); },
  };
}
