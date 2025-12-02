import React, { useState, useEffect } from "react";
import { productsAPI } from "../../services/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import Modal from "../../components/Modal";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  author: z.string().min(1, "Author/Director is required"),
  type: z.enum(["Book", "Movie"]),
  cost: z.number().min(0, "Cost must be positive"),
  procurementDate: z.string().min(1, "Procurement date is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
});

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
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
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      type: "Book",
      quantity: 1,
    },
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAll();
      setProducts(response.data.data);
    } catch (error) {
      showModal(
        "error",
        "Error",
        error.response?.data?.message || "Failed to fetch products"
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
      const formData = {
        ...data,
        cost: Number(data.cost),
        quantity: Number(data.quantity),
      };

      if (editingProduct) {
        await productsAPI.update(editingProduct._id, formData);
        showModal("success", "Success", "Product updated successfully");
      } else {
        await productsAPI.create(formData);
        showModal("success", "Success", "Product created successfully");
      }
      fetchProducts();
      handleCancel();
    } catch (error) {
      showModal(
        "error",
        "Error",
        error.response?.data?.message || "Operation failed"
      );
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    reset({
      name: product.name,
      author: product.author,
      type: product.type,
      cost: product.cost,
      procurementDate: new Date(product.procurementDate)
        .toISOString()
        .split("T")[0],
      quantity: product.quantity,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await productsAPI.delete(id);
        showModal("success", "Success", "Product deleted successfully");
        fetchProducts();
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
    setEditingProduct(null);
    reset({
      name: "",
      author: "",
      type: "Book",
      cost: 0,
      procurementDate: "",
      quantity: 1,
    });
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.serialNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || product.type === filterType;
    return matchesSearch && matchesType;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "Available":
        return "bg-green-100 text-green-800";
      case "Issued":
        return "bg-yellow-100 text-yellow-800";
      case "Out of Stock":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Add Product</span>
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            {editingProduct ? "Edit Product" : "Add New Product"}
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
                <label className="label">Author/Director</label>
                <input {...register("author")} className="input" />
                {errors.author && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.author.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Type</label>
                <div className="flex space-x-4 mt-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      {...register("type")}
                      value="Book"
                      className="mr-2"
                    />
                    Book
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      {...register("type")}
                      value="Movie"
                      className="mr-2"
                    />
                    Movie
                  </label>
                </div>
                {errors.type && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.type.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Cost (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  {...register("cost", { valueAsNumber: true })}
                  className="input"
                />
                {errors.cost && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.cost.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Procurement Date</label>
                <input
                  type="date"
                  {...register("procurementDate")}
                  className="input"
                />
                {errors.procurementDate && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.procurementDate.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Quantity</label>
                <input
                  type="number"
                  {...register("quantity", { valueAsNumber: true })}
                  className="input"
                  min="1"
                />
                {errors.quantity && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.quantity.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex space-x-3">
              <button type="submit" className="btn btn-primary">
                {editingProduct ? "Update" : "Create"} Product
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
        <div className="mb-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, author, or serial number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="input md:w-48"
          >
            <option value="all">All Types</option>
            <option value="Book">Books</option>
            <option value="Movie">Movies</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-cell font-semibold">Serial No</th>
                <th className="table-cell font-semibold">Name</th>
                <th className="table-cell font-semibold">Author/Director</th>
                <th className="table-cell font-semibold">Type</th>
                <th className="table-cell font-semibold">Cost (₹)</th>
                <th className="table-cell font-semibold">Procurement Date</th>
                <th className="table-cell font-semibold">Quantity</th>
                <th className="table-cell font-semibold">Available</th>
                <th className="table-cell font-semibold">Status</th>
                <th className="table-cell font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50">
                  <td className="table-cell font-medium">{product.serialNo}</td>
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
                  <td className="table-cell">₹{product.cost.toFixed(2)}</td>
                  <td className="table-cell">
                    {new Date(product.procurementDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">{product.quantity}</td>
                  <td className="table-cell">{product.available}</td>
                  <td className="table-cell">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        product.status
                      )}`}
                    >
                      {product.status}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(product._id)}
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
          {filteredProducts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No products found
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

export default Products;
