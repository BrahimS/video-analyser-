const ROUTER_BASE = "https://router.huggingface.co/hf-inference/models";

export function hfToken(): string {
  const token = process.env.HF_TOKEN;
  if (!token) throw new Error("provider_not_configured");
  return token;
}

export function hfModelUrl(model: string): string {
  return `${ROUTER_BASE}/${model}`;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * POST to the HF Inference router. Cold models answer 503 with an
 * `estimated_time` — wait (capped) and retry a bounded number of times.
 */
export async function hfFetch(
  model: string,
  init: RequestInit,
  { retries = 2, maxWaitMs = 30_000 }: { retries?: number; maxWaitMs?: number } = {},
): Promise<Response> {
  const attempt = () =>
    fetch(hfModelUrl(model), {
      ...init,
      headers: { Authorization: `Bearer ${hfToken()}`, ...init.headers },
    });

  let res = await attempt();
  for (let i = 0; i < retries && res.status === 503; i++) {
    const body = (await res.json().catch(() => ({}))) as { estimated_time?: number };
    await sleep(Math.min(maxWaitMs, Math.ceil((body.estimated_time ?? 10) * 1000)));
    res = await attempt();
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 200);
    throw new Error(`hf_${res.status}${detail ? `:${detail}` : ""}`);
  }
  return res;
}
