const mongoose = require('mongoose')

const aspectRatioSchema = new mongoose.Schema({
  aspectRatioName: { type: String },
  aspectRatioValue: { type: String },
  aspectRatioPreview: { type: String },
  priority: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  isPremium: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' },
  updateBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' }
}, { timestamps: true, versionKey: false })

const aspectRatioModel = mongoose.model('aspectratio', aspectRatioSchema)

module.exports = aspectRatioModel
