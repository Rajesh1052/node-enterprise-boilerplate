import { getMySQLPool } from '../../database/mysql.js';
import { getMongoDB } from '../../database/mongodb.js';

export class UserRepository {
  // --- MySQL Methods (Relational Data) ---
  
  static async create(userData) {
    const pool = getMySQLPool();
    const { id, name, email, password, role } = userData;
    const [result] = await pool.query(
      'INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)',
      [id, name, email, password, role]
    );
    return result;
  }

  static async findByEmail(email) {
    const pool = getMySQLPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  static async findById(id) {
    const pool = getMySQLPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  static async update(id, updateData) {
    const pool = getMySQLPool();
    const fields = Object.keys(updateData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(updateData);
    values.push(id);
    
    const [result] = await pool.query(`UPDATE users SET ${fields} WHERE id = ?`, values);
    return result;
  }

  // --- MongoDB Methods (Unstructured/Document Data Example) ---
  
  static async logUserActivity(userId, activity) {
    const db = getMongoDB();
    const collection = db.collection('user_activities');
    await collection.insertOne({
      userId,
      activity,
      timestamp: new Date(),
    });
  }

  static async getUserActivities(userId) {
    const db = getMongoDB();
    return db.collection('user_activities').find({ userId }).toArray();
  }
}
