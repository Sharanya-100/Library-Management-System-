import React, { useState, useEffect } from "react";
import { reportsAPI } from "../../services/api";
import { AlertTriangle, Search } from "lucide-react";

const OverdueReturns = () => {
  const [overdues, setOverdues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchOverdueReturns();
  }, []);

  const fetchOverdueReturns = async () => {
    try {
      const response = await reportsAPI.getOverdueReturns();
      setOverdues(response.data.data);
    } catch (error) {
      console.error("Error fetching overdue returns:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredOverdues = overdues.filter(
    (overdue) =>
      overdue.productId.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      overdue.memberId.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      overdue.transactionId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Overdue Returns</h1>
          <p className="text-gray-600 mt-2">
            List of all overdue book and movie returns
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <span className="font-semibold text-red-900">
            Overdue: {overdues.length}
          </span>
        </div>
      </div>

      {overdues.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">
                Attention Required
              </h3>
              <p className="text-sm text-red-800">
                There are {overdues.length} overdue return(s). Please contact
                the members to arrange returns and collect applicable fines.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by transaction ID, product name, or member name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-cell font-semibold">Transaction ID</th>
                <th className="table-cell font-semibold">Product</th>
                <th className="table-cell font-semibold">Type</th>
                <th className="table-cell font-semibold">Member</th>
                <th className="table-cell font-semibold">Contact</th>
                <th className="table-cell font-semibold">Issue Date</th>
                <th className="table-cell font-semibold">Scheduled Return</th>
                <th className="table-cell font-semibold">Days Overdue</th>
                <th className="table-cell font-semibold">Potential Fine (₹)</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOverdues.map((overdue) => (
                <tr key={overdue._id} className="hover:bg-gray-50 bg-red-50">
                  <td className="table-cell font-medium">
                    {overdue.transactionId}
                  </td>
                  <td className="table-cell">{overdue.productId.name}</td>
                  <td className="table-cell">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        overdue.productId.type === "Book"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {overdue.productId.type}
                    </span>
                  </td>
                  <td className="table-cell">{overdue.memberId.name}</td>
                  <td className="table-cell">{overdue.memberId.contact}</td>
                  <td className="table-cell">
                    {new Date(overdue.issueDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell font-medium text-red-600">
                    {new Date(overdue.scheduledReturnDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-bold">
                      {overdue.daysOverdue} days
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className="font-bold text-red-600">
                      ₹{overdue.potentialFine}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredOverdues.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {overdues.length === 0
                ? "No overdue returns - Great!"
                : "No overdue returns found"}
            </div>
          )}
        </div>

        {overdues.length > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">
              Fine Calculation:
            </h3>
            <p className="text-sm text-gray-700">• Fine Rate: ₹10 per day</p>
            <p className="text-sm text-gray-700 mt-1">
              • Total Potential Fine:{" "}
              <span className="font-bold text-red-600">
                ₹{overdues.reduce((sum, o) => sum + o.potentialFine, 0)}
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OverdueReturns;
