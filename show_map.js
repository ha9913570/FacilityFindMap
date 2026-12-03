var map = L.map('map').setView([34.69375, 135.5009], 13);
var osm = L.tileLayer('http://tile.openstreetmap.jp/{z}/{x}/{y}.png', {attribution: "<a href='http://osm.org/copyright' target='_blank'>OpenStreetMap</a> contributors"});
osm.addTo(map);
