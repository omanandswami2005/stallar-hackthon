import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { poolService } from "../services/poolService-hybrid";
import { demoDataService } from "../services/demoDataService";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import CreatePoolModal from "../components/pools/CreatePoolModal";
import ContributeModal from "../components/pools/ContributeModal";
import { formatCurrency } from "../utils/helpers";

const PoolsPage = () => {
  const { user, walletConnected } = useAuth();
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [selectedPool, setSelectedPool] = useState(null);

  useEffect(() => {
    loadPools();
  }, [selectedCategory]);

  const loadPools = async () => {
    setLoading(true);
    setError("");

    try {
      const category = selectedCategory === "all" ? null : selectedCategory;
      const result = await poolService.getPools(category);

      if (result.success) {
        setPools(result.data || []);
      } else {
        setError(result.error || "Failed to load pools");
        setPools([]);
      }
    } catch (err) {
      setError("Failed to load pools");
      setPools([]);
    } finally {
      setLoading(false);
    }
  };

  const getPoolProgress = (pool) => {
    if (!pool.target_amount || pool.target_amount === 0) return 0;
    const current = pool.current_balance || pool.current_amount || 0;
    return Math.min((current / pool.target_amount) * 100, 100);
  };

  const handleContribute = async (pool) => {
    setSelectedPool(pool);
    setShowContributeModal(true);
  };

  const handleCreatePool = () => {
    setShowCreateModal(true);
  };

  const handlePoolCreated = () => {
    setShowCreateModal(false);
    loadPools(); // Refresh pools after creation
  };

  const handleContributionSuccess = () => {
    setShowContributeModal(false);
    loadPools(); // Refresh pools after contribution
  };

  const handleApply = async (pool) => {
    setSelectedPool(pool);
    // We'll add a proper application modal later
    const reason = prompt(
      "Please write why you deserve this scholarship (minimum 50 characters):"
    );

    if (!reason || reason.trim().length < 50) {
      alert("Please provide a reason with at least 50 characters.");
      return;
    }

    const amountStr = prompt(
      `How much are you requesting? (Pool balance: $${
        pool.current_balance || 0
      })`
    );

    const amount_requested = parseFloat(amountStr);

    if (!amount_requested || amount_requested <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    try {
      const applicationData = {
        amount_requested,
        reason: reason.trim(),
      };

      const result = await poolService.applyToPool(pool.id, applicationData);
      if (result.success) {
        alert(result.message || "Application submitted successfully!");
        loadPools(); // Refresh to update UI
      } else {
        alert(`Application failed: ${result.error}`);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="p-12 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Sign In Required
          </h2>
          <p className="text-gray-600">
            Please sign in to view and contribute to scholarship pools.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Scholarship Pools
          </h1>
          <p className="text-gray-600 mt-2">
            Contribute to education and help students achieve their dreams
          </p>
        </div>
        {user?.role === "contributor" && walletConnected && (
          <Button onClick={handleCreatePool} variant="primary">
            ➕ Create New Pool
          </Button>
        )}
      </div>

      {/* Wallet Connection Warning */}
      {!walletConnected && (
        <Card className="mb-6 p-4 bg-yellow-50 border-yellow-200">
          <div className="flex items-center">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Connect Your Wallet to Contribute
              </h3>
              <div className="mt-1 text-sm text-yellow-700">
                <p>
                  You can browse pools, but you'll need to connect your Stellar
                  wallet to make contributions.
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Category Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {[
            "all",
            "technology",
            "engineering",
            "business",
            "healthcare",
            "education",
            "arts",
            "science",
            "general",
          ].map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="mb-6 p-4 bg-red-50 border-red-200">
          <p className="text-red-700">{error}</p>
        </Card>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-2 bg-gray-200 rounded w-full mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-full"></div>
              </div>
            </Card>
          ))}
        </div>
      ) : pools.length === 0 ? (
        /* No Pools */
        <Card className="p-12 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            No Pools Available
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            There are no scholarship pools in this category yet. Check back soon
            for new opportunities!
          </p>
          <Button onClick={loadPools}>Refresh</Button>
        </Card>
      ) : (
        /* Pool Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pools.map((pool) => {
            const progress = getPoolProgress(pool);

            return (
              <Card key={pool.id} className="p-6" hover>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {pool.name || pool.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-3">
                    {pool.description}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>{progress.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Pool Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Category:</span>
                    <span className="font-medium capitalize">
                      {pool.category}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Raised:</span>
                    <span className="font-medium text-green-600">
                      {formatCurrency(
                        pool.current_balance || pool.current_amount || 0
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Target:</span>
                    <span className="font-medium">
                      {formatCurrency(pool.target_amount || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Contributors:</span>
                    <span className="font-medium">
                      {pool.contributor_count || 0}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <Button
                    disabled={!walletConnected || pool.status !== "active"}
                    className="w-full"
                    onClick={() => handleContribute(pool)}
                  >
                    {!walletConnected ? "Connect Wallet" : "Contribute"}
                  </Button>

                  {user.role === "student" && pool.status === "active" && (
                    <Button
                      variant="outline"
                      className="w-full"
                      size="sm"
                      onClick={() => handleApply(pool)}
                    >
                      Apply for Scholarship
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Pool Modal */}
      <CreatePoolModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handlePoolCreated}
      />

      {/* Contribute Modal */}
      {selectedPool && (
        <ContributeModal
          isOpen={showContributeModal}
          onClose={() => setShowContributeModal(false)}
          pool={selectedPool}
          onSuccess={handleContributionSuccess}
        />
      )}
    </div>
  );
};

export default PoolsPage;
