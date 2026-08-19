const mongoose = require('mongoose')

const StoreSchema = new mongoose.Schema({
    storePreview: { type: String },
    storeName: { type: String },
    isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false })

const storeModel = mongoose.model('store', StoreSchema)

module.exports = storeModel