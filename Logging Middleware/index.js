// Logging middleware for Affordmed evaluation
// Usage: import and use as Express middleware
const fetch = require('node-fetch');

const LOG_API_URL = 'http://20.244.56.144/evaluation-service/logs';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhYmhhbXVsYW5pQGdtYWlsLmNvbSIsImV4cCI6MTc1NzMyMDMzMiwiaWF0IjoxNzU3MzE5NDMyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiYTU0MmNmMWYtNjBjYS00YjdhLTljNjctNWY4ZmMzMWNiOThlIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYWJoYXkgbXVsYW5pIiwic3ViIjoiMDQwOTZiN2EtOGViNi00NzFkLTg5ZmYtYTUwM2I2ZThjNGFiIn0sImVtYWlsIjoiYWJoYW11bGFuaUBnbWFpbC5jb20iLCJuYW1lIjoiYWJoYXkgbXVsYW5pIiwicm9sbE5vIjoiMjIwNjE0NjE0NjAwMDIiLCJhY2Nlc3NDb2RlIjoic0FXVHVSIiwiY2xpZW50SUQiOiIwNDA5NmI3YS04ZWI2LTQ3MWQtODlmZi1hNTAzYjZlOGM0YWIiLCJjbGllbnRTZWNyZXQiOiJQSm5aeFpQRXhiS3FqakRLIn0.RErhouyAU_Nl4VgAJr-1o0Go1Uq5lS5AmZf0zlUtE_8';

async function sendLog({ level, message, pkg = 'handler', stack = 'backend' }) {
  try {
    const body = {
      stack,
      level: level.toLowerCase(),
      package: pkg,
      message,
    };
    await fetch(LOG_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AUTH_TOKEN}`,
      },
      body: JSON.stringify(body),
    });
  } catch (err) {
    // Optionally handle local fallback logging
  }
}

// Express middleware example
function loggingMiddleware(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
  sendLog({
      level: 'info',
      message: `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`,
      pkg: 'middleware',
      stack: 'backend',
    });
  });

  next();
}

module.exports = { sendLog, loggingMiddleware };
