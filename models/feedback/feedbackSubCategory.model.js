const mongoose = require('mongoose')

const feedbackSubcategorySchema = new mongoose.Schema({
  name: { type: String },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'feedbacksubcategories' },
  categoryName: { type: String },
  priority: { type: Number },
  isActive: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false })

feedbackSubcategorySchema.index({ isActive: 1, categoryId: 1, priority: 1 })

const FeedbackSubCategoryModel = mongoose.model('feedbacksubcategories', feedbackSubcategorySchema)

module.exports = FeedbackSubCategoryModel
