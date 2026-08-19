const mongoose = require('mongoose')

const feedbackSchema = new mongoose.Schema({
  feedbackText: { type: String },
  appVersion: { type: String },
  versionCode: { type: String },
  deviceId: { type: String },
  country: { type: String },
  fcmToken: { type: String },
  sdkVersion: { type: String },
  feedbackImages: [{ type: String }],
  deviceVersion: { type: String },
  deviceName: { type: String },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'feedbackcategories' },
  subCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'feedbacksubcategories' },
}, { timestamps: true, versionKey: false })

const FeedbackModel = mongoose.model('feedbacks', feedbackSchema)

module.exports = FeedbackModel
