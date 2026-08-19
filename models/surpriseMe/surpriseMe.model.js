const mongoose = require('mongoose')

const surpriseMe = new mongoose.Schema({
  prompt: { type: String },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' },
  updateBy: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' }
}, { timestamps: true, versionKey: false })

const surpriseMeModel = mongoose.model('surpriseMe', surpriseMe)

module.exports = surpriseMeModel
