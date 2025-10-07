const express = require('express');
const {
    getTasks,
    createTask,
    updateTaskStatus,
    addTaskNote,
    suggestAdditionalTask,
    approveTask
} = require('../controllers/tasks');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
    .route('/')
    .get(protect, authorize('staff', 'manager', 'employee'), getTasks)
    .post(protect, authorize('manager'), createTask);

router
    .route('/:id/status')
    .put(protect, authorize('employee', 'manager'), updateTaskStatus);

router
    .route('/:id/notes')
    .post(protect, authorize('employee', 'manager'), addTaskNote);

router
    .route('/:id/suggest')
    .post(protect, authorize('employee'), suggestAdditionalTask);

router
    .route('/:id/approve')
    .put(protect, authorize('manager'), approveTask);

module.exports = router;


