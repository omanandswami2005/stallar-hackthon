import React from "react";

const Badge = ({
  children,
  variant = "default",
  size = "md",
  className = "",
  icon = null,
  earned = false,
}) => {
  const baseClasses =
    "inline-flex items-center font-medium rounded-full transition-colors";

  const variantClasses = {
    default: "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200",
    primary: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
    success:
      "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200",
    warning:
      "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200",
    danger: "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200",
    purple:
      "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
    orange:
      "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200",
    earned:
      "bg-linear-to-r from-yellow-400 to-orange-500 dark:from-yellow-500 dark:to-orange-600 text-white shadow-lg",
    available:
      "bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-600",
  };

  // Golden ratio sizing
  const sizeClasses = {
    sm: "px-[0.618rem] py-[0.382rem] text-xs",
    md: "px-[1rem] py-[0.618rem] text-sm",
    lg: "px-[1.618rem] py-[1rem] text-base",
  };

  const badgeVariant = earned
    ? "earned"
    : variant === "available"
    ? "available"
    : variant;

  return (
    <span
      className={`
        ${baseClasses} 
        ${variantClasses[badgeVariant]} 
        ${sizeClasses[size]} 
        ${className}
        ${!earned && variant === "available" ? "opacity-60" : ""}
      `}
    >
      {icon && (
        <span
          className={`${size === "sm" ? "mr-1" : "mr-2"} ${
            size === "lg" ? "text-lg" : "text-sm"
          }`}
        >
          {icon}
        </span>
      )}
      {children}
    </span>
  );
};

export default Badge;
