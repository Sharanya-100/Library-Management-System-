import React, { useState, useEffect } from "react";
import { transactionsAPI, membersAPI, productsAPI } from "../../services/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BookOpen } from "lucide-react";
import Modal from "../../components/Modal";

const issueSchema = z.object({
  memberId: z.string().min(1, "Please select a member"),
  productId: z.string().min(1, "Please select a product"),
  issueDate: z.string().min(1, "Issue date is required"),
  scheduledReturnDate: z.string().min(1, "Return date is required"),
});

const IssueBook = () => {
  const [members, setMembers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({
    isOpen: false,
    type: "",
    title: "",
    message: "",
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      issueDate: new Date().toISOString().split("T")[0],
      scheduledReturnDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
    },
  });

  const issueDate = watch("issueDate");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Auto-calculate return date when issue date changes
    if (issueDate) {
      const issue = new Date(issueDate);
      const returnDate = new Date(issue.getTime() + 15 * 24 * 60 * 60 * 1000);
      setValue("scheduledReturnDate", returnDate.toISOString().split("T")[0]);
    }
  }, [issueDate, setValue]);

  const fetchData = async () => {
    try {
      const [membersRes, productsRes] = await Promise.all([
        membersAPI.getAll(),
        productsAPI.getAll(),
      ]);

      // Filter only active members
      const activeMembers = membersRes.data.data.filter(
        (m) => m.status === "active"
      );
      setMembers(activeMembers);

      // Filter only available products
      const availableProducts = productsRes.data.data.filter(
        (p) => p.available > 0
      );
      setProducts(availableProducts);
    } catch (error) {
      showModal("error", "Error", "Failed to fetch data");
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
      // Validate dates
      const issue = new Date(data.issueDate);
      const scheduled = new Date(data.scheduledReturnDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (issue < today) {
        showModal("error", "Invalid Date", "Issue date cannot be in the past");
        return;
      }

      const daysDiff = Math.ceil((scheduled - issue) / (1000 * 60 * 60 * 24));
      if (daysDiff > 15) {
        showModal(
          "error",
          "Invalid Date",
          "Return date cannot be more than 15 days from issue date"
        );
        return;
      }

      await transactionsAPI.issue(data);
      showModal("success", "Success", "Book issued successfully");

      // Reset form
      setValue("memberId", "");
      setValue("productId", "");
      setValue("issueDate", new Date().toISOString().split("T")[0]);
      setValue(
        "scheduledReturnDate",
        new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0]
      );

      // Refresh data
      fetchData();
    } catch (error) {
      showModal(
        "error",
        "Error",
        error.response?.data?.message || "Failed to issue book"
      );
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Issue Book/Movie</h1>
        <p className="text-gray-600 mt-2">
          Issue a book or movie to an active member
        </p>
      </div>

      <div className="card max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="label">Select Member</label>
            <select {...register("memberId")} className="input">
              <option value="">-- Select a Member --</option>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.membershipId} - {member.name} ({member.contact})
                </option>
              ))}
            </select>
            {errors.memberId && (
              <p className="text-red-500 text-sm mt-1">
                {errors.memberId.message}
              </p>
            )}
            {members.length === 0 && (
              <p className="text-yellow-600 text-sm mt-1">
                No active members available
              </p>
            )}
          </div>

          <div>
            <label className="label">Select Book/Movie</label>
            <select {...register("productId")} className="input">
              <option value="">-- Select a Product --</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.serialNo} - {product.name} by {product.author} (
                  {product.type}) - Available: {product.available}
                </option>
              ))}
            </select>
            {errors.productId && (
              <p className="text-red-500 text-sm mt-1">
                {errors.productId.message}
              </p>
            )}
            {products.length === 0 && (
              <p className="text-yellow-600 text-sm mt-1">
                No products available for issue
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Issue Date</label>
              <input
                type="date"
                {...register("issueDate")}
                min={new Date().toISOString().split("T")[0]}
                className="input"
              />
              {errors.issueDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.issueDate.message}
                </p>
              )}
              <p className="text-sm text-gray-500 mt-1">
                Cannot be in the past
              </p>
            </div>

            <div>
              <label className="label">Scheduled Return Date</label>
              <input
                type="date"
                {...register("scheduledReturnDate")}
                className="input"
              />
              {errors.scheduledReturnDate && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.scheduledReturnDate.message}
                </p>
              )}
              <p className="text-sm text-gray-500 mt-1">
                Maximum 15 days from issue date
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">
              Important Notes:
            </h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Issue date cannot be in the past</li>
              <li>
                • Return date is automatically set to 15 days from issue date
              </li>
              <li>• Maximum loan period is 15 days</li>
              <li>• Late returns will incur a fine of ₹10 per day</li>
            </ul>
          </div>

          <button
            type="submit"
            className="btn btn-primary flex items-center space-x-2"
          >
            <BookOpen className="h-5 w-5" />
            <span>Issue Product</span>
          </button>
        </form>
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

export default IssueBook;
