// Helper Object
const { commonQuery, messages } = require('../../../helper/helper')
// Status Code
const { StatusCodes } = require('http-status-codes')
const { OK, BAD_REQUEST, INTERNAL_SERVER_ERROR } = StatusCodes
const surpriseMeModel = require('../../../models/surpriseMe/surpriseMe.model')
const { dataUpdateError, dataUpdateSuccessful, dataNotDelete, dataDeleteSuccessful } = messages
const fs = require('fs').promises

const surpriseMeController = {
  addSurpriseMe: async (req, res) => {
    try {
      const { file } = req

      // Validate if the file is provided
      if (!file) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: 'No JSON file provided.'
        })
      }

      // Read the JSON file content
      let fileContent
      if (file.buffer) {
        fileContent = file.buffer.toString('utf-8') // Works with memory storage
      } else if (file.path) {
        // Fallback if using disk storage (not recommended for JSON)
        fileContent = await fs.readFile(file.path, 'utf-8')
      } else {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: 'Invalid upload: missing buffer/path'
        })
      }

      let parsedData
      try {
        parsedData = JSON.parse(fileContent)
      } catch (error) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: 'Invalid JSON file format.'
        })
      }

      // Extract prompts
      const { prompts } = parsedData
      if (!Array.isArray(prompts) || prompts.length === 0) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: 'Invalid or empty prompts array in the JSON file.'
        })
      }

      // Prepare prompt documents for insertion
      const promptDocuments = prompts.map((item) => {
        return {
          prompt: item.prompt // Fixing key name from "prompts" to "prompt"

        }
      })

      // Insert into MongoDB
      const addedPrompts = await surpriseMeModel.insertMany(promptDocuments)

      return res.status(OK).json({
        status: true,
        message: 'Prompts added successfully.',
        data: addedPrompts
      })
    } catch (error) {
      console.error('Error in addSurpriseMe:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  },
  updateSurpriseMe: async (req, res) => {
    try {
      const { user, query: { id }, body } = req

      // Destructure request body
      const { prompt, isActive } = body

      // Prepare input object
      const input = { prompt, updatedBy: user.id, isActive }

      const updateSurpriseMe = await commonQuery(surpriseMeModel, 'findOneAndUpdate', { _id: id }, input)

      if (!updateSurpriseMe.status) {
        return res.status(BAD_REQUEST).json({ status: false, message: dataUpdateError })
      }


      return res.status(OK).json({ status: true, message: dataUpdateSuccessful })
    } catch (error) {
      console.error('Error in updateSurpriseMe:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({ status: false, message: error.message })
    }
  },
  deleteSurpriseMe: async (req, res) => {
    try {
      const { id } = req.query

      // Perform delete operation and fetch SurpriseMe data in parallel
      const [deleteSurpriseMe] = await Promise.all([
        commonQuery(surpriseMeModel, 'findOneAndDelete', { _id: id })
      ])

      if (!deleteSurpriseMe?.status) {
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
      console.error('Error in deleteSurpriseMe:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  },
  deleteAllSurpriseMe: async (req, res) => {
    try {
      const { id } = req.body
      const { user } = req

      // Fetch SurpriseMe and delete them in parallel
      const [SurpriseMe, deleteResult] = await Promise.all([
        commonQuery(surpriseMeModel, 'find', { _id: { $in: id } }),
        surpriseMeModel.deleteMany({ _id: { $in: id } })
      ])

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
      console.error('Error in deleteAllSurpriseMe:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  },
  getSurpriseMe: async (req, res) => {
    try {
      const { page = 1, perPage = 10, search, sortName, sortType } = req.query
      const { isActive } = req.body

      const sortFilter = sortName ? { [sortName]: sortType === 'true' ? 1 : -1 } : { priority: 1 }

      const filterObject = {}
      if (isActive === true || isActive === false) {
        filterObject.isActive = isActive
      }

      const searchAndFilterObject = search
        ? { $and: [{ prompt: { $regex: search, $options: 'i' } }, filterObject] }
        : filterObject

      const [getSurpriseMe, surpriseMeCount] = await Promise.all([
        commonQuery(surpriseMeModel, 'find', searchAndFilterObject, sortFilter, '', null, page, perPage),
        surpriseMeModel.aggregate([{ $match: searchAndFilterObject }, { $count: 'count' }])
      ])

      if (getSurpriseMe.status) {
        res.status(OK).json({
          status: true,
          message: 'dataFound',
          data: getSurpriseMe.data,
          currentPage: Number(page),
          perPage: Number(perPage),
          totalPage: surpriseMeCount[0]?.count ? Math.ceil(surpriseMeCount[0].count / perPage) : 0
        })
      } else {
        res.status(BAD_REQUEST).json({
          status: false,
          message: 'badRequest'
        })
      }
    } catch (error) {
      res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  }
}

module.exports = surpriseMeController
