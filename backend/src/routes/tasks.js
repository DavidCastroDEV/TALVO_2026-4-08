const express = require('express');
const Joi = require('joi');
const { authMiddleware, managerOrAdmin } = require('../middleware/auth');
const Task = require('../models/Task');

const router = express.Router();

// Validation schemas
const taskSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  description: Joi.string().max(1000),
  assigned_to: Joi.number().integer().positive().required(),
  priority: Joi.string().valid('low', 'medium', 'high').default('medium'),
  due_date: Joi.date().greater('now')
});

const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).max(200),
  description: Joi.string().max(1000),
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled'),
  priority: Joi.string().valid('low', 'medium', 'high'),
  due_date: Joi.date()
});

// Get all tasks (with filters)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const filters = {
      assigned_to: req.query.assigned_to,
      assigned_by: req.query.assigned_by,
      status: req.query.status,
      priority: req.query.priority,
      limit: req.query.limit
    };

    const tasks = await Task.findAll(filters);
    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Server error while fetching tasks' });
  }
});

// Get task by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Server error while fetching task' });
  }
});

// Create new task (requires manager or admin role)
router.post('/', authMiddleware, managerOrAdmin, async (req, res) => {
  try {
    const { error } = taskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // Add assigned_by from authenticated user
    const taskData = {
      ...req.body,
      assigned_by: req.user.employee?.id || 1 // Fallback to admin if no employee record
    };

    const taskId = await Task.create(taskData);
    const task = await Task.findById(taskId);

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Server error while creating task' });
  }
});

// Update task (requires manager, admin, or task assignee)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { error } = updateTaskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { id } = req.params;
    
    // Check if task exists
    const existingTask = await Task.findById(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Check permissions: admin, manager, or task assignee can update
    const isManagerOrAdmin = ['admin', 'manager'].includes(req.user.role);
    const isAssignee = req.user.employee?.id === existingTask.assigned_to;
    
    if (!isManagerOrAdmin && !isAssignee) {
      return res.status(403).json({ error: 'Access denied. You can only update your own tasks.' });
    }

    const updated = await Task.update(id, req.body);
    
    if (!updated) {
      return res.status(400).json({ error: 'Failed to update task' });
    }

    const task = await Task.findById(id);
    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Server error while updating task' });
  }
});

// Delete task (requires manager or admin role)
router.delete('/:id', authMiddleware, managerOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if task exists
    const existingTask = await Task.findById(id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const deleted = await Task.delete(id);
    
    if (!deleted) {
      return res.status(400).json({ error: 'Failed to delete task' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Server error while deleting task' });
  }
});

// Get tasks for current employee
router.get('/my/tasks', authMiddleware, async (req, res) => {
  try {
    if (!req.user.employee) {
      return res.status(404).json({ error: 'Employee record not found' });
    }

    const tasks = await Task.getEmployeeTasks(req.user.employee.id);
    res.json(tasks);
  } catch (error) {
    console.error('Get my tasks error:', error);
    res.status(500).json({ error: 'Server error while fetching your tasks' });
  }
});

// Get task statistics
router.get('/stats/overview', authMiddleware, async (req, res) => {
  try {
    const stats = await Task.getStatistics();
    res.json(stats);
  } catch (error) {
    console.error('Get task stats error:', error);
    res.status(500).json({ error: 'Server error while fetching task statistics' });
  }
});

module.exports = router;
