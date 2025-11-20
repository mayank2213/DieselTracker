/*
  server.js
  ----------------
  Simple Express backend for Diesel Tracker.
  - Provides endpoints: POST /login, POST /submit, GET /entries
  - Uses a local `db` module for database queries (MySQL / SQLite depending on your configuration)

  Notes:
  - This file is intentionally straightforward and documented to aid maintenance.
*/

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db'); // your db.js file

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.json()); // or bodyParser.json()
// const session = require('express-session');

/**
 * POST /submit
 * Endpoint to submit daily diesel consumption data.
 * Expects a JSON body with the following fields:
 * - daily_date
 * - daily_date_milli
 * - vehicle_number
 * - location
 * - diesel_amount
 * - diesel_ltr
 * - meter_reading
 * - repair_amt
 * - km_consume
 * - cash_diesel
 * - repair_details
 * - updated_on
 * - update_by
 */
app.post('/submit', (req, res) => {
  const {
    daily_date,
    daily_date_milli,
    vehicle_number,
    location,
    diesel_amount,
    diesel_ltr,
    meter_reading,
    repair_amt,
    km_consume,
    cash_diesel,
    repair_details,
    updated_on,
    update_by
  } = req.body;

  const sql = `
    INSERT INTO daily_consumption (
      daily_date, daily_date_milli, vehicle_number, location,
      diesel_amount, diesel_ltr, meter_reading, repair_amt,
      km_consume, cash_diesel, repair_details, updated_on, update_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    daily_date,
    daily_date_milli,
    vehicle_number,
    location,
    diesel_amount,
    diesel_ltr,
    meter_reading,
    repair_amt,
    km_consume,
    cash_diesel,
    repair_details,
    updated_on,
    update_by
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error('Insert error:', err);
      return res.status(500).send('Database error');
    }
    res.send({ success: true, id: result.insertId });
  });
});

/**
 * POST /login
 * Endpoint to authenticate a user.
 * Expects a JSON body with the following fields:
 * - username
 * - password
 */
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const sql = 'SELECT * FROM dieselCred WHERE username = ? AND userpassword = ?';
  db.query(sql, [username, password], (err, results) => {
    if (err) return res.status(500).send('Database error');
    if (results.length > 0) {
      const user = results[0];
      res.send({
        status: true,
        username: user.username,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.user_role === 1 ? 'admin' : 'user',
        updated_on: user.updated_on,
        update_by: user.update_by
      });
    } else {
      res.send({ status: false, message: 'Invalid credentials' });
    }
  });
});

/**
 * GET /entries
 * Endpoint to retrieve all daily consumption entries.
 * Returns an array of entries sorted by the `updated_on` field in descending order.
 */
app.get('/entries', (req, res) => {
  const sql = 'SELECT * FROM daily_consumption ORDER BY updated_on DESC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send('Database error');
    res.send(results);
  });
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});

// The following code is commented out as it relates to session management,
// which is not currently used in the application.

/*
const session = require('express-session');

// app.get('/entries', (req, res) => {
//   if (!req.session.user || req.session.user.role !== 'admin') {
//     return res.status(401).send('Unauthorized');
//   }

//   const sql = 'SELECT * FROM daily_consumption ORDER BY updated_on DESC';
//   db.query(sql, (err, results) => {
//     if (err) return res.status(500).send('Database error');
//     res.send(results);
//   });
// });

app.use(session({
  secret: 'abcd12', // use a strong secret in production
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // set to true if using HTTPS
}));
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const sql = 'SELECT * FROM dieselCred WHERE username = ? AND userpassword = ?';
  db.query(sql, [username, password], (err, results) => {
    if (err) return res.status(500).send({ status: false, message: 'Database error' });
    if (results.length > 0) {
      const user = results[0];
      req.session.user = {
        username: user.username,
        role: user.user_role === 1 ? 'admin' : 'user'
      };
      res.send({ status: true, role: req.session.user.role });
    } else {
      res.send({ status: false, message: 'Invalid credentials' });
    }
  });
});
*/
