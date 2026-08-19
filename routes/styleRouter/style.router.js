const express = require('express')
const styleController = require('../../controllers/style/styleControllers')
const router = express.Router()

// Style
router.post('/getStyle', styleController.getStyle)

module.exports = router
