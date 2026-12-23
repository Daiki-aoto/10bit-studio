import type { Metadata } from 'next';
import Link from 'next/link';
import { AtSign } from 'lucide-react';
import { site } from '@/data/site';
import { adPayment } from '@/data/advertising';
import { Reveal, RiseText } from '@/components/ui/Reveal';
import { Container } from '@/components/ui/primitives';
import { AdApplyForm } from '@/components/forms/AdApplyForm';

export const metadata: Metadata = {
  title: '広告掲載の申し込み・相談 — 中島だより',
  description: '地域情報誌「中島だより」への広告掲載の申し込み・相談フォームです。サイズや掲載号が決まっていなくてもご相談いただけます。',
};

export default function AdApplyPage() {
  return (
    <>
      <Container className="pb-12 pt-14 lg:pt-20">
        <Reveal><p className="eyebrow">中島だより ／ 広告掲載</p></Reveal>
        <RiseText as="h1" lines={['広告掲載の', '申し込み・相談']} className="mincho mt-6 text-[clamp(30px,4.4vw,54px)] leading-[1.5]" />
        <Reveal delay={250}>
          <p className="mt-6 max-w-xl leading-loose text-ink-2">サイズや掲載号、ご予算のことなど、まだ決まっていなくても大丈夫です。内容を確認し、数日以内にメールでご連絡します。</p>
        </Reveal>
      </Container>

      <section className="border-t border-line py-20 sm:py-24">
        <Container className="grid gap-14 lg:grid-cols-[1fr_2.2fr]">
          <Reveal className="space-y-5 text-sm leading-relaxed text-ink-2">
            <p className="eyebrow">Form</p>
            <p>料金は<Link href="/dayori/advertise#price" className="link-line">広告サイズと掲載料金</Link>でご覧いただけます（税込）。</p>
            <p>{adPayment.card.replace(/^[^：]+：/, 'カードは、')}</p>
            <p>{adPayment.bank.replace(/^[^：]+：/, '銀行振込は、')}</p>
            <p>Instagram の DM でもご相談いただけます。</p>
            <a href={site.links.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-charcoal link-line">
              <AtSign className="size-4" strokeWidth={1.5} aria-hidden />{site.links.instagramName}
            </a>
          </Reveal>
          <AdApplyForm />
        </Container>
      </section>
    </>
  );
}
