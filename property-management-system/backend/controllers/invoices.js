const Invoice = require('../models/Invoice');
const Property = require('../models/Property');
const Task = require('../models/Task');
const ErrorResponse = require('../utils/errorResponse');

// @desc    List invoices
// @route   GET /api/v1/invoices
// @access  Private (manager/staff)
exports.getInvoices = async (req, res, next) => {
    try {
        const filter = { ...req.query };
        const removeFields = ['select', 'sort', 'page', 'limit'];
        removeFields.forEach(p => delete filter[p]);
        let queryStr = JSON.stringify(filter);
        queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
        let query = Invoice.find(JSON.parse(queryStr))
            .populate('client', 'name email phone')
            .populate('property', 'address serviceCategory servicePlan');
        if (req.query.select) query = query.select(req.query.select.split(',').join(' '));
        if (req.query.sort) query = query.sort(req.query.sort.split(',').join(' '));
        else query = query.sort('-createdAt');
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 25;
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const total = await Invoice.countDocuments(JSON.parse(queryStr));
        query = query.skip(startIndex).limit(limit);
        const invoices = await query;
        const pagination = {};
        if (endIndex < total) pagination.next = { page: page + 1, limit };
        if (startIndex > 0) pagination.prev = { page: page - 1, limit };
        res.status(200).json({ success: true, count: invoices.length, pagination, data: invoices });
    } catch (err) {
        next(err);
    }
};

// @desc    Get invoice
// @route   GET /api/v1/invoices/:id
// @access  Private (manager/staff)
exports.getInvoice = async (req, res, next) => {
    try {
        const invoice = await Invoice.findById(req.params.id)
            .populate('client', 'name email phone')
            .populate('property', 'address serviceCategory servicePlan')
            .populate('items.referenceTask', 'title');
        if (!invoice) return next(new ErrorResponse(`Invoice not found with id of ${req.params.id}`, 404));
        res.status(200).json({ success: true, data: invoice });
    } catch (err) {
        next(err);
    }
};

// @desc    Generate monthly invoice for a property
// @route   POST /api/v1/invoices/generate
// @access  Private (manager)
exports.generateMonthlyInvoice = async (req, res, next) => {
    try {
        const { propertyId, periodMonth, periodYear, baseAmount = 0, utilities = 0, rent = 0, notes } = req.body;
        const property = await Property.findById(propertyId);
        if (!property) return next(new ErrorResponse(`Property not found with id of ${propertyId}`, 404));

        // Collect additional approved services and completed additional tasks in the period
        const start = new Date(periodYear, periodMonth - 1, 1);
        const end = new Date(periodYear, periodMonth, 0, 23, 59, 59, 999);

        const billableTasks = await Task.find({
            property: propertyId,
            isBillable: true,
            completedAt: { $gte: start, $lte: end }
        });

        const items = [];
        if (baseAmount > 0) items.push({ description: `Base plan fee (${property.serviceCategory}/${property.servicePlan})`, amount: baseAmount, type: 'base' });
        if (rent > 0) items.push({ description: 'Rent', amount: rent, type: 'rent' });
        if (utilities > 0) items.push({ description: 'Utilities', amount: utilities, type: 'utility' });
        for (const t of billableTasks) {
            items.push({ description: `Additional service: ${t.title}`, amount: t.billableAmount || 0, type: 'additional', referenceTask: t._id });
        }

        const invoice = await Invoice.create({
            client: property.client,
            property: property._id,
            periodMonth,
            periodYear,
            items,
            taxes: 0,
            notes
        });

        res.status(201).json({ success: true, data: invoice });
    } catch (err) {
        if (err.code === 11000) {
            return next(new ErrorResponse('Invoice for this period already exists for this property', 400));
        }
        next(err);
    }
};

// @desc    Mark invoice as paid
// @route   PUT /api/v1/invoices/:id/pay
// @access  Private (manager)
exports.markInvoicePaid = async (req, res, next) => {
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) return next(new ErrorResponse(`Invoice not found with id of ${req.params.id}`, 404));
        invoice.status = 'paid';
        await invoice.save();
        res.status(200).json({ success: true, data: invoice });
    } catch (err) {
        next(err);
    }
};


