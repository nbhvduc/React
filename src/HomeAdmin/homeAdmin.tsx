export function HomeAdmin() {
  const today = new Date();

  const yearLabel = today.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  return (
    <main>
      <h4>ホームページ</h4>
      <div>ようこそ,管理者さん</div>
      <div>{yearLabel}</div>
      <span>今月</span>
      <div>総社員数</div>

    </main >

  );
}