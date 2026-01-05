import fs from 'fs';

try {
  const data = fs.readFileSync('data.csv', 'base64');
  console.log('const csvData = "' + data + '";');
} catch (error) {
  console.error('Error:', error.message);
}