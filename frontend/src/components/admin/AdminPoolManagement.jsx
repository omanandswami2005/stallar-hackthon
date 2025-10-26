import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { poolService } from "../../services/poolService";
import { adminService } from "../../services/adminService";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import { formatCurrency, formatDate } from "../../utils/helpers";

const AdminPoolManagement = () => {
  const { user } = useAuth();
  const [pools, setPools] = useState([]);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("pools");
  const [poolFilter, setPoolFilter] = useState("all");
  const [selectedPool, setSelectedPool] = useState(null);
  const [showPoolModal, setShowPoolModal] = useState(false);

  useEffect(() => {
    if (user) {
      loadPoolData();
    }
  }, [user, poolFilter]);

  const loadPoolData = async () => {
    setLoading(true);
    setError("");

    try {
      // Load pools
      const poolsResult = await poolService.getPools(
        poolFilter === "all" ? undefined : poolFilter
      );
      if (poolsResult.data) {
        setPools(poolsResult.data);
      } else {
        // Generate demo pools if API fails
        setPools(generateDemoPools());
      }

      // Load reports if on reports tab
      if (activeTab === "reports") {
        loadReports();
      }
    } catch (err) {
      setError("Failed to load pool data");
    } finally {
      setLoading(false);
    }
  };

  const loadReports = async () => {
    try {
      const statsResult = await adminService.getPlatformStats();
      if (statsResult.data) {
        setReports(generatePoolReports(statsResult.data));
      }
    } catch (error) {
      console.error("Failed to load reports:", error);
    }
  };

  const generateDemoPools = () => {
    return [
      {
        id: 1,
        name: "Computer Science Excellence Fund",
        description:
          "Supporting outstanding CS students with scholarships and learning rewards",
        target_amount: 5000,
        current_amount: 3750,
        status: "active",
        created_at: "2024-01-15T10:00:00Z",
        creator: { first_name: "Sarah", last_name: "Chen" },
        contributor_count: 15,
        scholarship_count: 8,
        category: "Computer Science",
      },
      {
        id: 2,
        name: "Engineering Innovation Pool",
        description:
          "Fostering innovation in engineering education through blockchain rewards",
        target_amount: 8000,
        current_amount: 2400,
        status: "active",
        created_at: "2024-02-01T14:30:00Z",
        creator: { first_name: "Marcus", last_name: "Johnson" },
        contributor_count: 8,
        scholarship_count: 3,
        category: "Engineering",
      },
      {
        id: 3,
        name: "Data Science Bootcamp Fund",
        description: "Supporting students learning data science and analytics",
        target_amount: 3000,
        current_amount: 3000,
        status: "completed",
        created_at: "2024-01-10T09:15:00Z",
        creator: { first_name: "Elena", last_name: "Rodriguez" },
        contributor_count: 12,
        scholarship_count: 15,
        category: "Data Science",
      },
      {
        id: 4,
        name: "Blockchain Development Pool",
        description: "Encouraging blockchain and Web3 development skills",
        target_amount: 4500,
        current_amount: 1200,
        status: "pending",
        created_at: "2024-02-20T16:45:00Z",
        creator: { first_name: "David", last_name: "Kim" },
        contributor_count: 4,
        scholarship_count: 0,
        category: "Blockchain",
      },
    ];
  };

  const generatePoolReports = (platformStats) => {
    return {
      totalPools: platformStats.totalPools || 45,
      activePools: platformStats.activePools || 32,
      completedPools: 8,
      pendingPools: 5,
      totalFunding: platformStats.totalContributions || 89650,
      totalDistributed: platformStats.totalScholarships || 67890,
      averagePoolSize: 2500,
      averageCompletionTime: 45, // days
      topCategories: [
        { name: "Computer Science", pools: 12, funding: 25000 },
        { name: "Engineering", pools: 8, funding: 18500 },
        { name: "Data Science", pools: 6, funding: 15000 },
        { name: "Business", pools: 5, funding: 12000 },
        { name: "Mathematics", pools: 4, funding: 8500 },
      ],
      monthlyTrends: [
        { month: "Jan", pools: 8, funding: 15000 },
        { month: "Feb", pools: 12, funding: 22000 },
        { month: "Mar", pools: 15, funding: 28000 },
        { month: "Apr", pools: 10, funding: 24500 },
      ],
    };
  };

  const handlePoolAction = async (poolId, action) => {
    try {
      let result;
      switch (action) {
        case "approve":
          result = await poolService.updatePoolStatus(poolId, "active");
          break;
        case "suspend":
          result = await poolService.updatePoolStatus(poolId, "suspended");
          break;
        case "close":
          result = await poolService.updatePoolStatus(poolId, "closed");
          break;
        default:
          return;
      }

      if (result.data) {
        loadPoolData(); // Refresh pools
        alert(`Pool ${action}d successfully`);
      } else {
        alert(result.error?.message || `Failed to ${action} pool`);
      }
    } catch (error) {
      alert(`Failed to ${action} pool`);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      active: "success",
      pending: "warning",
      completed: "primary",
      suspended: "danger",
      closed: "default",
    };
    return (
      <Badge variant={variants[status] || "default"} size="sm">
        {status}
      </Badge>
    );
  };

  const getProgressPercentage = (current, target) => {
    return Math.min(100, (current / target) * 100);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pool Management</h2>
          <p className="text-gray-600 mt-1">
            Monitor and manage scholarship pools across the platform
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: "pools", label: "Pool Overview" },
            { id: "reports", label: "Reports & Analytics" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Pool Overview Tab */}
      {activeTab === "pools" && (
        <div className="space-y-6">
          {/* Filter Controls */}
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              {["all", "active", "pending", "completed", "suspended"].map(
                (filter) => (
                  <Button
                    key={filter}
                    size="sm"
                    variant={poolFilter === filter ? "default" : "outline"}
                    onClick={() => setPoolFilter(filter)}
                    className="capitalize"
                  >
                    {filter}
                  </Button>
                )
              )}
            </div>
            <div className="text-sm text-gray-600">
              {pools.length} pools found
            </div>
          </div>

          {/* Pools Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pools.map((pool) => (
              <Card
                key={pool.id}
                className="p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      {pool.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {pool.description}
                    </p>
                  </div>
                  {getStatusBadge(pool.status)}
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">
                      {formatCurrency(pool.current_amount)} /{" "}
                      {formatCurrency(pool.target_amount)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${getProgressPercentage(
                          pool.current_amount,
                          pool.target_amount
                        )}%`,
                      }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {Math.round(
                      getProgressPercentage(
                        pool.current_amount,
                        pool.target_amount
                      )
                    )}
                    % funded
                  </div>
                </div>

                {/* Pool Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <div className="text-gray-600">Contributors</div>
                    <div className="font-semibold">
                      {pool.contributor_count || 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-600">Scholarships</div>
                    <div className="font-semibold">
                      {pool.scholarship_count || 0}
                    </div>
                  </div>
                </div>

                {/* Pool Info */}
                <div className="text-xs text-gray-500 mb-4">
                  <div>
                    Created by {pool.creator?.first_name}{" "}
                    {pool.creator?.last_name}
                  </div>
                  <div>Created on {formatDate(pool.created_at)}</div>
                  <div>Category: {pool.category}</div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedPool(pool);
                      setShowPoolModal(true);
                    }}
                    className="flex-1"
                  >
                    View Details
                  </Button>
                  {pool.status === "pending" && (
                    <Button
                      size="sm"
                      onClick={() => handlePoolAction(pool.id, "approve")}
                    >
                      Approve
                    </Button>
                  )}
                  {pool.status === "active" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePoolAction(pool.id, "suspend")}
                    >
                      Suspend
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {pools.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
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
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No Pools Found
              </h3>
              <p className="text-gray-600">
                No pools match the current filter criteria.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === "reports" && reports && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {reports.totalPools}
              </div>
              <div className="text-sm text-gray-600">Total Pools</div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {reports.activePools}
              </div>
              <div className="text-sm text-gray-600">Active Pools</div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {formatCurrency(reports.totalFunding)}
              </div>
              <div className="text-sm text-gray-600">Total Funding</div>
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {formatCurrency(reports.averagePoolSize)}
              </div>
              <div className="text-sm text-gray-600">Avg Pool Size</div>
            </Card>
          </div>

          {/* Category Performance */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Performance by Category
            </h3>
            <div className="space-y-4">
              {reports.topCategories.map((category, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-800">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {category.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {category.pools} pools
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-green-600">
                      {formatCurrency(category.funding)}
                    </div>
                    <div className="text-sm text-gray-500">total funding</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Monthly Trends */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Monthly Trends
            </h3>
            <div className="space-y-4">
              {reports.monthlyTrends.map((month, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border-l-4 border-blue-500 bg-blue-50"
                >
                  <div>
                    <div className="font-medium text-gray-900">
                      {month.month} 2024
                    </div>
                    <div className="text-sm text-gray-600">
                      {month.pools} new pools created
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-blue-600">
                      {formatCurrency(month.funding)}
                    </div>
                    <div className="text-sm text-gray-500">funding raised</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Pool Details Modal */}
      {showPoolModal && selectedPool && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {selectedPool.name}
                </h3>
                {getStatusBadge(selectedPool.status)}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPoolModal(false)}
              >
                ✕
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                <p className="text-gray-600">{selectedPool.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">
                    Funding Progress
                  </h4>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatCurrency(selectedPool.current_amount)}
                  </div>
                  <div className="text-sm text-gray-600">
                    of {formatCurrency(selectedPool.target_amount)} target
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">
                    Community Impact
                  </h4>
                  <div className="text-sm text-gray-600">
                    <div>{selectedPool.contributor_count} contributors</div>
                    <div>
                      {selectedPool.scholarship_count} scholarships awarded
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">
                  Pool Information
                </h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>
                    Created by: {selectedPool.creator?.first_name}{" "}
                    {selectedPool.creator?.last_name}
                  </div>
                  <div>Created on: {formatDate(selectedPool.created_at)}</div>
                  <div>Category: {selectedPool.category}</div>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                {selectedPool.status === "pending" && (
                  <>
                    <Button
                      onClick={() => {
                        handlePoolAction(selectedPool.id, "approve");
                        setShowPoolModal(false);
                      }}
                    >
                      Approve Pool
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        handlePoolAction(selectedPool.id, "suspend");
                        setShowPoolModal(false);
                      }}
                    >
                      Reject Pool
                    </Button>
                  </>
                )}
                {selectedPool.status === "active" && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      handlePoolAction(selectedPool.id, "suspend");
                      setShowPoolModal(false);
                    }}
                  >
                    Suspend Pool
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => setShowPoolModal(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminPoolManagement;
