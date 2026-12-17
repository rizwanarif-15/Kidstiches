import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ChangeEvent } from "react";
import { ImagePlus, KeyRound, Save, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin/banners")({
  component: AdminBannersPage,
  head: () => ({ meta: [{ title: "Homepage banners — Kids Stitch Admin" }, { name: "robots", content: "noindex, nofollow" }] }),
});

const API = (import.meta.env.VITE_API_BASE_URL || "https://kidsstitche-backend.vercel.app").replace(/\/$/, "") + "/api";
const DEFAULTS = ["/banner-1.png", "/banner-2.png", "/banner-3.png", "/banner-4.png"];

function AdminBannersPage() {
  const [banners, setBanners] = useState<string[]>(DEFAULTS);
  const [apiKey, setApiKey] = useState(() => {
    try { return sessionStorage.getItem("kidsstitch-banner-key") || ""; } catch { return ""; }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API}/banners`, { cache: "no-store" })
      .then(async (res) => { if (!res.ok) throw new Error("Banner settings could not be loaded."); return res.json(); })
      .then((json) => {
        if (Array.isArray(json.data) && json.data.length === 4) setBanners(json.data);
        setUpdatedAt(json.updatedAt || null);
      })
      .catch((error) => toast.error(error.message || "Could not load banners."))
      .finally(() => setLoading(false));
  }, []);

  async function chooseFile(index: number, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please choose an image file."); return; }
    if (file.size > 4 * 1024 * 1024) { toast.error("Image must be 4 MB or smaller."); return; }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1920 / bitmap.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image processing is unavailable.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Image compression failed.")), "image/webp", 0.78));
      if (blob.size > 5 * 1024 * 1024) throw new Error("Compressed image is still too large. Please choose a smaller image.");
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") setBanners((current) => current.map((item, i) => i === index ? reader.result as string : item));
      };
      reader.onerror = () => toast.error("Image could not be read.");
      reader.readAsDataURL(blob);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not process image.");
    }
  }

  function changeUrl(index: number, value: string) {
    setBanners((current) => current.map((item, i) => i === index ? value : item));
  }

  async function save() {
    if (!apiKey.trim()) { toast.error("Enter the banner access key to save changes."); return; }
    if (banners.some((image) => !image.trim())) { toast.error("All four banner slots need an image."); return; }
    setSaving(true);
    try {
      const response = await fetch(`${API}/banners`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey.trim()}` },
        body: JSON.stringify({ banners }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || "Could not save banners.");
      try { sessionStorage.setItem("kidsstitch-banner-key", apiKey.trim()); } catch { /* session storage may be unavailable */ }
      setUpdatedAt(new Date().toISOString());
      toast.success("Homepage banners updated successfully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save banners.");
    } finally { setSaving(false); }
  }

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary">Storefront settings</p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground sm:text-3xl">Homepage banners</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Upload replacement images or paste image URLs. Save once to publish all four slides.</p>
        </div>
        <Button onClick={save} disabled={saving || loading} className="rounded-full font-extrabold">
          <Save className="mr-2 h-4 w-4" />{saving ? "Saving…" : "Save changes"}
        </Button>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex items-center gap-2"><KeyRound className="h-4 w-4 text-primary" /><h2 className="font-extrabold text-foreground">Secure save access</h2></div>
        <p className="mt-1 text-xs text-muted-foreground">This key authorizes banner updates on the server. It is kept only for this browser session.</p>
        <Input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="Paste banner access key" autoComplete="off" className="mt-3 rounded-xl" />
      </div>

      {loading ? <p className="py-10 text-center text-sm text-muted-foreground">Loading banner settings…</p> : (
        <div className="mt-6 grid min-w-0 gap-5 md:grid-cols-2">
          {banners.map((image, index) => (
            <section key={index} className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-3 sm:p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-extrabold text-foreground">Banner {index + 1}</h2>
                <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-bold uppercase text-muted-foreground">Slide {index + 1}</span>
              </div>
              <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-muted">
                <img src={image} alt={`Homepage banner ${index + 1} preview`} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.opacity = "0.25"; }} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3 py-2 text-xs font-bold hover:bg-muted">
                  <Upload className="h-4 w-4" /> Upload image
                  <input type="file" accept="image/*" className="sr-only" onChange={(event) => void chooseFile(index, event)} />
                </Label>
                <Button type="button" variant="ghost" size="sm" className="rounded-full text-xs" onClick={() => changeUrl(index, DEFAULTS[index])}><X className="mr-1 h-3.5 w-3.5" />Reset</Button>
              </div>
              <div className="mt-3">
                <Label htmlFor={`banner-url-${index}`} className="text-xs">Or image URL</Label>
                <Input id={`banner-url-${index}`} value={image.startsWith("data:image/") ? "" : image} onChange={(event) => changeUrl(index, event.target.value)} placeholder="https://example.com/banner.jpg" className="mt-1 rounded-xl text-xs" />
              </div>
            </section>
          ))}
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted/60 p-4 text-xs text-muted-foreground">
        <span><ImagePlus className="mr-1 inline h-4 w-4" />Recommended: Wide 16:7 images; uploads are resized and compressed automatically.</span>
        <span>{updatedAt ? `Last saved: ${new Date(updatedAt).toLocaleString()}` : "No custom banners saved yet."}</span>
      </div>
    </div>
  );
}
