
// lib/api-client.ts
type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'HEAD';
  headers?: Record<string, string>;
  body?: any;
  params?: Record<string, string | number | boolean>;
  timeout?: number;
  signal?: AbortSignal;
};

export class ApiClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;
  private defaultTimeout: number;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    };
    this.defaultTimeout = 8000; // 8 second default timeout
  }

  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
    let url = `${this.baseUrl}${endpoint}`;
    
    if (params) {
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      });
      url += `?${queryParams.toString()}`;
    }

    return url;
  }

  private createTimeoutPromise(timeoutMs: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        reject(new ApiError('Request timeout', 408));
      }, timeoutMs);
    });
  }

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const url = this.buildUrl(endpoint, options.params);
    const headers = {
      ...this.defaultHeaders,
      ...options.headers,
    };

    const timeout = options.timeout || this.defaultTimeout;
    const signal = options.signal;

    const config: RequestInit = {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal,
    };

    try {
      // Create timeout promise
      const timeoutPromise = this.createTimeoutPromise(timeout);
      
      // Race between actual request and timeout
      const response = await Promise.race([
        fetch(url, config),
        timeoutPromise
      ]) as Response;

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          errorData.message || `Request failed with status ${response.status}`,
          response.status
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      // Handle abort errors
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ApiError('Request aborted', 499);
      }
      
      throw new ApiError('Network error', 0);
    }
  }

  async authenticatedRequest<T>(endpoint: string, token: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
      },
      timeout: options.timeout || 5000, // Shorter timeout for authenticated requests
    });
  }

  // Method to preload critical endpoints
  async preloadEndpoint(endpoint: string, options: RequestOptions = {}): Promise<void> {
    try {
      // Use a very short timeout for preloading
      await this.request(endpoint, { 
        ...options, 
        timeout: 2000,
        method: 'HEAD' // Just check if endpoint is available
      });
    } catch (error) {
      // Silently fail preloading - it's just optimization
      console.debug('Preload failed for:', endpoint, error);
    }
  }
}

export class ApiError extends Error {
  public status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Create a singleton instance
// export const apiClient = new ApiClient('https://blakbingo.com/api');
export const apiClient = new ApiClient('https://localhost:7021/api');