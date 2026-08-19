const JOI = require('joi')
// Status Code
const { StatusCodes } = require('http-status-codes')
const { BAD_REQUEST, INTERNAL_SERVER_ERROR } = StatusCodes

const joiValidation = {

  adminSignUpValidation: async (req, res, next) => {
    try {
      const schema = JOI.object().keys({
        name: JOI.string().required().trim(),
        password: JOI.string().required(),
        email: JOI.string().email().required(),
        profileImg: JOI.string(),
        role: JOI.string()
      })
      const { error } = schema.validate(req.body)
      if (error) {
        res.status(BAD_REQUEST).json({
          status: false,
          messages: `${error.details[0].context.key} is required`
        })
      } else {
        next()
      };
    } catch (error) {
      console.log('error: ', error)
      res.status(INTERNAL_SERVER_ERROR).json({
        status: false,
        messages: error
      })
    };
  }
}

module.exports = joiValidation
