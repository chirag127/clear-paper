// Security section: change password, two-step sign-in (set up, recovery
// codes, turn off) and signed-in devices with sign out.
import {
  CircleCheck,
  CircleX,
  Copy,
  Download,
  Laptop,
  LoaderCircle,
  LogOut,
  type LucideIcon,
  ShieldCheck,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { type SubmitEvent, useRef, useState } from 'react';
import { toast } from 'sonner';
import StatusAlert from '@/components/cp/StatusAlert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from './ConfirmDialog';
import {
  account,
  anchorOffset,
  copyText,
  downloadText,
  errorMessage,
  fakeRequest,
  formatDate,
  randomString,
} from './settings-demo';

// Password ----------------------------------------------------------------

interface PasswordValues {
  current: string;
  next: string;
  confirm: string;
}

type PasswordField = keyof PasswordValues;

const emptyPasswords: PasswordValues = { current: '', next: '', confirm: '' };

const passwordRules = [
  { id: 'length', text: 'At least 12 characters', test: (value: string) => value.length >= 12 },
  {
    id: 'mix',
    text: 'At least one number or symbol',
    test: (value: string) => /[\d\W_]/.test(value),
  },
];

function validatePasswords(values: PasswordValues): Partial<Record<PasswordField, string>> {
  const errors: Partial<Record<PasswordField, string>> = {};
  if (!values.current) errors.current = 'Enter your current password.';
  if (!values.next) errors.next = 'Enter a new password.';
  else if (!passwordRules.every((rule) => rule.test(values.next))) {
    errors.next = 'Use at least 12 characters, with at least one number or symbol.';
  } else if (values.next === values.current) {
    errors.next = 'Choose a password that is different from your current one.';
  }
  if (!values.confirm) errors.confirm = 'Enter the new password again.';
  else if (values.confirm !== values.next) errors.confirm = 'The two new passwords do not match.';
  return errors;
}

function PasswordForm() {
  const [values, setValues] = useState<PasswordValues>(emptyPasswords);
  const [errors, setErrors] = useState<Partial<Record<PasswordField, string>>>({});
  const [show, setShow] = useState(false);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const set = (name: PasswordField) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (state === 'saved') setState('idle');
  };

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'saving') return;
    const found = validatePasswords(values);
    setErrors(found);
    const first = (['current', 'next', 'confirm'] as const).find((name) => found[name]);
    if (first) {
      document.getElementById(`password-${first}`)?.focus();
      return;
    }
    setState('saving');
    try {
      await fakeRequest();
      setValues(emptyPasswords);
      setState('saved');
      setMessage('Password changed. Other devices stay signed in until you sign them out below.');
      toast.success('Password changed.', { description: `We sent a confirmation to ${account.email}.` });
    } catch (err) {
      setState('error');
      setMessage(errorMessage(err));
      toast.error('Password not changed.', { description: errorMessage(err) });
    }
  };

  const type = show ? 'text' : 'password';
  const saving = state === 'saving';

  const input = (name: PasswordField, label: string, autoComplete: string, help?: string) => {
    const id = `password-${name}`;
    const describedBy = [help ? `${id}-help` : undefined, errors[name] ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(' ');
    return (
      <Field data-invalid={errors[name] ? true : undefined}>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <Input
          id={id}
          type={type}
          autoComplete={autoComplete}
          spellCheck={false}
          value={values[name]}
          onChange={set(name)}
          aria-invalid={errors[name] ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        {help ? <FieldDescription id={`${id}-help`}>{help}</FieldDescription> : null}
        {errors[name] ? <FieldError id={`${id}-error`}>{errors[name]}</FieldError> : null}
      </Field>
    );
  };

  return (
    <section aria-labelledby="security-password" className="flex flex-col gap-4">
      <h3 id="security-password" className={`text-lg font-semibold ${anchorOffset}`}>
        Password
      </h3>
      <p className="text-sm text-muted-foreground">Last changed on 2 September 2026.</p>
      {state === 'saved' ? (
        <StatusAlert status="success" title="Password changed">
          {message}
        </StatusAlert>
      ) : null}
      {state === 'error' ? (
        <StatusAlert status="error" title="Password not changed">
          {message} Your current password still works.
        </StatusAlert>
      ) : null}
      <form noValidate onSubmit={onSubmit} aria-labelledby="security-password">
        <FieldGroup className="max-w-md">
          {input('current', 'Current password', 'current-password')}
          {input(
            'next',
            'New password',
            'new-password',
            'A long phrase is easier to remember and harder to guess.',
          )}
          <ul aria-label="New password rules" className="-mt-2 flex flex-col gap-1 text-sm">
            {passwordRules.map((rule) => {
              const ok = rule.test(values.next);
              const Icon = ok ? CircleCheck : CircleX;
              return (
                <li key={rule.id} className="flex items-center gap-1.5">
                  <Icon
                    aria-hidden="true"
                    className={`size-4 shrink-0 ${ok ? 'text-success' : 'text-muted-foreground'}`}
                  />
                  <span>
                    {rule.text}
                    <span className="sr-only">{ok ? ': met' : ': not met yet'}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {input('confirm', 'Confirm new password', 'new-password')}
          <Field orientation="horizontal" className="items-center gap-2">
            <Checkbox
              id="password-show"
              checked={show}
              onCheckedChange={(value) => setShow(value === true)}
            />
            <FieldLabel htmlFor="password-show" className="font-normal">
              Show passwords
            </FieldLabel>
          </Field>
        </FieldGroup>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button type="submit" aria-busy={saving || undefined} aria-disabled={saving || undefined}>
            {saving ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
            {saving ? 'Changing password...' : 'Change password'}
          </Button>
        </div>
      </form>
    </section>
  );
}

// Two-step sign-in ------------------------------------------------------------

type TwoStepState = 'off' | 'setup' | 'on';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const makeRecoveryCodes = () =>
  Array.from({ length: 8 }, () => `${randomString(4, CODE_ALPHABET)}-${randomString(4, CODE_ALPHABET)}`);

const makeSetupKey = () =>
  Array.from({ length: 4 }, () => randomString(4, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567')).join(' ');

function TwoStep() {
  const [state, setState] = useState<TwoStepState>('off');
  const [setupKey, setSetupKey] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [recovery, setRecovery] = useState<string[]>([]);
  const [confirmOff, setConfirmOff] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  const startSetup = () => {
    setSetupKey(makeSetupKey());
    setCode('');
    setCodeError(null);
    setState('setup');
    requestAnimationFrame(() => codeRef.current?.focus());
  };

  const verify = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (verifying) return;
    const clean = code.replace(/\s/g, '');
    if (!/^\d{6}$/.test(clean)) {
      setCodeError('Enter the 6-digit code from your authenticator app.');
      codeRef.current?.focus();
      return;
    }
    setCodeError(null);
    setVerifying(true);
    try {
      await fakeRequest();
      setRecovery(makeRecoveryCodes());
      setState('on');
      toast.success('Two-step sign-in is on.', { description: 'Save your recovery codes now.' });
      requestAnimationFrame(() => headingRef.current?.focus());
    } catch (err) {
      setCodeError(`The code was not checked. ${errorMessage(err)}`);
      toast.error('Two-step sign-in is still off.', { description: errorMessage(err) });
    } finally {
      setVerifying(false);
    }
  };

  const copyCodes = async () => {
    const ok = await copyText(recovery.join('\n'));
    if (ok) toast.success('Recovery codes copied.');
    else toast.error('Could not copy. Select the codes and copy them, or download them.');
  };

  const downloadCodes = () => {
    downloadText(
      'paper-and-pine-recovery-codes.txt',
      [
        `Recovery codes for ${account.email}`,
        `Created ${formatDate(new Date())}. Each code works once.`,
        '',
        ...recovery,
        '',
      ].join('\n'),
    );
    toast.success('Recovery codes downloaded.', { description: 'paper-and-pine-recovery-codes.txt' });
  };

  return (
    <section aria-labelledby="security-two-step" className="flex flex-col gap-4">
      <h3
        ref={headingRef}
        id="security-two-step"
        tabIndex={-1}
        className={`flex flex-wrap items-center gap-2 text-lg font-semibold ${anchorOffset}`}
      >
        Two-step sign-in
        {state === 'on' ? (
          <Badge className="bg-success text-primary-foreground">
            <ShieldCheck aria-hidden="true" />
            On
          </Badge>
        ) : (
          <Badge variant="outline">Off</Badge>
        )}
      </h3>

      {state === 'off' ? (
        <>
          <StatusAlert status="warning" title="Your account has only a password">
            Turn on two-step sign-in. Then a stolen password alone cannot open your account.
          </StatusAlert>
          <div>
            <Button type="button" onClick={startSetup}>
              <ShieldCheck aria-hidden="true" />
              Set up two-step sign-in
            </Button>
          </div>
        </>
      ) : null}

      {state === 'setup' ? (
        <div className="flex max-w-xl flex-col gap-4 rounded-lg border border-border bg-card p-4">
          <ol className="flex list-decimal flex-col gap-2 ps-5">
            <li>
              Open an authenticator app on your phone, such as Google Authenticator, Aegis or 1Password.
            </li>
            <li>
              Add an account by entering this setup key:{' '}
              <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono font-semibold break-all">
                {setupKey}
              </code>
            </li>
            <li>Type the 6-digit code that the app shows.</li>
          </ol>
          <form noValidate onSubmit={verify} className="flex flex-col gap-4">
            <Field data-invalid={codeError ? true : undefined} className="max-w-56">
              <FieldLabel htmlFor="two-step-code">6-digit code</FieldLabel>
              <Input
                ref={codeRef}
                id="two-step-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={7}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  if (codeError) setCodeError(null);
                }}
                aria-invalid={codeError ? true : undefined}
                aria-describedby={codeError ? 'two-step-code-help two-step-code-error' : 'two-step-code-help'}
                className="font-mono tracking-widest"
              />
              <FieldDescription id="two-step-code-help">In this demo, any 6 digits work.</FieldDescription>
              {codeError ? <FieldError id="two-step-code-error">{codeError}</FieldError> : null}
            </Field>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" aria-busy={verifying || undefined} aria-disabled={verifying || undefined}>
                {verifying ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
                {verifying ? 'Checking code...' : 'Turn on'}
              </Button>
              <Button type="button" variant="outline" disabled={verifying} onClick={() => setState('off')}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      {state === 'on' ? (
        <>
          <p>
            When you sign in on a new device, we ask for a code from your authenticator app after your
            password.
          </p>
          {recovery.length > 0 ? (
            <div className="flex max-w-xl flex-col gap-3 rounded-lg border border-border bg-card p-4">
              <h4 className="font-semibold">Recovery codes</h4>
              <p className="text-sm">
                Use one of these if you lose your phone. Each code works once. Keep them somewhere safe, such
                as a password manager. They are shown only now.
              </p>
              <ul aria-label="Recovery codes" className="grid grid-cols-2 gap-2 font-mono sm:grid-cols-4">
                {recovery.map((item) => (
                  <li key={item} className="rounded-sm bg-muted px-2 py-1 text-center">
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={copyCodes}>
                  <Copy aria-hidden="true" />
                  Copy codes
                </Button>
                <Button type="button" variant="outline" onClick={downloadCodes}>
                  <Download aria-hidden="true" />
                  Download as text file
                </Button>
                <Button type="button" variant="ghost" onClick={() => setRecovery([])}>
                  I saved them, hide the codes
                </Button>
              </div>
            </div>
          ) : null}
          <ConfirmDialog
            open={confirmOff}
            onOpenChange={setConfirmOff}
            title="Turn off two-step sign-in?"
            description="Your account will be protected by your password only. Your recovery codes stop working."
            confirmLabel="Turn off"
            busyLabel="Turning off..."
            returnFocus={() => headingRef.current}
            onConfirm={async () => {
              await fakeRequest();
              setRecovery([]);
              setState('off');
              toast.warning('Two-step sign-in is off.', {
                description: 'Turn it on again at any time in Security.',
              });
            }}
            trigger={
              <Button type="button" variant="outline" className="w-fit">
                Turn off two-step sign-in
              </Button>
            }
          />
        </>
      ) : null}
    </section>
  );
}

// Signed-in devices --------------------------------------------------------------

interface Session {
  id: string;
  device: string;
  client: string;
  location: string;
  lastActive: string;
  icon: LucideIcon;
  current?: boolean;
}

const initialSessions: Session[] = [
  {
    id: 'sess-win',
    device: 'Windows laptop',
    client: 'Microsoft Edge',
    location: 'London, United Kingdom',
    lastActive: 'Active now',
    icon: Laptop,
    current: true,
  },
  {
    id: 'sess-iphone',
    device: 'iPhone 16',
    client: 'Paper & Pine app 4.12',
    location: 'London, United Kingdom',
    lastActive: 'Last active 2 hours ago',
    icon: Smartphone,
  },
  {
    id: 'sess-mac',
    device: 'MacBook Air',
    client: 'Safari',
    location: 'Lagos, Nigeria',
    lastActive: 'Last active 3 days ago',
    icon: Laptop,
  },
  {
    id: 'sess-tab',
    device: 'Galaxy Tab S10',
    client: 'Chrome',
    location: 'Manchester, United Kingdom',
    lastActive: 'Last active 18 days ago',
    icon: Tablet,
  },
];

function Sessions() {
  const [sessions, setSessions] = useState<Session[]>(initialSessions);
  const [target, setTarget] = useState<Session | 'others' | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const others = sessions.filter((session) => !session.current);

  const signOut = async () => {
    if (!target) return;
    await fakeRequest();
    if (target === 'others') {
      const count = others.length;
      setSessions((prev) => prev.filter((session) => session.current));
      toast.success(`Signed out of ${count} other ${count === 1 ? 'device' : 'devices'}.`);
    } else {
      setSessions((prev) => prev.filter((session) => session.id !== target.id));
      toast.success(`Signed out of ${target.device}.`);
    }
  };

  const dialogTitle =
    target === 'others' ? 'Sign out of all other devices?' : target ? `Sign out of ${target.device}?` : '';
  const dialogText =
    target === 'others'
      ? `${others.length} ${others.length === 1 ? 'device' : 'devices'} will need your password and a two-step code to sign in again. This device stays signed in.`
      : target
        ? `${target.client} on ${target.device} in ${target.location} will need your password to sign in again.`
        : '';

  return (
    <section aria-labelledby="security-sessions" className="flex flex-col gap-3">
      <h3
        ref={headingRef}
        id="security-sessions"
        tabIndex={-1}
        className={`text-lg font-semibold ${anchorOffset}`}
      >
        Signed-in devices
      </h3>
      <p className="text-sm text-muted-foreground">
        If you do not recognise a device, sign it out and change your password.
      </p>
      <ul className="divide-y divide-border rounded-lg border border-border bg-card">
        {sessions.map((session) => {
          const Icon = session.icon;
          return (
            <li key={session.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <Icon aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {session.device}
                  {session.current ? <Badge variant="secondary">This device</Badge> : null}
                </p>
                <p className="text-sm text-muted-foreground">
                  {session.client}. {session.location}. {session.lastActive}.
                </p>
              </div>
              {session.current ? null : (
                <Button
                  id={`signout-${session.id}`}
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Sign out of ${session.device}`}
                  onClick={() => setTarget(session)}
                >
                  <LogOut aria-hidden="true" />
                  Sign out
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {others.length > 0 ? (
        <Button
          id="signout-others"
          type="button"
          variant="outline"
          className="w-fit"
          onClick={() => setTarget('others')}
        >
          <LogOut aria-hidden="true" />
          Sign out of all other devices
        </Button>
      ) : (
        <p className="flex items-center gap-1.5 text-sm">
          <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
          Only this device is signed in.
        </p>
      )}
      <ConfirmDialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
        title={dialogTitle}
        description={dialogText}
        confirmLabel="Sign out"
        busyLabel="Signing out..."
        onConfirm={signOut}
        returnFocus={() => {
          const id = target === 'others' ? 'signout-others' : target ? `signout-${target.id}` : '';
          return (id && document.getElementById(id)) || headingRef.current;
        }}
      />
    </section>
  );
}

export function SecuritySettings() {
  return (
    <div className="flex flex-col gap-10">
      <PasswordForm />
      <TwoStep />
      <Sessions />
    </div>
  );
}

export default SecuritySettings;
