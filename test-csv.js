const csvText = `업종_대분류,업종_중분류,기업소재_시도,기업소재_시군구,요구불예금잔액,거치식예금잔액,적립식예금잔액,수익증권잔액,신탁잔액,퇴직연금잔액,여신한도금액,여신_운전자금대출잔액,여신_시설자금대출잔액,외환_수출실적금액,외환_수입실적금액,신용카드사용금액,체크카드사용금액,cluster
202412,건설업,전문직별 공사업,대구광역시,수성구,Y,160.0,0.0,0.0,0.0,0.0,0.0,0.0,450.0,0.0,0.0,0.0,6.3,0.0,0.0,370.0,0.05,0.0,7.0,27.0,350.0,420.0,여신 확장형
202412,건설업,전문직별 공사업,대구광역시,수성구,N,68.0,0.0,0.0,0.0,0.0,0.0,0.0,30.0,0.0,0.0,0.0,2.8,0.0,0.0,620.0,41.0,0.0,0.0,15.0,580.0,550.0,여신 확장형`;

const lines = csvText.split('\n').filter(line => line.trim());
console.log('총 라인 수:', lines.length);
console.log('헤더:', lines[0]);
console.log('첫 번째 데이터:', lines[1]);

const headers = lines[0].split(',');
const values1 = lines[1].split(',');
const values2 = lines[2].split(',');

console.log('헤더 수:', headers.length);
console.log('첫 번째 행 값 수:', values1.length);
console.log('두 번째 행 값 수:', values2.length);

console.log('헤더:', headers);
console.log('첫 번째 행:', values1);
console.log('두 번째 행:', values2);