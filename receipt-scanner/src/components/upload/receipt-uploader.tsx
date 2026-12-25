"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useReceipts } from "@/hooks/use-receipts";
import { formatCurrency } from "@/lib/utils";
import { CATEGORY_LABELS, type ScannedReceipt } from "@/types/receipt";
import { cn } from "@/lib/utils";

export function ReceiptUploader() {
  const router = useRouter();
  const { addReceipt } = useReceipts();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanned, setScanned] = useState<ScannedReceipt | null>(null);
  const [saved, setSaved] = useState(false);

  const handleFile = useCallback((selected: File) => {
    if (!selected.type.startsWith("image/")) {
      setError("Please upload an image file (JPEG, PNG, or WebP).");
      return;
    }
    setError(null);
    setScanned(null);
    setSaved(false);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFile(dropped);
    },
    [handleFile]
  );

  const clearSelection = () => {
    setPreview(null);
    setFile(null);
    setScanned(null);
    setSaved(false);
    setError(null);
  };

  const scanReceipt = async () => {
    if (!file) return;

    setIsScanning(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/scan-receipt", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Scan failed");
      }

      setScanned(data.scanned);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to scan receipt");
    } finally {
      setIsScanning(false);
    }
  };

  const saveReceipt = () => {
    if (!scanned) return;
    addReceipt(scanned, preview);
    setSaved(true);
    setTimeout(() => router.push("/dashboard"), 1200);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload Receipt</CardTitle>
          <CardDescription>
            Drag and drop a receipt image, choose a file, or capture with your
            camera. AI will extract merchant, date, items, and category.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!preview ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={cn(
                "flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-16 transition-colors",
                isDragging
                  ? "border-forest bg-forest/5"
                  : "border-border hover:border-navy/40 hover:bg-muted/50"
              )}
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-navy/5">
                <Upload className="h-7 w-7 text-navy" />
              </div>
              <p className="mb-1 text-sm font-medium">
                Drop your receipt here
              </p>
              <p className="mb-6 text-xs text-muted-foreground">
                PNG, JPG, or WebP up to 10MB
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus className="h-4 w-4" />
                  Choose File
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera className="h-4 w-4" />
                  Take Photo
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-lg border bg-muted/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Receipt preview"
                  className="mx-auto max-h-80 w-full object-contain"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-2 bg-white/90 hover:bg-white"
                  onClick={clearSelection}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {!scanned && (
                <Button
                  type="button"
                  className="w-full"
                  onClick={scanReceipt}
                  disabled={isScanning}
                >
                  {isScanning ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Scanning with AI...
                    </>
                  ) : (
                    "Scan Receipt"
                  )}
                </Button>
              )}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />

          {error && (
            <p className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      {scanned && (
        <Card className="border-forest/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-forest">Extracted Data</CardTitle>
              <Badge variant="secondary">
                {CATEGORY_LABELS[scanned.category]}
              </Badge>
            </div>
            <CardDescription>
              Review the AI extraction before saving to your budget.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Merchant</p>
                <p className="font-medium">{scanned.merchant}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="font-medium">{scanned.date}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="font-semibold text-navy">
                  {formatCurrency(scanned.total)}
                </p>
              </div>
            </div>

            {scanned.items.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  Line Items
                </p>
                <ul className="divide-y rounded-md border">
                  {scanned.items.map((item, i) => (
                    <li
                      key={i}
                      className="flex justify-between px-4 py-2 text-sm"
                    >
                      <span>{item.name}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {formatCurrency(item.price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={saveReceipt}
              disabled={saved}
            >
              {saved ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Saved — redirecting...
                </>
              ) : (
                "Save to Budget"
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
