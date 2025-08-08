const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
require('dotenv').config();

// Import controllers
const stkPushHandler = require('./controllers/stk-push-handler');
const callbackHandler = require('./controllers/callback-handler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlware
app.use(express.json());
app.use(cookieParser());

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch((err) => console.error('Could not connect to MongoDB Atlas...', err));

// Routes
app.use('/api', stkPushHandler);
app.use('/callback', callbackHandler);

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT} 🚀`);
});

