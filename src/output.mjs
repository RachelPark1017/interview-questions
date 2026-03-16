// src/output.mjs
import chalk from 'chalk';
import fs from 'fs';
import path from 'path';

export function generateFileName(candidateName, role) {
  const date = new Date().toISOString().split('T')[0];
  return `${candidateName}_${role}_${date}.md`;
}

export function formatMarkdown({ data, role, experience, candidateName }) {
  const date = new Date().toISOString().split('T')[0];
  let md = `# 2차 면접 질문지 - ${candidateName} (${role}, 경력 ${experience})\n`;
  md += `생성일: ${date}\n\n`;

  for (const category of data.categories) {
    md += `## ${category.name}\n\n`;
    category.questions.forEach((q, i) => {
      md += `${i + 1}. ${q.question}\n`;
      md += `   - **평가 포인트**: ${q.evaluationPoint}\n`;
      md += `   - **후속 질문**: ${q.followUp}\n\n`;
    });
  }

  return md;
}

export function printToTerminal({ data, role, experience, candidateName }) {
  const date = new Date().toISOString().split('T')[0];
  console.log('');
  console.log(chalk.bold.cyan(`━━━ 2차 면접 질문지 ━━━`));
  console.log(chalk.white(`${candidateName} | ${role} | 경력 ${experience} | ${date}`));
  console.log('');

  const colors = [chalk.yellow, chalk.green, chalk.magenta, chalk.blue];

  data.categories.forEach((category, ci) => {
    const color = colors[ci % colors.length];
    console.log(color.bold(`■ ${category.name}`));
    console.log('');

    category.questions.forEach((q, i) => {
      console.log(chalk.white.bold(`  ${i + 1}. ${q.question}`));
      console.log(chalk.gray(`     평가 포인트: ${q.evaluationPoint}`));
      console.log(chalk.gray(`     후속 질문: ${q.followUp}`));
      console.log('');
    });
  });

  console.log(chalk.cyan(`━━━━━━━━━━━━━━━━━━━━━━━━`));
}

export function saveMarkdown({ markdown, outputDir, fileName }) {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  const filePath = path.join(outputDir, fileName);
  fs.writeFileSync(filePath, markdown, 'utf-8');
  return filePath;
}
