import React from 'react';
import { CheckCircle2, Clock, UserCheck, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../lib/complaintHelpers';

export default function StatusTimeline({ complaint }) {
  const { t } = useTranslation();
  if (!complaint) return null;

  const status = String(complaint.status || 'pending').toLowerCase();
  const hasAssignee = Boolean(complaint.assigned_to || complaint.admin_remarks || status !== 'pending');
  const isInProgress = status === 'in_progress' || status === 'escalated' || status === 'resolved';
  const isResolved = status === 'resolved';

  const steps = [
    {
      key: 'filed',
      label: t('ticket.filed'),
      done: true,
      active: status === 'pending' && !hasAssignee,
      date: formatDate(complaint.created_at),
      Icon: Clock
    },
    {
      key: 'assigned',
      label: t('ticket.assigned'),
      done: hasAssignee,
      active: status === 'pending' && hasAssignee,
      date: hasAssignee && complaint.updated_at ? formatDate(complaint.updated_at) : null,
      Icon: UserCheck
    },
    {
      key: 'in_progress',
      label: t('ticket.inProgress'),
      done: isInProgress,
      active: status === 'in_progress' || status === 'escalated',
      date: isInProgress && complaint.updated_at ? formatDate(complaint.updated_at) : null,
      Icon: Wrench
    },
    {
      key: 'resolved',
      label: t('ticket.resolved'),
      done: isResolved,
      active: isResolved,
      date: isResolved && complaint.updated_at ? formatDate(complaint.updated_at) : null,
      Icon: CheckCircle2
    }
  ];

  return (
    <div className="p-4 rounded-[20px] bg-white/[0.04] border border-[var(--border-subtle)] space-y-3">
      <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)] block">
        {t('ticket.timeline')}
      </span>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {steps.map((step, idx) => {
          const Icon = step.Icon;
          return (
            <div key={step.key} className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5 flex-1 relative">
              <div
                className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition ${
                  step.active
                    ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.35)]'
                    : step.done
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                    : 'bg-white/[0.04] text-[var(--text-muted)] border-[var(--border-subtle)]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="sm:text-center">
                <p className={`text-[11px] font-medium ${step.done ? 'text-white' : 'text-[var(--text-muted)]'}`}>
                  {step.label}
                </p>
                {step.date && (
                  <p className="text-[10px] text-[var(--text-muted)]">{step.date}</p>
                )}
              </div>
              {idx < steps.length - 1 && (
                <div className="hidden sm:block absolute top-4 left-[calc(50%+18px)] right-[calc(-50%+18px)] h-[1px] bg-[var(--border-subtle)]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
