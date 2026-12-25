import { ReceiptUploader } from "@/components/upload/receipt-uploader";

export default function UploadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-navy">
          Scan Receipt
        </h1>
        <p className="text-sm text-muted-foreground">
          Upload or capture a receipt photo. Gemini Vision extracts the details
          automatically.
        </p>
      </div>
      <ReceiptUploader />
    </div>
  );
}
