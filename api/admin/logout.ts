import { buildSessionCookie, type ApiRequest, type ApiResponse } from '../_lib/auth';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  res.setHeader?.('Set-Cookie', buildSessionCookie('', 0));
  return res.status(200).json({ ok: true });
}
