const express = require('express');
const { get, all, run } = require('../db');

const router = express.Router();

// Ordered by id so the booking page's groomer dropdown lists them in the
// order they were seeded (Angie first, Bethany second) rather than alphabetically.
router.get('/groomers', async (req, res, next) => {
  try {
    const groomers = await all('SELECT id, name, color FROM users ORDER BY id ASC');
    res.json(groomers);
  } catch (err) {
    next(err);
  }
});

router.post('/appointments', async (req, res, next) => {
  try {
    const {
      firstName, lastName, email, phone,
      petName, petBreed, petSize,
      groomerId, service, date, time, notes
    } = req.body || {};

    if (!firstName || !lastName || !phone || !service || !date || !time) {
      return res.status(400).json({ error: 'Name, phone, service, date, and time are required.' });
    }

    let client = phone ? await get('SELECT * FROM clients WHERE phone = ?', [phone.trim()]) : null;
    if (!client && email) {
      client = await get('SELECT * FROM clients WHERE email = ?', [email.trim()]);
    }
    if (!client) {
      const result = await run(
        'INSERT INTO clients (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)',
        [firstName.trim(), lastName.trim(), (email || '').trim(), phone.trim()]
      );
      client = await get('SELECT * FROM clients WHERE id = ?', [result.lastInsertRowid]);
    }

    let pet = null;
    if (petName && petName.trim()) {
      pet = await get('SELECT * FROM pets WHERE client_id = ? AND name = ?', [client.id, petName.trim()]);
      if (!pet) {
        const result = await run(
          'INSERT INTO pets (client_id, name, breed, size) VALUES (?, ?, ?, ?)',
          [client.id, petName.trim(), (petBreed || '').trim(), (petSize || '').trim()]
        );
        pet = await get('SELECT * FROM pets WHERE id = ?', [result.lastInsertRowid]);
      }
    }

    await run(
      `INSERT INTO appointments (client_id, pet_id, groomer_id, service, appointment_date, start_time, duration_minutes, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'requested', ?)`,
      [client.id, pet ? pet.id : null, groomerId || null, service.trim(), date, time, 60, (notes || '').trim()]
    );

    res.status(201).json({ ok: true, message: "Thanks! Your appointment request has been received — we'll confirm your time soon." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
