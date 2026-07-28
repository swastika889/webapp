import { khaltiInitiate, khaltiLookup } from '@/lib/khalti';

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

function mockFetchOnce(status: number, body: unknown) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as unknown as typeof fetch;
}

describe('lib/khalti khaltiInitiate', () => {
  it('POSTs to the epayment/initiate endpoint with a Key authorization header', async () => {
    mockFetchOnce(200, { pidx: 'p1', payment_url: 'https://test-pay.khalti.com/?pidx=p1', expires_at: '', expires_in: 3600 });

    const result = await khaltiInitiate({
      amount: 10000,
      purchase_order_id: 'order-1',
      purchase_order_name: 'Test Order',
      return_url: 'http://localhost:3000/payment/callback',
      website_url: 'http://localhost:3000',
    });

    expect(result.pidx).toBe('p1');
    const [url, options] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toContain('/epayment/initiate/');
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toMatch(/^Key /);
    expect(JSON.parse(options.body).amount).toBe(10000);
  });

  it('throws an error containing the detail message when Khalti responds with an error', async () => {
    mockFetchOnce(401, { detail: 'Invalid token.' });
    await expect(
      khaltiInitiate({
        amount: 1000, purchase_order_id: 'x', purchase_order_name: 'x', return_url: 'x', website_url: 'x',
      })
    ).rejects.toThrow('Invalid token.');
  });
});

describe('lib/khalti khaltiLookup', () => {
  it('POSTs to the epayment/lookup endpoint with the given pidx', async () => {
    mockFetchOnce(200, { pidx: 'p1', total_amount: 10000, status: 'Completed', transaction_id: 'txn-1' });

    const result = await khaltiLookup('p1');

    expect(result.status).toBe('Completed');
    const [url, options] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toContain('/epayment/lookup/');
    expect(JSON.parse(options.body)).toEqual({ pidx: 'p1' });
  });

  it('throws when the lookup request fails', async () => {
    mockFetchOnce(400, { detail: 'Payment not found' });
    await expect(khaltiLookup('unknown')).rejects.toThrow('Payment not found');
  });
});
