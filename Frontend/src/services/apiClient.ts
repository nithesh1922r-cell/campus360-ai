export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export function mockDelay<T>(data: T, ms = 380): Promise<T> {
  return new Promise(resolve => setTimeout(() => resolve(data), ms));
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? '';
    let message = `Request failed with status ${response.status}`;

    if (contentType.includes('application/json')) {
      const payload = await response.json().catch(() => null);
      if (payload && typeof payload === 'object') {
        if (typeof (payload as any).detail === 'string') {
          message = (payload as any).detail;
        } else if (payload && typeof (payload as any).detail === 'object' && (payload as any).detail?.message) {
          message = (payload as any).detail.message;
        } else {
          message = JSON.stringify(payload);
        }
      }
    } else {
      const errorText = await response.text();
      message = errorText || message;
    }

    throw new Error(message);
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return response.json() as Promise<T>;
  }

  return response.text() as unknown as Promise<T>;
}
