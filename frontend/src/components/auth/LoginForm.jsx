import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import Button from "../common/Button";
import Input from "../common/Input";
import Card from "../common/Card";
import { useNavigate, Link, useLocation } from "react-router-dom";

const LoginForm = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Get redirect path from location state
  const from = location.state?.from?.pathname || "/dashboard";

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      console.log("🔐 Starting login process...");
      const result = await signIn(formData.email, formData.password);
      console.log("🔐 Login result:", result);

      if (result.success) {
        // Redirect based on user role and verification status
        const user = result.user || result.data?.user;
        console.log("👤 User data:", user);

        if (user?.role === "admin") {
          console.log("🚀 Redirecting to admin dashboard");
          navigate("/admin", { replace: true });
        } else if (user?.verification_status === "pending") {
          console.log("🚀 Redirecting to dashboard with pending verification");
          navigate("/dashboard", {
            replace: true,
            state: {
              message:
                "Your account is pending verification. An admin will review your application soon.",
              showVerificationStatus: true,
            },
          });
        } else if (
          user?.verification_status === "verified" &&
          !user?.wallet_address
        ) {
          console.log(
            "🚀 Redirecting to dashboard with wallet connection prompt"
          );
          navigate("/dashboard", {
            replace: true,
            state: {
              message:
                "Please connect your wallet to complete your setup and start earning rewards!",
              showWalletConnection: true,
            },
          });
        } else {
          console.log("🚀 Redirecting to default dashboard");
          navigate(from, { replace: true });
        }
      } else {
        console.log("❌ Login failed:", result.error);
        setErrors({ submit: result.error });
      }
    } catch (error) {
      console.log("❌ Login error:", error);
      setErrors({ submit: "Login failed. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoUser) => {
    setLoading(true);
    setErrors({});

    try {
      const result = await signIn(demoUser.email, demoUser.password);

      if (result.success) {
        navigate("/dashboard", { replace: true });
      } else {
        setErrors({ submit: "Demo login failed. Please try manual login." });
      }
    } catch (error) {
      setErrors({ submit: "Demo login failed. Please try manual login." });
    } finally {
      setLoading(false);
    }
  };

  const demoUsers = [
    {
      email: "student@university.edu",
      password: "demo123",
      role: "Student",
      description: "Experience the student dashboard and Learn2Earn features",
    },
    {
      email: "contributor@company.com",
      password: "demo123",
      role: "Contributor",
      description: "Explore pool funding and impact tracking",
    },
    {
      email: "graduate@alumni.edu",
      password: "demo123",
      role: "Graduate",
      description: "See the pay-it-forward contribution interface",
    },
    {
      email: "admin@stellarscholar.com",
      password: "admin123",
      role: "Admin",
      description: "Access platform management and user verification",
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">SS</span>
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Sign in to your StellarScholar account
          </p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Email Address
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                error={errors.email}
                placeholder="your.email@university.edu"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleInputChange}
                error={errors.password}
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded"
                />
                <label
                  htmlFor="rememberMe"
                  className="ml-2 block text-sm text-gray-900 dark:text-gray-100"
                >
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <Link
                  to="/forgot-password"
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {errors.submit && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="text-sm text-red-700">{errors.submit}</div>
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full">
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* Demo Accounts Section */}
          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300 dark:border-gray-700" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                  Or try a demo account
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {demoUsers.map((demoUser, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleDemoLogin(demoUser)}
                  disabled={loading}
                  className="w-full text-left p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-gray-700 dark:hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-gray-100">
                        {demoUser.role} Demo
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {demoUser.description}
                      </div>
                    </div>
                    <div className="text-blue-600">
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
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Register Link */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Create one here
              </Link>
            </p>
          </div>
        </Card>

        {/* Quick Demo Link */}
        <div className="text-center">
          <Link
            to="/demo"
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500"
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
            Explore platform features without signing in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
