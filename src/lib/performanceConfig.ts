// src/lib/performanceConfig.ts

export const PERFORMANCE_CONFIG = {
  // Login performance settings
  LOGIN: {
    TIMEOUT_MS: 10000, // 10 seconds
    RETRY_DELAY_MS: 2000, // 2 seconds
    MAX_RETRIES: 2,
    AUTO_RETRY_ENABLED: true,
  },

  // Cache settings
  CACHE: {
    TOKEN_CACHE_DURATION: 30 * 1000, // 30 seconds
    SETTINGS_CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
    USER_DATA_CACHE_DURATION: 60 * 60 * 1000, // 1 hour
    MAX_CACHE_SIZE: 100,
  },

  // API settings
  API: {
    TIMEOUT_MS: 8000, // 8 seconds
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY_MS: 1000, // 1 second
  },

  // Audio settings
  AUDIO: {
    LAZY_LOAD_ENABLED: true,
    PRELOAD_DELAY_MS: 100, // 100ms delay before preloading
    MAX_CONCURRENT_LOADS: 5,
  },

  // Middleware settings
  MIDDLEWARE: {
    CACHE_ENABLED: true,
    CACHE_DURATION: 30 * 1000, // 30 seconds
    SKIP_STATIC_ASSETS: true,
  },

  // Provider settings
  PROVIDERS: {
    LAZY_LOAD_ENABLED: true,
    LOAD_DELAY_MS: 100, // 100ms delay after authentication
  },

  // Development settings
  DEVELOPMENT: {
    PERFORMANCE_MONITORING: process.env.NODE_ENV === 'development',
    DEBUG_LOGGING: process.env.NODE_ENV === 'development',
  },
} as const;

// Performance optimization: Feature flags
export const FEATURE_FLAGS = {
  ENABLE_PERFORMANCE_MONITORING: PERFORMANCE_CONFIG.DEVELOPMENT.PERFORMANCE_MONITORING,
  ENABLE_LAZY_LOADING: true,
  ENABLE_CACHING: true,
  ENABLE_AUTO_RETRY: PERFORMANCE_CONFIG.LOGIN.AUTO_RETRY_ENABLED,
  ENABLE_PREWARMING: true,
} as const;

// Performance optimization: Environment-specific settings
export const getPerformanceSettings = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const isDevelopment = process.env.NODE_ENV === 'development';

  return {
    ...PERFORMANCE_CONFIG,
    // Production optimizations
    PRODUCTION: {
      ...PERFORMANCE_CONFIG,
      LOGIN: {
        ...PERFORMANCE_CONFIG.LOGIN,
        TIMEOUT_MS: isProduction ? 15000 : PERFORMANCE_CONFIG.LOGIN.TIMEOUT_MS,
      },
      CACHE: {
        ...PERFORMANCE_CONFIG.CACHE,
        TOKEN_CACHE_DURATION: isProduction ? 60 * 1000 : PERFORMANCE_CONFIG.CACHE.TOKEN_CACHE_DURATION,
      },
    },
    // Development optimizations
    DEVELOPMENT: {
      ...PERFORMANCE_CONFIG,
      LOGIN: {
        ...PERFORMANCE_CONFIG.LOGIN,
        TIMEOUT_MS: isDevelopment ? 5000 : PERFORMANCE_CONFIG.LOGIN.TIMEOUT_MS,
      },
    },
  };
};
