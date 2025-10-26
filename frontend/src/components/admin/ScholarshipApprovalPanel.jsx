import React, { useState, useEffect } from "react";
import { adminService } from "../../services/adminService";
import { poolService } from "../../services/poolService";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import Toast from "../common/Toast";
import { formatCurrency, formatDate } from "../../utils/helpers";

const ScholarshipApprovalPanel = () => {
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState("pending"); // pending, approved, rejected, all
  const [selectedPool, setSelectedPool] = useState("all");
  const [pools, setPools] = useState([]);
  const [toast, setToast] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [reviewData, setReviewData] = useState({
    status: "",
    amountAwarded: "",
    reviewNotes: "",
  });

  useEffect(() => {
    loadApplications();
    loadPools();
  }, [filter, selectedPool]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const filters = {};

      // Filter by status
      if (filter !== "all") {
        filters.status = filter;
      }

      // Filter by pool
      if (selectedPool !== "all") {
        filters.pool_id = selectedPool;
      }

      // Fetch from real API
      const result = await poolService.getAllApplications(filters);

      if (result.success) {
        setApplications(result.data || []);
      } else {
        // Fallback to mock data if API fails
        console.warn("API failed, using mock data:", result.error);
        const mockApplications = generateMockApplications();
        let filtered = mockApplications;

        // Apply filters
        if (filter !== "all") {
          filtered = filtered.filter((app) => app.status === filter);
        }
        if (selectedPool !== "all") {
          filtered = filtered.filter((app) => app.pool_id === selectedPool);
        }

        setApplications(filtered);
      }
    } catch (error) {
      console.error("Failed to load applications:", error);
      showToast("Failed to load applications", "error");
      // Show mock data on error
      setApplications(generateMockApplications());
    } finally {
      setLoading(false);
    }
  };

  const loadPools = async () => {
    try {
      // Load available pools from API
      const result = await poolService.getPools(null, 100);
      if (result.success && result.data) {
        setPools(
          result.data.map((p) => ({ id: p.id, name: p.name || p.title }))
        );
      } else {
        // Fallback to mock pools
        const mockPools = [
          { id: "1", name: "Computer Science Excellence Fund" },
          { id: "2", name: "Women in Tech Scholarship" },
          { id: "3", name: "First Generation College Students" },
          { id: "4", name: "STEM Leadership Award" },
        ];
        setPools(mockPools);
      }
    } catch (error) {
      console.error("Failed to load pools:", error);
    }
  };

  const handleReviewApplication = (application) => {
    setSelectedApplication(application);
    setReviewData({
      status: "",
      amountAwarded: application.requested_amount || "",
      reviewNotes: "",
    });
    setShowDetailsModal(true);
  };

  const handleApprove = async () => {
    if (
      !reviewData.amountAwarded ||
      parseFloat(reviewData.amountAwarded) <= 0
    ) {
      showToast("Please enter a valid award amount", "error");
      return;
    }

    setProcessing(true);
    try {
      // API call to approve application
      const result = await poolService.approveApplication(
        selectedApplication.id,
        {
          amount: parseFloat(reviewData.amountAwarded),
          admin_notes: reviewData.reviewNotes,
          stellar_public_key:
            selectedApplication.student?.stellar_address ||
            selectedApplication.stellar_public_key,
        }
      );

      if (result.success) {
        showToast(
          `✅ Application approved! $${reviewData.amountAwarded} distributed`,
          "success"
        );

        if (result.data?.distribution?.stellar_transaction_id) {
          console.log(
            "🔗 Transaction hash:",
            result.data.distribution.stellar_transaction_id
          );
        }

        setShowDetailsModal(false);
        loadApplications(); // Reload list
      } else {
        showToast(result.error || "Failed to approve application", "error");
      }
    } catch (error) {
      console.error("Approval error:", error);
      showToast("Failed to approve application", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!reviewData.reviewNotes) {
      showToast("Please provide a reason for rejection", "error");
      return;
    }

    setProcessing(true);
    try {
      // API call to reject application
      const result = await poolService.rejectApplication(
        selectedApplication.id,
        {
          admin_notes: reviewData.reviewNotes,
        }
      );

      if (result.success) {
        showToast("Application rejected", "success");
        setShowDetailsModal(false);
        loadApplications();
      } else {
        showToast(result.error || "Failed to reject application", "error");
      }
    } catch (error) {
      console.error("Rejection error:", error);
      showToast("Failed to reject application", "error");
    } finally {
      setProcessing(false);
    }
  };

  const showToast = (message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const generateMockApplications = () => {
    return [
      {
        id: "app1",
        pool_id: "1",
        pool_name: "Computer Science Excellence Fund",
        student: {
          id: "student1",
          first_name: "Sarah",
          last_name: "Johnson",
          email: "sarah.johnson@university.edu",
          institution: "MIT",
          major: "Computer Science",
          gpa: 3.9,
          stellar_address: "GBOR...",
        },
        essay:
          "I am passionate about machine learning and have been working on several AI projects. This scholarship would help me focus on my research in natural language processing while reducing my financial burden. I come from a low-income family and have been working part-time to support my education. My dream is to develop accessible AI technologies that can help underserved communities.",
        requested_amount: 500,
        status: "pending",
        applied_at: "2025-10-20T10:30:00Z",
        academic_achievements: [
          "Dean's List - 3 semesters",
          "Published paper in ACM conference",
          "Hackathon winner - MIT Code Jam 2024",
        ],
      },
      {
        id: "app2",
        pool_id: "2",
        pool_name: "Women in Tech Scholarship",
        student: {
          id: "student2",
          first_name: "Emily",
          last_name: "Chen",
          email: "emily.chen@stanford.edu",
          institution: "Stanford University",
          major: "Software Engineering",
          gpa: 3.85,
          stellar_address: "GAIS...",
        },
        essay:
          "As a woman in tech, I've witnessed the gender gap firsthand. I'm committed to changing this through mentorship and advocacy. This scholarship will allow me to attend conferences and workshops where I can connect with other women in STEM and inspire the next generation.",
        requested_amount: 750,
        status: "pending",
        applied_at: "2025-10-22T14:15:00Z",
        academic_achievements: [
          "Google Scholarship recipient 2024",
          "President of Women in CS club",
          "Internship at Meta",
        ],
      },
      {
        id: "app3",
        pool_id: "1",
        pool_name: "Computer Science Excellence Fund",
        student: {
          id: "student3",
          first_name: "Marcus",
          last_name: "Williams",
          email: "marcus.w@berkeley.edu",
          institution: "UC Berkeley",
          major: "Data Science",
          gpa: 3.75,
          stellar_address: "GCDA...",
        },
        essay:
          "My research focuses on using blockchain technology for social good. I've developed a decentralized voting system for my senior thesis. This scholarship would enable me to present my work at international blockchain conferences and pursue graduate studies.",
        requested_amount: 600,
        status: "approved",
        amount_awarded: 600,
        reviewed_at: "2025-10-23T09:00:00Z",
        reviewed_by: "Admin User",
        applied_at: "2025-10-18T11:20:00Z",
        academic_achievements: [
          "Research Assistant - Blockchain Lab",
          "President's Undergraduate Fellowship",
          "Published on arXiv",
        ],
      },
      {
        id: "app4",
        pool_id: "3",
        pool_name: "First Generation College Students",
        student: {
          id: "student4",
          first_name: "Maria",
          last_name: "Rodriguez",
          email: "maria.r@ucla.edu",
          institution: "UCLA",
          major: "Computer Science",
          gpa: 3.6,
          stellar_address: null,
        },
        essay:
          "I am the first in my family to attend college. My parents immigrated from Mexico and worked hard to give me this opportunity. I want to make them proud by excelling in CS and becoming a role model for my younger siblings. This scholarship would reduce my need to work multiple jobs and allow me to focus on my studies.",
        requested_amount: 400,
        status: "rejected",
        reviewed_at: "2025-10-21T16:30:00Z",
        reviewed_by: "Admin User",
        review_notes:
          "Applicant does not have a Stellar wallet set up. Please connect wallet and reapply.",
        applied_at: "2025-10-19T13:45:00Z",
        academic_achievements: [
          "First-generation student scholarship",
          "Volunteer tutor for local high school",
          "Active in Latino CS community",
        ],
      },
    ];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Scholarship Applications
          </h2>
          <p className="text-gray-600 mt-1">
            Review and approve student scholarship applications
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="primary">
            {applications.filter((a) => a.status === "pending").length} Pending
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="all">All</option>
            </select>
          </div>

          {/* Pool Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Scholarship Pool
            </label>
            <select
              value={selectedPool}
              onChange={(e) => setSelectedPool(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Pools</option>
              {pools.map((pool) => (
                <option key={pool.id} value={pool.id}>
                  {pool.name}
                </option>
              ))}
            </select>
          </div>

          {/* Refresh Button */}
          <div className="flex items-end">
            <Button
              onClick={loadApplications}
              variant="outline"
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Applications List */}
      {loading ? (
        <Card className="p-8">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </Card>
      ) : applications.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="text-gray-400 mb-2">
            <svg
              className="w-16 h-16 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            No Applications Found
          </h3>
          <p className="text-gray-600">
            {filter === "pending"
              ? "No pending applications to review"
              : `No ${filter} applications`}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <Card
              key={application.id}
              className="p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between">
                {/* Student Info */}
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold text-lg">
                        {application.student.first_name[0]}
                        {application.student.last_name[0]}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {application.student.first_name}{" "}
                        {application.student.last_name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {application.student.institution} •{" "}
                        {application.student.major}
                      </p>
                    </div>
                  </div>

                  {/* Pool Info */}
                  <div className="mb-3">
                    <Badge variant="secondary" className="text-xs">
                      📚 {application.pool_name}
                    </Badge>
                  </div>

                  {/* Essay Preview */}
                  <p className="text-gray-700 mb-3 line-clamp-2">
                    {application.essay}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center space-x-6 text-sm">
                    <div>
                      <span className="text-gray-500">GPA:</span>
                      <span className="ml-1 font-semibold text-gray-900">
                        {application.student.gpa}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Requested:</span>
                      <span className="ml-1 font-semibold text-green-600">
                        {formatCurrency(application.requested_amount)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Applied:</span>
                      <span className="ml-1 font-semibold text-gray-900">
                        {formatDate(application.applied_at)}
                      </span>
                    </div>
                  </div>

                  {/* Wallet Status */}
                  {!application.student.stellar_address && (
                    <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                      <p className="text-sm text-yellow-800">
                        ⚠️ No Stellar wallet connected
                      </p>
                    </div>
                  )}

                  {/* Review Notes (if rejected/approved) */}
                  {application.review_notes && (
                    <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <p className="text-sm text-gray-600">
                        <strong>Review Notes:</strong>{" "}
                        {application.review_notes}
                      </p>
                      {application.reviewed_at && (
                        <p className="text-xs text-gray-500 mt-1">
                          Reviewed on {formatDate(application.reviewed_at)}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Status & Actions */}
                <div className="ml-6 flex flex-col items-end space-y-3">
                  <Badge className={getStatusColor(application.status)}>
                    {application.status.toUpperCase()}
                  </Badge>

                  {application.status === "pending" ? (
                    <Button
                      onClick={() => handleReviewApplication(application)}
                      variant="primary"
                      size="sm"
                    >
                      Review Application
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleReviewApplication(application)}
                      variant="outline"
                      size="sm"
                    >
                      View Details
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Application Details Modal */}
      {showDetailsModal && selectedApplication && (
        <Modal
          isOpen={showDetailsModal}
          onClose={() => setShowDetailsModal(false)}
          title="Review Scholarship Application"
          size="xl"
        >
          <div className="space-y-6">
            {/* Student Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">
                Student Information
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Name:</span>
                  <p className="font-medium">
                    {selectedApplication.student.first_name}{" "}
                    {selectedApplication.student.last_name}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Email:</span>
                  <p className="font-medium">
                    {selectedApplication.student.email}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Institution:</span>
                  <p className="font-medium">
                    {selectedApplication.student.institution}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Major:</span>
                  <p className="font-medium">
                    {selectedApplication.student.major}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">GPA:</span>
                  <p className="font-medium">
                    {selectedApplication.student.gpa}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Wallet:</span>
                  <p className="font-medium text-xs">
                    {selectedApplication.student.stellar_address
                      ? `${selectedApplication.student.stellar_address.substring(
                          0,
                          8
                        )}...`
                      : "Not connected"}
                  </p>
                </div>
              </div>
            </div>

            {/* Essay */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                Personal Statement
              </h4>
              <div className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {selectedApplication.essay}
                </p>
              </div>
            </div>

            {/* Achievements */}
            {selectedApplication.academic_achievements && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">
                  Academic Achievements
                </h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  {selectedApplication.academic_achievements.map(
                    (achievement, index) => (
                      <li key={index}>{achievement}</li>
                    )
                  )}
                </ul>
              </div>
            )}

            {/* Review Section (only for pending) */}
            {selectedApplication.status === "pending" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Award Amount (USDC)
                  </label>
                  <input
                    type="number"
                    value={reviewData.amountAwarded}
                    onChange={(e) =>
                      setReviewData({
                        ...reviewData,
                        amountAwarded: e.target.value,
                      })
                    }
                    placeholder="Enter amount"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Review Notes (Optional)
                  </label>
                  <textarea
                    value={reviewData.reviewNotes}
                    onChange={(e) =>
                      setReviewData({
                        ...reviewData,
                        reviewNotes: e.target.value,
                      })
                    }
                    placeholder="Add any notes or feedback..."
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <Button
                    onClick={handleApprove}
                    disabled={
                      processing || !selectedApplication.student.stellar_address
                    }
                    variant="primary"
                    className="flex-1"
                  >
                    {processing ? "Processing..." : "✅ Approve & Send Funds"}
                  </Button>
                  <Button
                    onClick={handleReject}
                    disabled={processing}
                    variant="danger"
                    className="flex-1"
                  >
                    {processing ? "Processing..." : "❌ Reject"}
                  </Button>
                </div>

                {!selectedApplication.student.stellar_address && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Cannot approve: Student has not connected a Stellar
                      wallet
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Already reviewed info */}
            {selectedApplication.status !== "pending" && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">
                  Review Decision
                </h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <Badge
                      className={`ml-2 ${getStatusColor(
                        selectedApplication.status
                      )}`}
                    >
                      {selectedApplication.status.toUpperCase()}
                    </Badge>
                  </div>
                  {selectedApplication.amount_awarded > 0 && (
                    <div>
                      <span className="text-gray-600">Amount Awarded:</span>
                      <span className="ml-2 font-semibold text-green-600">
                        {formatCurrency(selectedApplication.amount_awarded)}
                      </span>
                    </div>
                  )}
                  {selectedApplication.reviewed_at && (
                    <div>
                      <span className="text-gray-600">Reviewed:</span>
                      <span className="ml-2 font-medium">
                        {formatDate(selectedApplication.reviewed_at)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default ScholarshipApprovalPanel;
