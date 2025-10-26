import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { poolService } from "../../services/poolService";
import sorobanService from "../../services/sorobanService";
import { walletService } from "../../services/walletService";
import Modal from "../common/Modal";
import Button from "../common/Button";
import Input from "../common/Input";

const CreatePoolModal = ({ isOpen, onClose, onSuccess }) => {
  const { user, walletConnected, walletAddress } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    targetAmount: "",
    distributionCriteria: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1); // 1: Form, 2: Blockchain Transaction, 3: Success

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Pool name is required");
      return;
    }

    if (!formData.description.trim()) {
      setError("Pool description is required");
      return;
    }

    if (!formData.targetAmount || parseFloat(formData.targetAmount) <= 0) {
      setError("Please enter a valid target amount");
      return;
    }

    setLoading(true);
    setError("");

    // Check Freighter availability - use walletService which has better detection
    let effectiveWalletAddress = walletAddress;

    // If not connected via AuthContext, try to get wallet directly
    if (!walletConnected || !walletAddress) {
      try {
        console.log("Attempting to connect wallet for pool creation...");
        const connectResult = await walletService.connectWallet();

        if (!connectResult.success) {
          setError(
            connectResult.error ||
              "Unable to connect to Freighter wallet. Please make sure Freighter is installed and unlocked."
          );
          setLoading(false);
          return;
        }

        effectiveWalletAddress = connectResult.data.publicKey;
        console.log("Wallet connected:", effectiveWalletAddress);
      } catch (walletError) {
        console.error("Wallet connection error:", walletError);
        setError(
          "Unable to access Freighter wallet. Please install Freighter from freighter.app and unlock it."
        );
        setLoading(false);
        return;
      }
    }

    setStep(2); // Move to blockchain transaction step

    try {
      let distributionCriteria = {};

      if (formData.distributionCriteria.trim()) {
        try {
          distributionCriteria = JSON.parse(formData.distributionCriteria);
        } catch (parseError) {
          // If not valid JSON, treat it as plain text description
          distributionCriteria = {
            description: formData.distributionCriteria.trim(),
          };
          console.log(
            "Distribution criteria converted from text to object:",
            distributionCriteria
          );
        }
      }

      // Step 1: Create pool on blockchain first
      console.log("Creating pool on blockchain...");
      const blockchainPoolId = `pool_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      const targetAmountStroops = Math.round(
        parseFloat(formData.targetAmount) * 10000000
      ); // Convert to stroops

      let blockchainResult;
      try {
        blockchainResult = await sorobanService.createScholarshipPool(
          effectiveWalletAddress,
          targetAmountStroops,
          blockchainPoolId,
          formData.name.trim(),
          formData.description.trim()
        );
        console.log("Blockchain pool created:", blockchainResult);
      } catch (blockchainError) {
        console.error("Blockchain creation failed:", blockchainError);
        setError(
          `Failed to create pool on blockchain: ${blockchainError.message}`
        );
        setLoading(false);
        setStep(1);
        return;
      }

      // Step 2: Save to backend database
      console.log("Saving pool to database...");
      const poolData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        targetAmount: parseFloat(formData.targetAmount),
        distributionCriteria,
        stellarPublicKey: effectiveWalletAddress,
        // Store the on-chain pool id as the 32-byte hex we used to create it
        blockchainPoolId: blockchainResult.poolId,
      };

      const { data, error: createError } = await poolService.createPool(
        poolData
      );

      if (createError) {
        setError(
          `Pool created on blockchain but failed to save: ${createError.message}`
        );
        setLoading(false);
        setStep(1);
      } else {
        // Success!
        setStep(3);

        // Reset form after short delay
        setTimeout(() => {
          setFormData({
            name: "",
            description: "",
            targetAmount: "",
            distributionCriteria: "",
          });
          setStep(1);
          onSuccess(data);
          onClose();
        }, 2000);
      }
    } catch (err) {
      console.error("Pool creation error:", err);
      setError(`Failed to create pool: ${err.message}`);
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      description: "",
      targetAmount: "",
      distributionCriteria: "",
    });
    setError("");
    setLoading(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Scholarship Pool"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">
            Create a Scholarship Pool
          </h4>
          <p className="text-sm text-blue-800">
            Create a transparent, blockchain-powered scholarship fund that
            alumni and donors can contribute to. Students can apply for
            scholarships based on your criteria.
          </p>
        </div>

        <Input
          label="Pool Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g., Computer Science Excellence Fund"
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe the purpose of this scholarship pool, eligibility criteria, and how funds will be distributed..."
            required
          />
        </div>

        <Input
          label="Target Amount (USDC)"
          name="targetAmount"
          type="number"
          step="0.01"
          min="1"
          value={formData.targetAmount}
          onChange={handleChange}
          placeholder="Enter target funding amount"
          helperText="The goal amount you want to raise for this scholarship pool"
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Distribution Criteria (Optional)
          </label>
          <textarea
            name="distributionCriteria"
            value={formData.distributionCriteria}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            placeholder='Describe eligibility criteria or use JSON format like: {"gpa_minimum": 3.5, "major": "Computer Science"}'
          />
          <p className="mt-1 text-sm text-gray-500">
            Enter plain text description OR JSON format for automated criteria.
            Leave empty for manual review only.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Blockchain Transaction Progress */}
        {step === 2 && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <div>
                <p className="text-sm font-medium text-blue-900">
                  Creating pool on blockchain...
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  Please confirm the transaction in your Freighter wallet
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {step === 3 && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <svg
                className="h-5 w-5 text-green-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-green-900">
                  Pool created successfully!
                </p>
                <p className="text-xs text-green-700 mt-1">
                  Your scholarship pool is now live on the blockchain
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Wallet Connection Warning */}
        {!walletConnected && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <svg
                className="h-5 w-5 text-blue-600 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-blue-900">
                  Freighter Wallet Required
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  You'll be prompted to connect your Freighter wallet when
                  creating the pool. Make sure Freighter is unlocked and set to
                  Testnet.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Important Notes
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>
                    Once created, the pool name and description cannot be
                    changed
                  </li>
                  <li>
                    You'll be able to contribute to your own pool after creation
                  </li>
                  <li>
                    All contributions and distributions are recorded on the
                    Stellar blockchain
                  </li>
                  <li>
                    Pool funds can only be distributed to verified students
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button type="submit" loading={loading} className="flex-1">
            Create Pool
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreatePoolModal;
