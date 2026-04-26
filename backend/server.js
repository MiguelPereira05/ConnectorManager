if (process.env.NODE_ENV !== 'production') {
    try {
        await import('dotenv/config');
    } catch {
        // Ignore missing dotenv in environments that provide vars externally.
    }
}

import app from './app.js';

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
    console.log(`Server is running on http://${HOST}:${PORT}`);
});
