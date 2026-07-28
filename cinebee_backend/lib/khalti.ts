const KHALTI_BASE_URL = process.env.KHALTI_BASE_URL || 'https://dev.khalti.com/api/v2';
const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || '';

interface KhaltiInitiatePayload {
  amount: number;
  purchase_order_id: string;
  purchase_order_name: string;
  return_url: string;
  website_url: string;
  customer_info?: { name: string; email: string; phone?: string };
}

export interface KhaltiInitiateResponse {
  pidx: string;
  payment_url: string;
  expires_at: string;
  expires_in: number;
}

export interface KhaltiLookupResponse {
  pidx: string;
  total_amount: number;
  status: 'Completed' | 'Pending' | 'Initiated' | 'Refunded' | 'Expired' | 'User canceled' | 'Partially Refunded';
  transaction_id: string | null;
}

async function khaltiRequest<T>(path: string, payload: object): Promise<T> {
  if (!KHALTI_SECRET_KEY) {
    throw new Error('KHALTI_SECRET_KEY is not configured on the server');
  }
  const res = await fetch(`${KHALTI_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Key ${KHALTI_SECRET_KEY}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.detail || JSON.stringify(data) || 'Khalti request failed');
  }
  return data as T;
}

export function khaltiInitiate(payload: KhaltiInitiatePayload) {
  return khaltiRequest<KhaltiInitiateResponse>('/epayment/initiate/', payload);
}

export function khaltiLookup(pidx: string) {
  return khaltiRequest<KhaltiLookupResponse>('/epayment/lookup/', { pidx });
}
