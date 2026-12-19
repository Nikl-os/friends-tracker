import { useNavigate } from 'react-router-dom';
import { Cake } from 'lucide-react';
import type { Person, Group } from '../lib/types';
import {
  getScore,
  getDaysSince,
  getLastMeeting,
  getScoreColor,
  SCORE_BG,
  isBirthdayToday,
} from '../lib/score';
import type { Meeting } from '../lib/types';
import GroupChip from './GroupChip';

interface PersonCardProps {
  person: Person;
  meetings: Meeting[];
  groups: Group[];
}

export default function PersonCard({ person, meetings, groups }: PersonCardProps) {
  const navigate = useNavigate();
  const score = getScore(person, meetings);
  const color = getScoreColor(score);
  const lastMeeting = getLastMeeting(person, meetings);
  const days = getDaysSince(lastMeeting);
  const birthday = isBirthdayToday(person.birthday);
  const personGroups = groups.filter((g) => person.groupIds.includes(g.id));

  return (
    <button
      onClick={() => navigate(`/person/${person.id}`)}
      className="w-full flex items-stretch bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden text-left active:scale-[0.98] transition-transform"
    >
      {/* Score stripe */}
      <div className={`w-1.5 flex-shrink-0 ${SCORE_BG[color]}`} />

      {/* Content */}
      <div className="flex-1 px-3 py-3 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-gray-900 truncate">{person.name}</span>
          {birthday && (
            <span className="text-pink-500 flex-shrink-0">
              <Cake size={14} />
            </span>
          )}
        </div>
        {personGroups.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {personGroups.map((g) => (
              <GroupChip key={g.id} group={g} size="xs" />
            ))}
          </div>
        )}
      </div>

      {/* Days indicator */}
      <div className="flex flex-col items-end justify-center pr-3 py-3 flex-shrink-0">
        <span className={`text-sm font-semibold ${days === null ? 'text-gray-400' : color === 'green' ? 'text-green-600' : color === 'yellow' ? 'text-amber-600' : 'text-red-600'}`}>
          {days === null ? 'Nie' : days === 0 ? 'Heute' : `${days}T`}
        </span>
        <span className="text-xs text-gray-400">{person.rhythmDays}T-Ziel</span>
      </div>
    </button>
  );
}
