const forwardLink = document.querySelector('[data-next]');
const previousLink = document.querySelector('[data-prev]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let navigating = false;
let wheelDistance = 0;
let wheelDirection = 0;
let lastWheelTime = -Infinity;
let wheelReady = false;
let touchStart;

function canTurn(link) {
  return !navigating && link && link.getClientRects().length > 0;
}

function linkAtEdge(direction) {
  const link = direction > 0 ? forwardLink : previousLink;
  if (!canTurn(link)) return null;

  const page = document.scrollingElement;
  const distance = direction > 0 ? page.scrollHeight - page.clientHeight - page.scrollTop : page.scrollTop;
  return distance < 3 ? link : null;
}

function turnPage(link) {
  if (!canTurn(link)) return;
  navigating = true;
  document.body.classList.add('turning');
  document.body.classList.toggle('turning-back', link === previousLink);
  window.setTimeout(() => location.assign(link.href), reducedMotion.matches ? 0 : 420);
}

function resetTurn() {
  navigating = false;
  wheelDistance = 0;
  wheelReady = false;
  lastWheelTime = performance.now();
  touchStart = null;
  document.body.classList.remove('turning', 'turning-back');
}

window.addEventListener('pageshow', resetTurn);
window.addEventListener('hashchange', resetTurn);

document.addEventListener('click', event => {
  if (!canTurn(forwardLink) || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const control = event.target.closest('a, button, input, select, label');
  if ((control && control !== forwardLink) || window.getSelection()?.toString()) return;
  event.preventDefault();
  turnPage(forwardLink);
});

document.addEventListener('wheel', event => {
  const now = performance.now();
  const pause = now - lastWheelTime;
  lastWheelTime = now;
  const direction = Math.sign(event.deltaY);
  if (direction !== wheelDirection) wheelDistance = 0;
  wheelDirection = direction;
  if (pause > 180) {
    wheelDistance = 0;
    wheelReady = true;
  }
  if (!wheelReady || event.ctrlKey || !direction || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const link = linkAtEdge(direction);
  if (!link) return;
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
  wheelDistance += Math.abs(event.deltaY) * scale;
  if (wheelDistance >= 45) turnPage(link);
}, { passive: true });

document.addEventListener('touchstart', event => {
  touchStart = null;
  if (event.touches.length !== 1 || event.target.closest('input, select, textarea')) return;
  touchStart = {
    point: event.touches[0],
    forward: linkAtEdge(1),
    backward: linkAtEdge(-1),
  };
}, { passive: true });
document.addEventListener('touchcancel', () => { touchStart = null; });
document.addEventListener('touchend', event => {
  if (!touchStart || event.touches.length) return;
  const end = event.changedTouches[0];
  const vertical = touchStart.point.clientY - end.clientY;
  const sideways = Math.abs(touchStart.point.clientX - end.clientX);
  const link = vertical > 0 ? touchStart.forward : touchStart.backward;
  touchStart = null;
  if (Math.abs(vertical) > Math.max(55, sideways)) turnPage(link);
}, { passive: true });
