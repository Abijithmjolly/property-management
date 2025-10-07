const Task = require('../models/Task');
const Property = require('../models/Property');
const ErrorResponse = require('../utils/errorResponse');

// @desc    List tasks with filters
// @route   GET /api/v1/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
    try {
        const reqQuery = { ...req.query };
        const removeFields = ['select', 'sort', 'page', 'limit'];
        removeFields.forEach(param => delete reqQuery[param]);
        let queryStr = JSON.stringify(reqQuery);
        queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

        let query = Task.find(JSON.parse(queryStr))
            .populate('property', 'address serviceCategory servicePlan')
            .populate('assignedTo', 'name email role')
            .populate('createdBy', 'name email role');

        if (req.query.select) {
            const fields = req.query.select.split(',').join(' ');
            query = query.select(fields);
        }
        if (req.query.sort) {
            const sortBy = req.query.sort.split(',').join(' ');
            query = query.sort(sortBy);
        } else {
            query = query.sort('-createdAt');
        }

        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 25;
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const total = await Task.countDocuments(JSON.parse(queryStr));
        query = query.skip(startIndex).limit(limit);
        const tasks = await query;

        const pagination = {};
        if (endIndex < total) pagination.next = { page: page + 1, limit };
        if (startIndex > 0) pagination.prev = { page: page - 1, limit };

        res.status(200).json({ success: true, count: tasks.length, pagination, data: tasks });
    } catch (err) {
        next(err);
    }
};

// @desc    Create/assign a task
// @route   POST /api/v1/tasks
// @access  Private (manager)
exports.createTask = async (req, res, next) => {
    try {
        const { property, assignedTo, title, description, dueDate, priority, isBillable, billableAmount, isAdditionalService } = req.body;
        const prop = await Property.findById(property);
        if (!prop) {
            return next(new ErrorResponse(`Property not found with id of ${property}`, 404));
        }
        const task = await Task.create({
            property,
            assignedTo,
            title,
            description,
            dueDate,
            priority,
            isBillable: Boolean(isBillable),
            billableAmount: billableAmount || 0,
            isAdditionalService: Boolean(isAdditionalService),
            createdBy: req.user.id
        });
        res.status(201).json({ success: true, data: task });
    } catch (err) {
        next(err);
    }
};

// @desc    Update task status (employee)
// @route   PUT /api/v1/tasks/:id/status
// @access  Private (employee)
exports.updateTaskStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const task = await Task.findById(req.params.id);
        if (!task) return next(new ErrorResponse(`Task not found with id of ${req.params.id}`, 404));
        if (task.assignedTo.toString() !== req.user.id && !['manager'].includes(req.user.role)) {
            return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this task`, 401));
        }
        task.status = status;
        if (status === 'completed') {
            task.completedAt = Date.now();
            task.completedBy = req.user.id;
        }
        await task.save();
        res.status(200).json({ success: true, data: task });
    } catch (err) {
        next(err);
    }
};

// @desc    Add note to task
// @route   POST /api/v1/tasks/:id/notes
// @access  Private (employee/manager)
exports.addTaskNote = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return next(new ErrorResponse(`Task not found with id of ${req.params.id}`, 404));
        task.notes.push({ content: req.body.content, createdBy: req.user.id });
        await task.save();
        res.status(200).json({ success: true, data: task.notes[task.notes.length - 1] });
    } catch (err) {
        next(err);
    }
};

// @desc    Suggest additional service task (employee)
// @route   POST /api/v1/tasks/:id/suggest
// @access  Private (employee)
exports.suggestAdditionalTask = async (req, res, next) => {
    try {
        const { title, description, price } = req.body;
        const parent = await Task.findById(req.params.id);
        if (!parent) return next(new ErrorResponse(`Task not found with id of ${req.params.id}`, 404));
        const suggested = await Task.create({
            title,
            description,
            property: parent.property,
            assignedTo: parent.assignedTo,
            createdBy: req.user.id,
            dueDate: parent.dueDate,
            isBillable: true,
            billableAmount: price || 0,
            isAdditionalService: true
        });
        res.status(201).json({ success: true, data: suggested });
    } catch (err) {
        next(err);
    }
};

// @desc    Approve a completed task (manager)
// @route   PUT /api/v1/tasks/:id/approve
// @access  Private (manager)
exports.approveTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return next(new ErrorResponse(`Task not found with id of ${req.params.id}`, 404));
        if (task.status !== 'completed') {
            return next(new ErrorResponse('Task must be completed before approval', 400));
        }
        // For now, approval implies status remains completed; future: add approved flag
        res.status(200).json({ success: true, data: task });
    } catch (err) {
        next(err);
    }
};


