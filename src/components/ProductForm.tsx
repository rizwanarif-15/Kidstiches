import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { slugify, useCatalog } from "@/lib/catalog";
import { readImageFile } from "@/lib/read-image";
import type { Product } from "@/data/products";

const CATEGORIES = ["Girls", "Boys", "Sale", "Unisex"] as const;

type ProductFormProps = {
  product?: Product;
  defaultCategory?: string;
};

export function ProductForm({ product, defaultCategory }: ProductFormProps) {
  const isEdit = Boolean(product);
  const navigate = useNavigate();
  const { products, addProduct, updateProduct } = useCatalog();
  const [title, setTitle] = useState(product?.title ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugLocked, setSlugLocked] = useState(isEdit);
  const initialCategory = product?.category ?? defaultCategory ?? "Girls";
  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCategory as (typeof CATEGORIES)[number]) ? initialCategory : "Girls",
  );
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [compareAt, setCompareAt] = useState(
    product?.compareAt ? String(product.compareAt) : "",
  );
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState(product?.image ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function onTitleChange(value: string) {
    setTitle(value);
    if (!slugLocked) setSlug(slugify(value));
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      const dataUrl = await readImageFile(file);
      setImage(dataUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not read image");
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextSlug = slugify(slug || nextTitle);
    const nextDescription = description.trim();
    const nextPrice = Number(price);
    const nextCompare = compareAt.trim() ? Number(compareAt) : undefined;

    if (nextTitle.length < 2) {
      setError("Title is required");
      return;
    }
    if (!nextSlug) {
      setError("Slug is required");
      return;
    }
    if (!nextDescription) {
      setError("Description is required");
      return;
    }
    if (!Number.isFinite(nextPrice) || nextPrice < 1) {
      setError("Enter a valid price");
      return;
    }
    if (nextCompare != null && (!Number.isFinite(nextCompare) || nextCompare <= nextPrice)) {
      setError("Compare-at price must be higher than the selling price");
      return;
    }
    if (!image) {
      setError("Add a product image");
      return;
    }

    const slugTaken = products.some(
      (item) => item.slug === nextSlug && item.id !== product?.id,
    );
    if (slugTaken) {
      setError("That slug is already used by another product");
      return;
    }

    setError(null);
    setSaving(true);

    const payload = {
      slug: nextSlug,
      title: nextTitle,
      category,
      price: Math.round(nextPrice),
      compareAt: nextCompare ? Math.round(nextCompare) : undefined,
      badge: badge.trim() || undefined,
      description: nextDescription,
      image,
    };

    if (isEdit && product) {
      updateProduct(product.id, payload);
      toast.success("Product updated", { description: "The storefront will show the new details." });
    } else {
      addProduct(payload);
      toast.success("Product added", { description: "It now appears on the shop page." });
    }

    void navigate({ to: "/admin/products" });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="space-y-4 rounded-3xl border border-border bg-card p-6 card-soft">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            className="mt-1.5 rounded-xl"
            maxLength={80}
          />
        </div>
        <div>
          <Label htmlFor="slug">URL slug</Label>
          <Input
            id="slug"
            value={slug}
            onChange={(event) => {
              setSlugLocked(true);
              setSlug(event.target.value);
            }}
            className="mt-1.5 rounded-xl"
            maxLength={80}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-1.5 h-9 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="badge">Badge (optional)</Label>
            <Input
              id="badge"
              value={badge}
              onChange={(event) => setBadge(event.target.value)}
              placeholder="New, Sale, Eid…"
              className="mt-1.5 rounded-xl"
              maxLength={20}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="price">Price (PKR)</Label>
            <Input
              id="price"
              type="number"
              min={1}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="mt-1.5 rounded-xl"
            />
          </div>
          <div>
            <Label htmlFor="compareAt">Compare-at (optional)</Label>
            <Input
              id="compareAt"
              type="number"
              min={1}
              value={compareAt}
              onChange={(event) => setCompareAt(event.target.value)}
              className="mt-1.5 rounded-xl"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="mt-1.5 min-h-32 rounded-xl"
            maxLength={600}
          />
        </div>
        {error ? (
          <p className="text-xs font-bold text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={saving} className="rounded-full font-extrabold">
          {isEdit ? "Save changes" : "Add product"}
        </Button>
      </div>

      <div className="h-fit rounded-3xl border border-border bg-card p-6 card-soft">
        <p className="text-sm font-extrabold text-foreground">Product image</p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-muted">
          {image ? (
            <img src={image} alt={title || "Product preview"} className="aspect-square w-full object-cover" />
          ) : (
            <div className="grid aspect-square place-items-center text-sm font-bold text-muted-foreground">
              No image yet
            </div>
          )}
        </div>
        <Label htmlFor="image" className="mt-4 block">
          Upload image
        </Label>
        <Input
          id="image"
          type="file"
          accept="image/*"
          className="mt-1.5 rounded-xl"
          onChange={(event) => void onFile(event.target.files?.[0])}
        />
        <p className="mt-2 text-xs text-muted-foreground">JPG or PNG, under 1.5 MB.</p>
      </div>
    </form>
  );
}
