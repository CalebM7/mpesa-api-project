const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const { initiateSTKPush } = require('../services/stkPush');

router.post('/stkpush', async (req, res) => {
  try {
    const { amount, phone, reference } = req.body;

    if (!phone || !amount || !reference) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    // 1. Call the service to initiate the STK Push
    const responseData = await initiateSTKPush(phone, amount, reference);

    // 2. Pre-save the transaction in the database
    const newTransaction = new Transaction({
      MerchantRequestID: responseData.MerchantRequestID,
      CheckoutRequestID: responseData.CheckoutRequestID,
      ResponseCode: responseData.ResponseCode,
      ResponseDescription: responseData.ResponseDescription,
      CustomerMessage: responseData.CustomerMessage,
      status: 'Pending', // Initial status
      Amount: amount,
      PhoneNumber: phone,
      AccountReference: reference,
    });

    await newTransaction.save();

    res.status(200).json({
      message:
        'STK Push initiated successfully. Waiting for user to complete payment',
      ...responseData, // Send the Daraja API response back to the client
    });
  } catch (error) {
    console.log('STK Push Handler Error:', error.message);
    res.status(500).json({ error: 'Failed to initiate STK Push' });
  }
});

module.exports = router;
