const Transaction = require('../models/Transaction');
const moment = require('moment');

const callbackHandler = async (req, res) => {
    try {
        const callbackData = req.body;
        console.log('----CALLBACK DATA----');
        console.log(JSON.stringify(callbackData, null, 2));

        // Check if the callback data is valid
        if (!callbackData.Body || !callbackData.Body.stkCallback) {
            console.error('Invalid callback data');
            return res.status(400).json({ message: 'Invalid callback data' });
        }

        const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = callbackData.Body.stkCallback;

        // Find the existing transaction using MerchantRequestID or CheckoutRequestID
        const existingTransaction = await Transaction.findOne({ MerchantRequestID });

        if (!existingTransaction) {
            console.error(`Transaction with MerchantRequestID ${MerchantRequestID} not found.`);
            return res.status(404).json({ message: 'Transaction not found.' });
        }

        // Update the transaction based on ResultCode
        if (ResultCode === 0) {
            // Transaction was successful
            const { Item } = CallbackMetadata;
            const phoneNumber = Item.find(item => item.Name === 'PhoneNumber').Value;
            const amount = Item.find(item => item.Name === 'Amount').Value;
            const mpesaReceiptNumber = Item.find(item => item.Name === 'MpesaReceiptNumber').Value;
            const transactionDate = Item.find(item => item.Name === 'TransactionDate').Value;

            existingTransaction.status = 'Completed';
            existingTransaction.Amount = amount;
            existingTransaction.MpesaReceiptNumber = mpesaReceiptNumber;
            existingTransaction.PhoneNumber = phoneNumber;
            existingTransaction.TransactionDate = moment(transactionDate, "YYYYMMDDHHmmss").toDate(); // Convert to Date object
            existingTransaction.ResultCode = ResultCode;
            existingTransaction.ResultDesc = ResultDesc;

            await existingTransaction.save();

            console.log('Transaction updated successfully (Completed)');
            res.status(200).json({ message: 'Transaction updated successfully (Completed)' });
        } else {
            // Transaction was not successful
            existingTransaction.status = 'Failed';
            existingTransaction.ResultCode = ResultCode;
            existingTransaction.ResultDesc = ResultDesc;

            await existingTransaction.save();

            console.error(`Transaction failed: ${ResultDesc}`);
            res.status(400).json({ message: ResultDesc });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = callbackHandler;