 import { useState } from "react";
import API from "../services/api";
import toast from "react-hot-toast";

const samples = {
  valid: `{
  "source":"client_A",
  "payload":{
    "metric":"sales",
    "amount":"1200",
    "timestamp":"2024/01/01"
  }
}`,
  duplicate: `{
  "source":"client_A",
  "payload":{
    "metric":"sales",
    "amount":"1200",
    "timestamp":"2024/01/01"
  }
}`,
  malformed: `{
  "src":"client_C",
  "payload":{
    "amount":"abc"
  }
}`,
};

const EventForm = ({ refreshData, failureEnabled, setFailureEnabled }) => {
  const [jsonInput, setJsonInput] = useState(samples.valid);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgType, setMsgType] = useState("");

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setMessage("");
      setMsgType("");

      toast.loading("Processing incoming payload...", { id: "ingest" });

      const parsedData = JSON.parse(jsonInput);
      const res = await API.post("/ingest", parsedData);

      setMessage(res.data.message || "Event processed successfully.");
      setMsgType("success");

      await refreshData();

      if (failureEnabled) {
        setFailureEnabled(false);
      }

      toast.success(res.data.message || "Event processed successfully", { id: "ingest" });
    } catch (error) {
      const errMsg = error.response?.data?.message || "Invalid JSON format";

      setMessage(errMsg);
      setMsgType("error");

      if (failureEnabled) {
        setFailureEnabled(false);
      }

      await refreshData();

      toast.error(errMsg, { id: "ingest" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-7 border border-slate-200 border-t-4 border-t-indigo-500">
      <div className="mb-5">
        <h2 className="text-2xl font-bold mb-1 text-slate-800">Raw Event Ingestion Simulator</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          Test how the pipeline responds to different incoming client payloads such as valid,
          duplicate, and malformed events.
        </p>
      </div>

      <div className="mb-3">
        <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
          Step 1: Load a sample event
        </span>
      </div>

      <p className="text-xs text-slate-400 mb-4">
        Use these presets to simulate different ingestion conditions and monitor backend behavior.
      </p>

      <div className="flex flex-wrap gap-3 mb-5">
        <button
          onClick={() => setJsonInput(samples.valid)}
          className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-sm transition cursor-pointer"
        >
          Load Valid Payload
        </button>

        <button
          onClick={() => setJsonInput(samples.duplicate)}
          className="px-4 py-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg text-sm transition cursor-pointer"
        >
          Replay Existing Payload
        </button>

        <button
          onClick={() => setJsonInput(samples.malformed)}
          className="px-4 py-2 bg-red-100 text-red-800 hover:bg-red-300 rounded-lg text-sm transition cursor-pointer"
        >
          Load Malformed Payload
        </button>
      </div>

      <div className="mb-3">
        <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
          Step 2: Review / Modify JSON Payload
        </span>
      </div>

      <textarea
        value={jsonInput}
        onChange={(e) => setJsonInput(e.target.value)}
        rows="11"
        className="w-full border border-slate-300 rounded-xl p-4 text-sm outline-none font-mono bg-slate-100 focus:ring-2 focus:ring-indigo-200 transition"
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 px-7 py-3 cursor-pointer rounded-xl bg-indigo-600 text-white flex items-center justify-center gap-2 hover:bg-indigo-700 transition disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            Processing Event...
          </>
        ) : (
          "Process Event"
        )}
      </button>

      {message && (
        <div
          className={`mt-5 px-4 py-3 rounded-xl text-sm font-medium ${
            msgType === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
};

export default EventForm;