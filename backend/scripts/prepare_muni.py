"""
国土数値情報（市区町村界）zip/shp/gpkg を読み込み、EPSG:4326へ変換し、簡略化してGeoJSONへ出力するスクリプト

# 使い方
- 国土数値情報のzip/shp/gpkgをダウンロード
- MUNI_DATA_PATHで指定したパスにGeoJSONを出力

# 必要パッケージ
- geopandas, shapely, pyproj

# 例
python prepare_muni.py input.zip output.geojson
"""
import sys
import geopandas as gpd
from shapely.geometry import shape

input_path = sys.argv[1]
output_path = sys.argv[2]

# データ読み込み
gdf = gpd.read_file(input_path)
# CRS変換
if gdf.crs != 'EPSG:4326':
    gdf = gdf.to_crs('EPSG:4326')
# ジオメトリ簡略化
gdf['geometry'] = gdf['geometry'].simplify(0.00001)
# GeoJSON出力
gdf.to_file(output_path, driver='GeoJSON')
print(f"Saved: {output_path}")
