import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import Card from "../common/Card";

const OnboardingProgress = () => {
  const { user, walletConnected } = useAuth();

  const steps = [
    {
      id: 1,
      title: "Account Created",
      description: "Sign up with institutional email",
      completed: !!user,
      icon: "user",
    },
    {
      id: 2,
      title: "Email Verified",
      description: "Institutional email validated",
      completed: !!user,
      icon: "mail",
    },
    {
      id: 3,
      title: "Admin Approval",
      description: "Account verified by admin",
      completed: user?.verification_status === "verified",
      icon: "shield",
    },
    {
      id: 4,
      title: "Wallet Connected",
      description: "Stellar wallet connected",
      completed: walletConnected,
      icon: "wallet",
    },
  ];

  const completedSteps = steps.filter((step) => step.completed).length;
  const progressPercentage = (completedSteps / steps.length) * 100;

  const getIcon = (iconType, completed) => {
    const iconClasses = `w-5 h-5 ${
      completed ? "text-green-600" : "text-gray-400"
    }`;

    switch (iconType) {
      case "user":
        return (
          <svg
            className={iconClasses}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        );
      case "mail":
        return (
          <svg
            className={iconClasses}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        );
      case "shield":
        return (
          <svg
            className={iconClasses}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
        );
      case "wallet":
        return (
          <svg
            className={iconClasses}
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
        );
      default:
        return null;
    }
  };

  return (
    <Card className="p-6">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">
            Onboarding Progress
          </h3>
          <span className="text-sm font-medium text-gray-600">
            {completedSteps}/{steps.length} Complete
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-3">
        {steps.map((step) => (
          <div key={step.id} className="flex items-center space-x-3">
            <div
              className={`p-2 rounded-full ${
                step.completed ? "bg-green-100" : "bg-gray-100"
              }`}
            >
              {getIcon(step.icon, step.completed)}
            </div>
            <div className="flex-1">
              <div
                className={`font-medium ${
                  step.completed ? "text-gray-900" : "text-gray-500"
                }`}
              >
                {step.title}
              </div>
              <div className="text-sm text-gray-600">{step.description}</div>
            </div>
            {step.completed && (
              <div className="text-green-600">
                <svg
                  className="w-5 h-5"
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
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Next Step Hint */}
      {completedSteps < steps.length && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Next:</strong> {steps[completedSteps].description}
          </p>
        </div>
      )}

      {/* Completion Message */}
      {completedSteps === steps.length && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800 font-medium">
            🎉 Onboarding complete! You can now access all platform features.
          </p>
        </div>
      )}
    </Card>
  );
};

export default OnboardingProgress;
