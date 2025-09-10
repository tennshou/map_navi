// Dexieによるvisited/設定値保存
import Dexie from 'dexie';
export const db = new Dexie('honda-map-db');
db.version(1).stores({ visited: '++id,geojson' });
export async function getVisited() {
  return await db.table('visited').toArray();
}
export async function addVisited(geojson: any) {
  await db.table('visited').add({ geojson });
}
