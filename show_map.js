// OpenStreetMapを表示
var map = L.map('map').setView([34.69375, 135.5009], 13);
var osm = L.tileLayer('http://tile.openstreetmap.jp/{z}/{x}/{y}.png', {attribution: "<a href='http://osm.org/copyright' target='_blank'>OpenStreetMap</a> contributors"});
osm.addTo(map);

// 指定した座標に指定した色のマーカー(円)を作る関数
function createMarker(place, color) {
    const latitude = place.location.latitude;
    const longitude = place.location.longitude;

    const marker = L.circleMarker([latitude, longitude], {
        radius: 8,
        color,
        fillColor: color,
        fillOpacity: 0.8
    }).addTo(map);
    const popup = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = place.displayName.text;
    popup.append(name, document.createElement('br'), document.createTextNode(place.formattedAddress));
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
        return data.places.map(place => createMarker(place, color))
    })
    .catch(error => {
        console.error(`${filePath} の読み込みに失敗しました`, error);
        return [];
    });
}

// テスト用jsonを読み込んでマーカーを作る
Promise.all([
    createMarkersFromJson('./data/test/test1.json', '#e53935'),
    createMarkersFromJson('./data/test/test2.json', '#1e88e5')
])
