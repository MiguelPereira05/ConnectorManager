import express from 'express';
import {
    createConnector,
    deleteConnector,
    getAllConnectors,
    getConnectorById,
    updateConnector
} from '../store/connectorsStore.js';
import requireAdmin from '../middleware/requireAdmin.js';

const router = express.Router();

const normalizeTags = (tags) => {
    if (Array.isArray(tags)) {
        return tags
            .map((tag) => `${tag}`.trim())
            .filter(Boolean);
    }

    if (typeof tags === 'string') {
        return tags
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean);
    }

    return [];
};

// GET all connectors
router.get('/', async (_req, res) => {
    try {
        const connectors = await getAllConnectors();
        res.json(connectors);
    } catch (error) {
        res.status(500).json({ error: error.message || 'Failed to load connectors' });
    }
});

// GET single connector by ID
router.get('/:id', async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);

    try {
        const connector = await getConnectorById(id);

        if (!connector) {
            return res.status(404).json({ error: 'Connector not found' });
        }

        res.json(connector);
    } catch (error) {
        res.status(500).json({ error: error.message || 'Failed to load connector' });
    }
});

// POST create new connector
router.post('/', requireAdmin, async (req, res) => {
    const { name, type, description, status, stock, tags } = req.body;
    
    if (!name || !type) {
        return res.status(400).json({ error: 'Name and type are required' });
    }

    try {
        const newConnector = await createConnector({
            name,
            type,
            description: description || '',
            status: status || 'active',
            stock: stock || 0,
            tags: normalizeTags(tags)
        });

        res.status(201).json(newConnector);
    } catch (error) {
        res.status(500).json({ error: error.message || 'Failed to create connector' });
    }
});

// PUT update connector
router.put('/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);

    const { name, type, description, status, stock, tags } = req.body;

    try {
        const updatedConnector = await updateConnector(id, {
            ...(name && { name }),
            ...(type && { type }),
            ...(description !== undefined && { description }),
            ...(status && { status }),
            ...(stock !== undefined && { stock }),
            ...(tags !== undefined && { tags: normalizeTags(tags) })
        });

        if (!updatedConnector) {
            return res.status(404).json({ error: 'Connector not found' });
        }

        res.json(updatedConnector);
    } catch (error) {
        res.status(500).json({ error: error.message || 'Failed to update connector' });
    }
});

// DELETE connector
router.delete('/:id', requireAdmin, async (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    try {
        const deletedConnector = await deleteConnector(id);

        if (!deletedConnector) {
            return res.status(404).json({ error: 'Connector not found' });
        }

        res.json({ message: 'Connector deleted', connector: deletedConnector });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Failed to delete connector' });
    }
});

export default router;
