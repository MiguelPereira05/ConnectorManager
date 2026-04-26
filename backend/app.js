import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connectorsRoutes from './routes/connectors.js';
import adminRoutes from './routes/admin.js';
import { getSupabaseClient, isSupabaseConfigured, supabaseConfigError } from './lib/supabaseClient.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDistPath = path.resolve(__dirname, '../dist');

const clientOrigin = process.env.CLIENT_ORIGIN;

app.locals.adminSessions = new Set();

app.use(cors(clientOrigin ? { origin: clientOrigin } : undefined));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
    if (!isSupabaseConfigured) {
        return res.status(503).json({
            status: 'DEGRADED',
            message: supabaseConfigError,
            database: 'not-configured'
        });
    }

    const supabase = getSupabaseClient();
    const { error } = await supabase
        .from('connectors')
        .select('id', { head: true, count: 'exact' })
        .limit(1);

    if (error) {
        return res.status(503).json({
            status: 'DEGRADED',
            message: 'Server is running but database is not reachable',
            database: 'down'
        });
    }

    res.json({ status: 'OK', message: 'Server and database are running', database: 'up' });
});

app.use('/api/admin', adminRoutes);
app.use('/api/connectors', connectorsRoutes);

app.use('/api', (req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

if (process.env.NODE_ENV === 'production') {
    app.use(express.static(frontendDistPath));

    app.get('*', (_req, res) => {
        res.sendFile(path.join(frontendDistPath, 'index.html'));
    });
} else {
    app.use((req, res) => {
        res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
    });
}

export default app;
