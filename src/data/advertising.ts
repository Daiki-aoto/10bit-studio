/**
 * 中島だより 広告掲載スポンサー募集（/dayori/advertise）の内容。
 * 出典：オーナーの制作依頼書（2026-12-10）。
 *
 * ■ ルール
 *   - 料金は「掲載料金」として表示し、税込・税別は書かない（未確定のため）
 *   - 発行部数・読者数など、確認できていない数字は載せない
 *   - 効果を保証する表現は使わない
 */
import { asset } from '@/lib/asset';

/** 媒体情報（依頼書のとおり） */
export const adMedia = [
  { label: '媒体名', value: '中島だより' },
  { label: '発行形態', value: '無料配布の地域情報誌' },
  { label: '発行サイズ', value: 'A4' },
  { label: 'ページ数', value: '12ページ' },
  { label: '発行頻度', value: '季刊（年4回を予定）' },
  { label: '発行エリア', value: '愛媛県松山市・中島および島外' },
  { label: '編集・発行', value: 'ビット（尾藤大起）' },
];

/**
 * 広告サイズと掲載料金。
 * w・h は A4 誌面（版面）に対する幅・高さの割合で、図の「サイズイメージ」に使う（実寸ではない）。
 */
export const adSizes = [
  { id: 'eighth', label: '1/8ページ', once: 3000, annual: 10000, w: 0.5, h: 0.25 },
  { id: 'quarter', label: '1/4ページ', once: 5000, annual: 18000, w: 0.5, h: 0.5 },
  { id: 'half', label: '1/2ページ', once: 10000, annual: 36000, w: 1, h: 0.5 },
  { id: 'full', label: '1ページ', once: 20000, annual: 72000, w: 1, h: 1 },
] as const;

/** 年間契約の掲載回数 */
export const ANNUAL_TIMES = 4;

export const adMerits = [
  { title: '島の内と外へ届く', text: '中島の島内だけでなく、島の外の読者にも、お店やサービスの情報を届けられます。' },
  { title: '知ってもらうきっかけに', text: '島の暮らしを伝える誌面の中で、お店や会社、サービスを知ってもらうきっかけになります。' },
  { title: '地域の発信を支える', text: '広告掲載料は、取材・撮影・印刷など、中島の情報を届け続けるための活動に使われます。' },
  { title: '続けて届ける', text: '年間契約なら、季節ごとに年4回、継続して情報を届けられます。' },
];

export const adFlow = [
  { title: 'お問い合わせ', text: 'フォームから、広告掲載についてご連絡ください。' },
  { title: '広告サイズ・掲載号の相談', text: 'ご予算や目的に合わせて、サイズと掲載する号を決めます。' },
  { title: '広告原稿・掲載内容の確認', text: '原稿をお預かりし、掲載内容を一緒に確認します。' },
  { title: '掲載料金のお支払い', text: 'お支払い方法は、ご相談のときにご案内します。' },
  { title: '中島だよりへ広告掲載', text: '発行した号を、掲載誌としてお届けします。' },
];

export const adFaq = [
  { q: '個人でも広告を掲載できますか？', a: 'はい。企業や店舗だけでなく、個人事業主や個人、団体からのお申し込みも受け付けています。' },
  { q: '1号だけの掲載は可能ですか？', a: 'はい。1号ごとの掲載プランをご用意しています。' },
  { q: '年間契約はできますか？', a: 'はい。年4回の掲載をまとめて申し込める年間契約をご用意しています。' },
  { q: '広告デザインを依頼できますか？', a: 'はい。10bitstudio での広告デザイン制作もご相談いただけます。制作費は別途お見積もりします。' },
  { q: '広告内容に決まりはありますか？', a: '掲載内容は編集部で確認し、媒体の趣旨や掲載基準に沿って判断します。' },
];

/** ページで使う誌面の写真（vol.03 2026 秋号。記事ページであり、広告の例ではない） */
export const adPhotos = {
  cover: asset('/dayori/vol03/cover.jpg'),
  page2: asset('/dayori/vol03/pages/lg/02.jpg'),
  page7: asset('/dayori/vol03/pages/lg/07.jpg'),
  caption: '中島だより vol.03（2026 秋号）の誌面',
};

/** お問い合わせへのリンク（フォームの種類・内容を最初から入れておく） */
export const adContact = {
  consult: '/contact?type=ad',
  annual: '/contact?type=ad&plan=annual',
};

export const yen = (n: number) => `${n.toLocaleString()}円`;
