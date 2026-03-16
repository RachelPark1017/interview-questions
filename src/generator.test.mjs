// src/generator.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { buildPrompt, buildUserPrompt } from './generator.mjs';

describe('generator', () => {
  it('should build system prompt with culture config', () => {
    const culture = {
      company: '테스트회사',
      values: ['협업', '주도성'],
      keywords: ['혁신'],
      interviewStyle: '편안한 대화형'
    };
    const prompt = buildPrompt(culture);
    assert.ok(prompt.includes('테스트회사'));
    assert.ok(prompt.includes('협업'));
    assert.ok(prompt.includes('편안한 대화형'));
  });

  it('should build user prompt with candidate info', () => {
    const userPrompt = buildUserPrompt({
      role: '백엔드 개발자',
      experience: '5년',
      resumeText: '홍길동 경력사항...',
      count: 3,
      lang: 'ko'
    });
    assert.ok(userPrompt.includes('백엔드 개발자'));
    assert.ok(userPrompt.includes('5년'));
    assert.ok(userPrompt.includes('홍길동 경력사항'));
    assert.ok(userPrompt.includes('3'));
  });
});
