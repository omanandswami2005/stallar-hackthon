import React from "react";
import Card from "../common/Card";
import RecognitionBadge from "./RecognitionBadge";
import { formatCurrency } from "../../utils/helpers";

const AchievementSystem = ({ user, contributorStats }) => {
  const achievements = [
    {
      id: "first_contribution",
      title: "First Contribution",
      description: "Made your first contribution to a scholarship pool",
      icon: "🎯",
      unlocked: (contributorStats?.totalContributed || 0) > 0,
      requirement: "Make your first contribution",
    },
    {
      id: "generous_giver",
      title: "Generous Giver",
      description: "Contributed over $100 to scholarship pools",
      icon: "💝",
      unlocked: (contributorStats?.totalContributed || 0) >= 100,
      requirement: "Contribute $100 total",
    },
    {
      id: "pool_supporter",
      title: "Pool Supporter",
      description: "Supported 5 different scholarship pools",
      icon: "🤝",
      unlocked: (contributorStats?.uniquePools || 0) >= 5,
      requirement: "Support 5 different pools",
    },
    {
      id: "consistent_contributor",
      title: "Consistent Contributor",
      description: "Made 10 separate contributions",
      icon: "📈",
      unlocked: (contributorStats?.contributionCount || 0) >= 10,
      requirement: "Make 10 contributions",
    },
    {
      id: "major_donor",
      title: "Major Donor",
      description: "Contributed over $500 to education",
      icon: "🏆",
      unlocked: (contributorStats?.totalContributed || 0) >= 500,
      requirement: "Contribute $500 total",
    },
    {
      id: "education_champion",
      title: "Education Champion",
      description: "Contributed over $1000 to student success",
      icon: "👑",
      unlocked: (contributorStats?.totalContributed || 0) >= 1000,
      requirement: "Contribute $1000 total",
    },
  ];

  const unlockedAchievements = achievements.filter((a) => a.unlocked);
  const lockedAchievements = achievements.filter((a) => !a.unlocked);

  return (
    <div className="space-y-6">
      {/* Recognition Badge */}
      {contributorStats?.totalContributed > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Your Recognition Level
              </h3>
              <RecognitionBadge
                totalContributed={contributorStats.totalContributed}
                size="lg"
              />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(contributorStats.totalContributed)}
              </div>
              <div className="text-sm text-gray-600">Total Contributed</div>
            </div>
          </div>
        </Card>
      )}

      {/* Unlocked Achievements */}
      {unlockedAchievements.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Achievements Unlocked ({unlockedAchievements.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unlockedAchievements.map((achievement) => (
              <div
                key={achievement.id}
                className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg"
              >
                <div className="text-2xl">{achievement.icon}</div>
                <div>
                  <div className="font-medium text-green-900">
                    {achievement.title}
                  </div>
                  <div className="text-sm text-green-700">
                    {achievement.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Locked Achievements */}
      {lockedAchievements.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Upcoming Achievements ({lockedAchievements.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lockedAchievements.map((achievement) => (
              <div
                key={achievement.id}
                className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-200 rounded-lg opacity-75"
              >
                <div className="text-2xl grayscale">{achievement.icon}</div>
                <div>
                  <div className="font-medium text-gray-700">
                    {achievement.title}
                  </div>
                  <div className="text-sm text-gray-600">
                    {achievement.description}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {achievement.requirement}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Progress to Next Achievement */}
      {lockedAchievements.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Next Milestone
          </h3>
          {(() => {
            const nextAchievement = lockedAchievements[0];
            let progress = 0;
            let progressText = "";

            if (nextAchievement.id === "first_contribution") {
              progress = 0;
              progressText =
                "Make your first contribution to unlock this achievement";
            } else if (nextAchievement.id === "generous_giver") {
              progress = Math.min(
                ((contributorStats?.totalContributed || 0) / 100) * 100,
                100
              );
              progressText = `${formatCurrency(
                contributorStats?.totalContributed || 0
              )} / ${formatCurrency(100)}`;
            } else if (nextAchievement.id === "pool_supporter") {
              progress = Math.min(
                ((contributorStats?.uniquePools || 0) / 5) * 100,
                100
              );
              progressText = `${contributorStats?.uniquePools || 0} / 5 pools`;
            } else if (nextAchievement.id === "consistent_contributor") {
              progress = Math.min(
                ((contributorStats?.contributionCount || 0) / 10) * 100,
                100
              );
              progressText = `${
                contributorStats?.contributionCount || 0
              } / 10 contributions`;
            } else if (nextAchievement.id === "major_donor") {
              progress = Math.min(
                ((contributorStats?.totalContributed || 0) / 500) * 100,
                100
              );
              progressText = `${formatCurrency(
                contributorStats?.totalContributed || 0
              )} / ${formatCurrency(500)}`;
            } else if (nextAchievement.id === "education_champion") {
              progress = Math.min(
                ((contributorStats?.totalContributed || 0) / 1000) * 100,
                100
              );
              progressText = `${formatCurrency(
                contributorStats?.totalContributed || 0
              )} / ${formatCurrency(1000)}`;
            }

            return (
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">{nextAchievement.icon}</div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {nextAchievement.title}
                    </div>
                    <div className="text-sm text-gray-600">
                      {nextAchievement.description}
                    </div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">{progressText}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })()}
        </Card>
      )}
    </div>
  );
};

export default AchievementSystem;
