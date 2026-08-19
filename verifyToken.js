// Quick diagnostic: which secret is the super-admin token signed with?
// Usage:  node verifyToken.js "<paste-the-JWT-from-localStorage-here>"
const jwt = require('jsonwebtoken')

const token = process.argv[2]
if (!token) {
  console.error('Pass the token as an argument:\n  node verifyToken.js "<token>"')
  process.exit(1)
}

// Decode without verifying so we can see the payload regardless of the secret.
console.log('\n--- Decoded payload (NOT verified) ---')
console.log(jwt.decode(token))

// Candidate secrets to try.
const candidates = {
  TOKEN_STRING: 'this-is-common-utility-app',
  SUPER_TOKEN_STRING_current: 'super-admin-common-utility-app',
  'super-admin-app (qrcode value)': 'super-admin-app',
}

console.log('\n--- Signature check against candidate secrets ---')
for (const [label, secret] of Object.entries(candidates)) {
  try {
    jwt.verify(token, secret)
    console.log(`✅ VALID with "${label}" (= "${secret}")`)
  } catch (err) {
    console.log(`❌ ${label}: ${err.message}`)
  }
}
