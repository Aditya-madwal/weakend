import { BookOpen, Languages, Network, Search, Binary, Server, Download, Hammer, Plug, Cpu } from 'lucide-react'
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

/**
 * Illustrative next-token step: the model scores candidate continuations
 * and the most likely one is appended. Probabilities are made up for the
 * example, not taken from a real model.
 */
function NextTokenBars() {
  const prompt = 'Python is a popular programming'
  const candidates = [
    { token: 'language', p: 0.82 },
    { token: 'tool', p: 0.07 },
    { token: 'choice', p: 0.05 },
    { token: 'snake', p: 0.01 },
  ]
  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <p className="mb-4 text-center text-[15px]">
          <span className="text-muted">Context:</span> <strong>“{prompt} ___”</strong>
        </p>
        <div className="mx-auto flex max-w-[520px] flex-col gap-2.5">
          {candidates.map((c, i) => (
            <div key={c.token} className="flex items-center gap-3">
              <code className="w-24 shrink-0 text-right">{c.token}</code>
              <div className="h-5 flex-1 overflow-hidden rounded-md bg-sunken">
                <div
                  className="h-full rounded-md"
                  style={{ width: `${Math.max(c.p * 100, 2)}%`, background: i === 0 ? 'var(--color-blue-solid)' : 'var(--color-blue-line)' }}
                />
              </div>
              <span className="w-12 shrink-0 text-[13px] tabular-nums text-muted">{Math.round(c.p * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
      <figcaption className="mt-2.5 px-1 text-center text-[13.5px] text-muted">
        One generation step (illustrative numbers): every vocabulary token gets a probability; one is picked, appended, and the
        step repeats.
      </figcaption>
    </figure>
  )
}

export default function LargeLanguageModels() {
  return (
    <>
      <Lead>
        An LLM turns text into numbers and predicts the next token, repeatedly, until the answer is complete. AI engineers use
        these pre-built models rather than train them.
      </Lead>

      <Section title="What is an LLM?" eyebrow="Introduction">
        <Definition term="Large Language Model" aka="LLM">
          A very large Transformer-based deep-learning model, trained on huge amounts of text, that understands and generates
          human language (and code) by repeatedly predicting what comes next.
        </Definition>
        <CardGrid
          columns={3}
          items={[
            { icon: BookOpen, tone: 'blue', title: 'Large', meta: 'Huge data, huge compute', text: 'Trained on books, websites, Wikipedia, articles, code and conversations.' },
            { icon: Languages, tone: 'violet', title: 'Language', meta: 'Understands & generates', text: 'Human languages (English, Hindi, Spanish…) and programming languages.' },
            { icon: Network, tone: 'teal', title: 'Model', meta: 'A neural network', text: 'A Transformer-based network that learns patterns from data.' },
          ]}
        />
        <ul>
          <li>
            <strong>Large</strong> also means <strong>parameters</strong> (learned weights): GPT-3 has 175B, trained on hundreds
            of billions of tokens. More parameters + more data generally means more capability.
          </li>
          <li>
            Training at this scale needs massive GPU infrastructure, so only big companies (Google, Microsoft, Amazon, OpenAI…)
            build foundation models.
          </li>
          <li>Multilingual training data is why one model can translate between languages.</li>
        </ul>
        <Callout variant="analogy" title="Laptop vs data centre">
          <p>
            An individual can afford a laptop, not a training run. Companies buy land, fill it with GPUs, collect and store data
            from every source, and only then train.
          </p>
        </Callout>
      </Section>

      <Section title="How an LLM generates an answer" eyebrow="How it works">
        <Compare
          items={[
            {
              title: 'What it does not do',
              tone: 'rose',
              icon: Search,
              points: ['Search the web', 'Think like a human', 'Look answers up in a database'],
            },
            {
              title: 'What it actually does',
              tone: 'green',
              icon: Binary,
              points: [
                'Converts text into numbers (embeddings)',
                'Applies patterns learned in training',
                'Predicts the most likely next token',
                'Repeats until the answer is complete',
              ],
            },
          ]}
        />
        <Mermaid
          caption="The generation loop. Each new token is appended and fed back in, which is why answers stream out."
          chart={`
            flowchart LR
              A["📝 Prompt<br/>What is Python?"] --> B["✂️ Tokenize<br/>split into tokens"]
              B --> C["🔢 Embed<br/>tokens → vectors"]
              C --> D["🧠 Transformer<br/>learned patterns"]
              D --> E["📊 Probabilities<br/>for every next token"]
              E --> F["🎯 Pick next token"]
              F --> G{"End of<br/>answer?"}
              G -->|"No: append token"| B
              G -->|"Yes"| H["✅ Full answer"]
          `}
        />
        <NextTokenBars />
        <Callout variant="clarify" title="Tokens, not words">
          <p>
            Models predict <strong>tokens</strong>: whole words, word pieces or punctuation (“unbelievable” → “un”, “believ”,
            “able”). One token ≈ ¾ of an English word. Providers bill and limit context in tokens.
          </p>
        </Callout>
        <Callout variant="clarify" title="No retrieval inside a plain LLM">
          <p>
            Each token maps to a learned embedding; Transformer layers process them together (attention relates tokens to each
            other) and output a probability for every possible next token. Nothing is looked up. Fetching similar embeddings
            from a store is what <strong>RAG</strong> adds.
          </p>
        </Callout>
        <ul>
          <li>
            <strong>Answers vary</strong> because the model <em>samples</em> from the distribution. <code>temperature</code>{' '}
            controls this: low = focused and repeatable, high = varied and creative.
          </li>
          <li>
            <strong>Hallucinations:</strong> it predicts plausible text, not verified facts, and knows nothing after its
            training cutoff. RAG and tools address both.
          </li>
        </ul>
      </Section>

      <Section title="Popular LLMs" eyebrow="The landscape">
        <p>Each family comes in variants trading off size, speed and price.</p>
        <DataTable
          columns={['Family', 'Provider', 'Weights']}
          rows={[
            ['GPT / ChatGPT', 'OpenAI', 'Closed (API)'],
            ['Gemini', 'Google', 'Closed (API)'],
            ['Claude', 'Anthropic', 'Closed (API)'],
            ['Grok', 'xAI', 'Mostly closed (API)'],
            ['Llama', 'Meta', 'Open weights'],
            ['Mistral', 'Mistral AI', 'Open + commercial'],
            ['DeepSeek', 'DeepSeek', 'Open weights'],
          ]}
        />
        <Compare
          items={[
            {
              title: 'Closed models via API',
              subtitle: 'GPT, Claude, Gemini, Grok',
              tone: 'blue',
              icon: Server,
              points: ['Nothing to host', 'Usually most capable', 'Pay per token; data goes to provider', 'Need an API key'],
            },
            {
              title: 'Open-weight models',
              subtitle: 'Llama, Mistral, DeepSeek',
              tone: 'green',
              icon: Download,
              points: ['Download from Hugging Face', 'No per-token bill; can run privately', 'Needs your own CPU/GPU', 'Check each licence'],
            },
          ]}
        />
        <Callout variant="clarify" title="“Open” ≠ “free for any use”">
          <p>
            Open weights cost nothing to license but you pay for hardware, and each model has its own licence terms.
          </p>
        </Callout>
      </Section>

      <Section title="Using LLMs vs training them" eyebrow="What Gen AI means for you">
        <p>
          Gen AI engineering means <strong>using pre-built LLMs efficiently</strong>, not building them from scratch. They’re
          “generative” because text in produces new text out.
        </p>
        <Flow
          caption="Training happens once at the provider; you work at inference time."
          steps={[
            { title: 'Train', text: 'Provider: months, thousands of GPUs, internet-scale data', icon: Cpu, tone: 'neutral' },
            { title: 'Host', text: 'Served behind an API or on Hugging Face', icon: Server, tone: 'blue' },
            { title: 'Call', text: 'You: an API key and a few lines of code', icon: Plug, tone: 'violet' },
            { title: 'Build', text: 'You: prompts, data, chains, agents, deployment', icon: Hammer, tone: 'green' },
          ]}
        />
        <DataTable
          columns={['', 'Training an LLM', 'Using a pre-built LLM']}
          rows={[
            ['Who', 'OpenAI, Google, Anthropic, Meta…', 'You, the AI engineer'],
            ['Needs', 'Huge datasets, GPU clusters, research teams', 'An API key or a downloaded model'],
            ['Time', 'Weeks to months', 'Seconds per request'],
            ['Cost', 'Millions of dollars', 'Fractions of a cent per call, or free for open models'],
            ['Levers', 'Architecture, data, training recipe', 'Prompts, context, tools, orchestration'],
          ]}
        />
        <Callout variant="clarify" title="Training stages">
          <p>
            <strong>Pre-training</strong> (the “P” in GPT): next-token prediction over a vast corpus. <strong>Fine-tuning</strong>{' '}
            (instruction tuning, RLHF): teaches it to follow instructions as an assistant. You almost always start from a model
            that has had both.
          </p>
        </Callout>
        <Callout variant="note">
          <p>Every provider’s SDK looks different; LangChain unifies them (next topic).</p>
        </Callout>
      </Section>

      <KeyTakeaways
        items={[
          'LLM = Large (data, parameters, compute) + Language (human and programming) + Model (Transformer neural network).',
          'Only big companies can afford to train foundation models.',
          'Generation: text → tokens → embeddings → Transformer → next-token probabilities → repeat.',
          'Plain LLMs don’t search or retrieve; RAG adds retrieval. Sampling (temperature) makes answers vary.',
          'Closed (GPT, Claude, Gemini, Grok) via API; open weights (Llama, Mistral, DeepSeek) via Hugging Face.',
          'Gen AI engineering = using pre-built LLMs, not training them.',
        ]}
      />

      <References
        items={[
          {
            title: 'Attention Is All You Need',
            source: 'arXiv · Vaswani et al., 2017',
            url: 'https://arxiv.org/abs/1706.03762',
            description: 'The original Transformer paper, the architecture every LLM is built on.',
            kind: 'paper',
          },
          {
            title: 'Language Models are Few-Shot Learners (GPT-3)',
            source: 'arXiv · Brown et al., 2020',
            url: 'https://arxiv.org/abs/2005.14165',
            description: 'Shows what scaling a Transformer to 175B parameters and huge text data makes possible.',
            kind: 'paper',
          },
          {
            title: 'The Illustrated Transformer',
            source: 'Jay Alammar',
            url: 'https://jalammar.github.io/illustrated-transformer/',
            description: 'A widely used visual walkthrough of embeddings, attention and how a Transformer produces output.',
            kind: 'article',
          },
          {
            title: 'How do Transformers work?',
            source: 'Hugging Face LLM Course',
            url: 'https://huggingface.co/learn/llm-course/chapter1/4',
            description: 'Beginner-friendly explanation of pre-training, fine-tuning and the main Transformer model types.',
            kind: 'docs',
          },
          {
            title: 'Tokenizer',
            source: 'OpenAI Platform',
            url: 'https://platform.openai.com/tokenizer',
            description: 'Paste any text to see how it splits into tokens, the real unit of next-token prediction.',
            kind: 'docs',
          },
          {
            title: 'Models overview',
            source: 'OpenAI Platform docs',
            url: 'https://platform.openai.com/docs/models',
            description: 'The current GPT model variants and how they differ in capability, speed and price.',
            kind: 'docs',
          },
        ]}
      />
    </>
  )
}
