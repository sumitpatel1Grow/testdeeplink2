// Status Code
const surpriseMeModel = require('../../models/surpriseMe/surpriseMe.model')

const surpriseMeController = {

  getSurpriseMe: async (req, res) => {
    try {
      const [randomData] = await surpriseMeModel.aggregate([
        { $match: { isActive: true } },
        { $sample: { size: 1 } },
        { $project: { prompt: 1 } }
      ])

      if (!randomData) {
        return res.status(404).json({
          status: false,
          message: 'No active data found'
        })
      }

      res.status(200).json({
        status: true,
        message: 'dataFound',
        data: randomData
      })
    } catch (error) {
      res.status(500).json({
        status: false,
        message: error.message
      })
    }
  }
}
module.exports = surpriseMeController
