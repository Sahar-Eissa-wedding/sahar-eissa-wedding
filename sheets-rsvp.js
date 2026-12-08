// Paste the published Google Apps Script web app URL ending in /exec.
const sheetsWebAppUrl = 'https://script.google.com/macros/s/AKfycbzjFrSmsT6P4_3_uZdgEkIo5uJiuieUI_knZU5prEqOEmk1G4wXai2qSqouGw0oFH-GLw/exec';

function sendRsvpToSheets(payload) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[a-z0-9_-]+\/exec$/i.test(sheetsWebAppUrl)) {
    return Promise.reject(new Error('RSVP endpoint is missing'));
  }

  return new Promise((resolve, reject) => {
    const nonce = crypto.randomUUID();
    const frame = document.createElement('iframe');
    frame.name = 'rsvp-' + nonce;
    frame.hidden = true;
    frame.title = 'ثبت پاسخ';

    const transport = document.createElement('form');
    transport.action = sheetsWebAppUrl;
    transport.method = 'POST';
    transport.target = frame.name;
    transport.hidden = true;
    const fields = { origin: location.origin, nonce, payload: JSON.stringify(payload) };
    for (const [name, value] of Object.entries(fields)) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      transport.append(input);
    }

    function finish(ok) {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timeout);
      frame.remove();
      transport.remove();
      if (ok) resolve();
      else reject(new Error('RSVP request failed'));
    }

    function onMessage(event) {
      const trustedOrigin = /^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+-)?script\.googleusercontent\.com)$/i.test(event.origin);
      if (trustedOrigin && event.data?.type === 'wedding-rsvp' && event.data.nonce === nonce) {
        finish(event.data.ok === true);
      }
    }

    const timeout = window.setTimeout(() => finish(false), 18000);
    window.addEventListener('message', onMessage);
    document.body.append(frame, transport);
    try {
      transport.submit();
    } catch {
      finish(false);
    }
  });
}
