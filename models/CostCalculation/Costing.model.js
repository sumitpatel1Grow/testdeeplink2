const mongoose = require('mongoose')

const Costing = new mongoose.Schema({
    date: { type: Date, required: true },
    costUtilized: { type: String, required: true }
}, { timestamps: true, versionKey: false })

const CostingModel = mongoose.model('costing', Costing)

module.exports = CostingModel
