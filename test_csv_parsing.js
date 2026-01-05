// CSV 데이터 파싱 및 MF 모델 테스트
const csvText = `업종_대분류,업종_중분류,사업장_시도,사업장_시군구,요구불예금잔액,거치식예금잔액,적립식예금잔액,수익증권잔액,신탁잔액,퇴직연금잔액,여신한도금액,여신_운전자금대출잔액,여신_시설자금대출잔액,외환_수출실적금액,외환_수입실적금액,신용카드사용금액,체크카드사용금액,cluster
건설업,종합 건설업,대구광역시,서구,0.16,0.0,0.0,0.0,0.0,0.0,0.0,70.0,0.0,0.0,0.0,0.0,0.0,안정형
건설업,종합 건설업,대구광역시,서구,0.03,0.0,0.0,0.0,0.0,0.0,0.0,1.2,0.0,0.0,0.0,0.0,0.0,안정형
건설업,종합 건설업,대전광역시,서구,0.24,0.0,0.0,0.0,0.0,0.0,680.0,430.0,0.0,0.0,0.0,0.31,0.0,안정형
건설업,종합 건설업,대구광역시,서구,180.0,0.0,0.0,0.0,0.0,0.0,0.0,3400.0,0.0,0.0,0.0,0.0,0.0,여신 확장형
건설업,종합 건설업,대구광역시,서구,41.0,0.0,0.0,0.0,120.0,120.0,170.0,0.0,0.0,0.0,0.0,1.9,0.0,투자 활용형
건설업,종합 건설업,대전광역시,서구,5000.0,0.0,0.0,0.0,0.0,0.0,0.0,15000.0,0.0,0.0,0.0,0.0,0.0,여신 확장형
건설업,종합 건설업,대구광역시,서구,2.8,0.0,0.0,0.0,0.0,0.0,0.0,230.0,0.0,0.0,0.0,1.3,0.0,안정형
건설업,종합 건설업,대전광역시,서구,0.0,0.0,0.0,0.0,110.0,110.0,3000.0,3000.0,0.0,0.0,0.0,0.0,0.0,투자 활용형
건설업,종합 건설업,대구광역시,서구,57.0,0.0,0.0,0.0,0.0,0.0,0.0,66.0,0.0,0.0,0.0,0.58,0.0,여신 확장형`;

function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',');
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length === headers.length) {
            const row = {};
            headers.forEach((header, index) => {
                const value = values[index].trim();
                // 숫자 변환 시도
                const numValue = parseFloat(value);
                row[header] = isNaN(numValue) ? value : numValue;
            });
            data.push(row);
        }
    }
    return { headers, data };
}

function calculateUsageRates(data) {
    const segmentCounts = {};
    const totalCount = data.length;

    data.forEach(row => {
        const cluster = row.cluster;
        segmentCounts[cluster] = (segmentCounts[cluster] || 0) + 1;
    });

    const usageRates = {};
    Object.keys(segmentCounts).forEach(segment => {
        usageRates[segment] = Math.round((segmentCounts[segment] / totalCount) * 100);
    });

    return { segmentCounts, usageRates };
}

// 테스트 실행
console.log('=== CSV 파싱 테스트 ===');
const { headers, data } = parseCSV(csvText);
console.log('헤더 수:', headers.length);
console.log('데이터 행 수:', data.length);
console.log('헤더:', headers);
console.log('첫 번째 데이터 행:', data[0]);

console.log('\n=== 세그먼트 분석 ===');
const { segmentCounts, usageRates } = calculateUsageRates(data);
console.log('세그먼트별 기업 수:', segmentCounts);
console.log('세그먼트별 비율:', usageRates);

console.log('\n=== MF 모델 준비 데이터 ===');
const mfData = data.map(row => ({
    industry: row['업종_대분류'],
    subIndustry: row['업종_중분류'],
    region: row['사업장_시도'],
    district: row['사업장_시군구'],
    features: [
        row['요구불예금잔액'],
        row['거치식예금잔액'],
        row['적립식예금잔액'],
        row['수익증권잔액'],
        row['신탁잔액'],
        row['퇴직연금잔액'],
        row['여신한도금액'],
        row['여신_운전자금대출잔액'],
        row['여신_시설자금대출잔액'],
        row['외환_수출실적금액'],
        row['외환_수입실적금액'],
        row['신용카드사용금액'],
        row['체크카드사용금액']
    ],
    cluster: row['cluster']
}));

console.log('MF 모델용 데이터 샘플:', mfData[0]);