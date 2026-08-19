
const jwt = require('jsonwebtoken')
const configObject = require('../config')
const fs = require('fs')
const path = require('path')
const url = require('url')

const messages = {
  loginSuccess: 'Login successful.',
  signupSuccess: 'Account created successfully!',
  tokenSuccess: 'Token created successfully!',
  tokenCreateError: 'Token creation failed. Please try again.',
  onlyUserRegister: 'Only user can register!',
  internalServerError: 'Internal Server Error!',
  dataUpdateSuccessful: 'Data update successful!',
  dataDeleteSuccessful: 'Data delete successfully!',
  dataNotDelete: 'Data not deleted.',
  dataUpdateError: 'Data not updated.',
  alreadyEmail: 'Email is already registered!',
  alreadyCategory: 'A category with this name already exists.',
  alreadyTag: 'A tag with this name already exists.',
  emailUnverified: 'Enter the OTP below to verify your Email address!',
  invalidUserPasswordEmail: 'Incorrect email or password.',
  invalidEmail: 'You have entered an invalid email!',
  emailVerificationComplete: 'Email verification complete!',
  invalidIdTokenAndAccessToken: 'Invalid ID token or access token.',
  errorMail: 'Error in mail system!',
  resetPasswordSuccess: 'Your password has been successfully reset!',
  resetPasswordError: 'Error in reset password!',
  oldPasswordError: 'Incorrect old password.',
  passwordChangeSuccess: 'Password has been changed!',
  passwordChangeError: 'During password changing error in database!',
  invalidOldTokenReFreshToken: 'You have entered an invalid old token or refresh token!',
  refreshTokenNotFound: 'Refresh token not found!',
  tokenNotExpire: 'Token has not expired.',
  tokenExpire: 'Token has been expired!',
  refreshTokenSuccess: 'A new token has been successfully generated!',
  differentToken: 'Please use the provided token.',
  tokenNotFound: "We can't find tokens in header!",
  logout: 'Logged out successfully.',
  fileUploadSuccess: 'File uploaded successfully.',
  apiKey: 'api key is the wrong', // This message seems incomplete. Needs review.
  dataNotfound: 'Data is not found',
  badRequest: "Bad Request",
  dataFound: 'Data found.',
  addDataError: 'Oops! Something went wrong!', // Consider providing more specific error messages.
  addDataSuccessful: 'Data added successfully!',
  alreadyAddedData: 'Data is already registered',
  downloadLimit: 'Your download limit of exceed!', // Should be "Your download limit of 10 has been exceeded!"
  paymentSuccess: 'Payment successful!',
  purchaseSuccess: 'Purchase successful!',
  paymentFailed: 'Payment failed!',
  decryptionError: 'Please pass a valid encryption string!',
  decryptionSuccess: 'Your data successfully decrypted!',
  encryptionSuccess: 'Your data successfully encrypted!',
  encryptionError: 'Please pass a valid decryption string!',
  accessDenied: 'Access denied',
  invalidToken: 'Invalid token',
  ImageUploadedSuccessfully: 'Image uploaded successfully',
  imageFoundSuccessfully: 'Images found successfully',
  imageDeleteSuccessfully: 'Image deleted successfully',
  imageNotDeleted: 'Failed to delete image, Please try again!',
  generateEncodeString: 'generateEncodeString successfully!',
  required: 'All required fields are mandatory.'
}

const query = {
  create: 'create',
  find: 'find',
  findOne: 'findOne',
  findOneAndUpdateNew: 'findOneAndUpdateNew',
  findOneAndUpdate: 'findOneAndUpdate',
  findOneAndDelete: 'findOneAndDelete',
  upsert: 'upsert',
  findById: 'findById',
  countDocument: 'countDocument'
}

const commonMessageFunction = (type, section) => {
  let commonMessage
  switch (type) {
    case 'added':
      commonMessage = `${section} added successfully!`
      break
    case 'found':
      commonMessage = `${section} found successfully!`
      break
    case 'updated':
      commonMessage = `${section} update successfully!`
      break
    case 'deleted':
      commonMessage = `${section} delete successfully!`
      break
    case 'badRequest':
      commonMessage = 'Oops! Something went wrong!'
      break
    case 'userNotExist':
      commonMessage = 'User does not exist!'
      break
    case 'userCreate':
      commonMessage = 'User create successfully!!'
      break
    case 'internalServerError':
      commonMessage = 'Internal server error!'
      break
    case 'expire':
      commonMessage = `${section} has been expired!`
      break
    case 'notMatch':
      commonMessage = `${section} does not match!`
      break
    case 'notfound':
      commonMessage = `${section} not found!`
      break
    case 'otpEmailSend':
      commonMessage = 'OTP has been send to your email!'
      break
    case 'generateEncodeString':
      commonMessage = 'String encode successfully!'
      break
    case 'signup':
      commonMessage = `${section} signup successfully!`
      break
    case 'login':
      commonMessage = `${section} login successfully!`
      break
    case 'alreadyExist':
      commonMessage = `${section} already exist!`
      break
    case 'badRequestReason':
      commonMessage = `${section}`
      break
    case 'notExits':
      commonMessage = `${section} is not exits`
      break
    case 'limitReached':
      commonMessage = `${section} Limit Reached`
      break
  }
  return commonMessage
};

const helperObject = {
  query,
  messages,
  commonMessageFunction,
  commonQuery: async (model, query, data = {}, update = {}, select = '', populate = null, page = 0, perPage = 0) => {
    try {
      let res
      switch (query) {
        case 'create':
          res = await model.create(data)
          break

        case 'find':
          res = await model.find(data).sort(update).skip(perPage * (page - 1)).limit(perPage).select(select).populate(populate).lean()
          break

        case 'findOne':
          res = await model.findOne(data).select(update).populate(populate)
          break

        case 'findById':
          res = await model.findById(data)
          break

        case 'findOneAndUpdate':
          res = await model.findOneAndUpdate(data, update, { new: false }).select(select).populate(populate)
          break

        case 'findOneAndUpdateNew':
          res = await model.findOneAndUpdate(data, update, { new: true }).select(select).populate(populate)
          break

        case 'findOneAndDelete':
          res = await model.findOneAndDelete(data)
          break

        case 'upsert':
          res = await model.findOneAndUpdate(data, update, { upsert: true, new: true })
          break

        case 'countDocument':
          res = await model.countDocument(data)
          break
      }
      if (!res || !data) {
        return {
          status: false,
          message: 'Something get wrong'
        }
      } else {
        return {
          status: true,
          data: res
        }
      }
    } catch (error) {
      console.log(error, '=====Error======')
      return {
        status: false,
        message: error
      }
    };
  },

  createToken: (data) => {
    try {
      const token = jwt.sign(data, configObject.TOKEN_STRING, { expiresIn: '8h' })
      // const token = jwt.sign(data, configObject.TOKEN_STRING)
      if (token) {
        return {
          status: true,
          token
        }
      } else {
        return {
          status: false,
          message: 'Token not generated'
        }
      }
    } catch (error) {
      return {
        status: false,
        message: error
      }
    };
  },

  numberFormatter: (value) => {
    let newValue = value
    const suffixes = ['', 'K', 'M', 'B', 'T']
    let suffixNum = 0
    while (newValue >= 1000) {
      newValue /= 1000
      suffixNum++
    };
    newValue = Math.abs(value) > 999 ? Number(newValue?.toPrecision(3).split('.')[1]) > 90 ? Math.abs(newValue?.toPrecision(1)).toFixed(1) : Math.abs(newValue?.toPrecision(3)).toFixed(1) : Math.abs(newValue).toFixed(1)

    let newNumber = parseInt(newValue)
    newNumber += Math.abs(value) > 1000 ? `${suffixes[suffixNum]}+` : `${suffixes[suffixNum]}`
    return newNumber
  },
  copyDirectory: (src, dest) => {
    // create destination directory if it doesn't exist
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest)
    }

    // get all files and subdirectories in the source directory
    const files = fs.readdirSync(src)

    // loop through each file/directory and copy it
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const srcPath = path.join(src, file)
      const destPath = path.join(dest, file)
      // return
      // check if the current item is a directory
      if (fs.lstatSync(srcPath).isDirectory()) {
        // recursively copy the subdirectory
        this.copyDirectory(srcPath, destPath)
      } else {
        try {
          fs.copyFileSync(srcPath, destPath)
        } catch (error) {
          return {
            status: false
          }
        }
      }
    }
  },
  removeDirectory: (folderPath) => {
    function deleteFolderRecursive(folderPath) {
      if (fs.existsSync(folderPath)) {
        fs.readdirSync(folderPath).forEach(function (file, index) {
          const curPath = path.join(folderPath, file)
          if (fs.lstatSync(curPath).isDirectory()) { // recurse
            deleteFolderRecursive(curPath)
          } else { // delete file
            fs.unlinkSync(curPath)
          }
        })
        fs.rmdirSync(folderPath)
      }
    };

    deleteFolderRecursive(folderPath)
  },
  // Function to append the file path to the base URL
  appendPathToUrl: (baseUrl, filePath) => {
    const relativePath = filePath.split('\\').slice(-3).join('\\')
    const parsedURL = new url.URL(baseUrl)
    parsedURL.pathname = parsedURL.pathname.endsWith('/')
      ? parsedURL.pathname + relativePath
      : parsedURL.pathname + '/' + relativePath
    return parsedURL.toString()
  },
  removeFile: (filePath) => {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
  },
  renameFile: async (oldFilePath, newFilePath) => {
    if (fs.existsSync(newFilePath)) {
      fs.unlinkSync(newFilePath)
    }
    fs.renameSync(oldFilePath, newFilePath)
  },
  deleteFilesByIdAndPath(fileName, fileDirectory) {
    fs.readdir(fileDirectory, (err, files) => {
      if (err) {
        console.error('Error reading directory:', err)
        return
      }

      const matchingFiles = files.filter(file => file.startsWith(fileName))

      matchingFiles.forEach(file => {
        const filePath = path.join(fileDirectory, file)
        fs.unlink(filePath, err => {
          if (err) {
            console.error('Error deleting file:', err)
          } else {
            console.log('Deleted file:', file)
          }
        })
      })
    })
  },
  replaceSpacesInFileName: (filename) => {
    return filename.replace(/\s+/g, '_')
  },
  getChangedValues: (oldData, newData, changedValues = { oldData: {}, newData: {} }, path = []) => {
    const compareArrays = (arr1, arr2) => {
      if (arr1.length !== arr2.length) return false
      for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] !== arr2[i]) return false
      }
      return true
    }

    if (oldData) {
      oldData = JSON.parse(JSON.stringify(oldData))
    }
    if (newData) {
      newData = JSON.parse(JSON.stringify(newData))
    }
    if (oldData === undefined) {
      for (const key in newData) {
        changedValues.newData[key] = newData[key]
      }
      return changedValues
    }
    for (const key in newData) {
      const currentPath = [...path, key]
      if (oldData && Array.isArray(oldData[key]) && Array.isArray(newData[key])) {
        if (!compareArrays(oldData[key], newData[key])) {
          changedValues.oldData[currentPath.join('.')] = oldData[key]
          changedValues.newData[currentPath.join('.')] = newData[key]
        }
      } else if (oldData && typeof oldData[key] === 'object' && typeof newData[key] === 'object') {
        helperObject.getChangedValues(oldData[key], newData[key], changedValues, currentPath)
      } else if (oldData && Object.prototype.hasOwnProperty.call(oldData, key)) {
        const oldValue = oldData[key]
        const newValue = newData[key]
        if (typeof oldValue === 'number' && typeof newValue === 'number') {
          if (oldValue !== newValue) {
            changedValues.oldData[currentPath.join('.')] = oldValue
            changedValues.newData[currentPath.join('.')] = newValue
          }
        } else if (typeof oldValue === 'string' && typeof newValue === 'string') {
          if (oldValue !== newValue) {
            changedValues.oldData[currentPath.join('.')] = oldValue
            changedValues.newData[currentPath.join('.')] = newValue
          }
        } else {
          // Skip conversion if values are mixed types
          changedValues.oldData[currentPath.join('.')] = oldValue
          changedValues.newData[currentPath.join('.')] = newValue
        }
      }
    }
    // Remove unchanged values from the result
    for (const key in changedValues.oldData) {
      if (changedValues.oldData[key] === changedValues.newData[key]) {
        delete changedValues.oldData[key]
        delete changedValues.newData[key]
      }
    }
    return changedValues
  }
}



module.exports = helperObject
