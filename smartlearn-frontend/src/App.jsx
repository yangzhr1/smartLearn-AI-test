import { useState, useCallback } from "react";
import PdfUploader from "./PdfUploader.jsx";
import ChatPanel from "./ChatPanel.jsx";

export default function App() {
  const [upload, setUpload] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [askLoading, setAskLoading] = useState(false);
  const [uploadKey, setUploadKey] = useState(0);

  const handleUpload = useCallback((data) => {
    setUpload(data);
    setUploadKey((k) => k + 1);
  }, []);

  return (
    <main>
      <h1>SmartLearn Lite</h1>

      <PdfUploader
        onUpload={handleUpload}
        onBusy={setUploadLoading}
        disabled={askLoading}
      />

      <ChatPanel
        key={uploadKey}
        enabled={!!upload}
        onBusy={setAskLoading}
        disabled={uploadLoading}
      />
    </main>
  );
}
