const SCROLL_PER_ANSWER = 140;

const track = document.querySelector('.qa-track');
const qa = track.querySelector('.qa');
const list = qa.querySelector('.answers');
const items = [...list.children];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let pinned = false;
let pinTop = 0;
let lastWidth = 0;

const scrolledPast = () => pinTop - track.getBoundingClientRect().top;

function openCurrent() {
  if (!pinned) return;
  const step = Math.floor(scrolledPast() / SCROLL_PER_ANSWER);
  const current = Math.min(Math.max(step, 0), items.length - 1);
  items.forEach((item, index) => {
    item.classList.toggle('open', index === current);
    item.querySelector('button').setAttribute('aria-expanded', index === current);
  });
}

function scrollToAnswer(index) {
  const target = (index + 0.5) * SCROLL_PER_ANSWER;
  scrollBy({ top: target - scrolledPast(), behavior: 'smooth' });
}

function addButton(item, index) {
  const heading = item.querySelector('h3');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = heading.textContent;
  button.addEventListener('click', () => scrollToAnswer(index));
  heading.replaceChildren(button);
}

function removeButton(item) {
  const heading = item.querySelector('h3');
  heading.textContent = heading.textContent;
}

function unpin() {
  if (!pinned) return;
  pinned = false;
  track.classList.remove('pinned');
  track.style.height = '';
  list.style.minHeight = '';
  items.forEach(removeButton);
}

/* The plain list stays when motion is unwanted or the block is taller than the screen. */
function layout() {
  unpin();
  if (reducedMotion.matches) return;

  pinned = true;
  track.classList.add('pinned');
  items.forEach(addButton);

  // Room for the tallest answer, so the block keeps its height as answers change.
  const answers = items.map((item) => item.querySelector('.answer'));
  const closedHeight = items.reduce((sum, item, index) => sum + item.offsetHeight - answers[index].offsetHeight, 0);
  const tallest = Math.max(...answers.map((answer) => answer.firstElementChild.scrollHeight));
  list.style.minHeight = `${closedHeight + tallest}px`;

  pinTop = parseFloat(getComputedStyle(qa).top);
  if (qa.offsetHeight + pinTop > innerHeight) {
    unpin();
    return;
  }
  track.style.height = `${qa.offsetHeight + items.length * SCROLL_PER_ANSWER}px`;
  openCurrent();
}

// Phones change the window height while scrolling, so only a new width counts.
function layoutOnNewWidth() {
  if (innerWidth === lastWidth) return;
  lastWidth = innerWidth;
  layout();
}

await document.fonts.ready;
layoutOnNewWidth();
addEventListener('resize', layoutOnNewWidth);
addEventListener('scroll', openCurrent, { passive: true });
reducedMotion.addEventListener('change', layout);
