const requireAdmin = (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token || !req.app.locals.adminSessions.has(token)) {
        return res.status(401).json({ error: 'Admin authentication required' });
    }

    return next();
};

export default requireAdmin;
