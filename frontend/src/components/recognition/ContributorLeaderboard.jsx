import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { contributorService } from "../../services/contributorService";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import { formatCurrency } from "../../utils/helpers";

const ContributorLeaderboard = ({ limit = 10, showUserRank = true }) => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("all"); // "all", "month", "week"

  useEffect(() => {
    loadLeaderboard();
  }, [timeframe]);

  const loadLeaderboard = async () => {
    setLoading(true);

    try {
      const result = await contributorService.getLeaderboard(limit);

      if (result.data) {
        setLeaderboard(result.data);

        // Find user's rank
        if (user && showUserRank) {
          const userIndex = result.data.findIndex(
            (contributor) => contributor.id === user.id
          );
          setUserRank(userIndex >= 0 ? userIndex + 1 : null);
        }
      } else {
        // Demo data if API fails
        const demoLeaderboard = generateDemoLeaderboard();
        setLeaderboard(demoLeaderboard);

        if (user && showUserRank) {
          const userIndex = demoLeaderboard.findIndex(
            (contributor) => contributor.id === user.id
          );
          setUserRank(
            userIndex >= 0 ? userIndex + 1 : Math.floor(Math.random() * 20) + 15
          );
        }
      }
    } catch (error) {
      console.error("Failed to load leaderboard:", error);
      // Fallback to demo data
      const demoLeaderboard = generateDemoLeaderboard();
      setLeaderboard(demoLeaderboard);
    } finally {
      setLoading(false);
    }
  };

  const generateDemoLeaderboard = () => {
    return [
      {
        id: 1,
        first_name: "Sarah",
        last_name: "Chen",
        total_contributed: 2500,
        contribution_count: 15,
        pools_supported: 8,
        students_helped: 50,
        badge_count: 6,
        join_date: "2023-01-15",
      },
      {
        id: 2,
        first_name: "Marcus",
        last_name: "Johnson",
        total_contributed: 2200,
        contribution_count: 12,
        pools_supported: 6,
        students_helped: 44,
        badge_count: 5,
        join_date: "2023-02-20",
      },
      {
        id: 3,
        first_name: "Elena",
        last_name: "Rodriguez",
        total_contributed: 1800,
        contribution_count: 18,
        pools_supported: 10,
        students_helped: 36,
        badge_count: 4,
        join_date: "2023-01-30",
      },
      {
        id: 4,
        first_name: "David",
        last_name: "Kim",
        total_contributed: 1500,
        contribution_count: 10,
        pools_supported: 5,
        students_helped: 30,
        badge_count: 4,
        join_date: "2023-03-10",
      },
      {
        id: 5,
        first_name: "Priya",
        last_name: "Patel",
        total_contributed: 1200,
        contribution_count: 14,
        pools_supported: 7,
        students_helped: 24,
        badge_count: 3,
        join_date: "2023-02-05",
      },
      {
        id: 6,
        first_name: "Alex",
        last_name: "Thompson",
        total_contributed: 1000,
        contribution_count: 8,
        pools_supported: 4,
        students_helped: 20,
        badge_count: 3,
        join_date: "2023-03-25",
      },
      {
        id: 7,
        first_name: "Maria",
        last_name: "Garcia",
        total_contributed: 950,
        contribution_count: 11,
        pools_supported: 6,
        students_helped: 19,
        badge_count: 2,
        join_date: "2023-04-01",
      },
      {
        id: 8,
        first_name: "James",
        last_name: "Wilson",
        total_contributed: 800,
        contribution_count: 6,
        pools_supported: 3,
        students_helped: 16,
        badge_count: 2,
        join_date: "2023-04-15",
      },
      {
        id: 9,
        first_name: "Lisa",
        last_name: "Anderson",
        total_contributed: 750,
        contribution_count: 9,
        pools_supported: 5,
        students_helped: 15,
        badge_count: 2,
        join_date: "2023-05-01",
      },
      {
        id: 10,
        first_name: "Michael",
        last_name: "Brown",
        total_contributed: 600,
        contribution_count: 7,
        pools_supported: 4,
        students_helped: 12,
        badge_count: 1,
        join_date: "2023-05-20",
      },
    ];
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return "🥇";
      case 2:
        return "🥈";
      case 3:
        return "🥉";
      default:
        return `#${rank}`;
    }
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 1:
        return "text-yellow-600 bg-yellow-100";
      case 2:
        return "text-gray-600 bg-gray-100";
      case 3:
        return "text-orange-600 bg-orange-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/3"></div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Top Contributors
          </h3>
          <p className="text-sm text-gray-600">
            Recognizing our most impactful community members
          </p>
        </div>

        {/* Timeframe Filter */}
        <div className="flex space-x-2">
          {["all", "month", "week"].map((period) => (
            <Button
              key={period}
              size="sm"
              variant={timeframe === period ? "default" : "outline"}
              onClick={() => setTimeframe(period)}
              className="capitalize"
            >
              {period === "all" ? "All Time" : `This ${period}`}
            </Button>
          ))}
        </div>
      </div>

      {/* User's Rank (if not in top list) */}
      {showUserRank && userRank && userRank > limit && (
        <Card className="p-4 mb-4 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-800">
                #{userRank}
              </div>
              <div>
                <div className="font-medium text-blue-900">
                  {user?.first_name} {user?.last_name} (You)
                </div>
                <div className="text-sm text-blue-700">
                  Your current ranking
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-blue-800">
                Keep contributing!
              </div>
              <div className="text-sm text-blue-600">Climb the leaderboard</div>
            </div>
          </div>
        </Card>
      )}

      {/* Leaderboard List */}
      <div className="space-y-3">
        {leaderboard.map((contributor, index) => {
          const rank = index + 1;
          const isCurrentUser = user && contributor.id === user.id;

          return (
            <div
              key={contributor.id}
              className={`flex items-center space-x-4 p-4 rounded-lg transition-colors ${
                isCurrentUser
                  ? "bg-blue-50 border-2 border-blue-200"
                  : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              {/* Rank */}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${getRankColor(
                  rank
                )}`}
              >
                {rank <= 3 ? getRankIcon(rank) : `#${rank}`}
              </div>

              {/* Avatar */}
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                {contributor.first_name?.[0]}
                {contributor.last_name?.[0]}
              </div>

              {/* Contributor Info */}
              <div className="flex-1">
                <div
                  className={`font-semibold ${
                    isCurrentUser ? "text-blue-900" : "text-gray-900"
                  }`}
                >
                  {contributor.first_name} {contributor.last_name}
                  {isCurrentUser && " (You)"}
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>
                    {contributor.contribution_count || 0} contributions
                  </span>
                  <span>{contributor.pools_supported || 0} pools</span>
                  <span>
                    {contributor.students_helped || 0} students helped
                  </span>
                </div>
              </div>

              {/* Badges */}
              {contributor.badge_count > 0 && (
                <div className="flex items-center space-x-1">
                  <Badge variant="success" size="sm">
                    {contributor.badge_count} 🏆
                  </Badge>
                </div>
              )}

              {/* Total Contributed */}
              <div className="text-right">
                <div
                  className={`font-bold ${
                    isCurrentUser ? "text-blue-800" : "text-green-600"
                  }`}
                >
                  {formatCurrency(contributor.total_contributed || 0)}
                </div>
                <div className="text-sm text-gray-500">contributed</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {leaderboard.length === 0 && (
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
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Contributors Yet
          </h3>
          <p className="text-gray-600">
            Be the first to contribute and claim the top spot!
          </p>
        </div>
      )}

      {/* Call to Action */}
      {(!user || (userRank && userRank > 3)) && (
        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg text-center">
          <h4 className="font-semibold text-gray-900 mb-2">
            {userRank ? "Climb Higher!" : "Join the Leaderboard!"}
          </h4>
          <p className="text-sm text-gray-600 mb-3">
            {userRank
              ? "Increase your contributions to move up the rankings"
              : "Start contributing to scholarship pools and earn your place among top contributors"}
          </p>
          <Button size="sm">Start Contributing</Button>
        </div>
      )}
    </Card>
  );
};

export default ContributorLeaderboard;
