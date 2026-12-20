import {
  Code2,
  BarChart3,
  Network,
  Shuffle,
  Languages,
  FileText,
  Database,
  Bot,
  Rocket,
  BrainCircuit,
  Hammer,
  GraduationCap,
  Plug,
  Layers,
} from 'lucide-react'
import {
  Lead,
  Section,
  Callout,
  Mermaid,
  Flow,
  DataTable,
  Compare,
  CardGrid,
  Definition,
  KeyTakeaways,
  References,
} from '@/components/notes'

export default function GenAiLandscape() {
  return (
    <>
      <Lead>
        Generative AI reaches developers in four phases: research → foundation models → API providers → applications. AI
        engineers work in the last phase, building on pre-trained LLMs.
      </Lead>

      <Section title="Prerequisites" eyebrow="Before you start">
        <CardGrid
          columns={3}
          items={[
            { icon: Code2, tone: 'blue', title: '1 · A programming language', meta: 'Needed to build', text: 'Any language; Python is the default.' },
            { icon: BarChart3, tone: 'teal', title: '2 · ML fundamentals', meta: 'Mostly for interviews', text: 'Models, training vs inference, learning from data.' },
            { icon: Network, tone: 'violet', title: '3 · Deep learning', meta: 'Mostly for interviews', text: 'Neural networks, layers, training.' },
            { icon: Shuffle, tone: 'amber', title: '4 · Transformers', meta: 'Core architecture', text: 'GPT = Generative Pre-trained Transformer.' },
            { icon: Languages, tone: 'rose', title: '5 · NLP basics', meta: 'Basic level', text: 'Tokenization (text → units) and embeddings (units → numbers).' },
          ]}
        />
        <p>
          ML/DL theory isn’t needed to build with LLM APIs (there’s no model code to write), but AI-engineer interviews often
          test it.
        </p>
        <Compare
          items={[
            {
              title: 'To build Gen AI apps',
              tone: 'green',
              icon: Hammer,
              points: ['A programming language', 'Tokens and embeddings', 'What a Transformer-based LLM does', 'No training or ML/DL code'],
            },
            {
              title: 'To clear AI-engineer interviews',
              tone: 'violet',
              icon: GraduationCap,
              points: ['ML fundamentals and algorithms', 'Deep learning concepts', 'Transformer architecture in depth', 'How LLMs are trained'],
            },
          ]}
        />
        <Callout variant="clarify">
          <p>
            The Transformer came first: Google’s “Attention Is All You Need” (2017). OpenAI’s GPT followed in 2018; GPT-3 (2020)
            and ChatGPT (late 2022) popularised “Generative AI”.
          </p>
        </Callout>
      </Section>

      <Section title="The four phases" eyebrow="The big picture">
        <Mermaid
          caption="Each phase builds on the one before it."
          chart={`
            flowchart TD
              P1["📄 Phase 1 · Research<br/>Papers prove ideas:<br/>LSTM, GRU, Attention Is All You Need"]
              P2["🏢 Phase 2 · Foundation models<br/>Big companies train LLMs:<br/>ChatGPT, Claude, Gemini, Grok"]
              P3["🔑 Phase 3 · Providers<br/>Models exposed via API keys:<br/>OpenAI platform, Google AI Studio,<br/>xAI, Hugging Face free"]
              P4["🧑‍💻 Phase 4 · You, the AI engineer<br/>Use LLMs to build AI applications"]
              P1 -->|"ideas + proofs"| P2
              P2 -->|"trained models"| P3
              P3 -->|"API keys"| P4
          `}
        />
        <ol>
          <li>
            <strong>Research.</strong> Papers prove that an approach works (“this data + this architecture → this quality”).
            Landmarks: LSTM (Hochreiter &amp; Schmidhuber, 1997), GRU (Cho et al., 2014), Transformer (Vaswani et al., 2017).
          </li>
          <li>
            <strong>Foundation models.</strong> Companies with the money and compute (OpenAI, Anthropic, Google, Amazon, xAI)
            turn research into LLMs: GPT, Claude, Gemini, Grok.
          </li>
          <li>
            <strong>Providers.</strong> The same companies expose their models through APIs; you get an <strong>API key</strong>{' '}
            to use them in your own code.
          </li>
          <li>
            <strong>AI engineers.</strong> Build applications on top of those models.
          </li>
        </ol>
        <Definition term="Foundation model" aka="“bedrock model”">
          A large model trained on broad data at scale that can be adapted to many downstream tasks (GPT, Claude, Gemini,
          Llama). Applications build on it instead of training their own.
        </Definition>
        <Callout variant="clarify">
          <p>
            “Foundation model” was coined by Stanford researchers in 2021. Not to be confused with <em>Amazon Bedrock</em>, an
            AWS service hosting other companies’ foundation models behind one API.
          </p>
        </Callout>
        <DataTable
          columns={['Provider', 'Models', 'Access', 'Cost']}
          rows={[
            ['OpenAI platform', 'GPT family', 'API key from platform.openai.com', 'Paid per token'],
            ['Google AI Studio', 'Gemini family', 'API key created in AI Studio', 'Free tier + paid'],
            ['xAI', 'Grok', 'Grok API key', 'Paid'],
            ['Hugging Face', 'Thousands of open models + datasets', 'Download or call via the Hub', 'Free (open models)'],
          ]}
        />
        <Callout variant="insight">
          <p>
            Phases 1–3 cost billions in research, GPUs and data. Phase 4 costs an API key and good engineering.
          </p>
        </Callout>
      </Section>

      <Section title="What an AI engineer does" eyebrow="The role">
        <p>
          Takes pre-built LLMs and <strong>engineers applications around them</strong>, without inventing architectures or
          training models.
        </p>
        <CardGrid
          columns={3}
          items={[
            { icon: Plug, tone: 'blue', title: 'Connect to models', text: 'Pick a provider, manage keys, call chat/embedding/multimodal models.' },
            { icon: FileText, tone: 'violet', title: 'Instruct them', text: 'Prompts, system messages, templates, structured output.' },
            { icon: Database, tone: 'teal', title: 'Add your own data', text: 'Give the LLM private documents it wasn’t trained on (RAG).' },
            { icon: Bot, tone: 'amber', title: 'Build agents', text: 'LLMs that use tools and choose their next step.' },
            { icon: Layers, tone: 'green', title: 'Compose workflows', text: 'Chains, memory, orchestration (LangChain, LangGraph).' },
            { icon: Rocket, tone: 'rose', title: 'Ship it', text: 'Deploy and scale for real users.' },
          ]}
        />
        <Callout variant="clarify" title="AI engineer vs ML engineer">
          <p>
            <strong>ML engineers</strong> train, evaluate and serve models. <strong>AI engineers</strong> build products on
            existing foundation models (prompting, retrieval, tools, evaluation, deployment). The overlap is why AI-engineer
            interviews still cover ML.
          </p>
        </Callout>
      </Section>

      <Section title="Roadmap" eyebrow="What’s ahead">
        <Flow
          caption="Each part reuses the earlier ones. These notes cover Part 1."
          steps={[
            { title: 'LLM foundation', text: 'LLMs, LangChain, chat & embedding models, prompts, structured output', icon: BrainCircuit, tone: 'blue' },
            { title: 'RAG', text: 'Retrieval-Augmented Generation over your own documents', icon: Database, tone: 'teal' },
            { title: 'Agentic AI', text: 'Tools and agents with LangGraph', icon: Bot, tone: 'violet' },
            { title: 'Big project', text: 'End-to-end app, deployed and scaled', icon: Rocket, tone: 'rose' },
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Prerequisites: a programming language, ML, deep learning, Transformers, NLP basics (tokens, embeddings).',
          'Building apps needs mainly the language and a working grasp of LLMs; ML/DL theory matters most for interviews.',
          'Four phases: research → foundation models → providers (API keys) → applications.',
          'OpenAI, Google AI Studio and xAI are paid or freemium; Hugging Face hosts free open models and datasets.',
          'AI engineers use pre-built LLMs: connect, prompt, add data, build agents, deploy.',
        ]}
      />

      <References
        items={[
          {
            title: 'Attention Is All You Need',
            source: 'arXiv · Vaswani et al., 2017',
            url: 'https://arxiv.org/abs/1706.03762',
            description: 'Introduced the Transformer architecture behind every modern LLM.',
            kind: 'paper',
          },
          {
            title: 'On the Opportunities and Risks of Foundation Models',
            source: 'arXiv · Bommasani et al., Stanford, 2021',
            url: 'https://arxiv.org/abs/2108.07258',
            description: 'The report that coined “foundation model”.',
            kind: 'paper',
          },
          {
            title: 'OpenAI API overview',
            source: 'OpenAI Platform docs',
            url: 'https://platform.openai.com/docs/overview',
            description: 'Models, pricing and how API keys work.',
            kind: 'docs',
          },
          {
            title: 'Using Gemini API keys',
            source: 'Google AI for Developers',
            url: 'https://ai.google.dev/gemini-api/docs/api-key',
            description: 'Creating a Gemini API key in Google AI Studio.',
            kind: 'docs',
          },
          {
            title: 'Hugging Face Hub documentation',
            source: 'Hugging Face docs',
            url: 'https://huggingface.co/docs/hub/index',
            description: 'Hosting and downloading open models and datasets.',
            kind: 'docs',
          },
          {
            title: 'LangGraph',
            source: 'LangChain docs',
            url: 'https://langchain-ai.github.io/langgraph/',
            description: 'The agent framework used for Part 3.',
            kind: 'docs',
          },
        ]}
      />
    </>
  )
}
