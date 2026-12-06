/* OFFBEAT 홈페이지 데이터
 * 공연 추가 방법: shows 배열 안에 { date: "YYYY-MM", title: "공연명", type: "공연" }, 한 줄을 추가하세요.
 * 날짜를 정확히 알면 YYYY-MM-DD, 시간은 선택적으로 time: "18:00"을 사용하세요.
 * type은 자유 입력입니다. 예: 정기공연, 축제, 버스킹, 봉사공연, 단독공연.
 * 공연은 자동으로 최신순 정렬되며, 날짜를 기준으로 예정/지난 공연을 구분합니다.
 * info와 time은 선택 사항입니다. 끝에 쉼표를 유지해도 됩니다.
 * bookingUrl: 관람신청 페이지의 전체 URL(https://...). 미입력 시 버튼 비활성화.
 * setlistImage: GitHub에 올린 셋리스트 이미지 경로(예: assets/setlist.png). 미입력 시 버튼 비활성화.
 */
window.OFFBEAT = {
  phone: "010-4953-8759",
  shows: [
    { date: "2025-02", title: "222 공연", type: "공연" },
    { date: "2025-07", title: "고품 정기공연", type: "정기공연" },
    { date: "2025-12", title: "한사랑장애영아원 크리스마스 봉사공연", type: "봉사공연" },
    { date: "2026-03", title: "수원청소년동아리 발대식 공연", type: "행사" },
    { date: "2026-04", title: "수원청소년문화센터 벚꽃 버스킹", type: "버스킹" },
    { date: "2026-05", title: "한사랑장애영아원 어린이날 봉사공연", type: "봉사공연" },
    { date: "2026-07", title: "아보하페스티벌 축하공연", type: "축제" },
    {
      date: "2026-12-19",
      time: "18:00",
      title: "오프비트 연말 단독 공연",
      type: "단독공연",
      bookingUrl: "https://forms.gle/1T9H7zfzKD2Ao5587",   
      setlistImage: "assets/setlist.png", // 사진 업로드 후 "assets/setlist.png" 입력
    },
    // 새로운 공연은 여기에 추가하세요.
    // { date: "2027-03-20", time: "19:00", title: "새 공연 이름", type: "공연", info: "장소 또는 추가 안내" },
  ],
};
