
const logging = require('../../../Logging Middleware');
const { sendLog } = logging;
const ShortUrl = require('../models/ShortUrl');

async function handleRedirect(req, res) {
  const { shortcode } = req.params;
  const urlDoc = await ShortUrl.findOne({ shortcode });
  if (!urlDoc) {
    await sendLog({
      level: 'warn',
      message: `Redirect failed: shortcode not found (${shortcode})`,
      pkg: 'controller',
      stack: 'backend',
    });
    return res.status(404).json({ error: 'Shortcode not found' });
  }
  if (urlDoc.expiry < new Date()) {
    await sendLog({
      level: 'warn',
      message: `Redirect failed: shortcode expired (${shortcode})`,
      pkg: 'controller',
      stack: 'backend',
    });
    return res.status(410).json({ error: 'Shortcode expired' });
  }
  // Track click
  urlDoc.clicks.push({
    timestamp: new Date(),
    referrer: req.get('referer') || '',
    geo: req.ip || '',
  });
  await urlDoc.save();
  await sendLog({
    level: 'info',
    message: `Redirected: ${shortcode} -> ${urlDoc.originalUrl}`,
    pkg: 'controller',
    stack: 'backend',
  });
  res.redirect(urlDoc.originalUrl);
}
module.exports = { handleRedirect };
