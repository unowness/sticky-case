// One mesh from many low-poly parts: every triangle keeps its own flat colour, and a sway weight the wind reads.
// Static scenery (ground, rocks, trees, grass) is built once into a few batches, then drawn many times.

import * as THREE from 'three';

const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
const n = new THREE.Vector3(), centre = new THREE.Vector3(), ab = new THREE.Vector3(), ac = new THREE.Vector3();
const la = new THREE.Vector3(), lb = new THREE.Vector3(), lc = new THREE.Vector3();
const white = new THREE.Color(1, 1, 1);

export class Batch {
  constructor() { this.pos = []; this.col = []; this.sway = []; }

  // `colour` is a Color or (normal, centre, local) => Color; `sway` is a number or (localVertex, worldVertex) => number.
  add(geometry, matrix, colour = white, sway = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k += 3) {
      la.fromBufferAttribute(p, k); lb.fromBufferAttribute(p, k + 1); lc.fromBufferAttribute(p, k + 2);
      a.copy(la).applyMatrix4(matrix); b.copy(lb).applyMatrix4(matrix); c.copy(lc).applyMatrix4(matrix);
      n.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a)).normalize();
      centre.copy(a).add(b).add(c).multiplyScalar(1 / 3);
      const col = typeof colour === 'function' ? colour(n, centre, la) : colour;
      for (const [v, l] of [[a, la], [b, lb], [c, lc]]) {
        this.pos.push(v.x, v.y, v.z);
        this.col.push(col.r, col.g, col.b);
        this.sway.push(typeof sway === 'function' ? sway(l, v) : sway);
      }
    }
    if (g !== geometry) g.dispose();
  }

  // A single triangle in world space, for grass and petals.
  tri(x1, y1, z1, x2, y2, z2, x3, y3, z3, col, s1 = 0, s2 = 0, s3 = 0) {
    this.pos.push(x1, y1, z1, x2, y2, z2, x3, y3, z3);
    this.col.push(col.r, col.g, col.b, col.r, col.g, col.b, col.r, col.g, col.b);
    this.sway.push(s1, s2, s3);
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aSway', new THREE.Float32BufferAttribute(this.sway, 1));
    g.computeVertexNormals(); // non-indexed: one normal per face, the low-poly facet
    g.computeBoundingSphere();
    return g;
  }
}
