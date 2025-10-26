import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Card from "../common/Card";
import Button from "../common/Button";
import { formatCurrency } from "../../utils/helpers";

const QuizResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;

  if (!result) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            No Results Found
          </h2>
          <p className="text-gray-600 mb-4">
            Quiz results not available. Please take a quiz first.
          </p>
          <Button onClick={() => navigate("/quizzes")}>Back to Quizzes</Button>
        </Card>
      </div>
    );
  }

  const {
    score,
    passed,
    rewardEarned,
    correctAnswers,
    totalQuestions,
    passingScore,
    feedback,
  } = result;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Card className="p-8">
        <div className="text-center mb-8">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
              passed ? "bg-green-100" : "bg-red-100"
            }`}
          >
            {passed ? (
              <svg
                className="w-10 h-10 text-green-600"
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
            ) : (
              <svg
                className="w-10 h-10 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            )}
          </div>

          <h1
            className={`text-3xl font-bold mb-2 ${
              passed ? "text-green-900" : "text-red-900"
            }`}
          >
            {passed ? "Quiz Passed!" : "Quiz Failed"}
          </h1>

          <p className="text-gray-600 mb-6">{feedback}</p>
        </div>

        {/* Score Details */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="text-center">
            <div
              className={`text-4xl font-bold mb-2 ${
                passed ? "text-green-600" : "text-red-600"
              }`}
            >
              {score}%
            </div>
            <div className="text-sm text-gray-600">Your Score</div>
          </div>

          <div className="text-center">
            <div className="text-4xl font-bold text-gray-900 mb-2">
              {correctAnswers}/{totalQuestions}
            </div>
            <div className="text-sm text-gray-600">Correct Answers</div>
          </div>
        </div>

        {/* Reward Information */}
        {passed && rewardEarned > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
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
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                  />
                </svg>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-green-900">
                  Reward Earned!
                </h3>
                <p className="text-green-700">
                  You've earned <strong>{formatCurrency(rewardEarned)}</strong>{" "}
                  for completing this quiz successfully.
                </p>
                <p className="text-sm text-green-600 mt-1">
                  Connect your wallet to receive your rewards on the Stellar
                  network.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Passing Score Info */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Passing Score Required:</span>
            <span className="font-semibold text-gray-900">{passingScore}%</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => navigate("/quizzes")}
            variant="outline"
            className="flex-1"
          >
            Back to Quizzes
          </Button>

          <Button onClick={() => navigate("/dashboard")} className="flex-1">
            Go to Dashboard
          </Button>

          {!passed && (
            <Button
              onClick={() => window.location.reload()}
              variant="secondary"
              className="flex-1"
            >
              Try Again
            </Button>
          )}
        </div>

        {/* Next Steps */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            What's Next?
          </h3>
          <div className="space-y-2 text-sm text-gray-600">
            {passed ? (
              <>
                <p>✅ Quiz completed successfully</p>
                <p>💰 Reward earned and ready for withdrawal</p>
                <p>🎯 Try more quizzes to earn additional rewards</p>
                <p>🎓 Apply for scholarship pools with your achievements</p>
              </>
            ) : (
              <>
                <p>📚 Review the material and try again</p>
                <p>🎯 You need {passingScore}% to pass and earn rewards</p>
                <p>💡 Take your time and read each question carefully</p>
                <p>🔄 You can retake this quiz anytime</p>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default QuizResults;
