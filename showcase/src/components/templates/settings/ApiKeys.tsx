// API keys section: create a key (the secret shows once), a table of keys
// with copy and revoke, and loading, error and empty states.
import { Copy, KeyRound, LoaderCircle, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { type SubmitEvent, useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import IconButton from '@/components/cp/IconButton';
import StatusAlert from '@/components/cp/StatusAlert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ConfirmDialog } from './ConfirmDialog';
import { anchorOffset, copyText, errorMessage, fakeRequest, formatDate, randomString } from './settings-demo';

type Access = 'read' | 'write';

interface ApiKey {
  id: string;
  name: string;
  access: Access;
  environment: 'Live' | 'Test';
  created: string;
  lastUsed: string;
}

const ALNUM = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

const seedKeys: ApiKey[] = [
  {
    id: 'key_7Hq2NcX4wE',
    name: 'Shopify order sync',
    access: 'write',
    environment: 'Live',
    created: '14 March 2026',
    lastUsed: 'Today at 09:12',
  },
  {
    id: 'key_Rt9mKp3vYa',
    name: 'Warehouse label printer',
    access: 'write',
    environment: 'Live',
    created: '2 June 2026',
    lastUsed: 'Yesterday at 17:45',
  },
  {
    id: 'key_c4XeWq8LmB',
    name: 'Looker Studio sales reports',
    access: 'read',
    environment: 'Live',
    created: '21 October 2025',
    lastUsed: '9 November 2026',
  },
  {
    id: 'key_0bLpZs6TnD',
    name: 'Zapier test',
    access: 'read',
    environment: 'Test',
    created: '5 January 2026',
    lastUsed: 'Never',
  },
];

const accessLabel: Record<Access, string> = {
  read: 'Read only',
  write: 'Read and write',
};

type LoadState = 'loading' | 'ready' | 'error';

export function ApiKeys() {
  const [load, setLoad] = useState<LoadState>('loading');
  const [loadError, setLoadError] = useState('');
  const [keys, setKeys] = useState<ApiKey[]>([]);

  const [name, setName] = useState('');
  const [access, setAccess] = useState<Access>('read');
  const [nameError, setNameError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<{ name: string; secret: string } | null>(null);

  const [revoking, setRevoking] = useState<ApiKey | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);

  const fetchKeys = useCallback(async () => {
    setLoad('loading');
    try {
      await fakeRequest(600);
      setKeys(seedKeys);
      setLoad('ready');
    } catch (err) {
      setLoadError(errorMessage(err));
      setLoad('error');
    }
  }, []);

  useEffect(() => {
    void fetchKeys();
  }, [fetchKeys]);

  const create = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (creating) return;
    const clean = name.trim();
    if (!clean) {
      setNameError('Enter a name, so you can tell this key apart later.');
      nameRef.current?.focus();
      return;
    }
    if (keys.some((key) => key.name.toLowerCase() === clean.toLowerCase())) {
      setNameError(`A key called "${clean}" already exists. Choose another name.`);
      nameRef.current?.focus();
      return;
    }
    setNameError(null);
    setCreateError(null);
    setCreating(true);
    try {
      await fakeRequest();
      const key: ApiKey = {
        id: `key_${randomString(10, ALNUM)}`,
        name: clean,
        access,
        environment: 'Live',
        created: formatDate(new Date()),
        lastUsed: 'Never',
      };
      setKeys((prev) => [key, ...prev]);
      setRevealed({ name: clean, secret: `pp_live_${randomString(32, ALNUM)}` });
      setName('');
      toast.success(`API key "${clean}" created.`, { description: 'Copy the secret now. It is shown once.' });
      requestAnimationFrame(() => revealRef.current?.focus());
    } catch (err) {
      setCreateError(errorMessage(err));
      toast.error('API key not created.', { description: errorMessage(err) });
    } finally {
      setCreating(false);
    }
  };

  const copy = async (text: string, what: string) => {
    const ok = await copyText(text);
    if (ok) toast.success(`${what} copied.`);
    else toast.error(`Could not copy the ${what.toLowerCase()}. Select it and copy it by hand.`);
  };

  const revoke = async () => {
    if (!revoking) return;
    await fakeRequest();
    const gone = revoking;
    setKeys((prev) => prev.filter((key) => key.id !== gone.id));
    toast.success(`API key "${gone.name}" revoked.`, {
      description: 'Apps that use it get an "unauthorised" error from now on.',
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="api-keys-create" className="flex flex-col gap-3">
        <h3 id="api-keys-create" className={`text-lg font-semibold ${anchorOffset}`}>
          Create a key
        </h3>
        <form
          noValidate
          onSubmit={create}
          aria-labelledby="api-keys-create"
          className="flex flex-wrap items-start gap-4"
        >
          <Field data-invalid={nameError ? true : undefined} className="w-full max-w-sm">
            <FieldLabel htmlFor="api-key-name">Key name</FieldLabel>
            <Input
              ref={nameRef}
              id="api-key-name"
              autoComplete="off"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (nameError) setNameError(null);
              }}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? 'api-key-name-help api-key-name-error' : 'api-key-name-help'}
            />
            <FieldDescription id="api-key-name-help">
              For example, the app that uses it: "Etsy stock sync".
            </FieldDescription>
            {nameError ? <FieldError id="api-key-name-error">{nameError}</FieldError> : null}
          </Field>
          <Field className="w-full max-w-56">
            <FieldLabel htmlFor="api-key-access">Access</FieldLabel>
            <NativeSelect
              id="api-key-access"
              className="w-full"
              value={access}
              onChange={(event) => setAccess(event.target.value as Access)}
            >
              <NativeSelectOption value="read">{accessLabel.read}</NativeSelectOption>
              <NativeSelectOption value="write">{accessLabel.write}</NativeSelectOption>
            </NativeSelect>
          </Field>
          <Button
            type="submit"
            className="sm:mt-6"
            aria-busy={creating || undefined}
            aria-disabled={creating || load !== 'ready' || undefined}
            disabled={load !== 'ready'}
          >
            {creating ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Plus aria-hidden="true" />
            )}
            {creating ? 'Creating key...' : 'Create key'}
          </Button>
        </form>
        {createError ? (
          <StatusAlert status="error" title="API key not created">
            {createError} Try again in a moment.
          </StatusAlert>
        ) : null}
        {revealed ? (
          <div ref={revealRef} tabIndex={-1} className="rounded-lg">
            <StatusAlert status="success" title={`Key "${revealed.name}" created`}>
              <p>Copy this secret now and store it in the app that needs it. You will not see it again.</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="min-w-0 rounded-sm bg-muted px-2 py-1 font-mono text-sm break-all">
                  {revealed.secret}
                </code>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => copy(revealed.secret, 'Secret')}
                >
                  <Copy aria-hidden="true" />
                  Copy secret
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setRevealed(null)}>
                  Done, hide it
                </Button>
              </div>
            </StatusAlert>
          </div>
        ) : null}
      </section>

      <section
        aria-labelledby="api-keys-list"
        aria-busy={load === 'loading' || undefined}
        className="flex flex-col gap-3"
      >
        <h3
          ref={headingRef}
          id="api-keys-list"
          tabIndex={-1}
          className={`text-lg font-semibold ${anchorOffset}`}
        >
          Your keys
        </h3>

        {load === 'loading' ? (
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
            <p role="status" className="sr-only">
              Loading API keys.
            </p>
            {['a', 'b', 'c'].map((row) => (
              <div key={row} className="flex items-center gap-4">
                <Skeleton className="h-5 flex-1" />
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        ) : null}

        {load === 'error' ? (
          <StatusAlert
            status="error"
            title="API keys did not load"
            action={
              <Button type="button" size="sm" variant="outline" onClick={() => void fetchKeys()}>
                <RefreshCw aria-hidden="true" />
                Retry
              </Button>
            }
          >
            {loadError}
          </StatusAlert>
        ) : null}

        {load === 'ready' && keys.length === 0 ? (
          <Empty className="border border-border bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <KeyRound aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="text-base font-semibold">No API keys</EmptyTitle>
              <EmptyDescription className="text-foreground">
                No app can reach your Paper &amp; Pine data. Create a key above to connect one.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : null}

        {load === 'ready' && keys.length > 0 ? (
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableCaption className="mb-3 text-foreground">
                {keys.length} {keys.length === 1 ? 'key' : 'keys'}. Revoke keys you no longer use.
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="ps-4">
                    Name
                  </TableHead>
                  <TableHead scope="col">Key ID</TableHead>
                  <TableHead scope="col">Access</TableHead>
                  <TableHead scope="col">Created</TableHead>
                  <TableHead scope="col">Last used</TableHead>
                  <TableHead scope="col" className="pe-4 text-end">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell className="ps-4 font-medium">
                      <span className="flex items-center gap-2">
                        {key.name}
                        {key.environment === 'Test' ? <Badge variant="outline">Test</Badge> : null}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1">
                        <code className="font-mono text-sm">{key.id}</code>
                        <IconButton
                          label={`Copy key ID of ${key.name}`}
                          icon={<Copy />}
                          size="icon-sm"
                          onClick={() => copy(key.id, 'Key ID')}
                        />
                      </span>
                    </TableCell>
                    <TableCell>{accessLabel[key.access]}</TableCell>
                    <TableCell>{key.created}</TableCell>
                    <TableCell>{key.lastUsed}</TableCell>
                    <TableCell className="pe-4 text-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        aria-label={`Revoke ${key.name}`}
                        onClick={() => setRevoking(key)}
                      >
                        <Trash2 aria-hidden="true" />
                        Revoke
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : null}
      </section>

      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => {
          if (!open) setRevoking(null);
        }}
        title={revoking ? `Revoke "${revoking.name}"?` : 'Revoke key?'}
        description={
          revoking
            ? `Apps that use ${revoking.id} stop working at once. You cannot undo this. To reconnect an app, create a new key.`
            : ''
        }
        confirmLabel="Revoke key"
        busyLabel="Revoking..."
        onConfirm={revoke}
        returnFocus={() => headingRef.current}
      />
    </div>
  );
}

export default ApiKeys;
