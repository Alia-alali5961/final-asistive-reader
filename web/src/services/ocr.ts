const OCR_API_KEY = "K89942754588957";
const OCR_API_URL = "https://api.ocr.space/parse/image";

export async function runOcr(imageBlob: Blob): Promise<string> {
  const base64 = await blobToBase64(imageBlob);
  const form = new FormData();
  form.append("apikey", OCR_API_KEY);
  form.append("base64image", base64);

  const response = await fetch(OCR_API_URL, { method: "POST", body: form });
  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OCR failed: ${err}`);
  }
  const data = (await response.json()) as { ParsedText?: string; IsErroredOnProcessing?: boolean };
  if (data.IsErroredOnProcessing) {
    throw new Error("OCR processing error");
  }
  return (data.ParsedText ?? "").trim();
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      resolve(result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
