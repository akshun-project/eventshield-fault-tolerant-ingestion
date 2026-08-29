export const normalizeEvent = (event) => {
  // Helper: safely check if object has own property
  const hasProperty = (obj, key) =>
    Object.prototype.hasOwnProperty.call(obj, key);

  // Validate and extract client_id (required)
  let source;
  if (hasProperty(event, "source") && event.source) {
    source = event.source;
  } else if (hasProperty(event, "client") && event.client) {
    source = event.client;
  } else if (hasProperty(event, "src") && event.src) {
    source = event.src;
  }
  if (!source) {
    return null; // Missing required client identifier
  }

  // Extract and validate payload
  let payload;
  if (hasProperty(event, "payload") && event.payload && typeof event.payload === "object") {
    payload = event.payload;
  } else if (hasProperty(event, "data") && event.data && typeof event.data === "object") {
    payload = event.data;
  }
  if (!payload) {
    return null; // Missing or invalid payload
  }

  // Validate and extract metric (required)
  let metric;
  if (hasProperty(payload, "metric") && payload.metric) {
    metric = payload.metric;
  } else if (hasProperty(payload, "type") && payload.type) {
    metric = payload.type;
  }
  if (!metric) {
    return null; // Missing required metric
  }

  // Validate and extract amount (required, but 0 is a valid value)
  let amount;
  const hasAmount =
    hasProperty(payload, "amount") || hasProperty(payload, "amt");

  if (hasAmount) {
    amount = hasProperty(payload, "amount") ? payload.amount : payload.amt;
  }
  if (!hasAmount) {
    return null; // Missing required amount field
  }

  // Convert amount to number, stripping commas for formatted strings like "1,200"
  amount = Number(String(amount).replace(/,/g, ""));

  // Validate amount is a finite number
  if (!isFinite(amount)) {
    return null; // Invalid amount (NaN or Infinity)
  }

  // Validate and extract timestamp (required)
  let rawTime;
  if (hasProperty(payload, "timestamp")) {
    rawTime = payload.timestamp;
  } else if (hasProperty(payload, "time")) {
    rawTime = payload.time;
  }
  if (rawTime === undefined) {
    return null; // Missing required timestamp
  }

  const timestamp = new Date(rawTime);

  // Validate timestamp is a valid date
  if (isNaN(timestamp.getTime())) {
    return null; // Invalid timestamp
  }

  return {
    client_id: source,
    metric,
    amount,
    timestamp,
  };
};