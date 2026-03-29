import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  useCustomerBalance,
  useCustomerTransactions,
  useDeleteTransaction,
} from "../hooks/useQueries";
import type { Customer, Transaction } from "../hooks/useQueries";
import { formatCurrency, formatDate } from "../lib/formatters";

const SKELETON_KEYS = ["sk-1", "sk-2", "sk-3", "sk-4"];

interface Props {
  customer: Customer;
  onBack: () => void;
}

export function TransactionHistory({ customer, onBack }: Props) {
  const [filter, setFilter] = useState<"all" | "udhaar" | "payment">("all");
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const { data: transactions = [], isLoading } = useCustomerTransactions(
    customer.id,
  );
  const { data: balance = { totalUdhaar: 0, totalPaid: 0, remaining: 0 } } =
    useCustomerBalance(customer.id);
  const deleteTransaction = useDeleteTransaction();

  const sorted = [...transactions].sort((a: Transaction, b: Transaction) =>
    Number(b.timestamp - a.timestamp),
  );
  const filtered = sorted.filter(
    (t: Transaction) => filter === "all" || t.transactionType === filter,
  );

  async function handleDelete() {
    if (!deleteId) return;
    await deleteTransaction.mutateAsync({
      id: deleteId,
      customerId: customer.id,
    });
    setDeleteId(null);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-primary px-4 pt-10 pb-5">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-white/10 rounded-full"
            onClick={onBack}
            data-ocid="history.secondary_button"
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-lg font-bold text-primary-foreground">
              {customer.name}
            </h1>
            <p className="text-sm text-primary-foreground/70">
              Transaction History
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4">
        <Tabs
          value={filter}
          onValueChange={(v) => setFilter(v as "all" | "udhaar" | "payment")}
        >
          <TabsList className="w-full rounded-xl">
            <TabsTrigger
              value="all"
              className="flex-1 rounded-lg"
              data-ocid="history.tab"
            >
              All
            </TabsTrigger>
            <TabsTrigger
              value="udhaar"
              className="flex-1 rounded-lg"
              data-ocid="history.tab"
            >
              Udhaar
            </TabsTrigger>
            <TabsTrigger
              value="payment"
              className="flex-1 rounded-lg"
              data-ocid="history.tab"
            >
              Payments
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 pb-24 space-y-2">
        {isLoading ? (
          SKELETON_KEYS.map((k) => (
            <Skeleton key={k} className="h-16 rounded-2xl" />
          ))
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="history.empty_state"
          >
            <p className="font-semibold text-foreground">No transactions</p>
            <p className="text-sm text-muted-foreground">
              No {filter === "all" ? "" : filter} transactions yet
            </p>
          </div>
        ) : (
          filtered.map((txn: Transaction, i: number) => (
            <div
              key={txn.id.toString()}
              className="bg-card rounded-2xl shadow-card p-4 flex items-center gap-3"
              data-ocid={`history.item.${i + 1}`}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${txn.transactionType === "udhaar" ? "bg-red-50" : "bg-green-50"}`}
              >
                {txn.transactionType === "udhaar" ? (
                  <ArrowUpRight size={18} className="text-red-500" />
                ) : (
                  <ArrowDownLeft size={18} className="text-green-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">
                  {txn.productName || txn.note || "—"}
                </p>
                {txn.note && txn.productName && (
                  <p className="text-xs text-muted-foreground truncate">
                    {txn.note}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {formatDate(txn.timestamp)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="text-right">
                  <p
                    className={`font-bold ${txn.transactionType === "udhaar" ? "text-red-500" : "text-green-600"}`}
                  >
                    {txn.transactionType === "udhaar" ? "+" : "-"}
                    {formatCurrency(txn.amount)}
                  </p>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${txn.transactionType === "udhaar" ? "bg-red-50 text-red-600" : "bg-green-50 text-green-700"}`}
                  >
                    {txn.transactionType}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 text-muted-foreground hover:text-destructive"
                  onClick={() => setDeleteId(txn.id)}
                  data-ocid={`history.delete_button.${i + 1}`}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="sticky bottom-0 bg-card border-t border-border px-4 py-4 shadow-card">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground font-medium">Total Due</span>
          <span
            className={`text-2xl font-bold ${balance.remaining > 0 ? "text-destructive" : "text-green-600"}`}
          >
            {formatCurrency(balance.remaining)}
          </span>
        </div>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent data-ocid="history.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the transaction and update the balance.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="history.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDelete}
              data-ocid="history.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
