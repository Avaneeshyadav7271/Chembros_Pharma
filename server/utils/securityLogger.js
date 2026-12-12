export const getClientIp = (req) => {
  if (!req) return 'unknown';
  return req.ip || req.socket?.remoteAddress || 'unknown';
};

export const logSecurityEvent = ({ event, level = 'info', req = null, adminId = null, details = {} }) => {
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_TEST_AUDIT_LOGS !== 'true') {
    return;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    type: 'security_audit',
    event,
    level,
    ip: getClientIp(req),
    method: req?.method || null,
    path: req?.originalUrl || null,
    adminId: adminId ? String(adminId) : req?.admin?._id ? String(req.admin._id) : null,
    details
  };

  const serialized = JSON.stringify(entry);
  if (level === 'warn' || level === 'error') {
    console.warn(serialized);
  } else {
    console.info(serialized);
  }
};
