import React, { useState, useEffect } from "react";
import { poolService } from "../../services/poolService";
import Card from "../common/Card";
import Button from "../common/Button";
import Modal from "../common/Modal";
import ContributeModal from "./ContributeModal";
import { formatCurrency, formatDate, formatAddress } from "../../utils/helpers";

const PoolDetails = ({ poolId, onClose }) => {
  const [pool, setPool] = useState(null);
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (poolId) {
      loadPoolDetails();
      loadContributions();
    }
  }, [poolId]);

  const loadPoolDetails = async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: poolError } = await poolService.getPool(poolId);

      if (poolError) {
        setError(poolError.message);
      } else {
        setPool(data);
      }
    } catch (err) {
      setError("Failed to load pool details");
    } finally {
      setLoading(false);
    }
  };

  const loadContributions = async () => {
    try {
      const { data, error: contribError } =
        await poolService.getPoolContributions(poolId);

      if (!contribError && data) {
        setContributions(data);
      }
    } catch (err) {
      console.error("Failed to load contributions:", err);
    }
  };

  const handleContributeSuccess = () => {
    setShowContributeModal(false);
    loadPoolDetails();
    loadContributions();
  };

  if (loading) {
    return (
      <Modal isOpen={true} onClose={onClose} title="Pool Details" size="xl">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </Modal>
    );
  }

  if (error || !pool) {
    return (
      <Modal isOpen={true} onClose={onClose} title="Pool Details" size="xl">
        <div className="text-center py-8">
          <div className="text-red-600 mb-4">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Pool
          </h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </Modal>
    );
  }

  const progressPercentage =
    pool.target_amount > 0
      ? Math.min(
          (pool.stats.totalContributions / pool.target_amount) * 100,
          100
        )
      : 0;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "contributions", label: `Contributions (${contributions.length})` },
    {
      id: "distributions",
      label: `Distributions (${pool.distributions?.length || 0})`,
    },
  ];

  return (
    <>
      <Modal isOpen={true} onClose={onClose} title={pool.name} size="xl">
        <div className="space-y-6">
          {/* Pool Header */}
          <div className="border-b border-gray-200 pb-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <p className="text-gray-600 mb-4">{pool.description}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>
                    Created by {pool.creator?.first_name}{" "}
                    {pool.creator?.last_name}
                  </span>
                  <span>•</span>
                  <span>{formatDate(pool.created_at)}</span>
                </div>
              </div>
              {pool.status === "active" && (
                <Button onClick={() => setShowContributeModal(true)}>
                  Contribute
                </Button>
              )}
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Funding Progress</span>
                <span>{progressPercentage.toFixed(1)}% of target</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-linear-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(pool.stats.totalContributions)}
                </div>
                <div className="text-sm text-gray-600">Total Raised</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(pool.target_amount)}
                </div>
                <div className="text-sm text-gray-600">Target Amount</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {pool.stats.contributorCount}
                </div>
                <div className="text-sm text-gray-600">Contributors</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {pool.stats.recipientCount}
                </div>
                <div className="text-sm text-gray-600">Recipients</div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div>
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                {tabs.map((tab) => (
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

            {/* Tab Content */}
            <div className="mt-6">
              {activeTab === "overview" && (
                <div className="space-y-6">
                  {/* Distribution Criteria */}
                  {pool.distribution_criteria &&
                    Object.keys(pool.distribution_criteria).length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">
                          Distribution Criteria
                        </h4>
                        <Card className="p-4">
                          <pre className="text-sm text-gray-600 whitespace-pre-wrap">
                            {JSON.stringify(
                              pool.distribution_criteria,
                              null,
                              2
                            )}
                          </pre>
                        </Card>
                      </div>
                    )}

                  {/* Recent Activity */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Recent Activity
                    </h4>
                    <div className="space-y-3">
                      {contributions.slice(0, 5).map((contribution, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <svg
                                className="w-4 h-4 text-blue-600"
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
                                {contribution.contributor?.first_name}{" "}
                                {contribution.contributor?.last_name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {formatDate(contribution.created_at)}
                              </div>
                            </div>
                          </div>
                          <div className="font-semibold text-green-600">
                            +{formatCurrency(contribution.amount)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "contributions" && (
                <div className="space-y-4">
                  {contributions.length === 0 ? (
                    <div className="text-center py-8">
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
                            d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                          />
                        </svg>
                      </div>
                      <p className="text-gray-500">No contributions yet</p>
                    </div>
                  ) : (
                    contributions.map((contribution, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900">
                              {contribution.contributor?.first_name}{" "}
                              {contribution.contributor?.last_name}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {formatDate(contribution.created_at)}
                            </div>
                            {contribution.stellar_transaction_id && (
                              <div className="text-xs text-gray-400 mt-1 font-mono">
                                TX:{" "}
                                {formatAddress(
                                  contribution.stellar_transaction_id,
                                  8,
                                  8
                                )}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-green-600">
                              {formatCurrency(contribution.amount)}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              )}

              {activeTab === "distributions" && (
                <div className="space-y-4">
                  {!pool.distributions || pool.distributions.length === 0 ? (
                    <div className="text-center py-8">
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
                            d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                          />
                        </svg>
                      </div>
                      <p className="text-gray-500">
                        No scholarships distributed yet
                      </p>
                    </div>
                  ) : (
                    pool.distributions.map((distribution, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900">
                              {distribution.recipient?.first_name}{" "}
                              {distribution.recipient?.last_name}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {formatDate(distribution.created_at)}
                            </div>
                            {distribution.stellar_transaction_id && (
                              <div className="text-xs text-gray-400 mt-1 font-mono">
                                TX:{" "}
                                {formatAddress(
                                  distribution.stellar_transaction_id,
                                  8,
                                  8
                                )}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-blue-600">
                              {formatCurrency(distribution.amount)}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* Contribute Modal */}
      <ContributeModal
        isOpen={showContributeModal}
        onClose={() => setShowContributeModal(false)}
        pool={pool}
        onSuccess={handleContributeSuccess}
      />
    </>
  );
};

export default PoolDetails;
