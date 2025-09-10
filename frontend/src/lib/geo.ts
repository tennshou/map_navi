// GPS/モック切替・到着判定
export function getCurrentPosition(cb: (pos: {lon:number,lat:number,z?:number}) => void) {
  if (navigator.geolocation) {
    navigator.geolocation.watchPosition(
      pos => cb({lon:pos.coords.longitude,lat:pos.coords.latitude,z:pos.coords.altitude}),
      err => {},
      { enableHighAccuracy: true }
    );
  }
}
export function getMockPosition(cb: (pos: {lon:number,lat:number,z?:number}) => void) {
  // モック座標入力欄やCSV/GPX再生から呼び出し
  // ...実装は後続...
}
export function checkArrival(current: {lon:number,lat:number}, spot: {lon:number,lat:number,radiusM:number}) {
  const dx = current.lon - spot.lon;
  const dy = current.lat - spot.lat;
  const dist = Math.sqrt(dx*dx + dy*dy) * 111000; // rough meter
  return dist <= spot.radiusM;
}
