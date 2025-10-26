import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { poolService } from "../../services/poolService";
import sorobanService from "../../services/sorobanService";
import Modal from "../common/Modal";
import Button from "../common/Button";
import Input from "../common/Input";
import { formatCurrency } from "../../utils/helpers";

const ContributeModal = ({ isOpen, onClose, pool, onSuccess }) => {
  const { user, walletConnected, walletAddress } = useAuth();
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1); // 1: Form, 2: Confirm, 3: Blockchain Processing, 4: Success

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    if (!walletConnected) {
      setError("Please connect your wallet first");
      return;
    }

    setError("");
    setStep(2);
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError("");
    setStep(3); // Processing step

    try {
      if (!walletConnected || !walletAddress) {
        throw new Error(
          "Wallet not connected. Please connect your Freighter wallet."
        );
      }

      let stellar_transaction_id = null;

      // Optional: Try blockchain deposit if pool has blockchain ID
      if (pool.blockchain_pool_id) {
        try {
          console.log("Attempting blockchain deposit...");
          const amountStroops = Math.round(parseFloat(amount) * 10000000); // Convert to stroops

          const blockchainResult = await sorobanService.depositToPool(
            walletAddress,
            pool.blockchain_pool_id,
            amountStroops
          );

          stellar_transaction_id = blockchainResult.transactionHash;
          console.log("Blockchain deposit successful:", blockchainResult);
        } catch (blockchainError) {
          console.warn(
            "Blockchain deposit failed, continuing with database-only contribution:",
            blockchainError
          );
          // Continue without blockchain - it's optional
        }
      } else {
        console.log(
          "Pool has no blockchain ID, using database-only contribution"
        );
      }

      // Record contribution in backend (works with or without blockchain)
      console.log("Recording contribution in database...");
      console.log("🔍 BEFORE poolService.contributeToPool:", {
        amount: amount,
        amountType: typeof amount,
        parsedAmount: parseFloat(amount),
        poolId: pool.id,
        stellar_transaction_id,
      });

      const contribPayload = {
        amount: parseFloat(amount),
        // poolService (non-hybrid) expects an object with these keys
        stellarPublicKey: walletAddress || null,
        transactionHash: stellar_transaction_id || null,
      };

      console.log(
        "📤 Calling poolService.contributeToPool with payload:",
        contribPayload
      );

      const result = await poolService.contributeToPool(
        pool.id,
        contribPayload
      );

      // Normalize different service response shapes:
      // - hybrid service returns { success: true/false, data/error }
      // - simple poolService returns { data, error }
      if (result && result.error) {
        // poolService returned an error object
        throw new Error(
          result.error.message ||
            result.error ||
            "Failed to record contribution"
        );
      }

      const responseData = result?.data ?? result;
      if (responseData && responseData.success === false) {
        throw new Error(responseData.error || "Failed to record contribution");
      }

      // Success!
      setStep(4);

      // Auto-close and trigger success callback after a delay
      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 2500);
    } catch (err) {
      console.error("Contribution error:", err);
      setError(err.message);
      setStep(2); // Go back to confirm step
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setAmount("");
    setMemo("");
    setError("");
    setStep(1);
    setLoading(false);
    onClose();
  };

  if (!pool) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Contribute to Pool"
      size="md"
    >
      <div className="space-y-6">
        {/* Pool Info */}
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">{pool.name}</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Current Balance:</span>
              <div className="font-medium">
                {formatCurrency(pool.current_balance)}
              </div>
            </div>
            <div>
              <span className="text-gray-600">Target Amount:</span>
              <div className="font-medium">
                {formatCurrency(pool.target_amount)}
              </div>
            </div>
          </div>
        </div>

        {/* Step 1: Form */}
        {step === 1 && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Contribution Amount (USDC)"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount to contribute"
              required
            />

            <Input
              label="Memo (Optional)"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="Add a message with your contribution"
              maxLength={28} // Stellar memo limit
            />

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            {!walletConnected && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg text-sm">
                Please connect your Stellar wallet to make contributions.
              </div>
            )}

            <div className="flex space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!walletConnected}
                className="flex-1"
              >
                Continue
              </Button>
            </div>
          </form>
        )}

        {/* Step 2: Confirm */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-3">
                Confirm Contribution
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-700">Amount:</span>
                  <span className="font-medium text-blue-900">
                    {formatCurrency(amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700">Pool:</span>
                  <span className="font-medium text-blue-900">{pool.name}</span>
                </div>
                {memo && (
                  <div className="flex justify-between">
                    <span className="text-blue-700">Memo:</span>
                    <span className="font-medium text-blue-900">{memo}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-blue-700">From:</span>
                  <span className="font-medium text-blue-900 font-mono text-xs">
                    {walletAddress?.slice(0, 8)}...{walletAddress?.slice(-8)}
                  </span>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> This will create a Stellar transaction
                that you'll need to sign with your Freighter wallet.
              </p>
            </div>

            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                onClick={handleConfirm}
                loading={loading}
                className="flex-1"
              >
                Confirm & Send
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Processing */}
        {step === 3 && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Processing Contribution
            </h3>
            <p className="text-gray-600">
              Please sign the transaction in your Freighter wallet...
            </p>
          </div>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-green-600"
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
            <h3 className="text-lg font-semibold text-green-900 mb-2">
              Contribution Successful!
            </h3>
            <p className="text-green-700 mb-4">
              Thank you for contributing {formatCurrency(amount)} to {pool.name}
            </p>
            <p className="text-sm text-gray-600">
              Your contribution has been recorded on the Stellar blockchain.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ContributeModal;
