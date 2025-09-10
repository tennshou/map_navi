import React, { useState } from 'react';
import MapView from './components/MapView';

function App() {
  const [radius, setRadius] = useState(100);
  const [maskOn, setMaskOn] = useState(true);
  const [source, setSource] = useState<'gps'|'mock'>('gps');

  return (
    <div>
      <h1>Honda Map Prototype</h1>
      <div style={{marginBottom:8}}>
        <label>半径(m): <input type="number" value={radius} min={1} max={1000} onChange={e=>setRadius(Number(e.target.value))} /></label>
        <label style={{marginLeft:16}}>
          <input type="checkbox" checked={maskOn} onChange={e=>setMaskOn(e.target.checked)} /> 黒マスク ON
        </label>
        <label style={{marginLeft:16}}>
          測位ソース: <select value={source} onChange={e=>setSource(e.target.value as any)}>
            <option value="gps">GPS</option>
            <option value="mock">モック</option>
          </select>
        </label>
      </div>
      <MapView radius={radius} maskOn={maskOn} source={source} />
    </div>
  );
}
export default App;
