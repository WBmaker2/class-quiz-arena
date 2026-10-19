import type { Achievement } from '../lib/achievements';

export default function AchievementBadge({ achievement, unlocked }: { achievement: Achievement; unlocked: boolean }) {
  return (
    <div
      className={`p-3 rounded-xl border-2 ${unlocked ? 'bg-yellow-50' : 'bg-gray-100 opacity-60'}`}
      style={{ borderColor: unlocked ? '#C99700' : '#B9BEC9' }}
      aria-label={`${achievement.title}: ${achievement.description}${unlocked ? ' (달성)' : ' (미달성)'}`}
    >
      <div className="text-3xl mb-1" aria-hidden="true">
        {achievement.icon}
      </div>
      <p className="font-bold text-sm">{achievement.title}</p>
      <p className="text-xs">{achievement.description}</p>
      <p className="text-xs mt-1">
        {unlocked ? '달성 완료!' : `보상 XP ${achievement.reward.xp} · ⭐ ${achievement.reward.stars}`}
      </p>
    </div>
  );
}
