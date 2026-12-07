function initializeMap() {
    const map = L.map('map').setView([34.69375, 135.5009], 13);
    const osm = L.tileLayer('http://tile.openstreetmap.jp/{z}/{x}/{y}.png', {
        attribution: "<a href='http://osm.org/copyright' target='_blank'>OpenStreetMap</a> contributors"
    });
    osm.addTo(map);

    let markerRadiusMeters = 100;
    const markers = new Set();
    const facilityLayers = [];
    const facilityTypes = [
        { name: 'コンビニ', filePath: './data/json/convenience.json', color: '#00a000' },
        { name: '病院', filePath: './data/json/hospital.json', color: '#ff2070' },
        { name: 'スーパー', filePath: './data/json/supermarket.json', color: '#0080ff' }
    ];

    // マーカーサイズのラベルを更新する
    function changeMarkerSize(radiusMeters, radiusLabel) {
        markerRadiusMeters = Number(radiusMeters);
        markers.forEach(marker => marker.setRadius(markerRadiusMeters));
        radiusLabel.textContent = `${markerRadiusMeters} m`;
    }

    // マーカーの大きさをメートル単位で変更するスライダーを地図に追加する
    function addMarkerSizeControl() {
        const markerSizeControl = L.control({ position: 'topright' });
        markerSizeControl.onAdd = function () {
            const container = L.DomUtil.create('div', 'marker-size-control');
            const title = L.DomUtil.create('label', 'marker-size-title', container);
            title.textContent = 'マーカーサイズ';

            const radiusLabel = L.DomUtil.create('output', 'marker-size-value', container);
            radiusLabel.textContent = `${markerRadiusMeters} m`;

            const slider = L.DomUtil.create('input', 'marker-size-slider', container);
            slider.type = 'range';
            slider.min = '25';
            slider.max = '750';
            slider.step = '25';
            slider.value = String(markerRadiusMeters);
            slider.setAttribute('aria-label', 'マーカーの半径（メートル）');

            L.DomEvent.disableClickPropagation(container);
            L.DomEvent.on(slider, 'input', event => changeMarkerSize(event.target.value, radiusLabel));
            return container;
        };
        markerSizeControl.addTo(map);
    }

    // 施設の種類とマーカー色を表示する凡例を追加する
    function addLegend() {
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
    }

    // 座標と色をもとにマーカーを作成する
    function createMarker(place, color) {
        const [longitude, latitude] = place.geometry.coordinates;
        const marker = L.circle([latitude, longitude], {
            radius: markerRadiusMeters,
            color,
            fillColor: color,
            fillOpacity: 0.5
        });

        const popup = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = place.properties.name || place.properties.brand || '名称未設定';
        popup.append(name);
        marker.bindPopup(popup);
        marker.addTo(map);
        markers.add(marker);
        return marker;
    }

    // 現在の地図表示範囲に含まれる施設だけマーカーとして表示する
    function updateVisibleMarkers() {
        const bounds = map.getBounds();

        facilityLayers.forEach(({ places, color, visibleMarkers }) => {
            places.forEach((place, index) => {
                const [longitude, latitude] = place.geometry.coordinates;
                const isVisible = bounds.contains([latitude, longitude]);
                const marker = visibleMarkers.get(index);

                if (isVisible && !marker) {
                    visibleMarkers.set(index, createMarker(place, color));
                } else if (!isVisible && marker) {
                    map.removeLayer(marker);
                    markers.delete(marker);
                    visibleMarkers.delete(index);
                }
            });
        });
    }

    // JSONを読み込んで施設データを保持し、表示範囲内のマーカーを更新する
    async function loadPlaces(filePath, color) {
        try {
            const response = await fetch(filePath);
            if (!response.ok) {
                throw new Error(`JSONの読み込みに失敗しました: ${response.status}`);
            }
            const data = await response.json();
            facilityLayers.push({
                places: data.features,
                color,
                visibleMarkers: new Map()
            });
            updateVisibleMarkers();
        } catch (error) {
            console.error(`${filePath} の読み込みに失敗しました`, error);
        }
    }

    addMarkerSizeControl();
    addLegend();
    map.on('moveend', updateVisibleMarkers);
    facilityTypes.forEach(({ filePath, color }) => loadPlaces(filePath, color));
}

initializeMap();
