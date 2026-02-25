import { API_URL } from "@/api";

export class ProductsService {

    async getProducts() {
        const res = await fetch(`${API_URL}/api/v1/products/`);
        if (!res.ok) {
            const text = await res.text().catch(() => "");
            console.error("ProductsService.getProducts failed:", res.status, text);
            throw new Error("Failed to fetch products");
        }
        const data = await res.json();
        // Client-side blocked product names (no backend changes)
        const blocked = [
            "ceramic mug set 4",
            "electric kettle",
            "electrice kettle",
            "electricekettle",
            "sports socks bundle",
            "sports socks",
            "sportssocksbundle",
        ].map((s) => s.toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9]/g, ""));
        const blockedSet = new Set(blocked);

        // Normalize products for frontend: ensure _id string, numeric price, and image presence
        return (Array.isArray(data) ? data : []).map((p) => {
            let rawId = p?._id ?? p?.id ?? null;
            if (rawId && typeof rawId === 'object') rawId = rawId.$oid ?? rawId['$oid'] ?? null;
            const idStr = rawId ? String(rawId).trim() : '';
            return {
                ...p,
                _id: idStr,
                price: Number(p.price) || 0,
                rating: Number(p.rating) || 0,
                image: p.image || null,
            };
        }).filter((p) => {
            const name = (p?.name || "").toString().toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9]/g, "");
            return !blockedSet.has(name);
        });
    }

    async getFilteredProducts(params) {
        const queryString = new URLSearchParams();
        if (params.search) queryString.append("search", params.search);
        if (params.category) queryString.append("category", params.category);
        if (params.sort_by) queryString.append("sort_by", params.sort_by);
        if (params.page) queryString.append("page", params.page);
        if (params.limit) queryString.append("limit", params.limit);
        if (params.min_price !== undefined) queryString.append("min_price", params.min_price);
        if (params.max_price !== undefined) queryString.append("max_price", params.max_price);

        const res = await fetch(`${API_URL}/api/v1/products/?${queryString.toString()}`);
        if (!res.ok) {
            const text = await res.text().catch(() => "");
            console.error("ProductsService.getFilteredProducts failed:", res.status, text);
            throw new Error("Failed to fetch filtered products");
        }
        const data = await res.json();
        
        // Normalize products in the response
        const products = Array.isArray(data.products) ? data.products : [];
        const normalized = products.map((p) => {
            let rawId = p?._id ?? p?.id ?? null;
            if (rawId && typeof rawId === 'object') rawId = rawId.$oid ?? rawId['$oid'] ?? null;
            const idStr = rawId ? String(rawId).trim() : '';
            return {
                ...p,
                _id: idStr,
                price: Number(p.price) || 0,
                rating: Number(p.rating) || 0,
                image: p.image || null,
            };
        });

        // Apply same client-side blocking as getProducts
        const blocked = [
            "ceramic mug set 4",
            "electric kettle",
            "electrice kettle",
            "electricekettle",
            "sports socks bundle",
            "sports socks",
            "sportssocksbundle",
        ].map((s) => s.toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9]/g, ""));
        const blockedSet = new Set(blocked);

        const filtered = normalized.filter((p) => {
            const name = (p?.name || "").toString().toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9]/g, "");
            return !blockedSet.has(name);
        });

        return {
            products: filtered,
            total: (data.total || 0) - (normalized.length - filtered.length),
            page: data.page || 1,
            pages: data.pages || 1,
        };
    }

    // Fetch all pages from the products endpoint and return a single array (client-side only)
    async fromAll(params = {}) {
        const limit = params.limit || 50;
        let page = 1;
        let all = [];
        while (true) {
            const resp = await this.getFilteredProducts({ ...params, page, limit });
            if (!resp || !Array.isArray(resp.products) || resp.products.length === 0) break;
            all = all.concat(resp.products);
            if (resp.page >= resp.pages) break;
            page += 1;
            // Safety: avoid infinite loops
            if (page > 1000) break;
        }
        return all;
    }

    async getProduct(id) {
        const res = await fetch(`${API_URL}/api/v1/products/${id}/`);
        if (!res.ok) throw new Error("Failed to fetch product");
        return await res.json();
    }
}

export const productsService = new ProductsService();