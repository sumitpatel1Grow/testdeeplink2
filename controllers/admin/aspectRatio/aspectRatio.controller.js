const path = require('path')
// Helper Object
const { removeFile, commonQuery, replaceSpacesInFileName, messages } = require('../../../helper/helper')
// Status Code
const { StatusCodes } = require('http-status-codes')
const { OK, BAD_REQUEST, INTERNAL_SERVER_ERROR } = StatusCodes
const { BASE_URL } = require('../../../config')
const aspectRatioModel = require('../../../models/aspectRatio/aspectRatio.model')
const { internalServerError, addDataError, addDataSuccessful, dataUpdateError, dataUpdateSuccessful, dataNotDelete, dataDeleteSuccessful } = messages

const aspectRatioController = {
  addAspectRatio: async (req, res) => {
    try {
      const { file, body } = req
      const { aspectRatioName, aspectRatioValue, isActive, isTop, isLatest, viewType, isPremium } = body
      // Fetch the highest priority and set the next priority
      const highestPriority = await aspectRatioModel.findOne().sort({ priority: -1 }).select('priority').lean()
      const priority = (highestPriority?.priority || 0) + 1

      const input = {
        aspectRatioName,
        aspectRatioValue,
        isActive,
        isTop,
        isLatest,
        viewType,
        isPremium,
        priority
      }

      if (file?.filename) {
        const replacedFilename = replaceSpacesInFileName(file.filename)
        input.aspectRatioPreview = `${BASE_URL}/aspectRatioPreview/${replacedFilename}`
      }

      const addAspectRatios = await commonQuery(aspectRatioModel, 'create', input)
      if (!addAspectRatios?.status || !addAspectRatios?.data) {
        return res.status(BAD_REQUEST).json({ status: false, message: addDataError })
      }

      return res.status(OK).json({
        status: true,
        message: addDataSuccessful,
        data: addAspectRatios.data
      })
    } catch (error) {
      console.error('Error in addAspectRatios:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({ status: false, message: internalServerError })
    }
  },
  updateAspectRatio: async (req, res) => {
    try {
      const { file, query: { id }, body } = req
      const { aspectRatioName, aspectRatioValue, aspectRatioPreview, isActive, isPremium, isTop, isLatest, viewType } = body

      const input = { aspectRatioName, aspectRatioValue, aspectRatioPreview, isActive, isPremium, isTop, isLatest, viewType }

      // Handle aspectRatioPreview file processing (if available)
      if (file?.filename) {
        const replacedFilename = replaceSpacesInFileName(file.filename)
        input.aspectRatioPreview = `${BASE_URL}/aspectRatioPreview/${replacedFilename}`
      }

      const updateAspectRatio = await commonQuery(aspectRatioModel, 'findOneAndUpdate', { _id: id }, input)

      if (!updateAspectRatio.status) {
        return res.status(BAD_REQUEST).json({ status: false, message: dataUpdateError })
      }

      return res.status(OK).json({ status: true, message: dataUpdateSuccessful })
    } catch (error) {
      console.error('Error in updateAspectRatio:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({ status: false, message: error.message })
    }
  },
  deleteAspectRatio: async (req, res) => {
    try {
      const { id } = req.query

      // Perform delete operation and fetch aspectRatio data in parallel
      const [deleteAspectRatio, aspectRatio] = await Promise.all([
        commonQuery(aspectRatioModel, 'findOneAndDelete', { _id: id }),
        commonQuery(aspectRatioModel, 'findOne', { _id: id })
      ])

      if (!deleteAspectRatio?.status) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: dataNotDelete
        })
      }

      // Utility function to handle file deletion
      const deleteFileIfExists = (filePath) => {
        if (filePath) {
          const fileName = filePath.split('/').pop()
          removeFile(path.join(__dirname, `/../../../public/aspectRatioPreview/${fileName}`))
        }
      }

      // Delete aspectRatio preview file if exists (from both deleted aspectRatio and current aspectRatio)
      deleteFileIfExists(deleteAspectRatio.data?.aspectRatioPreview)
      deleteFileIfExists(aspectRatio?.data?.aspectRatioPreview)

      return res.status(OK).json({
        status: true,
        message: dataDeleteSuccessful
      })
    } catch (error) {
      console.error('Error in deleteAspectRatio:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  },
  deleteAllAspectRatio: async (req, res) => {
    try {
      const { id } = req.body

      // Delete all aspectRatios
      const deleteResult = await aspectRatioModel.deleteMany({ _id: { $in: id } })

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
      console.error('Error in deleteAllAspectRatio:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  },
  getAspectRatio: async (req, res) => {
    try {
      const { page = 1, perPage = 10, search, sortName, sortType } = req.query
      const { isActive, isPremium } = req.body

      // Sorting logic
      const sortFilter = sortName ? { [sortName]: sortType === 'true' ? 1 : -1 } : { priority: -1 }

      // Filtering logic (should be an object, not an array)
      const filterObject = {}
      if (isActive === true || isActive === false) {
        filterObject.isActive = isActive
      }
      if (isPremium === true || isPremium === false) {
        filterObject.isPremium = isPremium
      }

      // Search & Filter Combination
      const searchFilter = search ? { aspectRatioName: { $regex: search, $options: 'i' } } : {}
      const finalFilter = search ? { $and: [searchFilter, filterObject] } : filterObject

      // Fetch data
      const [getTheme, themeCount] = await Promise.all([
        commonQuery(aspectRatioModel, 'find', finalFilter, sortFilter, '', null, page, perPage),
        aspectRatioModel.aggregate([{ $match: finalFilter }, { $count: 'count' }])
      ])

      // Response handling
      if (getTheme.status) {
        res.status(OK).json({
          status: true,
          message: 'dataFound',
          data: getTheme.data,
          currentPage: Number(page),
          perPage: Number(perPage),
          totalPage: themeCount.length > 0 ? Math.ceil(themeCount[0].count / perPage) : 0
        })
      } else {
        res.status(BAD_REQUEST).json({ status: false, message: 'badRequest' })
      }
    } catch (error) {
      console.log('error: ', error)
      res.status(INTERNAL_SERVER_ERROR).json({ status: false, message: error.message })
    }
  },
  updateAspectRatioPriority: async (req, res) => {
    try {
      const { updates } = req.body

      // Validate input - check if updates array is provided and not empty
      if (!Array.isArray(updates) || updates.length === 0) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: 'Invalid input: updates array is required'
        })
      }

      // Construct update operations for bulkWrite
      const updateOperations = updates.map(({ _id, priority }) => ({
        updateOne: {
          filter: { _id },
          update: { $set: { priority } }
        }
      }))

      // Perform the bulk write operation
      const { modifiedCount } = await aspectRatioModel.bulkWrite(updateOperations)

      // Respond based on the number of modified documents
      if (modifiedCount > 0) {
        return res.status(OK).json({
          status: true,
          message: dataUpdateSuccessful
        })
      }

      // If no documents were modified
      return res.status(BAD_REQUEST).json({
        status: false,
        message: dataUpdateError
      })
    } catch (error) {
      console.error('Error updating aspectRatio priorities:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error?.message || internalServerError
      })
    }
  }
}

module.exports = aspectRatioController