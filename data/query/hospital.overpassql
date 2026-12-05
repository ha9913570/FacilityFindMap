[out:json];
area["admin_level"="4"]["name"~"^(大阪府|京都府|滋賀県|兵庫県|奈良県)$"]->.searchArea;
(
  nwr(area.searchArea)["amenity"~"hospital|clinic|doctors"];
);
out center tags;
