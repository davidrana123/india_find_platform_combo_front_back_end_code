/**
 * Logger utility for future logging implementation
 * Currently uses console, but can be extended to use Winston, Morgan, or other logging libraries
 */

const LOG_LEVELS = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug',
};

class Logger {
  constructor() {
    this.level = process.env.LOG_LEVEL || 'info';
  }

  /**
   * Log error messages
   */
  error(message, meta = {}) {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, meta);
    // Future: Send to external logging service (e.g., Sentry, LogRocket)
  }

  /**
   * Log warning messages
   */
  warn(message, meta = {}) {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, meta);
  }

  /**
   * Log info messages
   */
  info(message, meta = {}) {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, meta);
  }

  /**
   * Log debug messages
   */
  debug(message, meta = {}) {
    if (this.level === 'debug') {
      console.log(`[DEBUG] ${new Date().toISOString()} - ${message}`, meta);
    }
  }

  /**
   * Log HTTP requests (middleware compatible)
   */
  http(req, res, next) {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      const message = `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`;
      
      if (res.statusCode >= 500) {
        this.error(message);
      } else if (res.statusCode >= 400) {
        this.warn(message);
      } else {
        this.info(message);
      }
    });

    if (next) next();
  }
}

// Export singleton instance
export default new Logger();

// Export class for testing
export { Logger, LOG_LEVELS };
