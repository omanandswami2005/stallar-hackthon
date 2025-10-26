import React from "react";

const Card = ({
  children,
  className = "",
  padding = "md",
  shadow = "md",
  hover = false,
  ...props
}) => {
  const baseClasses =
    "bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors";

  // Golden ratio padding (1.618)
  const paddings = {
    none: "",
    sm: "p-[0.618rem]",
    md: "p-[1rem]",
    lg: "p-[1.618rem]",
    xl: "p-[2.618rem]",
  };

  const shadows = {
    none: "",
    sm: "shadow-sm dark:shadow-gray-900/50",
    md: "shadow-md dark:shadow-gray-900/50",
    lg: "shadow-lg dark:shadow-gray-900/50",
    xl: "shadow-xl dark:shadow-gray-900/50",
  };

  const hoverClasses = hover
    ? "hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow duration-200"
    : "";

  const classes = [
    baseClasses,
    paddings[padding],
    shadows[shadow],
    hoverClasses,
    className,
  ].join(" ");

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default Card;
