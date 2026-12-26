require('dotenv').config();
const db = require('../src/db/init');
db.open();
console.log('DB seeded');
process.exit(0);