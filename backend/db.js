const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',        // ✅ Just 'localhost'
  port: 3306,               // ✅ Port goes here
  user: 'root',
  password: 'Mayank@95181',
  database: 'dieseldatabase'
});

db.connect(err => {
  if (err) throw err;
  console.log('MySQL connected');
});

module.exports = db;
