import React, { useState } from 'react';
import { apiService } from '../services/api';
import type { 
  ServerStatus, 
  HelloResponse, 
  EchoResponse, 
  RootResponse, 
  PaymentInitiationResponse,
  PaymentVerificationResponse,
  PaymentStatusResponse
} from '../types/api';
import './ApiClient.css';

type ApiResponse = ServerStatus | HelloResponse | EchoResponse | RootResponse | PaymentInitiationResponse | PaymentVerificationResponse | PaymentStatusResponse | null;

const ApiClient: React.FC = () => {
  const [response, setResponse] = useState<ApiResponse>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helloName, setHelloName] = useState('');
  const [echoData, setEchoData] = useState('{"message": "Hello from client!", "number": 42}');
  const [token, setToken] = useState('');
  const [tokenType, setTokenType] = useState('user');
  
  // Payment state
  const [paymentId, setPaymentId] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  const [paymentStep, setPaymentStep] = useState<'init' | 'payment' | 'verify'>('init');

  const handleApiCall = async (apiCall: () => Promise<any>) => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await apiCall();
      setResponse(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Public endpoints
  const handleGetPublicStatus = () => {
    handleApiCall(() => apiService.getPublicStatus());
  };

  const handleSayPublicHello = () => {
    handleApiCall(() => apiService.sayPublicHello(helloName || undefined));
  };

  const handleEchoPublicData = () => {
    try {
      const parsedData = JSON.parse(echoData);
      handleApiCall(() => apiService.echoPublicData(parsedData));
    } catch (err) {
      setError('Invalid JSON data');
    }
  };

  // Protected endpoints
  const handleGetProtectedStatus = () => {
    if (!token) {
      setError('Token is required for protected endpoints');
      return;
    }
    handleApiCall(() => apiService.getProtectedStatus(token));
  };

  const handleSayProtectedHello = () => {
    if (!token) {
      setError('Token is required for protected endpoints');
      return;
    }
    handleApiCall(() => apiService.sayProtectedHello(token, helloName || undefined));
  };

  const handleEchoProtectedData = () => {
    if (!token) {
      setError('Token is required for protected endpoints');
      return;
    }
    try {
      const parsedData = JSON.parse(echoData);
      handleApiCall(() => apiService.echoProtectedData(token, parsedData));
    } catch (err) {
      setError('Invalid JSON data');
    }
  };

  // Payment-based token generation
  const handleInitiatePayment = () => {
    handleApiCall(async () => {
      const result = await apiService.initiateTokenPayment(tokenType);
      setPaymentId(result.paymentId);
      setPaymentDetails(result.paymentDetails);
      setPaymentStep('payment');
      return result;
    });
  };

  const handleVerifyPayment = () => {
    if (!transactionId) {
      setError('Transaction ID is required');
      return;
    }
    handleApiCall(async () => {
      const result = await apiService.verifyPaymentAndGenerateToken(paymentId, transactionId, tokenType);
      setToken(result.token);
      setPaymentStep('init');
      setPaymentId('');
      setTransactionId('');
      setPaymentDetails(null);
      return result;
    });
  };

  const handleCheckPaymentStatus = () => {
    if (!paymentId) {
      setError('Payment ID is required');
      return;
    }
    handleApiCall(() => apiService.getPaymentStatus(paymentId));
  };

  const handleGetRoot = () => {
    handleApiCall(() => apiService.getRootInfo());
  };

  const resetPaymentFlow = () => {
    setPaymentStep('init');
    setPaymentId('');
    setTransactionId('');
    setPaymentDetails(null);
    setResponse(null);
    setError(null);
  };

  return (
    <div className="api-client">
      <h1>CoinMachine API Client</h1>
      <p className="subtitle">Test your Express server APIs with stablecoin payment authentication</p>

      {/* Payment Flow Section */}
      <div className="payment-section">
        <h3>💰 Token Generation with Payment</h3>
        
        {paymentStep === 'init' && (
          <div className="payment-init">
            <div className="payment-controls">
              <select 
                value={tokenType} 
                onChange={(e) => setTokenType(e.target.value)}
                className="token-select"
              >
                <option value="user">User Token</option>
                <option value="admin">Admin Token</option>
                <option value="expired">Expired Token</option>
              </select>
              <button 
                onClick={handleInitiatePayment}
                disabled={loading}
                className="api-button payment"
              >
                {loading ? 'Initiating...' : 'Start Payment Process'}
              </button>
            </div>
          </div>
        )}

        {paymentStep === 'payment' && paymentDetails && (
          <div className="payment-details">
            <h4>Payment Instructions</h4>
            <div className="payment-info">
              <p><strong>Amount:</strong> {paymentDetails.amount} {paymentDetails.currency}</p>
              <p><strong>Wallet Address:</strong> <code>{paymentDetails.walletAddress}</code></p>
              <p><strong>Network:</strong> {paymentDetails.network}</p>
              <p><strong>Payment ID:</strong> <code>{paymentId}</code></p>
              <p><strong>Expires:</strong> {new Date(paymentDetails.expiresAt).toLocaleString()}</p>
            </div>
            
            <div className="payment-instructions">
              <h5>Instructions:</h5>
              <ol>
                <li>Send exactly {paymentDetails.amount} {paymentDetails.currency} to the wallet address</li>
                <li>Include the Payment ID "{paymentId}" in the transaction memo/note</li>
                <li>Wait for 3 blockchain confirmations</li>
                <li>Enter the transaction ID below and click "Verify Payment"</li>
              </ol>
            </div>

            <div className="payment-actions">
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter transaction ID (e.g., 0x1234...)"
                className="transaction-input"
              />
              <div className="payment-buttons">
                <button 
                  onClick={handleVerifyPayment}
                  disabled={loading || !transactionId}
                  className="api-button verify"
                >
                  {loading ? 'Verifying...' : 'Verify Payment & Generate Token'}
                </button>
                <button 
                  onClick={handleCheckPaymentStatus}
                  disabled={loading}
                  className="api-button status"
                >
                  {loading ? 'Checking...' : 'Check Payment Status'}
                </button>
                <button 
                  onClick={resetPaymentFlow}
                  className="api-button reset"
                >
                  Reset Payment Flow
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Current Token Display */}
      <div className="token-section">
        <h3>🔑 Current Token</h3>
        <div className="token-display">
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="No token available. Generate one using payment above."
            className="token-input"
          />
        </div>
      </div>

      <div className="api-buttons">
        {/* Public Endpoints */}
        <div className="api-section public">
          <h3>🌐 Public Endpoints (No Auth)</h3>
          
          <div className="endpoint-group">
            <h4>Server Status</h4>
            <button 
              onClick={handleGetPublicStatus}
              disabled={loading}
              className="api-button public"
            >
              {loading ? 'Loading...' : 'Get Public Status'}
            </button>
          </div>

          <div className="endpoint-group">
            <h4>Say Hello</h4>
            <div className="input-group">
              <input
                type="text"
                value={helloName}
                onChange={(e) => setHelloName(e.target.value)}
                placeholder="Enter your name (optional)"
                className="text-input"
              />
              <button 
                onClick={handleSayPublicHello}
                disabled={loading}
                className="api-button public"
              >
                {loading ? 'Loading...' : 'Say Public Hello'}
              </button>
            </div>
          </div>

          <div className="endpoint-group">
            <h4>Echo Data</h4>
            <div className="input-group">
              <textarea
                value={echoData}
                onChange={(e) => setEchoData(e.target.value)}
                placeholder="Enter JSON data to echo"
                className="json-input"
                rows={4}
              />
              <button 
                onClick={handleEchoPublicData}
                disabled={loading}
                className="api-button public"
              >
                {loading ? 'Loading...' : 'Echo Public Data'}
              </button>
            </div>
          </div>
        </div>

        {/* Protected Endpoints */}
        <div className="api-section protected">
          <h3>🔒 Protected Endpoints (Auth Required)</h3>
          
          <div className="endpoint-group">
            <h4>Server Status</h4>
            <button 
              onClick={handleGetProtectedStatus}
              disabled={loading || !token}
              className="api-button protected"
            >
              {loading ? 'Loading...' : 'Get Protected Status'}
            </button>
          </div>

          <div className="endpoint-group">
            <h4>Say Hello</h4>
            <div className="input-group">
              <input
                type="text"
                value={helloName}
                onChange={(e) => setHelloName(e.target.value)}
                placeholder="Enter your name (optional)"
                className="text-input"
              />
              <button 
                onClick={handleSayProtectedHello}
                disabled={loading || !token}
                className="api-button protected"
              >
                {loading ? 'Loading...' : 'Say Protected Hello'}
              </button>
            </div>
          </div>

          <div className="endpoint-group">
            <h4>Echo Data</h4>
            <div className="input-group">
              <textarea
                value={echoData}
                onChange={(e) => setEchoData(e.target.value)}
                placeholder="Enter JSON data to echo"
                className="json-input"
                rows={4}
              />
              <button 
                onClick={handleEchoProtectedData}
                disabled={loading || !token}
                className="api-button protected"
              >
                {loading ? 'Loading...' : 'Echo Protected Data'}
              </button>
            </div>
          </div>
        </div>

        {/* Server Info */}
        <div className="api-section">
          <h3>📋 Server Info</h3>
          <button 
            onClick={handleGetRoot}
            disabled={loading}
            className="api-button"
          >
            {loading ? 'Loading...' : 'Get Server Info'}
          </button>
        </div>
      </div>

      <div className="response-section">
        <h3>Response</h3>
        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Making API request...</p>
          </div>
        )}
        
        {error && (
          <div className="error">
            <h4>Error:</h4>
            <pre>{error}</pre>
          </div>
        )}
        
        {response && !loading && (
          <div className="response">
            <h4>Success Response:</h4>
            <pre>{JSON.stringify(response, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiClient;
