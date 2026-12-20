
// --------------------------------------------------
// MAPTRIX - DEAD RECKONING SERVICE
// Version 1: GPS speed + GPS heading based estimation
// --------------------------------------------------

const EARTH_RADIUS_METERS = 6371000;
const MAX_UPDATE_INTERVAL_SECONDS = 5;

// Convert degrees to radians.
const toRadians = degrees => (degrees * Math.PI) / 180;

// Convert radians to degrees.
const toDegrees = radians => (radians * 180) / Math.PI;

// Keep heading between 0 and 360 degrees.
function normalizeHeading(heading) {
  return ((heading % 360) + 360) % 360;
}

// Calculate a new coordinate after travelling a distance
// in a particular direction.
function calculateNewPosition(latitude, longitude, distance, heading) {
  const angularDistance = distance / EARTH_RADIUS_METERS;
  const bearing = toRadians(heading);

  const lat1 = toRadians(latitude);
  const lon1 = toRadians(longitude);

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angularDistance) +
    Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(bearing)
  );

  const lon2 = lon1 + Math.atan2(
    Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(lat1),
    Math.cos(angularDistance) -
      Math.sin(lat1) * Math.sin(lat2)
  );

  return {
    latitude: toDegrees(lat2),
    longitude: toDegrees(lon2),
  };
}

// Create the initial dead-reckoning state using the
// last reliable GPS position.
export function initializeDeadReckoning({
  latitude,
  longitude,
  speedMps = 0,
  headingDegrees = null,
  timestamp = Date.now(),
}) {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new Error('A valid GPS position is required.');
  }

  return {
    latitude,
    longitude,

    lastSpeedMps:
      Number.isFinite(speedMps) && speedMps >= 0
        ? speedMps
        : 0,

    lastHeadingDegrees:
      Number.isFinite(headingDegrees) && headingDegrees >= 0
        ? normalizeHeading(headingDegrees)
        : null,

    lastTimestamp: timestamp,

    totalDistanceMeters: 0,

    // This is an approximate uncertainty indicator,
    // not a statistically calibrated confidence interval.
    uncertaintyMeters: 5,

    initialized: true,
  };
}

// Advance the estimated position using speed and heading.
// Speed must be in metres per second.
// Heading must be in degrees, clockwise from north.
export function updateDeadReckoning(
  state,
  {
    speedMps = null,
    headingDegrees = null,
    timestamp = Date.now(),
  } = {}
) {
  if (!state?.initialized) {
    throw new Error(
      'Dead reckoning has not been initialized.'
    );
  }

  const elapsedSeconds = Math.max(
    0,
    (timestamp - state.lastTimestamp) / 1000
  );

  // Do not make a huge position jump if the app was paused.
  const usedSeconds = Math.min(
    elapsedSeconds,
    MAX_UPDATE_INTERVAL_SECONDS
  );

  const currentSpeed =
    Number.isFinite(speedMps) && speedMps >= 0
      ? speedMps
      : state.lastSpeedMps;

  const currentHeading =
    Number.isFinite(headingDegrees) && headingDegrees >= 0
      ? normalizeHeading(headingDegrees)
      : state.lastHeadingDegrees;

  // Without a usable heading, we cannot reliably calculate
  // a new two-dimensional position.
  if (currentHeading === null) {
    return {
      ...state,
      lastSpeedMps: currentSpeed,
      lastTimestamp: timestamp,
      uncertaintyMeters:
        state.uncertaintyMeters +
        usedSeconds * 0.5 +
        Math.max(0, elapsedSeconds - usedSeconds) * 1.5,
    };
  }

  // Average the previous and current speed.
  const averageSpeed =
    (state.lastSpeedMps + currentSpeed) / 2;

  const distanceMeters =
    averageSpeed * usedSeconds;

  const newPosition = calculateNewPosition(
    state.latitude,
    state.longitude,
    distanceMeters,
    currentHeading
  );

  // Increase uncertainty as the estimated journey continues.
  const additionalUncertainty =
    0.5 +
    distanceMeters * 0.03 +
    Math.max(0, elapsedSeconds - usedSeconds) * 1.5;

  return {
    ...state,

    latitude: newPosition.latitude,
    longitude: newPosition.longitude,

    lastSpeedMps: currentSpeed,
    lastHeadingDegrees: currentHeading,
    lastTimestamp: timestamp,

    totalDistanceMeters:
      state.totalDistanceMeters + distanceMeters,

    uncertaintyMeters:
      state.uncertaintyMeters + additionalUncertainty,
  };
}

// Get the currently estimated position.
export function getDeadReckoningPosition(state) {
  if (!state?.initialized) {
    return null;
  }

  return {
    latitude: state.latitude,
    longitude: state.longitude,
    uncertaintyMeters: state.uncertaintyMeters,
    distanceMeters: state.totalDistanceMeters,
  };
}

// Clear the dead-reckoning state.
export function resetDeadReckoning() {
  return null;
}
