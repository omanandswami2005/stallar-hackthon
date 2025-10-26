import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import Card from "../common/Card";
import Button from "../common/Button";
import QuizTaking from "./QuizTaking";
import { quizService } from "../../services/quizService";

const QuizList = () => {
  const { user, walletConnected } = useAuth();
  const [selectedQuizId, setSelectedQuizId] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    setLoading(true);
    setError("");
    
    try {
      const { data, error: fetchError } = await quizService.getQuizzes();
      
      if (fetchError) {
        setError(fetchError.message);
      } else {
        setQuizzes(data.quizzes || []);
      }
    } catch (err) {
      setError("Failed to load quizzes");
      console.error("Error loading quizzes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = (quizId) => {
    setSelectedQuizId(quizId);
  };

  const handleQuizComplete = () => {
    setSelectedQuizId(null);
  };

  const handleQuizCancel = () => {
    setSelectedQuizId(null);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800";
      case "intermediate":
        return "bg-yellow-100 text-yellow-800";
      case "advanced":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (selectedQuizId) {
    return (
      <QuizTaking
        quizId={selectedQuizId}
        onComplete={handleQuizComplete}
        onCancel={handleQuizCancel}
      />
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse space-y-3">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadQuizzes}>Retry</Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Available Quizzes
            </h2>
            <p className="text-gray-600 mt-1">
              Complete quizzes to earn USDC rewards on Stellar blockchain
            </p>
          </div>
          {!walletConnected && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                💡 Connect your Freighter wallet to receive blockchain rewards!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Quiz Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((quiz) => (
          <Card key={quiz.id} className="p-6 hover:shadow-lg transition-shadow">
            {/* Quiz Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {quiz.title}
                </h3>
                <span
                  className={`inline-block px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(
                    quiz.difficulty
                  )}`}
                >
                  {quiz.difficulty}
                </span>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">
                  ${quiz.rewardAmount}
                </div>
                <div className="text-xs text-gray-500">USDC Reward</div>
              </div>
            </div>

            {/* Quiz Description */}
            <p className="text-gray-600 text-sm mb-4">{quiz.description}</p>

            {/* Quiz Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="text-xs text-gray-500">Questions</div>
                <div className="text-sm font-semibold text-gray-900">
                  {quiz.questionCount}
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Time Limit</div>
                <div className="text-sm font-semibold text-gray-900">
                  {Math.floor(quiz.timeLimit / 60)} min
                </div>
              </div>
            </div>

            {/* Category Badge */}
            <div className="mb-4">
              <span className="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                📚 {quiz.category}
              </span>
            </div>

            {/* Start Button */}
            <Button
              onClick={() => handleStartQuiz(quiz.id)}
              className="w-full"
              variant="primary"
            >
              Start Quiz
            </Button>

            {/* Wallet Warning */}
            {!walletConnected && (
              <p className="text-xs text-gray-500 text-center mt-2">
                Connect wallet to earn rewards
              </p>
            )}
          </Card>
        ))}
      </div>

      {/* Info Banner */}
      <Card className="p-6 bg-blue-50 border border-blue-200">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <svg
              className="w-6 h-6 text-blue-600"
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
          </div>
          <div>
            <h4 className="text-sm font-semibold text-blue-900 mb-1">
              How It Works
            </h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>
                ✅ Complete the quiz and pass the minimum score requirement
              </li>
              <li>
                💰 Rewards are automatically sent to your Stellar wallet via
                smart contracts
              </li>
              <li>
                🔗 Transaction hashes are provided for verification on Stellar
                Expert
              </li>
              <li>
                🎓 All quiz data is stored locally - no backend fetching
                required for MVP
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default QuizList;
