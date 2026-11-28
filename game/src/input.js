// Keyboard and mouse input: reads the keys and the pointer, and hands the
// game one plain controls object per frame. Nothing here knows the rules.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.mouse = { x: 0, y: 0, left: false, right: false };
    this.pressed = new Set();
    this.canvas = canvas;
    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    });
    canvas.addEventListener('mousedown', (event) => {
      if (event.button === 0) this.mouse.left = true;
      if (event.button === 2) this.mouse.right = true;
      this.pressed.add(event.button === 0 ? 'mouse-left' : 'mouse-right');
    });
    canvas.addEventListener('mouseup', (event) => {
      if (event.button === 0) this.mouse.left = false;
      if (event.button === 2) this.mouse.right = false;
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    window.addEventListener('keydown', (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.keys.add(event.code);
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouse.left = false;
      this.mouse.right = false;
    });
  }

  /** The controls for this frame; edge-triggered keys are consumed. */
  read(slot) {
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    const controls = {
      move: (right ? 1 : 0) - (left ? 1 : 0),
      jump: this.keys.has('Space') || this.keys.has('KeyW') || this.keys.has('ArrowUp'),
      flip: this.pressed.has('KeyG'),
      restart: this.pressed.has('KeyR'),
      start: this.pressed.has('Enter') || this.pressed.has('mouse-left'),
      slot,
      dig: this.mouse.left,
      place: this.mouse.right,
      mouse: { x: this.mouse.x, y: this.mouse.y },
    };
    for (let i = 1; i <= 5; i += 1) {
      if (this.pressed.has(`Digit${i}`)) controls.slot = i - 1;
    }
    this.pressed.clear();
    return controls;
  }
}
