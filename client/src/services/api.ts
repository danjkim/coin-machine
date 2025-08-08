import type { 
  ServerStatus, 
  HelloResponse, 
  EchoResponse, 
  RootResponse, 
  ApiError, 
  PaymentInitiationResponse,
  PaymentVerificationResponse,
  PaymentStatusResponse
} from '../types/api';

const API_BASE_URL = 'http://localhost:3000';

class ApiService {
  private async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData: ApiError = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Public endpoints (no authentication required)
  async getPublicStatus(): Promise<ServerStatus> {
    return this.makeRequest<ServerStatus>('/api/status');
  }

  async sayPublicHello(name?: string): Promise<HelloResponse> {
    const queryParams = name ? `?name=${encodeURIComponent(name)}` : '';
    return this.makeRequest<HelloResponse>(`/api/hello${queryParams}`);
  }

  async echoPublicData(data: any): Promise<EchoResponse> {
    return this.makeRequest<EchoResponse>('/api/echo', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Protected endpoints (authentication required)
  async getProtectedStatus(token: string): Promise<ServerStatus> {
    return this.makeRequest<ServerStatus>('/api/protected/status', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  async sayProtectedHello(token: string, name?: string): Promise<HelloResponse> {
    const queryParams = name ? `?name=${encodeURIComponent(name)}` : '';
    return this.makeRequest<HelloResponse>(`/api/protected/hello${queryParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
  }

  async echoProtectedData(token: string, data: any): Promise<EchoResponse> {
    return this.makeRequest<EchoResponse>('/api/protected/echo', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data),
    });
  }

  // Payment-based token generation
  async initiateTokenPayment(type: string = 'user', userData: any = {}): Promise<PaymentInitiationResponse> {
    return this.makeRequest<PaymentInitiationResponse>('/api/tokens/generate', {
      method: 'POST',
      body: JSON.stringify({ type, userData }),
    });
  }

  async verifyPaymentAndGenerateToken(
    paymentId: string, 
    transactionId: string, 
    type: string = 'user', 
    userData: any = {}
  ): Promise<PaymentVerificationResponse> {
    return this.makeRequest<PaymentVerificationResponse>('/api/tokens/generate', {
      method: 'POST',
      body: JSON.stringify({ 
        paymentId, 
        transactionId, 
        type, 
        userData 
      }),
    });
  }

  async getPaymentStatus(paymentId: string): Promise<PaymentStatusResponse> {
    return this.makeRequest<PaymentStatusResponse>(`/api/payments/${paymentId}`);
  }

  // Root endpoint
  async getRootInfo(): Promise<RootResponse> {
    return this.makeRequest<RootResponse>('/');
  }
}

export const apiService = new ApiService();
