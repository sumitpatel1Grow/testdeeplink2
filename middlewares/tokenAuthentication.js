const jwt = require('jsonwebtoken')
const adminModal = require('../models/admin/admin')
const { StatusCodes } = require('http-status-codes')
const { FORBIDDEN, UNAUTHORIZED } = StatusCodes

// Config Object
const { TOKEN_STRING, SUPER_TOKEN_STRING, APP_SALT, TOKEN_VALID_TILL } = require('../config')

// Helper Object
const { query, messages, commonQuery } = require('../helper/helper')
const usersModel = require('../models/user/user.model')
const { upsert } = query
const { tokenNotFound, tokenExpire, invalidToken } = messages

// Dependency
const crypto = require('crypto')

const tokenAuthentication = async (req, res, next) => {
  try {
    // Extract and validate token
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(UNAUTHORIZED).json({
        status: false,
        messages: tokenNotFound
      })
    }

    // Verify token using primary key
    let decoded
    try {
      decoded = jwt.verify(token, TOKEN_STRING)
    } catch (err) {
      // If primary verification fails, try with secondary key
      try {
        decoded = jwt.verify(token, SUPER_TOKEN_STRING)
      } catch {
        console.error('JWT verification failed with both keys')
        return res.status(FORBIDDEN).json({
          status: false,
          messages: tokenExpire
        })
      }
    }

    // Handle user lookup and creation logic based on `loginType`
    let user
    if (decoded.loginType === 'ldap') {
      const input = {
        name: decoded.name,
        type: decoded.loginType,
        email: decoded.email,
        userId: decoded.userId,
        uid: decoded.uid
      }
      user = await commonQuery(adminModal, upsert, { uid: decoded.uid }, input)
    } else if (decoded.loginType === 'standard') {
      const standardInput = {
        name: decoded.name,
        type: decoded.loginType
      }
      user = await commonQuery(adminModal, upsert, { name: decoded.name }, standardInput)
    } else {
      user = await adminModal.findOne({ _id: decoded.id })
    }

    // Check if user exists
    if (!user || !user.data) {
      return res.status(FORBIDDEN).json({
        status: false,
        messages: tokenExpire
      })
    }

    // Attach user to the request and proceed
    req.user = user.data
    req.user.id = user.data._id
    next()
  } catch (err) {
    console.error('Token authentication error:', err)

    // Map specific JWT errors to appropriate messages
    const errorMessages = {
      'jwt expired': tokenExpire,
      'invalid token': invalidToken,
      'invalid signature': invalidToken
    }
    const message = errorMessages[err.message] || invalidToken

    return res.status(FORBIDDEN).json({
      status: false,
      messages: message
    })
  }
}

/* Middleware for guest token (Android) authentication. */
const decryptToken = (encryptedToken, key) => {
  try {
    const encryptedBuffer = Buffer.from(encryptedToken, 'base64')

    const decipher = crypto.createDecipheriv('aes-128-ecb', APP_SALT, null)

    decipher.setAutoPadding(true)

    const decrypted = Buffer.concat([
      decipher.update(encryptedBuffer),
      decipher.final()
    ]).toString('utf8')

    return decrypted
  } catch (error) {
    console.error('Error decrypting token:', error.message)
    return null
  }
}

const isTimeWithinLimit = (time) => {
  const currentTime = Math.floor(Date.now() / 1000)
  const difference = currentTime - Math.floor(parseInt(time, 10) / 1000)

  return difference <= TOKEN_VALID_TILL
}

const guestTokenAuthentication = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(UNAUTHORIZED).json({
        status: false,
        messages: tokenNotFound
      })
    }

    const decryptedToken = decryptToken(token)
    const [source, appVersion, time, input] = decryptedToken.split('__')
    const isTimeExpired = isTimeWithinLimit(time)

    const payload = JSON.parse(Buffer.from(input, 'base64').toString('utf-8'))

    if ((source === 'playstore' || appVersion.includes('beta')) && isTimeExpired) {
      req.user = payload
      return next()
    } else {
      return res.status(401).json({
        status: false,
        messages: source === 'playstore' || appVersion.includes('beta') ? 'Token expired' : 'Invalid Token'
      })
    }
  } catch (error) {
    console.error('Error:', error)
    res.status(401).json({
      status: false,
      messages: 'Token expired'
    })
  }
}

module.exports = { guestTokenAuthentication, tokenAuthentication }
