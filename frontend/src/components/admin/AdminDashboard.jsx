import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { adminService } from "../../services/adminService";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Toast from "../common/Toast";
import ThemeToggle from "../common/ThemeToggle";
import ScholarshipApprovalPanel from "./ScholarshipApprovalPanel";
import { formatCurrency, formatDate } from "../../utils/helpers";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [userFilter, setUserFilter] = useState("pending");
  const [toast, setToast] = useState(null);
  const [processingUserId, setProcessingUserId] = useState(null);

  useEffect(() => {
    if (user) {
      loadAdminData();
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === "users") {
      loadUsers();
    } else if (activeTab === "audit") {
      loadAuditLogs();
    }
  }, [activeTab, userFilter]);

  // Note: Users are loaded via loadAdminData on mount and when switching to Users tab

  const loadAdminData = async () => {
    setLoading(true);
    setError("");

    try {
      // Check admin access first
      const accessResult = await adminService.checkAdminAccess();
      if (accessResult.error) {
        setError("Access denied. Admin privileges required.");
        return;
      }

      // Load platform statistics
      const statsResult = await adminService.getPlatformStats();
      if (statsResult.data) {
        setStats(statsResult.data);
      }

      // Load pending users by default
      await loadUsers();
    } catch (err) {
      setError("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      console.log("🔍 Loading users with filter:", userFilter);

      if (userFilter === "pending") {
        const result = await adminService.getPendingUsers();
        console.log("📊 getPendingUsers result:", result);

        if (result.data && Array.isArray(result.data)) {
          console.log("✅ Setting users:", result.data.length, "users");
          console.log("📊 Users data:", result.data);
          setUsers([...result.data]); // Force a new array reference
        } else {
          console.log("❌ No valid data in result, setting empty array");
          console.log("📊 Result structure:", result);
          setUsers([]);
        }
      } else {
        // For other filters, use demo data for now
        const demoUsers = adminService.generateDemoUsers();
        const filteredUsers = demoUsers.filter((user) => {
          if (userFilter === "all") return true;
          return user.verification_status === userFilter;
        });
        console.log("📊 Demo users filtered:", filteredUsers.length, "users");
        setUsers(filteredUsers);
      }
    } catch (error) {
      console.error("Failed to load users:", error);
      setUsers([]);
    }
  };

  const loadAuditLogs = async () => {
    try {
      const result = await adminService.getAuditTrail();
      if (result.data) {
        setAuditLogs(result.data.logs || []);
      }
    } catch (error) {
      console.error("Failed to load audit logs:", error);
    }
  };

  const handleUserDelete = async (userId) => {
    try {
      setProcessingUserId(userId);

      const result = await adminService.deleteUser(userId);
      if (result.data) {
        // Optimistically remove from UI
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        setToast({
          message: "User rejected and removed successfully",
          type: "success",
        });
      } else {
        setToast({
          message: result.error?.message || "Failed to delete user",
          type: "error",
        });
      }
    } catch (error) {
      setToast({ message: "Failed to delete user", type: "error" });
    } finally {
      setProcessingUserId(null);
    }
  };

  const handleUserVerification = async (userId, verified) => {
    try {
      setProcessingUserId(userId);

      const result = await adminService.verifyUser(userId, verified);
      if (result.data) {
        // Refresh users list
        loadUsers();
        setToast({
          message: `User ${verified ? "verified" : "rejected"} successfully`,
          type: "success",
        });
      } else {
        setToast({
          message: result.error?.message || "Failed to update user status",
          type: "error",
        });
      }
    } catch (error) {
      setToast({ message: "Failed to update user status", type: "error" });
    } finally {
      setProcessingUserId(null);
    }
  };

  const getStatusBadge = (user) => {
    // Handle both verification_status and verified fields
    const status =
      user.verification_status || (user.verified ? "verified" : "pending");

    switch (status) {
      case "verified":
        return (
          <Badge variant="success" size="sm">
            Verified
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="warning" size="sm">
            Pending
          </Badge>
        );

      default:
        return (
          <Badge variant="default" size="sm">
            {status}
          </Badge>
        );
    }
  };

  const isUuid = (id) =>
    typeof id === "string" &&
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(
      id
    );

  const getRoleBadge = (role) => {
    const variants = {
      student: "primary",
      contributor: "purple",
      graduate: "orange",
      admin: "danger",
    };
    return (
      <Badge variant={variants[role] || "default"} size="sm">
        {role}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[1.618rem]">
          <div className="animate-pulse space-y-[1.618rem]">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-[1.618rem]">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-24 bg-gray-200 dark:bg-gray-700 rounded"
                ></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[1.618rem]">
          <Card className="p-[2.618rem] text-center">
            <div className="text-red-600 dark:text-red-400 mb-[1.618rem]">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-[1.618rem]">
              {error}
            </p>
            <Button onClick={() => (window.location.href = "/")}>
              Return to Dashboard
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-[1.618rem]">
        {/* Toast notifications */}
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}

        {/* Header */}
        <div className="mb-[1.618rem] flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage users, monitor platform activity, and oversee operations
            </p>
          </div>
          <ThemeToggle />
        </div>

        {/* Navigation Tabs */}
        <div className="mb-[1.618rem] border-b border-gray-200 dark:border-gray-700">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: "overview", label: "Overview" },
              { id: "users", label: "User Management" },
              { id: "scholarships", label: "Scholarship Approvals" },
              { id: "audit", label: "Audit Trail" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && stats && (
          <div className="space-y-[1.618rem]">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-[1.618rem]">
              <Card className="p-[1.618rem] text-center">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {stats.totalUsers?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Total Users
                </div>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                  +{stats.monthlyGrowth?.users || 0}% this month
                </div>
              </Card>

              <Card className="p-[1.618rem] text-center">
                <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-2">
                  {stats.pendingVerifications || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Pending Verifications
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Requires attention
                </div>
              </Card>

              <Card className="p-[1.618rem] text-center">
                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                  {formatCurrency(stats.totalContributions || 0)}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Total Contributions
                </div>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                  +{stats.monthlyGrowth?.contributions || 0}% this month
                </div>
              </Card>

              <Card className="p-[1.618rem] text-center">
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                  {formatCurrency(stats.totalScholarships || 0)}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Scholarships Distributed
                </div>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                  +{stats.monthlyGrowth?.scholarships || 0}% this month
                </div>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card className="p-[1.618rem]">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-[1.618rem]">
                Recent Platform Activity
              </h3>
              <div className="space-y-[1.618rem]">
                {stats.recentActivity?.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-4 p-[1rem] bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                      <svg
                        className="w-5 h-5 text-blue-600 dark:text-blue-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-gray-100">
                        {activity.user}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {activity.details}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(activity.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* User Management Tab */}
        {activeTab === "users" && (
          <div className="space-y-[1.618rem]">
            {/* Filter Controls */}
            <div className="flex justify-between items-center">
              <div className="flex space-x-2">
                {["all", "pending", "verified"].map((filter) => (
                  <Button
                    key={filter}
                    size="sm"
                    variant={userFilter === filter ? "default" : "outline"}
                    onClick={() => setUserFilter(filter)}
                    className="capitalize"
                  >
                    {filter}
                  </Button>
                ))}
              </div>
            </div>

            {/* Simple Users List */}
            <Card className="p-[1.618rem] mb-[1.618rem]">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-[1.618rem]">
                Users List ({users.length})
              </h3>

              {users.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400">
                  No pending users found.
                </p>
              ) : (
                <div className="space-y-[1.618rem]">
                  {users.map((user, index) => (
                    <div
                      key={user.id || index}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-[1.618rem]"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-gray-100">
                            {user.first_name} {user.last_name}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {user.email}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Role: {user.role}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Status: {user.verified ? "Verified" : "Pending"}
                          </p>
                        </div>
                        <div className="flex space-x-2">
                          {!user.verified && (
                            <>
                              <Button
                                size="sm"
                                disabled={
                                  !isUuid(user.id) ||
                                  processingUserId === user.id
                                }
                                onClick={() => {
                                  if (!isUuid(user.id)) {
                                    setToast({
                                      message: "Cannot verify demo users",
                                      type: "warning",
                                    });
                                    return;
                                  }
                                  handleUserVerification(user.id, true);
                                }}
                              >
                                {processingUserId === user.id ? (
                                  <span className="flex items-center">
                                    <svg
                                      className="animate-spin -ml-1 mr-2 h-4 w-4"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                    >
                                      <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                      ></circle>
                                      <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                      ></path>
                                    </svg>
                                    Processing...
                                  </span>
                                ) : (
                                  "Approve"
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={
                                  !isUuid(user.id) ||
                                  processingUserId === user.id
                                }
                                onClick={() => {
                                  if (!isUuid(user.id)) {
                                    setToast({
                                      message: "Cannot delete demo users",
                                      type: "warning",
                                    });
                                    return;
                                  }
                                  handleUserDelete(user.id);
                                }}
                              >
                                {processingUserId === user.id ? (
                                  <span className="flex items-center">
                                    <svg
                                      className="animate-spin -ml-1 mr-2 h-4 w-4"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                    >
                                      <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                      ></circle>
                                      <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                      ></path>
                                    </svg>
                                    Processing...
                                  </span>
                                ) : (
                                  "Reject"
                                )}
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Users Table */}
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Registered
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {console.log(
                      "🎨 Rendering users table, users array:",
                      users,
                      "length:",
                      users.length
                    )}
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-linear-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {user.first_name?.[0]}
                              {user.last_name?.[0]}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.first_name} {user.last_name}
                              </div>
                              <div className="text-sm text-gray-500">
                                ID: {user.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {user.email}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.email.includes(".edu") ||
                            user.email.includes(".ac.") ? (
                              <span className="text-green-600">
                                ✓ Institutional
                              </span>
                            ) : (
                              <span className="text-red-600">
                                ✗ Not institutional
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getRoleBadge(user.role)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(user)}
                          {user.rejection_reason && (
                            <div className="text-xs text-red-600 mt-1">
                              {user.rejection_reason}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(user.created_at)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {!user.verified && (
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                disabled={
                                  !isUuid(user.id) ||
                                  processingUserId === user.id
                                }
                                onClick={() => {
                                  if (!isUuid(user.id)) {
                                    setToast({
                                      message: "Cannot verify demo users",
                                      type: "warning",
                                    });
                                    return;
                                  }
                                  handleUserVerification(user.id, true);
                                }}
                              >
                                {processingUserId === user.id ? (
                                  <span className="flex items-center">
                                    <svg
                                      className="animate-spin -ml-1 mr-2 h-4 w-4"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                    >
                                      <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                      ></circle>
                                      <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                      ></path>
                                    </svg>
                                    Processing...
                                  </span>
                                ) : (
                                  "Approve"
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={
                                  !isUuid(user.id) ||
                                  processingUserId === user.id
                                }
                                onClick={() => {
                                  if (!isUuid(user.id)) {
                                    setToast({
                                      message: "Cannot delete demo users",
                                      type: "warning",
                                    });
                                    return;
                                  }
                                  handleUserDelete(user.id);
                                }}
                              >
                                {processingUserId === user.id ? (
                                  <span className="flex items-center">
                                    <svg
                                      className="animate-spin -ml-1 mr-2 h-4 w-4"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                    >
                                      <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                      ></circle>
                                      <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                      ></path>
                                    </svg>
                                    Processing...
                                  </span>
                                ) : (
                                  "Reject"
                                )}
                              </Button>
                            </div>
                          )}
                          {user.verified && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const reason = prompt("Reason for suspension:");
                                if (reason) {
                                  handleUserVerification(
                                    user.id,
                                    false,
                                    reason
                                  );
                                }
                              }}
                            >
                              Suspend
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {users.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 dark:text-gray-500 mb-4">
                    <svg
                      className="w-16 h-16 mx-auto"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    No Users Found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    No users match the current filter criteria.
                  </p>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Scholarship Approvals Tab */}
        {activeTab === "scholarships" && <ScholarshipApprovalPanel />}

        {/* Audit Trail Tab */}
        {activeTab === "audit" && (
          <div className="space-y-[1.618rem]">
            <Card className="p-[1.618rem]">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-[1.618rem]">
                System Audit Trail
              </h3>
              <div className="space-y-[1.618rem]">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start space-x-4 p-[1.618rem] bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-600 rounded-full flex items-center justify-center">
                      <svg
                        className="w-5 h-5 text-gray-600 dark:text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                          {log.action}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {formatDate(log.timestamp)}
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Admin: {log.admin_user} | Target: {log.target_user}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {log.details}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        IP: {log.ip_address}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {auditLogs.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 dark:text-gray-500 mb-4">
                    <svg
                      className="w-16 h-16 mx-auto"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    No Audit Logs
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    No administrative actions have been logged yet.
                  </p>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
