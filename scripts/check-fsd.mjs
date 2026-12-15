// FSD 규칙 래칫: steiger 결과를 기준선(fsd-baseline.json)과 비교한다.
// - 기준선에 없는 새 위반이 생기면 실패한다.
// - 기준선에 있던 위반이 사라지면 알려 주고, `--update`로 기준선을 줄인다.
// 기존 위반은 점진적으로 고치되, 새 위반은 들어오지 못하게 막는 것이 목적이다.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { relative, sep } from 'node:path';

const baselinePath = new URL('../fsd-baseline.json', import.meta.url);
const update = process.argv.includes('--update');

function runSteiger() {
  try {
    return execFileSync('npx', ['steiger', './src', '--reporter', 'json'], { encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024 });
  } catch (error) {
    // steiger는 위반이 있으면 0이 아닌 코드로 끝나지만 stdout에 결과를 남긴다.
    if (error.stdout) return error.stdout;
    throw error;
  }
}

const diagnostics = JSON.parse(runSteiger());
const keys = [...new Set(diagnostics.map(diagnostic => {
  const path = relative(process.cwd(), diagnostic.location.path).split(sep).join('/');
  // insignificant-slice 메시지의 참조 slice 이름은 OS마다 파일 탐색 순서에 따라 달라지므로 비교에서 뺀다.
  const message = diagnostic.ruleName === 'fsd/insignificant-slice' ? '' : diagnostic.message;
  return `${diagnostic.ruleName} | ${path} | ${message}`;
}))].sort();

if (update || !existsSync(baselinePath)) {
  writeFileSync(baselinePath, `${JSON.stringify(keys, null, 2)}\n`);
  console.log(`fsd-baseline.json을 ${keys.length}건으로 갱신했습니다.`);
  process.exit(0);
}

const baseline = new Set(JSON.parse(readFileSync(baselinePath, 'utf8')));
const added = keys.filter(key => !baseline.has(key));
const fixed = [...baseline].filter(key => !keys.includes(key));

if (fixed.length) {
  console.log(`기준선보다 ${fixed.length}건 줄었습니다. \`npm run lint:fsd -- --update\`로 기준선을 갱신하세요.`);
}
if (added.length) {
  console.error(`새 FSD 위반 ${added.length}건:`);
  for (const key of added) console.error(`  ${key}`);
  process.exit(1);
}
console.log(`FSD 검사 통과 (기존 위반 ${keys.length}건, 새 위반 없음)`);
