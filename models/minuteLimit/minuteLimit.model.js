const mongoose = require('mongoose');

const minuteLimitSchema = new mongoose.Schema({
    dateTime: { type: Date, required: true }, // YYYY-MM-DD HH:MM
    remainingRequest: { type: Number },
    totalRequest: { type: Number },
    remainingTokenRequest: { type: Number },
    totalTokenRequest: { type: Number }
}, { timestamps: true, versionKey: false });

const MinuteLimitModel = mongoose.models.minute_limits || mongoose.model('minute_limits', minuteLimitSchema);

module.exports = MinuteLimitModel;
