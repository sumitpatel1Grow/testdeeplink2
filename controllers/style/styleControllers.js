// Status Code
const styleModel = require('../../models/style/style.model')
const { commonQuery } = require('../../helper/helper')

const styleController = {
  getStyle: async (req, res) => {
    try {
      const { page = 1, perPage = 10, search, sortName, sortType } = req.query
      const pageNumber = Number(page)
      const perPageNumber = Number(perPage)

      const sortFilter = {
        isTop: -1,
        ...(sortName ? { [sortName]: sortType === 'true' ? 1 : -1 } : { priority: 1 })
      }

      // Ensure only active styles are fetched
      const searchFilter = {
        isActive: true, // Enforcing isActive: true
        ...(search ? { styleName: { $regex: search, $options: 'i' } } : {})
      }

      // Fetch data
      const getTheme = await commonQuery(
        styleModel, 'find', searchFilter, sortFilter, '', null, pageNumber, perPageNumber
      )

      // Count total documents
      const themeCount = await styleModel.countDocuments(searchFilter)

      // Response handling
      if (getTheme.status) {
        res.status(200).json({
          status: true,
          message: 'dataFound',
          data: getTheme.data,
          currentPage: pageNumber,
          perPage: perPageNumber,
          totalPage: Math.ceil(themeCount / perPageNumber) || 0
        })
      } else {
        res.status(400).json({ status: false, message: 'badRequest' })
      }
    } catch (error) {
      res.status(500).json({
        status: false,
        message: error?.message || 'Internal Server Error'
      })
    }
  }
}

module.exports = styleController
