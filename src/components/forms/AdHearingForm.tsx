'use client';

/**
 * 中島だより 広告スポンサー ヒアリングシート（2026-12-24 オーナーと決定）
 * - 受付メールのURL（?id=受付番号&t=確認用コード）で開くと、申し込み時の内容を自動で入れる
 * - 7つの段階に分けて1つずつ進む。途中の内容はこの端末（ブラウザ）に一時保存する
 * - 必須：店名・担当者名・メール・事業内容／広告の目的／一番伝えたいこと／デザイン制作／サイズ・掲載のしかた・支払い方法
 * - 送信先は Google Apps Script（server/ad-hearing-gas/Code.gs）。料金はここでは確定しない
 */
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { adSizes, yen } from '@/data/advertising';
import { adApiReady, adLookup, adPost } from '@/lib/adApi';
import { rules, validate } from '@/lib/validation';
import { btn } from '@/components/ui/primitives';
import { Checkbox, ChoiceGroup, ConfirmList, TextArea, TextField, focusFirstError } from './fields';
import { Done } from './Done';
import { Honeypot } from './Honeypot';

/** 選択肢（値＝表示する文字。申し込みフォームから届く文字と同じにして、自動入力が合うようにする） */
const opt = (labels: string[], descs: Record<string, string> = {}) => labels.map((l) => ({ value: l, label: l, desc: descs[l] }));
const PURPOSES = ['地域の人に知ってもらいたい', '新しいお客様・利用者を増やしたい', '商品やサービスを宣伝したい', 'イベントや活動を告知したい', '認知度を高めたい', '地域貢献・中島だよりの活動を応援したい', 'その他'];
const O = {
  showContact: opt(['電話番号と住所を載せる', '電話番号だけ載せる', '住所だけ載せる', '載せない', '相談したい']),
  qr: opt(['載せる', '載せない', '相談したい']),
  materials: opt(['ある', '一部ある', 'ない']),
  designWish: opt(['原稿は自分で用意する', 'デザインを頼みたい', '相談したい'], { デザインを頼みたい: '制作費は掲載料金とは別にお見積もり' }),
  yesNo: opt(['お願いしたい', '必要ない', '相談したい']),
  provide: opt(['提供できる', '一部なら提供できる', '提供できない']),
  size: [...adSizes.map((s) => ({ value: s.label, label: s.label, desc: `1号 ${yen(s.once)}／年間 ${yen(s.annual)}` })), { value: 'まだ決めていない', label: 'まだ決めていない' }],
  plan: opt(['1号ごと', '年間契約', 'まだ決めていない'], { 年間契約: '年4回・一括払い' }),
  changeEach: opt(['毎号変えたい', '同じ内容でよい', 'まだ決めていない']),
  pay: opt(['クレジットカード', '銀行振込', '相談して決めたい']),
  invoice: opt(['必要', '不要']),
};

type V = Record<string, string> & { purpose: string };
const KEYS = ['shop', 'person', 'email', 'tel', 'address', 'website', 'sns', 'business', 'offer', 'origin', 'target', 'strength', 'praised',
  'purpose', 'purposeOther', 'audience', 'action', 'message', 'feature', 'mustInclude', 'showContact', 'qr', 'materials', 'designRef',
  'designWish', 'copyWish', 'photoWish', 'provide', 'designNote', 'size', 'plan', 'issue', 'changeEach', 'period', 'pay', 'billTo', 'invoice', 'other'] as const;
const empty = Object.fromEntries(KEYS.map((k) => [k, ''])) as V;

const LABEL: Record<string, string> = {
  shop: '店名・会社・団体名', person: 'ご担当者のお名前', email: 'メールアドレス', tel: '電話番号', address: '所在地', website: 'ホームページ', sns: 'Instagram・Facebook などの SNS',
  business: '事業・活動の内容', offer: 'どんな商品・サービス・活動を提供していますか', origin: '始めたきっかけ', target: 'どんな方を対象にしていますか', strength: '特徴や強み',
  praised: 'お客様・利用者からよく評価される点', purpose: '広告を載せようと思った理由', purposeOther: '理由（その他）', audience: '特に広告を届けたい人', action: '広告を見た人に、してほしいこと',
  message: '広告で一番伝えたいこと', feature: '載せたい商品・サービス・活動', mustInclude: '必ず載せてほしい情報', showContact: '電話番号・住所の掲載', qr: 'QRコードの掲載',
  materials: '写真・ロゴ・チラシなどの素材', designRef: 'デザインのイメージ・参考資料', designWish: 'デザイン制作', copyWish: '文章の作成も頼みたいか', photoWish: '写真撮影も頼みたいか',
  provide: 'ロゴや写真などの素材を提供できるか', designNote: 'デザインの希望・イメージ', size: '希望する広告のサイズ', plan: '掲載のしかた', issue: '希望する掲載号',
  changeEach: '広告の内容を毎号変えたいか', period: '掲載を希望する期間', pay: '希望するお支払い方法', billTo: '請求書の宛名', invoice: '適格請求書（インボイス）', other: 'その他・ご質問・ご要望',
};

const STEPS = [
  { title: '基本情報', keys: ['shop', 'person', 'email', 'tel', 'address', 'website', 'sns', 'business'] },
  { title: '事業・活動について', keys: ['offer', 'origin', 'target', 'strength', 'praised'] },
  { title: '広告を載せる目的', keys: ['purpose', 'purposeOther', 'audience', 'action'] },
  { title: '広告の内容', keys: ['message', 'feature', 'mustInclude', 'showContact', 'qr', 'materials', 'designRef'] },
  { title: 'デザイン制作について', keys: ['designWish', 'copyWish', 'photoWish', 'provide', 'designNote'] },
  { title: '掲載の希望', keys: ['size', 'plan', 'issue', 'changeEach', 'period', 'pay', 'billTo', 'invoice'] },
  { title: 'その他', keys: ['other'] },
] as const;

const req = (label: string) => [rules.required(label)];
const sel = (label: string) => [rules.select(label)];
const SCHEMA: Record<string, ((v: string) => string)[]> = {
  shop: [...req('店名・会社・団体名'), rules.maxLen('店名・会社・団体名', 80)], person: [...req('ご担当者のお名前'), rules.maxLen('ご担当者のお名前', 50)],
  email: [rules.email], tel: [rules.telOptional], business: [...req('事業・活動の内容'), rules.maxLen('事業・活動の内容', 1000)],
  purpose: sel('広告を載せようと思った理由'), message: [...req('広告で一番伝えたいこと'), rules.maxLen('広告で一番伝えたいこと', 1000)],
  designWish: sel('デザイン制作'), size: sel('希望する広告のサイズ'), plan: sel('掲載のしかた'), pay: sel('希望するお支払い方法'),
};

export function AdHearingForm() {
  if (!adApiReady) {
    return (
      <div className="rounded-xl border border-line bg-sand/40 p-6 leading-relaxed">
        <p className="font-medium">ヒアリングシートは準備中です。</p>
        <p className="mt-2 text-sm text-ink-2">お手数ですが、<Link href="/dayori/advertise/apply" className="link-line">申し込み・相談フォーム</Link>からご連絡ください。</p>
      </div>
    );
  }
  return <Inner />;
}

function Inner() {
  const [step, setStep] = useState(0); // 0〜6 = 入力、7 = 確認、8 = 完了
  const [v, setV] = useState<V>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ids, setIds] = useState<{ id: string; t: string }>({ id: '', t: '' });
  const [loading, setLoading] = useState(true);
  const [answered, setAnswered] = useState(false);
  const [restored, setRestored] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState('');
  const [doneId, setDoneId] = useState('');
  const [botcheck, setBotcheck] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const draftKey = `ad-hearing-${ids.id || 'new'}`;

  // 受付番号から申し込み時の内容を入れる → そのあと、この端末に一時保存した続きを重ねる
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get('id') ?? ''; const t = q.get('t') ?? '';
    setIds({ id, t });
    (async () => {
      let base: V = { ...empty };
      if (id && t) {
        const d = await adLookup(id, t);
        if (d) {
          if (d.hearingAt) setAnswered(true);
          for (const k of KEYS) if (d[k]) base = { ...base, [k]: d[k] };
          if (d.manuscript === 'デザインも頼みたい') base.designWish = 'デザインを頼みたい';
          if (d.manuscript === '自分で用意する') base.designWish = '原稿は自分で用意する';
        }
      }
      try {
        const saved = localStorage.getItem(`ad-hearing-${id || 'new'}`);
        if (saved) { const s = JSON.parse(saved) as { v: V; step: number }; base = { ...base, ...s.v }; setStep(Math.min(s.step ?? 0, 6)); setRestored(true); }
      } catch { /* 読めないときは無視 */ }
      setV(base);
      setLoading(false);
    })();
  }, []);

  // 入力のたびに一時保存（送信が終わったら消す）
  useEffect(() => {
    if (loading || step >= 8) return;
    try { localStorage.setItem(draftKey, JSON.stringify({ v, step: Math.min(step, 6) })); } catch { /* 容量不足などは無視 */ }
  }, [v, step, loading, draftKey]);

  const goTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const set = (k: string) => (val: string) => {
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: validate({ ...v, [k]: val }, { [k]: SCHEMA[k] })[k] ?? '' }));
  };
  const onInput = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k)(e.target.value);
  const onBlur = (k: string) => () => SCHEMA[k] && setErrors((e) => ({ ...e, [k]: validate(v, { [k]: SCHEMA[k] })[k] ?? '' }));
  const purposes = v.purpose ? v.purpose.split('、') : [];
  const togglePurpose = (p: string) => (on: boolean) => set('purpose')((on ? [...purposes, p] : purposes.filter((x) => x !== p)).join('、'));

  const stepErrors = (i: number) => {
    const keys = STEPS[i].keys.filter((k) => SCHEMA[k]);
    return validate(v, Object.fromEntries(keys.map((k) => [k, SCHEMA[k]]))) as Record<string, string>;
  };
  const next = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = stepErrors(step);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) { requestAnimationFrame(() => focusFirstError(formRef.current)); return; }
    setStep(step + 1); goTop();
  };
  const send = async () => {
    // 念のため全段階を確認（必須の抜けがあれば、その段階へ戻る）
    for (let i = 0; i < STEPS.length; i++) {
      const errs = stepErrors(i);
      if (Object.values(errs).some(Boolean)) { setErrors(errs); setStep(i); goTop(); return; }
    }
    setSending(true); setSendErr('');
    const r = await adPost('hearing', { ...v, purpose: purposes, email: v.email.trim(), id: ids.id, t: ids.t, botcheck });
    setSending(false);
    if (!r.ok) { setSendErr('送信できませんでした。時間をおいてもう一度お試しいただくか、受付メールにご返信ください。'); return; }
    try { localStorage.removeItem(draftKey); } catch { /* 無視 */ }
    setDoneId(r.id); setStep(8); goTop();
  };

  if (loading) return <p className="flex items-center gap-2 text-ink-2"><Loader2 className="size-4 animate-spin" />読み込んでいます</p>;

  const tf = (k: string, extra: Partial<React.ComponentProps<typeof TextField>> = {}) => (
    <TextField name={k} label={LABEL[k]} required={!!SCHEMA[k]?.length && k !== 'tel'} value={v[k]} onChange={onInput(k)} onBlur={onBlur(k)} error={errors[k]} {...extra} />
  );
  const ta = (k: string, placeholder?: string) => (
    <TextArea name={k} label={LABEL[k]} required={!!SCHEMA[k]?.length} value={v[k]} onChange={onInput(k)} onBlur={onBlur(k)} error={errors[k]} placeholder={placeholder} rows={3} />
  );
  const cg = (k: keyof typeof O | string, options: { value: string; label: string; desc?: string }[], columns: 2 | 3 = 2) => (
    <ChoiceGroup name={k} label={LABEL[k]} required={!!SCHEMA[k]?.length} value={v[k]} onChange={set(k)} options={options} columns={columns} error={errors[k]} />
  );

  return (
    <div ref={topRef} className="scroll-mt-24">
      {step <= 7 && (
        <div className="mb-8">
          <div className="flex items-baseline justify-between text-sm">
            <p className="font-medium">{step <= 6 ? `${step + 1}. ${STEPS[step].title}` : '入力内容の確認'}</p>
            <p className="text-ink-2">{Math.min(step + 1, 7)} ／ 7</p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden><div className="h-full rounded-full bg-sea-deep transition-all" style={{ width: `${(Math.min(step + 1, 8) / 8) * 100}%` }} /></div>
        </div>
      )}

      {step === 0 && (
        <div className="mb-8 space-y-3 rounded-xl bg-sea-soft/70 p-5 text-sm leading-relaxed">
          <p>5〜10分ほどで終わります。<span className="font-medium">「必須」の項目だけ</span>答えていただければ大丈夫です。わからないところは空欄のままで構いません。</p>
          <p>入力した内容は、この端末に一時的に保存されます。途中でやめても、同じ端末でこのページを開けば続きから入力できます。</p>
          <p className="text-ink-2">いただいた内容は、Google のサービスに保存して管理し、広告の掲載・制作のためだけに使います（<Link href="/privacy" className="underline">プライバシーポリシー</Link>）。料金は、内容を確認したうえで、あらためてご提示します。</p>
          {answered && <p className="font-medium text-sea-deep">このヒアリングシートには、すでにご回答いただいています。内容を直して、もう一度送ることもできます。</p>}
          {restored && !answered && <p className="font-medium text-sea-deep">前回の続きから表示しています。</p>}
        </div>
      )}

      {step <= 6 && (
        <form ref={formRef} onSubmit={next} noValidate className="grid gap-7">
          {step === 0 && <>
            <div className="grid gap-6 sm:grid-cols-2">
              {tf('shop', { autoComplete: 'organization', hint: '個人の方はお名前' })}
              {tf('person', { autoComplete: 'name' })}
              {tf('email', { type: 'email', inputMode: 'email', autoComplete: 'email', readOnly: !!ids.id && !!v.email, hint: ids.id && v.email ? 'お申し込み時のメールアドレスです' : undefined })}
              {tf('tel', { type: 'tel', inputMode: 'tel', autoComplete: 'tel' })}
            </div>
            {tf('address', { autoComplete: 'street-address', placeholder: '例）松山市中島大浦〇〇' })}
            <div className="grid gap-6 sm:grid-cols-2">
              {tf('website', { type: 'url', inputMode: 'url', placeholder: 'https://' })}
              {tf('sns', { placeholder: '例）Instagram @〇〇' })}
            </div>
            {ta('business', '例）中島で、みかん農園とジュースの販売をしています')}
          </>}

          {step === 1 && <>
            <p className="text-sm text-ink-2">すべて任意です。広告の文章を考えるときの参考にします。</p>
            {ta('offer')}{ta('origin')}{ta('target')}{ta('strength')}{ta('praised')}
          </>}

          {step === 2 && <>
            <fieldset>
              <legend className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">{LABEL.purpose}<span className="shrink-0 whitespace-nowrap rounded-sm bg-sea-deep px-1.5 text-[11px] leading-5 text-paper">必須</span><span className="whitespace-nowrap text-[12px] font-normal text-ink-2">いくつでも選べます</span></legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {PURPOSES.map((p) => <Checkbox key={p} name={`purpose-${p}`} label={p} checked={purposes.includes(p)} onChange={togglePurpose(p)} />)}
              </div>
              {errors.purpose && <p className="mt-2 text-sm text-danger" role="alert">{errors.purpose}</p>}
            </fieldset>
            {purposes.includes('その他') && tf('purposeOther')}
            {ta('audience', '例）島に住む子育て世代の方')}
            {ta('action', '例）お店に来てほしい、電話で予約してほしい')}
          </>}

          {step === 3 && <>
            {ta('message', '例）新しくランチを始めました')}
            {ta('feature')}
            {ta('mustInclude', '例）営業時間、定休日、地図')}
            {cg('showContact', O.showContact, 3)}
            {cg('qr', O.qr, 3)}
            {cg('materials', O.materials, 3)}
            {ta('designRef', '参考にしたい広告やチラシ、色の好みなど')}
          </>}

          {step === 4 && <>
            {cg('designWish', O.designWish, 3)}
            {cg('copyWish', O.yesNo, 3)}
            {cg('photoWish', O.yesNo, 3)}
            {cg('provide', O.provide, 3)}
            {ta('designNote')}
          </>}

          {step === 5 && <>
            <p className="text-sm text-ink-2">料金は<Link href="/dayori/advertise#price" className="link-line">広告サイズと掲載料金</Link>でご覧いただけます（税込）。最終的な金額は、内容を確認したうえでご提示します。</p>
            {cg('size', O.size)}
            {cg('plan', O.plan, 3)}
            {tf('issue', { placeholder: '例）2027 春号' })}
            {cg('changeEach', O.changeEach, 3)}
            {tf('period', { placeholder: '例）2027年の1年間' })}
            {cg('pay', O.pay, 3)}
            {tf('billTo', { placeholder: '例）株式会社〇〇 御中' })}
            {cg('invoice', O.invoice)}
          </>}

          {step === 6 && <>
            {ta('other')}
          </>}

          <Honeypot onChange={setBotcheck} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {step > 0 ? <button type="button" onClick={() => { setStep(step - 1); goTop(); }} className={btn('ghost')}>← 戻る</button> : <span />}
            <button type="submit" className={btn('primary', 'sm:min-w-56')}>{step === 6 ? '入力内容を確認する' : '次へ'}</button>
          </div>
        </form>
      )}

      {step === 7 && (
        <div className="grid gap-8">
          <ConfirmList rows={KEYS.filter((k) => k !== 'purposeOther' || purposes.includes('その他')).map((k) => ({ label: LABEL[k], value: v[k] }))} />
          {sendErr && <p role="alert" className="text-sm text-danger">{sendErr}</p>}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button type="button" onClick={() => { setStep(6); goTop(); }} className={btn('ghost')}>← 戻る</button>
            <button type="button" onClick={send} disabled={sending} className={btn('primary', 'sm:min-w-64')}>
              {sending ? <><Loader2 className="size-4 animate-spin" />送信しています</> : 'この内容で送信する'}
            </button>
          </div>
        </div>
      )}

      {step === 8 && (
        <Done id={doneId} title="ご回答ありがとうございました" kind="受付番号"
          lines={['いただいた内容をもとに、広告の方向性やデザイン、掲載内容についてご提案します。', '数日以内に、メールでご連絡します。']} />
      )}
    </div>
  );
}
