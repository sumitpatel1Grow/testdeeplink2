const mongoose = require('mongoose')
const aiConfigSchema = new mongoose.Schema(
  {
    title: {
      type: String
    },
    description: {
      type: String
    }
  },
  { timestamps: true, versionKey: false }
)

const aiConfigModel = mongoose.model('aiconfig', aiConfigSchema)

module.exports = aiConfigModel
