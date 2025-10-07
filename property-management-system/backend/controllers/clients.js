const Client = require('../models/Client');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all clients
// @route   GET /api/v1/clients
// @access  Private
exports.getClients = async (req, res, next) => {
    try {
        const clients = await Client.find().sort('-createdAt');
        res.status(200).json({ success: true, count: clients.length, data: clients });
    } catch (err) {
        next(err);
    }
};

// @desc    Get single client
// @route   GET /api/v1/clients/:id
// @access  Private
exports.getClient = async (req, res, next) => {
    try {
        const client = await Client.findById(req.params.id);
        if (!client) {
            return next(new ErrorResponse(`Client not found with id of ${req.params.id}`, 404));
        }
        res.status(200).json({ success: true, data: client });
    } catch (err) {
        next(err);
    }
};

// @desc    Create client
// @route   POST /api/v1/clients
// @access  Private (staff/manager)
exports.createClient = async (req, res, next) => {
    try {
        const client = await Client.create(req.body);
        res.status(201).json({ success: true, data: client });
    } catch (err) {
        next(err);
    }
};

// @desc    Update client
// @route   PUT /api/v1/clients/:id
// @access  Private (staff/manager)
exports.updateClient = async (req, res, next) => {
    try {
        const client = await Client.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!client) {
            return next(new ErrorResponse(`Client not found with id of ${req.params.id}`, 404));
        }
        res.status(200).json({ success: true, data: client });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete client
// @route   DELETE /api/v1/clients/:id
// @access  Private (manager)
exports.deleteClient = async (req, res, next) => {
    try {
        const client = await Client.findById(req.params.id);
        if (!client) {
            return next(new ErrorResponse(`Client not found with id of ${req.params.id}`, 404));
        }
        await client.remove();
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        next(err);
    }
};


