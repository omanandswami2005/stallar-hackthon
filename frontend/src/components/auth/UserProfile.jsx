import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import Button from "../common/Button";
import Input from "../common/Input";
import Card from "../common/Card";
import Badge from "../common/Badge";
import { formatDate } from "../../utils/helpers";

const UserProfile = () => {
  const { user, updateProfile, walletAddress, walletConnected } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    firstName: user?.first_name || "",
    lastName: user?.last_name || "",
    university: user?.university || "",
    major: user?.major || "",
    graduationYear: user?.graduation_year || "",
    bio: user?.bio || "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const updates = {
        first_name: formData.firstName,
        last_name: formData.lastName,
        university: formData.university,
        major: formData.major,
        graduation_year: formData.graduationYear,
        bio: formData.bio,
      };

      const result = await updateProfile(updates);

      if (result.success) {
        setSuccess("Profile updated successfully!");
        setIsEditing(false);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: user?.first_name || "",
      lastName: user?.last_name || "",
      university: user?.university || "",
      major: user?.major || "",
      graduationYear: user?.graduation_year || "",
      bio: user?.bio || "",
    });
    setIsEditing(false);
    setError("");
  };

  const getVerificationStatusBadge = (status) => {
    switch (status) {
      case "verified":
        return (
          <Badge variant="success" icon="✓">
            Verified
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="warning" icon="⏳">
            Pending Verification
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="danger" icon="✗">
            Verification Rejected
          </Badge>
        );
      default:
        return <Badge variant="default">Unknown Status</Badge>;
    }
  };

  const getRoleBadge = (role) => {
    const variants = {
      student: "primary",
      contributor: "purple",
      graduate: "orange",
      admin: "danger",
    };

    const icons = {
      student: "🎓",
      contributor: "💝",
      graduate: "🌟",
      admin: "⚙️",
    };

    return (
      <Badge variant={variants[role] || "default"} icon={icons[role]}>
        {role?.charAt(0).toUpperCase() + role?.slice(1)}
      </Badge>
    );
  };

  if (!user) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <p className="text-gray-600">Please log in to view your profile.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              {user.first_name?.[0]}
              {user.last_name?.[0]}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {user.first_name} {user.last_name}
              </h2>
              <p className="text-gray-600">{user.email}</p>
              <div className="flex items-center space-x-2 mt-2">
                {getRoleBadge(user.role)}
                {getVerificationStatusBadge(user.verification_status)}
              </div>
            </div>
          </div>

          {!isEditing && (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              Edit Profile
            </Button>
          )}
        </div>

        {/* Account Status */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Member Since</div>
            <div className="font-semibold text-gray-900">
              {formatDate(user.created_at)}
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Wallet Status</div>
            <div className="font-semibold text-gray-900">
              {walletConnected ? "Connected" : "Not Connected"}
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-sm text-gray-600">Last Login</div>
            <div className="font-semibold text-gray-900">
              {user.last_login ? formatDate(user.last_login) : "Never"}
            </div>
          </div>
        </div>
      </Card>

      {/* Profile Details */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Profile Information
          </h3>
        </div>

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-gray-700"
                >
                  First Name
                </label>
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="Enter your first name"
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Last Name
                </label>
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="Enter your last name"
                />
              </div>
            </div>

            {user.role === "student" && (
              <>
                <div>
                  <label
                    htmlFor="university"
                    className="block text-sm font-medium text-gray-700"
                  >
                    University
                  </label>
                  <Input
                    id="university"
                    name="university"
                    type="text"
                    value={formData.university}
                    onChange={handleInputChange}
                    placeholder="Enter your university"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="major"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Major/Field of Study
                    </label>
                    <Input
                      id="major"
                      name="major"
                      type="text"
                      value={formData.major}
                      onChange={handleInputChange}
                      placeholder="Enter your major"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="graduationYear"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Graduation Year
                    </label>
                    <Input
                      id="graduationYear"
                      name="graduationYear"
                      type="number"
                      min={new Date().getFullYear() - 10}
                      max={new Date().getFullYear() + 10}
                      value={formData.graduationYear}
                      onChange={handleInputChange}
                      placeholder="2025"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="bio"
                className="block text-sm font-medium text-gray-700"
              >
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                value={formData.bio}
                onChange={handleInputChange}
                placeholder="Tell us about yourself..."
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex space-x-4">
              <Button type="submit" loading={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="text-sm font-medium text-gray-700">
                  First Name
                </div>
                <div className="mt-1 text-gray-900">
                  {user.first_name || "Not provided"}
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-gray-700">
                  Last Name
                </div>
                <div className="mt-1 text-gray-900">
                  {user.last_name || "Not provided"}
                </div>
              </div>
            </div>

            {user.role === "student" && (
              <>
                <div>
                  <div className="text-sm font-medium text-gray-700">
                    University
                  </div>
                  <div className="mt-1 text-gray-900">
                    {user.university || "Not provided"}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="text-sm font-medium text-gray-700">
                      Major/Field of Study
                    </div>
                    <div className="mt-1 text-gray-900">
                      {user.major || "Not provided"}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-medium text-gray-700">
                      Graduation Year
                    </div>
                    <div className="mt-1 text-gray-900">
                      {user.graduation_year || "Not provided"}
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <div className="text-sm font-medium text-gray-700">Bio</div>
              <div className="mt-1 text-gray-900">
                {user.bio || "No bio provided yet."}
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Wallet Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Wallet Information
        </h3>

        {walletConnected ? (
          <div className="space-y-4">
            <div>
              <div className="text-sm font-medium text-gray-700">
                Wallet Address
              </div>
              <div className="mt-1 font-mono text-sm text-gray-900 bg-gray-50 p-2 rounded">
                {walletAddress}
              </div>
            </div>

            <div className="flex items-center space-x-2 text-sm text-green-600">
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
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>Wallet connected and verified</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="text-gray-400 mb-4">
              <svg
                className="w-12 h-12 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <p className="text-gray-600 mb-4">
              Connect your Freighter wallet to receive rewards and participate
              in scholarship pools.
            </p>
          </div>
        )}
      </Card>

      {/* Account Actions */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Account Actions
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-900">Change Password</div>
              <div className="text-sm text-gray-600">
                Update your account password
              </div>
            </div>
            <Button variant="outline" size="sm">
              Change Password
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div>
              <div className="font-medium text-gray-900">Download Data</div>
              <div className="text-sm text-gray-600">
                Export your account data and activity
              </div>
            </div>
            <Button variant="outline" size="sm">
              Download
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50">
            <div>
              <div className="font-medium text-red-900">Delete Account</div>
              <div className="text-sm text-red-600">
                Permanently delete your account and all data
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 border-red-300 hover:bg-red-100"
            >
              Delete Account
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default UserProfile;
