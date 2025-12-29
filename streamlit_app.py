"""
B2B 기업금융 추천 시뮬레이션 - Streamlit Version
현재 React 앱과 동일한 흐름을 구현한 Streamlit 앱입니다.

실행 방법:
1. pip install streamlit
2. streamlit run streamlit_app.py
"""

import streamlit as st
import time
import random

# ============= 데이터 정의 =============

INDUSTRIES_MAJOR = [
    {"value": "manufacturing", "label": "제조업"},
    {"value": "it", "label": "IT/소프트웨어"},
    {"value": "retail", "label": "도소매업"},
    {"value": "construction", "label": "건설업"},
    {"value": "logistics", "label": "물류/운송"},
    {"value": "food", "label": "음식/식품"},
    {"value": "service", "label": "서비스업"},
    {"value": "other", "label": "기타"},
]

INDUSTRIES_MINOR = {
    "manufacturing": [
        {"value": "electronics", "label": "전자/전기"},
        {"value": "machinery", "label": "기계/장비"},
        {"value": "chemical", "label": "화학/소재"},
        {"value": "textile", "label": "섬유/의류"},
    ],
    "it": [
        {"value": "software", "label": "소프트웨어 개발"},
        {"value": "platform", "label": "플랫폼/서비스"},
        {"value": "hardware", "label": "하드웨어"},
        {"value": "consulting", "label": "IT 컨설팅"},
    ],
    "retail": [
        {"value": "online", "label": "온라인 유통"},
        {"value": "offline", "label": "오프라인 유통"},
        {"value": "wholesale", "label": "도매"},
    ],
    "construction": [
        {"value": "building", "label": "건축"},
        {"value": "civil", "label": "토목"},
        {"value": "interior", "label": "인테리어"},
    ],
}

REGIONS_CITIES = [
    {"value": "seoul", "label": "서울"},
    {"value": "gyeonggi", "label": "경기"},
    {"value": "incheon", "label": "인천"},
    {"value": "busan", "label": "부산"},
    {"value": "daegu", "label": "대구"},
    {"value": "daejeon", "label": "대전"},
    {"value": "gwangju", "label": "광주"},
    {"value": "ulsan", "label": "울산"},
]

REGIONS_DISTRICTS = {
    "seoul": [
        {"value": "gangnam", "label": "강남구"},
        {"value": "seocho", "label": "서초구"},
        {"value": "mapo", "label": "마포구"},
        {"value": "yeongdeungpo", "label": "영등포구"},
    ],
    "gyeonggi": [
        {"value": "suwon", "label": "수원시"},
        {"value": "seongnam", "label": "성남시"},
        {"value": "goyang", "label": "고양시"},
        {"value": "yongin", "label": "용인시"},
    ],
}

FINANCIAL_PREFERENCES = [
    {"value": "conservative", "label": "보수적 안정형", "description": "예금과 안정적인 자산 운용을 중시하며, 리스크를 최소화하는 성향"},
    {"value": "investment", "label": "투자 활용형", "description": "여유 자금을 적극적으로 운용하여 수익을 추구하는 성향"},
    {"value": "loan", "label": "여신 확장형", "description": "외부 자금을 적극 활용하여 사업 확장과 성장을 추구하는 성향"},
]

FUND_PURPOSES = [
    {"value": "operation", "label": "운영자금", "description": "일상적인 사업 운영을 위한 자금"},
    {"value": "facility", "label": "설비투자", "description": "시설 확장, 장비 구매 등 투자 자금"},
    {"value": "forex", "label": "외환 거래", "description": "수출입 및 해외 거래 관련 자금"},
    {"value": "cashManagement", "label": "자금관리·자동화", "description": "효율적인 자금 흐름 관리"},
]


# ============= 분석 로직 =============

def analyze_finance(company_info):
    """기업 정보를 바탕으로 금융 니즈 진단 및 솔루션 추천"""
    
    industry = company_info["industry"]
    region = company_info["region"]
    financial_preference = company_info["financial_preference"]
    fund_purpose = company_info["fund_purpose"]
    
    # 진단 유형 결정
    diagnosis_map = {
        "operation": ("운영자금 안정형", "일상적인 사업 운영을 위한 안정적인 자금 관리가 필요한 유형입니다."),
        "facility": ("설비투자 성장형", "사업 확장과 시설 투자를 위한 중장기 자금 조달이 필요한 유형입니다."),
        "forex": ("글로벌 거래형", "해외 거래 및 외환 관리가 필요한 글로벌 비즈니스 유형입니다."),
        "cashManagement": ("디지털 효율형", "자금 흐름의 자동화와 디지털 관리가 필요한 유형입니다."),
    }
    
    diagnosis_type, diagnosis_description = diagnosis_map.get(fund_purpose, ("종합 관리형", "다양한 금융 니즈를 균형있게 관리해야 하는 유형입니다."))
    
    # 금융 성향 추가
    preference_labels = {
        "conservative": "보수적 안정형",
        "investment": "투자 활용형",
        "loan": "여신 확장형",
    }
    if financial_preference:
        diagnosis_type += f" ({preference_labels.get(financial_preference, '')})"
    
    # 솔루션 생성
    solutions = []
    
    if fund_purpose == "operation" or financial_preference == "conservative":
        solutions.append({
            "category": "예금",
            "name": "기업 정기예금 플러스",
            "description": "안정적인 수익과 유동성을 동시에 확보할 수 있는 맞춤형 예금 상품입니다.",
            "match_score": 95 if financial_preference == "conservative" else 92,
            "icon": "💰"
        })
    
    if fund_purpose == "facility" or financial_preference == "loan" or fund_purpose == "operation":
        solutions.append({
            "category": "대출",
            "name": "시설자금 대출" if fund_purpose == "facility" else "운전자금 대출",
            "description": "설비 투자와 사업장 확장을 위한 중장기 대출 상품입니다." if fund_purpose == "facility" else "일상적인 사업 운영을 위한 유연한 운전자금 대출입니다.",
            "match_score": 96 if financial_preference == "loan" else 94,
            "icon": "💳"
        })
    
    if fund_purpose == "forex":
        solutions.append({
            "category": "외환",
            "name": "수출입 외환 패키지",
            "description": "환율 변동 리스크 관리와 수출입 대금 결제를 지원하는 종합 외환 서비스입니다.",
            "match_score": 96,
            "icon": "🌍"
        })
    
    if financial_preference == "investment":
        solutions.append({
            "category": "투자",
            "name": "기업 자산운용 솔루션",
            "description": "여유 자금의 수익성을 극대화하는 맞춤형 자산운용 상품입니다.",
            "match_score": 94,
            "icon": "📈"
        })
    
    if fund_purpose == "cashManagement":
        solutions.append({
            "category": "자금관리",
            "name": "CMS 자금관리 서비스",
            "description": "자동이체, 급여관리, 자금 모니터링을 통합 지원하는 디지털 자금관리 솔루션입니다.",
            "match_score": 95,
            "icon": "🔄"
        })
    
    # 최소 3개 솔루션 보장
    if len(solutions) < 3:
        if not any(s["category"] == "예금" for s in solutions):
            solutions.append({
                "category": "예금",
                "name": "기업 자유입출금 예금",
                "description": "자금 운용의 유연성을 제공하는 기업용 입출금 통장입니다.",
                "match_score": 70,
                "icon": "👛"
            })
        if not any(s["category"] == "자금관리" for s in solutions):
            solutions.append({
                "category": "자금관리",
                "name": "기업 모바일 뱅킹",
                "description": "언제 어디서나 편리하게 기업 자금을 관리할 수 있는 디지털 서비스입니다.",
                "match_score": 75,
                "icon": "📱"
            })
    
    # 점수순 정렬
    solutions = sorted(solutions, key=lambda x: x["match_score"], reverse=True)[:4]
    
    # 라벨 조회
    industry_label = next((i["label"] for i in INDUSTRIES_MAJOR if i["value"] == industry["major"]), industry["major"])
    region_label = next((r["label"] for r in REGIONS_CITIES if r["value"] == region["city"]), region["city"])
    purpose_label = next((p["label"] for p in FUND_PURPOSES if p["value"] == fund_purpose), "사업 운영")
    
    # 성향별 설명
    preference_rationale = {
        "conservative": "안정적인 자금 운용을 중시하는 보수적 안정형 기업들은 예금 상품을 중심으로 리스크를 최소화하는 패턴을 보입니다.",
        "investment": "적극적인 자산 운용을 선호하는 투자 활용형 기업들은 여유 자금의 수익성을 극대화하는 전략을 활용합니다.",
        "loan": "성장을 위해 외부 자금을 적극 활용하는 여신 확장형 기업들은 다양한 대출 상품을 전략적으로 활용합니다.",
    }.get(financial_preference, "균형 잡힌 금융 전략으로 예금과 대출을 함께 활용하는 패턴을 보입니다.")
    
    rationale = f"입력하신 기업 정보와 유사한 {region_label} 소재 {industry_label} 기업들은 {purpose_label}을 위해 {solutions[0]['name']}과 {solutions[1]['name'] if len(solutions) > 1 else '자금관리 서비스'}를 함께 이용하는 경우가 많습니다. {preference_rationale}"
    
    return {
        "diagnosis": {
            "type": diagnosis_type,
            "description": diagnosis_description,
            "score": 85 + random.randint(0, 10),
        },
        "solutions": solutions,
        "rationale": rationale,
        "similar_company_stats": {
            "count": 120 + random.randint(0, 80),
            "common_pattern": f"{purpose_label} 중심 금융 활용",
        }
    }


# ============= 페이지 설정 =============

st.set_page_config(
    page_title="기업금융 니즈 진단",
    page_icon="🏦",
    layout="centered",
    initial_sidebar_state="collapsed"
)

# 커스텀 CSS
st.markdown("""
<style>
    .stApp {
        background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    }
    .main-title {
        font-size: 2.5rem;
        font-weight: 700;
        color: #f8fafc;
        text-align: center;
        margin-bottom: 0.5rem;
    }
    .sub-title {
        font-size: 1.1rem;
        color: #94a3b8;
        text-align: center;
        margin-bottom: 2rem;
    }
    .card {
        background: rgba(30, 41, 59, 0.8);
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 1rem;
        padding: 1.5rem;
        margin-bottom: 1rem;
    }
    .accent-text {
        color: #fbbf24;
    }
    .solution-card {
        background: rgba(30, 41, 59, 0.6);
        border: 1px solid rgba(251, 191, 36, 0.3);
        border-radius: 0.75rem;
        padding: 1rem;
        margin-bottom: 0.75rem;
    }
    .match-score {
        background: linear-gradient(135deg, #fbbf24, #f59e0b);
        color: #0f172a;
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-weight: 600;
        font-size: 0.875rem;
    }
    .step-indicator {
        display: flex;
        justify-content: center;
        gap: 0.5rem;
        margin-bottom: 2rem;
    }
    .step-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #475569;
    }
    .step-dot.active {
        background: #fbbf24;
    }
    .step-dot.completed {
        background: #22c55e;
    }
</style>
""", unsafe_allow_html=True)


# ============= 세션 상태 초기화 =============

if "app_state" not in st.session_state:
    st.session_state.app_state = "landing"  # landing, form, loading, result

if "step" not in st.session_state:
    st.session_state.step = 1

if "form_data" not in st.session_state:
    st.session_state.form_data = {
        "industry": {"major": "", "minor": ""},
        "region": {"city": "", "district": ""},
        "financial_preference": "",
        "fund_purpose": "",
    }

if "result" not in st.session_state:
    st.session_state.result = None


# ============= 페이지 렌더링 =============

def render_landing():
    """랜딩 페이지"""
    st.markdown('<h1 class="main-title">🏦 기업금융 니즈 진단</h1>', unsafe_allow_html=True)
    st.markdown('<p class="sub-title">유사 기업의 금융 이용 패턴을 기반으로<br>맞춤형 금융 솔루션을 추천받으세요</p>', unsafe_allow_html=True)
    
    col1, col2, col3 = st.columns([1, 2, 1])
    with col2:
        st.markdown("""
        <div class="card">
            <h3 style="color: #f8fafc; margin-bottom: 1rem;">✨ 서비스 특징</h3>
            <ul style="color: #94a3b8; line-height: 2;">
                <li>🎯 업종·지역별 맞춤 분석</li>
                <li>📊 유사 기업 패턴 학습 기반</li>
                <li>💡 최적의 금융 솔루션 조합 제안</li>
                <li>🏦 은행 상담 연결 지원</li>
            </ul>
        </div>
        """, unsafe_allow_html=True)
        
        if st.button("🚀 진단 시작하기", use_container_width=True, type="primary"):
            st.session_state.app_state = "form"
            st.session_state.step = 1
            st.rerun()


def render_form():
    """폼 페이지 (4단계)"""
    step = st.session_state.step
    
    # 진행률 표시
    progress = step / 4
    st.progress(progress)
    st.markdown(f"<p style='text-align: center; color: #94a3b8;'>Step {step} / 4</p>", unsafe_allow_html=True)
    
    # Step 1: 업종 선택
    if step == 1:
        st.markdown("### 🏢 업종을 선택해주세요")
        st.caption("귀사의 주요 업종을 선택하면 유사 기업의 금융 패턴을 분석합니다")
        
        major_options = ["선택해주세요"] + [i["label"] for i in INDUSTRIES_MAJOR]
        major_values = [""] + [i["value"] for i in INDUSTRIES_MAJOR]
        
        current_major = st.session_state.form_data["industry"]["major"]
        current_idx = major_values.index(current_major) if current_major in major_values else 0
        
        selected_major = st.selectbox("대분류", major_options, index=current_idx)
        if selected_major != "선택해주세요":
            major_value = major_values[major_options.index(selected_major)]
            st.session_state.form_data["industry"]["major"] = major_value
            
            # 중분류
            if major_value in INDUSTRIES_MINOR:
                minor_options = ["선택 안함"] + [i["label"] for i in INDUSTRIES_MINOR[major_value]]
                minor_values = [""] + [i["value"] for i in INDUSTRIES_MINOR[major_value]]
                
                current_minor = st.session_state.form_data["industry"]["minor"]
                current_minor_idx = minor_values.index(current_minor) if current_minor in minor_values else 0
                
                selected_minor = st.selectbox("중분류 (선택)", minor_options, index=current_minor_idx)
                if selected_minor != "선택 안함":
                    st.session_state.form_data["industry"]["minor"] = minor_values[minor_options.index(selected_minor)]
                else:
                    st.session_state.form_data["industry"]["minor"] = ""
    
    # Step 2: 지역 선택
    elif step == 2:
        st.markdown("### 📍 사업장 지역을 선택해주세요")
        st.caption("지역별 금융 환경과 특성을 반영하여 분석합니다")
        
        city_options = ["선택해주세요"] + [c["label"] for c in REGIONS_CITIES]
        city_values = [""] + [c["value"] for c in REGIONS_CITIES]
        
        current_city = st.session_state.form_data["region"]["city"]
        current_idx = city_values.index(current_city) if current_city in city_values else 0
        
        selected_city = st.selectbox("시/도", city_options, index=current_idx)
        if selected_city != "선택해주세요":
            city_value = city_values[city_options.index(selected_city)]
            st.session_state.form_data["region"]["city"] = city_value
            
            # 시/군/구
            if city_value in REGIONS_DISTRICTS:
                district_options = ["선택 안함"] + [d["label"] for d in REGIONS_DISTRICTS[city_value]]
                district_values = [""] + [d["value"] for d in REGIONS_DISTRICTS[city_value]]
                
                current_district = st.session_state.form_data["region"]["district"]
                current_district_idx = district_values.index(current_district) if current_district in district_values else 0
                
                selected_district = st.selectbox("시/군/구 (선택)", district_options, index=current_district_idx)
                if selected_district != "선택 안함":
                    st.session_state.form_data["region"]["district"] = district_values[district_options.index(selected_district)]
                else:
                    st.session_state.form_data["region"]["district"] = ""
    
    # Step 3: 금융 성향 선택
    elif step == 3:
        st.markdown("### 💼 금융 이용 성향을 선택해주세요")
        st.caption("귀사의 금융 이용 스타일에 가장 가까운 유형을 선택해주세요")
        
        current_pref = st.session_state.form_data["financial_preference"]
        
        for pref in FINANCIAL_PREFERENCES:
            is_selected = current_pref == pref["value"]
            if st.button(
                f"{'✅ ' if is_selected else ''}{pref['label']}\n{pref['description']}", 
                key=f"pref_{pref['value']}",
                use_container_width=True,
                type="primary" if is_selected else "secondary"
            ):
                st.session_state.form_data["financial_preference"] = pref["value"]
                st.rerun()
    
    # Step 4: 자금 목적 선택
    elif step == 4:
        st.markdown("### 🎯 현재 가장 중요한 자금 목적은 무엇인가요?")
        st.caption("주요 자금 니즈에 맞춰 최적의 솔루션을 추천합니다")
        
        current_purpose = st.session_state.form_data["fund_purpose"]
        
        for purpose in FUND_PURPOSES:
            is_selected = current_purpose == purpose["value"]
            if st.button(
                f"{'✅ ' if is_selected else ''}{purpose['label']}\n{purpose['description']}", 
                key=f"purpose_{purpose['value']}",
                use_container_width=True,
                type="primary" if is_selected else "secondary"
            ):
                st.session_state.form_data["fund_purpose"] = purpose["value"]
                st.rerun()
    
    # 네비게이션 버튼
    st.markdown("---")
    col1, col2 = st.columns(2)
    
    with col1:
        if step == 1:
            if st.button("← 처음으로", use_container_width=True):
                st.session_state.app_state = "landing"
                st.rerun()
        else:
            if st.button("← 이전", use_container_width=True):
                st.session_state.step -= 1
                st.rerun()
    
    with col2:
        can_proceed = False
        if step == 1:
            can_proceed = st.session_state.form_data["industry"]["major"] != ""
        elif step == 2:
            can_proceed = st.session_state.form_data["region"]["city"] != ""
        elif step == 3:
            can_proceed = True  # 선택 안해도 진행 가능
        elif step == 4:
            can_proceed = st.session_state.form_data["fund_purpose"] != ""
        
        if step < 4:
            if st.button("다음 →", use_container_width=True, type="primary", disabled=not can_proceed):
                st.session_state.step += 1
                st.rerun()
        else:
            if st.button("🔍 진단 시작", use_container_width=True, type="primary", disabled=not can_proceed):
                st.session_state.app_state = "loading"
                st.rerun()


def render_loading():
    """로딩 페이지"""
    st.markdown('<h2 style="text-align: center; color: #f8fafc;">🔄 분석 중...</h2>', unsafe_allow_html=True)
    
    progress_bar = st.progress(0)
    status_text = st.empty()
    
    steps = [
        "유사 기업 데이터 수집 중...",
        "금융 이용 패턴 분석 중...",
        "최적의 솔루션 조합 도출 중...",
        "결과 생성 중..."
    ]
    
    for i, step_text in enumerate(steps):
        status_text.markdown(f'<p style="text-align: center; color: #94a3b8;">{step_text}</p>', unsafe_allow_html=True)
        progress_bar.progress((i + 1) * 25)
        time.sleep(0.7)
    
    # 분석 실행
    st.session_state.result = analyze_finance(st.session_state.form_data)
    st.session_state.app_state = "result"
    st.rerun()


def render_result():
    """결과 페이지"""
    result = st.session_state.result
    
    if not result:
        st.session_state.app_state = "landing"
        st.rerun()
        return
    
    st.markdown('<h1 style="text-align: center; color: #f8fafc;">📊 금융 니즈 진단 결과</h1>', unsafe_allow_html=True)
    
    # 진단 결과 카드
    st.markdown(f"""
    <div class="card">
        <h3 style="color: #fbbf24; margin-bottom: 0.5rem;">🎯 진단 유형</h3>
        <h2 style="color: #f8fafc; margin-bottom: 1rem;">{result['diagnosis']['type']}</h2>
        <p style="color: #94a3b8;">{result['diagnosis']['description']}</p>
        <div style="margin-top: 1rem;">
            <span style="color: #94a3b8;">적합도 점수: </span>
            <span class="match-score">{result['diagnosis']['score']}점</span>
        </div>
    </div>
    """, unsafe_allow_html=True)
    
    # 추천 솔루션
    st.markdown("### 💡 추천 금융 솔루션")
    
    for solution in result['solutions']:
        st.markdown(f"""
        <div class="solution-card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <span style="color: #fbbf24; font-size: 0.875rem;">{solution['icon']} {solution['category']}</span>
                <span class="match-score">{solution['match_score']}% 매칭</span>
            </div>
            <h4 style="color: #f8fafc; margin-bottom: 0.5rem;">{solution['name']}</h4>
            <p style="color: #94a3b8; font-size: 0.875rem;">{solution['description']}</p>
        </div>
        """, unsafe_allow_html=True)
    
    # 추천 근거
    st.markdown(f"""
    <div class="card" style="margin-top: 1.5rem;">
        <h3 style="color: #fbbf24; margin-bottom: 0.5rem;">📈 추천 근거</h3>
        <p style="color: #94a3b8; line-height: 1.8;">{result['rationale']}</p>
        <div style="margin-top: 1rem; padding: 0.75rem; background: rgba(251, 191, 36, 0.1); border-radius: 0.5rem;">
            <span style="color: #fbbf24;">📊 유사 기업 {result['similar_company_stats']['count']}개사 분석 기반</span>
        </div>
    </div>
    """, unsafe_allow_html=True)
    
    # CTA 버튼
    st.markdown("---")
    col1, col2 = st.columns(2)
    
    with col1:
        if st.button("🔄 다시 진단하기", use_container_width=True):
            st.session_state.app_state = "landing"
            st.session_state.step = 1
            st.session_state.form_data = {
                "industry": {"major": "", "minor": ""},
                "region": {"city": "", "district": ""},
                "financial_preference": "",
                "fund_purpose": "",
            }
            st.session_state.result = None
            st.rerun()
    
    with col2:
        if st.button("🏦 은행 상담 연결", use_container_width=True, type="primary"):
            st.success("상담 요청이 접수되었습니다. 담당자가 곧 연락드리겠습니다.")
    
    st.markdown("""
    <p style="text-align: center; color: #64748b; font-size: 0.875rem; margin-top: 2rem;">
        ※ 본 결과는 참고용이며, 실제 금융 상품 이용 시 은행 상담을 통해 확인하시기 바랍니다.
    </p>
    """, unsafe_allow_html=True)


# ============= 메인 라우팅 =============

if st.session_state.app_state == "landing":
    render_landing()
elif st.session_state.app_state == "form":
    render_form()
elif st.session_state.app_state == "loading":
    render_loading()
elif st.session_state.app_state == "result":
    render_result()
