import React, { useState, useEffect } from "react";
import { reportsAPI } from "../../services/api";
import { BookOpen, Search } from "lucide-react";

const BooksReport = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await reportsAPI.getBooks();
      setBooks(response.data.data);
    } catch (error) {
      console.error("Error fetching books:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBooks = books.filter(
    (book) =>
      book.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.serialNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Books Master List
          </h1>
          <p className="text-gray-600 mt-2">
            Complete list of all books in the library
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg">
          <BookOpen className="h-5 w-5 text-blue-600" />
          <span className="font-semibold text-blue-900">
            Total Books: {books.length}
          </span>
        </div>
      </div>

      <div className="card">
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, author, or serial number..."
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
                <th className="table-cell font-semibold">Serial No</th>
                <th className="table-cell font-semibold">Name</th>
                <th className="table-cell font-semibold">Author</th>
                <th className="table-cell font-semibold">Cost (₹)</th>
                <th className="table-cell font-semibold">Procurement Date</th>
                <th className="table-cell font-semibold">Quantity</th>
                <th className="table-cell font-semibold">Available</th>
                <th className="table-cell font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBooks.map((book) => (
                <tr key={book._id} className="hover:bg-gray-50">
                  <td className="table-cell font-medium">{book.serialNo}</td>
                  <td className="table-cell">{book.name}</td>
                  <td className="table-cell">{book.author}</td>
                  <td className="table-cell">₹{book.cost.toFixed(2)}</td>
                  <td className="table-cell">
                    {new Date(book.procurementDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell">{book.quantity}</td>
                  <td className="table-cell">{book.available}</td>
                  <td className="table-cell">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        book.status
                      )}`}
                    >
                      {book.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredBooks.length === 0 && (
            <div className="text-center py-8 text-gray-500">No books found</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BooksReport;
