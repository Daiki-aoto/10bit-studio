import type { Metadata } from 'next';
import Link from 'next/link';
import { CircleCheck } from 'lucide-react';
import { AD_GAS_URL, INVOICE_NUMBER } from '@/data/advertising';
import { Container, btn } from '@/components/ui/primitives';

/** カードで広告掲載料を払い終わったあとに戻ってくるページ（Stripe の支払いリンクの戻り先） */
export const metadata: Metadata = { title: 'お申し込みありがとうございます — 中島だより 広告掲載', robots: { index: false } };

export default function AdThanksPage() {
  return (
    <Container className="max-w-2xl pb-28 pt-14 text-center lg:pt-20">
      <CircleCheck className="mx-auto size-14 text-sea" strokeWidth={1} aria-hidden />
      <p className="eyebrow mt-6">Thank you</p>
      <h1 className="mincho mt-4 text-[clamp(26px,3.4vw,40px)] leading-relaxed">お申し込み<br className="sm:hidden" />ありがとうございます</h1>
      <div className="mt-8 space-y-4 text-left leading-loose text-ink-2 sm:text-center">
        <p>広告掲載料のお支払いを受け付けました。ご登録のメールアドレスに、Stripe から領収書が届きます。</p>
        <p>原稿や掲載する号について、数日以内にメールでご連絡します。</p>
        {AD_GAS_URL && (
          <div className="rounded-xl bg-sea-soft/70 p-5 text-left">
            <p className="font-medium leading-relaxed text-charcoal">ヒアリングシートへのご回答をお願いします</p>
            <p className="mt-1 text-sm">事業や活動のこと、広告で伝えたいことをお聞きします（5〜10分ほど）。お支払い時と同じメールアドレスでご回答ください。</p>
            <Link href="/dayori/advertise/hearing" className={btn('primary', 'mt-4')}>ヒアリングシートに答える</Link>
          </div>
        )}
        <p>適格請求書（インボイス・登録番号 {INVOICE_NUMBER}）が必要な方は、そのメールにご返信いただくか、<Link href="/dayori/advertise/apply" className="link-line">申し込み・相談フォーム</Link>からお知らせください。PDF でお送りします。</p>
      </div>
      <div className="mt-12 flex flex-wrap justify-center gap-3">
        <Link href="/dayori/advertise" className={btn('ghost')}>広告掲載のページへ戻る</Link>
        <Link href="/dayori" className={btn('primary')}>中島だよりを見る</Link>
      </div>
    </Container>
  );
}
