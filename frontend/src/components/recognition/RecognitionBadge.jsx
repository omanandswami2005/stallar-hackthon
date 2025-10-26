import React from "react";

const RecognitionBadge = ({
  level,
  totalContributed,
  size = "md",
  showDetails = true,
}) => {
  const getRecognitionData = (amount) => {
    if (amount >= 1000) {
      return {
        level: "Platinum",
        color: "text-purple-600",
        bgColor: "bg-purple-100",
        borderColor: "border-purple-200",
        icon: "👑",
        description: "Elite Contributor",
      };
    }
    if (amount >= 500) {
      return {
        level: "Gold",
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
        borderColor: "border-yellow-200",
        icon: "🥇",
        description: "Major Supporter",
      };
    }
    if (amount >= 100) {
      return {
        level: "Silver",
        color: "text-gray-600",
        bgColor: "bg-gray-100",
        borderColor: "border-gray-200",
        icon: "🥈",
        description: "Dedicated Contributor",
      };
    }
    if (amount >= 10) {
      return {
        level: "Bronze",
        color: "text-orange-600",
        bgColor: "bg-orange-100",
        borderColor: "border-orange-200",
        icon: "🥉",
        description: "Active Supporter",
      };
    }
    return {
      level: "Supporter",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      borderColor: "border-blue-200",
      icon: "⭐",
      description: "New Contributor",
    };
  };

  const sizes = {
    sm: {
      container: "w-12 h-12",
      text: "text-xs",
      icon: "text-lg",
    },
    md: {
      container: "w-16 h-16",
      text: "text-sm",
      icon: "text-2xl",
    },
    lg: {
      container: "w-20 h-20",
      text: "text-base",
      icon: "text-3xl",
    },
  };

  const recognition = getRecognitionData(totalContributed);
  const sizeClasses = sizes[size];

  return (
    <div className="flex items-center space-x-3">
      <div
        className={`
        ${sizeClasses.container} 
        ${recognition.bgColor} 
        ${recognition.borderColor}
        border-2 rounded-full flex items-center justify-center
      `}
      >
        <span className={sizeClasses.icon}>{recognition.icon}</span>
      </div>

      {showDetails && (
        <div>
          <div
            className={`font-semibold ${recognition.color} ${sizeClasses.text}`}
          >
            {recognition.level}
          </div>
          <div className="text-xs text-gray-500">{recognition.description}</div>
        </div>
      )}
    </div>
  );
};

export default RecognitionBadge;
