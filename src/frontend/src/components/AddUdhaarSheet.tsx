import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ScanBarcode, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useActor } from "../hooks/useActor";
import { useAddProduct, useAddTransaction } from "../hooks/useQueries";
import type { Customer } from "../hooks/useQueries";
import { formatCurrency } from "../lib/formatters";
import { BarcodeScanner } from "./BarcodeScanner";

interface Props {
  customer: Customer;
  onClose: () => void;
}

export function AddUdhaarSheet({ customer, onClose }: Props) {
  const [showScanner, setShowScanner] = useState(false);
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");
  const [barcode, setBarcode] = useState("");
  const [scanMsg, setScanMsg] = useState("");
  const [saveToInventory, setSaveToInventory] = useState(false);
  const [error, setError] = useState("");

  const addTransaction = useAddTransaction();
  const addProduct = useAddProduct();
  const { actor } = useActor();

  const total =
    (Number.parseFloat(price) || 0) * (Number.parseFloat(quantity) || 0);

  async function handleScan(value: string) {
    setBarcode(value);
    setScanMsg("Scanning...");
    if (!actor) return;
    try {
      const product = await actor.getProductByBarcode(value);
      if (product) {
        setProductName(product.name);
        setPrice(product.price.toString());
        setScanMsg(`✓ Found: ${product.name}`);
        setSaveToInventory(false);
      } else {
        setScanMsg("No product found. Enter details manually.");
        setSaveToInventory(true);
      }
    } catch {
      setScanMsg("Scan error. Enter details manually.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!productName.trim()) return setError("Product name is required");
    if (!price || Number.parseFloat(price) <= 0)
      return setError("Enter a valid price");
    if (!quantity || Number.parseInt(quantity) <= 0)
      return setError("Quantity must be at least 1");

    try {
      if (saveToInventory && barcode) {
        await addProduct.mutateAsync({
          name: productName.trim(),
          price: Number.parseFloat(price),
          barcode,
        });
      }
      await addTransaction.mutateAsync({
        customerId: customer.id,
        transactionType: "udhaar",
        productName: productName.trim(),
        amount: total,
        note: note.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err.message);
    }
  }

  const isPending = addTransaction.isPending || addProduct.isPending;

  return (
    <div className="flex flex-col gap-4">
      {showScanner ? (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">Scan Barcode</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowScanner(false)}
            >
              <X size={16} />
            </Button>
          </div>
          <BarcodeScanner
            onScan={(v) => {
              handleScan(v);
              setShowScanner(false);
            }}
            onClose={() => setShowScanner(false)}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl border-dashed border-2 h-14 flex gap-2 items-center justify-center text-muted-foreground"
            onClick={() => setShowScanner(true)}
            data-ocid="udhaar.upload_button"
          >
            <ScanBarcode size={20} />
            <span>Scan Product Barcode</span>
          </Button>

          {scanMsg && (
            <p
              className={`text-sm rounded-lg px-3 py-2 ${
                scanMsg.startsWith("✓")
                  ? "bg-green-50 text-green-700"
                  : scanMsg.includes("No product")
                    ? "bg-orange-50 text-orange-700"
                    : "text-muted-foreground"
              }`}
              data-ocid="udhaar.success_state"
            >
              {scanMsg}
            </p>
          )}

          <div>
            <Label htmlFor="udhaar-product">Product Name *</Label>
            <Input
              id="udhaar-product"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Dettol Soap"
              className="mt-1 rounded-xl"
              data-ocid="udhaar.input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="udhaar-price">Price (₹) *</Label>
              <Input
                id="udhaar-price"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                inputMode="decimal"
                className="mt-1 rounded-xl"
                data-ocid="udhaar.input"
              />
            </div>
            <div>
              <Label htmlFor="udhaar-qty">Quantity</Label>
              <Input
                id="udhaar-qty"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="1"
                inputMode="numeric"
                className="mt-1 rounded-xl"
                data-ocid="udhaar.input"
              />
            </div>
          </div>

          {total > 0 && (
            <div className="bg-secondary rounded-xl px-4 py-3 flex justify-between items-center">
              <span className="text-muted-foreground text-sm">
                Total Amount
              </span>
              <span className="font-bold text-lg text-foreground">
                {formatCurrency(total)}
              </span>
            </div>
          )}

          <div>
            <Label htmlFor="udhaar-note">Note (optional)</Label>
            <Input
              id="udhaar-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any note..."
              className="mt-1 rounded-xl"
              data-ocid="udhaar.input"
            />
          </div>

          {saveToInventory && (
            <div className="flex items-center gap-3 bg-secondary rounded-xl px-4 py-3">
              <Checkbox
                id="save-inventory"
                checked={saveToInventory}
                onCheckedChange={(v) => setSaveToInventory(!!v)}
                data-ocid="udhaar.checkbox"
              />
              <Label
                htmlFor="save-inventory"
                className="text-sm cursor-pointer"
              >
                Save this product to inventory
              </Label>
            </div>
          )}

          {error && (
            <p
              className="text-sm text-destructive"
              data-ocid="udhaar.error_state"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={isPending}
            className="rounded-pill h-12 text-base"
            data-ocid="udhaar.submit_button"
          >
            {isPending ? (
              <Loader2 className="animate-spin mr-2" size={18} />
            ) : null}
            Add to Account
          </Button>
        </form>
      )}
    </div>
  );
}
