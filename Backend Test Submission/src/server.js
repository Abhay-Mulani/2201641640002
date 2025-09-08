const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const { loggingMiddleware } = require('../../Logging Middleware');
const { PORT, MONGO_URI } = require('./config');
const urlRoutes = require('./routes/urlRoutes');
const { handleRedirect } = require('./controllers/redirectController');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use(loggingMiddleware);
app.use('/shorturls', urlRoutes);
app.get('/:shortcode', handleRedirect);

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
});
