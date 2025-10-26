import React, { useState, useEffect } from "react";
import { demoDataService } from "../../services/demoDataService";
import Card from "../common/Card";
import Button from "../common/Button";
import Badge from "../common/Badge";
import { formatCurrency } from "../../utils/helpers";

const DemoSetup = () => {
  const [demoData, setDemoData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeScenario, setActiveScenario] = useState(null);

  useEffect(() => {
    loadDemoData();
  }, []);

  const loadDemoData = () => {
    const data = demoDataService.getDemoData();
    setDemoData(data);
  };

  const resetDemo = () => {
    setLoading(true);
    setTimeout(() => {
      const newData = demoDataService.resetDemoData();
      setDemoData(newData);
      setLoading(false);
      alert("Demo data has been reset successfully!");
    }, 1000);
  };

  const runScenario = (scenarioName) => {
    setActiveScenario(scenarioName);
    setLoading(true);

    setTimeout(() => {
      switch (scenarioName) {
        case "student_journey":
          simulateStudentJourney();
          break;
        case "contributor_impact":
          simulateContributorImpact();
          break;
        case "graduate_payback":
          simulateGraduatePayback();
          break;
        case "platform_growth":
          simulatePlatformGrowth();
          break;
        default:
          break;
      }
      setLoading(false);
      setActiveScenario(null);
    }, 2000);
  };

  const simulateStudentJourney = () => {
    // Simulate a student completing quizzes and earning rewards
    const userId = 1; // Alex Student
    const quizzes = [1, 2, 3]; // Complete multiple quizzes

    quizzes.forEach((quizId, index) => {
      setTimeout(() => {
        const score = 75 + Math.random() * 20; // Score between 75-95%
        demoDataService.addQuizAttempt(userId, quizId, Math.round(score), []);
      }, index * 500);
    });

    loadDemoData();
    alert(
      "Student journey simulation completed! Alex has completed 3 quizzes and earned rewards."
    );
  };

  const simulateContributorImpact = () => {
    // Simulate contributor making multiple contributions
    const userId = 2; // Sarah Contributor
    const contributions = [
      { poolId: 1, amount: 500 },
      { poolId: 2, amount: 300 },
      { poolId: 4, amount: 200 },
    ];

    contributions.forEach((contrib, index) => {
      setTimeout(() => {
        demoDataService.addContribution(userId, contrib.poolId, contrib.amount);
      }, index * 500);
    });

    loadDemoData();
    alert(
      "Contributor impact simulation completed! Sarah has made significant contributions to multiple pools."
    );
  };

  const simulateGraduatePayback = () => {
    // Simulate graduate giving back to the community
    const userId = 3; // Marcus Graduate
    const contributions = [
      { poolId: 1, amount: 150 },
      { poolId: 5, amount: 100 },
    ];

    contributions.forEach((contrib, index) => {
      setTimeout(() => {
        demoDataService.addContribution(userId, contrib.poolId, contrib.amount);
      }, index * 500);
    });

    loadDemoData();
    alert(
      "Graduate payback simulation completed! Marcus is giving back to help future students."
    );
  };

  const simulatePlatformGrowth = () => {
    // Simulate overall platform activity
    const activities = [
      { type: "quiz", userId: 1, quizId: 4, score: 88 },
      { type: "contribution", userId: 2, poolId: 3, amount: 400 },
      { type: "quiz", userId: 3, quizId: 5, score: 92 },
      { type: "contribution", userId: 1, poolId: 2, amount: 50 },
    ];

    activities.forEach((activity, index) => {
      setTimeout(() => {
        if (activity.type === "quiz") {
          demoDataService.addQuizAttempt(
            activity.userId,
            activity.quizId,
            activity.score,
            []
          );
        } else {
          demoDataService.addContribution(
            activity.userId,
            activity.poolId,
            activity.amount
          );
        }
      }, index * 600);
    });

    loadDemoData();
    alert(
      "Platform growth simulation completed! Multiple users are actively engaging with the platform."
    );
  };

  const scenarios = [
    {
      id: "student_journey",
      title: "Student Learning Journey",
      description:
        "Simulate a student completing quizzes, earning rewards, and progressing through their education",
      icon: "🎓",
      color: "blue",
    },
    {
      id: "contributor_impact",
      title: "Contributor Impact",
      description:
        "Show how contributors fund multiple pools and create lasting impact on student education",
      icon: "💝",
      color: "green",
    },
    {
      id: "graduate_payback",
      title: "Graduate Pay-It-Forward",
      description:
        "Demonstrate graduates giving back to the community that supported their education",
      icon: "🔄",
      color: "purple",
    },
    {
      id: "platform_growth",
      title: "Platform Growth",
      description:
        "Simulate overall platform activity with multiple users engaging simultaneously",
      icon: "📈",
      color: "orange",
    },
  ];

  const demoUsers = demoDataService.getDemoUsers();

  if (!demoData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          StellarScholar Demo Center
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Experience the full potential of our Learn2Earn platform through
          interactive demo scenarios. See how students, contributors, and
          graduates interact to create a sustainable education ecosystem.
        </p>
      </div>

      {/* Demo Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">
            {demoData.quizzes?.length || 0}
          </div>
          <div className="text-sm text-gray-600">Sample Quizzes</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">
            {demoData.pools?.length || 0}
          </div>
          <div className="text-sm text-gray-600">Scholarship Pools</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">
            {demoData.users?.length || 0}
          </div>
          <div className="text-sm text-gray-600">Demo Users</div>
        </Card>
        <Card className="p-6 text-center">
          <div className="text-3xl font-bold text-orange-600 mb-2">
            {formatCurrency(demoData.stats?.totalContributions || 0)}
          </div>
          <div className="text-sm text-gray-600">Total Funding</div>
        </Card>
      </div>

      {/* Demo Scenarios */}
      <Card className="p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Interactive Demo Scenarios
          </h2>
          <Button variant="outline" onClick={resetDemo} disabled={loading}>
            {loading ? "Resetting..." : "Reset Demo Data"}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {scenarios.map((scenario) => (
            <Card
              key={scenario.id}
              className={`p-6 hover:shadow-lg transition-all duration-200 ${
                activeScenario === scenario.id ? "ring-2 ring-blue-500" : ""
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className="text-4xl">{scenario.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {scenario.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {scenario.description}
                  </p>
                  <Button
                    size="sm"
                    onClick={() => runScenario(scenario.id)}
                    disabled={loading}
                    className="w-full"
                  >
                    {activeScenario === scenario.id
                      ? "Running..."
                      : "Run Scenario"}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* Demo User Accounts */}
      <Card className="p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Demo User Accounts
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {demoUsers.map((user) => (
            <Card key={user.id} className="p-4 bg-gray-50">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold mx-auto mb-3">
                  {user.first_name[0]}
                  {user.last_name[0]}
                </div>
                <h3 className="font-medium text-gray-900 mb-1">
                  {user.first_name} {user.last_name}
                </h3>
                <Badge
                  variant={
                    user.role === "admin"
                      ? "danger"
                      : user.role === "contributor"
                      ? "success"
                      : "primary"
                  }
                  size="sm"
                >
                  {user.role}
                </Badge>
                <div className="mt-3 text-xs text-gray-600">
                  <div>Email: {user.email}</div>
                  <div>Password: {user.password}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> Use these demo accounts to explore different
            user perspectives. Each account has pre-configured data and
            different access levels to showcase the platform's features.
          </p>
        </div>
      </Card>

      {/* Sample Quiz Categories */}
      <Card className="p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Sample Quiz Content
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {demoData.quizzes?.map((quiz) => (
            <Card key={quiz.id} className="p-4 bg-gray-50">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-medium text-gray-900 text-sm">
                  {quiz.title}
                </h3>
                <Badge
                  variant={
                    quiz.difficulty === "beginner"
                      ? "success"
                      : quiz.difficulty === "intermediate"
                      ? "warning"
                      : "danger"
                  }
                  size="sm"
                >
                  {quiz.difficulty}
                </Badge>
              </div>
              <p className="text-xs text-gray-600 mb-3">{quiz.description}</p>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">
                  {quiz.questions.length} questions
                </span>
                <span className="font-medium text-green-600">
                  {formatCurrency(quiz.reward_amount)} reward
                </span>
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* Platform Features Showcase */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Platform Features Demonstrated
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Learn2Earn Quizzes
            </h3>
            <p className="text-sm text-gray-600">
              Interactive quizzes with instant USDC rewards for correct answers
            </p>
          </div>

          <div className="text-center">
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
                  d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Scholarship Pools
            </h3>
            <p className="text-sm text-gray-600">
              Community-funded pools supporting student education and growth
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Pay-It-Forward Cycle
            </h3>
            <p className="text-sm text-gray-600">
              Graduates contributing back to create sustainable education
              funding
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Achievement System
            </h3>
            <p className="text-sm text-gray-600">
              Badges and recognition for contributions and learning milestones
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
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
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Admin Dashboard
            </h3>
            <p className="text-sm text-gray-600">
              Comprehensive management tools for platform oversight and user
              verification
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Stellar Integration
            </h3>
            <p className="text-sm text-gray-600">
              Seamless blockchain transactions using Stellar network and USDC
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DemoSetup;
