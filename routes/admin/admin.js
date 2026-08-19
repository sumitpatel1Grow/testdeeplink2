const express = require('express')
const upload = require('../../helper/uploadsFiles')
const { tokenAuthentication } = require('../../middlewares/tokenAuthentication')

const { addAiConfig, getAiConfig, updateAiConfig, deleteAiConfig, deleteAllAiConfig } = require('../../controllers/admin/aiConfig/aiConfig.controller')
const { addSurpriseMe, updateSurpriseMe, deleteSurpriseMe, deleteAllSurpriseMe, getSurpriseMe } = require('../../controllers/admin/surpriseMe/surpriseMe.controller')
const { addStyle, getStyle, updateStyle, deleteStyle, deleteAllStyle, updateStylePriority } = require('../../controllers/admin/style/style.controller')
const { addAspectRatio, getAspectRatio, updateAspectRatio, deleteAspectRatio, deleteAllAspectRatio, updateAspectRatioPriority } = require('../../controllers/admin/aspectRatio/aspectRatio.controller')
const router = express.Router()

// Aspect Ratio
router.post('/aspectRatio/addAspectRatio', tokenAuthentication, upload.single('aspectRatioPreview'), addAspectRatio)
router.post('/aspectRatio/getAspectRatio', tokenAuthentication, getAspectRatio)
router.patch('/aspectRatio/updateAspectRatio', tokenAuthentication, upload.single('aspectRatioPreview'), updateAspectRatio)
router.delete('/aspectRatio/deleteAspectRatio', tokenAuthentication, deleteAspectRatio)
router.post('/aspectRatio/deleteAllAspectRatio', tokenAuthentication, deleteAllAspectRatio)
router.post('/aspectRatio/updateAspectRatioPriority', tokenAuthentication, updateAspectRatioPriority)

// Style
router.post('/style/addStyle', tokenAuthentication, upload.single('stylePreview'), addStyle)
router.post('/style/getStyle', tokenAuthentication, getStyle)
router.patch('/style/updateStyle', tokenAuthentication, upload.single('stylePreview'), updateStyle)
router.delete('/style/deleteStyle', tokenAuthentication, deleteStyle)
router.post('/style/deleteAllStyle', tokenAuthentication, deleteAllStyle)
router.patch('/style/updateStylePriority', tokenAuthentication, updateStylePriority)

//AiApi 
router.post('/aiApi/addAiApi', tokenAuthentication, addAiConfig)
router.post('/aiApi/getAiApi', tokenAuthentication, getAiConfig)
router.patch('/aiApi/updateAiApi', tokenAuthentication, updateAiConfig)
router.delete('/aiApi/deleteAiApi', tokenAuthentication, deleteAiConfig)
router.post('/aiApi/deleteAllAiApi', tokenAuthentication, deleteAllAiConfig)

//SurpriseMe 
router.post('/surpriseMe/addSurpriseMe', tokenAuthentication, upload.single('surpriseMeJson'), addSurpriseMe)
router.post('/surpriseMe/getSurpriseMe', tokenAuthentication, getSurpriseMe)
router.patch('/surpriseMe/updateSurpriseMe', tokenAuthentication, upload.single('surpriseMeJson'), updateSurpriseMe)
router.delete('/surpriseMe/deleteSurpriseMe', tokenAuthentication, deleteSurpriseMe)
router.post('/surpriseMe/deleteAllSurpriseMe', tokenAuthentication, deleteAllSurpriseMe)


module.exports = router
