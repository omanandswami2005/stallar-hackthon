import React from "react";
import { useAuth } from "../contexts/AuthContext";
import Card from "../components/common/Card";
import QuizList from "../components/quiz/QuizList";

const QuizPage = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="p-12 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Sign In Required
          </h2>
          <p className="text-gray-600">
            Please sign in to access the Learn2Earn quiz system.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <QuizList />
    </div>
  );
};

export default QuizPage;
