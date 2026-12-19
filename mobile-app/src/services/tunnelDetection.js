
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// Approximately 500 metres of extra area around the route.
const ROUTE_BUFFER = 0.005;

// Maximum distance between a tunnel and the selected route.
const ROUTE_MATCH_DISTANCE = 60;

function toRadians(value) {
  return (value * Math.PI) / 180;
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const earthRadius = 6371000;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return earthRadius * 2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Distance from a point to a route segment.
// Coordinates are supplied as [latitude, longitude].
function distanceToSegment(point, start, end) {
  const latitudeScale = 111320;
  const longitudeScale =
    111320 * Math.cos(toRadians(point[0]));

  const px = point[1] * longitudeScale;
  const py = point[0] * latitudeScale;

  const ax = start[1] * longitudeScale;
  const ay = start[0] * latitudeScale;

  const bx = end[1] * longitudeScale;
  const by = end[0] * latitudeScale;

  const dx = bx - ax;
  const dy = by - ay;

  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.hypot(px - ax, py - ay);
  }

  const t = Math.max(
    0,
    Math.min(
      1,
      ((px - ax) * dx + (py - ay) * dy) / lengthSquared
    )
  );

  const closestX = ax + t * dx;
  const closestY = ay + t * dy;

  return Math.hypot(px - closestX, py - closestY);
}

function distanceToRoute(point, routeCoordinates) {
  let minimumDistance = Infinity;

  for (let i = 0; i < routeCoordinates.length - 1; i++) {
    const distance = distanceToSegment(
      point,
      routeCoordinates[i],
      routeCoordinates[i + 1]
    );

    minimumDistance = Math.min(minimumDistance, distance);
  }

  return minimumDistance;
}

function getRouteBoundingBox(routeCoordinates) {
  const latitudes = routeCoordinates.map(point => point[0]);
  const longitudes = routeCoordinates.map(point => point[1]);

  return {
    south: Math.min(...latitudes) - ROUTE_BUFFER,
    north: Math.max(...latitudes) + ROUTE_BUFFER,
    west: Math.min(...longitudes) - ROUTE_BUFFER,
    east: Math.max(...longitudes) + ROUTE_BUFFER,
  };
}

function isValidRoute(routeCoordinates) {
  return (
    Array.isArray(routeCoordinates) &&
    routeCoordinates.length >= 2 &&
    routeCoordinates.every(
      point =>
        Array.isArray(point) &&
        point.length >= 2 &&
        Number.isFinite(Number(point[0])) &&
        Number.isFinite(Number(point[1])) &&
        Math.abs(Number(point[0])) <= 90 &&
        Math.abs(Number(point[1])) <= 180
    )
  );
}

export async function fetchTunnelsAlongRoute(routeCoordinates) {
  if (!isValidRoute(routeCoordinates)) {
    throw new Error('A valid navigation route is required.');
  }

  const route = routeCoordinates.map(point => [
    Number(point[0]),
    Number(point[1]),
  ]);

  const bounds = getRouteBoundingBox(route);

  const bbox = [
    bounds.south,
    bounds.west,
    bounds.north,
    bounds.east,
  ].join(',');

  const query = `
    [out:json][timeout:25];
    (
      way["tunnel"~"^(yes|building_passage)$"](${bbox});
    );
    out body geom;
  `;

  const response = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!response.ok) {
    throw new Error(
      `OpenStreetMap request failed (${response.status}).`
    );
  }

  const data = await response.json();

  if (!Array.isArray(data.elements)) {
    throw new Error('Invalid tunnel data received from OpenStreetMap.');
  }

  const tunnels = data.elements
    .filter(
      element =>
        element.type === 'way' &&
        Array.isArray(element.geometry) &&
        element.geometry.length >= 2
    )
    .map(element => {
      const coordinates = element.geometry.map(point => [
        Number(point.lat),
        Number(point.lon),
      ]);

      const minimumRouteDistance = Math.min(
        ...coordinates.map(point =>
          distanceToRoute(point, route)
        )
      );

      return {
        id: element.id,
        name: element.tags?.name || 'Unnamed tunnel',
        tunnelType: element.tags?.tunnel || 'yes',
        coordinates,
        entrance: coordinates[0],
        exit: coordinates[coordinates.length - 1],
        distanceFromRoute: Math.round(minimumRouteDistance),
      };
    })
    .filter(
      tunnel =>
        tunnel.distanceFromRoute <= ROUTE_MATCH_DISTANCE
    );

  return tunnels;
}

export { calculateDistance };
