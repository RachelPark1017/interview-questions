// src/parser.mjs
import fs from 'fs';
import path from 'path';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';

const SUPPORTED_EXTENSIONS = ['.pdf', '.docx'];

export function getSupportedExtensions() {
  return SUPPORTED_EXTENSIONS;
}

export async function parseResume(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new Error(
      `지원하지 않는 파일 형식입니다: ${ext}\n지원 형식: ${SUPPORTED_EXTENSIONS.join(', ')}`
    );
  }

  if (!fs.existsSync(filePath)) {
    throw new Error(`파일을 찾을 수 없습니다: ${filePath}`);
  }

  const buffer = fs.readFileSync(filePath);

  if (ext === '.pdf') {
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();
    return result.text.trim();
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }
}
