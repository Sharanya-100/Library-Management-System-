import React, { useState, useEffect } from "react";
import { reportsAPI } from "../../services/api";
import { ArrowLeftRight, Search } from "lucide-react";

const ActiveIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchActiveIssues();
  }, []);

  const fetchActiveIssues = async () => {
    try {
      const response = await reportsAPI.getActiveIssues();
      setIssues(response.data.data);
    } catch (error) {
      console.error("Error fetching active issues:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredIssues = issues.filter(
    (issue) =>
      issue.productId.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.memberId.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.transactionId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isOverdue = (scheduledReturnDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(scheduledReturnDate) < today;
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Active Issues</h1>
          <p className="text-gray-600 mt-2">
            List of all currently issued books and movies
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-yellow-50 px-4 py-2 rounded-lg">
          <ArrowLeftRight className="h-5 w-5 text-yellow-600" />
          <span className="font-semibold text-yellow-900">
            Active Issues: {issues.length}
          </span>
        </div>
      </div>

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
                <th className="table-cell font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredIssues.map((issue) => (
                <tr
                  key={issue._id}
                  className={`hover:bg-gray-50 ${
                    isOverdue(issue.scheduledReturnDate) ? "bg-red-50" : ""
                  }`}
                >
                  <td className="table-cell font-medium">
                    {issue.transactionId}
                  </td>
                  <td className="table-cell">{issue.productId.name}</td>
                  <td className="table-cell">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        issue.productId.type === "Book"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {issue.productId.type}
                    </span>
                  </td>
                  <td className="table-cell">{issue.memberId.name}</td>
                  <td className="table-cell">{issue.memberId.contact}</td>
                  <td className="table-cell">
                    {new Date(issue.issueDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">
                    {new Date(issue.scheduledReturnDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">
                    {isOverdue(issue.scheduledReturnDate) ? (
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                        OVERDUE
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        Active
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredIssues.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No active issues found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveIssues;
