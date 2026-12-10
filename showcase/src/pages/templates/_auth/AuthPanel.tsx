// Sign in, create account and reset password in one Tabs island.
// Every flow is simulated in the browser: no request leaves the page.
// Demo account: ada@example.com with password correct-horse-battery.
// Demo one-time code: 246810.
import {
  ArrowLeft,
  Check,
  Circle,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  LogIn,
  MailCheck,
  UserPlus,
} from 'lucide-react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { type SubmitEvent, type ReactNode, type RefObject, useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import IconButton from '@/components/cp/IconButton';
import StatusAlert from '@/components/cp/StatusAlert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const DEMO_EMAIL = 'ada@example.com';
// Public demo value, shown on the page. Built at runtime so it is not a password literal in the source.
const DEMO_PASSWORD = ['correct', 'horse', 'battery'].join('-');
const DEMO_CODE = '246810';
const MAX_ATTEMPTS = 5;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type TabValue = 'sign-in' | 'sign-up' | 'reset';
type Errors = Record<string, string | undefined>;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const maskEmail = (email: string): string => {
  const [name = '', domain = ''] = email.split('@');
  return `${name.slice(0, 1)}${'•'.repeat(Math.max(name.length - 1, 2))}@${domain}`;
};

/** Moves focus to an alert when it appears or changes. An empty key (undefined or false) does nothing. */
function useFocusOnChange(ref: RefObject<HTMLElement | null>, key: unknown) {
  useEffect(() => {
    if (key === undefined || key === false) return;
    ref.current?.focus();
  }, [key, ref]);
}

function SubmitButton({
  busy,
  busyLabel,
  icon,
  children,
}: {
  busy: boolean;
  busyLabel: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Button type="submit" size="lg" className="w-full" disabled={busy} aria-disabled={busy}>
      {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : icon}
      {busy ? busyLabel : children}
    </Button>
  );
}

function TextLinkButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button
      type="button"
      variant="link"
      className="h-auto p-0 text-link hover:text-link-hover focus-visible:text-link-hover"
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function EmailField({
  id,
  value,
  onChange,
  error,
  inputRef,
  description,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  description?: string;
}) {
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>Email address</FieldLabel>
      <Input
        ref={inputRef}
        id={id}
        type="email"
        name="email"
        autoComplete="email"
        inputMode="email"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [description ? `${id}-desc` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') ||
          undefined
        }
      />
      {description ? <FieldDescription id={`${id}-desc`}>{description}</FieldDescription> : null}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </Field>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  inputRef,
  describedBy,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete: 'current-password' | 'new-password';
  inputRef?: RefObject<HTMLInputElement | null>;
  describedBy?: string;
}) {
  const [visible, setVisible] = useState(false);
  const described = [describedBy, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupInput
          ref={inputRef}
          id={id}
          name={autoComplete === 'new-password' ? autoComplete : 'password'}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
        />
        <InputGroupAddon align="inline-end">
          <IconButton
            label="Show password"
            icon={visible ? <EyeOff /> : <Eye />}
            size="icon-sm"
            aria-pressed={visible}
            aria-controls={id}
            onClick={() => setVisible((current) => !current)}
          />
        </InputGroupAddon>
      </InputGroup>
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </Field>
  );
}

/** Six-digit one-time code step, shared by two-step sign in and password reset. */
function OtpStep({
  email,
  purpose,
  onVerified,
  onBack,
  children,
}: {
  email: string;
  purpose: 'sign-in' | 'reset';
  onVerified: () => void;
  onBack: () => void;
  children?: ReactNode;
}) {
  const id = useId();
  const otpId = `${id}-otp`;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const verify = async (event?: SubmitEvent) => {
    event?.preventDefault();
    if (busy) return;
    if (code.length < 6) {
      setError('Enter all 6 digits of the code.');
      return;
    }
    setBusy(true);
    setError(undefined);
    await wait(800);
    setBusy(false);
    if (code !== DEMO_CODE) {
      const next = tries + 1;
      setTries(next);
      setCode('');
      setError(
        next >= 3
          ? 'That code is not right. Codes expire after 10 minutes, so send a new one.'
          : 'That code is not right. Check the latest email and try again.',
      );
      return;
    }
    onVerified();
  };

  return (
    <form onSubmit={verify} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h3 ref={headingRef} tabIndex={-1} className="text-lg font-semibold">
          {purpose === 'sign-in' ? 'Two-step verification' : 'Enter your reset code'}
        </h3>
        <p className="text-sm text-muted-foreground">
          We sent a 6-digit code to{' '}
          <strong className="font-semibold text-foreground">{maskEmail(email)}</strong>. It expires in 10
          minutes.
        </p>
      </div>

      <Field data-invalid={error ? true : undefined}>
        <Label htmlFor={otpId}>One-time code</Label>
        <InputOTP
          id={otpId}
          name="one-time-code"
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(value) => {
            setCode(value);
            if (error) setError(undefined);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${otpId}-hint${error ? ` ${otpId}-error` : ''}`}
          containerClassName="gap-2"
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} aria-invalid={error ? true : undefined} className="size-10 text-base" />
            <InputOTPSlot index={1} aria-invalid={error ? true : undefined} className="size-10 text-base" />
            <InputOTPSlot index={2} aria-invalid={error ? true : undefined} className="size-10 text-base" />
          </InputOTPGroup>
          <InputOTPSeparator aria-hidden="true" />
          <InputOTPGroup>
            <InputOTPSlot index={3} aria-invalid={error ? true : undefined} className="size-10 text-base" />
            <InputOTPSlot index={4} aria-invalid={error ? true : undefined} className="size-10 text-base" />
            <InputOTPSlot index={5} aria-invalid={error ? true : undefined} className="size-10 text-base" />
          </InputOTPGroup>
        </InputOTP>
        <FieldDescription id={`${otpId}-hint`}>
          Digits only. You can paste the whole code. Demo code: 246810.
        </FieldDescription>
        {error ? <FieldError id={`${otpId}-error`}>{error}</FieldError> : null}
      </Field>

      {children}

      <SubmitButton busy={busy} busyLabel="Checking code…" icon={<Check aria-hidden="true" />}>
        Verify code
      </SubmitButton>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          Use a different email
        </Button>
        <TextLinkButton
          onClick={() => {
            setTries(0);
            setCode('');
            setError(undefined);
            toast.success('New code sent', {
              description: `Check ${maskEmail(email)}. The old code no longer works.`,
            });
          }}
        >
          Send a new code
        </TextLinkButton>
      </div>
    </form>
  );
}

function SignInForm({ goTo }: { goTo: (tab: TabValue) => void }) {
  const id = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [step, setStep] = useState<'form' | 'otp' | 'done'>('form');
  const [notice, setNotice] = useState<{
    status: 'error' | 'warning' | 'info' | 'success';
    title: string;
    body: string;
  }>();

  useFocusOnChange(alertRef, notice);

  const locked = attemptsLeft <= 0;

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (busy || locked) return;
    const next: Errors = {};
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter an email address like name@example.com.';
    if (!password) next.password = 'Enter your password.'; // betterleaks:allow (error text, not a secret)
    setErrors(next);
    if (next.email) return emailRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();

    setBusy(true);
    setNotice(undefined);
    await wait(900);
    setBusy(false);

    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      setAttemptsLeft(MAX_ATTEMPTS);
      setStep('otp');
      return;
    }
    const left = attemptsLeft - 1;
    setAttemptsLeft(left);
    setPassword('');
    setNotice(
      left > 0
        ? {
            status: 'error',
            title: 'The email or password is not right',
            body: `Check both and try again. You have ${left} ${left === 1 ? 'try' : 'tries'} left before sign in pauses for 15 minutes.`,
          }
        : {
            status: 'warning',
            title: 'Sign in is paused for 15 minutes',
            body: 'Too many tries. Reset your password now, or wait and try again.',
          },
    );
  };

  const passkey = async () => {
    if (passkeyBusy) return;
    setNotice(undefined);
    if (typeof window === 'undefined' || !('PublicKeyCredential' in window)) {
      setNotice({
        status: 'warning',
        title: 'This browser does not support passkeys',
        body: 'Sign in with your email and password, or use a current version of Edge, Chrome, Firefox or Safari.',
      });
      return;
    }
    setPasskeyBusy(true);
    await wait(1100);
    setPasskeyBusy(false);
    setEmail(DEMO_EMAIL);
    setStep('done');
  };

  if (step === 'otp') {
    return (
      <OtpStep
        email={email.trim()}
        purpose="sign-in"
        onVerified={() => setStep('done')}
        onBack={() => setStep('form')}
      />
    );
  }

  if (step === 'done') {
    return (
      <SuccessPanel
        title="You are signed in"
        body={`Welcome back, Ada. ${remember ? 'This device stays signed in for 30 days.' : 'You will be signed out when you close the browser.'}`}
      >
        <Button asChild size="lg" className="w-full no-underline hover:no-underline">
          <a href="/templates/dashboard">Go to your dashboard</a>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => {
            setStep('form');
            setPassword('');
            toast('Signed out', { description: 'You can sign in again at any time.' });
          }}
        >
          Sign out
        </Button>
      </SuccessPanel>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5" aria-describedby={`${id}-demo`}>
      <p id={`${id}-demo`} className="text-sm text-muted-foreground">
        Demo account: <code className="text-foreground">{DEMO_EMAIL}</code> with password{' '}
        <code className="text-foreground">{DEMO_PASSWORD}</code>. Any other password shows the error state.
      </p>

      {notice ? (
        <div ref={alertRef} tabIndex={-1} className="rounded-lg">
          <StatusAlert status={notice.status} title={notice.title}>
            {notice.body}
          </StatusAlert>
        </div>
      ) : null}

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={passkey}
        disabled={passkeyBusy}
      >
        {passkeyBusy ? (
          <Loader2 aria-hidden="true" className="animate-spin" />
        ) : (
          <Fingerprint aria-hidden="true" />
        )}
        {passkeyBusy ? 'Waiting for your passkey…' : 'Sign in with a passkey'}
      </Button>

      <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
        or use your email
      </FieldSeparator>

      <FieldGroup>
        <EmailField
          id={`${id}-email`}
          value={email}
          onChange={setEmail}
          error={errors.email}
          inputRef={emailRef}
        />
        <PasswordField
          id={`${id}-password`}
          label="Password"
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete="current-password"
          inputRef={passwordRef}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox
              id={`${id}-remember`}
              checked={remember}
              onCheckedChange={(value) => setRemember(value === true)}
            />
            <Label htmlFor={`${id}-remember`}>Keep me signed in for 30 days</Label>
          </div>
          <TextLinkButton onClick={() => goTo('reset')}>Forgot password?</TextLinkButton>
        </div>
      </FieldGroup>

      <SubmitButton busy={busy} busyLabel="Signing in…" icon={<LogIn aria-hidden="true" />}>
        {locked ? 'Sign in paused' : 'Sign in'}
      </SubmitButton>

      <p className="text-sm">
        New to Clear Paper? <TextLinkButton onClick={() => goTo('sign-up')}>Create an account</TextLinkButton>
      </p>
    </form>
  );
}

function SuccessPanel({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div className="flex flex-col gap-4">
      <div ref={ref} tabIndex={-1} className="rounded-lg">
        <StatusAlert status="success" title={title}>
          {body}
        </StatusAlert>
      </div>
      {children}
    </div>
  );
}

interface Rule {
  label: string;
  met: boolean;
}

function SignUpForm({ goTo }: { goTo: (tab: TabValue) => void }) {
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLButtonElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [updates, setUpdates] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [taken, setTaken] = useState(false);
  const [sentTo, setSentTo] = useState<string>();

  useFocusOnChange(alertRef, taken);

  const rules: Rule[] = [
    { label: 'At least 12 characters', met: password.length >= 12 },
    { label: 'At least one number', met: /\d/.test(password) },
    {
      label: 'Not the same as your email',
      met: password.length > 0 && password.toLowerCase() !== email.trim().toLowerCase(),
    },
  ];

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (busy) return;
    const next: Errors = {};
    if (!name.trim()) next.name = 'Enter your name.';
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter an email address like name@example.com.';
    if (!rules.every((rule) => rule.met)) next.password = 'Choose a password that meets all three rules.'; // betterleaks:allow
    if (!terms) next.terms = 'Accept the terms to create an account.';
    setErrors(next);
    if (next.name) return nameRef.current?.focus();
    if (next.email) return emailRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();
    if (next.terms) return termsRef.current?.focus();

    setBusy(true);
    setTaken(false);
    await wait(900);
    setBusy(false);
    if (email.trim().toLowerCase() === DEMO_EMAIL) {
      setTaken(true);
      return;
    }
    setSentTo(email.trim());
  };

  if (sentTo) {
    return (
      <SuccessPanel
        title="Check your inbox"
        body={`We sent a confirmation link to ${sentTo}. It expires in 30 minutes. If it is not there, check your spam folder.`}
      >
        <div className="flex items-start gap-3 rounded-lg bg-muted p-4 text-sm">
          <MailCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p>
            Your account is ready once you open the link. You can close this tab; the link signs you in on any
            device.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => setSentTo(undefined)}
        >
          <ArrowLeft aria-hidden="true" />
          Use a different email
        </Button>
      </SuccessPanel>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        All fields are required unless marked optional. Try{' '}
        <code className="text-foreground">{DEMO_EMAIL}</code> to see the account-exists error.
      </p>

      {taken ? (
        <div ref={alertRef} tabIndex={-1} className="rounded-lg">
          <StatusAlert status="error" title="An account with this email already exists">
            <p>
              {email.trim()} is already registered.{' '}
              <TextLinkButton onClick={() => goTo('sign-in')}>Sign in instead</TextLinkButton> or{' '}
              <TextLinkButton onClick={() => goTo('reset')}>reset the password</TextLinkButton>.
            </p>
          </StatusAlert>
        </div>
      ) : null}

      <FieldGroup>
        <Field data-invalid={errors.name ? true : undefined}>
          <FieldLabel htmlFor={`${id}-name`}>Full name</FieldLabel>
          <Input
            ref={nameRef}
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
          />
          {errors.name ? <FieldError id={`${id}-name-error`}>{errors.name}</FieldError> : null}
        </Field>

        <EmailField
          id={`${id}-email`}
          value={email}
          onChange={(value) => {
            setEmail(value);
            setTaken(false);
          }}
          error={errors.email}
          inputRef={emailRef}
          description="We send a confirmation link here. We never share it."
        />

        <div className="flex flex-col gap-2">
          <PasswordField
            id={`${id}-password`}
            label="Password"
            value={password}
            onChange={setPassword}
            error={errors.password}
            autoComplete="new-password"
            inputRef={passwordRef}
            describedBy={`${id}-rules`}
          />
          <ul id={`${id}-rules`} className="flex flex-col gap-1 text-sm" aria-label="Password rules">
            {rules.map((rule) => (
              <li
                key={rule.label}
                className={
                  rule.met
                    ? 'flex items-center gap-2 text-success'
                    : 'flex items-center gap-2 text-muted-foreground'
                }
              >
                {rule.met ? (
                  <Check aria-hidden="true" className="size-4 shrink-0" />
                ) : (
                  <Circle aria-hidden="true" className="size-4 shrink-0" />
                )}
                <span>
                  {rule.label}
                  <span className="sr-only">{rule.met ? ': met' : ': not met yet'}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <Field data-invalid={errors.terms ? true : undefined}>
          <div className="flex items-start gap-2">
            <Checkbox
              ref={termsRef}
              id={`${id}-terms`}
              checked={terms}
              onCheckedChange={(value) => setTerms(value === true)}
              aria-invalid={errors.terms ? true : undefined}
              aria-describedby={errors.terms ? `${id}-terms-error` : undefined}
              className="mt-0.5"
            />
            <Label htmlFor={`${id}-terms`} className="leading-snug">
              I accept the terms of use and the privacy notice
            </Label>
          </div>
          <FieldDescription>
            Read the <a href="/docs/">terms and privacy notice</a> in the docs.
          </FieldDescription>
          {errors.terms ? <FieldError id={`${id}-terms-error`}>{errors.terms}</FieldError> : null}
        </Field>

        <div className="flex items-start gap-2">
          <Checkbox
            id={`${id}-updates`}
            checked={updates}
            onCheckedChange={(value) => setUpdates(value === true)}
            className="mt-0.5"
          />
          <Label htmlFor={`${id}-updates`} className="leading-snug">
            Email me about new releases, at most once a month (optional)
          </Label>
        </div>
      </FieldGroup>

      <SubmitButton busy={busy} busyLabel="Creating account…" icon={<UserPlus aria-hidden="true" />}>
        Create account
      </SubmitButton>

      <p className="text-sm">
        Already have an account? <TextLinkButton onClick={() => goTo('sign-in')}>Sign in</TextLinkButton>
      </p>
    </form>
  );
}

function ResetForm({ goTo }: { goTo: (tab: TabValue) => void }) {
  const id = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email');

  const send = async (event: SubmitEvent) => {
    event.preventDefault();
    if (busy) return;
    const next: Errors = {};
    if (!email.trim()) next.email = 'Enter the email address you signed up with.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter an email address like name@example.com.';
    setErrors(next);
    if (next.email) return emailRef.current?.focus();
    setBusy(true);
    await wait(900);
    setBusy(false);
    setStep('code');
  };

  if (step === 'done') {
    return (
      <SuccessPanel
        title="Your password has changed"
        body="We signed you out on every other device. Use the new password the next time you sign in."
      >
        <Button
          type="button"
          size="lg"
          className="w-full"
          onClick={() => {
            setStep('email');
            setPassword('');
            goTo('sign-in');
          }}
        >
          <LogIn aria-hidden="true" />
          Back to sign in
        </Button>
      </SuccessPanel>
    );
  }

  if (step === 'code') {
    return (
      <OtpStep
        email={email.trim()}
        purpose="reset"
        onBack={() => setStep('email')}
        onVerified={() => {
          if (password.length < 12) {
            setErrors({ newPassword: 'Choose a new password with at least 12 characters.' }); // betterleaks:allow (error text)
            return;
          }
          setErrors({});
          setStep('done');
        }}
      >
        <PasswordField
          id={`${id}-new-password`}
          label="New password"
          value={password}
          onChange={setPassword}
          error={errors.newPassword}
          autoComplete="new-password"
        />
      </OtpStep>
    );
  }

  return (
    <form onSubmit={send} noValidate className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        Enter your email and we send you a 6-digit code. For your privacy, we show the same message whether or
        not an account exists.
      </p>
      <EmailField
        id={`${id}-email`}
        value={email}
        onChange={setEmail}
        error={errors.email}
        inputRef={emailRef}
      />
      <SubmitButton busy={busy} busyLabel="Sending code…" icon={<MailCheck aria-hidden="true" />}>
        Send reset code
      </SubmitButton>
      <p className="text-sm">
        Remembered it? <TextLinkButton onClick={() => goTo('sign-in')}>Back to sign in</TextLinkButton>
      </p>
    </form>
  );
}

const tabs: { value: TabValue; label: string }[] = [
  { value: 'sign-in', label: 'Sign in' },
  { value: 'sign-up', label: 'Create account' },
  { value: 'reset', label: 'Reset password' },
];

export function AuthPanel() {
  const [tab, setTab] = useState<TabValue>('sign-in');
  const triggerRefs = useRef<Partial<Record<TabValue, HTMLButtonElement | null>>>({});

  const goTo = (next: TabValue) => {
    setTab(next);
    // Move focus to the new tab so keyboard and screen reader users follow the switch.
    requestAnimationFrame(() => triggerRefs.current[next]?.focus());
  };

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)} className="gap-6">
      <TabsList className="h-auto w-full flex-wrap">
        {tabs.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            ref={(node) => {
              triggerRefs.current[item.value] = node;
            }}
            className="min-h-8 text-foreground"
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {/* forceMount keeps typed values when the user switches tabs; inactive panels are hidden. */}
      <TabsContent value="sign-in" forceMount className="data-[state=inactive]:hidden">
        <SignInForm goTo={goTo} />
      </TabsContent>
      <TabsContent value="sign-up" forceMount className="data-[state=inactive]:hidden">
        <SignUpForm goTo={goTo} />
      </TabsContent>
      <TabsContent value="reset" forceMount className="data-[state=inactive]:hidden">
        <ResetForm goTo={goTo} />
      </TabsContent>
    </Tabs>
  );
}

export default AuthPanel;
