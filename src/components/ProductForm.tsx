import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ImagePlus, Star, Trash2, Upload, Loader2 } from "lucide-react";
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
  const initialImages: string[] =
    product?.images && product.images.length > 0
      ? product.images
      : product?.image
        ? [product.image]
        : [];
  const [images, setImages] = useState<string[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function onTitleChange(value: string) {
    setTitle(value);
    if (!slugLocked) setSlug(slugify(value));
  }

  async function onFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setUploading(true);
    try {
      const loaded: string[] = [];
      const errors: string[] = [];
      for (const file of files) {
        try {
          const dataUrl = await readImageFile(file);
          loaded.push(dataUrl);
        } catch (err) {
          errors.push(err instanceof Error ? err.message : `Failed to load ${file.name}`);
        }
      }
      if (loaded.length > 0) {
        setImages((prev) => [...prev, ...loaded]);
        toast.success(`${loaded.length} image${loaded.length > 1 ? "s" : ""} added`);
      }
      if (errors.length > 0) {
        toast.error(errors[0]);
      }
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function setAsPrimary(index: number) {
    if (index === 0) return;
    setImages((prev) => {
      const item = prev[index];
      if (!item) return prev;
      const rest = prev.filter((_, i) => i !== index);
      return [item, ...rest];
    });
    toast.info("Set as main cover image");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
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
    if (images.length === 0) {
      setError("Please add at least one product image");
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

    const primaryImage = images[0] ?? "";

    const payload = {
      slug: nextSlug,
      title: nextTitle,
      category,
      price: Math.round(nextPrice),
      compareAt: nextCompare ? Math.round(nextCompare) : undefined,
      badge: badge.trim() || undefined,
      description: nextDescription,
      image: primaryImage,
      images,
    };

    try {
      if (isEdit && product) {
        await updateProduct(product.id, payload);
      } else {
        await addProduct(payload);
      }
      void navigate({ to: "/admin/products" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save product to server";
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4 rounded-3xl border border-border bg-card p-6 card-soft">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            className="mt-1.5 rounded-xl"
            maxLength={80}
            disabled={saving}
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
            className="mt-1.5 rounded-xl font-mono text-xs"
            maxLength={80}
            disabled={saving}
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Used in link: /product/{slug || "?"}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              disabled={saving}
              className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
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
              placeholder="New, Sale, Eid..."
              className="mt-1.5 rounded-xl"
              maxLength={20}
              disabled={saving}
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
              disabled={saving}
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
              disabled={saving}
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
            disabled={saving}
          />
        </div>
        {error ? (
          <p className="text-xs font-bold text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={saving || uploading} className="rounded-full font-extrabold gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving product..." : isEdit ? "Save changes" : "Add product"}
        </Button>
      </div>

      <div className="h-fit space-y-4 rounded-3xl border border-border bg-card p-6 card-soft lg:sticky lg:top-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-extrabold text-foreground">Product images</p>
            <p className="text-xs text-muted-foreground">Upload photos (multiple allowed)</p>
          </div>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-extrabold text-primary">
            {images.length} {images.length === 1 ? "photo" : "photos"}
          </span>
        </div>

        {/* Main cover preview */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-muted">
          {images.length > 0 ? (
            <>
              <img
                src={images[0]}
                alt={title || "Primary product image"}
                className="aspect-square w-full object-cover"
              />
              <div className="absolute left-2.5 top-2.5 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-extrabold text-foreground shadow-sm backdrop-blur-sm">
                Main cover
              </div>
              <button
                type="button"
                onClick={() => removeImage(0)}
                aria-label="Remove primary image"
                title="Remove photo"
                disabled={saving}
                className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-destructive shadow-sm backdrop-blur-sm transition hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="grid aspect-square place-items-center p-6 text-center text-xs font-semibold text-muted-foreground">
              <div>
                <ImagePlus className="mx-auto mb-2 h-8 w-8 opacity-40" />
                No images yet. Select photos below.
              </div>
            </div>
          )}
        </div>

        {/* Thumbnails list/grid */}
        {images.length > 1 ? (
          <div>
            <p className="mb-2 text-xs font-bold text-muted-foreground">
              All images (click to make cover):
            </p>
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, index) => {
                const isPrimary = index === 0;
                return (
                  <div
                    key={`${index}-${img.slice(0, 32)}`}
                    className={`group relative aspect-square overflow-hidden rounded-xl border-2 transition ${
                      isPrimary
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-border hover:border-foreground/30"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    {/* Overlay controls */}
                    <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/60 opacity-0 transition group-hover:opacity-100">
                      {!isPrimary && (
                        <button
                          type="button"
                          onClick={() => setAsPrimary(index)}
                          title="Set as main cover"
                          aria-label={`Set image ${index + 1} as main cover`}
                          disabled={saving}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-background text-foreground transition hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
                        >
                          <Star className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        title="Remove image"
                        aria-label={`Remove image ${index + 1}`}
                        disabled={saving}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-background text-destructive transition hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>

                    {isPrimary && (
                      <span className="absolute bottom-1 left-1 rounded bg-primary px-1 text-[9px] font-extrabold uppercase text-primary-foreground">
                        Cover
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Upload input trigger */}
        <div>
          <label
            htmlFor="product-images-input"
            className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-muted/40 p-4 text-center font-bold text-foreground transition hover:border-primary hover:bg-muted"
          >
            {uploading ? (
              <span className="text-xs font-bold text-muted-foreground animate-pulse">
                Optimizing photos...
              </span>
            ) : (
              <>
                <Upload className="h-4 w-4 text-primary" />
                <span className="text-xs">
                  {images.length === 0 ? "Select photos" : "Add more photos"}
                </span>
              </>
            )}
          </label>
          <input
            id="product-images-input"
            type="file"
            multiple
            accept="image/*"
            disabled={uploading || saving}
            className="hidden"
            onChange={(event) => {
              void onFiles(event.target.files);
              event.target.value = "";
            }}
          />
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Select multiple JPG or PNG files (under 5 MB each, auto-compressed).
          </p>
        </div>
      </div>
    </form>
  );
}
