import shp from 'shpjs';
import {zip} from '@mapbox/shp-write';
import type { FeatureCollection } from 'geojson';

/**
 * Shapefile转GeoJSON
 * @param input .zip/.shp文件(File对象、ArrayBuffer)或网络URL
 * @param options 可选配置(仅网络URL时有效)
 * @returns GeoJSON FeatureCollection
 */
export async function shpToGeoJSON(
  input: File | ArrayBuffer | URL | string,
  options?: { headers?: HeadersInit }
): Promise<FeatureCollection> {
  try {
    let arrayBuffer: ArrayBuffer;

    // 处理不同类型的输入
    if (input instanceof File) {
      // File对象
      arrayBuffer = await input.arrayBuffer();
    } else if (input instanceof ArrayBuffer) {
      // ArrayBuffer
      arrayBuffer = input;
    } else if (input instanceof URL || typeof input === 'string') {
      // 网络URL
      const url = input instanceof URL ? input.href : input;
      const response = await fetch(url, {
        headers: options?.headers,
      });
      if (!response.ok) {
        throw new Error(`网络请求失败: ${response.status} ${response.statusText}`);
      }
      arrayBuffer = await response.arrayBuffer();
    } else {
      throw new Error('不支持的输入类型');
    }

    const geoJSON = await shp(arrayBuffer);
    return geoJSON as FeatureCollection;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Shapefile转GeoJSON失败: ${error.message}`);
    }
    throw error;
  }
}

/**
 * GeoJSON转Shapefile(.zip)
 */
export const geoJSONToShp = zip;