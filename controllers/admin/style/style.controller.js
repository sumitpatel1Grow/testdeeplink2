const path = require('path')
// Helper Object
const { removeFile, commonQuery, replaceSpacesInFileName, messages } = require('../../../helper/helper')
// Status Code
const { StatusCodes } = require('http-status-codes')
const { OK, BAD_REQUEST, INTERNAL_SERVER_ERROR } = StatusCodes
const { BASE_URL } = require('../../../config')
const styleModel = require('../../../models/style/style.model')
const { internalServerError, addDataError, addDataSuccessful, dataUpdateError, dataUpdateSuccessful, dataNotDelete, dataDeleteSuccessful } = messages

const styleController = {
  addStyle: async (req, res) => {
    try {
      const { file, body } = req
      const { styleName, style, isActive, isTop, isLatest, viewType, isPremium } = body

      const highestPriority = await styleModel.findOne().sort({ priority: 1 }).select('priority').lean()
      const newPriority = highestPriority > 0 ? highestPriority.priority - 1 : 1

      const input = {
        styleName,
        style,
        isActive,
        isPremium,
        isTop,
        isLatest,
        viewType,
        priority: newPriority
      }

      if (file?.filename) {
        const replacedFilename = replaceSpacesInFileName(file.filename)
        input.stylePreview = `${BASE_URL}/stylePreview/${replacedFilename}`
      }
      const addStyle = await commonQuery(styleModel, 'create', input)
      if (!addStyle?.status || !addStyle?.data) {
        return res.status(BAD_REQUEST).json({ status: false, message: addDataError })
      }


      return res.status(OK).json({
        status: true,
        message: addDataSuccessful,
        data: addStyle.data
      })
    } catch (error) {
      console.error('Error in addStyle:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({ status: false, message: internalServerError })
    }
  },
  updateStyle: async (req, res) => {
    try {
      const { file, query: { id }, body } = req

      // Validate ID parameter
      if (!id || typeof id !== 'string' || id.length !== 24) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: 'Invalid ID parameter'
        })
      }

      // Destructure request body
      const { styleName, style, stylePreview, isActive, isTop, isLatest, viewType, isPremium } = body

      // Prepare input object
      const input = { styleName, style, stylePreview, isActive, isTop, isLatest, viewType, isPremium }

      // Handle stylePreview file processing (if available)
      if (file?.filename) {
        const replacedFilename = replaceSpacesInFileName(file.filename)
        input.stylePreview = `${BASE_URL}/stylePreview/${replacedFilename}`
      }

      const updateStyle = await commonQuery(styleModel, 'findOneAndUpdate', { _id: id }, input)
      const oldStyle = await commonQuery(styleModel, 'findOne', { _id: id }, {}, '-updatedAt -createdAt -updatedBy -createdBy')

      if (!updateStyle.status) {
        return res.status(BAD_REQUEST).json({ status: false, message: dataUpdateError })
      }


      return res.status(OK).json({ status: true, message: dataUpdateSuccessful })
    } catch (error) {
      console.error('Error in updateStyle:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({ status: false, message: error.message })
    }
  },
  deleteStyle: async (req, res) => {
    try {
      const { id } = req.query
      const user = req.user

      // Perform delete operation and fetch style data in parallel
      const [deleteStyle, style] = await Promise.all([
        commonQuery(styleModel, 'findOneAndDelete', { _id: id }),
        commonQuery(styleModel, 'findOne', { _id: id })
      ])

      if (!deleteStyle?.status) {
        return res.status(BAD_REQUEST).json({
          status: false,
          message: dataNotDelete
        })
      }

      // Utility function to handle file deletion
      const deleteFileIfExists = (filePath) => {
        if (filePath) {
          const fileName = filePath.split('/').pop()
          removeFile(path.join(__dirname, `/../../../public/stylePreview/${fileName}`))
        }
      }

      // Delete style preview file if exists (from both deleted style and current style)
      deleteFileIfExists(deleteStyle.data?.stylePreview)
      deleteFileIfExists(style?.data?.stylePreview)


      return res.status(OK).json({
        status: true,
        message: dataDeleteSuccessful
      })
    } catch (error) {
      console.error('Error in deleteStyle:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  },
  deleteAllStyle: async (req, res) => {
    try {
      const { id } = req.body
      const { user } = req

      // Fetch styles and delete them in parallel
      const [styles, deleteResult] = await Promise.all([
        commonQuery(styleModel, 'find', { _id: { $in: id } }),
        styleModel.deleteMany({ _id: { $in: id } })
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
      console.error('Error in deleteAllStyle:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error.message
      })
    }
  },
  getStyle: async (req, res) => {
    try {
      const { page = 1, perPage = 10, search, sortName, sortType } = req.query
      const { isActive, isPremium, isTop, isLatest } = req.body
      // Sorting logic
      const sortFilter = sortName ? { [sortName]: sortType === 'true' ? 1 : -1 } : { priority: 1 }

      // Filtering logic
      const filterObject = {}
      if (isActive === true || isActive === false) {
        filterObject.isActive = isActive
      }
      if (isPremium === true || isPremium === false) {
        filterObject.isPremium = isPremium
      }
      if (isTop === true || isTop === false) {
        filterObject.isTop = isTop
      }
      if (isLatest === true || isLatest === false) {
        filterObject.isLatest = isLatest
      }
      // Search & Filter Combination
      const searchAndFilterObject = search
        ? { $and: [{ styleName: { $regex: search, $options: 'i' } }, filterObject] }
        : filterObject

      // Fetch data and count in parallel
      const [getTheme, themeCount] = await Promise.all([
        commonQuery(styleModel, 'find', searchAndFilterObject, sortFilter, '', null, page, perPage),
        styleModel.aggregate([{ $match: searchAndFilterObject }, { $count: 'count' }])
      ])

      // Response handling
      if (getTheme.status) {
        res.status(OK).json({
          status: true,
          message: 'dataFound',
          data: getTheme.data,
          currentPage: Number(page),
          perPage: Number(perPage),
          totalPage: themeCount[0]?.count ? Math.ceil(themeCount[0].count / perPage) : 0
        })
      } else {
        res.status(BAD_REQUEST).json({ status: false, message: 'badRequest' })
      }
    } catch (error) {
      res.status(INTERNAL_SERVER_ERROR).json({ status: false, message: error.message })
    }
  },
  updateStylePriority: async (req, res) => {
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
      const { modifiedCount } = await styleModel.bulkWrite(updateOperations)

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
      console.error('Error updating style priorities:', error.message)
      return res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        message: error?.message || internalServerError
      })
    }
  },
  getStyleDropdown: async (req, res) => {
    try {
      // Fetch data and count in parallel
      const getTheme = await commonQuery(styleModel, 'find', { isActive: true })
      // Response handling
      if (getTheme.status) {
        res.status(OK).json({
          status: true,
          message: 'dataFound',
          data: getTheme.data
        })
      } else {
        res.status(BAD_REQUEST).json({ status: false, message: 'badRequest' })
      }
    } catch (error) {
      res.status(INTERNAL_SERVER_ERROR).json({ status: false, message: error.message })
    }
  }
}

module.exports = styleController
