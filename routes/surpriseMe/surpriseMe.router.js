const express = require('express')
const router = express.Router()

// Middleware
const { getSurpriseMe } = require('../../controllers/surpriseMe/surpriseMe.controllers')

// Style
router.get('/getSurpriseMe', getSurpriseMe)

module.exports = router
