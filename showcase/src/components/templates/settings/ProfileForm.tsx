// Profile section of the settings template: photo upload and a personal
// details form with inline validation, an error summary, a saving state,
// and success or error messages (inline and as toasts).
import { CircleCheck, CircleDot, ImageUp, LoaderCircle, Save, Trash2, Undo2 } from 'lucide-react';
import { type ChangeEvent, type SubmitEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import StatusAlert from '@/components/cp/StatusAlert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { account, anchorOffset, errorMessage, fakeRequest, formatTime } from './settings-demo';

interface ProfileValues {
  fullName: string;
  displayName: string;
  email: string;
  jobTitle: string;
  timeZone: string;
  bio: string;
}

type FieldName = keyof ProfileValues;
type Errors = Partial<Record<FieldName, string | undefined>>;
type SaveState = 'idle' | 'invalid' | 'saving' | 'saved' | 'error';

const BIO_MAX = 280;
const PHOTO_MAX_BYTES = 2 * 1024 * 1024;
const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const initialValues: ProfileValues = {
  fullName: account.name,
  displayName: 'Maya',
  email: account.email,
  jobTitle: 'Operations lead',
  timeZone: 'Europe/London',
  bio: 'I run order fulfilment and stock planning at Paper & Pine. Ask me about courier cut-off times and reorder levels.',
};

/** Field order for the error summary and for focusing the first problem. */
const fieldOrder: FieldName[] = ['fullName', 'displayName', 'email', 'jobTitle', 'timeZone', 'bio'];

const fieldLabels: Record<FieldName, string> = {
  fullName: 'Full name',
  displayName: 'Display name',
  email: 'Email address',
  jobTitle: 'Job title',
  timeZone: 'Time zone',
  bio: 'About you',
};

const fieldId = (name: FieldName) => `profile-${name}`;

// Offsets are for December, so they are standard time.
const timeZones = [
  { value: 'Europe/London', label: 'London (UTC+0)' },
  { value: 'Europe/Berlin', label: 'Berlin (UTC+1)' },
  { value: 'Africa/Lagos', label: 'Lagos (UTC+1)' },
  { value: 'Asia/Kolkata', label: 'Kolkata (UTC+5:30)' },
  { value: 'Asia/Singapore', label: 'Singapore (UTC+8)' },
  { value: 'Australia/Sydney', label: 'Sydney (UTC+11)' },
  { value: 'America/New_York', label: 'New York (UTC-5)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (UTC-8)' },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: ProfileValues): Errors {
  const errors: Errors = {};
  const fullName = values.fullName.trim();
  if (!fullName) errors.fullName = 'Enter your full name.';
  else if (fullName.length > 80) errors.fullName = 'Use 80 characters or fewer for your full name.';
  if (values.displayName.trim().length > 40) errors.displayName = 'Use 40 characters or fewer.';
  const email = values.email.trim();
  if (!email) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter an email address like name@example.com.';
  if (values.jobTitle.trim().length > 60) errors.jobTitle = 'Use 60 characters or fewer.';
  if (values.bio.length > BIO_MAX) {
    errors.bio = `Shorten this by ${values.bio.length - BIO_MAX} characters. The limit is ${BIO_MAX}.`;
  }
  return errors;
}

const formatSize = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

export function ProfileForm() {
  const [values, setValues] = useState<ProfileValues>(initialValues);
  const [saved, setSaved] = useState<ProfileValues>(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveMessage, setSaveMessage] = useState('');

  const [photo, setPhoto] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState<'upload' | 'remove' | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Free the previous preview URL whenever the photo changes or the form unmounts.
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );

  const dirty = fieldOrder.some((name) => values[name] !== saved[name]);
  const errorList = fieldOrder.filter((name) => errors[name]);
  const saving = saveState === 'saving';

  const update =
    (name: FieldName) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { value } = event.target;
      setValues((prev) => ({ ...prev, [name]: value }));
      if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

  const focusField = (name: FieldName) => document.getElementById(fieldId(name))?.focus();

  const onSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const found = validate(values);
    setErrors(found);
    const problems = fieldOrder.filter((name) => found[name]);
    if (problems.length > 0) {
      setSaveState('invalid');
      setSaveMessage('');
      // Move focus to the summary, so the person hears what to fix first.
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setSaveState('saving');
    setSaveMessage('Saving your profile...');
    try {
      await fakeRequest();
      const clean: ProfileValues = {
        ...values,
        fullName: values.fullName.trim(),
        displayName: values.displayName.trim(),
        email: values.email.trim(),
        jobTitle: values.jobTitle.trim(),
      };
      setValues(clean);
      setSaved(clean);
      setSaveState('saved');
      setSaveMessage(`Profile saved at ${formatTime(new Date())}.`);
      toast.success('Profile saved.', {
        description: 'Your name and photo update across the workspace within a minute.',
      });
    } catch (err) {
      setSaveState('error');
      setSaveMessage(errorMessage(err));
      toast.error('Profile not saved.', { description: errorMessage(err) });
    }
  };

  const onReset = () => {
    setValues(saved);
    setErrors({});
    setSaveState('idle');
    setSaveMessage('');
    toast.info('Changes discarded. The form shows your saved profile again.');
  };

  const onPhotoChosen = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) {
      setPhotoError('Choose a PNG, JPEG or WebP image.');
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setPhotoError(`That image is ${formatSize(file.size)}. Choose one of 2 MB or less.`);
      return;
    }
    setPhotoError(null);
    setPhotoBusy('upload');
    try {
      await fakeRequest(900);
      setPhoto(URL.createObjectURL(file));
      toast.success('Photo updated.', { description: file.name });
    } catch (err) {
      setPhotoError(`The photo was not uploaded. ${errorMessage(err)}`);
      toast.error('Photo not uploaded.', { description: errorMessage(err) });
    } finally {
      setPhotoBusy(null);
    }
  };

  const onPhotoRemove = async () => {
    setPhotoError(null);
    setPhotoBusy('remove');
    try {
      await fakeRequest(500);
      setPhoto(null);
      toast.success('Photo removed. Your initials show instead.');
    } catch (err) {
      setPhotoError(`The photo was not removed. ${errorMessage(err)}`);
      toast.error('Photo not removed.', { description: errorMessage(err) });
    } finally {
      setPhotoBusy(null);
    }
  };

  const described = (name: FieldName, help?: string) =>
    [help, errors[name] ? `${fieldId(name)}-error` : undefined].filter(Boolean).join(' ') || undefined;

  const bioLeft = BIO_MAX - values.bio.length;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="profile-photo" className="flex flex-col gap-3">
        <h3 id="profile-photo" className={`text-lg font-semibold ${anchorOffset}`}>
          Photo
        </h3>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar className="size-20">
            {photo ? <AvatarImage src={photo} alt={`Profile photo of ${saved.fullName}`} /> : null}
            <AvatarFallback className="text-2xl font-semibold text-foreground">
              {initials(saved.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                accept={PHOTO_TYPES.join(',')}
                hidden
                onChange={onPhotoChosen}
              />
              <Button
                type="button"
                variant="outline"
                aria-describedby="profile-photo-help"
                aria-busy={photoBusy === 'upload' || undefined}
                disabled={photoBusy !== null}
                onClick={() => fileRef.current?.click()}
              >
                {photoBusy === 'upload' ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <ImageUp aria-hidden="true" />
                )}
                {photoBusy === 'upload' ? 'Uploading...' : photo ? 'Change photo' : 'Upload photo'}
              </Button>
              {photo ? (
                <Button
                  type="button"
                  variant="ghost"
                  aria-busy={photoBusy === 'remove' || undefined}
                  disabled={photoBusy !== null}
                  onClick={onPhotoRemove}
                >
                  {photoBusy === 'remove' ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                  ) : (
                    <Trash2 aria-hidden="true" />
                  )}
                  {photoBusy === 'remove' ? 'Removing...' : 'Remove photo'}
                </Button>
              ) : null}
            </div>
            <p id="profile-photo-help" className="text-sm text-muted-foreground">
              PNG, JPEG or WebP, 2 MB or less. A square image of at least 256 by 256 pixels looks best.
            </p>
          </div>
        </div>
        {photoError ? (
          <StatusAlert status="error" title="Photo not changed">
            {photoError}
          </StatusAlert>
        ) : null}
      </section>

      <section aria-labelledby="profile-details" className="flex flex-col gap-4">
        <h3 id="profile-details" className={`text-lg font-semibold ${anchorOffset}`}>
          Personal details
        </h3>

        {saveState === 'invalid' && errorList.length > 0 ? (
          <div ref={summaryRef} tabIndex={-1} className="rounded-lg">
            <StatusAlert
              status="error"
              title={`Fix ${errorList.length === 1 ? '1 field' : `${errorList.length} fields`} before saving`}
            >
              <ul className="mt-1 list-disc ps-5">
                {errorList.map((name) => (
                  <li key={name}>
                    <a
                      href={`#${fieldId(name)}`}
                      className="inline-flex min-h-6 items-center py-0.5"
                      onClick={(event) => {
                        event.preventDefault();
                        focusField(name);
                      }}
                    >
                      {fieldLabels[name]}: {errors[name]}
                    </a>
                  </li>
                ))}
              </ul>
            </StatusAlert>
          </div>
        ) : null}

        {saveState === 'error' ? (
          <StatusAlert status="error" title="Profile not saved">
            {saveMessage} Your changes are still in the form. Try again in a moment.
          </StatusAlert>
        ) : null}

        <form noValidate onSubmit={onSubmit} aria-labelledby="profile-details">
          <FieldGroup className="max-w-xl">
            <Field data-invalid={errors.fullName ? true : undefined}>
              <FieldLabel htmlFor={fieldId('fullName')}>Full name</FieldLabel>
              <Input
                id={fieldId('fullName')}
                name="fullName"
                autoComplete="name"
                required
                value={values.fullName}
                onChange={update('fullName')}
                aria-invalid={errors.fullName ? true : undefined}
                aria-describedby={described('fullName')}
              />
              {errors.fullName ? (
                <FieldError id={`${fieldId('fullName')}-error`}>{errors.fullName}</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={errors.displayName ? true : undefined}>
              <FieldLabel htmlFor={fieldId('displayName')}>Display name (optional)</FieldLabel>
              <Input
                id={fieldId('displayName')}
                name="displayName"
                autoComplete="nickname"
                value={values.displayName}
                onChange={update('displayName')}
                aria-invalid={errors.displayName ? true : undefined}
                aria-describedby={described('displayName', 'profile-displayName-help')}
              />
              <FieldDescription id="profile-displayName-help">
                Shown in order notes and mentions. Leave it empty to use your full name.
              </FieldDescription>
              {errors.displayName ? (
                <FieldError id={`${fieldId('displayName')}-error`}>{errors.displayName}</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={errors.email ? true : undefined}>
              <FieldLabel htmlFor={fieldId('email')}>Email address</FieldLabel>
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
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={described('email', 'profile-email-help')}
              />
              <FieldDescription id="profile-email-help">
                We send sign-in links and security alerts here.
              </FieldDescription>
              {errors.email ? <FieldError id={`${fieldId('email')}-error`}>{errors.email}</FieldError> : null}
            </Field>

            <Field data-invalid={errors.jobTitle ? true : undefined}>
              <FieldLabel htmlFor={fieldId('jobTitle')}>Job title (optional)</FieldLabel>
              <Input
                id={fieldId('jobTitle')}
                name="jobTitle"
                autoComplete="organization-title"
                value={values.jobTitle}
                onChange={update('jobTitle')}
                aria-invalid={errors.jobTitle ? true : undefined}
                aria-describedby={described('jobTitle')}
              />
              {errors.jobTitle ? (
                <FieldError id={`${fieldId('jobTitle')}-error`}>{errors.jobTitle}</FieldError>
              ) : null}
            </Field>

            <Field>
              <FieldLabel htmlFor={fieldId('timeZone')}>Time zone</FieldLabel>
              <NativeSelect
                id={fieldId('timeZone')}
                name="timeZone"
                className="w-full sm:w-80"
                value={values.timeZone}
                onChange={update('timeZone')}
                aria-describedby="profile-timeZone-help"
              >
                {timeZones.map((zone) => (
                  <NativeSelectOption key={zone.value} value={zone.value}>
                    {zone.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <FieldDescription id="profile-timeZone-help">
                Used for report times and quiet hours.
              </FieldDescription>
            </Field>

            <Field data-invalid={errors.bio ? true : undefined}>
              <FieldLabel htmlFor={fieldId('bio')}>About you (optional)</FieldLabel>
              <Textarea
                id={fieldId('bio')}
                name="bio"
                rows={4}
                value={values.bio}
                onChange={update('bio')}
                aria-invalid={errors.bio ? true : undefined}
                aria-describedby={described('bio', 'profile-bio-count')}
              />
              <FieldDescription id="profile-bio-count">
                {bioLeft >= 0
                  ? `${bioLeft} of ${BIO_MAX} characters left.`
                  : `${-bioLeft} characters over the ${BIO_MAX} limit.`}
              </FieldDescription>
              {errors.bio ? <FieldError id={`${fieldId('bio')}-error`}>{errors.bio}</FieldError> : null}
            </Field>
          </FieldGroup>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button type="submit" aria-busy={saving || undefined} aria-disabled={saving || undefined}>
              {saving ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Save aria-hidden="true" />
              )}
              {saving ? 'Saving...' : 'Save profile'}
            </Button>
            <Button type="button" variant="outline" disabled={!dirty || saving} onClick={onReset}>
              <Undo2 aria-hidden="true" />
              Discard changes
            </Button>
            <p role="status" className="flex min-w-0 items-center gap-1.5 text-sm text-foreground">
              {saveState === 'saved' && !dirty ? (
                <>
                  <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
                  <span>Success: {saveMessage}</span>
                </>
              ) : saving ? (
                <span>{saveMessage}</span>
              ) : dirty ? (
                <>
                  <CircleDot aria-hidden="true" className="size-4 shrink-0 text-warning" />
                  <span>You have unsaved changes.</span>
                </>
              ) : null}
            </p>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ProfileForm;
