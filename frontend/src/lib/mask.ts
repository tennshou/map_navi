import { polygon, union } from '@turf/turf';

export function getMaskPolygon(visited: any[]) {
  // 世界外環（EPSG:4326）
  const outerRing = [[-180, -90], [180, -90], [180, 90], [-180, 90], [-180, -90]];

  // visited を順に union して1つのポリゴンにまとめる
  let unioned: any = null;
  visited.forEach(v => {
    const geom = v.geojson?.geometry || v.geometry || v;
    if (!geom) return;
    if (unioned === null) {
      unioned = { type: 'Feature', geometry: geom, properties: {} };
    } else {
      try {
        unioned = union(unioned, { type: 'Feature', geometry: geom, properties: {} });
      } catch (e) {
        console.warn('union failed for geometry:', geom, e);
      }
    }
  });

  // outerRing だけ（visited が空）なら全体を黒マスク
  if (!unioned) {
    return {
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [outerRing] },
      properties: {}
    };
  }

  // union したポリゴンを holes として埋め込む
  // union の結果が Polygon の場合と MultiPolygon の場合に分ける
  let holes: number[][][] = [];
  if (unioned.geometry.type === 'Polygon') {
    holes.push(unioned.geometry.coordinates[0]);
  } else if (unioned.geometry.type === 'MultiPolygon') {
    unioned.geometry.coordinates.forEach((poly: any) => holes.push(poly[0]));
  }

  return {
    type: 'Feature',
    geometry: { type: 'Polygon', coordinates: [outerRing, ...holes] },
    properties: {}
  };
}
