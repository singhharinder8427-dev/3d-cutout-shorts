// base.js plus a merge that keeps positions, normals and uvs of mixed shapes.
import * as THREE from 'three';
export * from './base.js';
export function merge3(list) { const L = list.map((g) => (g.index ? g.toNonIndexed() : g)), out = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = []; for (const g of L) { const q = g.attributes[k]; if (q) for (let i = 0; i < q.array.length; i++) a.push(q.array[i]); else for (let i = 0; i < g.attributes.position.count * n; i++) a.push(0); } out.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); } return out; }
