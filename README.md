# M-Pesa Daraja API Integration (Node.js)

This project provides a robust Node.js backend integration with the Safaricom M-Pesa Daraja API, specifically focusing on the STK Push (Sim Tool Kit Push) payment method. It handles the initiation of STK Push requests, manages access token generation and caching, and processes transaction callbacks from M-Pesa, logging them to a MongoDB database.

## Features

*   **STK Push Initiation:** Send STK Push requests to M-Pesa for mobile-initiated payments.
*   **Access Token Management:** Automatically generates and caches M-Pesa API access tokens for secure communication.
*   **Callback Handling:** Receives and processes transaction callbacks from M-Pesa for both successful and failed transactions.
*   **Transaction Logging:** Persists transaction details (including amount, M-Pesa receipt number, phone number, etc.) to a MongoDB database.
*   **Environment Configuration:** Uses `.env` files for secure management of API keys and sensitive information.

## Technologies Used

*   **Node.js:** JavaScript runtime environment.
*   **Express.js:** Fast, unopinionated, minimalist web framework for Node.js.
*   **Mongoose:** MongoDB object modeling for Node.js, used for database interactions.
*   **Axios:** Promise-based HTTP client for making API requests to Daraja.
*   **Dotenv:** Loads environment variables from a `.env` file.
*   **Nodemon:** A utility that monitors for changes in your source and automatically restarts your server (for development).
*   **ngrok:** Used to expose local servers to the internet, essential for receiving M-Pesa callbacks during development.

## Prerequisites

Before you begin, ensure you have the following installed and set up:

*   **Node.js and npm:** Download and install from [nodejs.org](https://nodejs.org/).
*   **MongoDB Atlas Account (or Local MongoDB):** A MongoDB database instance to store transaction data. You can get a free tier account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
*   **Safaricom Daraja API Developer Account:**
    *   Consumer Key
    *   Consumer Secret
    *   Shortcode (Paybill or Till Number)
    *   Passkey (for STK Push password generation)
    *   You can register and get these credentials from the [Daraja Portal](https://developer.safaricom.co.ke/).
*   **ngrok Account:** Essential for exposing your local development server to the internet to receive M-Pesa callbacks. Download from [ngrok.com](https://ngrok.com/download).

## Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/mpesa-daraja-api.git
    cd mpesa-daraja-api
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```

## Configuration

Create a `.env` file in the root of your project and add the following environment variables. Replace the placeholder values with your actual credentials and URLs.

```dotenv
CONSUMER_KEY=your_consumer_key
CONSUMER_SECRET=your_consumer_secret
SHORTCODE=your_shortcode
PASSKEY=your_passkey
CALLBACK_URL=your_ngrok_https_url/callback # e.g., https://abcdef12345.ngrok-free.app/callback
MONGODB_URI=your_mongodb_connection_string
```

*   **`CONSUMER_KEY`**: Your M-Pesa Daraja API Consumer Key.
*   **`CONSUMER_SECRET`**: Your M-Pesa Daraja API Consumer Secret.
*   **`SHORTCODE`**: Your Paybill or Till Number.
*   **`PASSKEY`**: The Passkey provided by Safaricom for generating the STK Push password.
*   **`CALLBACK_URL`**: This is crucial for receiving M-Pesa callbacks. During development, you will use `ngrok` to generate a public HTTPS URL that tunnels to your local server. The URL should point to your `/callback` endpoint (e.g., `https://your-ngrok-id.ngrok-free.app/callback`). **Remember to update this in your `.env` file every time your ngrok URL changes.**
*   **`MONGODB_URI`**: Your MongoDB connection string (e.g., from MongoDB Atlas).

## Usage

### 1. Start ngrok (for Callbacks)

Open a new terminal and start `ngrok` to expose your local server (running on port 3000) to the internet.

```bash
ngrok http 3000
```

Note the `Forwarding` HTTPS URL provided by `ngrok` (e.g., `https://abcdef12345.ngrok-free.app`). **Update your `CALLBACK_URL` in the `.env` file with this URL, appending `/callback` to it.**

### 2. Start the Node.js Server

In another terminal, start your Node.js application:

```bash
npm start
# Or, for development with auto-restarts:
nodemon server.js
```

You should see messages indicating that the server is running and connected to MongoDB.

### 3. Initiate an STK Push

Send a `POST` request to the `/api/stkpush` endpoint of your local server. You can use tools like Postman, Insomnia, or `curl`.

**Endpoint:** `http://localhost:3000/api/stkpush` (or your ngrok URL if testing from external services)

**Method:** `POST`

**Request Body (JSON):**

```json
{
  "amount": 1,             // Amount to be transacted
  "phoneNumber": "2547xxxxxxxx", // Customer's phone number (e.g., 254712345678)
  "accountReference": "INV001", // Your internal account reference
  "transactionDesc": "Payment for goods" // Description of the transaction
}
```

Upon a successful request, you will receive a response from your server, and the customer will receive an STK Push prompt on their phone.

### 4. Handling Callbacks

After the customer interacts with the STK Push prompt (completes or cancels the transaction), M-Pesa will send a callback to the `CALLBACK_URL` you provided. Your server's `/callback` endpoint will receive this data.

The `controllers/callback-handler.js` file processes this data, logs it to the console (for debugging), and saves successful transactions to your MongoDB database.

## Project Structure

*   `controllers/`: Contains the logic for handling API routes (STK Push initiation and M-Pesa callbacks).
    *   `stk-push-handler.js`: Handles the `/api/stkpush` endpoint.
    *   `callback-handler.js`: Handles the `/callback` endpoint, processing M-Pesa's response.
*   `models/`: Defines Mongoose schemas for your MongoDB database.
    *   `Transaction.js`: Mongoose model for storing M-Pesa transaction details.
*   `services/`: Contains helper functions and business logic.
    *   `accessToken.js`: Manages the generation and caching of M-Pesa API access tokens.
    *   `stkPush.js`: Contains the core logic for initiating STK Push requests to the Daraja API.
*   `server.js`: The main entry point of the application, sets up the Express server, connects to MongoDB, and defines routes.
*   `.env`: Environment variables configuration.

## Error Handling

The application includes basic error handling for API requests and database operations. Errors are typically logged to the console.

## Contributing

Feel free to fork this repository, submit pull requests, or open issues for any bugs or feature requests.

## License

This project is licensed under the MIT License.
