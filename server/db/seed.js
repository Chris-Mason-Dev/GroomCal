const bcrypt = require('bcryptjs');

async function seed() {
  const { get, run } = require('./index');

  const userCount = (await get('SELECT COUNT(*) AS c FROM users')).c;
  if (userCount === 0) {
    const groomers = [
      ['groomer1', 'ChangeMe123!', 'Angie', '#0d9488'],
      ['groomer2', 'ChangeMe123!', 'Bethany', '#64748b']
    ];
    for (const [username, password, name, color] of groomers) {
      const passwordHash = bcrypt.hashSync(password, 10);
      await run(
        'INSERT INTO users (username, password_hash, name, color) VALUES (?, ?, ?, ?)',
        [username, passwordHash, name, color]
      );
    }
    console.log('Seeded default groomer logins: groomer1 / ChangeMe123! and groomer2 / ChangeMe123!');
    console.log('Please log in and change these before real client data is entered.');
  } else {
    // Databases seeded before Angie/Bethany were the defaults still have the
    // old placeholder names - rename them in place so the public booking
    // page's groomer dropdown shows the shop's real groomers.
    await run("UPDATE users SET name = 'Angie' WHERE username = 'groomer1' AND name = 'Groomer One'");
    await run("UPDATE users SET name = 'Bethany' WHERE username = 'groomer2' AND name = 'Groomer Two'");
  }
}

module.exports = seed;
