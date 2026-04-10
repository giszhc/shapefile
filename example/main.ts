import {shpToGeoJSON, geoJSONToShp} from '../src/index';
import type {FeatureCollection} from 'geojson';

let currentGeoJSON: FeatureCollection | null = null;
let currentShpBlob: Blob | null = null;

// 示例 GeoJSON 数据
const sampleGeoJSON: FeatureCollection = {
    type: 'FeatureCollection',
    features: [
        {
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [120.5, 30.2]
            },
            properties: {
                name: '测试点1',
                value: 100
            }
        },
        {
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [120.8, 30.5]
            },
            properties: {
                name: '测试点2',
                value: 200
            }
        },
        {
            type: 'Feature',
            geometry: {
                type: 'Polygon',
                coordinates: [[
                    [120.0, 30.0],
                    [121.0, 30.0],
                    [121.0, 31.0],
                    [120.0, 31.0],
                    [120.0, 30.0]
                ]]
            },
            properties: {
                name: '测试区域',
                area: 1000
            }
        }
    ]
};

// Shapefile 转 GeoJSON - 文件上传
document.getElementById('shpInput')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    await convertShpToGeoJSON(file);
});

// Shapefile 转 GeoJSON - 网络URL
document.getElementById('loadUrlBtn')?.addEventListener('click', async () => {
    const urlInput = document.getElementById('urlInput') as HTMLInputElement;
    const url = urlInput.value.trim();

    if (!url) {
        alert('请输入URL地址');
        return;
    }

    try {
        await convertShpToGeoJSON(url);
    } catch (error) {
        console.error(error);
    }
});

// 转换Shapefile为GeoJSON的通用函数
async function convertShpToGeoJSON(input: File | string) {
    const statusEl = document.getElementById('shpStatus');
    const outputEl = document.getElementById('shpOutput');
    const resultEl = document.getElementById('shpResult');
    const statsEl = document.getElementById('shpStats');
    const downloadBtn = document.getElementById('downloadGeoJSON');
    const loadingOverlay = document.getElementById('loadingOverlay');

    try {
        // 显示加载动画
        loadingOverlay!.style.display = 'flex';

        statusEl!.innerHTML = '<div class="status info">正在转换...</div>';
        outputEl!.style.display = 'none';
        statsEl!.style.display = 'none';
        downloadBtn!.setAttribute('disabled', 'true');

        const geojson = await shpToGeoJSON(input);
        currentGeoJSON = geojson;

        // 隐藏加载动画
        loadingOverlay!.style.display = 'none';

        // 显示统计信息
        const featureCount = geojson.features.length;
        const geometryTypes = new Set(geojson.features.map(f => f.geometry.type));
        const primaryType = geometryTypes.size === 1 ? Array.from(geometryTypes)[0] : 'Mixed';

        document.getElementById('featureCount')!.textContent = featureCount.toString();
        document.getElementById('geometryType')!.textContent = primaryType;

        // 显示结果
        resultEl!.textContent = JSON.stringify(geojson, null, 2);
        outputEl!.style.display = 'block';
        statsEl!.style.display = 'grid';
        downloadBtn!.removeAttribute('disabled');

        statusEl!.innerHTML = '<div class="status success">✅ 转换成功！</div>';

    } catch (error) {
        // 隐藏加载动画
        loadingOverlay!.style.display = 'none';
        statusEl!.innerHTML = `<div class="status error">❌ 转换失败: ${(error as Error).message}</div>`;
        console.error(error);
    }
}

// 下载 GeoJSON
document.getElementById('downloadGeoJSON')?.addEventListener('click', () => {
    if (!currentGeoJSON) return;

    const blob = new Blob([JSON.stringify(currentGeoJSON, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'converted.geojson';
    a.click();
    URL.revokeObjectURL(url);
});

// 加载示例数据
document.getElementById('loadSample')?.addEventListener('click', () => {
    currentGeoJSON = sampleGeoJSON;

    const statusEl = document.getElementById('geojsonStatus');
    const outputEl = document.getElementById('geojsonOutput');
    const resultEl = document.getElementById('geojsonResult');
    const statsEl = document.getElementById('geojsonStats');
    const convertBtn = document.getElementById('convertBtn');

    // 显示统计信息
    const featureCount = sampleGeoJSON.features.length;
    const geometryTypes = new Set(sampleGeoJSON.features.map(f => f.geometry.type));
    const primaryType = geometryTypes.size === 1 ? Array.from(geometryTypes)[0] : 'Mixed';

    document.getElementById('geojsonFeatureCount')!.textContent = featureCount.toString();
    document.getElementById('geojsonGeometryType')!.textContent = primaryType;

    // 显示结果
    resultEl!.textContent = JSON.stringify(sampleGeoJSON, null, 2);
    outputEl!.style.display = 'block';
    statsEl!.style.display = 'grid';
    convertBtn!.removeAttribute('disabled');

    statusEl!.innerHTML = '<div class="status success">✅ 示例数据已加载</div>';
});

// GeoJSON 转 Shapefile
document.getElementById('convertBtn')?.addEventListener('click', async () => {
    if (!currentGeoJSON) return;

    const statusEl = document.getElementById('geojsonStatus');
    const downloadBtn = document.getElementById('downloadShp');
    const loadingOverlay = document.getElementById('loadingOverlay');

    try {
        // 显示加载动画
        loadingOverlay!.style.display = 'flex';

        statusEl!.innerHTML = '<div class="status info">正在转换...</div>';
        downloadBtn!.setAttribute('disabled', 'true');

        const zipBlob = await geoJSONToShp(currentGeoJSON, {
            compression: "DEFLATE",
            filename: "output",
            outputType: "blob"
        });
        currentShpBlob = zipBlob;

        // 隐藏加载动画
        loadingOverlay!.style.display = 'none';

        downloadBtn!.removeAttribute('disabled');
        statusEl!.innerHTML = '<div class="status success">✅ 转换成功！点击下载按钮获取 Shapefile</div>';

    } catch (error) {
        // 隐藏加载动画
        loadingOverlay!.style.display = 'none';
        statusEl!.innerHTML = `<div class="status error">❌ 转换失败: ${(error as Error).message}</div>`;
        console.error(error);
    }
});

// 下载 Shapefile
document.getElementById('downloadShp')?.addEventListener('click', () => {
    if (!currentShpBlob) return;

    const url = URL.createObjectURL(currentShpBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'output.zip';
    a.click();
    URL.revokeObjectURL(url);
});
