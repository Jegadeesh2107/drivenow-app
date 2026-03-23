import React from 'react';

const config = {
  pending:     { cls: 'badge-pending',     label: 'Pending',     dot: 'bg-yellow-400' },
  accepted:    { cls: 'badge-accepted',    label: 'Accepted',    dot: 'bg-green-400'  },
  rejected:    { cls: 'badge-rejected',    label: 'Rejected',    dot: 'bg-red-400'    },
  'in-progress':{ cls: 'badge-in-progress',label: 'In Progress', dot: 'bg-purple-400' },
  completed:   { cls: 'badge-completed',   label: 'Completed',   dot: 'bg-blue-400'   },
  cancelled:   { cls: 'badge-cancelled',   label: 'Cancelled',   dot: 'bg-gray-400'   },
  approved:    { cls: 'badge-accepted',    label: 'Approved',    dot: 'bg-green-400'  },
  'pending_approval':{ cls: 'badge-pending', label: 'Pending Approval', dot: 'bg-yellow-400' },
};

export default function StatusBadge({ status }) {
  const c = config[status] || { cls: 'badge-cancelled', label: status, dot: 'bg-gray-400' };
  return (
    <span className={c.cls}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} mr-1.5 inline-block`} />
      {c.label}
    </span>
  );
}
