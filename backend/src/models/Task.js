const { pool } = require('../config/database');

class Task {
  static async create(taskData) {
    const { 
      title, description, assigned_to, assigned_by, 
      priority, due_date 
    } = taskData;
    
    const query = `
      INSERT INTO tasks 
      (title, description, assigned_to, assigned_by, priority, due_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    try {
      const [result] = await pool.execute(query, [
        title, description, assigned_to, assigned_by, priority, due_date
      ]);
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT t.*, 
             e_assigned.first_name as assigned_to_name, 
             e_assigned.last_name as assigned_to_last_name,
             e_by.first_name as assigned_by_name,
             e_by.last_name as assigned_by_last_name
      FROM tasks t
      LEFT JOIN employees e_assigned ON t.assigned_to = e_assigned.id
      LEFT JOIN employees e_by ON t.assigned_by = e_by.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.assigned_to) {
      query += ' AND t.assigned_to = ?';
      params.push(filters.assigned_to);
    }

    if (filters.assigned_by) {
      query += ' AND t.assigned_by = ?';
      params.push(filters.assigned_by);
    }

    if (filters.status) {
      query += ' AND t.status = ?';
      params.push(filters.status);
    }

    if (filters.priority) {
      query += ' AND t.priority = ?';
      params.push(filters.priority);
    }

    query += ' ORDER BY t.created_at DESC';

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
      SELECT t.*, 
             e_assigned.first_name as assigned_to_name, 
             e_assigned.last_name as assigned_to_last_name,
             e_by.first_name as assigned_by_name,
             e_by.last_name as assigned_by_last_name
      FROM tasks t
      LEFT JOIN employees e_assigned ON t.assigned_to = e_assigned.id
      LEFT JOIN employees e_by ON t.assigned_by = e_by.id
      WHERE t.id = ?
    `;
    
    try {
      const [rows] = await pool.execute(query, [id]);
      return rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  static async update(id, taskData) {
    const { 
      title, description, status, priority, due_date 
    } = taskData;
    
    let query = `
      UPDATE tasks 
      SET title = ?, description = ?, priority = ?, due_date = ?, updated_at = CURRENT_TIMESTAMP
    `;
    const params = [title, description, priority, due_date];

    if (status) {
      query += ', status = ?';
      params.push(status);
      
      if (status === 'completed') {
        query += ', completed_at = CURRENT_TIMESTAMP';
      }
    }

    query += ' WHERE id = ?';
    params.push(id);
    
    try {
      const [result] = await pool.execute(query, params);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM tasks WHERE id = ?';
    
    try {
      const [result] = await pool.execute(query, [id]);
      return result.affectedRows > 0;
    } catch (error) {
      throw error;
    }
  }

  static async getEmployeeTasks(employeeId) {
    const query = `
      SELECT t.*, 
             e_by.first_name as assigned_by_name,
             e_by.last_name as assigned_by_last_name
      FROM tasks t
      LEFT JOIN employees e_by ON t.assigned_by = e_by.id
      WHERE t.assigned_to = ?
      ORDER BY t.due_date ASC, t.priority DESC
    `;
    
    try {
      const [rows] = await pool.execute(query, [employeeId]);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async getStatistics() {
    const queries = {
      total: 'SELECT COUNT(*) as total FROM tasks',
      by_status: `
        SELECT status, COUNT(*) as count
        FROM tasks
        GROUP BY status
      `,
      by_priority: `
        SELECT priority, COUNT(*) as count
        FROM tasks
        GROUP BY priority
      `,
      overdue: `
        SELECT COUNT(*) as count
        FROM tasks
        WHERE due_date < CURDATE() AND status != 'completed'
      `,
      completed_this_month: `
        SELECT COUNT(*) as count
        FROM tasks
        WHERE status = 'completed' 
        AND completed_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
      `
    };

    try {
      const [total, byStatus, byPriority, overdue, completed] = await Promise.all([
        pool.execute(queries.total),
        pool.execute(queries.by_status),
        pool.execute(queries.by_priority),
        pool.execute(queries.overdue),
        pool.execute(queries.completed_this_month)
      ]);

      return {
        total: total[0][0].total,
        by_status: byStatus[0],
        by_priority: byPriority[0],
        overdue: overdue[0][0].count,
        completed_this_month: completed[0][0].count
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Task;
