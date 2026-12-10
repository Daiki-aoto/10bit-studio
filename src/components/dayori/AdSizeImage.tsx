/**
 * A4 誌面の中で、広告枠がどのくらいの大きさになるかの図（サイズイメージ）。
 * 灰色の線は記事、藍色の枠が広告。比率だけを示し、実際の配置・寸法ではない。
 */
export function AdSizeImage({ w, h, label, className = '' }: { w: number; h: number; label: string; className?: string }) {
  // A4（210×297）の比率。内側に余白をとった「版面」の中に広告枠を置く
  const W = 210, H = 297, m = 16;
  const iw = W - m * 2, ih = H - m * 2;
  const aw = iw * w, ah = ih * h;
  const ax = m + iw - aw, ay = m + ih - ah; // 右下から配置
  const lines = Array.from({ length: 13 }, (_, i) => m + 26 + i * 18).filter((y) => y < ay - 6 || w < 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}のサイズイメージ（A4誌面に対する大きさ）`} className={className}>
      <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="3" className="fill-paper stroke-line" />
      {/* 見出しと本文（記事のイメージ） */}
      {h < 1 && <rect x={m} y={m} width={iw * 0.55} height="8" rx="2" className="fill-sand-2" />}
      {h < 1 && lines.map((y) => (
        <rect key={y} x={m} y={y} width={(y >= ay - 6 && w < 1) ? iw - aw - 8 : iw} height="4" rx="2" className="fill-sand" />
      ))}
      {/* 広告枠 */}
      <rect x={ax} y={ay} width={aw} height={ah} rx="2" className="fill-sea-deep/12 stroke-sea-deep" strokeWidth="2" />
      <text x={ax + aw / 2} y={ay + ah / 2} textAnchor="middle" dominantBaseline="central"
        className="fill-sea-deep font-latin" style={{ fontSize: h >= 0.5 ? 28 : 20, fontWeight: 600 }}>{label.replace('ページ', '')}</text>
    </svg>
  );
}
