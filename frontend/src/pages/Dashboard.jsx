import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { dashboardService } from "../services/dashboardService-static";
import { poolService } from "../services/poolService-hybrid";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import WalletConnection from "../components/wallet/WalletConnection";
import WalletSetupGuide from "../components/wallet/WalletSetupGuide";
import VerificationStatus from "../components/auth/VerificationStatus";
import OnboardingProgress from "../components/onboarding/OnboardingProgress";
import ContributorDashboard from "../components/dashboard/ContributorDashboard";
import ContributorLeaderboard from "../components/recognition/ContributorLeaderboard";
import GraduateContribution from "../components/graduate/GraduateContribution";
import { formatCurrency, formatDate } from "../utils/helpers";
import { useNavigate, useLocation } from "react-router-dom";

const Dashboard = () => {
  const { user, walletConnected } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showWelcomeMessage, setShowWelcomeMessage] = useState(false);

  // Get redirect message from login
  const redirectMessage = location.state?.message;
  const showVerificationStatus = location.state?.showVerificationStatus;
  const showWalletConnection = location.state?.showWalletConnection;

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, walletConnected]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await dashboardService.getDashboardData(user);

      if (result.success) {
        setDashboardData(result.data);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 bg-gray-200 dark:bg-gray-700 rounded"
              ></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  const stats = dashboardData?.quizStats || {};
  const walletStats = dashboardData?.walletStats || {};
  const scholarshipStats = dashboardData?.scholarshipStats || {};
  const recentActivity = dashboardData?.recentActivity || [];
  const opportunities = dashboardData?.opportunities || [];

  // Show contributor dashboard for contributors
  if (user?.role === "contributor") {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Welcome back, {user?.first_name || "Contributor"}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Track your contributions and impact on student education
          </p>
        </div>

        {/* Wallet Connection */}
        <div className="mb-8">
          <WalletConnection />
        </div>

        {/* Contributor Dashboard */}
        <ContributorDashboard />

        {/* Leaderboard */}
        <div className="mt-8">
          <ContributorLeaderboard limit={10} />
        </div>
      </div>
    );
  }

  // Show graduate contribution interface for graduates
  if (user?.role === "graduate" || scholarshipStats.scholarshipCount > 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Wallet Connection */}
        <div className="mb-8">
          <WalletConnection />
        </div>

        {/* Graduate Contribution Interface */}
        <GraduateContribution />
      </div>
    );
  }

  // Default student dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Welcome back, {user?.first_name || "Student"}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Track your learning progress and scholarship opportunities
        </p>
      </div>

      {/* Welcome/Redirect Message */}
      {redirectMessage && (
        <Card
          className={`mb-6 p-4 ${
            showVerificationStatus
              ? "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800"
              : showWalletConnection
              ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
              : "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
          }`}
        >
          <div className="flex items-start space-x-3">
            <div
              className={`p-2 rounded-full ${
                showVerificationStatus
                  ? "bg-yellow-100 dark:bg-yellow-900/50"
                  : showWalletConnection
                  ? "bg-blue-100 dark:bg-blue-900/50"
                  : "bg-green-100 dark:bg-green-900/50"
              }`}
            >
              {showVerificationStatus ? (
                <svg
                  className="w-5 h-5 text-yellow-600 dark:text-yellow-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              ) : showWalletConnection ? (
                <svg
                  className="w-5 h-5 text-blue-600 dark:text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5 text-green-600 dark:text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>
            <div className="flex-1">
              <p
                className={`text-sm font-medium ${
                  showVerificationStatus
                    ? "text-yellow-800 dark:text-yellow-300"
                    : showWalletConnection
                    ? "text-blue-800 dark:text-blue-300"
                    : "text-green-800 dark:text-green-300"
                }`}
              >
                {redirectMessage}
              </p>
              <button
                onClick={() => setShowWelcomeMessage(false)}
                className="mt-2 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              >
                Dismiss
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Onboarding Progress - Show for incomplete onboarding */}
      {(!user?.verification_status ||
        user?.verification_status === "pending" ||
        !walletConnected) && (
        <div className="mb-8">
          <OnboardingProgress />
        </div>
      )}

      {/* Verification Status */}
      <div className="mb-8">
        <VerificationStatus onWalletConnect={loadDashboardData} />
      </div>

      {/* Error Message */}
      {error && (
        <Card className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <p className="text-red-700 dark:text-red-300">{error}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={loadDashboardData}
            className="mt-2"
          >
            Retry
          </Button>
        </Card>
      )}

      {/* Wallet Setup Guide - Show for verified users without wallet */}
      {user?.verification_status === "verified" && !walletConnected && (
        <div className="mb-8">
          <WalletSetupGuide onComplete={loadDashboardData} />
        </div>
      )}

      {/* Wallet Connection - Show for verified users with wallet */}
      {user?.verification_status === "verified" && walletConnected && (
        <div className="mb-8">
          <WalletConnection />
        </div>
      )}

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content - 61.8% */}
        <div className="lg:col-span-2 space-y-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                {stats.completedQuizzes || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Quizzes Completed
              </div>
              {stats.totalAttempts > 0 && (
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  {stats.totalAttempts} total attempts
                </div>
              )}
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                {formatCurrency(stats.totalEarned || 0)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                USDC Earned
              </div>
              {walletStats.connected && (
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  Wallet: {formatCurrency(walletStats.usdcBalance || 0)}
                </div>
              )}
            </Card>
            <Card className="p-6 text-center">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                {scholarshipStats.scholarshipCount || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Scholarships Received
              </div>
              {scholarshipStats.totalReceived > 0 && (
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  {formatCurrency(scholarshipStats.totalReceived)} total
                </div>
              )}
            </Card>
          </div>

          {/* Performance Overview */}
          {stats.averageScore > 0 && (
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Performance Overview
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-400">
                      Average Score
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {stats.averageScore}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-blue-600 dark:bg-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${stats.averageScore}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-400">
                      Success Rate
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {stats.totalAttempts > 0
                        ? Math.round(
                            (stats.completedQuizzes / stats.totalAttempts) * 100
                          )
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-green-600 dark:bg-green-500 h-3 rounded-full transition-all duration-300"
                      style={{
                        width: `${
                          stats.totalAttempts > 0
                            ? (stats.completedQuizzes / stats.totalAttempts) *
                              100
                            : 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Recent Activity */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Recent Activity
            </h2>
            {recentActivity.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 dark:text-gray-600 mb-4">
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
                      d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                </div>
                <p className="text-gray-500 dark:text-gray-400">
                  No activity yet
                </p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                  Complete your first quiz to start earning rewards!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        activity.success
                          ? "bg-green-100 dark:bg-green-900/50"
                          : "bg-red-100 dark:bg-red-900/50"
                      }`}
                    >
                      {activity.type === "quiz" && (
                        <svg
                          className={`w-5 h-5 ${
                            activity.success
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                          />
                        </svg>
                      )}
                      {activity.type === "contribution" && (
                        <svg
                          className="w-5 h-5 text-blue-600 dark:text-blue-400"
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
                      )}
                      {activity.type === "scholarship" && (
                        <svg
                          className="w-5 h-5 text-purple-600 dark:text-purple-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 dark:text-gray-100">
                        {activity.action.charAt(0).toUpperCase() +
                          activity.action.slice(1)}{" "}
                        {activity.title}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {activity.description}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-500">
                        {formatDate(activity.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar - 38.2% */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => navigate("/quizzes")}
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
                Take a Quiz
                <span className="ml-auto bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 text-xs px-2 py-1 rounded-full">
                  3
                </span>
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => navigate("/pools")}
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                Browse Scholarships
                {scholarshipStats.availablePools > 0 && (
                  <span className="ml-auto bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-300 text-xs px-2 py-1 rounded-full">
                    {scholarshipStats.availablePools}
                  </span>
                )}
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={loadDashboardData}
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh Data
              </Button>
            </div>
          </Card>

          {/* Learning Progress by Category */}
          {stats.categoryStats &&
            Object.keys(stats.categoryStats).length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Learning Progress
                </h3>
                <div className="space-y-4">
                  {Object.entries(stats.categoryStats).map(
                    ([category, categoryData]) => {
                      const progress =
                        categoryData.total > 0
                          ? (categoryData.passed / categoryData.total) * 100
                          : 0;
                      return (
                        <div key={category}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600 dark:text-gray-400 capitalize">
                              {category}
                            </span>
                            <span className="text-gray-900 dark:text-gray-100">
                              {Math.round(progress)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                            {categoryData.passed}/{categoryData.total} completed
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </Card>
            )}

          {/* Available Opportunities */}
          {opportunities.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Available Opportunities
              </h3>
              <div className="space-y-3">
                {opportunities.slice(0, 5).map((opportunity, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                    onClick={() => {
                      if (opportunity.type === "quiz") {
                        navigate(`/quiz/${opportunity.id}`);
                      } else {
                        navigate("/pools");
                      }
                    }}
                  >
                    <div className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                      {opportunity.title}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {opportunity.description}
                    </div>
                    {opportunity.reward && (
                      <div className="text-xs text-green-600 dark:text-green-400 font-medium mt-1">
                        Earn {formatCurrency(opportunity.reward)}
                      </div>
                    )}
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-2">
                      {opportunity.action} →
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
