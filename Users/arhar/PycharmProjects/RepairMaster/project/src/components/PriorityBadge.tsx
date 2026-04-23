import { PRIORITY_CONFIG } from '../lib/config';
import type { RepairPriority } from '../types';

interface Props {
  priority: RepairPriority;
  size?: 'sm' | 'md';
}

export default function PriorityBadge({ priority, size = 'md' }: Props) {
  const cfg = PRIORITY_CONFIG[priority];
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${padding} ${cfg.color} ${cfg.bg} ${cfg.border}`}
    >
      {cfg.label}
    </span>
  );
}
