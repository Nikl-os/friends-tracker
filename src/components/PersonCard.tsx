import { useNavigate } from 'react-router-dom';
import { Cake } from 'lucide-react';
import type { Person, Group, Meeting } from '../lib/types';
import { getScore, getDaysSince, getLastMeeting, getScoreColor, isBirthdayToday } from '../lib/score';

const STATUS_COLOR: Record<string, string> = {
  green:  'var(--green)',
  yellow: 'var(--yellow)',
  red:    'var(--red)',
};

interface PersonCardProps {
  person: Person;
  meetings: Meeting[];
  groups: Group[];
}

export default function PersonCard({ person, meetings, groups }: PersonCardProps) {
  const navigate = useNavigate();
  const score = getScore(person, meetings);
  const colorKey = getScoreColor(score);
  const lastMeeting = getLastMeeting(person, meetings);
  const days = getDaysSince(lastMeeting);
  const birthday = isBirthdayToday(person.birthday);
  const personGroups = groups.filter((g) => person.groupIds.includes(g.id));
  const statusColor = STATUS_COLOR[colorKey];

  const daysLabel =
    days === null ? 'nie'
    : days === 0  ? 'heute'
    : days === 1  ? 'tag'
    : 'tage';

  const daysDisplay = days === null ? '–' : String(days);

  return (
    <button
      onClick={() => navigate(`/person/${person.id}`)}
      className="card w-full flex items-center gap-4 px-5 py-[18px] text-left transition-all active:scale-[0.98] active:opacity-80"
    >
      {/* Status dot */}
      <div
        className="w-[7px] h-[7px] rounded-full flex-shrink-0"
        style={{ backgroundColor: statusColor }}
      />

      {/* Name + groups */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="text-[17px] font-semibold leading-snug truncate"
            style={{ color: 'var(--fg)' }}
          >
            {person.name}
          </span>
          {birthday && (
            <Cake size={13} className="flex-shrink-0" style={{ color: '#FF375F' }} />
          )}
        </div>
        {personGroups.length > 0 && (
          <p
            className="text-[13px] mt-0.5 truncate"
            style={{ color: 'var(--fg-2)' }}
          >
            {personGroups.map((g) => `${g.emoji} ${g.name}`).join(' · ')}
          </p>
        )}
      </div>

      {/* Days counter – big focal number */}
      <div className="text-right flex-shrink-0 min-w-[48px]">
        <p
          className="text-[34px] font-bold leading-none tabular-nums"
          style={{ color: days === null ? 'var(--fg-3)' : statusColor }}
        >
          {daysDisplay}
        </p>
        <p
          className="text-[10px] uppercase tracking-widest mt-0.5"
          style={{ color: 'var(--fg-3)' }}
        >
          {daysLabel}
        </p>
      </div>
    </button>
  );
}
