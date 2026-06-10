const { verifyToken } = require('../lib/jwt');
const supabase = require('../lib/supabase');

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Missing authorization token' });
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

async function requireAdmin(req, res, next) {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', req.user.sub)
      .maybeSingle();

    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    if (user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Bạn không có quyền truy cập chức năng quản trị' });
    }

    req.currentUser = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { requireAuth, requireAdmin };
