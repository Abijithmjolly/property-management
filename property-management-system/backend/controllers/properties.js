const Property = require('../models/Property');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Get all properties
// @route   GET /api/v1/properties
// @access  Private
exports.getProperties = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];

    // Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Property.find(JSON.parse(queryStr)).populate('client', 'name email phone');

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Property.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const properties = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: properties.length,
      pagination,
      data: properties
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single property
// @route   GET /api/v1/properties/:id
// @access  Private
exports.getProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate('client', 'name email phone');

    if (!property) {
      return next(
        new ErrorResponse(`Property not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: property
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new property
// @route   POST /api/v1/properties
// @access  Private
exports.createProperty = async (req, res, next) => {
  try {
    // Expect req.body.client to be a Client id
    const property = await Property.create(req.body);

    res.status(201).json({
      success: true,
      data: property
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update property
// @route   PUT /api/v1/properties/:id
// @access  Private
exports.updateProperty = async (req, res, next) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return next(
        new ErrorResponse(`Property not found with id of ${req.params.id}`, 404)
      );
    }

    // Authorization: staff/manager can update
    if (!['staff', 'manager'].includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User ${req.user.id} is not authorized to update this property`,
          401
        )
      );
    }

    property = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: property
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete property
// @route   DELETE /api/v1/properties/:id
// @access  Private
exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return next(
        new ErrorResponse(`Property not found with id of ${req.params.id}`, 404)
      );
    }

    // Authorization: manager can delete
    if (!['manager'].includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User ${req.user.id} is not authorized to delete this property`,
          401
        )
      );
    }

    await property.remove();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add additional service to property
// @route   POST /api/v1/properties/:id/services
// @access  Private
exports.addServiceToProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return next(
        new ErrorResponse(`Property not found with id of ${req.params.id}`, 404)
      );
    }

    // Add user to req.body
    req.body.requestedBy = req.user.id;

    property.additionalServices.push(req.body);
    await property.save();

    res.status(200).json({
      success: true,
      data: property.additionalServices[property.additionalServices.length - 1]
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update additional service status
// @route   PUT /api/v1/properties/:propertyId/services/:serviceId
// @access  Private
exports.updateServiceStatus = async (req, res, next) => {
  try {
    const { propertyId, serviceId } = req.params;
    const { status } = req.body;

    const property = await Property.findById(propertyId);

    if (!property) {
      return next(
        new ErrorResponse(`Property not found with id of ${propertyId}`, 404)
      );
    }

    // Find the service
    const service = property.additionalServices.id(serviceId);
    if (!service) {
      return next(
        new ErrorResponse(`Service not found with id of ${serviceId}`, 404)
      );
    }

    // Update status
    service.status = status;
    if (status === 'approved') {
      service.approvedBy = req.user.id;
      service.approvedAt = Date.now();
    }

    await property.save();

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};
