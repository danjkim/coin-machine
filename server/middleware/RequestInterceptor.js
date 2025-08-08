const jwt = require('jsonwebtoken');

// Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_ALGORITHM = 'HS256';

/**
 * RequestInterceptor Middleware
 * 
 * This middleware intercepts requests and validates Authorization tokens.
 * It can be applied to specific routes or globally.
 * 
 * Usage:
 * - Apply to specific routes: app.use('/api/protected', RequestInterceptor.validateToken);
 * - Apply globally: app.use(RequestInterceptor.validateToken);
 * - Skip validation for certain routes: app.use(RequestInterceptor.validateToken({ skipPaths: ['/api/public'] }));
 */
class RequestInterceptor {
  /**
   * Validates JWT token from Authorization header
   * @param {Object} options - Configuration options
   * @param {Array} options.skipPaths - Array of paths to skip validation
   * @param {boolean} options.optional - If true, continues without token (for optional auth)
   * @returns {Function} Express middleware function
   */
  static validateToken(options = {}) {
    const { skipPaths = [], optional = false } = options;
    
    return (req, res, next) => {
      // Skip validation for specified paths
      if (skipPaths.some(path => req.path.startsWith(path))) {
        return next();
      }

      // Get token from Authorization header
      const authHeader = req.headers.authorization;
      
      if (!authHeader) {
        if (optional) {
          // For optional auth, continue without token
          req.user = null;
          return next();
        }
        
        return res.status(401).json({
          error: 'Authorization header missing',
          message: 'Authorization header is required',
          code: 'MISSING_AUTH_HEADER'
        });
      }

      // Check if Authorization header has correct format
      const parts = authHeader.split(' ');
      if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({
          error: 'Invalid authorization format',
          message: 'Authorization header must be in format: Bearer <token>',
          code: 'INVALID_AUTH_FORMAT'
        });
      }

      const token = parts[1];

      try {
        // Verify and decode the token
        const decoded = jwt.verify(token, JWT_SECRET, { algorithms: [JWT_ALGORITHM] });
        
        // Add user info to request object
        req.user = {
          id: decoded.id,
          email: decoded.email,
          role: decoded.role,
          iat: decoded.iat,
          exp: decoded.exp
        };
        
        // Log successful authentication
        console.log(`✅ Token validated for user: ${decoded.email || decoded.id}`);
        
        next();
      } catch (error) {
        console.log(`❌ Token validation failed: ${error.message}`);
        
        if (error.name === 'TokenExpiredError') {
          return res.status(401).json({
            error: 'Token expired',
            message: 'The provided token has expired',
            code: 'TOKEN_EXPIRED'
          });
        }
        
        if (error.name === 'JsonWebTokenError') {
          return res.status(401).json({
            error: 'Invalid token',
            message: 'The provided token is invalid',
            code: 'INVALID_TOKEN'
          });
        }
        
        return res.status(401).json({
          error: 'Token validation failed',
          message: 'Unable to validate the provided token',
          code: 'TOKEN_VALIDATION_FAILED'
        });
      }
    };
  }

  /**
   * Creates a token for testing purposes
   * @param {Object} payload - Token payload
   * @param {string} payload.id - User ID
   * @param {string} payload.email - User email
   * @param {string} payload.role - User role
   * @param {Object} options - Token options
   * @returns {string} JWT token
   */
  static createToken(payload, options = {}) {
    const { expiresIn = '24h' } = options;
    
    return jwt.sign(payload, JWT_SECRET, {
      algorithm: JWT_ALGORITHM,
      expiresIn
    });
  }

  /**
   * Middleware to log all requests (for debugging)
   * @returns {Function} Express middleware function
   */
  static logRequests() {
    return (req, res, next) => {
      const timestamp = new Date().toISOString();
      const method = req.method;
      const path = req.path;
      const userAgent = req.get('User-Agent');
      const ip = req.ip || req.connection.remoteAddress;
      
      console.log(`📝 [${timestamp}] ${method} ${path} - IP: ${ip} - UA: ${userAgent}`);
      
      // Log if user is authenticated
      if (req.user) {
        console.log(`   👤 Authenticated user: ${req.user.email || req.user.id}`);
      }
      
      next();
    };
  }

  /**
   * Middleware to add request timing
   * @returns {Function} Express middleware function
   */
  static addTiming() {
    return (req, res, next) => {
      req.startTime = Date.now();
      
      res.on('finish', () => {
        const duration = Date.now() - req.startTime;
        console.log(`⏱️  ${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
      });
      
      next();
    };
  }
}

module.exports = RequestInterceptor;
