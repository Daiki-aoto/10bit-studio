/**
 * 中島だより 広告の受付・ヒアリング（Google Apps Script）とのやりとり。
 * text/plain で送ると、ブラウザの事前確認（CORS）なしで Apps Script に届く。
 */
import { AD_GAS_URL } from '@/data/advertising';

export const adApiReady = AD_GAS_URL !== '';

export type AdApiResult = { ok: true; id: string; merged?: boolean } | { ok: false; message: string };

export async function adPost(action: 'apply' | 'hearing', data: Record<string, unknown>): Promise<AdApiResult> {
  try {
    const res = await fetch(AD_GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...data }),
    });
    const j = (await res.json()) as AdApiResult;
    return j && typeof j === 'object' ? j : { ok: false, message: 'bad response' };
  } catch (e) {
    return { ok: false, message: String(e) };
  }
}

/** ヒアリングシート用：受付番号と確認用コードから、申し込み時の内容を取る */
export async function adLookup(id: string, t: string): Promise<Record<string, string> | null> {
  try {
    const res = await fetch(`${AD_GAS_URL}?action=lookup&id=${encodeURIComponent(id)}&t=${encodeURIComponent(t)}`);
    const j = (await res.json()) as { ok: boolean; data?: Record<string, string> };
    return j.ok && j.data ? j.data : null;
  } catch {
    return null;
  }
}
