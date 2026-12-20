export function money(n: number): string {
    const digits = Math.abs(n) < 100 ? 2 : 0;
    return n.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  }
  
  export function percent(n: number): string {
    return `${Math.round(n * 100)}%`;
  }