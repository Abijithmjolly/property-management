const mongoose = require('mongoose');

const invoiceItemSchema = new mongoose.Schema({
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['base', 'additional', 'utility', 'rent', 'other'], default: 'other' },
    referenceTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' }
});

const invoiceSchema = new mongoose.Schema({
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    periodMonth: { type: Number, min: 1, max: 12, required: true },
    periodYear: { type: Number, required: true },
    items: [invoiceItemSchema],
    subtotal: { type: Number, default: 0 },
    taxes: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'sent', 'paid', 'failed'], default: 'draft' },
    currency: { type: String, default: 'USD' },
    paymentProvider: { type: String, enum: ['stripe', 'razorpay', 'none'], default: 'none' },
    providerInvoiceId: { type: String },
    notes: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

invoiceSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    this.subtotal = this.items.reduce((sum, it) => sum + (it.amount || 0), 0);
    this.total = this.subtotal + (this.taxes || 0);
    next();
});

invoiceSchema.index({ client: 1, periodYear: 1, periodMonth: 1, property: 1 }, { unique: true });

module.exports = mongoose.model('Invoice', invoiceSchema);


