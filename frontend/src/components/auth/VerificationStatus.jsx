import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import Card from "../common/Card";
import Button from "../common/Button";

const VerificationStatus = ({ onWalletConnect }) => {
  const { user, walletConnected, connectWallet } = useAuth();

  const getVerificationStatus = () => {
    if (!user) return "not_authenticated";
    if (user.verification_status === "verified" && walletConnected)
      return "complete";
    if (user.verification_status === "verified") return "verified_no_wallet";
    if (walletConnected) return "pending_verification";
    return "pending_both";
  };

  const status = getVerificationStatus();

  const statusConfig = {
    not_authenticated: {
      title: "Authentication Required",
      description: "Please sign in to continue",
      color: "red",
      icon: "exclamation",
    },
    pending_both: {
      title: "Account Setup Required",
      description:
        "Your account is pending verification and you need to connect your wallet",
      color: "yellow",
      icon: "clock",
    },
    pending_verification: {
      title: "Verification Pending",
      description:
        "Your wallet is connected! Waiting for admin verification of your account",
      color: "yellow",
      icon: "clock",
    },
    verified_no_wallet: {
      title: "Connect Your Wallet",
      description:
        "Your account is verified! Connect your wallet to start earning rewards",
      color: "blue",
      icon: "wallet",
    },
    complete: {
      title: "Setup Complete",
      description:
        "Your account is verified and wallet is connected. You can now use all features!",
      color: "green",
      icon: "check",
    },
  };

  const config = statusConfig[status];

  const getIcon = (iconType) => {
    const iconClasses = `w-8 h-8 ${
      config.color === "green"
        ? "text-green-600"
        : config.color === "blue"
        ? "text-blue-600"
        : config.color === "yellow"
        ? "text-yellow-600"
        : "text-red-600"
    }`;

    switch (iconType) {
      case "check":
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
              d="M5 13l4 4L19 7"
            />
          </svg>
        );
      case "clock":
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
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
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
      case "exclamation":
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
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const getBgColor = () => {
    switch (config.color) {
      case "green":
        return "bg-green-50 border-green-200";
      case "blue":
        return "bg-blue-50 border-blue-200";
      case "yellow":
        return "bg-yellow-50 border-yellow-200";
      case "red":
        return "bg-red-50 border-red-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getTextColor = () => {
    switch (config.color) {
      case "green":
        return "text-green-800";
      case "blue":
        return "text-blue-800";
      case "yellow":
        return "text-yellow-800";
      case "red":
        return "text-red-800";
      default:
        return "text-gray-800";
    }
  };

  const handleConnectWallet = async () => {
    try {
      await connectWallet();
      if (onWalletConnect) {
        onWalletConnect();
      }
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    }
  };

  return (
    <Card className={`p-6 border-2 ${getBgColor()}`}>
      <div className="flex items-start space-x-4">
        <div
          className={`p-2 rounded-full ${
            config.color === "green"
              ? "bg-green-100"
              : config.color === "blue"
              ? "bg-blue-100"
              : config.color === "yellow"
              ? "bg-yellow-100"
              : "bg-red-100"
          }`}
        >
          {getIcon(config.icon)}
        </div>

        <div className="flex-1">
          <h3 className={`text-lg font-semibold ${getTextColor()}`}>
            {config.title}
          </h3>
          <p className={`mt-1 text-sm ${getTextColor()} opacity-90`}>
            {config.description}
          </p>

          {/* Action buttons based on status */}
          <div className="mt-4 space-y-2">
            {status === "verified_no_wallet" && (
              <Button
                onClick={handleConnectWallet}
                className="w-full sm:w-auto"
              >
                Connect Wallet
              </Button>
            )}

            {status === "pending_verification" && (
              <div className="text-sm text-gray-600">
                <p>✅ Wallet connected</p>
                <p>⏳ Waiting for admin verification</p>
                <p className="mt-2 text-xs">
                  This usually takes 1-2 business days. You'll receive an email
                  when your account is verified.
                </p>
              </div>
            )}

            {status === "pending_both" && (
              <div className="space-y-3">
                <Button
                  onClick={handleConnectWallet}
                  className="w-full sm:w-auto"
                >
                  Connect Wallet
                </Button>
                <div className="text-sm text-gray-600">
                  <p>
                    After connecting your wallet, an admin will verify your
                    account.
                  </p>
                </div>
              </div>
            )}

            {status === "complete" && (
              <div className="text-sm text-green-700">
                <p>✅ Account verified</p>
                <p>✅ Wallet connected</p>
                <p className="mt-2 font-medium">You can now:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Take quizzes and earn rewards</li>
                  <li>Apply for scholarships</li>
                  <li>Contribute to scholarship pools</li>
                </ul>
              </div>
            )}
          </div>

          {/* User info display */}
          {user && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600 space-y-1">
                <p>
                  <span className="font-medium">Email:</span> {user.email}
                </p>
                <p>
                  <span className="font-medium">Role:</span> {user.role}
                </p>
                {user.institution && (
                  <p>
                    <span className="font-medium">Institution:</span>{" "}
                    {user.institution}
                  </p>
                )}
                {user.wallet_address && (
                  <p>
                    <span className="font-medium">Wallet:</span>{" "}
                    {user.wallet_address.slice(0, 8)}...
                    {user.wallet_address.slice(-4)}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default VerificationStatus;
