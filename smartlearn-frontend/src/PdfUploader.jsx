import { useState } from "react";
import { uploadPDF } from "./api.js";
import useAsyncSubmit from "./useAsyncSubmit.js";

export default function PdfUploader({ onUpload, onBusy, disabled }) {
  const [file, setFile] = useState(null);
  const [data, setData] = useState(null);
  const { loading, error, run } = useAsyncSubmit(onBusy);

  const busy = loading || disabled;

  async function handleSubmit(e) {
    e.preventDefault();
    const result = await run(() => uploadPDF(file));
    if (result) {
      setData(result);
      onUpload(result);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <label htmlFor="pdf">PDF file</label>
        <input
          id="pdf"
          type="file"
          accept=".pdf"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button type="submit" disabled={!file || busy}>
          Upload
        </button>
      </form>

      {loading && <p>Uploading…</p>}

      {error && <p role="alert">{error}</p>}

      {data && (
        <p>
          Uploaded: {data.filename} — {data.pages} pages,{" "}
          {data.characters} characters
        </p>
      )}
    </>
  );
}
