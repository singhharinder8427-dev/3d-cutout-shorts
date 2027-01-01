// A smooth curve through [T, ...numbers] keys that does not stop at them: the slope at a key is the line from the key before to the key after (cubic Hermite).
export function curve(keys) {
  const n = keys.length, dim = keys[0].length - 1, t = keys.map((k) => k[0]), y = Array.from({ length: dim }, (_, d) => keys.map((k) => k[d + 1]));
  for (let i = 1; i < n; i++) if (!(t[i] > t[i - 1])) throw new Error(`curve: key times must rise (${t[i - 1]} then ${t[i]})`);
  const m = y.map((v) => v.map((_, i) => { if (i === 0 || i === n - 1) return 0; const a = v[i] - v[i - 1], b = v[i + 1] - v[i]; if (Math.abs(a) < 1e-6 || Math.abs(b) < 1e-6) return 0; return (a * b >= 0 ? 0.9 : 0.55) * (v[i + 1] - v[i - 1]) / (t[i + 1] - t[i - 1]); }));
  return (T) => { if (T <= t[0]) return y.map((v) => v[0]); if (T >= t[n - 1]) return y.map((v) => v[n - 1]); let i = 0; while (t[i + 1] < T) i++; const h = t[i + 1] - t[i], u = (T - t[i]) / h, u2 = u * u, u3 = u2 * u; return y.map((v, d) => (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * h * m[d][i] + (3 * u2 - 2 * u3) * v[i + 1] + (u3 - u2) * h * m[d][i + 1]); };
}
