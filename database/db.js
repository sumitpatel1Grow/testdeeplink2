const mongoose = require('mongoose')
const { MONGODB_URL } = require('../config')

const databaseConnection = () => {
  mongoose.connect(MONGODB_URL, {
  }).then(() => {
    console.log('Database Connected Successfully')
  }).catch((error) => {
    console.log(error)
  })
}

module.exports = databaseConnection
