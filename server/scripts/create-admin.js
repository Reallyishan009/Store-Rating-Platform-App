// Creates the first admin. Usage: ADMIN_PASSWORD='Strong#Pass1' npm run create-admin -- you@example.com "Your Full Name Here"
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { connectDB } = require('../src/config/db');
const { User } = require('../src/models');

(async () => {
  const [email, name] = process.argv.slice(2);
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !name || !password) {
    console.error('Usage: ADMIN_PASSWORD=... npm run create-admin -- <email> "<name, 10-60 chars>"');
    process.exit(1);
  }
  await connectDB();
  if (await User.findOne({ where: { email } })) {
    console.error('A user with that email already exists.');
    process.exit(1);
  }
  await User.create({ name, email, password, address: 'Admin', role: 'admin' });
  console.log(`Admin created: ${email}`);
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
