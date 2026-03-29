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
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import {
  ArrowLeft,
  Bell,
  CreditCard,
  History,
  Pencil,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { AddCustomerSheet } from "../components/AddCustomerSheet";
import { AddPaymentSheet } from "../components/AddPaymentSheet";
import { AddUdhaarSheet } from "../components/AddUdhaarSheet";
import {
  useCustomerBalance,
  useDeleteCustomer,
  useUpdateCustomer,
} from "../hooks/useQueries";
import type { Customer } from "../hooks/useQueries";
import { formatCurrency } from "../lib/formatters";

interface Props {
  customer: Customer;
  onBack: () => void;
  onViewHistory: (customer: Customer) => void;
}

export function CustomerProfile({ customer, onBack, onViewHistory }: Props) {
  const [showEdit, setShowEdit] = useState(false);
  const [showUdhaar, setShowUdhaar] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const { data: balance = { totalUdhaar: 0, totalPaid: 0, remaining: 0 } } =
    useCustomerBalance(customer.id);
  const deleteCustomer = useDeleteCustomer();
  const updateCustomer = useUpdateCustomer();

  async function handleDelete() {
    await deleteCustomer.mutateAsync(customer.id);
    onBack();
  }

  async function toggleReminder(enabled: boolean) {
    await updateCustomer.mutateAsync({
      id: customer.id,
      input: {
        name: customer.name,
        mobile: customer.mobile,
        reminderEnabled: enabled,
      },
    });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-primary px-4 pt-10 pb-6">
        <div className="flex items-center gap-3 mb-4">
          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-white/10 rounded-full"
            onClick={onBack}
            data-ocid="profile.secondary_button"
          >
            <ArrowLeft size={20} />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-primary-foreground">
              {customer.name}
            </h1>
            <p className="text-sm text-primary-foreground/70">
              {customer.mobile}
            </p>
          </div>
          <div className="flex gap-1">
            <a href={`tel:${customer.mobile}`}>
              <Button
                variant="ghost"
                size="icon"
                className="text-primary-foreground hover:bg-white/10 rounded-full"
                data-ocid="profile.primary_button"
              >
                <Phone size={18} />
              </Button>
            </a>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-white/10 rounded-full"
              onClick={() => setShowEdit(true)}
              data-ocid="profile.edit_button"
            >
              <Pencil size={16} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-white/10 rounded-full"
              onClick={() => setShowDelete(true)}
              data-ocid="profile.delete_button"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        </div>

        {/* Balance Cards */}
        <div className="grid grid-cols-3 gap-2">
          {[
            {
              label: "Total Udhaar",
              value: balance.totalUdhaar,
              color: "text-primary-foreground",
            },
            {
              label: "Total Paid",
              value: balance.totalPaid,
              color: "text-green-300",
            },
            {
              label: "Remaining",
              value: balance.remaining,
              color:
                balance.remaining > 0 ? "text-orange-300" : "text-green-300",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white/10 rounded-xl px-3 py-3 text-center"
            >
              <p className={`font-bold text-base ${item.color}`}>
                {formatCurrency(item.value)}
              </p>
              <p className="text-xs text-primary-foreground/60 mt-0.5">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            className="rounded-pill h-12 flex flex-col gap-0.5 text-xs"
            onClick={() => setShowUdhaar(true)}
            data-ocid="profile.primary_button"
          >
            <Plus size={18} />
            Add Udhaar
          </Button>
          <Button
            className="rounded-pill h-12 flex flex-col gap-0.5 text-xs bg-green-700 hover:bg-green-800"
            onClick={() => setShowPayment(true)}
            data-ocid="profile.primary_button"
          >
            <CreditCard size={18} />
            Add Payment
          </Button>
          <Button
            variant="outline"
            className="rounded-pill h-12 flex flex-col gap-0.5 text-xs"
            onClick={() => onViewHistory(customer)}
            data-ocid="profile.secondary_button"
          >
            <History size={18} />
            History
          </Button>
        </div>

        {/* Reminder Toggle */}
        <div className="bg-card rounded-2xl shadow-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-secondary rounded-full flex items-center justify-center">
                <Bell size={16} className="text-primary" />
              </div>
              <div>
                <Label className="font-semibold">Payment Reminder</Label>
                <p className="text-xs text-muted-foreground">
                  Show reminder suggestion
                </p>
              </div>
            </div>
            <Switch
              checked={customer.reminderEnabled}
              onCheckedChange={toggleReminder}
              data-ocid="profile.switch"
            />
          </div>
          {customer.reminderEnabled && balance.remaining > 0 && (
            <div className="mt-3 bg-yellow-50 rounded-xl p-3 text-sm text-yellow-800">
              💬 Reminder suggestion: "Please ask {customer.name} to pay{" "}
              {formatCurrency(balance.remaining)}"
            </div>
          )}
        </div>
      </div>

      {/* Edit Customer Sheet */}
      <Sheet open={showEdit} onOpenChange={setShowEdit}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl pb-8"
          data-ocid="customer.modal"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Edit Customer</SheetTitle>
          </SheetHeader>
          <AddCustomerSheet
            customer={customer}
            onClose={() => setShowEdit(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Add Udhaar Sheet */}
      <Sheet open={showUdhaar} onOpenChange={setShowUdhaar}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl pb-8 max-h-[90vh] overflow-y-auto"
          data-ocid="udhaar.modal"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Add Udhaar</SheetTitle>
          </SheetHeader>
          <AddUdhaarSheet
            customer={customer}
            onClose={() => setShowUdhaar(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Add Payment Sheet */}
      <Sheet open={showPayment} onOpenChange={setShowPayment}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl pb-8"
          data-ocid="payment.modal"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Add Payment for {customer.name}</SheetTitle>
          </SheetHeader>
          <AddPaymentSheet
            customer={customer}
            balance={balance}
            onClose={() => setShowPayment(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Delete Confirm */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent data-ocid="customer.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {customer.name}? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="customer.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDelete}
              data-ocid="customer.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
