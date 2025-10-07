const express = require('express');
const {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  addServiceToProperty,
  updateServiceStatus
} = require('../controllers/properties');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router
  .route('/')
  .get(protect, getProperties)
  .post(protect, authorize('staff', 'manager'), createProperty);

router
  .route('/:id')
  .get(protect, getProperty)
  .put(protect, authorize('staff', 'manager'), updateProperty)
  .delete(protect, authorize('manager'), deleteProperty);

// Additional services
router
  .route('/:id/services')
  .post(protect, addServiceToProperty);

router
  .route('/:propertyId/services/:serviceId')
  .put(protect, authorize('manager', 'admin'), updateServiceStatus);

module.exports = router;
