require('dotenv').config({ quiet: true })
const path = require('path')
const express = require('express')
const moment = require('moment')

const app = express()
const port = process.env.PORT || 3000

app.locals.moment = moment

// template engine + static files
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))
app.use(express.static(path.join(__dirname, 'public')))

app.use(express.urlencoded({ extended: true }))
app.use('/', require('./routes/news'))

// Local run: npm start. On Vercel the app is imported, so we only export it.
if (require.main === module) {
  app.listen(port, () => console.log(`Server running on http://localhost:${port}`))
}

module.exports = app
