import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { poolService } from "../../services/poolService";
import { stellarService } from "../../services/stellarService";
import Card from "../common/Card";
import Button from "../common/Button";
import AchievementSystem from "../recognition/AchievementSystem";
import { formatCurrency, formatDate } from "../../utils/helpers";
import { useNavigate } from "react-router-dom";

const ContributorDashboard = () => {
  const { user, walletConnected } = useAuth();
  const navigate = useNavigate();
  const [contributorData, setContributorData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      loadContributorData();
    }
  }, [user, walletConnected]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadContributorData = async () => {
    setLoading(true);
    setError("");

    try {
      const [contributionsResult, poolsResult, walletResult] =
        await Promise.allSettled([
          poolService.getUserContributions(),
          poolService.getPools("active", 20),
          walletConnected && user?.stellarAddress
            ? stellarService.getAccountBalance(user.stellarAddress)
            : Promise.resolve({ success: false }),
        ]);

      const contributions =
        contributionsResult.status === "fulfilled"
          ? contributionsResult.value.data || []
          : [];

      const pools =
        poolsResult.status === "fulfilled" ? poolsResult.value.data || [] : [];

      const walletData =
        walletResult.status === "fulfilled" && walletResult.value.success
          ? walletResult.value
          : { balances: [] };

      // Calculate contributor statistics
      const totalContributed = contributions.reduce(
        (sum, contrib) => sum + parseFloat(contrib.amount),
        0
      );

      const uniquePools = [...new Set(contributions.map((c) => c.pool?.id))]
        .length;

      const contributionsByMonth = contributions.reduce((acc, contrib) => {
        const month = new Date(contrib.created_at).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
        });
        acc[month] = (acc[month] || 0) + parseFloat(contrib.amount);
        return acc;
      }, {});

      // Calculate impact metrics
      const impactMetrics = {
        studentsHelped: 0, // This would come from scholarship distributions
        poolsSupported: uniquePools,
        averageContribution:
          contributions.length > 0
            ? totalContributed / contributions.length
            : 0,
        contributionFrequency: contributions.length,
      };

      // Get recognition level based on contribution amount
      const recognitionLevel = getRecognitionLevel(totalContributed);

      setContributorData({
        contributions,
        pools,
        walletData,
        stats: {
          totalContributed,
          uniquePools,
          contributionsByMonth,
          impactMetrics,
          recognitionLevel,
        },
      });
    } catch (error) {
      setError("Failed to load contributor data");
    } finally {
      setLoading(false);
    }
  };

  const getRecognitionLevel = (totalAmount) => {
    if (totalAmount >= 1000)
      return {
        level: "Platinum",
        color: "text-purple-600",
        bgColor: "bg-purple-100",
      };
    if (totalAmount >= 500)
      return {
        level: "Gold",
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
      };
    if (totalAmount >= 100)
      return {
        level: "Silver",
        color: "text-gray-600",
        bgColor: "bg-gray-100",
      };
    if (totalAmount >= 10)
      return {
        level: "Bronze",
        color: "text-orange-600",
        bgColor: "bg-orange-100",
      };
    return {
      level: "Supporter",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    };
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const stats = contributorData?.stats || {};
  const contributions = contributorData?.contributions || [];
  const pools = contributorData?.pools || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Contributor Dashboard
          </h2>
          <p className="text-gray-600 mt-1">
            Track your impact and support educational opportunities
          </p>
        </div>
        <Button onClick={() => navigate("/pools")}>Browse Pools</Button>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="p-4 bg-red-50 border-red-200">
          <p className="text-red-700">{error}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={loadContributorData}
            className="mt-2"
          >
            Retry
          </Button>
        </Card>
      )}

      {/* Recognition Badge */}
      {stats.recognitionLevel && (
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center ${stats.recognitionLevel.bgColor}`}
              >
                <svg
                  className={`w-8 h-8 ${stats.recognitionLevel.color}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {stats.recognitionLevel.level} Contributor
                </h3>
                <p className="text-gray-600">
                  Thank you for supporting {stats.uniquePools} scholarship
                  pools!
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.totalContributed)}
              </div>
              <div className="text-sm text-gray-600">Total Contributed</div>
            </div>
          </div>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">
            {formatCurrency(stats.totalContributed || 0)}
          </div>
          <div className="text-sm text-gray-600">Total Contributed</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">
            {stats.uniquePools || 0}
          </div>
          <div className="text-sm text-gray-600">Pools Supported</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">
            {stats.impactMetrics?.studentsHelped || 0}
          </div>
          <div className="text-sm text-gray-600">Students Helped</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-orange-600 mb-2">
            {contributions.length}
          </div>
          <div className="text-sm text-gray-600">Contributions Made</div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Contributions */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Recent Contributions
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/pools")}
              >
                Make Contribution
              </Button>
            </div>

            {contributions.length === 0 ? (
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
                      d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <p className="text-gray-500 mb-4">No contributions yet</p>
                <p className="text-sm text-gray-400 mb-6">
                  Start making a difference by contributing to scholarship pools
                </p>
                <Button onClick={() => navigate("/pools")}>
                  Browse Scholarship Pools
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {contributions.slice(0, 10).map((contribution, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <svg
                          className="w-5 h-5 text-green-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                          />
                        </svg>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {contribution.pool?.name || "Scholarship Pool"}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatDate(contribution.created_at)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-green-600">
                        {formatCurrency(contribution.amount)}
                      </div>
                      {contribution.stellar_transaction_id && (
                        <div className="text-xs text-gray-400 font-mono">
                          TX: {contribution.stellar_transaction_id.slice(0, 8)}
                          ...
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Impact Summary */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Your Impact
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Average Contribution</span>
                <span className="font-medium">
                  {formatCurrency(
                    stats.impactMetrics?.averageContribution || 0
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Contribution Frequency</span>
                <span className="font-medium">
                  {stats.impactMetrics?.contributionFrequency || 0} times
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Pools Supported</span>
                <span className="font-medium">{stats.uniquePools || 0}</span>
              </div>
            </div>
          </Card>

          {/* Active Pools */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Active Pools
            </h3>
            {pools.length === 0 ? (
              <p className="text-gray-500 text-sm">No active pools available</p>
            ) : (
              <div className="space-y-3">
                {pools.slice(0, 5).map((pool, index) => {
                  const progress =
                    pool.target_amount > 0
                      ? (pool.current_balance / pool.target_amount) * 100
                      : 0;

                  return (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-medium text-gray-900 text-sm mb-1">
                        {pool.name}
                      </div>
                      <div className="flex justify-between text-xs text-gray-600 mb-2">
                        <span>
                          {formatCurrency(pool.current_balance)} raised
                        </span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1">
                        <div
                          className="bg-blue-600 h-1 rounded-full"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Recognition Milestones */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recognition Milestones
            </h3>
            <div className="space-y-3">
              {[
                { level: "Bronze", amount: 10, color: "text-orange-600" },
                { level: "Silver", amount: 100, color: "text-gray-600" },
                { level: "Gold", amount: 500, color: "text-yellow-600" },
                { level: "Platinum", amount: 1000, color: "text-purple-600" },
              ].map((milestone, index) => {
                const achieved =
                  (stats.totalContributed || 0) >= milestone.amount;
                const progress = Math.min(
                  ((stats.totalContributed || 0) / milestone.amount) * 100,
                  100
                );

                return (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span
                        className={`text-sm font-medium ${
                          achieved ? milestone.color : "text-gray-400"
                        }`}
                      >
                        {milestone.level}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatCurrency(milestone.amount)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1">
                      <div
                        className={`h-1 rounded-full ${
                          achieved ? "bg-green-500" : "bg-blue-500"
                        }`}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Achievement System */}
      <div className="mt-8">
        <AchievementSystem
          user={user}
          contributorStats={{
            totalContributed: stats.totalContributed,
            uniquePools: stats.uniquePools,
            contributionCount: contributions.length,
          }}
        />
      </div>
    </div>
  );
};

export default ContributorDashboard;
