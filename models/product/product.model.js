const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
  productName: { type: String },
  description: { type: String },
  productImages: [{ type: String }],
  productCategory: { type: String },
  productBarCode: { type: String },
  productURL: { type: String },
  userHits: { type: Number, default: 0 },
  tokenUsed: { type: Number },
  queueTime: {
    type: Number
  },
  promptToken: {
    type: Number,
    default: 0
  },
  promptTime: {
    type: Number
  },
  completionTime: {
    type: Number
  },
  completionTokens: {
    type: Number,
    default: 0
  },
  totalToken: {
    type: Number,
    default: 0
  },
  totalTime: {
    type: Number
  },
  users: [{
    deviceId: { type: String },
    country: { type: String }
  }]
}, { timestamps: true, versionKey: false })


productSchema.index({ productURL: 1 })
productSchema.index({ 'users.country': 1 })
productSchema.index({ 'users.0': 1 })

productSchema.index({
  productURL: 1,
  'users.country': 1
})

const productModel = mongoose.model('product', productSchema)
module.exports = productModel
