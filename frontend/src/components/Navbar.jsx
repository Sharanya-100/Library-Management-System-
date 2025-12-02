import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  BookOpen,
  LogOut,
  Menu,
  X,
  Users,
  FileText,
  ArrowLeftRight,
} from "lucide-react";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  const navItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: BookOpen,
      show: true,
    },
    {
      name: "Maintenance",
      path: "/maintenance/members",
      icon: Users,
      show: isAdmin(),
      subItems: [
        { name: "Members", path: "/maintenance/members" },
        { name: "Products", path: "/maintenance/products" },
        { name: "Users", path: "/maintenance/users" },
      ],
    },
    {
      name: "Transactions",
      path: "/transactions/check-availability",
      icon: ArrowLeftRight,
      show: true,
      subItems: [
        {
          name: "Check Availability",
          path: "/transactions/check-availability",
        },
        { name: "Issue Book", path: "/transactions/issue" },
        { name: "Return Book", path: "/transactions/return" },
      ],
    },
    {
      name: "Reports",
      path: "/reports/books",
      icon: FileText,
      show: true,
      subItems: [
        { name: "Books", path: "/reports/books" },
        { name: "Movies", path: "/reports/movies" },
        { name: "Active Memberships", path: "/reports/active-memberships" },
        { name: "Active Issues", path: "/reports/active-issues" },
        { name: "Overdue Returns", path: "/reports/overdue-returns" },
      ],
    },
  ];

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-2">
            <BookOpen className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-800">Library MS</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems
              .filter((item) => item.show)
              .map((item) => (
                <div key={item.name} className="relative group">
                  <Link
                    to={item.path}
                    className={`flex items-center space-x-1 px-4 py-2 rounded-lg transition-colors ${
                      isActive(item.path.split("/")[1])
                        ? "bg-primary-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>

                  {/* Dropdown */}
                  {item.subItems && (
                    <div className="absolute left-0 mt-1 w-56 bg-white rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="py-2">
                        {item.subItems.map((subItem) => (
                          <Link
                            key={subItem.path}
                            to={subItem.path}
                            className={`block px-4 py-2 text-sm ${
                              location.pathname === subItem.path
                                ? "bg-primary-50 text-primary-700 font-medium"
                                : "text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            {subItem.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>

          {/* User Info & Logout */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">
                {user?.username}
              </div>
              <div className="text-xs text-gray-500">
                {isAdmin() ? "Administrator" : "User"}
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            {navItems
              .filter((item) => item.show)
              .map((item) => (
                <div key={item.name} className="mb-2">
                  <Link
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-2 px-4 py-3 rounded-lg ${
                      isActive(item.path.split("/")[1])
                        ? "bg-primary-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                  {item.subItems && (
                    <div className="ml-8 mt-1 space-y-1">
                      {item.subItems.map((subItem) => (
                        <Link
                          key={subItem.path}
                          to={subItem.path}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`block px-4 py-2 text-sm rounded-lg ${
                            location.pathname === subItem.path
                              ? "bg-primary-50 text-primary-700 font-medium"
                              : "text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          {subItem.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            <div className="mt-4 pt-4 border-t">
              <div className="px-4 mb-3">
                <div className="text-sm font-medium text-gray-900">
                  {user?.username}
                </div>
                <div className="text-xs text-gray-500">
                  {isAdmin() ? "Administrator" : "User"}
                </div>
              </div>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
