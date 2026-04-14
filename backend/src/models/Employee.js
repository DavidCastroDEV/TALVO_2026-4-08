const { pool } = require('../config/database');

class Employee {
  static async create(employeeData) {
    const { 
      user_id, first_name, last_name, email, phone, 
      position, department_id, salary, hire_date, profile_image 
    } = employeeData;
    
    const query = `
      INSERT INTO employees 
      (user_id, first_name, last_name, email, phone, position, department_id, salary, hire_date, profile_image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    try {
      const [result] = await pool.execute(query, [
        user_id, first_name, last_name, email, phone, 
        position, department_id, salary, hire_date, profile_image
      ]);
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT e.*, d.name as department_name, u.username, u.role
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN users u ON e.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.department_id) {
      query += ' AND e.department_id = ?';
      params.push(filters.department_id);
    }

    if (filters.status) {
      query += ' AND e.status = ?';
      params.push(filters.status);
    }

    if (filters.position) {
      query += ' AND e.position LIKE ?';
      params.push(`%${filters.position}%`);
    }

    query += ' ORDER BY e.created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(parseInt(filters.limit));
    }

    try {
      const [rows] = await pool.execute(query, params);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id) {
    const query = `
      SELECT e.*, d.name as department_name, u.username, u.role
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN users u ON e.user_id = u.id
      WHERE e.id = ?
    `;
    
    try {
      const [rows] = await pool.execute(query, [id]);
      return rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async findByUserId(user_id) {
    const query = `
      SELECT e.*, d.name as department_name, u.username, u.role
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN users u ON e.user_id = u.id
      WHERE e.user_id = ?
    `;
    
    try {
      const [rows] = await pool.execute(query, [user_id]);
      return rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async update(id, employeeData) {
    const { 
      first_name, last_name, email, phone, 
      position, department_id, salary, status, profile_image 
    } = employeeData;
    
    const query = `
      UPDATE employees 
      SET first_name = ?, last_name = ?, email = ?, phone = ?, 
          position = ?, department_id = ?, salary = ?, status = ?, 
          profile_image = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    try {
      const [result] = await pool.execute(query, [
        first_name, last_name, email, phone, 
        position, department_id, salary, status, profile_image, id
      ]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM employees WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async getStatistics() {
    const queries = {
      total: 'SELECT COUNT(*) as total FROM employees',
      by_department: `
        SELECT d.name, COUNT(e.id) as count
        FROM departments d
        LEFT JOIN employees e ON d.id = e.department_id
        GROUP BY d.id, d.name
        ORDER BY count DESC
      `,
      by_status: `
        SELECT status, COUNT(*) as count
        FROM employees
        GROUP BY status
      `,
      recent_hires: `
        SELECT COUNT(*) as count
        FROM employees
        WHERE hire_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      `
    };

    try {
      const [total, byDept, byStatus, recent] = await Promise.all([
        pool.execute(queries.total),
        pool.execute(queries.by_department),
        pool.execute(queries.by_status),
        pool.execute(queries.recent_hires)
      ]);

      return {
        total: total[0][0].total,
        by_department: byDept[0],
        by_status: byStatus[0],
        recent_hires: recent[0][0].count
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Employee;
