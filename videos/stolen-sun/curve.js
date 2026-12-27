// Shape-preserving curve through keys (from the cherry Short).
/** A smooth curve through [T, ...numbers] keys: shape-preserving cubic (no overshoot, no stop at the keys unless two keys agree). */
export function curve(keys) {
  const n = keys.length, dim = keys[0].length - 1, t = keys.map((k) => k[0]), y = Array.from({ length: dim }, (_, d) => keys.map((k) => k[d + 1]));
  for (let i = 1; i < n; i++) if (!(t[i] > t[i - 1])) throw new Error(`curve: key times must rise (${t[i - 1].toFixed(2)} then ${t[i].toFixed(2)})`);
  const m = y.map((v) => { const s = Array.from({ length: n - 1 }, (_, i) => (v[i + 1] - v[i]) / (t[i + 1] - t[i])), o = new Array(n).fill(0); for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; o[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } return o; });
  return (T) => { if (T <= t[0]) return y.map((v) => v[0]); if (T >= t[n - 1]) return y.map((v) => v[n - 1]); let i = 0; while (t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return y.map((v, d) => (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[d][i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[d][i + 1]); };
}

