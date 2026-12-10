// "Contact sales" button that opens a Dialog with a validated form.
// The demo sends nothing. It waits a moment, then shows success, or an
// error when the browser is offline. Errors show as text next to each field,
// and the first invalid field gets focus.
import { type ChangeEvent, type SubmitEvent, useEffect, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { StatusAlert } from '@/components/cp/StatusAlert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

type FieldName = 'name' | 'email' | 'company' | 'teamSize' | 'message';
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;
type Status = 'idle' | 'submitting' | 'success' | 'error';

const MESSAGE_MAX = 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELD_ORDER: FieldName[] = ['name', 'email', 'company', 'teamSize', 'message'];
const EMPTY: Values = { name: '', email: '', company: '', teamSize: '', message: '' };
const TEAM_SIZES = ['1 to 25 editors', '26 to 100 editors', '101 to 500 editors', 'More than 500 editors'];

export function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = 'Enter your full name.';
  const email = values.email.trim();
  if (!email) errors.email = 'Enter your work email.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter an email address like name@company.com.';
  if (!values.company.trim()) errors.company = 'Enter your company name.';
  if (!values.teamSize) errors.teamSize = 'Choose how many editors you expect.';
  if (values.message.length > MESSAGE_MAX) {
    errors.message = `Keep the message to ${MESSAGE_MAX.toLocaleString('en-US')} characters. It has ${values.message.length.toLocaleString('en-US')}.`;
  }
  return errors;
}

function RequiredMark() {
  return <span className="font-normal text-muted-foreground">(required)</span>;
}

export interface ContactSalesDialogProps {
  /** Text on the button that opens the dialog. */
  triggerLabel?: string;
  triggerVariant?: 'default' | 'outline' | 'secondary';
  /** What the request is about, shown in the dialog description. */
  topic?: string;
}

export function ContactSalesDialog({
  triggerLabel = 'Contact sales',
  triggerVariant = 'default',
  topic = 'the Enterprise plan',
}: ContactSalesDialogProps) {
  const baseId = useId();
  const fieldId = (field: FieldName) => `${baseId}-${field}`;
  const errorId = (field: FieldName) => `${baseId}-${field}-error`;
  const closeRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [reference, setReference] = useState('');
  const submitting = status === 'submitting';

  // The form unmounts on success, so move focus to the Close button.
  useEffect(() => {
    if (status === 'success') closeRef.current?.focus();
  }, [status]);

  const update =
    (field: FieldName) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const next = { ...values, [field]: event.target.value };
      setValues(next);
      // After the first submit, errors update as the user types.
      if (attempted) setErrors(validate(next));
    };

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) return;
    if (status === 'success') {
      setValues(EMPTY);
      setErrors({});
      setAttempted(false);
      setStatus('idle');
    } else if (status === 'error') {
      // Keep the answers, drop the stale error.
      setStatus('idle');
    }
  };

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setAttempted(true);
    const found = validate(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }
    setStatus('submitting');
    await new Promise((resolve) => setTimeout(resolve, 1200));
    if (!navigator.onLine) {
      setStatus('error');
      return;
    }
    const ref = `FOL-${Math.floor(1000 + Math.random() * 9000)}`;
    setReference(ref);
    setStatus('success');
    toast.success('Request sent', { description: `Reference ${ref}. We reply within one business day.` });
  };

  const describedBy = (field: FieldName, hintId?: string) =>
    [hintId, errors[field] ? errorId(field) : undefined].filter(Boolean).join(' ') || undefined;

  const messageHintId = `${baseId}-message-hint`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant={triggerVariant} size="lg">
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg leading-snug">Contact sales</DialogTitle>
          <DialogDescription className="text-base">
            Ask about {topic}. A person from our sales team replies within one business day. This demo sends
            nothing.
          </DialogDescription>
        </DialogHeader>

        {status === 'success' ? (
          <>
            <StatusAlert status="success" title="Request sent">
              Thanks, {values.name.trim()}. We will email {values.email.trim()} within one business day. Your
              reference is {reference}.
            </StatusAlert>
            <DialogFooter>
              <DialogClose asChild>
                <Button ref={closeRef} variant="outline" size="lg">
                  Close
                </Button>
              </DialogClose>
            </DialogFooter>
          </>
        ) : (
          <form noValidate onSubmit={onSubmit} aria-busy={submitting} className="grid gap-4">
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(errors.name)}>
                <FieldLabel htmlFor={fieldId('name')}>
                  Full name <RequiredMark />
                </FieldLabel>
                <Input
                  id={fieldId('name')}
                  name="name"
                  autoComplete="name"
                  required
                  value={values.name}
                  onChange={update('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={describedBy('name')}
                />
                <FieldError id={errorId('name')}>{errors.name}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor={fieldId('email')}>
                  Work email <RequiredMark />
                </FieldLabel>
                <Input
                  id={fieldId('email')}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  required
                  value={values.email}
                  onChange={update('email')}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={describedBy('email')}
                />
                <FieldError id={errorId('email')}>{errors.email}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.company)}>
                <FieldLabel htmlFor={fieldId('company')}>
                  Company <RequiredMark />
                </FieldLabel>
                <Input
                  id={fieldId('company')}
                  name="company"
                  autoComplete="organization"
                  required
                  value={values.company}
                  onChange={update('company')}
                  aria-invalid={Boolean(errors.company)}
                  aria-describedby={describedBy('company')}
                />
                <FieldError id={errorId('company')}>{errors.company}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.teamSize)}>
                <FieldLabel htmlFor={fieldId('teamSize')}>
                  Expected editors <RequiredMark />
                </FieldLabel>
                <NativeSelect
                  id={fieldId('teamSize')}
                  name="teamSize"
                  required
                  className="w-full"
                  value={values.teamSize}
                  onChange={update('teamSize')}
                  aria-invalid={Boolean(errors.teamSize)}
                  aria-describedby={describedBy('teamSize')}
                >
                  <NativeSelectOption value="">Choose a range</NativeSelectOption>
                  {TEAM_SIZES.map((size) => (
                    <NativeSelectOption key={size} value={size}>
                      {size}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
                <FieldError id={errorId('teamSize')}>{errors.teamSize}</FieldError>
              </Field>

              <Field data-invalid={Boolean(errors.message)}>
                <FieldLabel htmlFor={fieldId('message')}>Message</FieldLabel>
                <FieldDescription id={messageHintId}>
                  Optional. Tell us about your docs, your readers and your deadline.{' '}
                  {values.message.length.toLocaleString('en-US')} of {MESSAGE_MAX.toLocaleString('en-US')}{' '}
                  characters.
                </FieldDescription>
                <Textarea
                  id={fieldId('message')}
                  name="message"
                  rows={4}
                  value={values.message}
                  onChange={update('message')}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={describedBy('message', messageHintId)}
                />
                <FieldError id={errorId('message')}>{errors.message}</FieldError>
              </Field>
            </FieldGroup>

            {status === 'error' ? (
              <StatusAlert status="error" title="Request not sent">
                Your browser is offline. Check your connection, then send again. Your answers are kept.
              </StatusAlert>
            ) : null}

            <p className="sr-only" role="status">
              {submitting ? 'Sending your request.' : ''}
            </p>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" size="lg">
                  Cancel
                </Button>
              </DialogClose>
              {/* aria-disabled, not disabled: a disabled button would drop keyboard focus. */}
              <Button type="submit" size="lg" aria-disabled={submitting}>
                {submitting ? (
                  <>
                    <Spinner aria-hidden="true" />
                    Sending request
                  </>
                ) : (
                  'Send request'
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default ContactSalesDialog;
