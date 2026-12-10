// Forms and inputs: text fields, choices, pickers, and their states.
import { CopyIcon, MailIcon, SearchIcon } from 'lucide-react';
import { Slider as SliderPrimitive } from 'radix-ui';
import { useId, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { toast } from 'sonner';
import { DateRangePicker } from '@/components/cp/DateRangePicker';
import { MultiSelect, type MultiSelectOption } from '@/components/cp/MultiSelect';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from '@/components/ui/combobox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';
import { Kbd } from '@/components/ui/kbd';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@/components/ui/native-select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ExampleGrid, GalleryExample, HoverHint } from './GalleryExample';

const fonts = [
  'Atkinson Hyperlegible Next',
  'Atkinson Hyperlegible Mono',
  'Noto Sans Devanagari',
  'Noto Sans Oriya',
  'System UI',
];

const topicOptions: MultiSelectOption[] = [
  { value: 'contrast', label: 'Contrast', group: 'Accessibility' },
  { value: 'focus', label: 'Focus visible', group: 'Accessibility' },
  { value: 'target', label: 'Target size', group: 'Accessibility' },
  { value: 'measure', label: 'Line length', group: 'Typography' },
  { value: 'line-height', label: 'Line height', group: 'Typography' },
  { value: 'charts', label: 'Chart colours', group: 'Colour' },
  { value: 'status', label: 'Status colours', group: 'Colour', disabled: true },
];

const remoteTopics: MultiSelectOption[] = [
  { value: 'reflow', label: 'Zoom and reflow' },
  { value: 'spacing', label: 'Text spacing' },
  { value: 'units', label: 'Relative units' },
  { value: 'labels', label: 'Visible labels' },
  { value: 'errors', label: 'Error messages' },
];

function searchTopics(query: string, signal: AbortSignal): Promise<MultiSelectOption[]> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      const q = query.toLowerCase();
      resolve(remoteTopics.filter((topic) => topic.label.toLowerCase().includes(q)));
    }, 800);
    signal.addEventListener('abort', () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

function failingSearch(): Promise<MultiSelectOption[]> {
  return new Promise((_, reject) => {
    window.setTimeout(() => reject(new Error('The topic service is offline.')), 600);
  });
}

const inputCode = `
<Label htmlFor="site-name">Site name</Label>
<Input id="site-name" defaultValue="Clear Paper docs" />

<Label htmlFor="site-url">Site address</Label>
<Input id="site-url" type="url" aria-invalid="true" aria-describedby="site-url-error" defaultValue="clearpaper" />
<p id="site-url-error" className="text-sm text-destructive">Error: enter a full address that starts with https://</p>

<Input id="site-owner" disabled defaultValue="Docs team" />
<Input id="site-id" readOnly defaultValue="cp-docs-2026" />
`;

const textareaCode = `
<Label htmlFor="summary">Page summary</Label>
<Textarea id="summary" aria-describedby="summary-help" />
<p id="summary-help">Shown in search results. 160 characters or fewer.</p>
`;

const fieldCode = `
<FieldSet>
  <FieldLegend>Notification email</FieldLegend>
  <FieldGroup>
    <Field>
      <FieldLabel htmlFor="email">Email address</FieldLabel>
      <Input id="email" type="email" autoComplete="email" aria-describedby="email-help" />
      <FieldDescription id="email-help">We send one summary each Monday.</FieldDescription>
    </Field>
    <Field data-invalid="true">
      <FieldLabel htmlFor="email-confirm">Confirm email</FieldLabel>
      <Input id="email-confirm" aria-invalid="true" aria-describedby="email-confirm-error" />
      <FieldError id="email-confirm-error">Error: the two addresses do not match.</FieldError>
    </Field>
  </FieldGroup>
</FieldSet>
`;

const inputGroupCode = `
<InputGroup>
  <InputGroupAddon><SearchIcon aria-hidden="true" /></InputGroupAddon>
  <InputGroupInput aria-label="Search topics" placeholder="Search topics" />
  <InputGroupAddon align="inline-end"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></InputGroupAddon>
</InputGroup>

<InputGroup>
  <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
  <InputGroupInput aria-label="Site address" defaultValue="docs.example.org" />
  <InputGroupAddon align="inline-end"><InputGroupButton>Copy</InputGroupButton></InputGroupAddon>
</InputGroup>
`;

const otpCode = `
<Label htmlFor="otp">Sign-in code</Label>
<InputOTP id="otp" maxLength={6} aria-describedby="otp-help">
  <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /></InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup><InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup>
</InputOTP>
`;

const checkboxCode = `
<div className="flex items-center gap-2">
  <Checkbox id="terms" defaultChecked />
  <Label htmlFor="terms">Email me when a page fails an audit</Label>
</div>
<Checkbox id="beta" disabled />
<Checkbox id="consent" aria-invalid="true" aria-describedby="consent-error" />
`;

const radioCode = `
<RadioGroup defaultValue="125" aria-labelledby="size-legend">
  <div className="flex items-center gap-2">
    <RadioGroupItem value="100" id="size-100" />
    <Label htmlFor="size-100">Default (100%)</Label>
  </div>
  ...
</RadioGroup>
`;

const switchCode = `
<Switch id="reduce-motion" defaultChecked />
<Label htmlFor="reduce-motion">Reduce motion</Label>
<Switch id="compact" size="sm" />
<Switch id="sync" disabled />
`;

const sliderCode = `
// A range slider names its thumbs "Minimum" and "Maximum".
<Slider defaultValue={[40, 80]} min={0} max={120} step={5} aria-labelledby="line-length" />

// A single-value slider needs a name on its thumb, so use the Radix parts directly.
<SliderPrimitive.Root defaultValue={[170]} min={120} max={220} step={10}>
  <SliderPrimitive.Track><SliderPrimitive.Range /></SliderPrimitive.Track>
  <SliderPrimitive.Thumb aria-label="Line height, percent" />
</SliderPrimitive.Root>
`;

const selectCode = `
<Label id="theme-label">Code theme</Label>
<Select defaultValue="github-light">
  <SelectTrigger aria-labelledby="theme-label"><SelectValue /></SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Light themes</SelectLabel>
      <SelectItem value="github-light">GitHub Light</SelectItem>
      <SelectItem value="clear-paper">Clear Paper</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectItem value="high-contrast" disabled>High contrast (coming soon)</SelectItem>
  </SelectContent>
</Select>
`;

const nativeSelectCode = `
<Label htmlFor="region">Region</Label>
<NativeSelect id="region" defaultValue="in">
  <NativeSelectOptGroup label="Asia">
    <NativeSelectOption value="in">India</NativeSelectOption>
    <NativeSelectOption value="jp">Japan</NativeSelectOption>
  </NativeSelectOptGroup>
</NativeSelect>
`;

const comboboxCode = `
<Label htmlFor="font">Body font</Label>
<Combobox items={fonts} defaultValue="Atkinson Hyperlegible Next">
  <ComboboxInput id="font" placeholder="Search fonts" />
  <ComboboxContent>
    <ComboboxEmpty>No font matches. Try a shorter word.</ComboboxEmpty>
    <ComboboxList>
      {(font) => <ComboboxItem key={font} value={font}>{font}</ComboboxItem>}
    </ComboboxList>
  </ComboboxContent>
</Combobox>
`;

const calendarCode = `
const [day, setDay] = useState<Date | undefined>(new Date(2026, 11, 14));
<Calendar
  mode="single"
  selected={day}
  onSelect={setDay}
  defaultMonth={new Date(2026, 11, 1)}
  disabled={{ dayOfWeek: [0, 6] }}
/>
`;

const dateRangeCode = `
<DateRangePicker
  label="Audit period"
  description="Pick a start and an end date, or a preset."
  defaultValue={{ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }}
/>
<DateRangePicker label="Billing period" disabled />
<DateRangePicker label="Report period" error="Choose an end date after the start date." />
`;

const multiSelectCode = `
<MultiSelect label="Topics" options={topicOptions} defaultValue={['contrast', 'measure']} max={4} />
<MultiSelect label="Remote topics" loadOptions={searchTopics} description="Results load from a server." />
<MultiSelect label="Topics (error)" loadOptions={failingSearch} />
<MultiSelect label="Topics (empty)" options={[]} emptyText="No topics yet. Add one in Settings." />
<MultiSelect label="Locked topics" options={topicOptions} defaultValue={['focus']} disabled />
`;

export default function FormsSection() {
  const id = useId();
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 11, 14));
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 10, 1),
    to: new Date(2026, 10, 30),
  });
  const [lineHeight, setLineHeight] = useState([170]);
  const [lineLength, setLineLength] = useState([45, 75]);

  return (
    <ExampleGrid>
      <GalleryExample
        id="ex-input"
        title="Label and input"
        description="Labels sit above fields and stay visible. Placeholders are never the only label."
        states={['Default', 'Focus', 'Error', 'Disabled', 'Read only']}
        code={inputCode}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-name`}>Site name</Label>
            <Input id={`${id}-name`} defaultValue="Clear Paper docs" autoComplete="organization" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-url`}>Site address</Label>
            <Input
              id={`${id}-url`}
              type="url"
              defaultValue="clearpaper"
              aria-invalid="true"
              aria-describedby={`${id}-url-error`}
            />
            <p id={`${id}-url-error`} className="text-sm text-destructive">
              Error: enter a full address that starts with https://
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-owner`}>Owner (disabled)</Label>
            <Input id={`${id}-owner`} disabled defaultValue="Docs team" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-site-id`}>Site ID (read only)</Label>
            <Input id={`${id}-site-id`} readOnly defaultValue="cp-docs-2026" />
          </div>
        </div>
        <HoverHint>the border turns blue on focus and a 2px ring appears outside it.</HoverHint>
      </GalleryExample>

      <GalleryExample
        id="ex-textarea"
        title="Textarea"
        description="Multi-line text that grows with its content."
        states={['Default', 'Error', 'Disabled']}
        code={textareaCode}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-summary`}>Page summary</Label>
          <Textarea
            id={`${id}-summary`}
            aria-describedby={`${id}-summary-help`}
            defaultValue="Clear Paper is a light theme for shadcn/ui with AA contrast and visible focus."
          />
          <p id={`${id}-summary-help`} className="text-sm text-muted-foreground">
            Shown in search results. 160 characters or fewer.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-notes`}>Release notes</Label>
          <Textarea id={`${id}-notes`} aria-invalid="true" aria-describedby={`${id}-notes-error`} />
          <p id={`${id}-notes-error`} className="text-sm text-destructive">
            Error: release notes are required before you publish.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-archived`}>Archived notes (disabled)</Label>
          <Textarea id={`${id}-archived`} disabled defaultValue="Version 0.1 shipped the first token set." />
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-field"
        title="Field"
        description="Field groups a label, a control, help text and an error. FieldSet and FieldLegend group related fields."
        states={['Help text', 'Error', 'Horizontal', 'Disabled']}
        code={fieldCode}
      >
        <FieldSet>
          <FieldLegend>Notification email</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${id}-email`}>Email address</FieldLabel>
              <Input
                id={`${id}-email`}
                type="email"
                autoComplete="email"
                defaultValue="docs@example.org"
                aria-describedby={`${id}-email-help`}
              />
              <FieldDescription id={`${id}-email-help`}>We send one summary each Monday.</FieldDescription>
            </Field>
            <Field data-invalid="true">
              <FieldLabel htmlFor={`${id}-email2`}>Confirm email</FieldLabel>
              <Input
                id={`${id}-email2`}
                type="email"
                defaultValue="docs@example.com"
                aria-invalid="true"
                aria-describedby={`${id}-email2-error`}
              />
              <FieldError id={`${id}-email2-error`}>Error: the two addresses do not match.</FieldError>
            </Field>
            <FieldSeparator>Or</FieldSeparator>
            <Field orientation="horizontal">
              <Switch id={`${id}-digest`} defaultChecked aria-describedby={`${id}-digest-help`} />
              <FieldContent>
                <FieldLabel htmlFor={`${id}-digest`}>Send a daily digest instead</FieldLabel>
                <FieldDescription id={`${id}-digest-help`}>
                  One email at 9:00 with every change.
                </FieldDescription>
              </FieldContent>
            </Field>
            <Field data-disabled="true">
              <FieldLabel htmlFor={`${id}-sms`}>Phone for text alerts (disabled)</FieldLabel>
              <Input id={`${id}-sms`} type="tel" disabled placeholder="Not available on the free plan" />
            </Field>
          </FieldGroup>
        </FieldSet>
      </GalleryExample>

      <GalleryExample
        id="ex-input-group"
        title="Input group"
        description="Icons, fixed text, keys and buttons attached to an input."
        states={['Icon', 'Prefix text', 'Button', 'Disabled']}
        code={inputGroupCode}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-search`}>Search topics</Label>
          <InputGroup>
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput id={`${id}-search`} placeholder="For example: focus order" />
            <InputGroupAddon align="inline-end">
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </InputGroupAddon>
          </InputGroup>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-address`}>Site address</Label>
          <InputGroup>
            <InputGroupAddon>
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput id={`${id}-address`} defaultValue="docs.example.org" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton onClick={() => toast.success('Copied https://docs.example.org')}>
                <CopyIcon aria-hidden="true" />
                Copy
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-mail`}>Reply-to address (disabled)</Label>
          <InputGroup data-disabled="true">
            <InputGroupAddon>
              <MailIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput id={`${id}-mail`} disabled defaultValue="no-reply@example.org" />
          </InputGroup>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-input-otp"
        title="Input OTP"
        description="A six-digit sign-in code. Paste works, and each slot shows the active caret."
        states={['Empty', 'Filled', 'Error', 'Disabled']}
        code={otpCode}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-otp`}>Sign-in code</Label>
          <InputOTP id={`${id}-otp`} maxLength={6} aria-describedby={`${id}-otp-help`}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <p id={`${id}-otp-help`} className="text-sm text-muted-foreground">
            We sent the code to the phone ending in 42. It expires in 10 minutes.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-otp-bad`}>Sign-in code (error)</Label>
          <InputOTP
            id={`${id}-otp-bad`}
            maxLength={6}
            defaultValue="481"
            aria-invalid="true"
            aria-describedby={`${id}-otp-error`}
          >
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot key={index} index={index} aria-invalid="true" />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <p id={`${id}-otp-error`} className="text-sm text-destructive">
            Error: the code has 6 digits. You entered 3.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-otp-off`}>Backup code (disabled)</Label>
          <InputOTP id={`${id}-otp-off`} maxLength={4} disabled>
            <InputOTPGroup>
              {[0, 1, 2, 3].map((index) => (
                <InputOTPSlot key={index} index={index} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-checkbox"
        title="Checkbox"
        description="The whole label is clickable. The check mark, not only the colour, shows the state."
        states={['Unchecked', 'Checked', 'Error', 'Disabled']}
        code={checkboxCode}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id={`${id}-cb1`} defaultChecked />
            <Label htmlFor={`${id}-cb1`}>Email me when a page fails an audit</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id={`${id}-cb2`} />
            <Label htmlFor={`${id}-cb2`}>Include warnings in the weekly report</Label>
          </div>
          <div className="flex items-start gap-2">
            <Checkbox id={`${id}-cb3`} aria-invalid="true" aria-describedby={`${id}-cb3-error`} />
            <div className="flex flex-col gap-1">
              <Label htmlFor={`${id}-cb3`}>I agree to the data processing terms</Label>
              <p id={`${id}-cb3-error`} className="text-sm text-destructive">
                Error: you must agree before the audit can run.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id={`${id}-cb4`} disabled defaultChecked />
            <Label htmlFor={`${id}-cb4`}>Keep audit history for 90 days (always on)</Label>
          </div>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-radio-group"
        title="Radio group"
        description="One choice from a short list. The group has a visible name."
        states={['Selected', 'Unselected', 'Disabled option']}
        code={radioCode}
      >
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 font-semibold">Text size</legend>
          <RadioGroup defaultValue="125">
            {[
              { value: '100', label: 'Default (100%)' },
              { value: '112.5', label: 'Large (112.5%)' },
              { value: '125', label: 'Larger (125%)' },
              { value: '150', label: 'Largest (150%), available on desktop only', disabled: true },
            ].map((option) => (
              <div key={option.value} className="flex items-center gap-2">
                <RadioGroupItem
                  value={option.value}
                  id={`${id}-r-${option.value}`}
                  disabled={option.disabled}
                />
                <Label htmlFor={`${id}-r-${option.value}`}>{option.label}</Label>
              </div>
            ))}
          </RadioGroup>
        </fieldset>
      </GalleryExample>

      <GalleryExample
        id="ex-switch"
        title="Switch"
        description="On or off settings that apply at once."
        states={['On', 'Off', 'Small', 'Disabled']}
        code={switchCode}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Switch id={`${id}-sw1`} defaultChecked />
            <Label htmlFor={`${id}-sw1`}>Reduce motion</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id={`${id}-sw2`} size="sm" />
            <Label htmlFor={`${id}-sw2`}>Compact tables</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id={`${id}-sw3`} disabled />
            <Label htmlFor={`${id}-sw3`}>Sync settings across devices (sign in first)</Label>
          </div>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-slider"
        title="Slider"
        description="Arrow keys move by one step; Page Up and Page Down move by ten. The value is also shown as text."
        states={['Single value', 'Range', 'Disabled']}
        code={sliderCode}
      >
        <div className="flex flex-col gap-3">
          <p id={`${id}-lh`} className="text-sm font-semibold">
            Line height: {lineHeight[0]}%
          </p>
          <SliderPrimitive.Root
            value={lineHeight}
            onValueChange={setLineHeight}
            min={120}
            max={220}
            step={10}
            className="relative flex w-full touch-none items-center select-none"
          >
            <SliderPrimitive.Track className="relative h-1 grow overflow-hidden rounded-full bg-muted">
              <SliderPrimitive.Range className="absolute h-full bg-primary" />
            </SliderPrimitive.Track>
            <SliderPrimitive.Thumb
              aria-labelledby={`${id}-lh`}
              className="block size-4 rounded-full border border-ring bg-white"
            />
          </SliderPrimitive.Root>
        </div>
        <div className="flex flex-col gap-3">
          <p id={`${id}-ll`} className="text-sm font-semibold">
            Line length: {lineLength[0]} to {lineLength[1]} characters
          </p>
          <Slider
            value={lineLength}
            onValueChange={setLineLength}
            min={30}
            max={100}
            step={5}
            aria-labelledby={`${id}-ll`}
          />
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold">Archive age (disabled): 30 to 90 days</p>
          <Slider defaultValue={[30, 90]} min={0} max={365} disabled />
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-select"
        title="Select"
        description="A styled list for 5 to 15 options, with groups, a separator and a disabled option."
        states={['Selected', 'Placeholder', 'Error', 'Disabled']}
        code={selectCode}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label id={`${id}-theme`}>Code theme</Label>
            <Select defaultValue="github-light">
              <SelectTrigger aria-labelledby={`${id}-theme`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Light themes</SelectLabel>
                  <SelectItem value="github-light">GitHub Light</SelectItem>
                  <SelectItem value="clear-paper">Clear Paper</SelectItem>
                  <SelectItem value="solarized-light">Solarized Light</SelectItem>
                </SelectGroup>
                <SelectSeparator />
                <SelectItem value="high-contrast" disabled>
                  High contrast (coming soon)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label id={`${id}-lang`}>Page language</Label>
            <Select>
              <SelectTrigger
                aria-labelledby={`${id}-lang`}
                aria-invalid="true"
                aria-describedby={`${id}-lang-error`}
                className="w-full"
              >
                <SelectValue placeholder="Choose a language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
                <SelectItem value="or">Odia</SelectItem>
              </SelectContent>
            </Select>
            <p id={`${id}-lang-error`} className="text-sm text-destructive">
              Error: choose a language so screen readers pronounce the page correctly.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Label id={`${id}-plan`}>Plan (disabled)</Label>
            <Select defaultValue="team" disabled>
              <SelectTrigger aria-labelledby={`${id}-plan`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="team">Team</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-native-select"
        title="Native select"
        description="The browser's own select. Best on phones and for long lists."
        states={['Default', 'Small', 'Error', 'Disabled']}
        code={nativeSelectCode}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-region`}>Region</Label>
            <NativeSelect id={`${id}-region`} defaultValue="in" className="w-full">
              <NativeSelectOptGroup label="Asia">
                <NativeSelectOption value="in">India</NativeSelectOption>
                <NativeSelectOption value="jp">Japan</NativeSelectOption>
              </NativeSelectOptGroup>
              <NativeSelectOptGroup label="Europe">
                <NativeSelectOption value="de">Germany</NativeSelectOption>
                <NativeSelectOption value="ie">Ireland</NativeSelectOption>
              </NativeSelectOptGroup>
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-rows`}>Rows per page</Label>
            <NativeSelect id={`${id}-rows`} size="sm" defaultValue="25">
              <NativeSelectOption value="10">10</NativeSelectOption>
              <NativeSelectOption value="25">25</NativeSelectOption>
              <NativeSelectOption value="50">50</NativeSelectOption>
            </NativeSelect>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-tz`}>Time zone</Label>
            <NativeSelect
              id={`${id}-tz`}
              defaultValue=""
              aria-invalid="true"
              aria-describedby={`${id}-tz-error`}
            >
              <NativeSelectOption value="">Choose a time zone</NativeSelectOption>
              <NativeSelectOption value="Asia/Kolkata">India Standard Time</NativeSelectOption>
              <NativeSelectOption value="UTC">Coordinated Universal Time</NativeSelectOption>
            </NativeSelect>
            <p id={`${id}-tz-error`} className="text-sm text-destructive">
              Error: choose a time zone for scheduled audits.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-currency`}>Currency (disabled)</Label>
            <NativeSelect id={`${id}-currency`} disabled defaultValue="inr">
              <NativeSelectOption value="inr">Indian rupee</NativeSelectOption>
            </NativeSelect>
          </div>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-combobox"
        title="Combobox"
        description="Type to filter a list. The empty message suggests what to do next."
        states={['Selected', 'Filtering', 'Empty', 'Disabled']}
        code={comboboxCode}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-font`}>Body font</Label>
          <Combobox items={fonts} defaultValue="Atkinson Hyperlegible Next">
            <ComboboxInput
              id={`${id}-font`}
              placeholder="Search fonts"
              showTrigger={false}
              className="w-full"
            >
              <InputGroupAddon align="inline-end">
                <ComboboxTrigger
                  aria-label="Show body font options"
                  className="inline-flex size-6 items-center justify-center rounded-sm hover:bg-muted"
                />
              </InputGroupAddon>
            </ComboboxInput>
            <ComboboxContent>
              <ComboboxEmpty>No font matches. Try a shorter word.</ComboboxEmpty>
              <ComboboxList>
                {(font: string) => (
                  <ComboboxItem key={font} value={font}>
                    {font}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-font-off`}>Code font (disabled)</Label>
          <Combobox items={fonts} defaultValue="Atkinson Hyperlegible Mono" disabled>
            <ComboboxInput id={`${id}-font-off`} disabled showTrigger={false} className="w-full">
              <InputGroupAddon align="inline-end">
                <ComboboxTrigger
                  aria-label="Show code font options"
                  disabled
                  className="inline-flex size-6 items-center justify-center rounded-sm"
                />
              </InputGroupAddon>
            </ComboboxInput>
            <ComboboxContent>
              <ComboboxList>
                {(font: string) => (
                  <ComboboxItem key={font} value={font}>
                    {font}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-calendar"
        title="Calendar"
        description="Arrow keys move by day and week. Weekends are disabled in this example."
        states={['Today', 'Selected', 'Disabled days', 'Outside days']}
        code={calendarCode}
      >
        <Calendar
          mode="single"
          selected={day}
          onSelect={setDay}
          defaultMonth={new Date(2026, 11, 1)}
          disabled={{ dayOfWeek: [0, 6] }}
          className="rounded-lg border border-border"
        />
        <p className="text-sm" aria-live="polite">
          Selected: {day ? day.toDateString() : 'no date yet'}
        </p>
      </GalleryExample>

      <GalleryExample
        id="ex-date-range-picker"
        title="DateRangePicker"
        description="A labelled trigger, presets and two months side by side on wide screens."
        states={['Selected range', 'Empty', 'Disabled', 'Error']}
        code={dateRangeCode}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <DateRangePicker
            label="Audit period"
            description="Pick a start and an end date, or a preset."
            value={range}
            onChange={setRange}
          />
          <DateRangePicker label="Next review" placeholder="No dates chosen yet" />
          <DateRangePicker label="Billing period (disabled)" disabled />
          <DateRangePicker
            label="Report period"
            defaultValue={{ from: new Date(2026, 11, 20), to: undefined }}
            error="Choose an end date after the start date."
          />
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-multi-select"
        title="MultiSelect"
        description="A combobox with removable chips, groups, a limit, and remote search with loading and error states."
        states={['Selected', 'Loading', 'Error', 'Empty', 'Disabled']}
        code={multiSelectCode}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <MultiSelect
            label="Topics"
            description="Choose up to 4 topics for your reading list."
            options={topicOptions}
            defaultValue={['contrast', 'measure']}
            max={4}
          />
          <MultiSelect
            label="Remote topics"
            description="Results load from a server after you stop typing."
            loadOptions={searchTopics}
          />
          <MultiSelect
            label="Topics from an offline service"
            description="Open the list to see the error and the retry button."
            loadOptions={failingSearch}
          />
          <MultiSelect label="Saved topics" options={[]} emptyText="No topics yet. Add one in Settings." />
          <MultiSelect
            label="Locked topics (disabled)"
            options={topicOptions}
            defaultValue={['focus']}
            disabled
          />
          <MultiSelect label="Required topics" options={topicOptions} error="Choose at least one topic." />
        </div>
      </GalleryExample>
    </ExampleGrid>
  );
}
