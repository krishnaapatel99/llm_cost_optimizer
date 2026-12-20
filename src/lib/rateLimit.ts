export function createRateLimiter(max: number, windowMs: number) {
    const hits = new Map<string, number[]>();
    return {
      allow(key: string, now: number = Date.now()): boolean {
        if (hits.size > 5000) hits.clear(); // keep memory bounded
        const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
        if (recent.length >= max) {
          hits.set(key, recent);
          return false;
        }
        recent.push(now);
        hits.set(key, recent);
        return true;
      },
    };
  }
  
  export function createDailyCap(maxPerDay: number) {
    let day = "";
    let count = 0;
    return {
      take(now: Date = new Date()): boolean {
        const today = now.toISOString().slice(0, 10);
        if (today !== day) {
          day = today;
          count = 0;
        }
        if (count >= maxPerDay) return false;
        count += 1;
        return true;
      },
    };
  }

  export function windowStart(nowMs: number, windowMs: number): number {
    return Math.floor(nowMs / windowMs) * windowMs;
  }