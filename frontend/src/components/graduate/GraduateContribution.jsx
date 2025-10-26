import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { graduateService } from "../../services/graduateService";
import { poolService } from "../../services/poolService";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import ContributeModal from "../pools/ContributeModal";
import { formatCurrency, formatDate } from "../../utils/helpers";
import { useNavigate } from "react-router-dom";

const GraduateContribution = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [graduateStats, setGraduateStats] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [stories, setStories] = useState([]);
  const [suggestedPools, setSuggestedPools] = useState([]);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [selectedPool, setSelectedPool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      loadGraduateData();
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadGraduateData = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        scholarshipsResult,
        contributionsResult,
        storiesResult,
        poolsResult,
      ] = await Promise.all([
        poolService.getUserScholarships(),
        poolService.getUserContributions(),
        graduateService.getPayItForwardStories(),
        poolService.getPools("active", 5),
      ]);

      const scholarshipData = scholarshipsResult.data || [];
      const contributionData = contributionsResult.data || [];

      setScholarships(scholarshipData);
      setContributions(contributionData);

      // Calculate graduate statistics
      const stats = graduateService.calculateGraduateStats(
        scholarshipData,
        contributionData
      );
      setGraduateStats(stats);

      if (storiesResult.data) {
        setStories(storiesResult.data);
      }

      if (poolsResult.data) {
        setSuggestedPools(poolsResult.data);
      }
    } catch (err) {
      setError("Failed to load graduate data");
    } finally {
      setLoading(false);
    }
  };

  const handleContribute = (pool) => {
    setSelectedPool(pool);
    setShowContributeModal(true);
  };

  const handleContributeSuccess = () => {
    setShowContributeModal(false);
    setSelectedPool(null);
    loadGraduateData(); // Refresh data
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

  const stats = graduateStats || {};
  const suggestions = graduateService.getSuggestedContributions(
    stats.totalReceived || 0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          {stats.isGraduate ? "Pay It Forward" : "Join the Giving Community"}
        </h2>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          {stats.isGraduate
            ? "You've benefited from this community. Now help the next generation of students achieve their dreams."
            : "Be part of creating sustainable educational opportunities for students worldwide."}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="p-4 bg-red-50 border-red-200">
          <p className="text-red-700">{error}</p>
        </Card>
      )}

      {/* Graduate Status & Stats */}
      {stats.isGraduate && (
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 14l9-5-9-5-9 5 9 5z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  StellarScholar Graduate
                </h3>
                <p className="text-gray-600">
                  You've received {formatCurrency(stats.totalReceived)} in
                  scholarships
                </p>
              </div>
            </div>
            <Badge variant="success" size="lg" icon="🎓" earned={true}>
              Graduate
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-white rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(stats.totalReceived)}
              </div>
              <div className="text-sm text-gray-600">Scholarships Received</div>
            </div>
            <div className="text-center p-4 bg-white rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.totalContributed)}
              </div>
              <div className="text-sm text-gray-600">Given Back</div>
            </div>
            <div className="text-center p-4 bg-white rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {Math.round(stats.payItForwardRatio)}%
              </div>
              <div className="text-sm text-gray-600">Pay-It-Forward Ratio</div>
            </div>
            <div className="text-center p-4 bg-white rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {stats.studentsHelped}
              </div>
              <div className="text-sm text-gray-600">Students Helped</div>
            </div>
          </div>

          {stats.hasGivenBack && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2">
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span className="text-green-800 font-medium">
                  Thank you for giving back! You're helping create a sustainable
                  cycle of education.
                </span>
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Suggested Contribution Amounts */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {stats.isGraduate
                ? "Suggested Pay-It-Forward Amounts"
                : "Suggested Contribution Amounts"}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                >
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-2">
                      {formatCurrency(suggestion.amount)}
                    </div>
                    {suggestion.percentage && (
                      <div className="text-sm text-gray-500 mb-2">
                        {suggestion.percentage}% of what you received
                      </div>
                    )}
                    <div className="text-sm font-medium text-gray-900 mb-2">
                      {suggestion.description}
                    </div>
                    <div className="text-xs text-gray-600 mb-4">
                      {suggestion.impact}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => navigate("/pools")}
                    >
                      Contribute {formatCurrency(suggestion.amount)}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Available Pools */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Active Scholarship Pools
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/pools")}
              >
                View All Pools
              </Button>
            </div>

            {suggestedPools.length === 0 ? (
              <div className="text-center py-8">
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
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                </div>
                <p className="text-gray-600">
                  No active pools available at the moment.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {suggestedPools.map((pool, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-2">
                          {pool.name}
                        </h4>
                        <p className="text-gray-600 text-sm mb-3">
                          {pool.description}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>
                            Target: {formatCurrency(pool.target_amount)}
                          </span>
                          <span>
                            Raised: {formatCurrency(pool.current_amount)}
                          </span>
                          <span>
                            Contributors: {pool.contributor_count || 0}
                          </span>
                        </div>
                        <div className="mt-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  (pool.current_amount / pool.target_amount) *
                                    100
                                )}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <Button
                          size="sm"
                          onClick={() => handleContribute(pool)}
                        >
                          Contribute
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Your Scholarship History */}
          {stats.isGraduate && scholarships.length > 0 && (
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Your Scholarship History
              </h3>
              <div className="space-y-3">
                {scholarships.map((scholarship, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <svg
                          className="w-5 h-5 text-blue-600"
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
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {scholarship.pool?.name || "Scholarship Award"}
                        </div>
                        <div className="text-sm text-gray-500">
                          Received on {formatDate(scholarship.created_at)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-blue-600">
                        {formatCurrency(scholarship.amount)}
                      </div>
                      {scholarship.stellar_transaction_id && (
                        <div className="text-xs text-gray-400 font-mono">
                          TX: {scholarship.stellar_transaction_id.slice(0, 8)}
                          ...
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Impact Metrics */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Your Impact
            </h3>

            {stats.hasGivenBack ? (
              <div className="space-y-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-1">
                    {stats.studentsHelped}
                  </div>
                  <div className="text-sm text-green-700">Students Helped</div>
                </div>

                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {stats.cycleMultiplier.toFixed(2)}x
                  </div>
                  <div className="text-sm text-blue-700">Cycle Multiplier</div>
                </div>

                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600 mb-1">
                    {Math.round(stats.payItForwardRatio)}%
                  </div>
                  <div className="text-sm text-purple-700">Pay-It-Forward</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="w-12 h-12 mx-auto"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">
                  Start Your Impact
                </h4>
                <p className="text-gray-600 text-sm mb-4">
                  Make your first contribution to help students and track your
                  impact.
                </p>
                <Button size="sm" onClick={() => navigate("/pools")}>
                  Browse Pools
                </Button>
              </div>
            )}
          </Card>

          {/* Pay-It-Forward Stories */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Success Stories
            </h3>
            <div className="space-y-4">
              {stories.slice(0, 2).map((story, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4">
                  <div className="font-medium text-gray-900 text-sm">
                    {story.name}
                  </div>
                  <div className="text-xs text-gray-500 mb-2">
                    {story.major} • Class of {story.graduationYear}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">"{story.story}"</p>
                  <div className="text-xs text-gray-500">
                    Received: {formatCurrency(story.scholarshipReceived)} •
                    Contributed: {formatCurrency(story.contributionMade)}
                  </div>
                </div>
              ))}
            </div>

            {stories.length > 2 && (
              <div className="mt-4 text-center">
                <Button variant="outline" size="sm">
                  Read More Stories
                </Button>
              </div>
            )}
          </Card>

          {/* Platform Sustainability */}
          <Card className="p-6 bg-gradient-to-br from-green-50 to-blue-50">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Platform Impact
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">
                  Graduates Giving Back
                </span>
                <span className="font-semibold text-green-600">73%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">
                  Sustainability Ratio
                </span>
                <span className="font-semibold text-blue-600">1.2x</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Cycled</span>
                <span className="font-semibold text-purple-600">$12,450</span>
              </div>
            </div>
            <div className="mt-4 p-3 bg-white rounded-lg">
              <p className="text-xs text-gray-600">
                Every dollar contributed creates a sustainable cycle of
                education, helping more students achieve their dreams.
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Contribute Modal */}
      {showContributeModal && selectedPool && (
        <ContributeModal
          pool={selectedPool}
          onClose={() => setShowContributeModal(false)}
          onSuccess={handleContributeSuccess}
        />
      )}
    </div>
  );
};

export default GraduateContribution;
