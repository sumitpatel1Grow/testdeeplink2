const multer = require('multer')
const fs = require('fs')

// Define all paths
const paths = {
  productImages: 'public/product/productImages',
  storePreview: 'public/store/',
  feedbackImages: 'public/feedbackImages/',
  surpriseMeJson: 'public/surpriseMeJson/',
  aspectRatioPreview: 'public/aspectRatioPreview/',
  stylePreview: 'public/stylePreview/'
}

const createDirectoryIfNotExists = (dirPath, cb) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true }, (err) => {
      if (err) {
        return cb(new Error('Error creating directory'), null)
      }
      cb(null, dirPath)
    })
  } else {
    cb(null, dirPath)
  }
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const fieldPath = paths[file.fieldname]
    if (fieldPath) {
      createDirectoryIfNotExists(fieldPath, cb)
    } else {
      cb(new Error('Unknown field name'), null)
    }
  },
  filename: function (req, file, cb) {
    let filename = file.originalname
    filename = filename.replace(/\s+/g, '_')
    cb(null, `${Date.now()}-${filename}`)
  }
})

const upload = multer({ storage: storage })

module.exports = upload
