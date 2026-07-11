const { Pool } = require("pg");

const db = new Pool({
  user: "postgres",
  host: "localhost",
  database: "personal_web",
  password: "mahfuzi72",
  port: 5432,
});

module.exports = db;
