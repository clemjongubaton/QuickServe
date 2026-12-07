import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useToast } from "./Toast";

export default function StoreQrCode({ url, slug }) {
  const canvasRef = useRef(null);
  const { showToast } = useToast();
  const host = url ? new URL(url).hostname : "";
  const isLocal = host === "localhost" || host.endsWith(".localhost") || host === "127.0.0.1" || host === "[::1]" || host === "0.0.0.0";
  const isTooLong = url && new TextEncoder().encode(url).length > 2331;

  const download = () => {
    try {
      if (!canvasRef.current) throw new Error("QR code is not ready.");
      const link = document.createElement("a");
      link.href = canvasRef.current.toDataURL("image/png");
      link.download = `${slug}-menu-qr.png`;
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
      }
    } catch (error) {
      showToast(error.message || "Unable to download the QR code.", "error");
    }
  };

  return (
    <section className="mt-6 rounded-lg border p-4">
      <h4 className="font-bold">Store menu QR code</h4>
      {url && !isTooLong ? (
        <>
          <p className="mt-2 text-sm text-gray-600">This QR code uses your saved store URL. If the URL changes, download and print a new code.</p>
          {isLocal && <p className="mt-2 text-sm text-amber-700">This is a local URL and will not open on another device. Use your published website to create a shareable QR code.</p>}
          <QRCodeCanvas
            ref={canvasRef}
            value={url}
            size={768}
            level="M"
            marginSize={4}
            title="QR code for the saved store menu"
            className="mt-3 block max-w-full"
            style={{ width: "192px", height: "auto" }}
          />
          <a href={url} target="_blank" rel="noreferrer" className="mt-3 block break-all text-sm text-[#173B30] underline">{url}</a>
          <button type="button" onClick={download} className="mt-3 rounded-lg bg-[#173B30] px-4 py-2 text-white">
            Download QR code (PNG)
          </button>
        </>
      ) : (
        <p className="mt-2 text-sm text-gray-600">
          {isTooLong ? "The saved store URL is too long to generate a QR code." : "Save a valid store URL and locale to generate a QR code."}
        </p>
      )}
    </section>
  );
}
