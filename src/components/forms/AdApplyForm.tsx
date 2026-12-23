'use client';

/**
 * 中島だより 広告掲載の申し込み・相談フォーム（2026-12-23 オーナーと決めた11項目）。
 * 送信は Web3Forms（他のフォームと同じ）。?plan=annual / ?size=eighth などで最初から選んでおける。
 */
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { adSizes, yen } from '@/data/advertising';
import { DEMO_MODE, FORMS_LIVE } from '@/data/site';
import { FormsNotice } from './FormsNotice';
import { rules, validate } from '@/lib/validation';
import { submit } from '@/lib/submit';
import { btn } from '@/components/ui/primitives';
import { ChoiceGroup, ConfirmList, Steps, TextArea, TextField, focusFirstError } from './fields';
import { Done } from './Done';
import { Honeypot } from './Honeypot';

const UNDECIDED = { value: 'undecided', label: 'まだ決めていない' };
const sizeOptions = [...adSizes.map((s) => ({ value: s.id, label: s.label, desc: `1号 ${yen(s.once)}／年間 ${yen(s.annual)}` })), UNDECIDED];
const planOptions = [
  { value: 'once', label: '1号ごと', desc: '載せる号だけ' },
  { value: 'annual', label: '年間契約', desc: '年4回・一括払い' },
  UNDECIDED,
];
const manuscriptOptions = [
  { value: 'own', label: '自分で用意する' },
  { value: 'design', label: 'デザインも頼みたい', desc: '制作費は別にお見積もり' },
  UNDECIDED,
];
const payOptions = [
  { value: 'card', label: 'クレジットカード' },
  { value: 'bank', label: '銀行振込', desc: '請求メールから7日以内' },
  { value: 'consult', label: '相談して決めたい' },
];
const invoiceOptions = [
  { value: 'yes', label: '必要' },
  { value: 'no', label: '不要' },
];
const labelOf = (opts: readonly { value: string; label: string }[], v: string) => opts.find((o) => o.value === v)?.label ?? '';

type Values = { shop: string; person: string; email: string; tel: string; size: string; plan: string; issue: string; manuscript: string; pay: string; invoice: string; details: string };
const empty: Values = { shop: '', person: '', email: '', tel: '', size: '', plan: '', issue: '', manuscript: '', pay: '', invoice: '', details: '' };
const schema = {
  shop: [rules.required('お店・会社・団体の名前'), rules.maxLen('お店・会社・団体の名前', 80)],
  person: [rules.required('ご担当者のお名前'), rules.maxLen('ご担当者のお名前', 50)],
  email: [rules.email],
  tel: [rules.telOptional],
  size: [rules.select('広告のサイズ')],
  plan: [rules.select('掲載のしかた')],
  issue: [rules.maxLen('載せたい号', 50)],
  pay: [rules.select('希望するお支払い方法')],
  details: [rules.maxLen('ご相談・ご質問', 2000)],
};

export function AdApplyForm() {
  if (!FORMS_LIVE) return <FormsNotice topic="広告掲載のお申し込み" />;
  return <Inner />;
}

function Inner() {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [v, setV] = useState<Values>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState('');
  const [doneId, setDoneId] = useState('');
  const [botcheck, setBotcheck] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const plan = q.get('plan'); const size = q.get('size');
    if (plan && planOptions.some((o) => o.value === plan)) setV((s) => ({ ...s, plan }));
    if (size && sizeOptions.some((o) => o.value === size)) setV((s) => ({ ...s, size }));
  }, []);

  const set = (k: keyof Values) => (val: string) => {
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: validate({ ...v, [k]: val }, { [k]: schema[k as keyof typeof schema] })[k] }));
  };
  const onInput = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k)(e.target.value);
  const onBlur = (k: keyof typeof schema) => () => setErrors((e) => ({ ...e, [k]: validate(v, { [k]: schema[k] })[k] }));
  const goTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const rows = {
    'お店・会社・団体の名前': v.shop,
    'ご担当者のお名前': v.person,
    メールアドレス: v.email,
    電話番号: v.tel,
    広告のサイズ: labelOf(sizeOptions, v.size),
    掲載のしかた: labelOf(planOptions, v.plan),
    載せたい号: v.issue,
    広告の原稿: labelOf(manuscriptOptions, v.manuscript),
    希望するお支払い方法: labelOf(payOptions, v.pay),
    '適格請求書（インボイス）': labelOf(invoiceOptions, v.invoice),
    'ご相談・ご質問': v.details,
  };

  const toConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(v, schema);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) { requestAnimationFrame(() => focusFirstError(formRef.current)); return; }
    setStep(1); goTop();
  };
  const send = async () => {
    setSending(true); setSendErr('');
    const res = await submit('ad', { name: `${v.shop}（${v.person}）`, email: v.email, botcheck, rows });
    setSending(false);
    if (!res.ok) { setSendErr(res.message); return; }
    setDoneId(res.id); setStep(2); goTop();
  };

  return (
    <div ref={topRef} className="scroll-mt-24">
      <Steps steps={['入力', '確認', '送信完了']} current={step} />

      {step === 0 && (
        <form ref={formRef} onSubmit={toConfirm} noValidate className="grid gap-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField name="shop" label="お店・会社・団体の名前" hint="個人の方はお名前" required autoComplete="organization" value={v.shop} onChange={onInput('shop')} onBlur={onBlur('shop')} error={errors.shop} placeholder="中島商店" />
            <TextField name="person" label="ご担当者のお名前" required autoComplete="name" value={v.person} onChange={onInput('person')} onBlur={onBlur('person')} error={errors.person} placeholder="中島 花子" />
            <TextField name="email" label="メールアドレス" required type="email" inputMode="email" autoComplete="email" value={v.email} onChange={onInput('email')} onBlur={onBlur('email')} error={errors.email} placeholder="hanako@example.com" />
            <TextField name="tel" label="電話番号" type="tel" inputMode="tel" autoComplete="tel" value={v.tel} onChange={onInput('tel')} onBlur={onBlur('tel')} error={errors.tel} placeholder="089-000-0000" />
          </div>
          <ChoiceGroup name="size" label="広告のサイズ" required value={v.size} onChange={set('size')} options={sizeOptions} columns={2} error={errors.size} />
          <ChoiceGroup name="plan" label="掲載のしかた" required value={v.plan} onChange={set('plan')} options={planOptions} columns={3} error={errors.plan} />
          <TextField name="issue" label="載せたい号" value={v.issue} onChange={onInput('issue')} onBlur={onBlur('issue')} error={errors.issue} placeholder="例）2027 春号" />
          <ChoiceGroup name="manuscript" label="広告の原稿" value={v.manuscript} onChange={set('manuscript')} options={manuscriptOptions} columns={3} />
          <ChoiceGroup name="pay" label="希望するお支払い方法" required value={v.pay} onChange={set('pay')} options={payOptions} columns={3} error={errors.pay} />
          <ChoiceGroup name="invoice" label="適格請求書（インボイス）" value={v.invoice} onChange={set('invoice')} options={invoiceOptions} columns={2} />
          <TextArea name="details" label="ご相談・ご質問" value={v.details} onChange={onInput('details')} onBlur={onBlur('details')} error={errors.details}
            placeholder="ご予算、載せたい内容、ご質問などがあればご記入ください" />
          <Honeypot onChange={setBotcheck} />
          <p className="text-sm text-ink-3">送信いただいた内容は、<Link href="/privacy" className="underline">プライバシーポリシー</Link>にもとづいて取り扱います。フォームの送信だけでは、お申し込みは確定しません。</p>
          <div className="flex justify-end">
            <button type="submit" className={btn('primary', 'w-full sm:w-auto sm:min-w-64')}>入力内容を確認する</button>
          </div>
        </form>
      )}

      {step === 1 && (
        <div className="grid gap-8">
          <ConfirmList rows={Object.entries(rows).map(([label, value]) => ({ label, value }))} />
          {DEMO_MODE && <p className="rounded-md bg-sea-soft px-4 py-3 text-sm">デモのため、送信してもメールは届かず、データも保存されません。</p>}
          {sendErr && <p role="alert" className="text-sm text-danger">{sendErr}</p>}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button type="button" onClick={() => { setStep(0); goTop(); }} className={btn('ghost')}>← 修正する</button>
            <button type="button" onClick={send} disabled={sending} className={btn('primary', 'sm:min-w-64')}>
              {sending ? <><Loader2 className="size-4 animate-spin" />送信しています</> : 'この内容で送信する'}
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <Done id={doneId} title="お申し込み・ご相談を受け付けました" kind="受付番号"
          lines={[
            `${v.person} 様、ありがとうございます。`,
            '内容を確認し、数日以内にメールでご連絡します。',
            v.pay === 'card' ? 'カードでのお支払いは、広告ページの料金表にある「カードで払う」からお手続きいただけます。' : v.pay === 'bank' ? '銀行振込の振込先と請求金額は、ご相談のあとメールでお知らせします。' : 'お支払い方法は、ご相談のときに一緒に決めましょう。',
          ]}
          onReset={() => { setV(empty); setErrors({}); setStep(0); goTop(); }} resetLabel="別の内容で送る">
          <Link href="/dayori/advertise#price" className="text-sm link-line">広告サイズと掲載料金を見る</Link>
        </Done>
      )}
    </div>
  );
}
