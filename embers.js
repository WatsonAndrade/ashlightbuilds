const EMBER_COUNT = 36;
const MAX_FRAME_SECONDS = 0.05;

const canvas = document.querySelector('.embers');
const context = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let embers = [];
let frameId = 0;
let lastTime = 0;
let heroVisible = false;

const createEmber = (y = 1) => ({
  x: Math.random(),
  y,
  radius: 0.6 + Math.random() * 1.4,
  speed: 0.03 + Math.random() * 0.06,
  phase: Math.random() * Math.PI * 2,
});

const moveEmber = (ember, seconds) => {
  const y = ember.y - ember.speed * seconds;
  if (y < 0) return createEmber();
  return { ...ember, y, phase: ember.phase + seconds };
};

function resize() {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.clientWidth * scale;
  canvas.height = canvas.clientHeight * scale;
  context.setTransform(scale, 0, 0, scale, 0, 0);
}

function draw(time) {
  const seconds = Math.min((time - lastTime) / 1000, MAX_FRAME_SECONDS);
  lastTime = time;
  embers = embers.map((ember) => moveEmber(ember, seconds));

  const { clientWidth: width, clientHeight: height } = canvas;
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#ffa04d';
  for (const { x, y, radius, phase } of embers) {
    // Fade in at the bottom, die out on the way up, flicker in between.
    context.globalAlpha = Math.min((1 - y) * 8, y) * (0.7 + 0.3 * Math.sin(phase * 5));
    context.beginPath();
    context.arc(x * width + Math.sin(phase) * 14, y * height, radius, 0, Math.PI * 2);
    context.fill();
  }
  frameId = requestAnimationFrame(draw);
}

function update() {
  cancelAnimationFrame(frameId);
  context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  if (!heroVisible || reducedMotion.matches) return;
  lastTime = performance.now();
  frameId = requestAnimationFrame(draw);
}

embers = Array.from({ length: EMBER_COUNT }, () => createEmber(Math.random()));
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  update();
}).observe(canvas);
reducedMotion.addEventListener('change', update);
