import { useRef, useState } from "react";
import { uploadStoreImage } from "../lib/imageUpload";

export default function ImageUploadButton({ onUploaded, maxSize = 512, label = "Upload image" }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState({ busy: false, error: "" });

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setStatus({ busy: true, error: "" });
    try {
      onUploaded(await uploadStoreImage(file, { maxSize }));
      setStatus({ busy: false, error: "" });
    } catch (error) {
      setStatus({ busy: false, error: error.message });
    }
  };

  return (
    <div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="hidden" />
      <button type="button" disabled={status.busy} onClick={() => inputRef.current.click()} className="rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-60">
        {status.busy ? "Compressing & uploading…" : label}
      </button>
      {status.error && <p role="alert" className="mt-1 text-xs text-red-600">{status.error}</p>}
    </div>
  );
}
