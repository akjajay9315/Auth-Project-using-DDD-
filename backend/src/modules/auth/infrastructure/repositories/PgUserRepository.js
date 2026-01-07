const User = require("../../domain/entities/User");

class PgUserRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async save(user) {
    const query = 'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role, created_at';
    const values = [user.email, user.password, user.role];
    const result = await this.pool.query(query, values);
    return new User(result.rows[0].id, result.rows[0].email, null, result.rows[0].role, result.rows[0].created_at);
  }

  async findByEmail(email) {
    const query = 'SELECT id, email, password, role, created_at FROM users WHERE email = $1';
    const result = await this.pool.query(query, [email]);
    if (result.rows.length === 0) return null;
    const row = result.rows[0];
    return new User(row.id, row.email, row.password, row.role, row.created_at);
  }

  async findAll({ search, sort = 'created_at', order = 'desc' }) {
    let query = 'SELECT id, email, role, created_at FROM users WHERE 1=1';
    const values = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND email ILIKE $${paramIndex}`;
      values.push(`%${search}%`);
      paramIndex++;
    }

    const validSortFields = ['email', 'role', 'created_at'];
    if (!validSortFields.includes(sort)) sort = 'created_at';
    const validOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    query += ` ORDER BY ${sort} ${validOrder}`;

    const result = await this.pool.query(query, values);
    return result.rows.map(row => new User(row.id, row.email, null, row.role, row.created_at));
  }
}

module.exports = PgUserRepository;