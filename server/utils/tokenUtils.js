const RequestInterceptor = require('../middleware/RequestInterceptor');

/**
 * Token Utilities for testing and development
 */
class TokenUtils {
  /**
   * Generate a test token for development
   * @param {Object} userData - User data for token
   * @returns {string} JWT token
   */
  static generateTestToken(userData = {}) {
    const defaultUser = {
      id: 'test-user-123',
      email: 'test@example.com',
      role: 'user',
      ...userData
    };
    
    return RequestInterceptor.createToken(defaultUser, { expiresIn: '24h' });
  }

  /**
   * Generate an admin token for testing
   * @returns {string} JWT token
   */
  static generateAdminToken() {
    return RequestInterceptor.createToken({
      id: 'admin-user-456',
      email: 'admin@example.com',
      role: 'admin'
    }, { expiresIn: '24h' });
  }

  /**
   * Generate an expired token for testing
   * @returns {string} JWT token
   */
  static generateExpiredToken() {
    return RequestInterceptor.createToken({
      id: 'expired-user-789',
      email: 'expired@example.com',
      role: 'user'
    }, { expiresIn: '1s' }); // Expires in 1 second
  }

  /**
   * Print token information for debugging
   * @param {string} token - JWT token
   */
  static printTokenInfo(token) {
    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.decode(token);
      
      console.log('🔍 Token Information:');
      console.log('  Payload:', JSON.stringify(decoded, null, 2));
      console.log('  Expires:', new Date(decoded.exp * 1000).toISOString());
      console.log('  Issued:', new Date(decoded.iat * 1000).toISOString());
    } catch (error) {
      console.error('❌ Error decoding token:', error.message);
    }
  }

  /**
   * Get all test tokens
   * @returns {Object} Object containing different test tokens
   */
  static getAllTestTokens() {
    return {
      user: this.generateTestToken(),
      admin: this.generateAdminToken(),
      expired: this.generateExpiredToken()
    };
  }
}

module.exports = TokenUtils;
