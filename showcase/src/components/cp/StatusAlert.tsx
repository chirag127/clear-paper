// Status message with an icon and a text label, never colour alone.
// Errors use role="alert" (assertive); other statuses use role="status" (polite).
import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

export type Status = 'success' | 'warning' | 'error' | 'info';

export interface StatusAlertProps {
  status: Status;
  title: string;
  children?: ReactNode;
  /** Optional action, such as a Retry or Dismiss button, shown at the right. */
  action?: ReactNode;
  /** Hide the "Success:" style text prefix when the title already says it. */
  hideStatusLabel?: boolean;
  className?: string;
}

interface StatusStyle {
  label: string;
  icon: LucideIcon;
  tone: string;
}

const statusStyle: Record<Status, StatusStyle> = {
  success: {
    label: 'Success',
    icon: CircleCheck,
    tone: 'border-success border-l-success text-success',
  },
  warning: {
    label: 'Warning',
    icon: TriangleAlert,
    tone: 'border-warning border-l-warning text-warning',
  },
  error: {
    label: 'Error',
    icon: CircleAlert,
    tone: 'border-destructive border-l-destructive text-destructive',
  },
  info: {
    label: 'Info',
    icon: Info,
    tone: 'border-info border-l-info text-info',
  },
};

export function StatusAlert({
  status,
  title,
  children,
  action,
  hideStatusLabel = false,
  className,
}: StatusAlertProps) {
  const { label, icon: Icon, tone } = statusStyle[status];

  return (
    <Alert
      role={status === 'error' ? 'alert' : 'status'}
      aria-live={status === 'error' ? 'assertive' : 'polite'}
      data-status={status}
      className={cn(
        'border border-l-4 bg-card px-4 py-3 text-base',
        tone,
        action ? 'pr-28' : null,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-5" />
      <AlertTitle className="font-semibold text-current">
        {hideStatusLabel ? <span className="sr-only">{label}: </span> : <span>{label}: </span>}
        {title}
      </AlertTitle>
      {children ? (
        <AlertDescription className="text-sm text-foreground [&_a]:text-link [&_a]:no-underline [&_a]:hover:text-link-hover [&_a]:hover:underline [&_a]:focus-visible:underline">
          {children}
        </AlertDescription>
      ) : null}
      {action ? <AlertAction className="top-2.5 right-3">{action}</AlertAction> : null}
    </Alert>
  );
}

export default StatusAlert;
