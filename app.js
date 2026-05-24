// THE K-LINE WEATHER SERVICE
// Stockwell, London to Mathew Street, Liverpool.
// Approximate sacred geometry. Do not use for navigation.

const STOCKWELL = { lat: 51.4725, lon: -0.1222, name: "TRANCENTRAL / STOCKWELL" };
const MATHEW = { lat: 53.4061, lon: -2.9876, name: "MATHEW STREET / LIVERPOOL" };

const conditionEl = document.getElementById("condition");
const revelationEl = document.getElementById("revelation");
const meterFill = document.getElementById("meterFill");
const distanceEl = document.getElementById("distance");
const nearestEl = document.getElementById("nearest");
const bearingEl = document.getElementById("bearing");
const pressureEl = document.getElementById("pressure");
const forecastText = document.getElementById("forecastText");
const alertsEl = document.getElementById("alerts");
const oracleText = document.getElementById("oracleText");
const statusEl = document.getElementById("status");

document.getElementById("locateBtn").addEventListener("click", () => {
  if (!navigator.geolocation) {
    statusEl.textContent = "GPS NOT AVAILABLE";
    return;
  }
  statusEl.textContent = "ACQUIRING SIGNAL";
  navigator.geolocation.getCurrentPosition(
    pos => calculate(pos.coords.latitude, pos.coords.longitude),
    err => {
      statusEl.textContent = "SIGNAL REFUSED";
      forecastText.textContent = "iPhone note: location requires HTTPS. GitHub Pages is perfect. Local files are not.";
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 }
  );
});

document.getElementById("manualBtn").addEventListener("click", () => {
  const lat = parseFloat(document.getElementById("latInput").value);
  const lon = parseFloat(document.getElementById("lonInput").value);
  if (Number.isFinite(lat) && Number.isFinite(lon)) calculate(lat, lon);
  else statusEl.textContent = "ENTER VALID COORDINATES";
});

function calculate(lat, lon) {
  const nearest = nearestPointOnSegment({lat, lon}, STOCKWELL, MATHEW);
  const distanceKm = haversine({lat, lon}, nearest);
  const miles = distanceKm * 0.621371;
  const bearing = bearingTo({lat, lon}, nearest);
  const progress = nearest.t;
  const revelation = revelationChance(miles, bearing, lat, lon);
  const pressure = pressureLabel(miles, progress);
  const condition = conditionLabel(miles, revelation, progress);

  statusEl.textContent = "TRANSMISSION RECEIVED";
  conditionEl.textContent = condition;
  revelationEl.textContent = `${revelation}%`;
  meterFill.style.width = `${revelation}%`;
  distanceEl.textContent = miles < 0.1 ? `${Math.round(miles*5280)} ft` : `${miles.toFixed(2)} miles`;
  nearestEl.textContent = nearestPlaceName(progress);
  bearingEl.textContent = miles < 0.03 ? "ON THE LINE" : `${Math.round(bearing)}°`;
  pressureEl.textContent = pressure;

  forecastText.textContent = makeForecast(miles, revelation, progress, bearing);
  alertsEl.innerHTML = "";
  makeAlerts(miles, revelation, progress).forEach(a => {
    const li = document.createElement("li");
    li.textContent = a;
    alertsEl.appendChild(li);
  });
  oracleText.textContent = oracle(miles, revelation, progress);
}

function conditionLabel(miles, revelation, t) {
  if (miles <= 0.023) return "DIRECT ALIGNMENT";
  if (miles <= 0.23) return "HEAVY K-LINE";
  if (miles <= 2.3) return "CONE FRONT";
  if (revelation > 77) return "UNMAPPING LIKELY";
  if (t < 0.12) return "SOUTHERN STATIC";
  if (t > 0.88) return "MERSEY HUM";
  if (miles > 23) return "LOW SIGNAL";
  return "LIGHT ALIGNMENT";
}

function pressureLabel(miles, t) {
  if (miles <= 2.3) return "VERY HIGH";
  if (miles <= 5) return "RISING";
  if (miles <= 23) return "UNSETTLED";
  if (t > 0.46 && t < 0.60) return "MIDLANDS HUM";
  return "DISTANT";
}

function nearestPlaceName(t) {
  if (t < .08) return "STOCKWELL APPROACH";
  if (t < .20) return "LONDON OUTER RING";
  if (t < .38) return "WATLING STREET WEATHER";
  if (t < .62) return "MIDLANDS KORRIDOR";
  if (t < .78) return "NORTH-WEST DRIFT";
  if (t < .93) return "MERSEY APPROACH";
  return "MATHEW STREET FIELD";
}

function makeForecast(miles, rev, t, bearing) {
  if (miles <= 0.023) return "You are standing inside a concentrated band of ancient techno pressure. Expect orange glare, map fatigue and sudden certainty.";
  if (miles <= 2.3) return "Conditions are favourable for CALM DOWN activity. Visibility is normal, but the territory may begin rejecting the map.";
  if (miles <= 5) return "A cone front is passing close by. Occasional bursts of alignment may be felt through lay-bys, village halls and municipal signage.";
  if (miles <= 23) return `Unsettled psychogeographical weather. Follow bearing ${Math.round(bearing)}° for increased signal and possible mild revelation.`;
  if (t > .45 && t < .62) return "The Midlands hum is present but partially obscured. Watch for pylons, wet roads and unlikely coincidences.";
  return "Signal is distant. Conditions remain calm, with scattered anomalies and a low but non-zero chance of symbolic traffic furniture.";
}

function makeAlerts(miles, rev, t) {
  const alerts = [];
  if (miles <= 2.3) alerts.push("CALM DOWN PERFORMANCE WINDOW OPEN: you are within 2.3 miles of THE K-LINE.");
  if (rev >= 80) alerts.push("REVELATION WATCH: keep both hands free and avoid trusting printed maps.");
  if (t > .45 && t < .62) alerts.push("MIDLANDS ADVISORY: expect pylon pressure and service-station mirages.");
  if (t > .9) alerts.push("MERSEY HUM WARNING: Liverpool signal bleed possible.");
  if (t < .1) alerts.push("TRANCENTRAL STATIC: Stockwell resonance detected.");
  if (!alerts.length) alerts.push("No severe warnings. Remain aligned where possible.");
  return alerts;
}

function oracle(miles, rev, t) {
  const lines = [
    "The line does not move. You do.",
    "A road is only a river that forgot how to shine.",
    "Today’s forecast: orange pressure over old Albion.",
    "Do not ask whether you are lost. Ask whether the map has earned your trust.",
    "The nearest point is never merely nearest. It is waiting.",
    "Somewhere between Stockwell and Mathew Street, the weather is listening.",
    "Remain still for 23 seconds. Let the bearing find you."
  ];
  const seed = Math.floor((miles * 100 + rev + t * 1000)) % lines.length;
  return lines[seed];
}

function revelationChance(miles, bearing, lat, lon) {
  let score = 100 - Math.min(100, miles * 8);
  score += Math.sin((lat + lon) * 23) * 12;
  score += Math.cos(bearing * Math.PI / 180 * 2.3) * 8;
  return Math.max(1, Math.min(99, Math.round(score)));
}

// Geometry helpers: project lat/lon to a local plane, find nearest point, convert back.
function nearestPointOnSegment(p, a, b) {
  const lat0 = (a.lat + b.lat + p.lat) / 3 * Math.PI/180;
  const ax = a.lon * Math.cos(lat0), ay = a.lat;
  const bx = b.lon * Math.cos(lat0), by = b.lat;
  const px = p.lon * Math.cos(lat0), py = p.lat;
  const abx = bx - ax, aby = by - ay;
  const apx = px - ax, apy = py - ay;
  let t = (apx*abx + apy*aby) / (abx*abx + aby*aby);
  t = Math.max(0, Math.min(1, t));
  const x = ax + t*abx;
  const y = ay + t*aby;
  return { lat: y, lon: x / Math.cos(lat0), t };
}

function haversine(a, b) {
  const R = 6371;
  const dLat = deg(b.lat - a.lat);
  const dLon = deg(b.lon - a.lon);
  const lat1 = deg(a.lat), lat2 = deg(b.lat);
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function bearingTo(a, b) {
  const lat1 = deg(a.lat), lat2 = deg(b.lat), dLon = deg(b.lon - a.lon);
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1)*Math.sin(lat2) - Math.sin(lat1)*Math.cos(lat2)*Math.cos(dLon);
  return (Math.atan2(y, x) * 180/Math.PI + 360) % 360;
}

function deg(n){ return n * Math.PI / 180; }

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
