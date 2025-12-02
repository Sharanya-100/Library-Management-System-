import React, { useState, useEffect } from "react";
import { reportsAPI } from "../../services/api";
import { Users, Search } from "lucide-react";

const ActiveMemberships = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchActiveMembers();
  }, []);

  const fetchActiveMembers = async () => {
    try {
      const response = await reportsAPI.getActiveMemberships();
      setMembers(response.data.data);
    } catch (error) {
      console.error("Error fetching active memberships:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.membershipId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.contact.includes(searchTerm)
  );

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Active Memberships
          </h1>
          <p className="text-gray-600 mt-2">
            List of all currently active library memberships
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-green-50 px-4 py-2 rounded-lg">
          <Users className="h-5 w-5 text-green-600" />
          <span className="font-semibold text-green-900">
            Active Members: {members.length}
          </span>
        </div>
      </div>

      <div className="card">
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, membership ID, or contact..."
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
                <th className="table-cell font-semibold">Membership ID</th>
                <th className="table-cell font-semibold">Name</th>
                <th className="table-cell font-semibold">Contact</th>
                <th className="table-cell font-semibold">Address</th>
                <th className="table-cell font-semibold">Start Date</th>
                <th className="table-cell font-semibold">End Date</th>
                <th className="table-cell font-semibold">Duration</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMembers.map((member) => (
                <tr key={member._id} className="hover:bg-gray-50">
                  <td className="table-cell font-medium">
                    {member.membershipId}
                  </td>
                  <td className="table-cell">{member.name}</td>
                  <td className="table-cell">{member.contact}</td>
                  <td className="table-cell">{member.address}</td>
                  <td className="table-cell">
                    {new Date(member.startDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">
                    {new Date(member.endDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      {member.duration}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredMembers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No active memberships found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveMemberships;
