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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  useAddProduct,
  useAllProducts,
  useDeleteProduct,
  useUpdateProduct,
} from "../hooks/useQueries";
import type { Product } from "../hooks/useQueries";
import { formatCurrency } from "../lib/formatters";

const SKELETON_KEYS = ["sk-1", "sk-2", "sk-3", "sk-4"];

export function InventoryScreen() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const { data: products = [], isLoading } = useAllProducts();
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const filtered = products.filter(
    (p: Product) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search),
  );

  function openEdit(product: Product) {
    setEditProduct(product);
    setShowForm(true);
  }

  function handleClose() {
    setShowForm(false);
    setEditProduct(null);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-primary px-4 pt-10 pb-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-primary-foreground">
              Inventory
            </h1>
            <p className="text-sm text-primary-foreground/70">
              {products.length} products
            </p>
          </div>
          <Button
            type="button"
            size="icon"
            className="bg-white text-primary hover:bg-white/90 rounded-full w-10 h-10"
            onClick={() => {
              setEditProduct(null);
              setShowForm(true);
            }}
            data-ocid="inventory.primary_button"
          >
            <Plus size={20} />
          </Button>
        </div>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or barcode..."
            className="pl-9 rounded-xl bg-white/95 border-0 h-11"
            data-ocid="inventory.search_input"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {isLoading ? (
          SKELETON_KEYS.map((k) => (
            <Skeleton key={k} className="h-16 rounded-2xl" />
          ))
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="inventory.empty_state"
          >
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4">
              <Package size={28} className="text-muted-foreground" />
            </div>
            <p className="font-semibold">
              {search ? "No products found" : "No products yet"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {search ? "Try a different search" : "Tap + to add a product"}
            </p>
          </div>
        ) : (
          filtered.map((product: Product, i: number) => (
            <div
              key={product.id.toString()}
              className="bg-card rounded-2xl shadow-card p-4 flex items-center gap-3"
              data-ocid={`inventory.item.${i + 1}`}
            >
              <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center shrink-0">
                <Package size={18} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{product.name}</p>
                <p className="text-xs text-muted-foreground font-mono">
                  {product.barcode}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-bold text-foreground">
                  {formatCurrency(product.price)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 text-muted-foreground"
                  onClick={() => openEdit(product)}
                  data-ocid={`inventory.edit_button.${i + 1}`}
                >
                  <Pencil size={14} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="w-8 h-8 text-muted-foreground hover:text-destructive"
                  onClick={() => setDeleteId(product.id)}
                  data-ocid={`inventory.delete_button.${i + 1}`}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Sheet open={showForm} onOpenChange={handleClose}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl pb-8"
          data-ocid="inventory.modal"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>
              {editProduct ? "Edit Product" : "Add Product"}
            </SheetTitle>
          </SheetHeader>
          <ProductForm
            product={editProduct}
            onSubmit={async (data) => {
              if (editProduct) {
                await updateProduct.mutateAsync({
                  id: editProduct.id,
                  input: data,
                });
              } else {
                await addProduct.mutateAsync(data);
              }
              handleClose();
            }}
            isPending={addProduct.isPending || updateProduct.isPending}
          />
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent data-ocid="inventory.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the product from inventory.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="inventory.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={async () => {
                if (deleteId) {
                  await deleteProduct.mutateAsync(deleteId);
                  setDeleteId(null);
                }
              }}
              data-ocid="inventory.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ProductForm({
  product,
  onSubmit,
  isPending,
}: {
  product: Product | null;
  onSubmit: (data: {
    name: string;
    price: number;
    barcode: string;
  }) => Promise<void>;
  isPending: boolean;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [barcode, setBarcode] = useState(product?.barcode ?? "");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Product name is required");
    if (!price || Number.parseFloat(price) <= 0)
      return setError("Enter a valid price");
    if (!barcode.trim()) return setError("Barcode is required");
    try {
      await onSubmit({
        name: name.trim(),
        price: Number.parseFloat(price),
        barcode: barcode.trim(),
      });
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="prod-name">Product Name *</Label>
        <Input
          id="prod-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Dettol Soap 100g"
          className="mt-1 rounded-xl"
          data-ocid="inventory.input"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="prod-price">Price (₹) *</Label>
          <Input
            id="prod-price"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0.00"
            inputMode="decimal"
            className="mt-1 rounded-xl"
            data-ocid="inventory.input"
          />
        </div>
        <div>
          <Label htmlFor="prod-barcode">Barcode *</Label>
          <Input
            id="prod-barcode"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="e.g. 8901234567890"
            className="mt-1 rounded-xl font-mono"
            data-ocid="inventory.input"
          />
        </div>
      </div>
      {error && (
        <p
          className="text-sm text-destructive"
          data-ocid="inventory.error_state"
        >
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={isPending}
        className="rounded-pill h-12 text-base"
        data-ocid="inventory.submit_button"
      >
        {isPending ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
        {product ? "Save Changes" : "Add Product"}
      </Button>
    </form>
  );
}
