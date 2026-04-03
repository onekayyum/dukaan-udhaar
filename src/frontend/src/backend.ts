import type {
  backendInterface,
  Customer,
  CustomerBalance,
  CustomerInput,
  CustomerResult,
  Product,
  ProductInput,
  ProductResult,
  Transaction,
  TransactionInput,
  TransactionResult,
  UpdateCustomerInput,
} from './backend.d';

export type {
  backendInterface,
  Customer,
  CustomerBalance,
  CustomerInput,
  CustomerResult,
  Product,
  ProductInput,
  ProductResult,
  Transaction,
  TransactionInput,
  TransactionResult,
  UpdateCustomerInput,
};

export interface CreateActorOptions {
  baseUrl?: string;
}

const toBigIntCustomer = (customer: any): Customer => ({
  ...customer,
  id: BigInt(customer.id),
  createdAt: BigInt(customer.createdAt),
});

const toBigIntProduct = (product: any): Product => ({
  ...product,
  id: BigInt(product.id),
  createdAt: BigInt(product.createdAt),
});

const toBigIntTransaction = (tx: any): Transaction => ({
  ...tx,
  id: BigInt(tx.id),
  customerId: BigInt(tx.customerId),
  timestamp: BigInt(tx.timestamp),
});

const stringifyBigInt = (_k: string, value: unknown) =>
  typeof value === 'bigint' ? value.toString() : value;

async function request<T>(
  baseUrl: string,
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

class HttpBackend implements backendInterface {
  constructor(private readonly baseUrl: string) {}

  async addCustomer(input: CustomerInput): Promise<CustomerResult> {
    const result: any = await request(this.baseUrl, '/api/addCustomer', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return result.__kind__ === 'ok'
      ? { __kind__: 'ok', ok: toBigIntCustomer(result.ok) }
      : result;
  }

  async addProduct(input: ProductInput): Promise<ProductResult> {
    const result: any = await request(this.baseUrl, '/api/addProduct', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return result.__kind__ === 'ok'
      ? { __kind__: 'ok', ok: toBigIntProduct(result.ok) }
      : result;
  }

  async addTransaction(input: TransactionInput): Promise<TransactionResult> {
    const result: any = await request(this.baseUrl, '/api/addTransaction', {
      method: 'POST',
      body: JSON.stringify(input, stringifyBigInt),
    });
    return result.__kind__ === 'ok'
      ? { __kind__: 'ok', ok: toBigIntTransaction(result.ok) }
      : result;
  }

  async deleteCustomer(id: bigint): Promise<CustomerResult> {
    const result: any = await request(this.baseUrl, '/api/deleteCustomer', {
      method: 'POST',
      body: JSON.stringify({ id: id.toString() }),
    });
    return result.__kind__ === 'ok'
      ? { __kind__: 'ok', ok: toBigIntCustomer(result.ok) }
      : result;
  }

  async deleteProduct(id: bigint): Promise<ProductResult> {
    const result: any = await request(this.baseUrl, '/api/deleteProduct', {
      method: 'POST',
      body: JSON.stringify({ id: id.toString() }),
    });
    return result.__kind__ === 'ok'
      ? { __kind__: 'ok', ok: toBigIntProduct(result.ok) }
      : result;
  }

  async deleteTransaction(id: bigint): Promise<TransactionResult> {
    const result: any = await request(this.baseUrl, '/api/deleteTransaction', {
      method: 'POST',
      body: JSON.stringify({ id: id.toString() }),
    });
    return result.__kind__ === 'ok'
      ? { __kind__: 'ok', ok: toBigIntTransaction(result.ok) }
      : result;
  }

  async getAllCustomers(): Promise<Array<Customer>> {
    const rows: any[] = await request(this.baseUrl, '/api/getAllCustomers');
    return rows.map(toBigIntCustomer);
  }

  async getAllProducts(): Promise<Array<Product>> {
    const rows: any[] = await request(this.baseUrl, '/api/getAllProducts');
    return rows.map(toBigIntProduct);
  }

  async getAllTransactions(): Promise<Array<Transaction>> {
    const rows: any[] = await request(this.baseUrl, '/api/getAllTransactions');
    return rows.map(toBigIntTransaction);
  }

  async getCustomerBalance(customerId: bigint): Promise<CustomerBalance> {
    return request(this.baseUrl, `/api/getCustomerBalance/${customerId.toString()}`);
  }

  async getCustomerById(id: bigint): Promise<Customer | null> {
    const customer = await request<any | null>(
      this.baseUrl,
      `/api/getCustomerById/${id.toString()}`,
    );
    return customer ? toBigIntCustomer(customer) : null;
  }

  async getCustomerTransactions(customerId: bigint): Promise<Array<Transaction>> {
    const rows: any[] = await request(
      this.baseUrl,
      `/api/getCustomerTransactions/${customerId.toString()}`,
    );
    return rows.map(toBigIntTransaction);
  }

  async getProductByBarcode(barcode: string): Promise<Product | null> {
    const product = await request<any | null>(
      this.baseUrl,
      `/api/getProductByBarcode/${encodeURIComponent(barcode)}`,
    );
    return product ? toBigIntProduct(product) : null;
  }

  async updateCustomer(id: bigint, input: UpdateCustomerInput): Promise<CustomerResult> {
    const result: any = await request(this.baseUrl, '/api/updateCustomer', {
      method: 'POST',
      body: JSON.stringify({ id: id.toString(), input }),
    });
    return result.__kind__ === 'ok'
      ? { __kind__: 'ok', ok: toBigIntCustomer(result.ok) }
      : result;
  }

  async updateProduct(id: bigint, input: ProductInput): Promise<ProductResult> {
    const result: any = await request(this.baseUrl, '/api/updateProduct', {
      method: 'POST',
      body: JSON.stringify({ id: id.toString(), input }),
    });
    return result.__kind__ === 'ok'
      ? { __kind__: 'ok', ok: toBigIntProduct(result.ok) }
      : result;
  }
}

export function createActor(_canisterId: string, _u?: unknown, _d?: unknown, options?: CreateActorOptions): backendInterface {
  const baseUrl = options?.baseUrl ?? '';
  return new HttpBackend(baseUrl);
}
