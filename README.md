# Honda Map プロトタイプ

## 概要
Python（FastAPI）バックエンド＋Vite+React+TypeScriptフロントエンドの地図可視化モノレポです。

## 起動方法
- `make dev` で frontend/backend 並行起動
- frontend: `npm i && npm run dev`
- backend: `poetry install` または `uv pip install -r requirements.txt` → `uvicorn backend.main:app --reload --port 8000`

## サンプルデータ
- CSV/GPX サンプルは `backend/scripts/` 配下に配置

## 環境変数
- `.env.example` を参照

## 注意
- 外部APIは必ず backend 経由
- タイルキャッシュは規約順守


フロントエンド（Frontend）
主な役割

地図表示（MapLibre GL JS）
visited（訪問済み）エリアのマスク表示
GPS/モック座標による現在地取得・移動
市町村到達判定・API連携
操作ログ表示
主なライブラリ・技術

Vite（開発サーバー/ビルド）
React（UI構築）
TypeScript（型安全な開発）
MapLibre GL JS（地図描画）
Turf.js（ジオメトリ計算・円ポリゴン生成・距離計算）
Dexie（IndexedDBラッパー、visited管理）
主なファイル・機能

src/components/MapView.tsx：地図UI、マスク、GPS/モック、API連携
src/lib/mask.ts：visitedからマスクGeoJSON生成
src/lib/store.ts：visitedエリアの保存・取得
バックエンド（Backend）
主な役割

市町村ポリゴン取得API（Overpass API経由）
モック座標API
visited管理API（必要に応じて）
CORS対応
主なライブラリ・技術

FastAPI（Web APIサーバー）
Uvicorn（ASGIサーバー）
Poetry（依存管理・仮想環境）
httpx（外部APIリクエスト、Overpass/Nominatim）
shapely（ジオメトリ操作）
geopandas（GeoJSON等の地理データ操作）
主なファイル・機能

main.py：FastAPIアプリ/CORS設定/ルーター登録
municipality.py：市町村APIルート
muni_offline.py：Overpass APIで市町村ポリゴン取得
nominatim.py：Nominatimリバースジオコーディング