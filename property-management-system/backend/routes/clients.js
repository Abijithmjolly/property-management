const express = require('express');
const {
    getClients,
    getClient,
    createClient,
    updateClient,
    deleteClient
} = require('../controllers/clients');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
    .route('/')
    .get(protect, authorize('staff', 'manager', 'employee'), getClients)
    .post(protect, authorize('staff', 'manager'), createClient);

router
    .route('/:id')
    .get(protect, authorize('staff', 'manager', 'employee'), getClient)
    .put(protect, authorize('staff', 'manager'), updateClient)
    .delete(protect, authorize('manager'), deleteClient);

module.exports = router;


