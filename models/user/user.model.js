const mongoose = require('mongoose')

const usersSchema = new mongoose.Schema({
    appName: { type: String, required: true },
    appVersion: { type: String, required: true },
    sdkVersion: { type: String },
    deviceVersion: { type: String, required: true },
    appLanguage: { type: String },
    timeZone: { type: String },
    entryDate: { type: String },
    device: { type: String },
    deviceId: { type: String, required: true },
    deviceType: { type: String },
    deviceRoot: { type: Boolean },
    deviceDetail: { type: String },
    isDeleted: { type: Boolean, default: false },
    fcmToken: { type: String },
    country: { type: String },
    feedbackFileUploadedDate: { type: Date },
    userFeedbackDecryptedJson: { type: String, default: '' },
    userFeedbackEncryptedJson: { type: String, default: '' }
}, { timestamps: true, versionKey: false })

usersSchema.index({ deviceId: 1 }, { unique: true })
const usersModel = mongoose.model('users', usersSchema)

module.exports = usersModel
