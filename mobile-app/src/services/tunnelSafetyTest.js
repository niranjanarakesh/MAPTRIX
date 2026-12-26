
const EARTH_RADIUS_METERS = 6371000;

const toRadians = (degrees) => (degrees * Math.PI) / 180;
const toDegrees = (radians) => (radians * 180) / Math.PI;

function calculateBearing(start, end) {
  const lat1 = toRadians(start[0]);
  const lat2 = toRadians(end[0]);
  const deltaLng = toRadians(end[1] - start[1]);

  const y = Math.sin(deltaLng) * Math.cos(lat2);

  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLng);

  return (toDegrees(Math.atan2(y, x)) + 360) % 360;
}

function destinationPoint(start, bearing, distanceMeters) {
  const angularDistance = distanceMeters / EARTH_RADIUS_METERS;
  const bearingRadians = toRadians(bearing);

  const lat1 = toRadians(start[0]);
  const lng1 = toRadians(start[1]);

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angularDistance) +
      Math.cos(lat1) *
        Math.sin(angularDistance) *
        Math.cos(bearingRadians)
  );

  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(bearingRadians) *
        Math.sin(angularDistance) *
        Math.cos(lat1),
      Math.cos(angularDistance) -
        Math.sin(lat1) * Math.sin(lat2)
    );

  return [toDegrees(lat2), toDegrees(lng2)];
}

/**
 * Creates a test tunnel around the middle of the selected route.
 *
 * Input route coordinates must use [latitude, longitude].
 * Output format matches the tunnel objects used by MAPTRIX.
 */
export function createDummyTunnel(
  routeCoordinates,
  lengthMeters = 120
) {
  if (
    !Array.isArray(routeCoordinates) ||
    routeCoordinates.length < 2
  ) {
    throw new Error(
      'A route with at least two coordinates is required.'
    );
  }

  const validCoordinates = routeCoordinates.filter(
    (point) =>
      Array.isArray(point) &&
      point.length >= 2 &&
      Number.isFinite(point[0]) &&
      Number.isFinite(point[1])
  );

  if (validCoordinates.length < 2) {
    throw new Error('The route coordinates are invalid.');
  }

  const middleIndex = Math.floor(
    validCoordinates.length / 2
  );

  const center = validCoordinates[middleIndex];

  const previous =
    validCoordinates[Math.max(0, middleIndex - 1)];

  const next =
    validCoordinates[
      Math.min(validCoordinates.length - 1, middleIndex + 1)
    ];

  const bearing = calculateBearing(previous, next);

  const entrance = destinationPoint(
    center,
    (bearing + 180) % 360,
    lengthMeters / 2
  );

  const exit = destinationPoint(
    center,
    bearing,
    lengthMeters / 2
  );

  const coordinates = [];

  for (let i = 0; i <= 10; i++) {
    const fraction = i / 10;

    coordinates.push(
      destinationPoint(
        entrance,
        bearing,
        lengthMeters * fraction
      )
    );
  }

  return {
    id: 'MAPTRIX_DUMMY_TUNNEL',
    name: 'MAPTRIX Test Tunnel',
    tunnelType: 'dummy',
    coordinates,
    entrance,
    exit,
    distanceFromRoute: 0,
    lengthMeters,
    isDummy: true,
  };
}

/**
 * Calculates the expected tunnel crossing time.
 */
export function getEstimatedCrossingSeconds(
  lengthMeters,
  speedMetersPerSecond,
  minimumSeconds = 30,
  maximumSeconds = 1800
) {
  const safeLength = Math.max(1, lengthMeters || 120);

  const safeSpeed = Math.max(
    1,
    speedMetersPerSecond || 8
  );

  const estimatedSeconds = Math.ceil(
    safeLength / safeSpeed
  );

  return Math.min(
    maximumSeconds,
    Math.max(minimumSeconds, estimatedSeconds)
  );
}

/**
 * Creates a countdown session.
 * Use Date.now() to calculate remaining time so that
 * backgrounding the app does not pause the countdown.
 */
export function createTunnelSafetySession(
  tunnel,
  durationSeconds = 30
) {
  const startedAt = Date.now();

  return {
    tunnelId: tunnel?.id || 'UNKNOWN_TUNNEL',
    tunnelName: tunnel?.name || 'Unknown Tunnel',
    startedAt,
    durationSeconds,
    expectedExitAt: startedAt + durationSeconds * 1000,
    status: 'active',
  };
}

export function getRemainingSeconds(session) {
  if (!session || !session.expectedExitAt) {
    return 0;
  }

  return Math.max(
    0,
    Math.ceil((session.expectedExitAt - Date.now()) / 1000)
  );
}

export function getCountdownStatus(session) {
  const remaining = getRemainingSeconds(session);

  if (!session || session.status !== 'active') {
    return 'inactive';
  }

  return remaining > 0 ? 'active' : 'overdue';
}

export function formatCountdown(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds || 0);

  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    seconds
  ).padStart(2, '0')}`;
}
