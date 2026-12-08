const form = document.querySelector('#rsvp-form');
const guestName = document.querySelector('#guest-name');
const formStatus = document.querySelector('#form-status');
const submitButton = form.querySelector('button[type="submit"]');
const attendanceChoices = form.querySelector('fieldset');
const partySize = document.querySelector('#party-size');
const partySizeField = document.querySelector('#party-size-field');
function updatePartySize() {
  const attending = form.elements.attendance.value === 'yes';
  partySizeField.hidden = !attending;
  partySize.disabled = !attending;
}
attendanceChoices.addEventListener('change', updatePartySize);
window.addEventListener('pageshow', updatePartySize);
updatePartySize();
let submissionId;

function setFormStatus(message, tone) {
  formStatus.hidden = false;
  formStatus.dataset.tone = tone;
  formStatus.textContent = message;
}

form.addEventListener('input', () => { formStatus.hidden = true; });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const name = guestName.value.trim();
  const attendance = new FormData(form).get('attendance');
  if (name.length > 100 || !/\p{L}/u.test(name)) {
    setFormStatus('لطفاً نام و نام خانوادگی‌تان را وارد کنید.', 'error');
    guestName.focus();
    return;
  }
  if (attendance !== 'yes' && attendance !== 'no') {
    setFormStatus('لطفاً وضعیت حضورتان را انتخاب کنید.', 'error');
    form.querySelector('input[type="radio"]').focus();
    return;
  }
  if (window.location.protocol === 'file:') {
    setFormStatus('ثبت پاسخ در نسخهٔ تحت وب در دسترس است.', 'error');
    return;
  }

  const guestCount = attendance === 'yes' ? Number(partySize.value) : 0;
  submissionId ??= Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  submitButton.disabled = true;
  partySize.disabled = true;
  guestName.readOnly = true;
  attendanceChoices.disabled = true;
  submitButton.textContent = 'در حال ثبت…';
  formStatus.hidden = true;

  try {
    await sendRsvpToSheets({ id: submissionId, name, attendance, guestCount });

    submitButton.textContent = 'به‌روزرسانی پاسخ';
    setFormStatus('از شما ممنونیم. پاسختان ثبت شد.', 'success');
  } catch {
    submitButton.textContent = 'ثبت پاسخ';
    setFormStatus('ثبت پاسخ انجام نشد. لطفاً دوباره تلاش کنید.', 'error');
  } finally {
    submitButton.disabled = false;
    guestName.readOnly = false;
    attendanceChoices.disabled = false;
    updatePartySize();
  }
});
