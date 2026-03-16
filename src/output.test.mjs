// src/output.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert';
import { formatMarkdown, generateFileName } from './output.mjs';

describe('output', () => {
  const sampleData = {
    categories: [
      {
        name: '협업',
        questions: [
          {
            question: '테스트 질문',
            evaluationPoint: '평가 포인트',
            followUp: '후속 질문'
          }
        ]
      }
    ]
  };

  it('should format markdown correctly', () => {
    const md = formatMarkdown({
      data: sampleData,
      role: '개발자',
      experience: '3년',
      candidateName: '홍길동'
    });
    assert.ok(md.includes('# 2차 면접 질문지'));
    assert.ok(md.includes('홍길동'));
    assert.ok(md.includes('협업'));
    assert.ok(md.includes('테스트 질문'));
    assert.ok(md.includes('평가 포인트'));
  });

  it('should generate filename with name, role, date', () => {
    const name = generateFileName('홍길동', '개발자');
    assert.match(name, /홍길동_개발자_\d{4}-\d{2}-\d{2}\.md/);
  });
});
