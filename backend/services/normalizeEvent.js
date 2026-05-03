export const normalizeEvent = (event) => {
  const source =
    event.source || event.client || event.src || "unknown_client";

  const payload = event.payload || event.data || {};

  const metric = payload.metric || payload.type || "unknown_metric";

  let amount = payload.amount || payload.amt || 0;
  amount = Number(String(amount).replace(/,/g, ""));

  const rawTime = payload.timestamp || payload.time || new Date();
  const timestamp = new Date(rawTime);

  if (isNaN(amount) || isNaN(timestamp.getTime())) {
    return null;
  }

  return {
    client_id: source,
    metric,
    amount,
    timestamp,
  };
};