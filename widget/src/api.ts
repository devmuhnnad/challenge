export interface ProductData {
  name: string;
  price: string;
  url: string;
}

export interface SubscribePayload {
  email: string;
  product: ProductData;
}

export interface ApiResponse {
  ok: boolean;
  error?: string;
}

export class ApiClient {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl: string = 'http://localhost:3000', timeout: number = 5000) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
  }

  async subscribe(payload: SubscribePayload): Promise<ApiResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}/subscribe-price-drop`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();
      return data;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        return { ok: false, error: 'timeout' };
      }

      return { ok: false, error: 'network_error' };
    }
  }
}

export function getErrorMessage(error: string): string {
  const messages: Record<string, string> = {
    invalid_email: 'Please enter a valid email address.',
    already_subscribed: 'You are already subscribed to this product.',
    server_error: 'Server error. Please try again later.',
    timeout: 'Request timed out. Please try again.',
    network_error: 'Network error. Please check your connection.',
  };
  return messages[error] || 'An error occurred. Please try again.';
}
