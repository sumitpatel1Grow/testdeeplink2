const mongoose = require('mongoose')

const setting = new mongoose.Schema({
    title: { type: String },
    description: { type: String },
}, { timestamps: true, versionKey: false })

const settingModel = mongoose.model('setting', setting)

module.exports = settingModel
