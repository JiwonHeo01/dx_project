/* Supabase 접속 설정값 (T13, 2026-12-28 Firebase → Supabase)
 * Supabase 대시보드 → Project Settings → API(또는 Data API)에서 복사한 두 값을 넣으면 실제 저장·로그인이 켜집니다.
 *   url     : Project URL (https://xxxx.supabase.co)
 *   anonKey : anon public 키 (또는 publishable 키)
 * 이 두 값은 웹페이지에 공개되어도 되는 접속 설정값입니다. 접근 제한은 supabase/schema.sql의 RLS 규칙이 맡습니다.
 * 비어 있으면(null) "시연 모드"로 동작합니다: 기록은 이 탭의 메모리에만 있고 새로고침하면 사라집니다.
 *
 * service_role 키, 관리자 비밀번호, OpenAI API 키 같은 비밀 값은 절대 여기에 넣지 않습니다.
 */
window.SUPABASE_CONFIG = {
  url: 'https://izxbkysobowotwjkuymb.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml6eGJreXNvYm93b3R3amt1eW1iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgzODIzMzksImV4cCI6MjExMzk1ODMzOX0.Cg_rwQLzxmeSXcGuTAzAN6t-fc2W-I67YSlRh0zyMIE',
};
/* 예시
window.SUPABASE_CONFIG = {
  url: 'https://xxxx.supabase.co',
  anonKey: 'eyJ...',
};
*/
