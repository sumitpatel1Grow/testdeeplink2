require('dotenv').config()

const configObject = {
  PORT: process.env.PORT,
  MONGODB_URL: process.env.MONGODB_URL,
  TOKEN_STRING: process.env.TOKEN_STRING,
  SCRIPT_TOKEN: process.env.SCRIPT_TOKEN,
  SUPER_TOKEN_STRING: process.env.SUPER_TOKEN_STRING,
  API_ACCESS_KEY: process.env.API_ACCESS_KEY,
  BASE_URL: process.env.BASE_URL,
  NODE_ENV: process.env.NODE_ENV,
  APP_SALT: process.env.APP_SALT,
  TOKEN_VALID_TILL: process.env.TOKEN_VALID_TILL
}

module.exports = configObject
