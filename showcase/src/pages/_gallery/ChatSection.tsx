// Chat and assistant: Message, Bubble, MessageScroller, Attachment, Trace and
// Questionnaire. The conversation is a real Clear Paper support thread.
import {
  BotIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  FileJsonIcon,
  FileTextIcon,
  LoaderCircleIcon,
  PaperclipIcon,
  RotateCwIcon,
  SearchIcon,
  ThumbsUpIcon,
  UserRoundIcon,
  XIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { IconButton } from '@/components/cp/IconButton';
import {
  Attachment,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '@/components/ui/bubble';
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller';
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '@/components/ui/questionnaire';
import { Spinner } from '@/components/ui/spinner';
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace';
import { ExampleGrid, GalleryExample } from './GalleryExample';

const thread = [
  {
    id: 'm1',
    from: 'user',
    name: 'Asha Rao',
    time: '09:12',
    text: 'Our muted text looks faint on the sidebar. Is it below AA?',
  },
  {
    id: 'm2',
    from: 'bot',
    name: 'Clear Paper assistant',
    time: '09:12',
    text: '--muted-foreground (#4E473D) on --sidebar (#F1EBDD) is 7.71:1. That passes AA and AAA for text.',
  },
  { id: 'm3', from: 'user', name: 'Asha Rao', time: '09:13', text: 'And links on the hover fill?' },
  {
    id: 'm4',
    from: 'bot',
    name: 'Clear Paper assistant',
    time: '09:13',
    text: '--link on --accent is only 4.40:1. Use --link-hover (#1F45A8) there instead. It reaches 6.52:1.',
  },
  { id: 'm5', from: 'user', name: 'Asha Rao', time: '09:14', text: 'Got it. What about the focus ring?' },
  {
    id: 'm6',
    from: 'bot',
    name: 'Clear Paper assistant',
    time: '09:14',
    text: 'The ring is 2px solid --ring (#1F45A8) with a 2px offset. It is 8.2:1 on the canvas, well above 3:1.',
  },
  {
    id: 'm7',
    from: 'user',
    name: 'Asha Rao',
    time: '09:15',
    text: 'Perfect, thanks. I will update the sidebar.',
  },
];

const messageCode = `
<MessageGroup>
  <Message>
    <MessageAvatar><BotIcon aria-hidden="true" /></MessageAvatar>
    <MessageContent>
      <MessageHeader>Clear Paper assistant</MessageHeader>
      <Bubble variant="secondary"><BubbleContent>--muted-foreground on --sidebar is 7.71:1.</BubbleContent></Bubble>
      <MessageFooter>09:12</MessageFooter>
    </MessageContent>
  </Message>
  <Message align="end">...</Message>
</MessageGroup>
`;

const bubbleCode = `
<Bubble><BubbleContent>Default (primary)</BubbleContent></Bubble>
<Bubble variant="secondary"><BubbleContent>Secondary</BubbleContent></Bubble>
<Bubble variant="muted"><BubbleContent>Muted</BubbleContent></Bubble>
<Bubble variant="outline"><BubbleContent>Outline</BubbleContent></Bubble>
<Bubble variant="destructive"><BubbleContent>Error: message not sent</BubbleContent></Bubble>
`;

const scrollerCode = `
<MessageScrollerProvider defaultScrollPosition="end">
  <MessageScroller className="h-80">
    <MessageScrollerViewport aria-label="Support conversation">
      <MessageScrollerContent>
        {thread.map((m) => <MessageScrollerItem key={m.id} messageId={m.id}>...</MessageScrollerItem>)}
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton direction="end" />
  </MessageScroller>
</MessageScrollerProvider>
`;

const attachmentCode = `
<Attachment state="done">
  <AttachmentMedia><FileJsonIcon aria-hidden="true" /></AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>tokens.json</AttachmentTitle>
    <AttachmentDescription>4 KB, uploaded</AttachmentDescription>
  </AttachmentContent>
  <AttachmentActions><IconButton label="Remove tokens.json" size="icon-xs" icon={<XIcon />} /></AttachmentActions>
</Attachment>
<Attachment state="uploading">...</Attachment>
<Attachment state="error">...</Attachment>
<Attachment state="idle">...</Attachment>
`;

const traceCode = `
<Trace>
  <TraceLine><TraceIcon><CircleCheckIcon /></TraceIcon><TraceTitle>Read tokens.json</TraceTitle><TraceDescription>0.2 s</TraceDescription></TraceLine>
  <TraceLine status="running">...</TraceLine>
  <TraceLine status="error">...</TraceLine>
  <TraceLine status="pending">...</TraceLine>
  <TraceCollapsible>
    <TraceCollapsibleTrigger><TraceLine>...</TraceLine></TraceCollapsibleTrigger>
    <TraceCollapsibleContent>Details</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>
`;

const questionnaireCode = `
<Questionnaire onSubmit={(event) => { event.preventDefault(); toast.success('Thanks!'); }}>
  <QuestionnaireProgress />
  <QuestionnaireItem name="project" required>
    <QuestionnaireTitle>What do you build most?</QuestionnaireTitle>
    <QuestionnaireChoices>
      <QuestionnaireChoice value="docs">Documentation sites</QuestionnaireChoice>
      <QuestionnaireChoice value="apps">Web apps and dashboards</QuestionnaireChoice>
    </QuestionnaireChoices>
    <QuestionnaireError />
  </QuestionnaireItem>
  <QuestionnaireItem name="email">
    <QuestionnaireTitle>Where should we send the guide?</QuestionnaireTitle>
    <QuestionnaireInput type="email" aria-label="Email address" />
  </QuestionnaireItem>
  <QuestionnaireActions>
    <QuestionnairePrevious /><QuestionnaireSkip /><QuestionnaireNext /><QuestionnaireSubmit />
  </QuestionnaireActions>
</Questionnaire>
`;

// Trace descriptions ship at 70% opacity (below 4.5:1); keep them at full muted colour.
const traceDescription = 'text-muted-foreground';

function ThreadMessage({ item }: { item: (typeof thread)[number] }) {
  const mine = item.from === 'user';
  return (
    <Message align={mine ? 'end' : 'start'}>
      <MessageAvatar className="size-8">
        {mine ? (
          <UserRoundIcon aria-hidden="true" className="size-4" />
        ) : (
          <BotIcon aria-hidden="true" className="size-4" />
        )}
      </MessageAvatar>
      <MessageContent>
        <MessageHeader>{item.name}</MessageHeader>
        <Bubble variant={mine ? 'default' : 'secondary'} align={mine ? 'end' : 'start'}>
          <BubbleContent>{item.text}</BubbleContent>
        </Bubble>
        <MessageFooter>{item.time}</MessageFooter>
      </MessageContent>
    </Message>
  );
}

export default function ChatSection() {
  return (
    <ExampleGrid>
      <GalleryExample
        id="ex-message"
        title="Message"
        description="A message row with an avatar, a name, the bubble and a time. Your own messages align to the end."
        states={['Incoming', 'Outgoing', 'With footer']}
        code={messageCode}
      >
        <MessageGroup>
          {thread.slice(0, 2).map((item) => (
            <ThreadMessage key={item.id} item={item} />
          ))}
        </MessageGroup>
      </GalleryExample>

      <GalleryExample
        id="ex-bubble"
        title="Bubble"
        description="Bubble variants, a group of bubbles, reactions and a failed message with a retry action."
        states={['Default', 'Secondary', 'Muted', 'Outline', 'Destructive', 'Reactions']}
        code={bubbleCode}
      >
        <BubbleGroup>
          <Bubble>
            <BubbleContent>Default: the primary fill for your own messages.</BubbleContent>
          </Bubble>
          <Bubble variant="secondary">
            <BubbleContent>Secondary: replies from the assistant.</BubbleContent>
          </Bubble>
          <Bubble variant="muted">
            <BubbleContent>Muted: system notes such as "Asha joined the thread".</BubbleContent>
          </Bubble>
          <Bubble variant="outline" className="mb-4">
            <BubbleContent>Outline: a quoted message with reactions.</BubbleContent>
            <BubbleReactions>
              <ThumbsUpIcon aria-hidden="true" className="size-3.5" />
              <span>3</span>
              <span className="sr-only">people liked this</span>
            </BubbleReactions>
          </Bubble>
          <Bubble variant="destructive" align="end">
            <BubbleContent className="flex items-center gap-2">
              <CircleAlertIcon aria-hidden="true" className="size-4 shrink-0" />
              <span>Error: message not sent. Check your connection.</span>
            </BubbleContent>
          </Bubble>
        </BubbleGroup>
        <div className="flex justify-end">
          <IconButton
            label="Send the message again"
            variant="outline"
            size="icon-sm"
            icon={<RotateCwIcon />}
            onClick={() => toast.success('Message sent on the second try.')}
          />
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-message-scroller"
        title="Message scroller"
        description="A scrolling log that starts at the newest message. The scroll button appears when you scroll up. Arrow keys scroll the focused log."
        states={['Starts at end', 'Scroll to end button', 'Keyboard scroll']}
        code={scrollerCode}
      >
        <MessageScrollerProvider defaultScrollPosition="end">
          <MessageScroller className="h-80 rounded-lg border border-border bg-background">
            <MessageScrollerViewport aria-label="Support conversation" className="p-3">
              <MessageScrollerContent>
                {thread.map((item) => (
                  <MessageScrollerItem key={item.id} messageId={item.id}>
                    <ThreadMessage item={item} />
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton direction="end" />
          </MessageScroller>
        </MessageScrollerProvider>
      </GalleryExample>

      <GalleryExample
        id="ex-attachment"
        title="Attachment"
        description="Files attached to a message. Each state has its own text, not only a colour."
        states={['Done', 'Uploading', 'Processing', 'Error', 'Idle']}
        code={attachmentCode}
      >
        <AttachmentGroup className="flex-wrap">
          <Attachment state="done">
            <AttachmentMedia>
              <FileJsonIcon aria-hidden="true" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>tokens.json</AttachmentTitle>
              <AttachmentDescription>4 KB, uploaded</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <IconButton label="Remove tokens.json" size="icon-xs" icon={<XIcon />} />
            </AttachmentActions>
          </Attachment>
          <Attachment state="uploading">
            <AttachmentMedia>
              <Spinner aria-hidden="true" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle className="motion-reduce:shimmer-none">audit-report.pdf</AttachmentTitle>
              <AttachmentDescription>Uploading, 62%</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
          <Attachment state="processing">
            <AttachmentMedia>
              <LoaderCircleIcon aria-hidden="true" className="motion-safe:animate-spin" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle className="motion-reduce:shimmer-none">contrast-notes.md</AttachmentTitle>
              <AttachmentDescription>Processing, checking links</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
          <Attachment state="error">
            <AttachmentMedia>
              <CircleAlertIcon aria-hidden="true" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>brand-photo.png</AttachmentTitle>
              <AttachmentDescription className="text-destructive">
                Error: 14 MB, over the 10 MB limit
              </AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <IconButton
                label="Retry brand-photo.png"
                size="icon-xs"
                icon={<RotateCwIcon />}
                onClick={() => toast.error('Still over 10 MB. Compress the image first.')}
              />
            </AttachmentActions>
          </Attachment>
          <Attachment state="idle">
            <AttachmentMedia>
              <PaperclipIcon aria-hidden="true" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>No file yet</AttachmentTitle>
              <AttachmentDescription>Drop a file or choose one</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        </AttachmentGroup>
      </GalleryExample>

      <GalleryExample
        id="ex-trace"
        title="Trace"
        description="The steps an assistant took, with done, running, error and pending states. A step can open to show its details."
        states={['Done', 'Running', 'Error', 'Pending', 'Expandable']}
        code={traceCode}
      >
        <Trace>
          <TraceLine>
            <TraceIcon>
              <CircleCheckIcon className="text-success" />
            </TraceIcon>
            <TraceTitle>Done: read tokens/tokens.json</TraceTitle>
            <TraceDescription className={traceDescription}>0.2 s</TraceDescription>
          </TraceLine>
          <TraceCollapsible>
            <TraceCollapsibleTrigger>
              <TraceLine>
                <TraceIcon>
                  <SearchIcon />
                </TraceIcon>
                <TraceTitle>Done: checked 38 colour pairs</TraceTitle>
                <TraceDescription className={traceDescription}>1.4 s</TraceDescription>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent className="text-foreground">
              37 pairs pass. --link on --accent is 4.40:1, so the theme uses --link-hover there.
            </TraceCollapsibleContent>
          </TraceCollapsible>
          <TraceLine status="running">
            <TraceIcon>
              <Spinner aria-hidden="true" />
            </TraceIcon>
            <TraceTitle>Running: writing web/shadcn-theme.css</TraceTitle>
          </TraceLine>
          <TraceLine status="error">
            <TraceIcon>
              <CircleAlertIcon />
            </TraceIcon>
            <TraceTitle>Error: could not reach the font CDN</TraceTitle>
            <TraceDescription className="text-destructive">retry in 30 s</TraceDescription>
          </TraceLine>
          <TraceLine status="pending" className="data-[status=pending]:opacity-100">
            <TraceIcon>
              <FileTextIcon />
            </TraceIcon>
            <TraceTitle>Pending: update the changelog</TraceTitle>
          </TraceLine>
        </Trace>
      </GalleryExample>

      <GalleryExample
        id="ex-questionnaire"
        title="Questionnaire"
        description="One question at a time, with progress, required answers, skip, back and submit. Press Next without an answer to see the error."
        states={['Progress', 'Required error', 'Multiple choice', 'Text answer', 'Submit']}
        code={questionnaireCode}
      >
        <Questionnaire
          onSubmit={(event) => {
            event.preventDefault();
            toast.success('Thanks. We will send the Clear Paper setup guide.');
          }}
        >
          <QuestionnaireProgress />
          <QuestionnaireItem name="project" required>
            <QuestionnaireTitle>What do you build most?</QuestionnaireTitle>
            <QuestionnaireDescription>We tailor the setup guide to your project.</QuestionnaireDescription>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="docs">
                Documentation sites
                <QuestionnaireChoiceDescription>
                  Astro Starlight and starlight-blog
                </QuestionnaireChoiceDescription>
              </QuestionnaireChoice>
              <QuestionnaireChoice value="apps">
                Web apps and dashboards
                <QuestionnaireChoiceDescription>shadcn/ui with React</QuestionnaireChoiceDescription>
              </QuestionnaireChoice>
              <QuestionnaireChoice value="static">
                Static HTML pages
                <QuestionnaireChoiceDescription>Basecoat with plain CSS</QuestionnaireChoiceDescription>
              </QuestionnaireChoice>
            </QuestionnaireChoices>
            <QuestionnaireError />
          </QuestionnaireItem>
          <QuestionnaireItem name="needs" multiple>
            <QuestionnaireTitle>Which needs matter to your readers?</QuestionnaireTitle>
            <QuestionnaireDescription>Choose all that apply.</QuestionnaireDescription>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="large-text">Larger text</QuestionnaireChoice>
              <QuestionnaireChoice value="keyboard">Keyboard only</QuestionnaireChoice>
              <QuestionnaireChoice value="motion">Less motion</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
          <QuestionnaireItem name="email">
            <QuestionnaireTitle>Where should we send the guide?</QuestionnaireTitle>
            <QuestionnaireInput type="email" aria-label="Email address" autoComplete="email" />
            <QuestionnaireError />
          </QuestionnaireItem>
          <QuestionnaireActions>
            <QuestionnairePrevious />
            <QuestionnaireSkip />
            <QuestionnaireNext />
            <QuestionnaireSubmit>Send me the guide</QuestionnaireSubmit>
          </QuestionnaireActions>
        </Questionnaire>
      </GalleryExample>
    </ExampleGrid>
  );
}
