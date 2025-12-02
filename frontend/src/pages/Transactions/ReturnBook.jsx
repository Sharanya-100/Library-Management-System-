import React, { useState, useEffect } from "react";
import { transactionsAPI } from "../../services/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BookOpen, AlertCircle } from "lucide-react";
import Modal from "../../components/Modal";

const returnSchema = z.object({
  transactionId: z.string().min(1, "Please select a transaction"),
  actualReturnDate: z.string().min(1, "Actual return date is required"),
  finePaid: z.boolean(),
});

const ReturnBook = () => {
  const [activeIssues, setActiveIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [calculatedFine, setCalculatedFine] = useState(0);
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
    resolver: zodResolver(returnSchema),
    defaultValues: {
      actualReturnDate: new Date().toISOString().split("T")[0],
      finePaid: false,
    },
  });

  const transactionId = watch("transactionId");
  const actualReturnDate = watch("actualReturnDate");

  useEffect(() => {
    fetchActiveIssues();
  }, []);

  useEffect(() => {
    if (transactionId) {
      const transaction = activeIssues.find((t) => t._id === transactionId);
      setSelectedTransaction(transaction);
      calculateFine(transaction, actualReturnDate);
    } else {
      setSelectedTransaction(null);
      setCalculatedFine(0);
    }
  }, [transactionId, actualReturnDate, activeIssues]);

  const fetchActiveIssues = async () => {
    try {
      const response = await transactionsAPI.getAll("issued");
      setActiveIssues(response.data.data);
    } catch (error) {
      showModal("error", "Error", "Failed to fetch active issues");
    } finally {
      setLoading(false);
    }
  };

  const calculateFine = (transaction, returnDate) => {
    if (!transaction || !returnDate) {
      setCalculatedFine(0);
      return;
    }

    const scheduled = new Date(transaction.scheduledReturnDate);
    const actual = new Date(returnDate);

    scheduled.setHours(0, 0, 0, 0);
    actual.setHours(0, 0, 0, 0);

    if (actual <= scheduled) {
      setCalculatedFine(0);
      setValue("finePaid", false);
      return;
    }

    const diffTime = Math.abs(actual - scheduled);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const fine = diffDays * 10; // ₹10 per day

    setCalculatedFine(fine);
  };

  const showModal = (type, title, message) => {
    setModal({ isOpen: true, type, title, message });
  };

  const closeModal = () => {
    setModal({ ...modal, isOpen: false });
  };

  const onSubmit = async (data) => {
    try {
      // Check if fine needs to be paid
      if (calculatedFine > 0 && !data.finePaid) {
        showModal(
          "warning",
          "Fine Payment Required",
          `A fine of ₹${calculatedFine} must be paid before completing the return. Please check the "Fine Paid" checkbox.`
        );
        return;
      }

      await transactionsAPI.return(data);
      showModal(
        "success",
        "Success",
        calculatedFine > 0
          ? `Book returned successfully. Fine of ₹${calculatedFine} has been collected.`
          : "Book returned successfully. No fine applicable."
      );

      // Reset form
      setValue("transactionId", "");
      setValue("actualReturnDate", new Date().toISOString().split("T")[0]);
      setValue("finePaid", false);
      setSelectedTransaction(null);
      setCalculatedFine(0);

      // Refresh data
      fetchActiveIssues();
    } catch (error) {
      showModal(
        "error",
        "Error",
        error.response?.data?.message || "Failed to process return"
      );
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Return Book/Movie</h1>
        <p className="text-gray-600 mt-2">
          Process the return of issued books or movies
        </p>
      </div>

      <div className="card max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="label">Select Active Issue</label>
            <select {...register("transactionId")} className="input">
              <option value="">-- Select a Transaction --</option>
              {activeIssues.map((transaction) => (
                <option key={transaction._id} value={transaction._id}>
                  {transaction.productId.name} - {transaction.memberId.name}
                  (Issued:{" "}
                  {new Date(transaction.issueDate).toLocaleDateString()})
                  {new Date(transaction.scheduledReturnDate) < new Date() &&
                    " [OVERDUE]"}
                </option>
              ))}
            </select>
            {errors.transactionId && (
              <p className="text-red-500 text-sm mt-1">
                {errors.transactionId.message}
              </p>
            )}
            {activeIssues.length === 0 && (
              <p className="text-yellow-600 text-sm mt-1">
                No active issues to return
              </p>
            )}
          </div>

          {selectedTransaction && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <h3 className="font-semibold text-gray-900 mb-3">
                Transaction Details:
              </h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-600">Transaction ID:</span>
                  <span className="ml-2 font-medium">
                    {selectedTransaction.transactionId}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Product:</span>
                  <span className="ml-2 font-medium">
                    {selectedTransaction.productId.name}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Member:</span>
                  <span className="ml-2 font-medium">
                    {selectedTransaction.memberId.name}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Type:</span>
                  <span className="ml-2 font-medium">
                    {selectedTransaction.productId.type}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Issue Date:</span>
                  <span className="ml-2 font-medium">
                    {new Date(
                      selectedTransaction.issueDate
                    ).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Scheduled Return:</span>
                  <span className="ml-2 font-medium">
                    {new Date(
                      selectedTransaction.scheduledReturnDate
                    ).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="label">Actual Return Date</label>
            <input
              type="date"
              {...register("actualReturnDate")}
              max={new Date().toISOString().split("T")[0]}
              className="input"
            />
            {errors.actualReturnDate && (
              <p className="text-red-500 text-sm mt-1">
                {errors.actualReturnDate.message}
              </p>
            )}
          </div>

          {calculatedFine > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900 mb-2">
                    Fine Applicable
                  </h3>
                  <p className="text-sm text-red-800 mb-3">
                    The book is being returned after the scheduled return date.
                    A fine of{" "}
                    <span className="font-bold">₹{calculatedFine}</span> is
                    applicable (₹10 per day).
                  </p>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register("finePaid")}
                      className="h-5 w-5 text-red-600 rounded"
                    />
                    <span className="font-medium text-red-900">
                      Fine Paid (₹{calculatedFine})
                    </span>
                  </label>
                  <p className="text-xs text-red-700 mt-2">
                    * This checkbox must be checked to complete the return
                  </p>
                </div>
              </div>
            </div>
          )}

          {calculatedFine === 0 && selectedTransaction && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5 text-green-600" />
                <span className="text-green-800 font-medium">
                  No fine applicable - On-time return
                </span>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Return Policy:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Fine: ₹10 per day for late returns</li>
              <li>• Returns cannot be completed until fines are paid</li>
              <li>
                • Fine must be paid checkbox must be checked if fine is
                applicable
              </li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={!selectedTransaction}
            className="btn btn-primary flex items-center space-x-2"
          >
            <BookOpen className="h-5 w-5" />
            <span>Process Return</span>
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

export default ReturnBook;
