import { createWorker } from "tesseract.js";

export const extractImageText = async (image) => {
  const worker = await createWorker("eng");

  try {
    const result = await worker.recognize(image);
    return result.data.text;
  } finally {
    await worker.terminate();
  }
};