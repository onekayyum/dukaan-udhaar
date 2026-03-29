import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Customer,
  CustomerBalance,
  CustomerInput,
  Product,
  ProductInput,
  Transaction,
  TransactionInput,
  UpdateCustomerInput,
} from "../backend.d";
import { useActor } from "./useActor";

export type { Customer, Product, Transaction, CustomerBalance };

export function useAllCustomers() {
  const { actor, isFetching } = useActor();
  return useQuery<Customer[]>({
    queryKey: ["customers"],
    queryFn: async () => {
      if (!actor) return [];
      const data = await actor.getAllCustomers();
      localStorage.setItem("dukaan_customers", JSON.stringify(data));
      return data;
    },
    enabled: !!actor && !isFetching,
    initialData: () => {
      try {
        const cached = localStorage.getItem("dukaan_customers");
        return cached ? JSON.parse(cached) : undefined;
      } catch {
        return undefined;
      }
    },
    staleTime: 30000,
  });
}

export function useAllProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      const data = await actor.getAllProducts();
      localStorage.setItem("dukaan_products", JSON.stringify(data));
      return data;
    },
    enabled: !!actor && !isFetching,
    initialData: () => {
      try {
        const cached = localStorage.getItem("dukaan_products");
        return cached ? JSON.parse(cached) : undefined;
      } catch {
        return undefined;
      }
    },
    staleTime: 30000,
  });
}

export function useAllTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: async () => {
      if (!actor) return [];
      const data = await actor.getAllTransactions();
      localStorage.setItem("dukaan_transactions", JSON.stringify(data));
      return data;
    },
    enabled: !!actor && !isFetching,
    staleTime: 30000,
  });
}

export function useCustomerTransactions(customerId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<Transaction[]>({
    queryKey: ["transactions", customerId.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCustomerTransactions(customerId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCustomerBalance(customerId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<CustomerBalance>({
    queryKey: ["balance", customerId.toString()],
    queryFn: async () => {
      if (!actor) return { totalUdhaar: 0, totalPaid: 0, remaining: 0 };
      return actor.getCustomerBalance(customerId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CustomerInput) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.addCustomer(input);
      if (result.__kind__ === "mobileNotUnique")
        throw new Error("Mobile number already exists");
      if (result.__kind__ === "notFoundError")
        throw new Error("Error adding customer");
      return result.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useUpdateCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: bigint; input: UpdateCustomerInput }) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.updateCustomer(id, input);
      if (result.__kind__ === "mobileNotUnique")
        throw new Error("Mobile number already exists");
      if (result.__kind__ === "notFoundError")
        throw new Error("Customer not found");
      return result.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useDeleteCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteCustomer(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductInput) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.addProduct(input);
      if (result.__kind__ === "barcodeNotUnique")
        throw new Error("Barcode already exists");
      if (result.__kind__ === "notFoundError")
        throw new Error("Error adding product");
      return result.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: ProductInput }) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.updateProduct(id, input);
      if (result.__kind__ === "barcodeNotUnique")
        throw new Error("Barcode already exists");
      if (result.__kind__ === "notFoundError")
        throw new Error("Product not found");
      return result.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteProduct(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useAddTransaction() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: TransactionInput) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.addTransaction(input);
      if (result.__kind__ === "notFoundError")
        throw new Error("Customer not found");
      return result.ok;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({
        queryKey: ["balance", vars.customerId.toString()],
      });
      qc.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}

export function useDeleteTransaction() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      customerId,
    }: { id: bigint; customerId: bigint }) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteTransaction(id);
      return customerId;
    },
    onSuccess: (customerId) => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["balance", customerId.toString()] });
    },
  });
}

export function useProductByBarcode() {
  const { actor } = useActor();
  return async (barcode: string): Promise<Product | null> => {
    if (!actor) return null;
    return actor.getProductByBarcode(barcode);
  };
}
