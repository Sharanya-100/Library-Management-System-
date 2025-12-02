import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { reportsAPI } from "../services/api";
import {
  BookOpen,
  Film,
  Users,
  ArrowLeftRight,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await reportsAPI.getStatistics();
      setStats(response.data.data);
    } catch (error) {
      console.error("Error fetching statistics:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Books",
      value: stats?.totalBooks || 0,
      icon: BookOpen,
      color: "bg-blue-500",
      show: true,
    },
    {
      title: "Total Movies",
      value: stats?.totalMovies || 0,
      icon: Film,
      color: "bg-purple-500",
      show: true,
    },
    {
      title: "Active Members",
      value: stats?.activeMembers || 0,
      icon: Users,
      color: "bg-green-500",
      show: true,
    },
    {
      title: "Active Issues",
      value: stats?.activeIssues || 0,
      icon: ArrowLeftRight,
      color: "bg-yellow-500",
      show: true,
    },
    {
      title: "Overdue Returns",
      value: stats?.overdueReturns || 0,
      icon: AlertTriangle,
      color: "bg-red-500",
      show: true,
    },
  ];

  const moduleCards = [
    {
      title: "Maintenance",
      description: "Manage members, products, and system users",
      icon: Users,
      color: "from-blue-500 to-blue-600",
      link: "/maintenance/members",
      show: isAdmin(),
    },
    {
      title: "Transactions",
      description: "Issue books, process returns, and check availability",
      icon: ArrowLeftRight,
      color: "from-green-500 to-green-600",
      link: "/transactions/check-availability",
      show: true,
    },
    {
      title: "Reports",
      description: "View comprehensive reports and analytics",
      icon: BookOpen,
      color: "from-purple-500 to-purple-600",
      link: "/reports/books",
      show: true,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome, {user?.username}!
        </h1>
        <p className="text-gray-600">
          {isAdmin() ? "Administrator Dashboard" : "User Dashboard"} -
          Enterprise Library Management System
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards
          .filter((card) => card.show)
          .map((card, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`${card.color} p-3 rounded-lg`}>
                  <card.icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {card.value}
              </div>
              <div className="text-sm text-gray-600">{card.title}</div>
            </div>
          ))}
      </div>

      {/* Module Cards */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {moduleCards
            .filter((card) => card.show)
            .map((card, index) => (
              <Link
                key={index}
                to={card.link}
                className="group bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
              >
                <div
                  className={`bg-gradient-to-r ${card.color} p-6 text-white`}
                >
                  <card.icon className="h-12 w-12 mb-4" />
                  <h3 className="text-xl font-bold mb-2">{card.title}</h3>
                </div>
                <div className="p-6">
                  <p className="text-gray-600 group-hover:text-gray-900 transition-colors">
                    {card.description}
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/transactions/check-availability"
            className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <CheckCircle className="h-6 w-6 text-green-600" />
            <span className="font-medium text-gray-700">
              Check Book Availability
            </span>
          </Link>
          <Link
            to="/transactions/issue"
            className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeftRight className="h-6 w-6 text-blue-600" />
            <span className="font-medium text-gray-700">Issue Book</span>
          </Link>
          <Link
            to="/transactions/return"
            className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeftRight className="h-6 w-6 text-purple-600" />
            <span className="font-medium text-gray-700">Return Book</span>
          </Link>
          <Link
            to="/reports/active-issues"
            className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <BookOpen className="h-6 w-6 text-yellow-600" />
            <span className="font-medium text-gray-700">
              View Active Issues
            </span>
          </Link>
          <Link
            to="/reports/overdue-returns"
            className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <AlertTriangle className="h-6 w-6 text-red-600" />
            <span className="font-medium text-gray-700">
              View Overdue Returns
            </span>
          </Link>
          {isAdmin() && (
            <Link
              to="/maintenance/members"
              className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Users className="h-6 w-6 text-indigo-600" />
              <span className="font-medium text-gray-700">Manage Members</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
