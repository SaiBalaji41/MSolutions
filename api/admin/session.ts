import { requireAdminSession, type ApiRequest, type ApiResponse } from '../_lib/auth';
import { getPermissionsForRole } from '../_lib/rbac';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const session = requireAdminSession(req, res, 'dashboard:read');
  if (!session) return;

  return res.status(200).json({
    ok: true,
    admin: {
      id: session.sub,
      name: session.name,
      email: session.email,
      role: session.role,
      permissions: getPermissionsForRole(session.role),
    },
  });
}
