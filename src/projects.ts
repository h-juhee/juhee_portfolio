export const profile = 'https://github.com/h-juhee'

export type Project = {
  id: string
  title: string
  period: string
  summary: string
  description?: string
  category?: string
  demo?: string
  github?: string
  screen?: string
  caption?: string
  role?: string
  steps?: string[]
  stack?: string[]
  result?: string
  scope?: string
  demoNote?: string
  outputScreen?: { file: string; caption: string }
}

type FeaturedProject = Project & Required<Pick<Project, 'screen' | 'caption' | 'role' | 'steps' | 'result'>>

const groupware: FeaturedProject = {
  id: 'groupware',
  title: '사내 연차 그룹웨어',
  period: '2026.10',
  summary: '직원의 연차 산정부터 신청, 권한별 결재, 승인 내역 공유까지 한 흐름으로 관리하는 사내 서비스입니다.',
  role: '업무 흐름·권한 설계, UI, 프론트엔드·백엔드 개발 및 배포 단독 수행',
  steps: ['입사일 기준으로 연차를 자동 산정', '팀장·이사·대표 다단계 결재 처리', '최종 승인 내역을 일지와 캘린더에 자동 반영'],
  stack: ['React', 'Node.js', 'Express', 'Prisma', 'SQLite', 'AWS Lightsail', 'Nginx'],
  result: '동시 요청·중복 신청·결재 이력을 검증하는 테스트 31건 통과 · 임직원 24명에게 배포',
  demoNote: '사내 버전의 기술은 위 목록에 정리했습니다. 공개 데모는 HTML·CSS·JavaScript와 브라우저에서 실행되는 PHP-WASM, SQLite로 구성됩니다.',
  demo: 'https://demo-groupware.vercel.app/',
  github: 'https://github.com/h-juhee/demo_groupware',
  screen: 'groupware.jpg',
  caption: '공개 데모의 직원 연차 대시보드',
}

const proposal: FeaturedProject = {
  id: 'proposal',
  title: '디자인 기획안 제작 자동화',
  period: '2026.07–2026.08',
  summary: '병원별 정보와 브랜드 기준을 참고해 자유 형식의 디자인 요청을 제작에 필요한 항목이 갖춰진 문서로 정리합니다.',
  role: '기획, UI 디자인, 프론트엔드·백엔드 개발 단독 수행',
  steps: ['Notion 병원 DB에서 진료과목과 브랜드 가이드 조회', 'Claude API로 자유 입력을 제작 사양·핵심 메시지·필수 및 금지 사항으로 구조화', '작성 화면에서 수정하고 HTML로 저장'],
  stack: ['React', 'Vite', 'Node.js', 'Express', 'Notion API', 'Claude API'],
  result: '제작 요청의 정리, 수정, HTML 저장을 한 화면에서 처리할 수 있게 구현했습니다.',
  demoNote: '공개 데모에서는 가상 병원 데이터를 사용하며, 요청서 작성과 HTML 저장을 체험할 수 있습니다. Notion 조회와 AI 초안 생성은 사내 버전의 기능입니다.',
  demo: 'https://demo-proposal-five.vercel.app/',
  github: 'https://github.com/h-juhee/demo_proposal',
  screen: 'proposal.jpg',
  outputScreen: { file: 'proposal-output.jpg', caption: '공개 데모에서 가상 병원 자료로 저장한 HTML 문서' },
  caption: '공개 데모의 디자인 요청서 작성 화면',
}

const dashboardScope = '마케팅·바이럴 두 프로젝트 합산 범위 · 병원 92곳 · 관리 시트 6개 · 외주 Google Drive 3개'

const marketing: FeaturedProject = {
  id: 'marketing',
  title: '마케팅 대시보드',
  period: '2026.11–2026.12',
  summary: '병원별 계약과 마케팅 진행 현황을 조회하는 사내 대시보드입니다.',
  role: '기획, UI 디자인, 개발 단독 수행',
  steps: ['관리 시트마다 다르게 표기된 거래처를 병원 단위로 정리', '병원별 계약 정보와 마케팅 진행 현황 조회'],
  stack: ['React', 'TypeScript', 'React Router', 'Vite', 'Google Sheets API', 'Google Drive API'],
  result: '병원 단위로 계약과 마케팅 진행 현황을 확인할 수 있도록 구현했습니다.',
  scope: dashboardScope,
  demoNote: '공개 데모의 계약 화면은 가상 병원 데이터로 구성됩니다.',
  demo: 'https://demo-marketing-dashboard-pi.vercel.app/',
  github: 'https://github.com/h-juhee/demo_dashboard',
  screen: 'marketing.jpg',
  caption: '공개 데모의 병원별 계약·진행 현황',
}

export const featured = [marketing, groupware, proposal]

export const galleryProjects: Project[] = [
  marketing,
  {
    id: 'viral',
    screen: 'viral.jpg',
    title: '바이럴 대시보드',
    period: '2026.11–2026.12',
    summary: '병원별 바이럴 콘텐츠 제작 현황을 조회하는 사내 대시보드입니다.',
    scope: dashboardScope,
    stack: ['React', 'TypeScript', 'Vite', 'Node.js', 'Fastify', 'PostgreSQL', 'Google Sheets API', 'Google Drive API', 'Vercel'],
    demo:  'https://demo-viral-dashboard.vercel.app/',
    github: 'https://github.com/h-juhee/demo_viral_dashboard',
  },
  {
    id: 'newform',
    screen: 'newform.jpg',
    title: '신규개원 DB 제출 폼 개선',
    period: '2026.11',
    summary: '신규개원 제출 폼의 화면과 입력 항목을 재구성했습니다.',
    description: '기존 제출 폼의 화면과 입력 항목을 검토하고, 사용자가 제출에 필요한 정보를 쉽게 파악하고 입력할 수 있도록 화면을 재구성했습니다.',
    stack: ['Next.js', 'React'],
    demo: 'https://h-juhee.github.io/demo_new_form/',
  },
  groupware,
  {
    id: 'medinmedi',
    screen: 'medinmedi.jpg',
    title: '메디앤메디 홈페이지 재구성',
    period: '2026.09',
    summary: 'AI 검색 마케팅(GEO)을 중심으로 홈페이지를 재구성했습니다.',
    description: '메인·프로젝트 페이지의 콘텐츠 구성, UI 디자인, 퍼블리싱을 단독으로 담당했습니다. AI 검색 마케팅(GEO)을 중심으로 메인 콘텐츠를 재구성하고 가로 스크롤과 카드 인터랙션을 구현했습니다.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    demo: 'https://www.medinmedi.com/',
    github: 'https://github.com/h-juhee/medinmedi_homepage.git',
  },
  {
    id: 'report',
    screen: 'report.jpg',
    title: '월간 마케팅 보고서 재구성',
    period: '2026.08',
    summary: '기존 ai활용 보고서에서 마케팅 성과를 한눈에 비교할 수 있도록 보고서를 재구성(디자인, 코딩)했습니다.',
    description: '성과를 비교할 수 있도록 핵심 지표를 요약 카드에 배치하고, 수치·추이·비율을 막대·라인·도넛 차트로 시각화했습니다. 화면 디자인과 퍼블리싱을 맡아 라이트·다크 시안을 제작했습니다.',
    stack: ['HTML5', 'CSS3'],
    demo: 'https://h-juhee.github.io/demo_monthly_report/',
  },
  {
    id: 'template',
    screen: 'template.jpg',
    title: '홈페이지 템플릿',
    period: '2026.08',
    summary: '텍스트와 이미지를 교체해 재사용할 수 있는 홈페이지 템플릿입니다.',
    description: '텍스트와 이미지를 교체해 다른 홈페이지에도 활용할 수 있도록 섹션 구조와 화면을 설계하고, 프론트엔드를 구현해 데모를 배포했습니다.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Vercel'],
    demo: 'https://demo-hompage-template-six.vercel.app/',
    github: 'https://github.com/h-juhee/demo_hompage_template.git',
  },
  {
    id: 'calendar',
    screen: 'calendar-preview.png',
    title: '진료일정 이미지 제작 자동화',
    period: '2026.07–2026.08',
    summary: '병원별 일정을 반영한 진료 안내 이미지를 약 1분 만에 제작할 수 있도록 자동화했습니다.',
    description: '일정 입력부터 디자인 적용, 이미지 저장까지 한 화면에서 처리하는 웹 서비스를 기획·디자인·개발했습니다. 정기휴진·개별 일정·휴가 자동 반영과 템플릿 3종·폰트 10종을 지원해 실무자가 약 1분 만에 안내 이미지를 제작할 수 있도록 개선했습니다.',
    stack: ['React', 'TypeScript', 'Vite', 'Vercel'],
    demo: 'https://calendar-maker-demo.vercel.app/',
    github: 'https://github.com/h-juhee/demo_calender_maker',
  },
  proposal,
  {
    id: 'sejong',
    screen: 'sejong.jpg',
    title: '연세바로교정치과 세종점 홈페이지',
    period: '2026.07',
    summary: '웹퍼블리싱팀과 협업해 치과 홈페이지의 메인 페이지를 구현했습니다.',
    description: '웹퍼블리싱팀과 협업해 메인 페이지를 구현하고, 최종 이미지 교체와 후속 작업을 이어갈 수 있도록 작업물을 전달했습니다.',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    demo: 'https://h-juhee.github.io/sejong/',
  },
  {
    id: 'jibsa',
    screen: 'jibsa.jpg',
    title: '집사인생',
    period: '2026.04–2026.05',
    category: '교육 · 팀 프로젝트',
    summary: 'PM으로 서비스 기획과 사용자 흐름을 설계했습니다.',
    description: 'PM으로 서비스 기획과 사용자 흐름 설계를 맡고 메인·마이페이지와 콘텐츠 화면을 디자인하고 React로 구현했습니다.',
    stack: ['React', 'JavaScript', 'Vercel'],
    demo: 'https://new-jibsalife.vercel.app/',
  },
  {
    id: 'mmca',
    screen: 'mmca.jpg',
    title: 'MMCA 글로벌 사이트 리뉴얼',
    period: '2026.02–2026.03',
    category: '교육 · 팀 프로젝트',
    summary: '개발 팀장으로 예매 페이지와 메인 인터랙션을 담당했습니다.',
    description: '개발 팀장으로 일정을 관리하고, 예매 페이지 UX/UI 설계와 구현, 메인 페이지의 반응형 UI 및 GSAP 인터랙션을 담당했습니다.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'GSAP'],
    demo: 'https://h-juhee.github.io/mmca/',
  },
  {
    id: 'imbank',
    screen: 'imbank.jpg',
    title: 'iM뱅크 메인 페이지 클론 코딩',
    period: '2026.01',
    category: '교육 · 퍼블리싱 실습',
    summary: 'iM뱅크 메인 페이지 퍼블리싱 실습',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    demo: 'https://h-juhee.github.io/imbank/',
  },
  {
    id: 'innogrid',
    screen: 'innogrid.jpg',
    title: '주희그리드 메인 페이지 코딩',
    period: '2026.01',
    category: '교육 · 퍼블리싱 실습',
    summary: '주희그리드 메인 페이지 퍼블리싱 실습',
    stack: ['HTML5', 'CSS3', 'JavaScript'],
    demo: 'https://h-juhee.github.io/innogrid/',
  },
]

export const groupwareScenes = [
  {
    title: '입사일 기준 연차 산정',
    description: '입사일을 기준으로 연차를 자동 산정합니다. 직원은 잔여 연차와 추가 신청 가능 일수를 확인할 수 있습니다.',
    file: 'groupware.jpg',
    caption: '공개 데모 · 직원 연차 대시보드',
  },
  {
    title: '연차 신청과 다단계 결재',
    description: '직원이 연차를 신청하면 팀장·이사·대표가 순서대로 결재합니다. 중복 신청과 동시 요청도 테스트했습니다.',
    file: 'groupware-request.jpg',
    caption: '공개 데모 · 연차 신청 화면',
  },
  {
    title: '일지와 캘린더에 반영',
    description: '최종 승인된 휴가 내역을 일지와 캘린더에 자동으로 반영합니다.',
    file: 'groupware-calendar.jpg',
    caption: '공개 데모 · 전사 휴가 일정',
  },
]

export const career = [
  {
    company: '메디앤메디',
    period: '2026.07–2026.12',
    role: '웹개발 · 전략기획팀 사원',
    responsibilities: [
      '사내 웹 서비스의 요구사항 분석, 화면 구현, API 개발, DB 설계, 배포 및 운영을 단독으로 담당했습니다.',
      '임직원 24명이 사용하는 연차 그룹웨어에서 다단계 결재와 연차 자동 산정을 구현했습니다. 중복 신청과 동시 요청 등을 포함한 테스트 31건을 통과했습니다.',
      '마케팅 대시보드와 바이럴 대시보드를 각각 개발했습니다. 두 프로젝트에 걸쳐 관리 시트 6개와 외주 Google Drive 3개를 연동해 병원 92곳의 업무 현황을 조회할 수 있도록 했습니다.',
      'Node.js·Express로 기획안 제작 API를 개발하고, Notion DB와 Claude API를 연동해 자유 입력을 기획안 항목으로 정리했습니다.',
      '정기휴진·개별 일정·휴가가 자동 반영되도록 진료일정 이미지 제작을 자동화해 약 1분 내에 이미지를 만들 수 있도록 개선했습니다.',
    ],
  },
  {
    company: '(주)케이티씨에스',
    period: '2024.09–2025.11',
    role: 'CS · 주임',
    responsibilities: [
      '편의점 점주를 대상으로 POS·발주·멤버십·결제 시스템 문의에 대응했습니다.',
      '고객과 점주의 민원을 접수하고, 문제 원인을 파악해 해결을 지원했습니다.',
      '오후 주임 상담사로 상담 운영과 품질 관리를 지원했습니다.',
    ],
  },
  {
    company: '(주)케이에프씨코리아',
    period: '2024.02–2024.09',
    role: '매장 운영 및 인력 관리 지원 · 부점장 ',
    responsibilities: [
      '매장 운영과 인력 배치, 재고를 관리했습니다.',
      '고객 응대와 매장 서비스 품질을 관리했습니다.',
    ],
  },
]
