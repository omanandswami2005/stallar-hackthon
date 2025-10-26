import React from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import { formatCurrency, formatDate } from "../../utils/helpers";

const PoolCard = ({
  pool,
  onViewDetails,
  onContribute,
  showActions = true,
}) => {
  const progressPercentage =
    pool.target_amount > 0
      ? Math.min((pool.current_balance / pool.target_amount) * 100, 100)
      : 0;

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "paused":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="p-6" hover>
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {pool.name}
          </h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {pool.description}
          </p>
        </div>
        <div
          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
            pool.status
          )}`}
        >
          {pool.status.charAt(0).toUpperCase() + pool.status.slice(1)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Progress</span>
          <span>{progressPercentage.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Pool Stats */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-sm text-gray-600">Current Balance</div>
          <div className="font-semibold text-green-600">
            {formatCurrency(pool.current_balance)}
          </div>
        </div>
        <div>
          <div className="text-sm text-gray-600">Target Amount</div>
          <div className="font-semibold text-gray-900">
            {formatCurrency(pool.target_amount)}
          </div>
        </div>
      </div>

      {/* Additional Stats */}
      {(pool.totalContributions !== undefined ||
        pool.contributorCount !== undefined) && (
        <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-gray-100">
          {pool.contributorCount !== undefined && (
            <div>
              <div className="text-sm text-gray-600">Contributors</div>
              <div className="font-semibold text-gray-900">
                {pool.contributorCount}
              </div>
            </div>
          )}
          {pool.totalContributions !== undefined && (
            <div>
              <div className="text-sm text-gray-600">Total Raised</div>
              <div className="font-semibold text-purple-600">
                {formatCurrency(pool.totalContributions)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Creator Info */}
      {pool.creator && (
        <div className="mb-4 pt-4 border-t border-gray-100">
          <div className="text-sm text-gray-600">Created by</div>
          <div className="font-medium text-gray-900">
            {pool.creator.first_name} {pool.creator.last_name}
          </div>
          <div className="text-xs text-gray-500">
            {formatDate(pool.created_at)}
          </div>
        </div>
      )}

      {/* Actions */}
      {showActions && (
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails(pool.id)}
            className="flex-1"
          >
            View Details
          </Button>
          {pool.status === "active" && onContribute && (
            <Button
              size="sm"
              onClick={() => onContribute(pool.id)}
              className="flex-1"
            >
              Contribute
            </Button>
          )}
        </div>
      )}
    </Card>
  );
};

export default PoolCard;
