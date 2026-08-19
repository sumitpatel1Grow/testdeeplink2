const express = require('express')
const { textToImage, promptGenerator } = require('../../controllers/aiapi/aiapi.controller')
const router = express.Router()

router.post('/textToImage', textToImage)
router.post('/promptGenerator', promptGenerator)

module.exports = router
