const axios = require('axios');

// We'll store the token and its expiry time in a simple cache
let cachedAccessToken = null;
let tokenExpiryTime = null;

const getAccessToken = async () => {
  // Check if already have a valid token
  if (cachedAccessToken && tokenExpiryTime > new Date().getTime()) {
    console.log("Using cached access token");
    return cachedAccessToken;
  }

  try {
    const url = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';

    // Encode consumer key and secret for Basic authentification
    const auth = Buffer.from(`${process.env.CONSUMER_KEY}:${process.env.CONSUMER_SECRET}`).toString('base64');

    const response = await axios.get(url, {
      headers: {
        'Authorization': `Basic ${auth}`
      }
    });

    // Store the new token and its expiry time
    cachedAccessToken = response.data.access_token;
    tokenExpiryTime = new Date().getTime() + (response.data.expires_in * 1000); // Convert seconds to milliseconds

    console.log('New access token generated and cached')
    return cachedAccessToken;
  } catch (error) {
    console.log('Error generating access token:', error.response ? error.response.data : error.message);
    throw new Error('Failed to generate M-Pesa access token');
  }
}

module.exports = { getAccessToken }