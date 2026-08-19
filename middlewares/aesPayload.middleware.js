const { StatusCodes } = require('http-status-codes')
const { messages } = require('../helper/helper')
const {
  decryptRequestBody,
  encrypt,
  hasIsJsonRequest,
  normalizePayload
} = require('../helper/aesCrypto')

const { BAD_REQUEST } = StatusCodes
const { decryptionError, encryptionError } = messages

function sendEncryptedBody(res, statusCode, body) {
  res.status(statusCode)
  res.set('Content-Type', 'text/plain; charset=utf-8')
  return res.send(encrypt(body))
}

function aesPayloadMiddleware(req, res, next) {
  const rawBody = normalizePayload(req.body)
  const rawQuery = normalizePayload(req.query)

  const usePlainJsonResponse = hasIsJsonRequest(rawBody) || hasIsJsonRequest(rawQuery)

  if (!usePlainJsonResponse) {
    res.json = (body) => {
      try {
        return sendEncryptedBody(res, res.statusCode || 200, body)
      } catch (error) {
        console.error('AES response encryption error:', error)
        return sendEncryptedBody(res, BAD_REQUEST, {
          success: false,
          message: encryptionError
        })
      }
    }
  }

  try {
    req.body = decryptRequestBody(rawBody, { skipIsJsonField: usePlainJsonResponse })
    req.query = decryptRequestBody(rawQuery, { skipIsJsonField: usePlainJsonResponse })
    console.log('req.body', req.body)
    console.log('req.query', req.query)
    return next()
  } catch (error) {
    console.error('AES payload decryption error:', error)

    if (usePlainJsonResponse) {
      return res.status(BAD_REQUEST).json({
        success: false,
        message: decryptionError
      })
    }

    return sendEncryptedBody(res, BAD_REQUEST, {
      success: false,
      message: decryptionError
    })
  }
}

module.exports = { aesPayloadMiddleware }
