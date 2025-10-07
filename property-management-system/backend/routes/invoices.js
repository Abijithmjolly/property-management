const express = require('express');
const {
    getInvoices,
    getInvoice,
    generateMonthlyInvoice,
    markInvoicePaid
} = require('../controllers/invoices');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
    .route('/')
    .get(protect, authorize('staff', 'manager'), getInvoices);

router
    .route('/generate')
    .post(protect, authorize('manager'), generateMonthlyInvoice);

router
    .route('/:id')
    .get(protect, authorize('staff', 'manager'), getInvoice);

router
    .route('/:id/pay')
    .put(protect, authorize('manager'), markInvoicePaid);

module.exports = router;


