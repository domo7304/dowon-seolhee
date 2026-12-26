/**
 * 이도원 ♥ 김설희 모바일 청첩장 설정 (nature-green 템플릿 기반)
 *
 * 이미지는 아래 폴더에 순번 파일명으로 넣으면 자동 감지됩니다.
 *   images/hero/1.jpg      - 메인 사진 (원본: JIN06747.jpg, 1200x1800)
 *   images/story/1.jpg ... - 스토리 사진 (sections.story 가 true 일 때만 표시)
 *   images/gallery/1.jpg ... - 갤러리 원본(긴 변 1600px), gallery/thumb/N.jpg 썸네일(짧은 변 480px) 함께 필요 (없으면 섹션 자동 숨김)
 *   images/location/1.jpg  - 약도 (네이버 지도 캡처, © NAVER Corp. 표기 유지)
 *   images/location/parking.jpg - 주차장 안내도
 *   images/og/1.jpg        - 카카오톡 공유 썸네일 (index.html 의 og 태그도 함께 확인)
 */

const CONFIG = {
  // ── 초대장 열기 ──
  useCurtain: true,

  // ── 배경음악 (src 를 비우면 음악·버튼 모두 숨김) ──
  // 브라우저 정책상 사용자 터치 전 자동재생이 막히므로, '초대장 열기' 터치 시 재생 시작
  bgm: {
    youtubeId: "9G5W_Pl7Ydk", // Ed Sheeran - One Life (Official Audio), 공식 채널 영상을 숨긴 플레이어로 재생
    src: "",   // youtubeId 대신 음원 파일을 쓸 때 (예: "audio/bgm.mp3"). 둘 다 비면 음악·버튼 숨김
    volume: 0.5
  },

  // ── 섹션 표시 여부 ──
  sections: {
    story: false,     // 우리의 이야기
    contacts: true,   // 연락하실 곳 (전화·문자)
    accounts: true    // 마음 전하실 곳 (계좌번호)
  },

  // ── 메인 (히어로) ──
  groom: {
    name: "이도원",
    shortName: "도원",
    relation: "장남",
    nameEn: "Dowon",
    father: "이강복",
    mother: "손희상",
    fatherDeceased: false,
    motherDeceased: false
  },

  bride: {
    name: "김설희",
    shortName: "설희",
    relation: "장녀",
    nameEn: "Seolhee",
    father: "김현욱",
    mother: "이미우",
    fatherDeceased: false,
    motherDeceased: false
  },

  wedding: {
    date: "2027-03-21",
    time: "11:30",
    venue: "수원 WI컨벤션",
    hall: "I홀",
    address: "경기도 수원시 팔달구 월드컵로 310 (수원월드컵경기장)",
    tel: "",
    mapLinks: {
      kakao: "https://map.kakao.com/link/search/WI%EC%BB%A8%EB%B2%A4%EC%85%98",
      naver: "https://map.naver.com/p/search/WI%EC%BB%A8%EB%B2%A4%EC%85%98"
    }
  },

  // ── 인사말 ──
  greeting: {
    title: "소중한 분들을 초대합니다",
    content: "어느 봄날,\n같은 병원에서 태어난 작은 우연은\n시간을 건너 같은 캠퍼스에서의\n인연으로 이어졌습니다.\n\n함께한 지 5년,\n수많은 우연 가운데\n서로를 알아본 두 사람이\n이제 서로의 곁에 머물기로 약속했습니다.\n\n그 약속이 영원이 되는 날,\n저희의 증인이 되어주세요."
  },

  // ── 우리의 이야기 (sections.story 가 false 이면 숨김) ──
  story: {
    title: "우리의 이야기",
    content: ""
  },

  // ── 오시는 길: 교통 · 주차 안내 ──
  transport: [
    {
      title: "버스",
      items: [
        "수원월드컵경기장, 동성중학교 정류장 하차",
        "서울역 8800 / 강남역 3007 / 사당역 7000, 7001",
        "수원역 13-4 / 수원시청역 99-2 / 수원버스터미널 80"
      ]
    },
    {
      title: "지하철 · 셔틀버스",
      items: [
        "수원시청역 9번 출구 앞, 정시 기준 약 20분 간격 운행"
      ]
    },
    {
      title: "주차 안내",
      items: [
        "I홀과 가장 가까운 주차장은 P4입니다. (주차 후 계단 이용)",
        "P4 만차 시 P3, 이후 P7~P12 주차장을 이용해 주세요. (P7~P12는 도보 5~8분)",
        "무료 주차는 2시간입니다. (정산 시 웨딩홀 내 키오스크 사용)",
        "P6는 혼주 전용 주차장입니다. (일반 하객은 주차 불가)",
        "축구 경기가 있는 날은 광교테크노밸리\u00A0주차장 이용 가능합니다. (셔틀로 약 5~10분, 웨딩홀 앞 하차, 주차장으로 돌아가실 때는 I홀 건물 우측 계단 위에서 탑승)"
      ],
      image: "images/location/parking.jpg"
    }
  ],

  // ── 연락하실 곳 (sections.contacts 가 false 이면 숨김) ──
  // phone 이 비어 있는 사람은 화면에 나오지 않음
  // (한쪽이 모두 비면 그 칸이, 양쪽이 모두 비면 섹션 전체가 숨겨짐)
  contacts: {
    groom: [
      { role: "신랑 아버지", name: "이강복", phone: "" },
      { role: "신랑 어머니", name: "손희상", phone: "" },
      { role: "신랑", name: "이도원", phone: "" }
    ],
    bride: [
      { role: "신부 아버지", name: "김현욱", phone: "" },
      { role: "신부 어머니", name: "이미우", phone: "" },
      { role: "신부", name: "김설희", phone: "" }
    ]
  },

  // ── 마음 전하실 곳 (sections.accounts 가 false 이면 숨김) ──
  // name 은 예금주(통장 이름). bank·number 가 비어 있는 계좌는 화면에 나오지 않음
  // (한쪽이 모두 비면 그 칸이, 양쪽이 모두 비면 섹션 전체가 숨겨짐)
  accounts: {
    groom: [
      { role: "신랑 아버지", name: "이강복", bank: "NH농협은행", number: "171683-52-050564" },
      { role: "신랑 어머니", name: "손희상", bank: "NH농협은행", number: "352-0497-8908-43" },
      { role: "신랑", name: "이도원", bank: "NH농협은행", number: "352-0443-6533-43" }
    ],
    bride: [
      { role: "신부 아버지", name: "김현욱", bank: "신한은행", number: "110-367-714365" },
      { role: "신부 어머니", name: "이미우", bank: "하나은행", number: "348-890459-28707" },
      { role: "신부", name: "김설희", bank: "토스뱅크", number: "1001-6857-9731" }
    ]
  },

  // ── 링크 공유 시 나타나는 문구 (카카오톡 미리보기는 index.html 의 og 태그를 따름) ──
  meta: {
    title: "이도원 ♥ 김설희 결혼합니다",
    description: "2027년 3월 21일 일요일 오전 11시 30분, 수원 WI컨벤션 I홀"
  }
};
