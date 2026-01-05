// 실제 CSV 파일 읽기 테스트
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

try {
  const csvPath = path.join(__dirname, 'supabase', 'functions', 'analyze-finance', 'data.csv');

  const csvText = fs.readFileSync(csvPath, 'utf-8');
  const lines = csvText.split('\n').filter(line => line.trim());

  console.log('총 라인 수:', lines.length);
  console.log('첫 번째 라인 (헤더):', lines[0]);

  if (lines.length > 1) {
    console.log('두 번째 라인 (첫 데이터):', lines[1]);

    const headers = parseCSVLine(lines[0]);
    const values = parseCSVLine(lines[1]);

    console.log('헤더 수:', headers.length);
    console.log('데이터 수:', values.length);

    // 필요한 컬럼들만 추출 (인덱스 기반)
    const neededColumns = [1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 47]; // 마지막은 cluster
    const extractedHeaders = neededColumns.map(idx => headers[idx]).filter(h => h);
    const extractedValues = neededColumns.map(idx => values[idx]).filter(v => v !== undefined);

    console.log('추출된 헤더:', extractedHeaders);
    console.log('추출된 값:', extractedValues);
  }

} catch (error) {
  console.error('CSV 파일 읽기 실패:', error.message);
}