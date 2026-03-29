import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useAddTransaction } from "../hooks/useQueries";
import type { Customer, CustomerBalance } from "../hooks/useQueries";
import { formatCurrency } from "../lib/formatters";

interface Props {
  customer: Customer;
  balance: CustomerBalance;
  onClose: () => void;
}

export function AddPaymentSheet({ customer, balance, onClose }: Props) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const addTransaction = useAddTransaction();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const amt = Number.parseFloat(amount);
    if (!amount || amt <= 0) return setError("Enter a valid amount");

    try {
      await addTransaction.mutateAsync({
        customerId: customer.id,
        transactionType: "payment",
        productName: "",
        amount: amt,
        note: note.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err.message);
    }
  }

  const remaining = balance.remaining;
  const amtNum = Number.parseFloat(amount) || 0;
  const newBalance = Math.max(0, remaining - amtNum);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="bg-secondary rounded-xl px-4 py-3">
        <p className="text-sm text-muted-foreground">Current Balance</p>
        <p className="text-2xl font-bold text-foreground">
          {formatCurrency(remaining)}
        </p>
      </div>

      <div>
        <Label htmlFor="pay-amount">Payment Amount (₹) *</Label>
        <Input
          id="pay-amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          inputMode="decimal"
          className="mt-1 rounded-xl text-xl h-14"
          autoFocus
          data-ocid="payment.input"
        />
      </div>

      {amtNum > 0 && (
        <div className="bg-green-50 rounded-xl px-4 py-3 flex justify-between items-center">
          <span className="text-sm text-green-700">Balance after payment</span>
          <span className="font-bold text-green-700">
            {formatCurrency(newBalance)}
          </span>
        </div>
      )}

      <div>
        <Label htmlFor="pay-note">Note (optional)</Label>
        <Input
          id="pay-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Cash payment"
          className="mt-1 rounded-xl"
          data-ocid="payment.input"
        />
      </div>

      {error && (
        <p className="text-sm text-destructive" data-ocid="payment.error_state">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={addTransaction.isPending}
        className="rounded-pill h-12 text-base"
        data-ocid="payment.submit_button"
      >
        {addTransaction.isPending ? (
          <Loader2 className="animate-spin mr-2" size={18} />
        ) : null}
        Record Payment
      </Button>
    </form>
  );
}
