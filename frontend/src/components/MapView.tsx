import React, { useEffect, useRef } from 'react';
import { distance, point } from '@turf/turf';
import maplibregl from 'maplibre-gl';
import { buffer, point, union } from '@turf/turf';
import { getCurrentPosition, getMockPosition } from '../lib/geo';
import { getVisited, addVisited } from '../lib/store';
import { db } from '../lib/store';
import { getMaskPolygon } from '../lib/mask';

// OSMラスタタイル用スタイル（空スタイル）
const EMPTY_STYLE = {
  version: 8 as 8,
  sources: {},
  layers: []
};

interface Props {
  radius: number;
  maskOn: boolean;
  source: 'gps' | 'mock';
}

const MapView: React.FC<Props> = ({ radius, maskOn, source }) => {
  // Honda本社スポット定義（栃木県芳賀郡）
  const hondaSpot = { lon: 139.9975, lat: 36.4745, radius: 300};
  const [municipality, setMunicipality] = React.useState<string|null>(null);
  // visited初期化
  const clearVisited = async () => {
    await db.table('visited').clear();
    setLogs(l => [
      'visited初期化',
      ...l.slice(0,19)
    ]);
    // マスクレイヤー即時更新（地図ロード済みのみ）
    if (mapRef.current && mapRef.current.isStyleLoaded()) {
      const maskGeojson = getMaskPolygon([]);
      if (mapRef.current.getSource('mask')) {
        (mapRef.current.getSource('mask') as maplibregl.GeoJSONSource).setData(maskGeojson);
      } else {
        mapRef.current.addSource('mask', {
          type: 'geojson',
          data: maskGeojson
        });
        mapRef.current.addLayer({
          id: 'mask-layer',
          type: 'fill',
          source: 'mask',
          paint: {
            'fill-color': '#000',
            'fill-opacity': 0.85
          }
        });
      }
    }
  };
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mockLon, setMockLon] = React.useState(139.7671);
  const [mockLat, setMockLat] = React.useState(35.6812);
  const [currentPos, setCurrentPos] = React.useState<{lon:number,lat:number}|null>(null);
  const [logs, setLogs] = React.useState<string[]>([]);
  const [arrival, setArrival] = React.useState<string|null>(null);
  // visited/maskレイヤー追加・更新
  useEffect(() => {
    if (!mapRef.current) return;
    if (!maskOn) {
      if (mapRef.current.getLayer('mask-layer')) {
        mapRef.current.removeLayer('mask-layer');
      }
      if (mapRef.current.getSource('mask')) {
        mapRef.current.removeSource('mask');
      }
      return;
    }
    if (!mapRef.current.isStyleLoaded()) return;
    getVisited().then(visited => {
      const maskGeojson = getMaskPolygon(visited);
      if (mapRef.current!.getSource('mask')) {
        (mapRef.current!.getSource('mask') as maplibregl.GeoJSONSource).setData(maskGeojson);
      } else {
        mapRef.current!.addSource('mask', {
          type: 'geojson',
          data: maskGeojson
        });
        mapRef.current!.addLayer({
          id: 'mask-layer',
          type: 'fill',
          source: 'mask',
          paint: {
            'fill-color': '#000',
            'fill-opacity': 0.9
          }
        });
      }
    });
  }, [maskOn, currentPos]);
  // 地図初期化
  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = new maplibregl.Map({
        container: 'map',
        style: EMPTY_STYLE,
        center: [139.7671, 35.6812],
        zoom: 15,
      });
      mapRef.current.on('load', () => {
        mapRef.current!.addSource('osm', {
          type: 'raster',
          tiles: [
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
          ],
          tileSize: 256,
          attribution: '© OpenStreetMap contributors'
        });
        mapRef.current!.addLayer({
          id: 'osm-layer',
          type: 'raster',
          source: 'osm'
        });
      });
    }
    // ...existing code...
  }, []);
  // 現在地取得（GPS/モック）
  useEffect(() => {
    let watchId: number | null = null;
    if (source === 'gps') {
      if (navigator.geolocation) {
        watchId = navigator.geolocation.watchPosition(
          async pos => {
            setCurrentPos({lon:pos.coords.longitude,lat:pos.coords.latitude});
            setLogs(l => [
              `GPS: ${pos.coords.longitude.toFixed(5)},${pos.coords.latitude.toFixed(5)}`,
              ...l.slice(0,19)
            ]);
            // Turfで周囲radius[m]の円ポリゴンを生成しvisitedに追加
            const turfCircle = buffer(point([pos.coords.longitude, pos.coords.latitude]), radius, { units: 'meters' });
            await addVisited(turfCircle);
            // 地図移動はボタンで制御
          },
          err => {},
          { enableHighAccuracy: true }
        );
      }
    }
    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [source, radius]);

  // Honda本社到達判定＆市区町村取得
  useEffect(() => {
    if (!currentPos) return;
    const dist = distance(
      point([currentPos.lon, currentPos.lat]),
      point([hondaSpot.lon, hondaSpot.lat]),
      { units: 'meters' }
    );
    if (dist <= hondaSpot.radius) {
      fetch(`http://localhost:8000/municipality?lat=${hondaSpot.lat}&lon=${hondaSpot.lon}`)
        .then(res => res.json())
        .then(async data => {
          setMunicipality(data.city || data.address || JSON.stringify(data));
          setLogs(l => [
            `Honda本社到達: ${data.city || data.address || JSON.stringify(data)}`,
            ...l.slice(0,19)
          ]);
          // geometry抽出（FeatureCollection対応）
          let geom = data.geometry;
          if (!geom && data.features && data.features[0]) {
            geom = data.features[0].geometry;
          }
          console.log('追加geometry:', geom);
          if (geom && (geom.type === 'Polygon' || geom.type === 'MultiPolygon')) {
            await addVisited({ geometry: geom });
            // マスクレイヤー即時更新
            const visited = await getVisited();
            if (mapRef.current && mapRef.current.isStyleLoaded()) {
              const maskGeojson = getMaskPolygon(visited);
              if (mapRef.current.getSource('mask')) {
                (mapRef.current.getSource('mask') as maplibregl.GeoJSONSource).setData(maskGeojson);
              }
            }
          } else {
            setLogs(l => [
              `警告: 町ポリゴンがPolygon/MultiPolygonではありません: ${geom ? geom.type : 'undefined'}。円ポリゴンで代用。`,
              ...l.slice(0,19)
            ]);
            // 円ポリゴンで町界の代用
            const turfCircle = buffer(point([hondaSpot.lon, hondaSpot.lat]), hondaSpot.radius, { units: 'meters' });
            await addVisited(turfCircle);
            // マスクレイヤー即時更新
            const visited = await getVisited();
            if (mapRef.current && mapRef.current.isStyleLoaded()) {
              const maskGeojson = getMaskPolygon(visited);
              if (mapRef.current.getSource('mask')) {
                (mapRef.current.getSource('mask') as maplibregl.GeoJSONSource).setData(maskGeojson);
              }
            }
          }
        });
    } else {
      setMunicipality(null);
    }
  }, [currentPos]);
  // モック座標送信
  const sendMock = async () => {
    await fetch('http://localhost:8000/mock/set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lon: mockLon, lat: mockLat })
    });
    setCurrentPos({lon:mockLon,lat:mockLat});
    // Turfで周囲radius[m]の円ポリゴンを生成しvisitedに追加
    const turfCircle = buffer(point([mockLon, mockLat]), radius, { units: 'meters' });
    await addVisited(turfCircle);
    setLogs(l => [
      `Mock送信: ${mockLon.toFixed(5)},${mockLat.toFixed(5)} 半径${radius}m visited追加`,
      ...l.slice(0,19)
    ]);
    // マスクレイヤー即時更新
    if (mapRef.current) {
      const visited = await getVisited();
      const maskGeojson = getMaskPolygon(visited);
      if (mapRef.current.getSource('mask')) {
        (mapRef.current.getSource('mask') as maplibregl.GeoJSONSource).setData(maskGeojson);
      }
      mapRef.current.flyTo({ center: [mockLon, mockLat], zoom: 17 });
    }
  };
  return (
  <div>
      <div style={{marginBottom:8}}>
        <button onClick={clearVisited} style={{marginRight:8}}>visited初期化</button>
        {source === 'gps' && currentPos && (
          <button onClick={()=>{
            if(mapRef.current && currentPos) {
              mapRef.current.flyTo({center:[currentPos.lon,currentPos.lat],zoom:17});
              setLogs(l => [
                `GPS位置に移動: ${currentPos.lon.toFixed(5)},${currentPos.lat.toFixed(5)}`,
                ...l.slice(0,19)
              ]);
            }
          }}>GPS位置に移動</button>
        )}
      </div>
      {source === 'mock' && (
        <div style={{marginBottom:8}}>
          <label>lon: <input type="number" value={mockLon} step="0.0001" onChange={e=>setMockLon(Number(e.target.value))} /></label>
          <label style={{marginLeft:8}}>lat: <input type="number" value={mockLat} step="0.0001" onChange={e=>setMockLat(Number(e.target.value))} /></label>
          <button style={{marginLeft:8}} onClick={sendMock}>座標送信</button>
        </div>
      )}
      <div id="map" style={{width:'100%',height:'70vh'}} />
      <div style={{marginTop:8,background:'#f8f8f8',padding:8,borderRadius:4}}>
        <div>現在座標: {currentPos ? `${currentPos.lon.toFixed(5)},${currentPos.lat.toFixed(5)}` : '---'}</div>
        <div>到着判定: {arrival ? arrival : '---'}</div>
        <div>操作ログ:</div>
        <ul style={{fontSize:'0.9em',maxHeight:'120px',overflowY:'auto',margin:0,paddingLeft:'1em'}}>
          {logs.map((log,i)=>(<li key={i}>{log}</li>))}
        </ul>
      </div>
    </div>
  );
};
export default MapView;
