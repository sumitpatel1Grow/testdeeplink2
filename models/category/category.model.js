const mongoose = require('mongoose')

const category = new mongoose.Schema({
    category: { type: String },
    priority: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' },
    updateBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' }
}, { timestamps: true, versionKey: false })

const categoryModel = mongoose.model('category', category)

module.exports = categoryModel
