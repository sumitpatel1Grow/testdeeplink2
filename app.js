const createError = require('http-errors')
const express = require('express')
const path = require('path')
const cookieParser = require('cookie-parser')
const morgan = require('morgan')
const cors = require('cors')
const client = require('prom-client')
const responseTime = require('response-time')
const { aesPayloadMiddleware } = require('./middlewares/aesPayload.middleware')
const { parseGuestFormData } = require('./middlewares/guestFormParser')

// Router
const indexRouter = require('./routes/index')
const adminRouter = require('./routes/admin/admin')
const aiapiRouter = require('./routes/aiapi/aiapi.router')
const styleRouter = require('./routes/styleRouter/style.router')
const aspectRatioRouter = require('./routes/aspectRatio/aspectRatio.router')
const surpriseMeRouter = require('./routes/surpriseMe/surpriseMe.router')

const app = express()

// Database Connection
const databaseConnection = require('./database/db')
databaseConnection()

// Server Monitoring
const collectDefaultMetrics = client.collectDefaultMetrics
collectDefaultMetrics({ register: client.register })

const reqRespTime = new client.Histogram({
  name: 'request_respond_time',
  help: 'Histogram of request response times',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5, 10]
})

const totalReqCounter = new client.Counter({
  name: 'total_request',
  help: 'Counter for total number of requests'
})

app.use(
  responseTime((req, res, time) => {
    // Check the User-Agent or other headers to filter out internal requests
    const isInternalRequest = req.headers['user-agent'] &&
      (req.headers['user-agent'].includes('Prometheus') || req.headers['user-agent'].includes('Grafana'))

    if (!isInternalRequest) {
      totalReqCounter.inc() // Increment only if it's not an internal request
    }
    reqRespTime.labels(req.method, req.originalUrl, res.statusCode.toString()).observe(time)
  })
)

const restartCounter = new client.Counter({
  name: 'process_restarts_total',
  help: 'Total number of process restarts'
})

// Increment the counter on process start/restart
restartCounter.inc()
const errorCounter = new client.Counter({
  name: 'http_errors_total',
  help: 'Total number of HTTP errors',
  labelNames: ['method', 'route', 'status_code']
})

app.use((err, req, res, next) => {
  if (res.statusCode >= 500) {
    errorCounter.labels(req.method, req.originalUrl, res.statusCode.toString()).inc()
  }
  next(err)
})

const totalRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['route', 'method', 'status_code']
})

// Middleware to increment the counter
app.use((req, res, next) => {
  res.on('finish', () => {
    totalRequests.inc({
      route: req.route ? req.route.path : req.path,
      method: req.method,
      status_code: res.statusCode
    })
  })
  next()
})

app.get('/metrics', async (req, res) => {
  res.setHeader('Content-Type', client.register.contentType)
  const metrics = await client.register.metrics()
  res.send(metrics)
})

app.set('views', path.join(__dirname, 'views'))
app.set('view engine', 'ejs')

app.use(cors())
app.use(morgan('[:date[iso]] IP:[:remote-addr] :method :url :status :res[content-length] - :response-time ms'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(express.static(path.join(__dirname, 'public')))

app.get('/Activity/:id', (req, res) => {
  try {
    res.redirect('https://play.google.com/store/apps/details?id=com.qr.code.scanner.barcode.reader.qrcodescanner')
  } catch (error) {
    return res.json({ message: 'page not found' })
  }
})

app.get('/Activity', (req, res) => {
  try {
    res.redirect('https://play.google.com/store/apps/details?id=com.qr.code.scanner.barcode.reader.qrcodescanner')
  } catch (error) {
    return res.json({ message: 'page not found' })
  }
})

app.use('/', indexRouter)

// Routers
app.use('/v1/admin', adminRouter)
app.use('/v1/aiapi', parseGuestFormData, aesPayloadMiddleware, aiapiRouter)
app.use('/v1/style', parseGuestFormData, aesPayloadMiddleware, styleRouter)
app.use('/v1/aspectRatio', parseGuestFormData, aesPayloadMiddleware, aspectRatioRouter)
app.use('/v1/surpriseMe', parseGuestFormData, aesPayloadMiddleware, surpriseMeRouter)

app.get('/v1/getCurrentTime', async (req, res) => {
  res.status(200).json({
    status: true,
    message: 'success',
    data: { time: new Date().getTime(), expiredWithInSec: process.env.TOKEN_VALID_TILL }
  })
})

// Catch 404 and forward to error handler
app.use((req, res, next) => {
  next(createError(404))
})

// Final error handler
app.use(function (err, req, res, next) {
  // Log the error
  console.log(`Error occurred: ${err.message}`)

  // Set locals, only providing error in development
  res.locals.message = err.message
  res.locals.error = req.app.get('env') === 'development' ? err : {}

  // Render the error page
  res.status(err.status || 500)
  res.render('error')
})

module.exports = app
