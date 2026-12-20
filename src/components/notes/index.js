/**
 * Notes design system — import everything a topic needs from here:
 *   import { Lead, Section, Callout, CodeBlock, … } from '@/components/notes'
 */
export { Lead, Section, SubSection } from './Headings'
export { default as Callout } from './Callout'
export { default as CodeBlock } from './CodeBlock'
export { default as Terminal } from './Terminal'
export { default as Mermaid } from './Mermaid'
export { default as Figure } from './Figure'
export { Flow, Steps, Step, DataTable, Compare, CardGrid, Definition } from './Visuals'
export { KeyTakeaways, VideoMoment, References } from './Summary'
export { TopicProvider, useTopic } from './TopicContext'
export { Example, Complexity, ArrayTrace } from './Problem'
