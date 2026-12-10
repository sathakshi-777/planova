
import * as pdfjsLib from "pdfjs-dist";
import { extractImageText } from "./ocrUtils";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export const extractPDFText = async (file) => {
  const arrayBuffer = await file.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({
    data: arrayBuffer,
  }).promise;

  let extractedText = "";

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();

    let pageText = textContent.items
      .map((item) => item.str)
      .join(" ")
      .trim();

    // Use OCR if the page has no selectable text
    if (!pageText) {
      

      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({
        canvasContext: context,
        viewport: viewport,
      }).promise;

      const image = canvas.toDataURL("image/png");

      pageText = await extractImageText(image);

      
    }

    extractedText += pageText + "\n";
  }

  return extractedText;
};
