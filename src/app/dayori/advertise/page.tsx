import type { Metadata } from 'next';
import Link from 'next/link';
import { AtSign, CreditCard, Landmark, ReceiptText } from 'lucide-react';
import { site } from '@/data/site';
import { adMedia, adSizes, ANNUAL_TIMES, adMerits, adFlow, adFaq, adPhotos, adContact, adPayment, adCancel, INVOICE_NUMBER, yen } from '@/data/advertising';
import { adLink } from '@/data/paymentLinks';
import { Reveal, RiseText } from '@/components/ui/Reveal';
import { ButtonLink, Container, SectionHeading, btn } from '@/components/ui/primitives';
import { AdSizeImage } from '@/components/dayori/AdSizeImage';

export const metadata: Metadata = {
  title: '広告掲載スポンサー募集 — 中島だより',
  description: '愛媛県松山市・中島の地域情報誌「中島だより」に広告を掲載してくださる企業・店舗・個人事業主・団体を募集しています。1/8ページ 3,000円（税込）から。年4回の年間契約もあります。クレジットカード・銀行振込でお支払いいただけます。',
};

/** 問い合わせボタン2つ（ページ内で何度か使う） */
function ContactButtons({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <ButtonLink href={adContact.consult} variant={dark ? 'light' : 'primary'}>広告掲載について相談する</ButtonLink>
      <ButtonLink href={adContact.annual} variant="ghost" className={dark ? 'border-paper/60 text-paper hover:bg-paper hover:text-charcoal' : ''}>年間契約について問い合わせる</ButtonLink>
    </div>
  );
}

export default function AdvertisePage() {
  return (
    <>
      {/* ファーストビュー */}
      <section className="overflow-hidden bg-paper-2">
        <Container className="grid items-center gap-14 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <Reveal><p className="eyebrow">中島だより ／ 広告掲載スポンサー募集</p></Reveal>
            <RiseText as="h1" lines={['中島の魅力を、', '一緒に届けませんか？']} className="mincho mt-6 text-[clamp(28px,3.7vw,46px)] leading-[1.5]" />
            <Reveal delay={300}>
              <div className="mt-8 max-w-xl space-y-4 leading-loose text-ink-2">
                <p>中島だよりは、愛媛県松山市・中島を拠点に、島の人々の暮らしや文化、歴史、地域の魅力を紹介する無料の地域情報誌です。</p>
                <p>島で暮らす人々の声や、地域に根付く仕事、日々の営みを記録し、中島の魅力を島内外の読者へ届けています。</p>
              </div>
              <p className="mt-6 font-latin text-lg text-charcoal lining-nums">1/8ページ <span className="text-3xl font-semibold">{yen(adSizes[0].once)}</span> から<span className="ml-1 font-sans text-sm text-ink-2">（税込）</span></p>
              <div className="mt-8"><ContactButtons /></div>
            </Reveal>
          </div>
          {/* 実際の誌面（記事ページ。広告の例ではない） */}
          <Reveal variant="img" delay={200} as="figure" className="mx-auto w-full max-w-lg">
            <div className="relative aspect-[1.25/1]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={adPhotos.page7} alt="" loading="lazy" className="absolute right-0 top-[6%] w-[46%] rotate-3 shadow-[0_20px_40px_-24px_rgb(0_0_0/.45)]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={adPhotos.page2} alt="" loading="lazy" className="absolute left-[27%] top-[2%] w-[46%] -rotate-1 shadow-[0_20px_40px_-24px_rgb(0_0_0/.45)]" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={adPhotos.cover} alt="中島だより vol.03 の表紙" fetchPriority="high" className="absolute left-0 top-[8%] w-[48%] -rotate-3 shadow-[0_24px_44px_-24px_rgb(0_0_0/.5)]" />
            </div>
            <figcaption className="mt-4 text-center text-[12px] text-ink-3">{adPhotos.caption}</figcaption>
          </Reveal>
        </Container>
      </section>

      {/* 募集の案内と媒体情報 */}
      <section className="py-20 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow">Sponsor</p>
            <h2 className="mincho mt-3 text-2xl leading-relaxed sm:text-[28px]">広告で、島の発信を<br />支えてください。</h2>
            <div className="mt-6 space-y-4 leading-loose text-ink-2">
              <p>現在、中島だよりの発行活動を継続していくため、誌面に広告を掲載してくださる企業・店舗・個人事業主・団体を募集しています。</p>
              <p>地域の人々にお店やサービスを知ってもらいたい方、中島の情報発信を応援したい方に、ぜひご参加いただきたいと考えています。</p>
            </div>
          </Reveal>
          <Reveal>
            <h3 className="text-sm font-medium">媒体情報</h3>
            <dl className="mt-4 border-t border-charcoal">
              {adMedia.map((m) => (
                <div key={m.label} className="grid grid-cols-[7.5em_1fr] gap-4 border-b border-line py-4 text-[15px]">
                  <dt className="text-ink-2">{m.label}</dt><dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </Container>
      </section>

      {/* 広告サイズと掲載料金 */}
      <section id="price" className="scroll-mt-20 bg-sand/50 py-20 sm:py-28">
        <Container>
          <SectionHeading en="Size & Price" ja="広告サイズと掲載料金"
            lead={<>料金はすべて税込です。1号ごとの掲載と、年4回の掲載をまとめて申し込む年間契約があります。<br className="hidden sm:inline" />図は A4 の誌面に対する広告の大きさの<b className="font-medium text-charcoal">サイズイメージ</b>です（実際の配置は掲載号ごとにご相談します）。</>} />

          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {adSizes.map((s, i) => {
              const fourTimes = s.once * ANNUAL_TIMES;
              const save = fourTimes - s.annual;
              return (
                <Reveal as="li" key={s.id} delay={(i % 4) * 80} className="flex flex-col rounded-xl border border-line bg-paper p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="mincho whitespace-nowrap text-xl xl:text-2xl">{s.label}</h3>
                    <AdSizeImage w={s.w} h={s.h} label={s.label} className="w-16 shrink-0" />
                  </div>

                  <div className="mt-6 border-t border-line pt-5">
                    <p className="text-[13px] text-ink-2">1号ごとの掲載</p>
                    <p className="mt-1 font-latin text-3xl font-semibold tabular-nums lining-nums">{yen(s.once)}<span className="ml-1 font-sans text-sm font-normal text-ink-2">／1回</span></p>
                    {adLink(s.id, 'once') && (
                      <a href={adLink(s.id, 'once')!} className={btn('primary', 'mt-3 min-h-11 w-full px-4 text-sm')}>
                        <CreditCard className="size-4" aria-hidden />カードで払う<span className="sr-only">（{s.label}・1号ごと {yen(s.once)}）</span>
                      </a>
                    )}
                  </div>

                  <div className="mt-5 rounded-lg bg-sea-deep p-4 text-paper">
                    <p className="text-[13px]">年間契約（年{ANNUAL_TIMES}回掲載）</p>
                    <p className="mt-2"><span className="inline-block whitespace-nowrap rounded-full bg-paper px-2.5 py-0.5 text-[12px] font-medium text-sea-deep">{yen(save)} お得</span></p>
                    <p className="mt-1 font-latin text-3xl font-semibold tabular-nums lining-nums">{yen(s.annual)}<span className="ml-1 font-sans text-sm font-normal text-paper/80">／年{ANNUAL_TIMES}回</span></p>
                    <p className="mt-2 text-[12px] leading-relaxed text-paper/80">1回あたり {yen(s.annual / ANNUAL_TIMES)}<br />1号ごとに{ANNUAL_TIMES}回だと <s>{yen(fourTimes)}</s></p>
                    {adLink(s.id, 'annual') && (
                      <a href={adLink(s.id, 'annual')!} className={btn('light', 'mt-3 min-h-11 w-full px-4 text-sm')}>
                        <CreditCard className="size-4" aria-hidden />カードで払う<span className="sr-only">（{s.label}・年間契約 {yen(s.annual)}）</span>
                      </a>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </ul>

          {/* 4サイズを並べて比べる図 */}
          <Reveal className="mt-14 rounded-xl border border-line bg-paper p-6 sm:p-8">
            <p className="text-sm font-medium">サイズを並べて比べる <span className="ml-2 text-[12px] font-normal text-ink-3">サイズイメージ・A4 誌面</span></p>
            <ul className="mt-6 grid grid-cols-4 gap-3 sm:gap-6">
              {adSizes.map((s) => (
                <li key={s.id} className="text-center">
                  <AdSizeImage w={s.w} h={s.h} label={s.label} className="mx-auto w-full max-w-[150px]" />
                  <p className="mt-2 text-[13px] sm:text-sm">{s.label}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <p className="mt-6 text-sm leading-relaxed text-ink-2">表示しているのは掲載料金（税込）です。広告デザインの制作は、掲載料金とは別にご相談・お見積もりします。</p>
        </Container>
      </section>

      {/* お支払い方法 */}
      <section id="payment" className="scroll-mt-20 py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.8fr]">
          <div>
            <SectionHeading en="Payment" ja="お支払い方法" />
            <Reveal className="mt-6 text-sm leading-relaxed text-ink-2">
              <p>ご相談の前でも後でも、カードでお支払いいただけます。まだ決まっていないことがあれば、先に<Link href={adContact.consult} className="link-line">申し込み・相談フォーム</Link>からご連絡ください。</p>
            </Reveal>
          </div>
          <div>
            <ul className="grid gap-4">
              {[
                { Icon: CreditCard, title: 'クレジットカード', text: adPayment.card },
                { Icon: Landmark, title: '銀行振込', text: adPayment.bank },
                { Icon: ReceiptText, title: '適格請求書（インボイス）', text: adPayment.invoice },
              ].map(({ Icon, title, text }) => (
                <Reveal as="li" key={title} className="flex gap-4 rounded-xl border border-line p-5">
                  <Icon className="mt-0.5 size-5 shrink-0 text-sea" strokeWidth={1.5} aria-hidden />
                  <div><p className="font-medium">{title}</p><p className="mt-1 text-sm leading-relaxed text-ink-2">{text.replace(/^[^：]+：/, '')}</p></div>
                </Reveal>
              ))}
            </ul>
            <Reveal className="mt-8">
              <h3 className="text-sm font-medium">キャンセル・返金について</h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-2">
                {adCancel.map((c) => <li key={c}>{c}</li>)}
              </ul>
              <p className="mt-4 text-[13px] text-ink-3">登録番号 {INVOICE_NUMBER} ／ <Link href="/tokushoho" className="underline">特定商取引法に基づく表記</Link></p>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 掲載のメリット */}
      <section className="py-20 sm:py-28">
        <Container>
          <SectionHeading en="Why Dayori" ja="中島だよりに広告を載せると" />
          <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {adMerits.map((m, i) => (
              <Reveal as="li" key={m.title} delay={(i % 4) * 70} className="bg-paper p-6">
                <p className="font-latin text-sm font-semibold tracking-[.24em] text-sea">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mincho mt-3 text-lg">{m.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{m.text}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      {/* 編集方針 */}
      <section className="bg-charcoal py-20 text-paper sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow text-paper/70">Editorial Policy</p>
            <h2 className="mincho mt-3 text-2xl leading-relaxed sm:text-[28px]">広告と記事は、<br />きちんと分けてつくります。</h2>
          </Reveal>
          <Reveal className="space-y-4 leading-loose text-paper/85">
            <p>中島だよりは、広告を載せていただくかどうかで、編集の方針を変えることはありません。</p>
            <p>スポンサーの皆さまには、誌面への広告掲載というかたちでご協力いただいています。記事の内容や取材先、編集の判断はこれまでどおり編集部が行い、広告主さまが関わる仕組みにはしていません。</p>
          </Reveal>
        </Container>
      </section>

      {/* 掲載までの流れ */}
      <section className="py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <SectionHeading en="Flow" ja="広告掲載までの流れ" />
            <Reveal className="mt-8 rounded-xl bg-sea-soft p-6 text-sm leading-relaxed">
              <p className="font-medium text-charcoal">広告のデザインもご相談ください</p>
              <p className="mt-2 text-ink-2">原稿が手元にない場合は、10bitstudio で広告デザインの制作もお手伝いできます。制作費は掲載料金とは別に、お見積もりします。</p>
            </Reveal>
          </div>
          <ol className="border-t border-charcoal">
            {adFlow.map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 70} className="grid grid-cols-[56px_1fr] gap-4 border-b border-line py-6">
                <span className="font-latin text-3xl font-semibold leading-none text-sea lining-nums">{i + 1}</span>
                <div>
                  <p className="mincho text-lg">{f.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-2">{f.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* よくある質問 */}
      <section className="bg-sand/50 py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.8fr]">
          <SectionHeading en="FAQ" ja="よくある質問" />
          <div className="border-t border-charcoal">
            {adFaq.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                  <span className="mincho text-[17px] leading-relaxed">{f.q}</span>
                  <span className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-current after:transition group-open:after:scale-y-0" aria-hidden />
                </summary>
                <p className="pb-6 leading-loose text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* お問い合わせ */}
      <section className="bg-sea-deep py-20 text-paper sm:py-28">
        <Container className="max-w-3xl text-center">
          <Reveal>
            <p className="eyebrow text-paper/70">Contact</p>
            <h2 className="mincho mt-3 text-[clamp(24px,3.4vw,36px)] leading-relaxed">中島の魅力を、<br className="sm:hidden" />一緒に届けませんか？</h2>
            <p className="mx-auto mt-6 max-w-xl leading-loose text-paper/85">サイズや掲載号、ご予算のことなど、まだ決まっていなくても大丈夫です。申し込み・相談フォームから、お気軽にご連絡ください。内容を確認し、メールでお返事します。</p>
            <div className="mt-10 flex justify-center"><ContactButtons dark /></div>
            <p className="mt-8 text-sm text-paper/75">
              Instagram の DM でもご相談いただけます
              <a href={site.links.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline"><AtSign className="size-3.5" aria-hidden />{site.links.instagramName.replace('@', '')}<span className="sr-only">（新しいタブで開きます）</span></a>
            </p>
          </Reveal>
        </Container>
      </section>

      <Container className="py-10">
        <p className="text-sm text-ink-2"><Link href="/dayori" className="link-line">← 中島だよりのページへ戻る</Link></p>
      </Container>
    </>
  );
}
