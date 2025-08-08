const axios = require('axios');
const moment = require('moment');
const { getAccessToken } = require('./accessToken');

const initiateSTKPush = async (phone, amount, reference) => {
  try {
    const accessToken = await getAccessToken();
    const timestamp = moment().format('YYYYMMDDHHmmss');

    const password = Buffer.from(
      `${process.env.SHORTCODE}${process.env.PASSKEY}${timestamp}`
    ).toString("base64");

    const payload = {
      BusinessShortCode: process.env.SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: amount,
      PartyA: `254${String(phone).slice(-9)}`,
      PartyB: process.env.SHORTCODE,
      PhoneNumber: `254${String(phone).slice(-9)}`,
      CallBackURL: process.env.CALLBACK_URL,
      AccountReference: reference,
      TransactionDesc: "Payment for services",
    };

    console.log('Payload:', JSON.stringify(payload, null, 2));

    const response = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      payload,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("STK Push Error:", error.response?.data || error.message);
    throw error;
  }
};

module.exports = { initiateSTKPush };