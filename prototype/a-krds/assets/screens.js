/* 자동 생성 — design/00-spec/screens.json 의 interactions */
window.SCREENS = {
 "login": [
  {
   "trigger": "비밀번호 입력 중 Caps Lock",
   "feedback": "필드 하단 경고 '대문자 입력 중'"
  },
  {
   "trigger": "필수값 누락 후 로그인",
   "feedback": "해당 필드 오류 표시 + 포커스 이동"
  },
  {
   "trigger": "로그인 클릭",
   "feedback": "버튼 처리 중 → 성공 시 홈 이동 / 실패 시 필드 하단 오류·남은 횟수"
  }
 ],
 "home": [
  {
   "trigger": "출근·퇴근 버튼",
   "feedback": "처리 중 → 기록 시각 표시 → 토스트 '출근 처리되었습니다'"
  },
  {
   "trigger": "KPI 카드 호버·클릭",
   "feedback": "카드 강조 + 이동 힌트 → 해당 화면 MDI 탭 열림"
  },
  {
   "trigger": "위젯 데이터 갱신",
   "feedback": "스켈레톤 → 값 갱신, 변경된 숫자만 1회 강조"
  },
  {
   "trigger": "Ctrl+K",
   "feedback": "통합 검색, 최근 검색어, 결과 수"
  },
  {
   "trigger": "ALL#_i 버튼 (Alt+I)",
   "feedback": "오른쪽 360px 패널, 현재 화면 데이터 참조 칩"
  }
 ],
 "hr-status": [
  {
   "trigger": "재직기준일 입력",
   "feedback": "마스킹 + 요일 표시, 프리셋(오늘·월말·연말)"
  },
  {
   "trigger": "부서·직급 조건 선택",
   "feedback": "부서 = 조직도 아이콘 → 부서 선택 모달(검색·행 선택 후 선택 버튼), 직급·직종 = 상세 조건 다중 선택 칩, 적용 조건 칩, 조회 버튼 '조회 필요' 강조"
  },
  {
   "trigger": "조회",
   "feedback": "버튼 처리 중 → 그리드 스켈레톤 → 'N건 조회' 토스트"
  },
  {
   "trigger": "행 체크",
   "feedback": "전체선택 + 일괄작업 바, Shift+클릭 범위 선택"
  },
  {
   "trigger": "컬럼 정렬·숨기기·틀 고정",
   "feedback": "헤더 우클릭 메뉴, 정렬 아이콘 전환, 고정 경계선"
  },
  {
   "trigger": "엑셀 다운로드",
   "feedback": "버튼 내 진행 → 완료 토스트"
  }
 ],
 "work-standard": [
  {
   "trigger": "시간·숫자 입력",
   "feedback": "마스킹(09:00), 입력 멈춤 0.4초 후 실시간 검증"
  },
  {
   "trigger": "사용 여부 토글(유연근무)",
   "feedback": "하위 필드 펼침·접힘"
  },
  {
   "trigger": "값 수정",
   "feedback": "필드·섹션·탭 ● 수정됨, 저장 버튼 활성 + 변경 건수"
  },
  {
   "trigger": "저장 / 미저장 이탈",
   "feedback": "처리 중 → 성공 토스트 / 확인창 '저장하지 않은 변경 사항이 있습니다'"
  }
 ]
};
/* 화면 둘러보기 전용 문구 — screens.json 의 tour (assets/tour.js) */
window.TOURS = {
 "home": [
  {
   "ix": "home-4",
   "title": "메뉴·기능·직원 검색",
   "text": "메뉴 이름이나 초성으로 찾을 수 있습니다. Ctrl+K 를 누르면 바로 검색창으로 가고, 최근 검색어도 여기에 보입니다."
  },
  {
   "ix": "home-3",
   "title": "위젯 새로고침",
   "text": "기준 시각 옆 버튼을 누르면 위젯 값을 다시 불러옵니다. 바뀐 숫자는 잠깐 강조됩니다."
  },
  {
   "ix": "home-2",
   "title": "결재·신청 현황",
   "text": "결재대기함·결재요청함·개인 신청현황·반려함 건수를 보여 줍니다. 더보기를 누르면 해당 화면이 탭으로 열립니다."
  },
  {
   "ix": "home-1",
   "title": "오늘 근태",
   "text": "출근·퇴근·익일퇴근·외출·복귀 버튼으로 근태를 기록합니다. 누르면 기록 시각이 표시됩니다."
  },
  {
   "ix": "home-5",
   "title": "ALL#_i 물어보기",
   "text": "지금 보고 있는 화면의 데이터를 참고해 답합니다. Alt+I 로도 열 수 있습니다."
  }
 ]
};
