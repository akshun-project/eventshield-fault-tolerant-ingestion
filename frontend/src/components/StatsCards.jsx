 import { ShieldCheck, DatabaseZap } from "lucide-react";

const StatsCards = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white rounded-3xl shadow-lg p-6 flex items-center justify-between border border-gray-100">
        <div>
          <h3 className="text-gray-500 text-sm uppercase tracking-wide">
            Total Processed Events
          </h3>
          <p className="text-4xl font-bold mt-3">{stats.totalProcessed}</p>
        </div>
        <ShieldCheck size={42} />
      </div>

      <div className="bg-white rounded-3xl shadow-lg p-6 flex items-center justify-between border border-gray-100">
        <div>
          <h3 className="text-gray-500 text-sm uppercase tracking-wide">
            Total Aggregated Amount
          </h3>
          <p className="text-4xl font-bold mt-3">{stats.totalAmount}</p>
        </div>
        <DatabaseZap size={42} />
      </div>
    </div>
  );
};

export default StatsCards;