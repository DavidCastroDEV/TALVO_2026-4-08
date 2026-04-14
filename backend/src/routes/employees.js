const express = require('express');
const Joi = require('joi');
const { authMiddleware, managerOrAdmin } = require('../middleware/auth');
const Employee = require('../models/Employee');

const router = express.Router();

// Validation schemas
const employeeSchema = Joi.object({
  user_id: Joi.number().integer().positive(),
  first_name: Joi.string().min(2).max(50).required(),
  last_name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().max(20),
  position: Joi.string().max(100),
  department_id: Joi.number().integer().positive(),
  salary: Joi.number().positive(),
  hire_date: Joi.date().required(),
  profile_image: Joi.string().uri().allow('')
});

const updateEmployeeSchema = Joi.object({
  first_name: Joi.string().min(2).max(50),
  last_name: Joi.string().min(2).max(50),
  email: Joi.string().email(),
  phone: Joi.string().max(20),
  position: Joi.string().max(100),
  department_id: Joi.number().integer().positive(),
  salary: Joi.number().positive(),
  status: Joi.string().valid('active', 'inactive', 'on_leave'),
  profile_image: Joi.string().uri().allow('')
});

// Get all employees (with filters)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const filters = {
      department_id: req.query.department_id,
      status: req.query.status,
      position: req.query.position,
      limit: req.query.limit
    };

    const employees = await Employee.findAll(filters);
    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'Server error while fetching employees' });
  }
});

// Get employee by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findById(id);
    
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ error: 'Server error while fetching employee' });
  }
});

// Create new employee (requires manager or admin role)
router.post('/', authMiddleware, managerOrAdmin, async (req, res) => {
  try {
    const { error } = employeeSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const employeeId = await Employee.create(req.body);
    const employee = await Employee.findById(employeeId);

    res.status(201).json({
      message: 'Employee created successfully',
      employee
    });
  } catch (error) {
    console.error('Create employee error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Server error while creating employee' });
  }
});

// Update employee (requires manager or admin role)
router.put('/:id', authMiddleware, managerOrAdmin, async (req, res) => {
  try {
    const { error } = updateEmployeeSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { id } = req.params;
    
    // Check if employee exists
    const existingEmployee = await Employee.findById(id);
    if (!existingEmployee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const updated = await Employee.update(id, req.body);
    
    if (!updated) {
      return res.status(400).json({ error: 'Failed to update employee' });
    }

    const employee = await Employee.findById(id);
    res.json({
      message: 'Employee updated successfully',
      employee
    });
  } catch (error) {
    console.error('Update employee error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Server error while updating employee' });
  }
});

// Delete employee (requires admin role)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if employee exists
    const existingEmployee = await Employee.findById(id);
    if (!existingEmployee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const deleted = await Employee.delete(id);
    
    if (!deleted) {
      return res.status(400).json({ error: 'Failed to delete employee' });
    }

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ error: 'Server error while deleting employee' });
  }
});

// Get employee statistics
router.get('/stats/overview', authMiddleware, async (req, res) => {
  try {
    const stats = await Employee.getStatistics();
    res.json(stats);
  } catch (error) {
    console.error('Get employee stats error:', error);
    res.status(500).json({ error: 'Server error while fetching employee statistics' });
  }
});

module.exports = router;
