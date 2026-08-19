// Helper Object
const { commonQuery, messages } = require('../../../helper/helper')
// Status Code
const { StatusCodes } = require('http-status-codes')
const aiConfigModel = require('../../../models/aiconfig/aiconfig.model')
const { OK, BAD_REQUEST, INTERNAL_SERVER_ERROR } = StatusCodes
const { internalServerError, addDataSuccessful, dataUpdateSuccessful, dataNotDelete, dataDeleteSuccessful } = messages

const aiConfigController = {
  addAiConfig: async (req, res) => {
    try {
      const { title, description } = req.body

      // Check for duplicate using `exists` which is faster
      const duplicateExists = await aiConfigModel.exists({ title })

      if (duplicateExists) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: 'API Name Already exists'
        })
      }

      // Create AI Config
      const newAiConfig = await aiConfigModel.create({ title, description })

      return res.status(OK).json({
        status: true,
        message: addDataSuccessful,
        data: newAiConfig
      })
    } catch (error) {
      console.error(error)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message || internalServerError
      })
    }
  },
  updateAiConfig: async (req, res) => {
    try {
      const { id } = req.query
      const { title, description } = req.body

      // Check for duplicate title (exclude current record)
      const duplicateExists = await aiConfigModel.exists({ title, _id: { $ne: id } })
      if (duplicateExists) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: 'API Name Already exists'
        })
      }

      // Perform update and get old data in a single query
      const oldAiConfig = await aiConfigModel.findOneAndUpdate(
        { _id: id },
        { title, description },
        { new: false } // Returns old data before update
      ).lean() // Convert document to plain JS object

      if (!oldAiConfig) {
        return res.status(400).json({
          status: false,
          message: 'Record not found'
        })
      }

      // Get updated document (since `findOneAndUpdate` with `{ new: false }` returns old data)
      const updatedAiConfig = await aiConfigModel.findById(id).lean()

      return res.status(OK).json({
        status: true,
        message: dataUpdateSuccessful,
        data: updatedAiConfig
      })
    } catch (error) {
      console.error('Update AI Config Error:', error)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message || internalServerError
      })
    }
  },
  deleteAiConfig: async (req, res) => {
    try {
      const { id } = req.query

      // Perform delete operation and fetch aiConfig data in parallel
      const [deleteAiConfig] = await Promise.all([
        commonQuery(aiConfigModel, 'findOneAndDelete', { _id: id }),
        commonQuery(aiConfigModel, 'findOne', { _id: id })
      ])

      if (!deleteAiConfig?.status) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: dataNotDelete
        })
      }

      return res.status(OK).json({
        status: true,
        message: dataDeleteSuccessful
      })
    } catch (error) {
      console.error('Error in deleteAiConfig:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  },
  getAiConfig: async (req, res) => {
    try {
      const page = Number(req.query.page) || 1
      const perPage = Number(req.query.perPage) || 10
      const skip = (page - 1) * perPage

      // Fetch data and total count in parallel
      const [assetData, totalCount] = await Promise.all([
        aiConfigModel.find().sort({ createdAt: -1 }).skip(skip).limit(perPage).lean(),
        aiConfigModel.countDocuments()
      ])
      if (!assetData.length) {
        return res.status(400).json({
          status: false,
          message: 'Data not found'
        })
      }
      return res.status(OK).json({
        status: true,
        message: 'Data found',
        data: assetData,
        currentPage: page,
        perPage: perPage,
        totalPage: Math.ceil(totalCount / perPage),
        totalCount: totalCount
      })
    } catch (error) {
      console.error('Get AI Config Error:', error)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message || 'Internal Server Error'
      })
    }
  },
  deleteAllAiConfig: async (req, res) => {
    try {
      const { id } = req.body

      // Fetch aiConfigs and delete them in parallel
      const deleteResult = await aiConfigModel.deleteMany({ _id: { $in: id } })

      // If the deletion was successful
      if (deleteResult?.acknowledged) {
        return res.status(OK).json({
          status: true,
          message: dataDeleteSuccessful
        })
      }

      // If deletion wasn't acknowledged
      return res.status(BAD_REQUEST).json({
        status: false,
        message: dataNotDelete
      })
    } catch (error) {
      console.error('Error in deleteAllAiConfig:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  }
}

module.exports = aiConfigController