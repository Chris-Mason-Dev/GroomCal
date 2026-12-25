document.addEventListener('DOMContentLoaded', async () => {
  const form = document.querySelector('#booking-form');
  if (!form) return;

  const groomerSelect = form.querySelector('#groomerId');
  const messageEl = form.querySelector('#form-message');
  const dateInput = form.querySelector('#date');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Prevent picking a date in the past.
  if (dateInput) {
    dateInput.min = new Date().toISOString().slice(0, 10);
  }

  // Populate the groomer dropdown - ordered by the server so Angie is first, Bethany second.
  try {
    const res = await fetch('/api/public/groomers');
    const groomers = await res.json();
    groomerSelect.innerHTML =
      '<option value="" disabled selected>Choose a groomer…</option>' +
      groomers.map((g) => `<option value="${g.id}">${g.name}</option>`).join('');
  } catch (err) {
    groomerSelect.innerHTML = '<option value="">Unable to load groomers</option>';
    console.error(err);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    messageEl.className = 'form-message';
    messageEl.textContent = '';

    const payload = {
      firstName: form.firstName.value.trim(),
      lastName: form.lastName.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      petName: form.petName.value.trim(),
      petBreed: form.petBreed.value.trim(),
      petSize: form.petSize.value,
      groomerId: form.groomerId.value,
      service: form.service.value.trim(),
      date: form.date.value,
      time: form.time.value,
      notes: form.notes.value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting…';

    try {
      const res = await fetch('/api/public/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      messageEl.className = 'form-message success';
      messageEl.textContent = data.message || "Thanks! Your appointment request has been received.";
      form.reset();
    } catch (err) {
      messageEl.className = 'form-message error';
      messageEl.textContent = err.message;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Request Appointment';
    }
  });
});
