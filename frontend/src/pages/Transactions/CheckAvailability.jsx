import React, { useState } from "react";
import { productsAPI } from "../../services/api";
import { useForm } from "react-hook-form";
import { Search, CheckCircle, XCircle } from "lucide-react";
import Modal from "../../components/Modal";

const CheckAvailability = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [modal, setModal] = useState({
    isOpen: false,
    type: "",
    title: "",
    message: "",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const showModal = (type, title, message) => {
    setModal({ isOpen: true, type, title, message });
  };

  const closeModal = () => {
    setModal({ ...modal, isOpen: false });
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setSearched(true);
    try {
      const params = {};
      if (data.name) params.name = data.name;
      if (data.author) params.author = data.author;

      const response = await productsAPI.checkAvailability(params);
      setResults(response.data.data);

      if (response.data.data.length === 0) {
        showModal(
          "info",
          "No Results",
          "No products found matching your search criteria"
        );
      }
    } catch (error) {
      showModal(
        "error",
        "Error",
        error.response?.data?.message || "Search failed"
      );
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Check Availability</h1>
        <p className="text-gray-600 mt-2">
          Search for books or movies to check their availability
        </p>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Search Criteria
        </h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Product Name</label>
              <input
                {...register("name")}
                className="input"
                placeholder="Enter book/movie name"
              />
            </div>

            <div>
              <label className="label">Author/Director</label>
              <input
                {...register("author")}
                className="input"
                placeholder="Enter author/director name"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Search className="h-5 w-5" />
            <span>{loading ? "Searching..." : "Search"}</span>
          </button>
        </form>
      </div>

      {searched && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Search Results
          </h2>

          {results.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <XCircle className="h-16 w-16 mx-auto mb-4 text-gray-400" />
              <p className="text-lg">No products found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead className="table-header">
                  <tr>
                    <th className="table-cell font-semibold">Serial No</th>
                    <th className="table-cell font-semibold">Name</th>
                    <th className="table-cell font-semibold">
                      Author/Director
                    </th>
                    <th className="table-cell font-semibold">Type</th>
                    <th className="table-cell font-semibold">
                      Available Copies
                    </th>
                    <th className="table-cell font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {results.map((product) => (
                    <tr key={product._id} className="hover:bg-gray-50">
                      <td className="table-cell font-medium">
                        {product.serialNo}
                      </td>
                      <td className="table-cell">{product.name}</td>
                      <td className="table-cell">{product.author}</td>
                      <td className="table-cell">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.type === "Book"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-purple-100 text-purple-800"
                          }`}
                        >
                          {product.type}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className="font-semibold">
                          {product.available}
                        </span>
                      </td>
                      <td className="table-cell">
                        {product.isAvailable ? (
                          <div className="flex items-center space-x-2 text-green-600">
                            <CheckCircle className="h-5 w-5" />
                            <span className="font-medium">Available</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2 text-red-600">
                            <XCircle className="h-5 w-5" />
                            <span className="font-medium">Not Available</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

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

export default CheckAvailability;
