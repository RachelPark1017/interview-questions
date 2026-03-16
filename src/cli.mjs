// src/cli.mjs
import { Command } from 'commander';
import ora from 'ora';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import { parseResume } from './parser.mjs';
import { generateQuestions } from './generator.mjs';
import { formatMarkdown, printToTerminal, saveMarkdown, generateFileName } from './output.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createCli() {
  dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

  const program = new Command();

  program
    .name('interview-questions')
    .description('2차 면접 컬처핏 질문 생성 CLI 도구')
    .version('1.0.0')
    .requiredOption('-r, --resume <path>', '이력서 파일 경로 (PDF/DOCX)')
    .requiredOption('--role <role>', '지원 직무')
    .requiredOption('-e, --experience <exp>', '경력 기간')
    .option('-o, --output <dir>', '출력 디렉토리', './output')
    .option('-c, --count <n>', '카테고리당 질문 수', '3')
    .option('-l, --lang <lang>', '질문 언어 (ko/en)', 'ko')
    .option('--name <name>', '지원자 이름 (미입력 시 이력서 파일명 사용)')
    .action(async (options) => {
      try {
        // API 키 확인
        if (!process.env.ANTHROPIC_API_KEY) {
          console.error(chalk.red('오류: ANTHROPIC_API_KEY가 설정되지 않았습니다.'));
          console.error(chalk.yellow('`.env` 파일에 ANTHROPIC_API_KEY=sk-... 를 설정해주세요.'));
          process.exit(1);
        }

        // culture.json 로드
        const culturePath = path.resolve(__dirname, '..', 'config', 'culture.json');
        if (!fs.existsSync(culturePath)) {
          console.error(chalk.red('오류: config/culture.json 파일이 없습니다.'));
          process.exit(1);
        }
        const culture = JSON.parse(fs.readFileSync(culturePath, 'utf-8'));

        // 이력서 파싱
        const spinner = ora('이력서를 분석하고 있습니다...').start();
        let resumeText;
        try {
          resumeText = await parseResume(path.resolve(options.resume));
        } catch (err) {
          spinner.fail('이력서 파싱 실패');
          console.error(chalk.red(err.message));
          process.exit(1);
        }
        spinner.succeed('이력서 분석 완료');

        // 지원자 이름 결정
        const candidateName = options.name || path.basename(options.resume, path.extname(options.resume));

        // 질문 생성
        const genSpinner = ora('AI가 면접 질문을 생성하고 있습니다...').start();
        let data;
        try {
          data = await generateQuestions({
            culture,
            role: options.role,
            experience: options.experience,
            resumeText,
            count: parseInt(options.count, 10),
            lang: options.lang
          });
        } catch (err) {
          // 1회 재시도
          genSpinner.text = '재시도 중...';
          try {
            data = await generateQuestions({
              culture,
              role: options.role,
              experience: options.experience,
              resumeText,
              count: parseInt(options.count, 10),
              lang: options.lang
            });
          } catch (retryErr) {
            genSpinner.fail('질문 생성 실패');
            console.error(chalk.red(retryErr.message));
            process.exit(1);
          }
        }
        genSpinner.succeed('면접 질문 생성 완료');

        // 터미널 출력
        printToTerminal({
          data,
          role: options.role,
          experience: options.experience,
          candidateName
        });

        // Markdown 파일 저장
        const markdown = formatMarkdown({
          data,
          role: options.role,
          experience: options.experience,
          candidateName
        });
        const fileName = generateFileName(candidateName, options.role);
        const savedPath = saveMarkdown({
          markdown,
          outputDir: path.resolve(options.output),
          fileName
        });

        console.log(chalk.green(`\n질문지가 저장되었습니다: ${savedPath}`));

      } catch (err) {
        console.error(chalk.red(`오류: ${err.message}`));
        process.exit(1);
      }
    });

  return program;
}
