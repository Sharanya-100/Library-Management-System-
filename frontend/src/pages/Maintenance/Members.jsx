import React, { useState, useEffect } from "react";
import { membersAPI } from "../../services/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import Modal from "../../components/Modal";

const memberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  contact: z.string().min(10, "Valid contact number is required"),
  address: z.string().min(1, "Address is required"),
  aadharNo: z.string().length(12, "Aadhar number must be 12 digits"),
  startDate: z.string().min(1, "Start date is required"),
  duration: z.enum(["6 months", "1 year", "2 years"]),
});

const Members = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [modal, setModal] = useState({
    isOpen: false,
    type: "",
    title: "",
    message: "",
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(memberSchema),
  });

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const response = await membersAPI.getAll();
      setMembers(response.data.data);
    } catch (error) {
      showModal(
        "error",
        "Error",
        error.response?.data?.message || "Failed to fetch members"
      );
    } finally {
      setLoading(false);
    }
  };

  const showModal = (type, title, message) => {
    setModal({ isOpen: true, type, title, message });
  };

  const closeModal = () => {
    setModal({ ...modal, isOpen: false });
  };

  const onSubmit = async (data) => {
    try {
      if (editingMember) {
        await membersAPI.update(editingMember._id, data);
        showModal("success", "Success", "Member updated successfully");
      } else {
        await membersAPI.create(data);
        showModal("success", "Success", "Member created successfully");
      }
      fetchMembers();
      handleCancel();
    } catch (error) {
      showModal(
        "error",
        "Error",
        error.response?.data?.message || "Operation failed"
      );
    }
  };

  const handleEdit = (member) => {
    setEditingMember(member);
    reset({
      name: member.name,
      contact: member.contact,
      address: member.address,
      aadharNo: member.aadharNo,
      startDate: new Date(member.startDate).toISOString().split("T")[0],
      duration: member.duration,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this member?")) {
      try {
        await membersAPI.delete(id);
        showModal("success", "Success", "Member deleted successfully");
        fetchMembers();
      } catch (error) {
        showModal(
          "error",
          "Error",
          error.response?.data?.message || "Delete failed"
        );
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingMember(null);
    reset({
      name: "",
      contact: "",
      address: "",
      aadharNo: "",
      startDate: "",
      duration: "6 months",
    });
  };

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.membershipId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.contact.includes(searchTerm)
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "expired":
        return "bg-red-100 text-red-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Member Management</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Add Member</span>
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            {editingMember ? "Edit Member" : "Add New Member"}
          </h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Name</label>
                <input {...register("name")} className="input" />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Contact</label>
                <input {...register("contact")} className="input" />
                {errors.contact && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.contact.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Address</label>
                <input {...register("address")} className="input" />
                {errors.address && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Aadhar Number</label>
                <input
                  {...register("aadharNo")}
                  className="input"
                  maxLength="12"
                />
                {errors.aadharNo && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.aadharNo.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Start Date</label>
                <input
                  type="date"
                  {...register("startDate")}
                  className="input"
                />
                {errors.startDate && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.startDate.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Membership Duration</label>
                <div className="flex space-x-4 mt-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      {...register("duration")}
                      value="6 months"
                      className="mr-2"
                    />
                    6 Months
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      {...register("duration")}
                      value="1 year"
                      className="mr-2"
                    />
                    1 Year
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      {...register("duration")}
                      value="2 years"
                      className="mr-2"
                    />
                    2 Years
                  </label>
                </div>
                {errors.duration && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.duration.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex space-x-3">
              <button type="submit" className="btn btn-primary">
                {editingMember ? "Update" : "Create"} Member
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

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
                <th className="table-cell font-semibold">Aadhar No</th>
                <th className="table-cell font-semibold">Start Date</th>
                <th className="table-cell font-semibold">End Date</th>
                <th className="table-cell font-semibold">Duration</th>
                <th className="table-cell font-semibold">Status</th>
                <th className="table-cell font-semibold">Actions</th>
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
                  <td className="table-cell">{member.aadharNo}</td>
                  <td className="table-cell">
                    {new Date(member.startDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">
                    {new Date(member.endDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">{member.duration}</td>
                  <td className="table-cell">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        member.status
                      )}`}
                    >
                      {member.status}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(member)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(member._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredMembers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No members found
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={modal.isOpen}
        onClose={closeModal}
        title={modal.title}
        type={modal.type}
      >
        <p className="text-gray-600">{modal.message}</p>
      </Modal>
    </div>
  );
};

export default Members;
