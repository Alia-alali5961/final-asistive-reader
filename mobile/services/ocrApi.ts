import { API_URL } from "@/constants/config";

export async function runOcr(imageUri: string): Promise<string> {
  const form = new FormData();
  form.append("image", {
    uri: imageUri,
    name: "capture.jpg",
    type: "image/jpeg",
  } as unknown as Blob);

  const response = await fetch(`${API_URL}/ocr`, {
    method: "POST",
    body: form,
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OCR failed: ${err}`);
  }

  const data = (await response.json()) as { text?: string };
  return (data.text ?? "").trim();
}
