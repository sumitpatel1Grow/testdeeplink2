const mongoose = require('mongoose')

const dailyLimit = new mongoose.Schema({
    date: { type: Date, required: true },
    remainingRequest: { type: Number },
    totalRequest: { type: Number },
    remainingTokenRequest: { type: Number },
    totalTokenRequest: { type: Number }
}, { timestamps: true, versionKey: false })

const dailyLimitModel = mongoose.model('daily_limit', dailyLimit)

module.exports = dailyLimitModel
