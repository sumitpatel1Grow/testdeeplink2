const mongoose = require('mongoose')

const analysis = new mongoose.Schema({
    inputToken: {
        type: Number,
    },
    outputToken: {
        type: Number,
    }
}, { timestamps: true, versionKey: false })
const analysisModel = mongoose.model('analysis', analysis)

module.exports = analysisModel

