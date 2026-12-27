import { API_BASE_URL } from "../config";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function SearchEmployee(keyword: string) {
    const token = localStorage.getItem("jwt");
    const params = new URLSearchParams({ q: keyword });

    const res = await fetch(`${API_BASE_URL}/search_employee/search_employee?${params.toString()}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) {
        let detail = "";
        try {
            const body: unknown = await res.json();
            if (isRecord(body) && typeof body.detail === "string") {
                detail = body.detail;
            } else if (isRecord(body) && Array.isArray(body.detail)) {
                const messages = body.detail
                    .filter(
                        (item): item is Record<string, unknown> =>
                            isRecord(item) && typeof item.msg === "string",
                    )
                    .map((item) => String(item.msg));
                detail = messages.join("; ");
            }
        } catch {
            detail = res.statusText;
        }
        throw new Error(
            detail
                ? `Search failed (${res.status}): ${detail}`
                : `Search failed: ${res.status}`,
        );

    }
    return res.json();
}