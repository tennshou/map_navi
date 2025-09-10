# backend

## 起動方法
```
poetry install
uvicorn backend.main:app --reload --port 8000
```

## 機能
- FastAPI によるAPI提供
- Nominatim逆ジオプロキシ
- 市区町村ポリゴン照会（オンライン/オフライン）
- モック座標ストリーム

## 環境変数
- `.env.example` を参照

## サンプルデータ
- 国土数値情報zipは `scripts/prepare_muni.py` 参照
- CSV/GPXは `scripts/replay_gpx.py` で再生
