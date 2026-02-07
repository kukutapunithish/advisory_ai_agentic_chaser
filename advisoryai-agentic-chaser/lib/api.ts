const BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5001";

export async function apiGet<T>(path: string): Promise<T> {
    const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`GET ${path} failed`);
    return res.json();
}

export async function apiPost<T>(path: string, body?: any): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : null,
    });
    if (!res.ok) throw new Error(`POST ${path} failed`);
    return res.json();
}
