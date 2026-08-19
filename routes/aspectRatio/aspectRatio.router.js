const express = require('express')
const router = express.Router()

// Middleware
const { getAspectRatio } = require('../../controllers/aspectRatio/aspectRatio.controller')

// Style
router.get('/getAspectRatio', getAspectRatio)

module.exports = router
