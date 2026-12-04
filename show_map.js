// OpenStreetMapを表示
var map = L.map('map').setView([34.69375, 135.5009], 13);
var osm = L.tileLayer('http://tile.openstreetmap.jp/{z}/{x}/{y}.png', {attribution: "<a href='http://osm.org/copyright' target='_blank'>OpenStreetMap</a> contributors"});
osm.addTo(map);

const facilityTypes = [
    { name: 'コンビニ', filePath: './data/json/convenience.json', color: '#1e88e5' },
    { name: '病院', filePath: './data/json/hospital.json', color: '#e53935' },
    { name: 'スーパー', filePath: './data/json/supermarket.json', color: '#1e10e5' }
];

// 施設の種類とマーカー色を地図上に表示する凡例
const legend = L.control({ position: 'bottomright' });
legend.onAdd = function () {
    const container = L.DomUtil.create('div', 'map-legend');
    const title = document.createElement('strong');
    title.textContent = '施設の種類';
    container.append(title);

    facilityTypes.forEach(({ name, color }) => {
        const row = document.createElement('div');
        const marker = document.createElement('span');
        marker.className = 'legend-marker';
        marker.style.backgroundColor = color;
        row.append(marker, document.createTextNode(name));
        container.append(row);
    });
    return container;
};
legend.addTo(map);

// 指定した座標に指定した色のマーカー(円)を作る関数
function createMarker(place, color) {
    const [longitude, latitude] = place.geometry.coordinates;

    const marker = L.circleMarker([latitude, longitude], {
        radius: 8,
        color,
        fillColor: color,
        fillOpacity: 0.8
    }).addTo(map);
    const popup = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = place.properties.name || place.properties.brand || '名称未設定';
    popup.append(name);
    marker.bindPopup(popup);
    return marker;
}

// jsonを読み取ってマーカーを作る関数
async function createMarkersFromJson(filePath, color) {
    return fetch(filePath)
    .then(response => {
        if (!response.ok) {
            throw new Error(`JSONの読み込みに失敗しました: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        return data.features.map(place => createMarker(place, color))
    })
    .catch(error => {
        console.error(`${filePath} の読み込みに失敗しました`, error);
        return [];
    });
}

// テスト用jsonを読み込んでマーカーを作る
Promise.all([
    ...facilityTypes.map(({ filePath, color }) => createMarkersFromJson(filePath, color))
])
