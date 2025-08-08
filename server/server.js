const express = require('express');
const cors = require('cors');
const RequestInterceptor = require('./middleware/RequestInterceptor');
const TokenUtils = require('./utils/tokenUtils');

const app = express();
const PORT = process.env.PORT || 3000;

// Payment configuration
const PAYMENT_CONFIG = {
  walletAddress: process.env.PAYMENT_WALLET || '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
  tokenCost: process.env.TOKEN_COST || '10.00', // Cost in USDC
  stablecoin: 'USDC',
  network: 'Ethereum',
  requiredConfirmations: 3
};

// In-memory storage for pending payments (in production, use a database)
const pendingPayments = new Map();

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Add request logging and timing
app.use(RequestInterceptor.logRequests());
app.use(RequestInterceptor.addTiming());

// Public endpoints (no authentication required)
app.get('/api/status', (req, res) => {
  res.json({
    message: 'Public server status',
    timestamp: new Date().toISOString(),
    status: 'online',
    version: '1.0.0',
    authentication: 'none'
  });
});

app.get('/api/hello', (req, res) => {
  const name = req.query.name || 'World';
  res.json({
    message: `Public hello, ${name}!`,
    timestamp: new Date().toISOString(),
    authentication: 'none'
  });
});

app.post('/api/echo', (req, res) => {
  res.json({
    message: 'Public echo - data received successfully',
    data: req.body,
    timestamp: new Date().toISOString(),
    authentication: 'none'
  });
});

// Protected endpoints (authentication required)
app.use('/api/protected', RequestInterceptor.validateToken());

app.get('/api/protected/status', (req, res) => {
  res.json({
    message: 'Protected server status',
    timestamp: new Date().toISOString(),
    status: 'online',
    version: '1.0.0',
    authentication: 'required',
    user: req.user
  });
});

app.get('/api/protected/hello', (req, res) => {
  const name = req.query.name || 'World';
  res.json({
    message: `Protected hello, ${name}!`,
    timestamp: new Date().toISOString(),
    authentication: 'required',
    user: req.user
  });
});

app.post('/api/protected/echo', (req, res) => {
  res.json({
    message: 'Protected echo - data received successfully',
    data: req.body,
    timestamp: new Date().toISOString(),
    authentication: 'required',
    user: req.user
  });
});

// Payment-based token generation endpoint
app.post('/api/tokens/generate', async (req, res) => {
  const { type = 'user', userData = {}, transactionId, paymentId } = req.body;
  
  try {
    // If transactionId is provided, verify payment and generate token
    if (transactionId && paymentId) {
      return await handlePaymentVerification(req, res, transactionId, paymentId, type, userData);
    }
    
    // Otherwise, initiate payment process
    return await handlePaymentInitiation(req, res, type, userData);
    
  } catch (error) {
    console.error('Token generation error:', error);
    res.status(500).json({
      error: 'Token generation failed',
      message: error.message,
      code: 'TOKEN_GENERATION_ERROR'
    });
  }
});

// Handle payment initiation
async function handlePaymentInitiation(req, res, type, userData) {
  const paymentId = generatePaymentId();
  const paymentDetails = {
    id: paymentId,
    type,
    userData,
    amount: PAYMENT_CONFIG.tokenCost,
    walletAddress: PAYMENT_CONFIG.walletAddress,
    stablecoin: PAYMENT_CONFIG.stablecoin,
    network: PAYMENT_CONFIG.network,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() // 30 minutes
  };
  
  // Store payment details
  pendingPayments.set(paymentId, paymentDetails);
  
  console.log(`💰 Payment initiated: ${paymentId} for ${type} token`);
  
  res.json({
    message: 'Payment required for token generation',
    paymentId,
    paymentDetails: {
      amount: paymentDetails.amount,
      currency: paymentDetails.stablecoin,
      walletAddress: paymentDetails.walletAddress,
      network: paymentDetails.network,
      expiresAt: paymentDetails.expiresAt
    },
    instructions: [
      `Send exactly ${paymentDetails.amount} ${paymentDetails.stablecoin} to ${paymentDetails.walletAddress}`,
      `Include payment ID "${paymentId}" in the transaction memo/note`,
      `Wait for ${PAYMENT_CONFIG.requiredConfirmations} blockchain confirmations`,
      `Submit the transaction ID to complete token generation`
    ],
    timestamp: new Date().toISOString()
  });
}

// Handle payment verification
async function handlePaymentVerification(req, res, transactionId, paymentId, type, userData) {
  const paymentDetails = pendingPayments.get(paymentId);
  
  if (!paymentDetails) {
    return res.status(404).json({
      error: 'Payment not found',
      message: 'Payment ID not found or expired',
      code: 'PAYMENT_NOT_FOUND'
    });
  }
  
  // Check if payment has expired
  if (new Date() > new Date(paymentDetails.expiresAt)) {
    pendingPayments.delete(paymentId);
    return res.status(400).json({
      error: 'Payment expired',
      message: 'Payment window has expired. Please initiate a new payment.',
      code: 'PAYMENT_EXPIRED'
    });
  }
  
  try {
    // Verify transaction on blockchain (simulated for demo)
    const verificationResult = await verifyBlockchainTransaction(transactionId, paymentDetails);
    
    if (!verificationResult.valid) {
      return res.status(400).json({
        error: 'Payment verification failed',
        message: verificationResult.message,
        code: 'PAYMENT_VERIFICATION_FAILED'
      });
    }
    
    // Generate token
    let token;
    switch (type) {
      case 'admin':
        token = TokenUtils.generateAdminToken(userData);
        break;
      case 'expired':
        token = TokenUtils.generateExpiredToken();
        break;
      case 'user':
      default:
        token = TokenUtils.generateTestToken(userData);
        break;
    }
    
    // Clean up payment record
    pendingPayments.delete(paymentId);
    
    console.log(`✅ Payment verified and token generated: ${paymentId}`);
    
    res.json({
      message: 'Payment verified and token generated successfully',
      token,
      type,
      expiresIn: '24h',
      paymentId,
      transactionId,
      verificationDetails: verificationResult,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      error: 'Payment verification failed',
      message: error.message,
      code: 'VERIFICATION_ERROR'
    });
  }
}

// Simulate blockchain transaction verification
async function verifyBlockchainTransaction(transactionId, paymentDetails) {
  // In a real implementation, this would:
  // 1. Connect to blockchain node (Ethereum, Polygon, etc.)
  // 2. Fetch transaction details
  // 3. Verify amount, recipient, and payment ID
  // 4. Check confirmation count
  
  console.log(`🔍 Verifying transaction: ${transactionId}`);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate verification logic
  const isValidTransaction = transactionId.length > 10 && 
                           transactionId.startsWith('0x') &&
                           Math.random() > 0.1; // 90% success rate for demo
  
  if (!isValidTransaction) {
    return {
      valid: false,
      message: 'Invalid transaction ID or insufficient confirmations'
    };
  }
  
  return {
    valid: true,
    message: 'Transaction verified successfully',
    confirmations: PAYMENT_CONFIG.requiredConfirmations,
    amount: paymentDetails.amount,
    currency: paymentDetails.stablecoin
  };
}

// Generate unique payment ID
function generatePaymentId() {
  return 'pay_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Payment status endpoint
app.get('/api/payments/:paymentId', (req, res) => {
  const { paymentId } = req.params;
  const paymentDetails = pendingPayments.get(paymentId);
  
  if (!paymentDetails) {
    return res.status(404).json({
      error: 'Payment not found',
      message: 'Payment ID not found or expired',
      code: 'PAYMENT_NOT_FOUND'
    });
  }
  
  res.json({
    paymentId,
    status: 'pending',
    amount: paymentDetails.amount,
    currency: paymentDetails.stablecoin,
    walletAddress: paymentDetails.walletAddress,
    expiresAt: paymentDetails.expiresAt,
    createdAt: paymentDetails.createdAt
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to CoinMachine API Server',
    endpoints: {
      'Public Endpoints (No Auth Required):': {
        'GET /api/status': 'Get public server status',
        'GET /api/hello?name=YourName': 'Public hello message',
        'POST /api/echo': 'Public echo data'
      },
      'Protected Endpoints (Auth Required):': {
        'GET /api/protected/status': 'Get protected server status',
        'GET /api/protected/hello?name=YourName': 'Protected hello message',
        'POST /api/protected/echo': 'Protected echo data'
      },
      'Token Management:': {
        'POST /api/tokens/generate': 'Generate tokens with stablecoin payment',
        'GET /api/payments/:paymentId': 'Check payment status'
      }
    },
    authentication: {
      header: 'Authorization: Bearer <token>',
      note: 'Tokens require stablecoin payment via /api/tokens/generate'
    },
    payment: {
      cost: `${PAYMENT_CONFIG.tokenCost} ${PAYMENT_CONFIG.stablecoin}`,
      network: PAYMENT_CONFIG.network,
      confirmations: PAYMENT_CONFIG.requiredConfirmations
    },
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: 'The requested endpoint does not exist',
    availableEndpoints: [
      '/api/status',
      '/api/protected/status',
      '/api/hello',
      '/api/protected/hello',
      '/api/echo',
      '/api/protected/echo',
      '/api/tokens/generate',
      '/api/payments/:paymentId'
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong on the server'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   Public (No Auth):`);
  console.log(`     GET  http://localhost:${PORT}/api/status`);
  console.log(`     GET  http://localhost:${PORT}/api/hello?name=YourName`);
  console.log(`     POST http://localhost:${PORT}/api/echo`);
  console.log(`   Protected (Auth Required):`);
  console.log(`     GET  http://localhost:${PORT}/api/protected/status`);
  console.log(`     GET  http://localhost:${PORT}/api/protected/hello?name=YourName`);
  console.log(`     POST http://localhost:${PORT}/api/protected/echo`);
  console.log(`   Token Management:`);
  console.log(`     POST http://localhost:${PORT}/api/tokens/generate`);
  console.log(`     GET  http://localhost:${PORT}/api/payments/:paymentId`);
  console.log(`\n💰 Token Cost: ${PAYMENT_CONFIG.tokenCost} ${PAYMENT_CONFIG.stablecoin}`);
  console.log(`🔗 Payment Address: ${PAYMENT_CONFIG.walletAddress}`);
});
