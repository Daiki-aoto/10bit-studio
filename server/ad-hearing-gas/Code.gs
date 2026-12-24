/**
 * 中島だより 広告スポンサー 受付・ヒアリング（Google Apps Script）
 * 2026-12-24 作成。スプレッドシートの「拡張機能 → Apps Script」に、このファイルの中身をそのまま貼る。
 *
 * できること
 *   - サイトの申し込みフォーム → 「応募者一覧」に保存 → 受付メール（ヒアリングシートのURLつき）→ 運営者に通知
 *   - 同じメールアドレスで進行中（掲載完了・キャンセルより前）の申し込みがあれば、同じ行にまとめてメモに追記
 *   - ヒアリングシートの回答 → 同じ行に保存 → 状況を「ヒアリング完了」に → 運営者に通知
 *   - 毎朝、受付から3日たっても回答がない人に、催促メールを1回だけ送る
 *
 * 秘密の情報は持たない。運営者のメールアドレスは、実行しているアカウントから自動で取る（ここには書かない）。
 */

const SITE = 'https://daiki-aoto.github.io/10bit-studio';
const SENDER_NAME = '中島だより 尾藤大起';
const SHEET = '応募者一覧';
const SUMMARY = 'まとめ';
const REMIND_DAYS = 3;

const STATUSES = ['応募受付', 'ヒアリング待ち', 'ヒアリング完了', '見積もり提出', '契約成立', '広告制作中', '掲載完了', 'キャンセル・見送り'];
const CLOSED = ['掲載完了', 'キャンセル・見送り']; // これ以外は「進行中」

/** 列（この順でシートに並ぶ）。key はサイトから届く項目名 */
const COLUMNS = [
  ['id', '受付番号'], ['createdAt', '受付日時'], ['status', '状況'],
  ['shop', '店名・会社・団体名'], ['person', '担当者名'], ['email', 'メールアドレス'], ['tel', '電話番号'],
  ['size', '広告のサイズ'], ['plan', '掲載のしかた'], ['issue', '載せたい号'], ['manuscript', '広告の原稿'],
  ['pay', '支払い方法'], ['invoice', '適格請求書'], ['applyNote', '申し込み時の相談内容'],
  ['hearingAt', 'ヒアリング回答日時'],
  ['address', '所在地'], ['website', 'ホームページ'], ['sns', 'SNS'], ['business', '事業・活動の内容'],
  ['offer', '商品・サービス・活動'], ['origin', '始めたきっかけ'], ['target', '対象としている人'], ['strength', '特徴・強み'], ['praised', 'よく評価される点'],
  ['purpose', '広告を載せる理由'], ['purposeOther', '理由（その他）'], ['audience', '届けたい人'], ['action', '見た人にしてほしいこと'],
  ['message', '一番伝えたいこと'], ['feature', '載せたい商品・サービス・活動'], ['mustInclude', '必ず載せたい情報'],
  ['showContact', '電話番号・住所の掲載'], ['qr', 'QRコードの掲載'], ['materials', '写真・ロゴ・チラシなどの素材'], ['designRef', 'デザインのイメージ・参考'],
  ['designWish', 'デザイン制作'], ['copyWish', '文章の作成も依頼'], ['photoWish', '写真撮影も依頼'], ['provide', '素材を提供できるか'], ['designNote', 'デザインの希望'],
  ['changeEach', '毎号内容を変えたいか'], ['period', '掲載希望期間'], ['billTo', '請求書の宛名'],
  ['other', 'その他・ご質問'],
  ['quote', '見積もり金額'], ['quoteStatus', '見積もり状況'], ['contractAt', '契約日'], ['production', '制作状況'], ['fixedIssue', '掲載号（確定）'],
  ['remindedAt', '催促メール送信日時'], ['memo', 'メモ'], ['token', '（自動）確認用コード'],
];
const COL = Object.fromEntries(COLUMNS.map(([k], i) => [k, i + 1]));
const HEARING_KEYS = ['address', 'website', 'sns', 'business', 'offer', 'origin', 'target', 'strength', 'praised', 'purpose', 'purposeOther', 'audience', 'action',
  'message', 'feature', 'mustInclude', 'showContact', 'qr', 'materials', 'designRef', 'designWish', 'copyWish', 'photoWish', 'provide', 'designNote',
  'size', 'plan', 'issue', 'pay', 'invoice', 'changeEach', 'period', 'billTo', 'other', 'shop', 'person', 'tel'];
const PREFILL_KEYS = ['shop', 'person', 'email', 'tel', 'size', 'plan', 'issue', 'manuscript', 'pay', 'invoice', 'hearingAt'];

/* ================= 最初に1回だけ実行する ================= */
function setup() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET, 0);
  sh.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS.map((c) => c[1])]).setFontWeight('bold').setBackground('#e8efe9');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(4);
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build();
  sh.getRange(2, COL.status, 999, 1).setDataValidation(rule);
  sh.hideColumns(COL.token);
  // 状況ごとの色
  const colors = { 'ヒアリング待ち': '#fff4d6', 'ヒアリング完了': '#dff0ff', '見積もり提出': '#efe6ff', '契約成立': '#ddf5e4', '広告制作中': '#fde7d8', '掲載完了': '#e9e9e9', 'キャンセル・見送り': '#f6dede' };
  const range = sh.getRange(2, 1, 999, COLUMNS.length);
  const letter = columnLetter(COL.status);
  sh.setConditionalFormatRules(Object.entries(colors).map(([s, c]) =>
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(`=$${letter}2="${s}"`).setBackground(c).setRanges([range]).build()));

  let sm = ss.getSheetByName(SUMMARY) || ss.insertSheet(SUMMARY, 1);
  sm.clear();
  sm.getRange(1, 1, 1, 2).setValues([['状況', '件数']]).setFontWeight('bold');
  STATUSES.forEach((s, i) => sm.getRange(i + 2, 1, 1, 2).setValues([[s, `=COUNTIF('${SHEET}'!${letter}:${letter},A${i + 2})`]]));
  sm.getRange(STATUSES.length + 2, 1, 1, 2).setValues([['合計', `=SUM(B2:B${STATUSES.length + 1})`]]).setFontWeight('bold');

  // 毎朝8時の催促チェック（二重に作らない）
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'dailyReminder').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('dailyReminder').timeBased().everyDays(1).atHour(8).create();
}

/* ================= サイトからの受付 ================= */
function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (body.botcheck) return json({ ok: true, id: 'AD-SKIP' }); // スパム（人には見えない欄に入力あり）
    if (body.action === 'apply') return json(handleApply(body));
    if (body.action === 'hearing') return json(handleHearing(body));
    return json({ ok: false, message: 'unknown action' });
  } catch (err) {
    console.error(err);
    return json({ ok: false, message: String(err && err.message || err) });
  }
}

/** ヒアリングシートを開いたとき、申し込み時の内容を返す（受付番号と確認用コードが合うときだけ） */
function doGet(e) {
  const p = e.parameter || {};
  if (p.action !== 'lookup') return json({ ok: true, service: 'nakajima-dayori-ad' });
  const row = findRowById(p.id);
  if (!row || row.values[COL.token - 1] !== p.t) return json({ ok: false, message: 'not found' });
  const data = {};
  PREFILL_KEYS.forEach((k) => (data[k] = String(row.values[COL[k] - 1] || '')));
  return json({ ok: true, data: data });
}

function handleApply(b) {
  const email = clean(b.email, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, message: 'email' };
  if (!clean(b.shop, 200) || !clean(b.person, 100)) return { ok: false, message: 'required' };
  if (tooFast(email)) return { ok: false, message: 'too fast' };

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet();
    const now = new Date();
    const open = findOpenRowByEmail(email);
    if (open) {
      // 進行中の申し込みがある → 同じ行にまとめる（メモに追記）
      const memo = String(open.values[COL.memo - 1] || '');
      const add = `【再申し込み ${fmt(now)}】サイズ:${b.size || '-'}／${b.plan || '-'}／号:${b.issue || '-'}／支払い:${b.pay || '-'}／${clean(b.applyNote, 1000)}`;
      sh.getRange(open.row, COL.memo).setValue((memo ? memo + '\n' : '') + add);
      const id = open.values[COL.id - 1];
      const token = open.values[COL.token - 1];
      const done = !!open.values[COL.hearingAt - 1];
      sendAccept(email, b.person, id, token, done);
      notifyOwner(`【中島だより】広告の再申し込み（${b.shop} 様）${id}`, `同じメールアドレスの進行中の申し込みにまとめました（メモ欄に追記）。\n\n${lines(b)}\n\n${ss().getUrl()}`);
      return { ok: true, id: id, merged: true };
    }
    const id = makeId(now);
    const token = Utilities.getUuid().replace(/-/g, '');
    const rowVals = new Array(COLUMNS.length).fill('');
    const set = (k, v) => (rowVals[COL[k] - 1] = v);
    set('id', id); set('createdAt', now); set('status', '応募受付'); set('token', token);
    ['shop', 'person', 'tel', 'size', 'plan', 'issue', 'manuscript', 'pay', 'invoice', 'applyNote'].forEach((k) => set(k, clean(b[k], 2000)));
    set('email', email);
    sh.appendRow(rowVals);
    const row = sh.getLastRow();
    sendAccept(email, b.person, id, token, false);
    sh.getRange(row, COL.status).setValue('ヒアリング待ち');
    notifyOwner(`【中島だより】広告のお申し込み（${b.shop} 様）${id}`, `${lines(b)}\n\n受付メール（ヒアリングシートのURLつき）を送りました。\n${ss().getUrl()}`);
    return { ok: true, id: id };
  } finally {
    lock.releaseLock();
  }
}

function handleHearing(b) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet();
    const now = new Date();
    let row = b.id ? findRowById(b.id) : null;
    if (row && row.values[COL.token - 1] !== b.t) row = null;
    const email = clean(b.email, 200).toLowerCase();
    if (!row) {
      // 受付番号なし（カードで先に払った方など）→ 同じメールの進行中の行、なければ新しい行
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, message: 'email' };
      if (tooFast(email)) return { ok: false, message: 'too fast' };
      row = findOpenRowByEmail(email);
      if (!row) {
        const vals = new Array(COLUMNS.length).fill('');
        vals[COL.id - 1] = makeId(now); vals[COL.createdAt - 1] = now; vals[COL.status - 1] = 'ヒアリング待ち';
        vals[COL.email - 1] = email; vals[COL.token - 1] = Utilities.getUuid().replace(/-/g, '');
        sh.appendRow(vals);
        row = { row: sh.getLastRow(), values: vals };
      }
    }
    HEARING_KEYS.forEach((k) => {
      const v = Array.isArray(b[k]) ? b[k].join('、') : clean(b[k], 3000);
      if (v !== '') sh.getRange(row.row, COL[k]).setValue(v);
    });
    sh.getRange(row.row, COL.hearingAt).setValue(now);
    const st = row.values[COL.status - 1];
    if (!st || st === '応募受付' || st === 'ヒアリング待ち') sh.getRange(row.row, COL.status).setValue('ヒアリング完了');
    const id = row.values[COL.id - 1];
    const shop = b.shop || row.values[COL.shop - 1];
    notifyOwner(`【中島だより】ヒアリングシートの回答（${shop} 様）${id}`, `ヒアリングシートに回答がありました。スプレッドシートで内容を確認してください。\n\n一番伝えたいこと：${clean(b.message, 500)}\nデザイン制作：${b.designWish || '-'}\nサイズ：${b.size || '-'}／${b.plan || '-'}／支払い：${b.pay || '-'}\n\n${ss().getUrl()}`);
    return { ok: true, id: id };
  } finally {
    lock.releaseLock();
  }
}

/* ================= 毎朝の催促（3日たっても回答がない人に1回だけ） ================= */
function dailyReminder() {
  const sh = sheet();
  const last = sh.getLastRow();
  if (last < 2) return;
  const vals = sh.getRange(2, 1, last - 1, COLUMNS.length).getValues();
  const limit = Date.now() - REMIND_DAYS * 24 * 60 * 60 * 1000;
  vals.forEach((v, i) => {
    if (v[COL.status - 1] !== 'ヒアリング待ち' || v[COL.hearingAt - 1] || v[COL.remindedAt - 1]) return;
    const created = v[COL.createdAt - 1];
    if (!(created instanceof Date) || created.getTime() > limit) return;
    const email = v[COL.email - 1];
    if (!email) return;
    sendMail(email, '【中島だより】ヒアリングシートへのご回答のお願い',
      `${v[COL.person - 1] || ''} 様\n\n先日は、中島だよりの広告スポンサーにお申し込みいただき、ありがとうございました。\n\n広告の内容をご提案するため、ヒアリングシートへのご回答をお願いしております。\nお手すきのときに、以下のURLからご回答ください（5〜10分ほどで終わります）。\n\n【広告スポンサー ヒアリングシート】\n${hearingUrl(v[COL.id - 1], v[COL.token - 1])}\n\nすでにご回答いただいている場合や、ご不明な点がある場合は、このメールにご返信ください。\n\n中島だより\n尾藤大起`);
    sh.getRange(i + 2, COL.remindedAt).setValue(new Date());
  });
}

/* ================= メール ================= */
function sendAccept(email, person, id, token, hearingDone) {
  const body = hearingDone
    ? `${person || ''} 様\n\nこのたびは、中島だよりの広告スポンサーにお申し込みいただき、ありがとうございます。\n（受付番号：${id}）\n\nヒアリングシートへのご回答は、すでにいただいています。内容を確認し、あらためてご連絡します。\n\nご不明な点や直接相談したいことがございましたら、このメールにご返信ください。\n\n今後とも中島だよりをよろしくお願いいたします。\n\n中島だより\n尾藤大起`
    : `${person || ''} 様\n\nこのたびは、中島だよりの広告スポンサーにお申し込みいただき、ありがとうございます。\n（受付番号：${id}）\n\n広告掲載に向けて、事業や活動の内容、広告を通じて伝えたいことなどをお聞きするため、簡単なヒアリングシートをご用意しました。\n\n以下のURLからご回答をお願いいたします（5〜10分ほどで終わります）。\n\n【広告スポンサー ヒアリングシート】\n${hearingUrl(id, token)}\n\nご回答いただいた内容をもとに、広告の方向性やデザイン、掲載内容についてご提案させていただきます。\n\nなお、ご不明な点や直接相談したいことがございましたら、このメールにご返信ください。\n\n今後とも中島だよりをよろしくお願いいたします。\n\n中島だより\n尾藤大起`;
  sendMail(email, '【中島だより】広告スポンサーへのお申し込みありがとうございます', body);
}

function sendMail(to, subject, body) {
  MailApp.sendEmail({ to: to, subject: subject, body: body, name: SENDER_NAME, replyTo: Session.getEffectiveUser().getEmail() });
}
function notifyOwner(subject, body) {
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: subject, body: body, name: 'サイト（中島だより 広告）' });
}

/* ================= 小さな道具 ================= */
function ss() { return SpreadsheetApp.getActive(); }
function sheet() { return ss().getSheetByName(SHEET); }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max || 2000); }
function hearingUrl(id, token) { return `${SITE}/dayori/advertise/hearing/?id=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}`; }
function fmt(d) { return Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy/MM/dd HH:mm'); }
function makeId(d) { return 'AD-' + Utilities.formatDate(d, 'Asia/Tokyo', 'yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000); }
function columnLetter(n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
function lines(b) {
  return [['店名・会社・団体名', b.shop], ['担当者名', b.person], ['メール', b.email], ['電話', b.tel], ['サイズ', b.size], ['掲載のしかた', b.plan], ['載せたい号', b.issue],
    ['原稿', b.manuscript], ['支払い方法', b.pay], ['適格請求書', b.invoice], ['相談内容', b.applyNote]].map(([k, v]) => `${k}：${clean(v, 2000) || '（未入力）'}`).join('\n');
}
/** 同じメールアドレスから1分以内の連続送信を止める */
function tooFast(email) {
  const c = CacheService.getScriptCache();
  const k = 'rate_' + Utilities.base64EncodeWebSafe(email).slice(0, 200);
  if (c.get(k)) return true;
  c.put(k, '1', 60);
  return false;
}
function allRows() {
  const sh = sheet(); const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, COLUMNS.length).getValues().map((v, i) => ({ row: i + 2, values: v }));
}
function findRowById(id) { return id ? allRows().find((r) => r.values[COL.id - 1] === id) || null : null; }
function findOpenRowByEmail(email) {
  const rows = allRows().filter((r) => String(r.values[COL.email - 1]).toLowerCase() === email && CLOSED.indexOf(r.values[COL.status - 1]) < 0);
  return rows.length ? rows[rows.length - 1] : null;
}
