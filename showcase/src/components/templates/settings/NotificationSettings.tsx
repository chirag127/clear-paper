// Notifications section: switches that save on change. Each change shows
// at once, saves in the background, and goes back with an error toast if
// the save fails.
import { Lock } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { account, anchorOffset, errorMessage, fakeRequest } from './settings-demo';

interface NotificationItem {
  id: string;
  label: string;
  description: string;
  defaultOn: boolean;
  /** Locked items cannot be turned off. */
  locked?: boolean;
}

interface NotificationGroup {
  id: string;
  title: string;
  description: string;
  items: NotificationItem[];
}

const groups: NotificationGroup[] = [
  {
    id: 'notifications-email',
    title: 'Email',
    description: `Sent to ${account.email}.`,
    items: [
      {
        id: 'order-updates',
        label: 'Order updates',
        description: 'When an order is paid, shipped, delivered or refunded.',
        defaultOn: true,
      },
      {
        id: 'weekly-report',
        label: 'Weekly sales report',
        description: 'Every Monday at 08:00: revenue, orders and top products for the past week.',
        defaultOn: true,
      },
      {
        id: 'product-news',
        label: 'Product news',
        description: 'New features and changes in Paper & Pine, about once a month.',
        defaultOn: false,
      },
      {
        id: 'security-alerts',
        label: 'Security alerts',
        description: 'New sign-ins, password changes and new API keys. These protect your account.',
        defaultOn: true,
        locked: true,
      },
    ],
  },
  {
    id: 'notifications-push',
    title: 'Push notifications',
    description: 'Shown on phones and tablets where you use the Paper & Pine app.',
    items: [
      {
        id: 'mentions',
        label: 'Mentions',
        description: 'When someone mentions you in an order note.',
        defaultOn: true,
      },
      {
        id: 'low-stock',
        label: 'Low stock',
        description: 'When a product falls below its reorder level.',
        defaultOn: true,
      },
      {
        id: 'new-reviews',
        label: 'New reviews',
        description: 'When a customer leaves a product review.',
        defaultOn: false,
      },
    ],
  },
];

type Digest = 'instant' | 'hourly' | 'daily';

const digestOptions: { value: Digest; label: string; description: string }[] = [
  { value: 'instant', label: 'Right away', description: 'One email for each event.' },
  {
    value: 'hourly',
    label: 'Hourly digest',
    description: 'One email each hour, only when something happened.',
  },
  { value: 'daily', label: 'Daily digest', description: 'One email at 17:00 in your time zone.' },
];

const digestLabel = (value: Digest) => digestOptions.find((option) => option.value === value)?.label ?? value;

const initialPrefs: Record<string, boolean> = Object.fromEntries(
  groups.flatMap((group) => group.items.map((item) => [item.id, item.defaultOn])),
);

export function NotificationSettings() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>(initialPrefs);
  const [pending, setPending] = useState<ReadonlySet<string>>(() => new Set());
  const [digest, setDigest] = useState<Digest>('daily');
  const [lastChange, setLastChange] = useState('All notification settings are saved.');

  const markPending = (key: string, busy: boolean) =>
    setPending((prev) => {
      const next = new Set(prev);
      if (busy) next.add(key);
      else next.delete(key);
      return next;
    });

  const toggle = async (item: NotificationItem, on: boolean) => {
    if (item.locked || pending.has(item.id)) return;
    setPrefs((prev) => ({ ...prev, [item.id]: on }));
    markPending(item.id, true);
    setLastChange(`Saving ${item.label}...`);
    try {
      await fakeRequest(500);
      const text = `${item.label} turned ${on ? 'on' : 'off'}.`;
      setLastChange(`Saved: ${text}`);
      toast.success(text);
    } catch (err) {
      setPrefs((prev) => ({ ...prev, [item.id]: !on }));
      setLastChange(`Not saved: ${item.label} is ${on ? 'still off' : 'still on'}.`);
      toast.error(`${item.label} was not changed.`, { description: errorMessage(err) });
    } finally {
      markPending(item.id, false);
    }
  };

  const changeDigest = async (value: string) => {
    const next = value as Digest;
    if (next === digest || pending.has('digest')) return;
    const previous = digest;
    setDigest(next);
    markPending('digest', true);
    setLastChange('Saving the email digest setting...');
    try {
      await fakeRequest(500);
      setLastChange(`Saved: emails now arrive as "${digestLabel(next)}".`);
      toast.success(`Email digest set to "${digestLabel(next)}".`);
    } catch (err) {
      setDigest(previous);
      setLastChange(`Not saved: the digest is still "${digestLabel(previous)}".`);
      toast.error('Email digest was not changed.', { description: errorMessage(err) });
    } finally {
      markPending('digest', false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={group.id} className="flex flex-col gap-1">
          <h3 id={group.id} className={`text-lg font-semibold ${anchorOffset}`}>
            {group.title}
          </h3>
          <p className="text-sm text-muted-foreground">{group.description}</p>
          <ul className="mt-2 divide-y divide-border rounded-lg border border-border bg-card">
            {group.items.map((item) => {
              const on = prefs[item.id] ?? false;
              const switchId = `notify-${item.id}`;
              return (
                <li key={item.id} className="px-4 py-3">
                  <Field orientation="horizontal" className="items-start justify-between gap-4">
                    <FieldContent>
                      <FieldLabel htmlFor={switchId}>{item.label}</FieldLabel>
                      <FieldDescription id={`${switchId}-desc`}>{item.description}</FieldDescription>
                      {item.locked ? (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-foreground">
                          <Lock aria-hidden="true" className="size-4 shrink-0" />
                          Always on for every account.
                        </p>
                      ) : null}
                    </FieldContent>
                    <div className="flex shrink-0 items-center gap-2 pt-0.5">
                      <span aria-hidden="true" className="w-7 text-end text-sm font-medium">
                        {on ? 'On' : 'Off'}
                      </span>
                      <Switch
                        id={switchId}
                        checked={on}
                        disabled={item.locked}
                        aria-busy={pending.has(item.id) || undefined}
                        aria-describedby={`${switchId}-desc`}
                        onCheckedChange={(value) => toggle(item, value)}
                      />
                    </div>
                  </Field>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <section aria-labelledby="notifications-digest" className="flex flex-col gap-1">
        <h3 id="notifications-digest" className={`text-lg font-semibold ${anchorOffset}`}>
          Email digest
        </h3>
        <p id="notifications-digest-help" className="text-sm text-muted-foreground">
          How often order and stock emails arrive. Security alerts always arrive right away.
        </p>
        <RadioGroup
          value={digest}
          onValueChange={changeDigest}
          aria-labelledby="notifications-digest"
          aria-describedby="notifications-digest-help"
          aria-busy={pending.has('digest') || undefined}
          className="mt-2 gap-3"
        >
          {digestOptions.map((option) => {
            const optionId = `digest-${option.value}`;
            return (
              <Field key={option.value} orientation="horizontal" className="items-start gap-3">
                <RadioGroupItem value={option.value} id={optionId} aria-describedby={`${optionId}-desc`} />
                <FieldContent>
                  <FieldLabel htmlFor={optionId}>{option.label}</FieldLabel>
                  <FieldDescription id={`${optionId}-desc`}>{option.description}</FieldDescription>
                </FieldContent>
              </Field>
            );
          })}
        </RadioGroup>
      </section>

      <p className="text-sm text-foreground">
        <span className="font-semibold">Last change: </span>
        {lastChange}
      </p>
    </div>
  );
}

export default NotificationSettings;
