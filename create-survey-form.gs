/**
 * 음료 추리 게임 수요 확인 설문을 Google Forms로 만드는 스크립트
 *
 * 쓰는 법
 * 1. https://script.google.com 에서 "새 프로젝트"를 엽니다.
 * 2. 기본 코드를 모두 지우고 이 파일 내용을 붙여 넣습니다.
 * 3. 위쪽 함수 목록에서 createSurveyForm 을 고르고 "실행"을 누릅니다.
 * 4. 처음 한 번은 권한 허용 창이 뜹니다. 본인 계정으로 허용합니다.
 * 5. 실행 로그에 나오는 "편집 링크"와 "응답 링크"를 확인합니다.
 *
 * 문항 내용은 interview-questionnaire.md 의 「설문지」와 같습니다.
 */

// Google Drive에 올려 둔 게임 예시 화면 이미지의 파일 ID
var EXAMPLE_IMAGE_FILE_ID = '1KFlhjo9vcMH08PDjv89tggMP-nwxAzVh';

function createSurveyForm() {
  var form = FormApp.create('게임·학습 경험 설문');
  form.setDescription(
    '수업 프로젝트로 게임·학습 서비스를 기획하며 평소 경험을 묻는 설문입니다. ' +
    '4분 정도 걸리고, 이름과 연락처는 묻지 않습니다.'
  );
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setConfirmationMessage('응답해 주셔서 감사합니다!');

  // ── 섹션 1. 평소 즐기는 것 ──────────────────────────────
  form.addCheckboxItem()
    .setTitle('1. 최근 1년 동안 해 본 것을 모두 고르세요.')
    .setChoiceValues([
      '방탈출 카페',
      '모바일 추리·퍼즐 게임 (단서를 찾아 푸는 게임, 퍼즐 게임 등)',
      '추리 보드게임·머더미스터리',
      '추리 예능·웹툰·소설 보기',
      '해당 없음'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('2. 위의 것들을 얼마나 자주 하나요?')
    .setChoiceValues(['일주일에 여러 번', '일주일에 한 번', '한 달에 한두 번', '몇 달에 한 번', '거의 안 함']);

  form.addMultipleChoiceItem()
    .setTitle('3. 나이대를 골라 주세요.')
    .setChoiceValues(['10대', '20대', '30대', '40대 이상'])
    .setRequired(true);

  // ── 섹션 2. 돈과 시간 ──────────────────────────────────
  form.addPageBreakItem().setTitle('돈과 시간');

  form.addCheckboxItem()
    .setTitle('4. 최근 1년 동안 추리·퍼즐 콘텐츠에 돈을 쓴 적이 있는 것을 모두 고르세요.')
    .setChoiceValues([
      '방탈출 이용료',
      '모바일 게임 안의 결제 (힌트, 광고 제거, 추가 스테이지 등)',
      '보드게임 구매·이용료',
      '유료 웹툰·소설',
      '돈을 쓴 적 없음'
    ]);

  form.addMultipleChoiceItem()
    .setTitle('5. 최근 1년 동안 위 항목에 쓴 돈을 모두 합하면 대략 얼마인가요?')
    .setChoiceValues(['0원', '1만 원 미만', '1만~5만 원', '5만~10만 원', '10만~30만 원', '30만 원 이상']);

  form.addCheckboxItem()
    .setTitle('6. 짧은 게임(10분 이내)을 주로 하는 때는 언제인가요?')
    .setChoiceValues(['출퇴근·등하교 길', '점심·쉬는 시간', '자기 전', '누군가를 기다릴 때', '짧은 게임은 거의 안 함']);

  // ── 섹션 3. 지금의 아쉬움 ──────────────────────────────
  form.addPageBreakItem().setTitle('지금의 아쉬움');

  form.addCheckboxItem()
    .setTitle('7. 방탈출 같은 추리 활동을 더 하고 싶었지만 못 한 이유를 모두 고르세요.')
    .setChoiceValues(['비용', '예약·시간 맞추기', '같이 할 사람', '이동 거리', '하고 싶은 테마가 없음', '더 하고 싶지 않음']);

  form.addMultipleChoiceItem()
    .setTitle('8. 지금 휴대폰으로 즐길 수 있는 짧은 추리·퍼즐 게임에 얼마나 만족하나요?')
    .setChoiceValues(['1 전혀 만족하지 않음', '2', '3', '4', '5 매우 만족', '해 본 적 없음']);

  // ── 섹션 4. 게임 설명과 반응 ───────────────────────────
  form.addPageBreakItem()
    .setTitle('게임 설명')
    .setHelpText(
      '음료 추리 게임 (가제)\n\n' +
      '카페 음료의 사진과 맛 설명이 주어집니다. "위는 하얗고 아래로 갈수록 진한 갈색", ' +
      '"달콤하고 끝맛이 쌉싸름함" 같은 단서를 보고, 어떤 재료를 어떤 순서로 넣었을지 추리해 직접 음료를 만듭니다. ' +
      '한 문제는 5분 안팎이고, 다 만들면 정답과 함께 "어떤 단서로 무엇을 추리했는지"를 돌아볼 수 있습니다.'
    );

  try {
    var blob = DriveApp.getFileById(EXAMPLE_IMAGE_FILE_ID).getBlob();
    form.addImageItem().setTitle('게임 화면 예시').setImage(blob);
  } catch (e) {
    Logger.log('예시 이미지를 넣지 못했습니다. 폼 편집 화면에서 직접 올려 주세요: ' + e);
  }

  form.addScaleItem()
    .setTitle('9. 이 게임을 해 보고 싶은 정도는요?')
    .setBounds(1, 5)
    .setLabels('전혀 아니다', '매우 그렇다')
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('10. 가장 끌리는 점을 하나 고르세요.')
    .setChoiceValues(['단서를 엮어 추리하는 과정', '음료라는 친숙한 소재', '짧게 끝나는 길이', '내 추리 과정을 돌아보는 기능', '끌리는 점 없음']);

  form.addMultipleChoiceItem()
    .setTitle('11. 가장 걱정되거나 아쉬운 점을 하나 고르세요.')
    .setChoiceValues(['금방 질릴 것 같다', '음료를 잘 몰라서 어려울 것 같다', '추리라기보다 암기 같다', '혼자 하면 재미없을 것 같다', '걱정 없음'])
    .showOtherOption(true);

  // 12번은 답에 따라 13번(금액)을 건너뛰므로, 아래에서 섹션을 만든 뒤 보기를 연결합니다.
  var q12 = form.addMultipleChoiceItem()
    .setTitle('12. 이런 게임이라면 어떤 방식이 가장 괜찮은가요?');

  // ── 섹션 5. 금액 (돈을 내는 방식을 고른 사람만) ─────────
  var pagePrice = form.addPageBreakItem().setTitle('적당한 금액');

  form.addMultipleChoiceItem()
    .setTitle('13. 적당하다고 느끼는 금액은요?')
    .setChoiceValues(['1,000원 미만', '1,000~3,000원', '3,000~5,000원', '5,000~10,000원', '10,000원 이상']);

  // ── 섹션 6. 카페와 주변 초등 고학년 ────────────────────
  var pageCafe = form.addPageBreakItem().setTitle('카페 이용과 주변 초등학생');

  form.addMultipleChoiceItem()
    .setTitle('14. 한 달에 카페에 몇 번 가나요?')
    .setChoiceValues(['거의 안 감', '1~3번', '4~10번', '11번 이상']);

  var q15 = form.addMultipleChoiceItem()
    .setTitle('15. 가까이 지내는 초등 4~6학년(자녀, 조카, 동생 등)이 있나요?');

  // ── 섹션 7. 에듀테크 대상 (해당자만) ───────────────────
  var pageEdu = form.addPageBreakItem().setTitle('주변 초등 고학년에 대해');

  form.addMultipleChoiceItem()
    .setTitle('16. 그 아이가 사고력 공부를 하고 있나요?')
    .setChoiceValues(['사고력 수학 학원', '문제집', '학습 앱', '여러 가지', '하지 않음', '모름']);

  form.addScaleItem()
    .setTitle('17. 앞의 음료 추리 게임을 그 아이가 해 본다면, 생각하는 힘을 기르는 데 도움이 될 것 같은 정도는요?')
    .setBounds(1, 5)
    .setLabels('전혀 아니다', '매우 그렇다');

  // ── 섹션 이동 연결 ────────────────────────────────────
  q12.setChoices([
    q12.createChoice('무료 + 광고', pagePrice),
    q12.createChoice('무료 + 힌트·추가 문제 유료', pagePrice),
    q12.createChoice('한 번 구매', pagePrice),
    q12.createChoice('월 구독', pagePrice),
    q12.createChoice('돈을 낼 생각은 없음', pageCafe)
  ]);

  q15.setChoices([
    q15.createChoice('예', pageEdu),
    q15.createChoice('아니오', FormApp.PageNavigationType.SUBMIT)
  ]);

  Logger.log('편집 링크: ' + form.getEditUrl());
  Logger.log('응답 링크: ' + form.getPublishedUrl());
}
