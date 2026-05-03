import crypto from "crypto";

export const generateFingerprint = (normalizedEvent) => {
  const uniqueString = `${normalizedEvent.client_id}-${normalizedEvent.metric}-${normalizedEvent.amount}-${normalizedEvent.timestamp.toISOString()}`;

  return crypto.createHash("sha256").update(uniqueString).digest("hex");
};