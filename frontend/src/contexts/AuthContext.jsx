import React, { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService";
import { walletService } from "../services/walletService";

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);

  useEffect(() => {
    // Auto-login: Check for JWT and verify with backend
    const initializeAuth = async () => {
      try {
        // Check for existing JWT token
        const token = localStorage.getItem("auth_token");
        if (token) {
          console.log("🔐 JWT token found, verifying with backend...");

          // Verify token with backend
          const verifyResult = await authService.verifyToken();

          if (verifyResult.success) {
            console.log(
              "✅ JWT verified successfully, loading user profile..."
            );

            // Token is valid, load full user profile
            await loadUserProfile();

            console.log("✅ Auto-login successful");
          } else {
            console.log("❌ JWT verification failed:", verifyResult.error);
            // Token is invalid/expired, clear it
            localStorage.removeItem("auth_token");
            setUser(null);
            setSession(null);
          }
        } else {
          console.log("ℹ️ No JWT token found, user needs to login");
        }

        // Check for existing wallet connection (only if user is logged in)
        const savedWalletAddress = localStorage.getItem("wallet_address");
        if (savedWalletAddress && localStorage.getItem("auth_token")) {
          console.log("🔗 Reconnecting wallet:", savedWalletAddress);
          await connectExistingWallet(savedWalletAddress);
        }
      } catch (error) {
        console.error("❌ Auth initialization error:", error);
        // Clear invalid session on error
        localStorage.removeItem("auth_token");
        setUser(null);
        setSession(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const loadUserProfile = async () => {
    try {
      const result = await authService.getProfile();
      if (result.success) {
        setUser(result.data);
        setSession({ access_token: localStorage.getItem("auth_token") });
      } else {
        // Clear invalid session
        localStorage.removeItem("auth_token");
        setUser(null);
        setSession(null);
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
      localStorage.removeItem("auth_token");
      setUser(null);
      setSession(null);
    }
  };

  const connectExistingWallet = async (address) => {
    try {
      const balance = await walletService.getBalance(address);
      setWalletAddress(address);
      setWalletConnected(true);
      setWalletBalance(balance);
    } catch (error) {
      console.error("Failed to connect existing wallet:", error);
      localStorage.removeItem("wallet_address");
    }
  };

  const signIn = async (email, password) => {
    try {
      setLoading(true);
      const result = await authService.signIn(email, password);

      if (result.success) {
        localStorage.setItem("auth_token", result.data.data.token);
        setUser(result.data.data.user);
        setSession({ access_token: result.data.data.token });

        return {
          success: true,
          user: result.data.data.user,
          data: result.data.data,
        };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (userData) => {
    try {
      setLoading(true);
      const result = await authService.signUp(userData);

      if (result.success) {
        localStorage.setItem("auth_token", result.data.data.token);
        setUser(result.data.data.user);
        setSession({ access_token: result.data.data.token });
        return {
          success: true,
          user: result.data.data.user,
          data: result.data.data,
        };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      // Clear local storage
      localStorage.removeItem("auth_token");
      localStorage.removeItem("wallet_address");

      // Reset state
      setUser(null);
      setSession(null);
      setWalletConnected(false);
      setWalletAddress(null);
      setWalletBalance(0);

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const connectWallet = async () => {
    try {
      setLoading(true);
      const result = await walletService.connectWallet();

      if (result.success) {
        setWalletAddress(result.data.publicKey);
        setWalletConnected(true);
        setWalletBalance(result.data.balance || 0);

        // Save wallet address
        localStorage.setItem("wallet_address", result.data.publicKey);

        // Update user profile with wallet address if user is logged in
        if (user) {
          await authService.updateWallet(result.data.publicKey);
          await loadUserProfile(); // Refresh user data
        }

        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const disconnectWallet = async () => {
    try {
      localStorage.removeItem("wallet_address");
      setWalletConnected(false);
      setWalletAddress(null);
      setWalletBalance(0);

      // Update user profile to remove wallet address
      if (user) {
        await authService.updateProfile({ wallet_address: null });
        await loadUserProfile();
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const refreshWalletBalance = async () => {
    if (walletAddress) {
      try {
        const balance = await walletService.getBalance(walletAddress);
        setWalletBalance(balance);
        return balance;
      } catch (error) {
        console.error("Failed to refresh wallet balance:", error);
        return walletBalance;
      }
    }
    return 0;
  };

  const updateProfile = async (profileData) => {
    try {
      const result = await authService.updateProfile(profileData);
      if (result.success) {
        setUser(result.data);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const value = {
    // State
    user,
    session,
    loading,
    walletConnected,
    walletAddress,
    walletBalance,

    // Authentication methods
    signIn,
    signUp,
    signOut,
    updateProfile,

    // Wallet methods
    connectWallet,
    disconnectWallet,
    refreshWalletBalance,

    // Utility methods
    loadUserProfile,

    // Computed properties
    isAuthenticated: !!user && !!session,
    isVerified: user?.verification_status === "verified",
    hasWallet: !!walletAddress,
    canUseFeatures:
      !!user && user?.verification_status === "verified" && !!walletAddress,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
