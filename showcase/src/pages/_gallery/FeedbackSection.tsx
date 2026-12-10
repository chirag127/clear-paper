// Feedback and status: Alert, StatusAlert, Sonner toasts, Progress, Spinner,
// Skeleton and Empty. Status always pairs colour with an icon and text.
import { CircleAlertIcon, InboxIcon, InfoIcon, PlusIcon, RotateCwIcon, SearchXIcon } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { StatusAlert } from '@/components/cp/StatusAlert';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { knowledgeHref } from './gallery-sections';
import { DemoRow, ExampleGrid, GalleryExample } from './GalleryExample';

const alertCode = `
<Alert>
  <InfoIcon aria-hidden="true" />
  <AlertTitle>Audit scheduled</AlertTitle>
  <AlertDescription>The next audit runs on Monday at 06:00.</AlertDescription>
</Alert>
<Alert variant="destructive">
  <CircleAlertIcon aria-hidden="true" />
  <AlertTitle>Error: the build failed</AlertTitle>
  <AlertDescription>One colour pair is below 4.5:1.</AlertDescription>
</Alert>
`;

const statusCode = `
<StatusAlert status="success" title="Theme published">Version 0.4.0 is live.</StatusAlert>
<StatusAlert status="warning" title="2 routes need review">...</StatusAlert>
<StatusAlert status="error" title="Upload failed" action={<Button size="sm" variant="outline">Retry</Button>}>
  The file is over 10 MB.
</StatusAlert>
<StatusAlert status="info" title="New tokens available">...</StatusAlert>
`;

const toastCode = `
import { toast } from 'sonner';

toast.success('Theme published.');
toast.error('Upload failed. The file is over 10 MB.');
toast.warning('2 routes need review.');
toast.info('A new version is available.', { action: { label: 'Reload', onClick: () => location.reload() } });
toast.promise(saveDraft(), { loading: 'Saving draft', success: 'Draft saved', error: 'Could not save' });
`;

const progressCode = `
<p id="upload-label">Uploading tokens.json: {value}%</p>
<Progress value={value} aria-labelledby="upload-label" />
`;

const spinnerCode = `
<Spinner />  // role="status" aria-label="Loading"
<Button disabled aria-busy="true"><Spinner aria-hidden="true" /> Checking contrast</Button>
`;

const skeletonCode = `
<div aria-busy="true">
  <span className="sr-only">Loading the article</span>
  <Skeleton aria-hidden="true" className="h-6 w-2/3" />
  <Skeleton aria-hidden="true" className="h-4 w-full" />
</div>
`;

const emptyCode = `
<Empty className="border border-dashed border-input">
  <EmptyHeader>
    <EmptyMedia variant="icon"><InboxIcon aria-hidden="true" /></EmptyMedia>
    <EmptyTitle>No saved topics yet</EmptyTitle>
    <EmptyDescription>Save a topic to read it later.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent><Button>Browse topics</Button></EmptyContent>
</Empty>
`;

function wait(ms: number, fail = false): Promise<void> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => (fail ? reject(new Error('The server did not answer.')) : resolve()), ms);
  });
}

export default function FeedbackSection() {
  const id = useId();
  const [value, setValue] = useState(35);
  const [running, setRunning] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setValue((current) => {
        if (current >= 100) {
          setRunning(false);
          return 100;
        }
        return Math.min(100, current + 13);
      });
    }, 400);
    return () => window.clearInterval(timer);
  }, [running]);

  return (
    <ExampleGrid>
      <GalleryExample
        id="ex-alert"
        title="Alert"
        description="The shadcn Alert. Default for neutral notes, destructive for errors."
        states={['Default', 'Destructive']}
        code={alertCode}
      >
        <Alert>
          <InfoIcon aria-hidden="true" />
          <AlertTitle>Audit scheduled</AlertTitle>
          <AlertDescription className="text-foreground">
            The next audit runs on Monday at 06:00 and checks all 140 routes.
          </AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>Error: the token build failed</AlertTitle>
          <AlertDescription>
            --muted-foreground on --muted is 4.2:1. Raise it to at least 4.5:1 and build again.
          </AlertDescription>
        </Alert>
      </GalleryExample>

      <GalleryExample
        id="ex-status-alert"
        title="StatusAlert"
        description="Success, warning, error and info, each with an icon, a text label and an optional action. Errors are announced at once."
        states={['Success', 'Warning', 'Error', 'Info', 'With action']}
        code={statusCode}
      >
        <StatusAlert status="success" title="Theme published">
          Version 0.4.0 is live on the docs and the blog.
        </StatusAlert>
        <StatusAlert status="warning" title="2 routes need review">
          The dashboard and pricing templates have tables wider than 320px. See{' '}
          <a href={knowledgeHref('Zoom and reflow')}>zoom and reflow</a>.
        </StatusAlert>
        <StatusAlert
          status="error"
          title="Upload failed"
          action={
            <Button
              size="sm"
              variant="outline"
              disabled={retrying}
              aria-busy={retrying}
              onClick={() => {
                setRetrying(true);
                wait(1200).then(() => {
                  setRetrying(false);
                  toast.success('Upload finished on the second try.');
                });
              }}
            >
              {retrying ? <Spinner aria-hidden="true" /> : <RotateCwIcon aria-hidden="true" />}
              {retrying ? 'Retrying' : 'Retry'}
            </Button>
          }
        >
          brand-photo.png is 14 MB. The limit is 10 MB.
        </StatusAlert>
        <StatusAlert status="info" title="New tokens available">
          Run <code className="font-mono">npm run build</code> to regenerate the theme files.
        </StatusAlert>
      </GalleryExample>

      <GalleryExample
        id="ex-sonner"
        title="Toasts (Sonner)"
        description="Short messages in a corner of the screen. Each type has its own icon. The promise toast shows loading, then success or error."
        states={['Success', 'Error', 'Warning', 'Info with action', 'Loading to result']}
        code={toastCode}
      >
        <DemoRow label="Show a toast">
          <Button variant="outline" onClick={() => toast.success('Theme published.')}>
            Success
          </Button>
          <Button variant="outline" onClick={() => toast.error('Upload failed. The file is over 10 MB.')}>
            Error
          </Button>
          <Button variant="outline" onClick={() => toast.warning('2 routes need review.')}>
            Warning
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.info('A new version of the docs is available.', {
                action: { label: 'Dismiss', onClick: () => undefined },
              })
            }
          >
            Info with action
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.promise(wait(1500), {
                loading: 'Saving draft',
                success: 'Draft saved.',
                error: 'Could not save the draft.',
              })
            }
          >
            Loading then success
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.promise(wait(1500, true), {
                loading: 'Publishing page',
                success: 'Page published.',
                error: (error: Error) => `Could not publish. ${error.message}`,
              })
            }
          >
            Loading then error
          </Button>
        </DemoRow>
      </GalleryExample>

      <GalleryExample
        id="ex-progress"
        title="Progress"
        description="A bar with a visible text value. The bar has a name for screen readers."
        states={['Partial', 'Complete', 'Running']}
        code={progressCode}
      >
        <div className="flex flex-col gap-2">
          <p id={`${id}-upload`} className="text-sm font-semibold" aria-live="polite">
            Uploading tokens.json: {value}%{value === 100 ? ', done' : ''}
          </p>
          <Progress value={value} aria-labelledby={`${id}-upload`} />
        </div>
        <div className="flex flex-col gap-2">
          <p id={`${id}-audit`} className="text-sm font-semibold">
            Weekly audit: 140 of 140 routes, 100%
          </p>
          <Progress value={100} aria-labelledby={`${id}-audit`} />
        </div>
        <Button
          variant="outline"
          className="self-start"
          disabled={running}
          onClick={() => {
            setValue(0);
            setRunning(true);
          }}
        >
          {running ? 'Uploading' : 'Start upload'}
        </Button>
      </GalleryExample>

      <GalleryExample
        id="ex-spinner"
        title="Spinner"
        description="A rotating icon with the name Loading. It stops rotating when the system asks for reduced motion."
        states={['Standalone', 'In a button', 'Large']}
        code={spinnerCode}
      >
        <DemoRow label="Spinners">
          <Spinner />
          <Spinner className="size-6" />
          <Button disabled aria-busy="true">
            <Spinner aria-hidden="true" />
            Checking contrast
          </Button>
          <span className="inline-flex items-center gap-2 text-sm">
            <Spinner aria-hidden="true" />
            Loading 140 routes
          </span>
        </DemoRow>
      </GalleryExample>

      <GalleryExample
        id="ex-skeleton"
        title="Skeleton"
        description="Grey shapes in the place of content while it loads. Screen readers hear one loading message instead."
        states={['Article', 'List', 'Avatar row']}
        code={skeletonCode}
      >
        <div className="flex flex-col gap-3" aria-busy="true">
          <span className="sr-only">Loading the article</span>
          <Skeleton aria-hidden="true" className="h-6 w-2/3" />
          <Skeleton aria-hidden="true" className="h-4 w-full" />
          <Skeleton aria-hidden="true" className="h-4 w-11/12" />
          <Skeleton aria-hidden="true" className="h-4 w-4/5" />
          <div className="flex items-center gap-3" aria-hidden="true">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-empty"
        title="Empty"
        description="Empty states say why there is nothing here and what to do next."
        states={['No data yet', 'No search results']}
        code={emptyCode}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Empty className="border border-dashed border-input">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <InboxIcon aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No saved topics yet</EmptyTitle>
              <EmptyDescription>Save a topic to read it later. Saved topics appear here.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild>
                <a href="/knowledge" className="text-primary-foreground hover:text-primary-foreground">
                  <PlusIcon aria-hidden="true" />
                  Browse topics
                </a>
              </Button>
            </EmptyContent>
          </Empty>
          <Empty className="border border-dashed border-input">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchXIcon aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>No results for "dark mode"</EmptyTitle>
              <EmptyDescription>
                Clear Paper is light only. Try <a href={knowledgeHref('Canvas')}>Canvas</a> or search for
                another word.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      </GalleryExample>
    </ExampleGrid>
  );
}
