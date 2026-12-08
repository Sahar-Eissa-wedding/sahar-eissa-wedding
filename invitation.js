const countdown = document.querySelector('#countdown');
const countdownHeading = document.querySelector('#countdown-heading');
const units = [...countdown.querySelectorAll('[data-unit]')];
const weddingTime = Date.parse(window.wedding.startsAt);
const formatNumber = new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2, useGrouping: false });
let countdownTimer;

function updateCountdown() {
  const remaining = Math.ceil((weddingTime - Date.now()) / 1000);
  if (remaining <= 0) {
    countdownHeading.textContent = 'زمان جشن عروسی فرا رسید';
    countdown.hidden = true;
    window.clearInterval(countdownTimer);
    return;
  }

  const amounts = [
    Math.floor(remaining / 86400),
    Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60,
    remaining % 60,
  ];

  units.forEach((unit, index) => {
    const formatted = formatNumber.format(amounts[index]);
    if (unit.textContent !== formatted) unit.textContent = formatted;
  });
  countdown.hidden = false;
}

function showStage() {
  const hash = location.hash;
  if (hash === '#venue' || hash === '#rsvp') {
    location.replace(hash.slice(1) + '.html');
    return;
  }
  const opened = hash === '#invitation';
  document.body.dataset.stage = opened ? 'invitation' : 'cover';
  document.querySelector('#cover').hidden = opened;
  document.querySelector('#invitation').hidden = !opened;
  window.clearInterval(countdownTimer);
  if (opened) {
    countdownTimer = window.setInterval(updateCountdown, 1000);
    updateCountdown();
    document.querySelector('#couple-names').focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', showStage);
showStage();
