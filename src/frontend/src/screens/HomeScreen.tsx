import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCw, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AddCustomerSheet } from "../components/AddCustomerSheet";
import { useAllCustomers, useAllTransactions } from "../hooks/useQueries";
import type { Customer, Transaction } from "../hooks/useQueries";
import { daysSince, formatCurrency } from "../lib/formatters";

interface Props {
  onSelectCustomer: (customer: Customer) => void;
}

export function HomeScreen({ onSelectCustomer }: Props) {
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const { data: customers = [], isLoading, refetch } = useAllCustomers();
  const { data: transactions = [] } = useAllTransactions();
  const qc = useQueryClient();

  function getBalance(customer: Customer): number {
    const txns = transactions.filter(
      (t: Transaction) =>
        t.customerId === customer.id ||
        t.customerId.toString() === customer.id.toString(),
    );
    const udhaar = txns
      .filter((t: Transaction) => t.transactionType === "udhaar")
      .reduce((s: number, t: Transaction) => s + t.amount, 0);
    const paid = txns
      .filter((t: Transaction) => t.transactionType === "payment")
      .reduce((s: number, t: Transaction) => s + t.amount, 0);
    return Math.max(0, udhaar - paid);
  }

  function getLastUdhaarDays(customer: Customer): number | null {
    const udhaars = transactions
      .filter(
        (t: Transaction) =>
          (t.customerId === customer.id ||
            t.customerId.toString() === customer.id.toString()) &&
          t.transactionType === "udhaar",
      )
      .sort((a: Transaction, b: Transaction) =>
        Number(b.timestamp - a.timestamp),
      );
    if (udhaars.length === 0) return null;
    return daysSince(udhaars[0].timestamp);
  }

  const filtered = customers.filter(
    (c: Customer) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.mobile.includes(search),
  );

  const sorted = [...filtered].sort((a, b) => getBalance(b) - getBalance(a));

  async function handleRefresh() {
    await qc.invalidateQueries();
    refetch();
  }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-primary px-4 pt-10 pb-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-primary-foreground">
              Dukaan Udhaar
            </h1>
            <p className="text-sm text-primary-foreground/70">
              {customers.length} customers
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-white/10 rounded-full"
              onClick={handleRefresh}
              data-ocid="home.secondary_button"
            >
              <RefreshCw size={18} />
            </Button>
            <Button
              type="button"
              size="icon"
              className="bg-white text-primary hover:bg-white/90 rounded-full w-10 h-10"
              onClick={() => setShowAdd(true)}
              data-ocid="home.primary_button"
            >
              <Plus size={20} />
            </Button>
          </div>
        </div>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or mobile..."
            className="pl-9 rounded-xl bg-white/95 border-0 h-11"
            data-ocid="home.search_input"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))
        ) : sorted.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="customer.empty_state"
          >
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4">
              <Plus size={28} className="text-muted-foreground" />
            </div>
            <p className="font-semibold text-foreground">
              {search ? "No customers found" : "No customers yet"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {search
                ? "Try a different search"
                : "Tap + to add your first customer"}
            </p>
          </div>
        ) : (
          <AnimatePresence>
            {sorted.map((customer: Customer, i: number) => {
              const balance = getBalance(customer);
              const lastDays = getLastUdhaarDays(customer);
              const isHighBalance = balance > 500;
              const isDue7 = lastDays !== null && lastDays >= 7 && balance > 0;

              return (
                <motion.div
                  key={customer.id.toString()}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  data-ocid={`customer.item.${i + 1}`}
                >
                  <button
                    type="button"
                    className="w-full text-left bg-card rounded-2xl shadow-card p-4 active:scale-[0.98] transition-transform"
                    onClick={() => onSelectCustomer(customer)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold text-base shrink-0">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">
                            {customer.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {customer.mobile}
                          </p>
                          <div className="flex gap-1.5 mt-1 flex-wrap">
                            {isHighBalance && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-medium">
                                High Balance
                              </span>
                            )}
                            {isDue7 && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-medium">
                                Due 7+ days
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-bold text-lg ${
                            balance > 0
                              ? "text-destructive"
                              : "text-status-success"
                          }`}
                        >
                          {formatCurrency(balance)}
                        </p>
                        <p className="text-xs text-muted-foreground">due</p>
                      </div>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      <Sheet open={showAdd} onOpenChange={setShowAdd}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl pb-8"
          data-ocid="customer.modal"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Add Customer</SheetTitle>
          </SheetHeader>
          <AddCustomerSheet onClose={() => setShowAdd(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
