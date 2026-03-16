// src/parser.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseResume, getSupportedExtensions } from './parser.mjs';
import { writeFileSync, unlinkSync, mkdirSync } from 'fs';
import path from 'path';

describe('parser', () => {
  it('should reject unsupported file extensions', async () => {
    await assert.rejects(
      () => parseResume('test.jpg'),
      { message: /지원하지 않는 파일 형식/ }
    );
  });

  it('should reject non-existent files', async () => {
    await assert.rejects(
      () => parseResume('nonexistent.pdf'),
      { message: /파일을 찾을 수 없습니다/ }
    );
  });

  it('should return supported extensions', () => {
    const exts = getSupportedExtensions();
    assert.deepStrictEqual(exts, ['.pdf', '.docx']);
  });
});
