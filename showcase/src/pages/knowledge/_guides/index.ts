// All knowledge base guides, keyed by the knowledgeTree href of each leaf.
import { accessibilityGuides } from './accessibility';
import { colorGuides } from './color';
import { componentGuides } from './components';
import { layoutGuides } from './layout';
import type { Guide, GuideMap } from './sources';
import { typographyGuides } from './typography';

export type { Guide, Source } from './sources';

export const guides: GuideMap = {
  ...accessibilityGuides,
  ...typographyGuides,
  ...colorGuides,
  ...layoutGuides,
  ...componentGuides,
};

export const guideFor = (href: string): Guide | undefined => guides[href];

/** Splits text on `backticks` so code spans can render as <code>. */
export const codeParts = (text: string): { code: boolean; text: string }[] =>
  text.split('`').map((part, index) => ({ code: index % 2 === 1, text: part }));
