const db = require('../config/db');

exports.getUsers = async (req, res, next) => {
  try {
    const [rows] = await db.execute('SELECT id,name,email,role,created_at FROM users ORDER BY name');
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
};
