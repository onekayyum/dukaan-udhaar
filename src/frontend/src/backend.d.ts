import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type BarcodeNotUniqueError = string;
export interface ProductInput {
    name: string;
    barcode: string;
    price: number;
}
export type CustomerResult = {
    __kind__: "ok";
    ok: Customer;
} | {
    __kind__: "mobileNotUnique";
    mobileNotUnique: MobileNotUniqueError;
} | {
    __kind__: "notFoundError";
    notFoundError: CustomerNotFoundError;
};
export type TransactionResult = {
    __kind__: "ok";
    ok: Transaction;
} | {
    __kind__: "notFoundError";
    notFoundError: TransactionNotFoundError;
};
export type TransactionNotFoundError = string;
export type ProductResult = {
    __kind__: "ok";
    ok: Product;
} | {
    __kind__: "barcodeNotUnique";
    barcodeNotUnique: BarcodeNotUniqueError;
} | {
    __kind__: "notFoundError";
    notFoundError: ProductNotFoundError;
};
export interface Customer {
    id: bigint;
    name: string;
    createdAt: bigint;
    reminderEnabled: boolean;
    mobile: string;
}
export type ProductNotFoundError = string;
export interface CustomerInput {
    name: string;
    mobile: string;
}
export interface Transaction {
    id: bigint;
    transactionType: string;
    note: string;
    productName: string;
    timestamp: bigint;
    customerId: bigint;
    amount: number;
}
export interface UpdateCustomerInput {
    name: string;
    reminderEnabled: boolean;
    mobile: string;
}
export type MobileNotUniqueError = string;
export interface CustomerBalance {
    totalPaid: number;
    totalUdhaar: number;
    remaining: number;
}
export type CustomerNotFoundError = string;
export interface TransactionInput {
    transactionType: string;
    note: string;
    productName: string;
    customerId: bigint;
    amount: number;
}
export interface Product {
    id: bigint;
    name: string;
    createdAt: bigint;
    barcode: string;
    price: number;
}
export interface backendInterface {
    addCustomer(input: CustomerInput): Promise<CustomerResult>;
    addProduct(input: ProductInput): Promise<ProductResult>;
    addTransaction(input: TransactionInput): Promise<TransactionResult>;
    deleteCustomer(id: bigint): Promise<CustomerResult>;
    deleteProduct(id: bigint): Promise<ProductResult>;
    deleteTransaction(id: bigint): Promise<TransactionResult>;
    getAllCustomers(): Promise<Array<Customer>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllTransactions(): Promise<Array<Transaction>>;
    getCustomerBalance(customerId: bigint): Promise<CustomerBalance>;
    getCustomerById(id: bigint): Promise<Customer | null>;
    getCustomerTransactions(customerId: bigint): Promise<Array<Transaction>>;
    getProductByBarcode(barcode: string): Promise<Product | null>;
    updateCustomer(id: bigint, input: UpdateCustomerInput): Promise<CustomerResult>;
    updateProduct(id: bigint, input: ProductInput): Promise<ProductResult>;
}
