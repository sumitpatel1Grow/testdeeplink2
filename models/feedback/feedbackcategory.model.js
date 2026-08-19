const mongoose = require('mongoose')

const feedbackCategorySchema = new mongoose.Schema({
  name: { type: String },
  isActive: { type: Boolean, default: false },
  priority: { type: Number }
}, { timestamps: true, versionKey: false })

feedbackCategorySchema.index({ isActive: 1, priority: 1 })

const FeedbackCategoryModel = mongoose.models.feedbackcategories || mongoose.model('feedbackcategories', feedbackCategorySchema)

module.exports = FeedbackCategoryModel
