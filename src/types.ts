export type ShiftType = '3부제' | '2부제' | '6부제' | '자율설정';

export interface ShiftConfig {
  shiftType: ShiftType;
  groupName: string; // e.g. "1조", "2조", "3조"
  baseOffDate: string; // YYYY-MM-DD
  cycleDays: number; // e.g., 3 days cycle for 3부제
}

export interface DailyLog {
  id: string;
  date: string; // YYYY-MM-DD
  cardIncome: number; // 카드 매출 (원)
  cashIncome: number; // 현금 매출 (원)
  appIncome: number; // 앱 호출/플랫폼 매출 (원)
  lpgCost: number; // LPG 충전비 (원)
  mealCost: number; // 식비 및 잡비 (원)
  driveKm?: number; // 운행 거리 (km)
  tripsCount?: number; // 운행 건수
  memo?: string;
  createdAt: string;
}

export interface BusanTollRoad {
  id: string;
  name: string; // 예: 광안대교, 부산항대교
  district: string; // 예: 해운대구 - 남구
  smallCarFee: number; // 중형/소형 택시 요금
  largeCarFee: number; // 대형 택시 요금
  hipassSupported: boolean;
  passengerPays: boolean; // 승객 부담 여부
  operatingHours: string; // 예: 24시간
  note: string;
}

export interface BusanRouteEstimate {
  id: string;
  fromName: string;
  toName: string;
  approxDistanceKm: number;
  approxTimeMin: number;
  estimatedFareMedium: number; // 중형 택시 예상 요금
  recommendedTolls: string[]; // 거치는 유료도로 이름
  totalTollFee: number;
  tips: string;
}

export interface LpgStation {
  id: string;
  name: string;
  district: string; // 구 단위 (사상구, 해운대구 등)
  address: string;
  phone: string;
  isOpen24h: boolean;
  hasRestroom: boolean;
  hasCarWash: boolean;
  hasCafeteria: boolean;
  pricePerLiterApprox?: number;
}

export interface RestSpot {
  id: string;
  name: string;
  category: '기사식당' | '24시화장실' | '택시쉼터' | '무료주차/쉬는곳';
  district: string;
  address: string;
  description: string;
  hasParking: boolean;
}

export interface DriverPhrase {
  id: string;
  category: '목적지확인' | '요금/결제' | '유료도로' | '안전/편의' | '관광안내';
  korean: string;
  english: string;
  englishPhonetic: string;
  japanese: string;
  japanesePhonetic: string;
  chinese: string;
  chinesePhonetic: string;
}

export interface IdeaNote {
  id: string;
  title: string;
  content: string;
  category: '부제계산' | '매출장' | '부산경로/요금' | '승객응대' | '새로운기능아이디어';
  status: '의견등록' | '개발중' | '완료';
  createdAt: string;
}
