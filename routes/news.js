const express = require('express')
const axios = require('axios')
const router = express.Router()

const NEWS_API = 'https://newsapi.org/v2'
const CATEGORIES = ['business', 'entertainment', 'general', 'health', 'technology', 'sports', 'science']

// Country for top-headlines; override via NEWS_COUNTRY in .env
const COUNTRY = process.env.NEWS_COUNTRY || 'us'

async function getArticles(endpoint, params) {
  const apiKey = process.env.NEWS_API_KEY
  if (!apiKey) {
    throw new Error('NEWS_API_KEY is missing. Add it to your .env file (local) or to Vercel Environment Variables.')
  }
  const response = await axios.get(`${NEWS_API}/${endpoint}`, {
    params: { ...params, apiKey },
    timeout: 10000
  })
  const articles = response.data.articles || []
  console.log(`NewsAPI ${endpoint}: status=${response.data.status}, totalResults=${response.data.totalResults}, returned=${articles.length}`)
  return articles
}

// Fallback: "everything" endpoint when top-headlines returns 0 articles
async function getArticlesWithFallback(headlineParams, fallbackQuery) {
  const articles = await getArticles('top-headlines', headlineParams)
  if (articles.length > 0) return articles

  console.log(`top-headlines returned 0 articles — falling back to everything?q=${fallbackQuery}`)
  return getArticles('everything', {
    q: fallbackQuery,
    language: 'en',
    sortBy: 'publishedAt',
    pageSize: 30
  })
}

function showError(res, err) {
  const apiMessage = err.response && err.response.data && err.response.data.message
  const message = apiMessage || err.message || 'Something went wrong.'
  console.error('News error:', message)
  res.status(500).render('error', { message })
}

router.get('/', async (req, res) => {
  try {
    const articles = await getArticlesWithFallback(
      { country: COUNTRY },
      'Bangladesh'
    )
    res.render('news', { articles })
  } catch (err) {
    showError(res, err)
  }
})

router.post('/search', async (req, res) => {
  const search = (req.body.search || '').trim()
  if (!search) return res.redirect('/')
  try {
    const articles = await getArticles('everything', { q: search })
    res.render('news', { articles })
  } catch (err) {
    showError(res, err)
  }
})

router.get('/news/:category', async (req, res) => {
  const category = req.params.category
  if (!CATEGORIES.includes(category)) return res.redirect('/')
  try {
    const articles = await getArticlesWithFallback(
      { country: COUNTRY, category },
      category
    )
    res.render('category', { articles })
  } catch (err) {
    showError(res, err)
  }
})

module.exports = router
