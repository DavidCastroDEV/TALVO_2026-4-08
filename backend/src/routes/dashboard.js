const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const Employee = require('../models/Employee');
const Task = require('../models/Task');

const router = express.Router();

// Get dashboard statistics
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const [employeeStats, taskStats] = await Promise.all([
      Employee.getStatistics(),
      Task.getStatistics()
    ]);

    res.json({
      employees: employeeStats,
      tasks: taskStats,
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Server error while fetching dashboard statistics' });
  }
});

// Get recent activities
router.get('/activities', authMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    // Get recent tasks
    const recentTasks = await Task.findAll({ limit });
    
    // Get recent employees
    const recentEmployees = await Employee.findAll({ limit: 5 });
    
    res.json({
      recent_tasks: recentTasks,
      recent_employees: recentEmployees,
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ error: 'Server error while fetching recent activities' });
  }
});

// Get department performance
router.get('/departments', authMiddleware, async (req, res) => {
  try {
    // Get employee count by department
    const employeeDeptQuery = `
      SELECT d.name as department_name, COUNT(e.id) as employee_count
      FROM departments d
      LEFT JOIN employees e ON d.id = e.department_id AND e.status = 'active'
      GROUP BY d.id, d.name
      ORDER BY employee_count DESC
    `;

    // Get task completion by department
    const taskDeptQuery = `
      SELECT d.name as department_name, 
             COUNT(t.id) as total_tasks,
             SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) as completed_tasks
      FROM departments d
      LEFT JOIN employees e ON d.id = e.department_id
      LEFT JOIN tasks t ON e.id = t.assigned_to
      GROUP BY d.id, d.name
      ORDER BY completed_tasks DESC
    `;

    const [employeeDepts, taskDepts] = await Promise.all([
      require('../config/database').pool.execute(employeeDeptQuery),
      require('../config/database').pool.execute(taskDeptQuery)
    ]);

    // Combine results
    const departments = employeeDepts[0].map(empDept => {
      const taskDept = taskDepts[0].find(td => td.department_name === empDept.department_name) || {};
      return {
        department_name: empDept.department_name,
        employee_count: empDept.employee_count,
        total_tasks: taskDept.total_tasks || 0,
        completed_tasks: taskDept.completed_tasks || 0,
        completion_rate: taskDept.total_tasks > 0 
          ? Math.round((taskDept.completed_tasks / taskDept.total_tasks) * 100) 
          : 0
      };
    });

    res.json({
      departments,
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get department performance error:', error);
    res.status(500).json({ error: 'Server error while fetching department performance' });
  }
});

// Get monthly trends
router.get('/trends', authMiddleware, async (req, res) => {
  try {
    const months = 6; // Last 6 months
    
    // Employee hiring trends
    const employeeTrendQuery = `
      SELECT 
        DATE_FORMAT(hire_date, '%Y-%m') as month,
        COUNT(*) as hires
      FROM employees
      WHERE hire_date >= DATE_SUB(CURDATE(), INTERVAL ${months} MONTH)
      GROUP BY DATE_FORMAT(hire_date, '%Y-%m')
      ORDER BY month
    `;

    // Task completion trends
    const taskTrendQuery = `
      SELECT 
        DATE_FORMAT(completed_at, '%Y-%m') as month,
        COUNT(*) as completed_tasks
      FROM tasks
      WHERE completed_at >= DATE_SUB(CURDATE(), INTERVAL ${months} MONTH)
      GROUP BY DATE_FORMAT(completed_at, '%Y-%m')
      ORDER BY month
    `;

    const [employeeTrends, taskTrends] = await Promise.all([
      require('../config/database').pool.execute(employeeTrendQuery),
      require('../config/database').pool.execute(taskTrendQuery)
    ]);

    res.json({
      employee_hiring_trends: employeeTrends[0],
      task_completion_trends: taskTrends[0],
      period_months: months,
      last_updated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get trends error:', error);
    res.status(500).json({ error: 'Server error while fetching trends' });
  }
});

module.exports = router;
