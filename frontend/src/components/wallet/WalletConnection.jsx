import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { walletService } from "../../services/walletService";
import Button from "../common/Button";
import Card from "../common/Card";
import { formatCurrency } from "../../utils/helpers";

const WalletConnection = ({ showBalance = true, showDetails = false }) => {
  const {
    walletConnected,
    walletAddress,
    walletBalance,
    connectWallet,
    disconnectWallet,
    refreshWalletBalance,
    user,
  } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accountInfo, setAccountInfo] = useState(null);
  const [showAccountDetails, setShowAccountDetails] = useState(false);
  const [isFreighterInstalled, setIsFreighterInstalled] = useState(false);

  useEffect(() => {
    // Check if Freighter is installed
    const checkFreighter = async () => {
      const installed = await walletService.isFreighterInstalled();
      setIsFreighterInstalled(installed);
    };
    checkFreighter();
  }, []);

  useEffect(() => {
    if (walletConnected && showDetails) {
      loadAccountDetails();
    }
  }, [walletConnected, showDetails]);

  const loadAccountDetails = async () => {
    if (!walletAddress) return;

    try {
      const result = await walletService.getAccountInfo(walletAddress);
      if (result.success) {
        setAccountInfo(result.data);
      }
    } catch (error) {
      console.error("Failed to load account details:", error);
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await connectWallet();

      if (!result.success) {
        setError(result.error);
      }
    } catch (error) {
      setError("Failed to connect wallet. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);

    try {
      await disconnectWallet();
    } catch (error) {
      console.error("Failed to disconnect wallet:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshBalance = async () => {
    setLoading(true);

    try {
      await refreshWalletBalance();
      if (showDetails) {
        await loadAccountDetails();
      }
    } catch (error) {
      setError("Failed to refresh balance");
    } finally {
      setLoading(false);
    }
  };

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      // You could add a toast notification here
    }
  };

  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getNetworkInfo = () => {
    return walletService.getNetworkInfo();
  };

  const networkInfo = getNetworkInfo();

  if (!walletConnected) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-gray-400"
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
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Connect Your Wallet
          </h3>

          <p className="text-gray-600 mb-6">
            Connect your Freighter wallet to receive rewards and participate in
            scholarship pools
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}

          {!isFreighterInstalled && !loading && (
            <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md">
              <p className="text-sm text-yellow-800 dark:text-yellow-300">
                ⚠️ Freighter wallet extension not detected. Please install it
                first.
              </p>
            </div>
          )}

          <Button
            onClick={handleConnect}
            loading={loading}
            className="w-full mb-4"
            disabled={!isFreighterInstalled && !loading}
          >
            {loading
              ? "Connecting..."
              : isFreighterInstalled
              ? "Connect Freighter Wallet"
              : "Install Freighter First"}
          </Button>

          <div className="text-xs text-gray-500 space-y-2">
            <p>Don't have Freighter wallet?</p>
            <div className="flex flex-col space-y-1">
              <a
                href={walletService.getFreighterInstallUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-500 inline-flex items-center"
              >
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0-6V4m0 6h6m-6 0H6"
                  />
                </svg>
                Install Freighter Extension
              </a>
              <a
                href="https://docs.stellar.org/docs/anchoring-assets/enabling-cross-border-payments/setting-up-test-server"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-500 inline-flex items-center"
              >
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Setup Guide
              </a>
            </div>
          </div>

          {networkInfo.isTestnet && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-xs text-yellow-700">
                <strong>Testnet Mode:</strong> This platform uses Stellar
                Testnet for demonstration. Your real funds are safe.
              </p>
            </div>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
            <svg
              className="w-5 h-5 text-green-600 dark:text-green-400"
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
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              Wallet Connected
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {formatAddress(walletAddress)}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshBalance}
            loading={loading}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDisconnect}
            loading={loading}
          >
            Disconnect
          </Button>
        </div>
      </div>

      {showBalance && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">
              USDC Balance
            </div>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-300">
              {formatCurrency(walletBalance, "USDC")}
            </div>
          </div>

          {networkInfo.isTestnet && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
              <div className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">
                Network
              </div>
              <div className="text-lg font-semibold text-yellow-900 dark:text-yellow-300">
                Testnet
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Wallet Actions */}
      <div className="flex items-center justify-between text-sm">
        <button
          onClick={copyAddress}
          className="flex items-center space-x-1 text-gray-600 hover:text-gray-900"
        >
          <svg
            className="w-4 h-4"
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
          <span>Copy Address</span>
        </button>

        {showDetails && (
          <button
            onClick={() => setShowAccountDetails(!showAccountDetails)}
            className="flex items-center space-x-1 text-gray-600 hover:text-gray-900"
          >
            <span>Details</span>
            <svg
              className={`w-4 h-4 transform transition-transform ${
                showAccountDetails ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Account Details */}
      {showDetails && showAccountDetails && accountInfo && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="font-medium text-gray-900 mb-3">Account Details</h4>

          <div className="space-y-3">
            <div>
              <div className="text-sm font-medium text-gray-700">Balances</div>
              <div className="mt-1 space-y-1">
                {accountInfo.balances.map((balance, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {balance.asset_code}
                      {balance.asset_issuer && (
                        <span className="text-xs text-gray-400 ml-1">
                          ({balance.asset_issuer.slice(0, 8)}...)
                        </span>
                      )}
                    </span>
                    <span className="font-medium">
                      {walletService.formatBalance(balance.balance)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-gray-700">
                Sequence Number
              </div>
              <div className="text-sm text-gray-600">
                {accountInfo.sequence}
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-gray-700">Signers</div>
              <div className="text-sm text-gray-600">
                {accountInfo.signers.length}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Testnet Warning */}
      {networkInfo.isTestnet && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <div className="flex items-start space-x-2">
            <svg
              className="w-5 h-5 text-yellow-600 mt-0.5"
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
            <div>
              <p className="text-sm font-medium text-yellow-800">
                Testnet Environment
              </p>
              <p className="text-xs text-yellow-700 mt-1">
                This is a demonstration environment. No real funds are at risk.
                Need testnet XLM? Visit the{" "}
                <a
                  href="https://friendbot.stellar.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:no-underline"
                >
                  Stellar Friendbot
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default WalletConnection;
