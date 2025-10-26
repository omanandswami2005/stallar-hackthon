import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { quizService } from "../../services/quizService";
import sorobanService from "../../services/sorobanService";
import Card from "../common/Card";
import Button from "../common/Button";
import Modal from "../common/Modal";
import { formatCurrency } from "../../utils/helpers";

const QuizTaking = ({ quizId, onComplete, onCancel }) => {
  const { user, walletConnected, walletAddress } = useAuth();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [rewardProcessing, setRewardProcessing] = useState(false);

  useEffect(() => {
    loadQuiz();
    setStartTime(Date.now());

    // Timer for tracking time spent
    const timer = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [quizId]);

  const loadQuiz = async () => {
    setLoading(true);
    setError("");

    try {
      // Load quiz from BACKEND
      const { data, error: fetchError } = await quizService.getQuiz(quizId);

      if (fetchError) {
        setError(fetchError.message || "Quiz not found");
        console.error("Quiz loading error:", fetchError);
      } else if (data && data.quiz) {
        setQuiz(data.quiz);
        setAnswers(new Array(data.quiz.questions.length).fill(null));
        console.log("📚 Loaded quiz from backend:", data.quiz.title);
      } else {
        setError("Quiz not found");
      }
    } catch (err) {
      setError("Failed to load quiz");
      console.error("Quiz loading error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (answers.some((answer) => answer === null)) {
      setError("Please answer all questions before submitting");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const totalTimeSpent = Math.floor((Date.now() - startTime) / 1000);

      // Calculate score locally
      let correctCount = 0;
      let totalPoints = 0;
      let earnedPoints = 0;

      quiz.questions.forEach((question, index) => {
        const points = question.points || 1;
        totalPoints += points;
        
        if (answers[index] === question.correctAnswer) {
          correctCount++;
          earnedPoints += points;
        }
      });

      const percentage = (earnedPoints / totalPoints) * 100;
      const passed = percentage >= (quiz.passing_score || quiz.passingScore || 70);

      console.log("📊 Quiz completed:", {
        score: Math.round(percentage),
        passed,
        correctAnswers: correctCount,
        totalQuestions: quiz.questions.length,
      });

      // Prepare result data
      const resultData = {
        score: Math.round(percentage),
        correctAnswers: correctCount,
        totalQuestions: quiz.questions.length,
        passed,
        passingScore: quiz.passing_score || quiz.passingScore || 70,
        timeSpent: totalTimeSpent,
        rewardAmount: passed ? (quiz.reward_amount || quiz.rewardAmount || 0) : 0,
      };

      // If quiz passed AND wallet connected, process REAL blockchain reward
      if (passed && walletConnected && walletAddress) {
        console.log("✅ Quiz passed! Processing REAL blockchain reward...");
        console.log("💰 Reward amount:", quiz.reward_amount || quiz.rewardAmount, "USDC");
        console.log("📍 Wallet address:", walletAddress);

        setRewardProcessing(true);

        try {
          // Submit to backend for REAL blockchain reward distribution
          const submissionData = {
            answers,
            timeSpent: totalTimeSpent,
            stellarPublicKey: walletAddress,
            score: Math.round(percentage),
            passed: true,
          };

          const { data: backendResult, error: submitError } =
            await quizService.submitQuizAttempt(quizId, submissionData);

          if (submitError) {
            console.error("❌ Reward distribution failed:", submitError);
            setError(
              "Quiz passed but reward distribution failed: " +
                submitError.message
            );
          } else if (backendResult.rewardTransactionHash) {
            // SUCCESS! Real blockchain transaction completed
            resultData.rewardTransactionHash =
              backendResult.rewardTransactionHash;
            console.log("🎉 REAL blockchain reward sent!");
            console.log(
              "🔗 Transaction hash:",
              backendResult.rewardTransactionHash
            );

            setTimeout(() => {
              setRewardProcessing(false);
            }, 3000);
          }
        } catch (err) {
          console.error("❌ Reward transaction error:", err);
          setError(
            "Quiz passed but reward transaction failed. Please contact support."
          );
        }
      } else if (passed && !walletConnected) {
        console.log(
          "⚠️ Quiz passed but no wallet connected - no reward distributed"
        );
        setError("Connect your Freighter wallet to receive rewards!");
      } else if (!passed) {
        console.log("❌ Quiz not passed - no reward");
      }

      setResult(resultData);
      setShowResult(true);
    } catch (err) {
      setError("Failed to submit quiz");
      console.error("Quiz submission error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const processRewardPayment = async (quizResult) => {
    // Deprecated - rewards are now handled automatically by backend
    // Keeping this function for backward compatibility
    console.log(
      "Reward payment is now handled automatically by the backend smart contract integration"
    );
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <Card className="p-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-4 bg-gray-200 rounded w-full"></div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (error && !quiz) {
    return (
      <Card className="p-8 text-center">
        <div className="text-red-600 mb-4">
          <svg
            className="w-12 h-12 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Error Loading Quiz
        </h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button onClick={onCancel} variant="outline">
          Go Back
        </Button>
      </Card>
    );
  }

  if (!quiz) return null;

  const currentQ = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <>
      <Card className="p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">{quiz.title}</h2>
            <div className="text-sm text-gray-600">
              Time: {formatTime(timeSpent)}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-sm text-gray-600">
            <span>
              Question {currentQuestion + 1} of {quiz.questions.length}
            </span>
            <span>Reward: {formatCurrency(quiz.reward_amount)}</span>
          </div>
        </div>

        {/* Question */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            {currentQ.question}
          </h3>

          <div className="space-y-3">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                className={`w-full p-4 text-left border-2 rounded-lg transition-colors ${
                  answers[currentQuestion] === index
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center">
                  <div
                    className={`w-4 h-4 rounded-full border-2 mr-3 ${
                      answers[currentQuestion] === index
                        ? "border-blue-500 bg-blue-500"
                        : "border-gray-300"
                    }`}
                  >
                    {answers[currentQuestion] === index && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                  <span className="text-gray-900">{option}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between">
          <div className="flex space-x-3">
            <Button onClick={onCancel} variant="outline">
              Cancel
            </Button>
            {currentQuestion > 0 && (
              <Button onClick={handlePrevious} variant="outline">
                Previous
              </Button>
            )}
          </div>

          <div className="flex space-x-3">
            {currentQuestion < quiz.questions.length - 1 ? (
              <Button
                onClick={handleNext}
                disabled={answers[currentQuestion] === null}
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                loading={submitting}
                disabled={answers[currentQuestion] === null}
              >
                Submit Quiz
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Result Modal */}
      <Modal
        isOpen={showResult}
        onClose={() => {
          setShowResult(false);
          onComplete(result);
        }}
        title="Quiz Results"
      >
        <div className="text-center">
          {/* Result Icon */}
          <div
            className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
              result?.passed ? "bg-green-100" : "bg-red-100"
            }`}
          >
            {result?.passed ? (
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
            ) : (
              <svg
                className="w-8 h-8 text-red-600"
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

          {/* Result Text */}
          <h3
            className={`text-xl font-bold mb-2 ${
              result?.passed ? "text-green-900" : "text-red-900"
            }`}
          >
            {result?.passed ? "Congratulations!" : "Keep Learning!"}
          </h3>

          <p className="text-gray-600 mb-6">
            You scored {result?.score}% ({result?.correctAnswers}/
            {result?.totalQuestions} correct)
            <br />
            {result?.passed
              ? `You passed! Minimum required: ${result?.passingScore}%`
              : `You need ${result?.passingScore}% to pass. Try again!`}
          </p>

          {/* Reward Information */}
          {result?.passed && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-green-900 mb-2">
                🎉 Reward Earned: {formatCurrency(result.rewardEarned)} USDC
              </h4>

              {result.rewardTransactionHash ? (
                <div className="text-green-700">
                  ✅ Reward distributed on blockchain!
                  <div className="text-xs mt-2 font-mono bg-white p-2 rounded border border-green-300 break-all">
                    TX: {result.rewardTransactionHash}
                  </div>
                  <a
                    href={`https://stellar.expert/explorer/testnet/tx/${result.rewardTransactionHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                  >
                    View on Stellar Expert →
                  </a>
                </div>
              ) : walletConnected ? (
                rewardProcessing ? (
                  <div className="flex items-center justify-center text-blue-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                    Processing blockchain reward...
                  </div>
                ) : (
                  <div className="text-yellow-700">
                    ⏳ Reward will be processed on the blockchain
                  </div>
                )
              ) : (
                <div className="text-yellow-700 text-sm">
                  ⚠️ Connect your Freighter wallet before taking quizzes to
                  receive blockchain rewards automatically
                </div>
              )}
            </div>
          )}

          <Button
            onClick={() => {
              setShowResult(false);
              onComplete(result);
            }}
            className="w-full"
          >
            Continue
          </Button>
        </div>
      </Modal>
    </>
  );
};

export default QuizTaking;
