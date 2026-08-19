const mongoose = require('mongoose')

const styleSchema = new mongoose.Schema({
  styleName: { type: String },
  style: { type: String },
  stylePreview: { type: String },
  userHit: { type: Number, default: 0 },
  priority: { type: Number, default: 0 },
  viewType: { type: String },
  isActive: { type: Boolean, default: true },
  isTop: { type: Boolean, default: false },
  isPremium: { type: Boolean, default: false },
  isLatest: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' },
  updateBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' }
}, { timestamps: true, versionKey: false })

const styleModel = mongoose.model('style', styleSchema)

module.exports = styleModel
