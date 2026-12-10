// Danger zone: download your data, and delete the account with a typed
// confirmation. Deletion is scheduled for 30 days, so it can be cancelled.
import { CalendarClock, Download, LoaderCircle, Trash2, Undo2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import StatusAlert from '@/components/cp/StatusAlert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ConfirmDialog, destructiveSolid } from './ConfirmDialog';
import { account, anchorOffset, downloadText, errorMessage, fakeRequest, formatDate } from './settings-demo';

const CONFIRM_WORD = 'DELETE';
const GRACE_DAYS = 30;

export function DangerZone() {
  const [exporting, setExporting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [deleteOn, setDeleteOn] = useState<Date | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const exportData = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await fakeRequest(1200);
      const data = {
        exportedAt: new Date().toISOString(),
        account: { name: account.name, email: account.email },
        workspace: account.workspaceName,
        note: 'Demo export from the Clear Paper settings template.',
      };
      downloadText('paper-and-pine-account.json', `${JSON.stringify(data, null, 2)}\n`, 'application/json');
      toast.success('Your data is downloaded.', { description: 'paper-and-pine-account.json' });
    } catch (err) {
      toast.error('Your data was not exported.', { description: errorMessage(err) });
    } finally {
      setExporting(false);
    }
  };

  const scheduleDeletion = async () => {
    await fakeRequest();
    const date = new Date(Date.now() + GRACE_DAYS * 24 * 60 * 60 * 1000);
    setDeleteOn(date);
    setTyped('');
    toast.warning('Account deletion scheduled.', {
      description: `${account.email} will be deleted on ${formatDate(date)}.`,
    });
  };

  const cancelDeletion = async () => {
    if (cancelling) return;
    setCancelling(true);
    setCancelError(null);
    try {
      await fakeRequest();
      setDeleteOn(null);
      toast.success('Deletion cancelled. Your account stays as it is.');
      requestAnimationFrame(() => headingRef.current?.focus());
    } catch (err) {
      setCancelError(errorMessage(err));
      toast.error('Deletion was not cancelled.', { description: errorMessage(err) });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <section
        aria-labelledby="danger-export"
        className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
      >
        <h3 id="danger-export" className={`text-lg font-semibold ${anchorOffset}`}>
          Download your data
        </h3>
        <p className="text-sm">
          A JSON file with your profile, notification settings and order notes. Do this before you delete your
          account.
        </p>
        <Button
          type="button"
          variant="outline"
          className="w-fit"
          aria-busy={exporting || undefined}
          aria-disabled={exporting || undefined}
          onClick={exportData}
        >
          {exporting ? (
            <LoaderCircle aria-hidden="true" className="animate-spin" />
          ) : (
            <Download aria-hidden="true" />
          )}
          {exporting ? 'Preparing file...' : 'Download my data'}
        </Button>
      </section>

      <section
        aria-labelledby="danger-delete"
        className="flex flex-col gap-3 rounded-lg border border-s-4 border-destructive bg-card p-4"
      >
        <h3
          ref={headingRef}
          id="danger-delete"
          tabIndex={-1}
          className={`flex items-center gap-2 text-lg font-semibold text-destructive ${anchorOffset}`}
        >
          <Trash2 aria-hidden="true" className="size-5 shrink-0" />
          Delete account
        </h3>

        {deleteOn ? (
          <div ref={statusRef} tabIndex={-1} className="flex flex-col gap-3 rounded-lg">
            <StatusAlert status="warning" title={`Your account will be deleted on ${formatDate(deleteOn)}`}>
              Until then you can still sign in and cancel. After that date your profile, API keys and order
              notes are deleted for good.
            </StatusAlert>
            {cancelError ? (
              <StatusAlert status="error" title="Deletion not cancelled">
                {cancelError} Try again in a moment.
              </StatusAlert>
            ) : null}
            <Button
              type="button"
              className="w-fit"
              aria-busy={cancelling || undefined}
              aria-disabled={cancelling || undefined}
              onClick={cancelDeletion}
            >
              {cancelling ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Undo2 aria-hidden="true" />
              )}
              {cancelling ? 'Cancelling...' : 'Cancel deletion'}
            </Button>
          </div>
        ) : (
          <>
            <p className="text-sm">
              Deletes your profile, API keys and order notes after {GRACE_DAYS} days. Orders you placed stay
              in the {account.workspaceName} workspace, because the business needs them for its accounts.
            </p>
            <p className="flex items-center gap-1.5 text-sm">
              <CalendarClock aria-hidden="true" className="size-4 shrink-0" />
              You can cancel at any time in the {GRACE_DAYS} days.
            </p>
            <ConfirmDialog
              open={confirmOpen}
              onOpenChange={(open) => {
                setConfirmOpen(open);
                if (!open) setTyped('');
              }}
              title="Delete your account?"
              description={`We delete ${account.email} and everything linked to it after ${GRACE_DAYS} days. Your API keys stop working today.`}
              confirmLabel="Delete my account"
              busyLabel="Scheduling deletion..."
              confirmBlocked={typed !== CONFIRM_WORD}
              onConfirm={scheduleDeletion}
              returnFocus={() => statusRef.current ?? headingRef.current}
              trigger={
                <Button type="button" className={`w-fit ${destructiveSolid}`}>
                  <Trash2 aria-hidden="true" />
                  Delete my account
                </Button>
              }
            >
              <Field>
                <FieldLabel htmlFor="delete-confirm">Type {CONFIRM_WORD} to confirm</FieldLabel>
                <Input
                  id="delete-confirm"
                  autoComplete="off"
                  spellCheck={false}
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  aria-describedby="delete-confirm-help"
                />
                <FieldDescription id="delete-confirm-help">
                  Use capital letters. The delete button works once the word matches.
                </FieldDescription>
              </Field>
            </ConfirmDialog>
          </>
        )}
      </section>
    </div>
  );
}

export default DangerZone;
