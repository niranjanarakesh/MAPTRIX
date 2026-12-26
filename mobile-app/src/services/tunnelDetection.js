const OVERPASS_SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

// Approximately 500 metres of extra area around the route.
const ROUTE_BUFFER = 0.005;

// Maximum distance between a tunnel and the selected route.
const ROUTE_MATCH_DISTANCE = 60;

// Maximum time allowed for one request.
const REQUEST_TIMEOUT = 20000;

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

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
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
      ((px - ax) * dx + (py - ay) * dy) /
        lengthSquared
    )
  );

  const closestX = ax + t * dx;
  const closestY = ay + t * dy;

  return Math.hypot(
    px - closestX,
    py - closestY
  );
}

function distanceToRoute(point, routeCoordinates) {
  let minimumDistance = Infinity;

  for (let i = 0; i < routeCoordinates.length - 1; i++) {
    const distance = distanceToSegment(
      point,
      routeCoordinates[i],
      routeCoordinates[i + 1]
    );

    minimumDistance = Math.min(
      minimumDistance,
      distance
    );
  }

  return minimumDistance;
}

function getRouteBoundingBox(routeCoordinates) {
  let south = Infinity;
  let north = -Infinity;
  let west = Infinity;
  let east = -Infinity;

  for (const point of routeCoordinates) {
    south = Math.min(south, point[0]);
    north = Math.max(north, point[0]);
    west = Math.min(west, point[1]);
    east = Math.max(east, point[1]);
  }

  return {
    south: south - ROUTE_BUFFER,
    north: north + ROUTE_BUFFER,
    west: west - ROUTE_BUFFER,
    east: east + ROUTE_BUFFER,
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

// Safely read and validate an Overpass response.
async function parseOverpassResponse(response) {
  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status}: ${
        responseText.slice(0, 150) || 'Request rejected'
      }`
    );
  }

  if (!responseText || !responseText.trim()) {
    throw new Error('The server returned an empty response.');
  }

  const trimmedResponse = responseText.trim();

  // Overpass should return JSON, not an HTML error page.
  if (
    trimmedResponse.startsWith('<') ||
    trimmedResponse.toLowerCase().startsWith('<!doctype')
  ) {
    throw new Error(
      'The server returned an HTML error page instead of JSON.'
    );
  }

  let data;

  try {
    data = JSON.parse(trimmedResponse);
  } catch (error) {
    throw new Error(
      'The server response was not valid JSON.'
    );
  }

  if (!data || !Array.isArray(data.elements)) {
    throw new Error(
      'Invalid tunnel data received from OpenStreetMap.'
    );
  }

  return data;
}

// Make one request with a timeout.
async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out.');
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// Try POST first, then GET if POST fails.
async function requestTunnelData(server, query) {
  const errors = [];

  // Attempt 1: POST request.
  try {
    console.log(
      `MAPTRIX: Trying POST request: ${server}`
    );

    const response = await fetchWithTimeout(server, {
      method: 'POST',

      headers: {
        Accept: 'application/json',
        'Content-Type':
          'application/x-www-form-urlencoded;charset=UTF-8',
      },

      body: `data=${encodeURIComponent(query)}`,
    });

    return await parseOverpassResponse(response);
  } catch (error) {
    const message =
      error.message || 'Unknown POST request error';

    console.log(
      `MAPTRIX: POST request failed: ${message}`
    );

    errors.push(`POST: ${message}`);
  }

  // Attempt 2: GET request.
  try {
    console.log(
      `MAPTRIX: Trying GET request: ${server}`
    );

    const url =
      `${server}?data=${encodeURIComponent(query)}`;

    const response = await fetchWithTimeout(url, {
      method: 'GET',

      headers: {
        Accept: 'application/json',
      },
    });

    return await parseOverpassResponse(response);
  } catch (error) {
    const message =
      error.message || 'Unknown GET request error';

    console.log(
      `MAPTRIX: GET request failed: ${message}`
    );

    errors.push(`GET: ${message}`);
  }

  throw new Error(errors.join(' | '));
}

// Main exported function.
export async function fetchTunnelsAlongRoute(
  routeCoordinates
) {
  if (!isValidRoute(routeCoordinates)) {
    throw new Error(
      'A valid navigation route is required.'
    );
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

  let data = null;

  const serverErrors = [];

  // Try each Overpass server.
  for (const server of OVERPASS_SERVERS) {
    try {
      console.log(
        `MAPTRIX: Requesting tunnel data from ${server}`
      );

      data = await requestTunnelData(server, query);

      console.log(
        'MAPTRIX: Tunnel data successfully received.'
      );

      break;
    } catch (error) {
      const message =
        error.message || 'Unknown request error';

      console.log(
        `MAPTRIX: Overpass server failed: ${message}`
      );

      serverErrors.push(
        `${server}: ${message}`
      );
    }
  }

  if (!data) {
    throw new Error(
      'Could not retrieve tunnel data from OpenStreetMap. ' +
      `Tried ${OVERPASS_SERVERS.length} servers. ` +
      'POST and GET requests were attempted. ' +
      `Last error: ${
        serverErrors[serverErrors.length - 1] ||
        'Unknown error'
      }`
    );
  }

  // Process received tunnel information.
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

      let minimumRouteDistance = Infinity;

      // Check every tunnel point against the route.
      for (const point of coordinates) {
        const distance = distanceToRoute(
          point,
          route
        );

        minimumRouteDistance = Math.min(
          minimumRouteDistance,
          distance
        );
      }

      return {
        id: element.id,

        name:
          element.tags?.name || 'Unnamed tunnel',

        tunnelType:
          element.tags?.tunnel || 'yes',

        coordinates,

        entrance: coordinates[0],

        exit: coordinates[coordinates.length - 1],

        distanceFromRoute: Math.round(
          minimumRouteDistance
        ),
      };
    })
    .filter(
      tunnel =>
        tunnel.distanceFromRoute <=
        ROUTE_MATCH_DISTANCE
    );

  console.log(
    `MAPTRIX: ${tunnels.length} tunnel(s) found near the route.`
  );

  return tunnels;
}

export { calculateDistance };