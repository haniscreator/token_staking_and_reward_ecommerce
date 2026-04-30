require('dotenv').config();
const express = require('express');
const dbHandler = require('./server/config/dbHandler');
const path = require('path');
const cors = require('cors');

const app = express();

// Connect Database
dbHandler.connect();

// Init Middleware
app.use(express.json());
app.use(cors());

// Define Routes
const apiRouter = require('./server/routes/api/index');
const historyRouter = require('./server/routes/api/history');
const configRouter = require('./server/routes/api/config');
const usersRouter = require('./server/routes/api/users');
const authRouter = require('./server/routes/api/auth');
const profileRouter = require('./server/routes/api/profile');
const postsRouter = require('./server/routes/api/posts');
const ecommerceRouter = require('./server/routes/api/ecommerce');
const tokensRouter = require('./server/routes/api/tokens');
const tokenPairsRouter = require('./server/routes/api/tokenPairs');

app.use('/api', apiRouter);
app.use('/api/history', historyRouter);
app.use('/api/config', configRouter);
app.use('/api/users', usersRouter);
app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/posts', postsRouter);
app.use('/api/ecommerce', ecommerceRouter);
app.use('/api/tokens', tokensRouter);
app.use('/api/token-pairs', tokenPairsRouter);

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  app.use(express.static('client/build'));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
  });
}

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started on port ${PORT} (IPv4)`);
});

// Handle clean shutdown
process.on('SIGINT', () => {
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
