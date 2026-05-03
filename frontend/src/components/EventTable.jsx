 const EventTable = ({ title, events, processed }) => {
  const getStatusStyle = (status) => {
    if (status === "processed") return "bg-emerald-100 text-emerald-700";
    if (status === "duplicate") return "bg-amber-100 text-amber-700";
    if (status === "failed") return "bg-red-100 text-red-700";
    if (status === "rejected") return "bg-slate-200 text-slate-700";
    return "bg-slate-100 text-slate-700";
  };

  return (
    <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200 border-t-4 border-t-indigo-500 overflow-x-auto">
      
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="text-sm text-slate-500 mt-1">
          {processed
            ? "Successfully normalized and accepted events stored by the ingestion pipeline."
            : "Rejected or duplicate payloads captured during validation and deduplication."}
        </p>
      </div>

      {events.length === 0 ? (
        <div className="py-10 text-center text-slate-500 bg-slate-50 rounded-2xl">
          No records available yet.
        </div>
      ) : (
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="text-slate-500 border-b border-slate-200">
              <th className="pb-4 pr-4">#</th>

              {processed ? (
                <>
                  <th className="pb-4 pr-4">Client ID</th>
                  <th className="pb-4 pr-4">Metric</th>
                  <th className="pb-4 pr-4">Amount</th>
                  <th className="pb-4">Timestamp</th>
                </>
              ) : (
                <>
                  <th className="pb-4 pr-4">Status</th>
                  <th className="pb-4 pr-4">Failure Reason</th>
                  <th className="pb-4">Logged At</th>
                </>
              )}
            </tr>
          </thead>

          <tbody>
            {events.map((event, index) => (
              <tr
                key={event._id}
                className="border-t border-slate-100 hover:bg-slate-50 transition"
              >
                <td className="py-4 pr-4 font-medium text-slate-500">{index + 1}</td>

                {processed ? (
                  <>
                    <td className="py-4 pr-4 font-medium text-slate-700">{event.client_id}</td>
                    <td className="pr-4">
                      <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
                        {event.metric}
                      </span>
                    </td>
                    <td className="pr-4 font-semibold text-slate-700">₹ {event.amount}</td>
                    <td className="text-slate-600">
                      {new Date(event.timestamp).toLocaleString()}
                    </td>
                  </>
                ) : (
                  <>
                    <td className="py-4 pr-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                          event.status
                        )}`}
                      >
                        {event.status}
                      </span>
                    </td>
                    <td className="pr-4 text-slate-700">{event.reason || "-"}</td>
                    <td className="text-slate-600">
                      {new Date(event.createdAt).toLocaleString()}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default EventTable;