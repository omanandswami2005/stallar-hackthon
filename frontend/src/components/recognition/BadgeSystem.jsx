import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { contributorService } from "../../services/contributorService";
import { poolService } from "../../services/poolService";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import { formatCurrency, formatDate } from "../../utils/helpers";

const BadgeSystem = ({ showEarnedOnly = false, limit = null }) => {
  const { user } = useAuth();
  const [badges, setBadges] = useState({ earned: [], available: [] });
  const [contributorStats, setContributorStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    if (user) {
      loadBadgeData();
    }
  }, [user]);

  const loadBadgeData = async () => {
    setLoading(true);

    try {
      const [contributionsResult, scholarshipsResult] = await Promise.all([
        poolService.getUserContributions(),
        poolService.getUserScholarships(),
      ]);

      const contributions = contributionsResult.data || [];
      const scholarships = scholarshipsResult.data || [];

      // Calculate contributor stats
      const stats = calculateContributorStats(contributions, scholarships);
      setContributorStats(stats);

      // Calculate badges
      const calculatedBadges = contributorService.calculateBadges(stats);
      setBadges(calculatedBadges);
    } catch (error) {
      console.error("Failed to load badge data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateContributorStats = (contributions, scholarships) => {
    const totalContributed = contributions.reduce(
      (sum, c) => sum + parseFloat(c.amount),
      0
    );
    const totalReceived = scholarships.reduce(
      (sum, s) => sum + parseFloat(s.amount),
      0
    );
    const uniquePools = new Set(contributions.map((c) => c.pool_id)).size;

    const sortedContributions = contributions.sort(
      (a, b) => new Date(a.created_at) - new Date(b.created_at)
    );
    const firstContributionDate =
      sortedContributions.length > 0 ? sortedContributions[0].created_at : null;

    // Calculate months of contribution activity
    const monthsDiff = firstContributionDate
      ? Math.max(
          1,
          Math.ceil(
            (new Date() - new Date(firstContributionDate)) /
              (1000 * 60 * 60 * 24 * 30)
          )
        )
      : 0;

    return {
      totalContributions: contributions.length,
      totalContributed,
      totalReceived,
      poolsSupported: uniquePools,
      studentsHelped: Math.floor(totalContributed / 50),
      firstContributionDate,
      contributionMonths: monthsDiff,
      poolsCreated: 0, // This would come from pool creation data
      scholarshipsReceived: scholarships.length,
    };
  };

  const handleShareBadge = (badge) => {
    setSelectedBadge(badge);
    setShowShareModal(true);
  };

  const shareToSocial = (platform, badge) => {
    const text = `I just earned the "${badge.name}" badge on StellarScholar! 🎉 ${badge.description}`;
    const url = window.location.origin;

    let shareUrl = "";

    switch (platform) {
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          text
        )}&url=${encodeURIComponent(url)}`;
        break;
      case "linkedin":
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          url
        )}&summary=${encodeURIComponent(text)}`;
        break;
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          url
        )}&quote=${encodeURIComponent(text)}`;
        break;
      default:
        return;
    }

    window.open(shareUrl, "_blank", "width=600,height=400");
    setShowShareModal(false);
  };

  const copyToClipboard = (badge) => {
    const text = `I just earned the "${badge.name}" badge on StellarScholar! 🎉 ${badge.description} Check it out at ${window.location.origin}`;
    navigator.clipboard.writeText(text).then(() => {
      alert("Achievement copied to clipboard!");
      setShowShareModal(false);
    });
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const displayBadges = showEarnedOnly
    ? badges.earned
    : [...badges.earned, ...badges.available];
  const limitedBadges = limit ? displayBadges.slice(0, limit) : displayBadges;

  return (
    <div className="space-y-6">
      {/* Badge Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {limitedBadges.map((badge, index) => (
          <Card
            key={index}
            className={`p-4 transition-all duration-200 hover:shadow-md ${
              badge.earned
                ? "bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200"
                : "bg-gray-50 border-gray-200 opacity-75"
            }`}
          >
            <div className="flex items-start space-x-3">
              <div
                className={`text-3xl ${
                  badge.earned ? "" : "grayscale opacity-50"
                }`}
              >
                {badge.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3
                    className={`font-semibold ${
                      badge.earned ? "text-gray-900" : "text-gray-600"
                    }`}
                  >
                    {badge.name}
                  </h3>
                  {badge.earned && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleShareBadge(badge)}
                      className="text-xs px-2 py-1"
                    >
                      Share
                    </Button>
                  )}
                </div>
                <p
                  className={`text-sm ${
                    badge.earned ? "text-gray-700" : "text-gray-500"
                  }`}
                >
                  {badge.description}
                </p>
                {badge.earned && badge.earnedAt && (
                  <p className="text-xs text-gray-500 mt-2">
                    Earned on {formatDate(badge.earnedAt)}
                  </p>
                )}
                {!badge.earned && badge.requirement && (
                  <p className="text-xs text-blue-600 mt-2 font-medium">
                    {badge.requirement}
                  </p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {limitedBadges.length === 0 && (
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
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Badges Yet
          </h3>
          <p className="text-gray-600 mb-4">
            {showEarnedOnly
              ? "You haven't earned any badges yet. Start contributing to unlock achievements!"
              : "Start contributing to scholarship pools to earn your first badge!"}
          </p>
        </div>
      )}

      {/* Badge Progress Summary */}
      {badges.earned.length > 0 && (
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Badge Progress</h3>
              <p className="text-sm text-gray-600">
                You've earned {badges.earned.length} out of{" "}
                {badges.earned.length + badges.available.length} available
                badges
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">
                {Math.round(
                  (badges.earned.length /
                    (badges.earned.length + badges.available.length)) *
                    100
                )}
                %
              </div>
              <div className="text-sm text-gray-600">Complete</div>
            </div>
          </div>
          <div className="mt-3">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${
                    (badges.earned.length /
                      (badges.earned.length + badges.available.length)) *
                    100
                  }%`,
                }}
              ></div>
            </div>
          </div>
        </Card>
      )}

      {/* Share Modal */}
      {showShareModal && selectedBadge && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-md w-full mx-4">
            <div className="text-center mb-6">
              <div className="text-4xl mb-3">{selectedBadge.icon}</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Share Your Achievement!
              </h3>
              <p className="text-gray-600">
                You earned the "{selectedBadge.name}" badge
              </p>
            </div>

            <div className="space-y-3">
              <Button
                className="w-full justify-center bg-blue-500 hover:bg-blue-600"
                onClick={() => shareToSocial("twitter", selectedBadge)}
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
                Share on Twitter
              </Button>

              <Button
                className="w-full justify-center bg-blue-700 hover:bg-blue-800"
                onClick={() => shareToSocial("linkedin", selectedBadge)}
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                Share on LinkedIn
              </Button>

              <Button
                className="w-full justify-center bg-blue-600 hover:bg-blue-700"
                onClick={() => shareToSocial("facebook", selectedBadge)}
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Share on Facebook
              </Button>

              <Button
                variant="outline"
                className="w-full justify-center"
                onClick={() => copyToClipboard(selectedBadge)}
              >
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                Copy to Clipboard
              </Button>
            </div>

            <div className="mt-6 text-center">
              <Button
                variant="outline"
                onClick={() => setShowShareModal(false)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default BadgeSystem;
