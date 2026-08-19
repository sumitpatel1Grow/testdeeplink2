const { commonQuery } = require('../../helper/helper')
const aspectRatioModel = require('../../models/aspectRatio/aspectRatio.model')

const aspectRatioController = {
  getAspectRatio: async (req, res) => {
    try {
      const getAspectRatioData = await commonQuery(aspectRatioModel, 'find', { isActive: true }, {}, '-priority -createdAt -updatedAt')
      if (getAspectRatioData.data.length <= 0) {
        return res.status(404).json({
          status: false,
          message: 'No data found'
        })
      }
      res.status(200).json({
        status: true,
        messages: 'Data found',
        data: getAspectRatioData.data
      })
    } catch (error) {
      res.status(500).json({
        status: false,
        message: error.message
      })
    }
  }
}

module.exports = aspectRatioController
