import type { Metadata } from 'next';
import { Reveal, RiseText } from '@/components/ui/Reveal';
import { Container } from '@/components/ui/primitives';
import { AdHearingForm } from '@/components/forms/AdHearingForm';

export const metadata: Metadata = {
  title: '広告スポンサー ヒアリングシート — 中島だより',
  description: '中島だよりに広告を載せる方へ、事業や活動の内容、広告で伝えたいことをお聞きするシートです。',
  robots: { index: false, follow: false },
};

export default function AdHearingPage() {
  return (
    <>
      <Container className="pb-10 pt-14 lg:pt-20">
        <Reveal><p className="eyebrow">中島だより ／ 広告スポンサー</p></Reveal>
        <RiseText as="h1" lines={['ヒアリングシート']} className="mincho mt-6 text-[clamp(30px,4.4vw,54px)] leading-[1.5]" />
        <Reveal delay={250}>
          <p className="mt-6 max-w-xl leading-loose text-ink-2">広告の方向性やデザインをご提案するため、事業や活動のこと、広告で伝えたいことを教えてください。</p>
        </Reveal>
      </Container>
      <section className="border-t border-line py-16 sm:py-20">
        <Container className="max-w-3xl">
          <AdHearingForm />
        </Container>
      </section>
    </>
  );
}
