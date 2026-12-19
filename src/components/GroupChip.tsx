import type { Group } from '../lib/types';

interface GroupChipProps {
  group: Group;
  size?: 'sm' | 'xs';
}

export default function GroupChip({ group, size = 'sm' }: GroupChipProps) {
  const cls = size === 'xs' ? 'text-xs px-1.5 py-0.5' : 'text-xs px-2 py-0.5';
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full font-medium ${cls}`}
      style={{ backgroundColor: group.color + '22', color: group.color }}
    >
      {group.emoji} {group.name}
    </span>
  );
}
