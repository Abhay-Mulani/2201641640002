const ShortUrl = require('../models/ShortUrl');
const { nanoid } = require('nanoid');

function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

async function createShortUrl(req, res) {
  const { url, validity = 30, shortcode } = req.body;
  if (!url || !isValidUrl(url)) {
    return res.status(400).json({ error: 'Invalid or missing URL' });
  }
  let code = shortcode || nanoid(6);
  if (shortcode) {
    if (!/^[a-zA-Z0-9]{4,20}$/.test(shortcode)) {
      return res.status(400).json({ error: 'Invalid shortcode format' });
    }
    const exists = await ShortUrl.findOne({ shortcode });
    if (exists) {
      return res.status(409).json({ error: 'Shortcode already in use' });
    }
  } else {
    while (await ShortUrl.findOne({ shortcode: code })) {
      code = nanoid(6);
    }
  }
  const expiry = new Date(Date.now() + validity * 60000);
  const shortUrl = new ShortUrl({
    originalUrl: url,
    shortcode: code,
    expiry,
  });
  await shortUrl.save();
  res.status(201).json({
    shortLink: `${req.protocol}://${req.get('host')}/${code}`,
    expiry: expiry.toISOString(),
  });
}

async function getUrlStats(req, res) {
  const { shortcode } = req.params;
  const urlDoc = await ShortUrl.findOne({ shortcode });
  if (!urlDoc) {
    return res.status(404).json({ error: 'Shortcode not found' });
  }
  res.json({
    originalUrl: urlDoc.originalUrl,
    createdAt: urlDoc.createdAt,
    expiry: urlDoc.expiry,
    totalClicks: urlDoc.clicks.length,
    clicks: urlDoc.clicks,
  });
}

module.exports = { createShortUrl, getUrlStats };
