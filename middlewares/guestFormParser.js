const multer = require('multer')

const guestFormUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
})

/** Parses multipart/form-data fields into req.body. JSON/urlencoded still work via express parsers. */
const parseGuestFormData = guestFormUpload.any()

/**
 * Future: use on routes that accept files + encrypted fields, e.g.
 * guestFormUpload.fields([
 *   { name: 'page', maxCount: 1 },
 *   { name: 'thumbnail', maxCount: 1 }
 * ])
 */
module.exports = {
  parseGuestFormData,
  guestFormUpload
}
