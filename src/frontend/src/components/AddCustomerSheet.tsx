import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useAddCustomer, useUpdateCustomer } from "../hooks/useQueries";
import type { Customer } from "../hooks/useQueries";

interface Props {
  customer?: Customer;
  onClose: () => void;
}

export function AddCustomerSheet({ customer, onClose }: Props) {
  const [name, setName] = useState(customer?.name ?? "");
  const [mobile, setMobile] = useState(customer?.mobile ?? "");
  const [error, setError] = useState("");

  const addMutation = useAddCustomer();
  const updateMutation = useUpdateCustomer();
  const isPending = addMutation.isPending || updateMutation.isPending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Name is required");
    if (!/^\d{10}$/.test(mobile)) return setError("Mobile must be 10 digits");

    try {
      if (customer) {
        await updateMutation.mutateAsync({
          id: customer.id,
          input: {
            name: name.trim(),
            mobile,
            reminderEnabled: customer.reminderEnabled,
          },
        });
      } else {
        await addMutation.mutateAsync({ name: name.trim(), mobile });
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="cust-name">Customer Name *</Label>
        <Input
          id="cust-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ramesh Kumar"
          className="mt-1 rounded-xl"
          data-ocid="customer.input"
          autoFocus
        />
      </div>
      <div>
        <Label htmlFor="cust-mobile">Mobile Number *</Label>
        <Input
          id="cust-mobile"
          value={mobile}
          onChange={(e) =>
            setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
          }
          placeholder="10-digit mobile"
          inputMode="numeric"
          className="mt-1 rounded-xl"
          data-ocid="customer.input"
        />
      </div>
      {error && (
        <p
          className="text-sm text-destructive"
          data-ocid="customer.error_state"
        >
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={isPending}
        className="rounded-pill h-12 text-base"
        data-ocid="customer.submit_button"
      >
        {isPending ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
        {customer ? "Save Changes" : "Add Customer"}
      </Button>
    </form>
  );
}
