export async function parseResumeText(buffer: Buffer, mimetype: string): Promise<string> {
  if (mimetype === "application/pdf") {
    return parsePDF(buffer);
  } else if (
    mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return parseDOCX(buffer);
  }
  throw new Error(`Unsupported file type: ${mimetype}`);
}

async function parsePDF(buffer: Buffer): Promise<string> {
  const mod = await import("pdf-parse");
  const parser = new mod.PDFParse({ data: new Uint8Array(buffer) });
  const result = await parser.getText();
  return result.text || "";
}

async function parseDOCX(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}
