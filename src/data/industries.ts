export const industries = {
  major: [
    { value: 'manufacturing', label: '제조업' },
    { value: 'it', label: 'IT/소프트웨어' },
    { value: 'retail', label: '도소매업' },
    { value: 'construction', label: '건설업' },
    { value: 'service', label: '서비스업' },
    { value: 'logistics', label: '운수/물류업' },
    { value: 'food', label: '식품/음료업' },
    { value: 'healthcare', label: '의료/바이오' },
  ],
  minor: {
    manufacturing: [
      { value: 'electronics', label: '전자/반도체' },
      { value: 'machinery', label: '기계/장비' },
      { value: 'chemical', label: '화학/소재' },
      { value: 'automobile', label: '자동차/부품' },
    ],
    it: [
      { value: 'software', label: '소프트웨어 개발' },
      { value: 'platform', label: '플랫폼/서비스' },
      { value: 'si', label: 'SI/컨설팅' },
      { value: 'security', label: '보안/인프라' },
    ],
    retail: [
      { value: 'online', label: '온라인 쇼핑' },
      { value: 'offline', label: '오프라인 유통' },
      { value: 'wholesale', label: '도매업' },
      { value: 'franchise', label: '프랜차이즈' },
    ],
    construction: [
      { value: 'general', label: '종합건설' },
      { value: 'interior', label: '인테리어/설비' },
      { value: 'civil', label: '토목/엔지니어링' },
      { value: 'realestate', label: '부동산 개발' },
    ],
    service: [
      { value: 'consulting', label: '컨설팅/전문서비스' },
      { value: 'education', label: '교육/학원' },
      { value: 'entertainment', label: '엔터테인먼트' },
      { value: 'hospitality', label: '숙박/관광' },
    ],
    logistics: [
      { value: 'freight', label: '화물운송' },
      { value: 'warehouse', label: '창고/물류센터' },
      { value: 'courier', label: '택배/배송' },
      { value: 'international', label: '국제물류' },
    ],
    food: [
      { value: 'manufacturing', label: '식품제조' },
      { value: 'restaurant', label: '외식/프랜차이즈' },
      { value: 'beverage', label: '음료/주류' },
      { value: 'distribution', label: '식자재 유통' },
    ],
    healthcare: [
      { value: 'hospital', label: '병원/의원' },
      { value: 'pharma', label: '제약' },
      { value: 'biotech', label: '바이오테크' },
      { value: 'medical', label: '의료기기' },
    ],
  },
};

export const regions = {
  cities: [
    { value: 'seoul', label: '서울특별시' },
    { value: 'busan', label: '부산광역시' },
    { value: 'incheon', label: '인천광역시' },
    { value: 'daegu', label: '대구광역시' },
    { value: 'daejeon', label: '대전광역시' },
    { value: 'gwangju', label: '광주광역시' },
    { value: 'ulsan', label: '울산광역시' },
    { value: 'sejong', label: '세종특별자치시' },
    { value: 'gyeonggi', label: '경기도' },
    { value: 'gangwon', label: '강원특별자치도' },
    { value: 'chungbuk', label: '충청북도' },
    { value: 'chungnam', label: '충청남도' },
    { value: 'jeonbuk', label: '전북특별자치도' },
    { value: 'jeonnam', label: '전라남도' },
    { value: 'gyeongbuk', label: '경상북도' },
    { value: 'gyeongnam', label: '경상남도' },
    { value: 'jeju', label: '제주특별자치도' },
  ],
  districts: {
    seoul: [
      { value: 'gangnam', label: '강남구' },
      { value: 'seocho', label: '서초구' },
      { value: 'songpa', label: '송파구' },
      { value: 'mapo', label: '마포구' },
      { value: 'yeongdeungpo', label: '영등포구' },
      { value: 'jongno', label: '종로구' },
      { value: 'jung', label: '중구' },
    ],
    gyeonggi: [
      { value: 'suwon', label: '수원시' },
      { value: 'seongnam', label: '성남시' },
      { value: 'yongin', label: '용인시' },
      { value: 'hwaseong', label: '화성시' },
      { value: 'bucheon', label: '부천시' },
      { value: 'anyang', label: '안양시' },
      { value: 'pyeongtaek', label: '평택시' },
    ],
    busan: [
      { value: 'haeundae', label: '해운대구' },
      { value: 'suyeong', label: '수영구' },
      { value: 'busanjin', label: '부산진구' },
      { value: 'dong', label: '동구' },
      { value: 'nam', label: '남구' },
    ],
  },
};

export const fundPurposes = [
  { value: 'operation', label: '운영자금', description: '일상적인 사업 운영을 위한 자금' },
  { value: 'facility', label: '설비투자', description: '시설, 장비 구매 및 확장' },
  { value: 'forex', label: '외환 거래', description: '수출입 및 해외 거래' },
  { value: 'cashManagement', label: '자금관리·자동화', description: '효율적인 자금 흐름 관리' },
];
