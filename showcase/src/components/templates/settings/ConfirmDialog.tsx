// Confirmation for destructive actions, built on the shadcn AlertDialog.
// The confirm button stays in the dialog while the request runs (it shows
// busy text), and the dialog shows the error inline if the request fails,
// so the person can try again or cancel.
import { LoaderCircle } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import StatusAlert from '@/components/cp/StatusAlert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { errorMessage } from './settings-demo';

/** Solid destructive button: white on the destructive red is above 7:1. */
export const destructiveSolid =
  'bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:bg-destructive';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  busyLabel: string;
  /** Runs the action. Throw to keep the dialog open and show the error. */
  onConfirm: () => Promise<void>;
  /** Optional trigger. Focus returns to it when the dialog closes. */
  trigger?: ReactNode;
  /** Blocks the confirm button, for example until a confirmation word is typed. */
  confirmBlocked?: boolean;
  /** Element to focus after the dialog closes. Needed when there is no trigger, or it is gone. */
  returnFocus?: () => HTMLElement | null | undefined;
  children?: ReactNode;
  className?: string;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  busyLabel,
  onConfirm,
  trigger,
  confirmBlocked = false,
  returnFocus,
  children,
  className,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = (next: boolean) => {
    if (busy) return;
    setError(null);
    onOpenChange(next);
  };

  const confirm = async () => {
    if (busy || confirmBlocked) return;
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      setBusy(false);
      onOpenChange(false);
    } catch (err) {
      setBusy(false);
      setError(errorMessage(err));
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={change}>
      {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
      <AlertDialogContent
        className={cn('data-[size=default]:sm:max-w-md', className)}
        onCloseAutoFocus={(event) => {
          const target = returnFocus?.();
          if (target) {
            event.preventDefault();
            target.focus();
          }
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-semibold">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-foreground">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        {error ? (
          <StatusAlert status="error" title="That did not work">
            {error} Try again, or cancel.
          </StatusAlert>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel type="button" aria-disabled={busy || undefined}>
            Cancel
          </AlertDialogCancel>
          <Button
            type="button"
            className={destructiveSolid}
            disabled={confirmBlocked && !busy}
            aria-disabled={busy || undefined}
            aria-busy={busy || undefined}
            onClick={confirm}
          >
            {busy ? (
              <>
                <LoaderCircle aria-hidden="true" className="animate-spin" />
                {busyLabel}
              </>
            ) : (
              confirmLabel
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ConfirmDialog;
