import { getSupabaseClient } from '../lib/supabaseClient.js';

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

const normalizeStock = (stock) => {
    const parsedStock = Number.parseInt(stock, 10);
    return Number.isNaN(parsedStock) ? 0 : parsedStock;
};

const formatConnector = (connector) => ({
    ...connector,
    stock: normalizeStock(connector.stock),
    tags: normalizeTags(connector.tags)
});

export const getAllConnectors = async () => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
        .from('connectors')
        .select('id, name, type, description, status, stock, tags')
        .order('id', { ascending: true });

    if (error) {
        throw error;
    }

    return (data ?? []).map(formatConnector);
};

export const getConnectorById = async (id) => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
        .from('connectors')
        .select('id, name, type, description, status, stock, tags')
        .eq('id', id)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return data ? formatConnector(data) : null;
};

export const createConnector = async (payload) => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
        .from('connectors')
        .insert({
            name: payload.name,
            type: payload.type,
            description: payload.description ?? '',
            status: payload.status ?? 'active',
            stock: normalizeStock(payload.stock),
            tags: normalizeTags(payload.tags)
        })
        .select('id, name, type, description, status, stock, tags')
        .single();

    if (error) {
        throw error;
    }

    return formatConnector(data);
};

export const updateConnector = async (id, updates) => {
    const supabase = getSupabaseClient();
    const payload = {
        ...updates,
        ...(updates.stock !== undefined ? { stock: normalizeStock(updates.stock) } : {}),
        ...(updates.tags !== undefined ? { tags: normalizeTags(updates.tags) } : {})
    };

    const { data, error } = await supabase
        .from('connectors')
        .update(payload)
        .eq('id', id)
        .select('id, name, type, description, status, stock, tags')
        .maybeSingle();

    if (error) {
        throw error;
    }

    return data ? formatConnector(data) : null;
};

export const deleteConnector = async (id) => {
    const supabase = getSupabaseClient();
    const connector = await getConnectorById(id);

    if (!connector) {
        return null;
    }

    const { error } = await supabase
        .from('connectors')
        .delete()
        .eq('id', id);

    if (error) {
        throw error;
    }

    return connector;
};
