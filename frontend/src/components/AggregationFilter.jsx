import { useState } from "react";
import { Filter, X } from "lucide-react";

const AggregationFilter = ({ onApplyFilters, isFiltered }) => {
  const [client, setClient] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);

  const handleApplyFilters = async () => {
    setLoading(true);
    await onApplyFilters({ client, fromDate, toDate });
    setLoading(false);
  };

  const handleClearFilters = async () => {
    setClient("");
    setFromDate("");
    setToDate("");
    setLoading(true);
    await onApplyFilters({ client: "", fromDate: "", toDate: "" });
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-200 border-t-4 border-t-indigo-500">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Filter size={20} className="text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-800">Filter Aggregation</h2>
        </div>
        {isFiltered && (
          <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
            Showing filtered results
          </span>
        )}
      </div>

      <p className="text-sm text-slate-500 mb-5">
        Refine aggregated statistics by client or time range. Leave fields blank to include all data.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Client ID
          </label>
          <input
            type="text"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="e.g., client_A"
            className="w-full border border-slate-300 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-200 transition"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full border border-slate-300 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-200 transition"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full border border-slate-300 rounded-lg p-3 text-sm outline-none focus:ring-2 focus:ring-indigo-200 transition"
            disabled={loading}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleApplyFilters}
          disabled={loading}
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? "Applying..." : "Apply Filters"}
        </button>

        <button
          onClick={handleClearFilters}
          disabled={loading}
          className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-sm font-medium transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <X size={16} />
          Clear Filters
        </button>
      </div>
    </div>
  );
};

export default AggregationFilter;
