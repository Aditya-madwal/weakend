import { Boxes, Plug, Calculator, Feather, Scissors, Wallet, MessageSquare } from 'lucide-react'
import {
  Lead,
  Section,
  SubSection,
  Callout,
  CodeBlock,
  Terminal,
  Mermaid,
  DataTable,
  Compare,
  CardGrid,
  Definition,
  KeyTakeaways,
  References,
} from '@/components/notes'

/**
 * Illustrative next-token distribution at two temperatures.
 * The same raw scores are divided by T before the softmax: low T sharpens the
 * distribution towards the top word, high T flattens it.
 */
function TemperatureBars() {
  const words = [
    ['bright', 3.0],
    ['cold', 2.2],
    ['vast', 1.6],
    ['humming', 1.0],
    ['velvet', 0.3],
  ]
  const probs = (t) => {
    const e = words.map(([, s]) => Math.exp(s / t))
    const sum = e.reduce((a, b) => a + b, 0)
    return e.map((v) => v / sum)
  }
  const panels = [
    { t: 0.2, label: 'Low temperature (0.2)', color: 'var(--color-blue-solid)', note: 'Almost always “bright”: focused, repeatable' },
    { t: 1.0, label: 'High temperature (1.0)', color: 'var(--color-amber-solid)', note: 'Other words get a real chance: varied, creative' },
  ]
  return (
    <figure className="my-8">
      <div className="grid gap-4 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 sm:p-6">
        {panels.map((p) => {
          const pr = probs(p.t)
          return (
            <div key={p.t}>
              <div className="mb-1 text-[13px] font-semibold" style={{ color: p.color }}>
                {p.label}
              </div>
              <div className="mb-3 text-[12px] text-muted">“A spark of circuits cold and …”</div>
              <div className="space-y-1.5">
                {words.map(([w], i) => (
                  <div key={w} className="flex items-center gap-2 text-[12.5px]">
                    <span className="w-16 shrink-0 text-right font-mono text-ink-2">{w}</span>
                    <div className="h-3.5 flex-1 overflow-hidden rounded bg-sunken">
                      <div className="h-full rounded" style={{ width: `${(pr[i] * 100).toFixed(1)}%`, background: p.color, opacity: 0.85 }} />
                    </div>
                    <span className="w-11 shrink-0 text-right tabular-nums text-muted">{(pr[i] * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-[12px] text-muted">{p.note}</div>
            </div>
          )
        })}
      </div>
      <figcaption className="mt-2.5 px-1 text-center text-[13.5px] text-muted">
        Illustrative next-word distribution. Temperature rescales the same scores: low values pile probability onto the top
        choice, high values spread it out.
      </figcaption>
    </figure>
  )
}

export default function ChatModels() {
  return (
    <>
      <Lead>
        <code>init_chat_model</code> (or a provider class) plus <code>invoke</code> gets an answer from OpenAI, Gemini, Groq or
        Mistral with almost identical code. <code>temperature</code> and <code>max_tokens</code> control how creative and how
        long the answer is.
      </Lead>

      <Section title="What is a chat model?" eyebrow="Introduction">
        <Definition term="Chat model" aka="LangChain BaseChatModel">
          A LangChain object that wraps a hosted LLM behind a standard interface: send messages (or a string), get back an{' '}
          <code>AIMessage</code>. The same methods work for every provider.
        </Definition>
        <p>
          Beyond text, chat models support <strong>tool calling, structured output, multimodality and reasoning</strong>.
          LangChain’s APIs change often, so check the docs (Core components → Models).
        </p>
      </Section>

      <Section title="Load keys, create a model, invoke" eyebrow="Hands-on">
        <CodeBlock
          filename="chatmodels/chat.py"
          highlight={[1, 2, 6, 8]}
          code={`
            from dotenv import load_dotenv
            load_dotenv()

            from langchain.chat_models import init_chat_model

            model = init_chat_model("gpt-4.1")

            response = model.invoke("What is cricket?")
            print(response)          # the whole object: content + metadata
            print(response.content)  # just the text
          `}
        />
        <ul>
          <li>
            <code>load_dotenv()</code> copies <code>.env</code> into environment variables; each class reads its own key (
            <code>OPENAI_API_KEY</code>, <code>GROQ_API_KEY</code>…), so keys never appear in code.
          </li>
          <li>
            <code>init_chat_model("name")</code> creates a chat model for any provider. Pick models from the provider’s pricing
            page (e.g. <code>gpt-4.1-nano</code> is very cheap).
          </li>
          <li>
            Printing the model shows its config and a <strong>profile</strong>: for <code>gpt-4.1</code>, ~1M max input tokens,
            text + image input, text output only.
          </li>
          <li>Store the response in a variable. Every call spends tokens; the first call is the slowest.</li>
        </ul>
        <DataTable
          columns={['AIMessage attribute', 'What it holds']}
          rows={[
            [<code>content</code>, 'The generated text.'],
            [<code>response_metadata</code>, 'Provider details: model name, finish reason ("stop" or "length"), raw token usage.'],
            [<code>usage_metadata</code>, <>Standardised counts: <code>input_tokens</code>, <code>output_tokens</code>, <code>total_tokens</code> (what you pay for).</>],
            [<code>id</code>, 'Unique id for this response.'],
          ]}
        />
        <Mermaid
          caption="What model.invoke() does. Swapping providers only changes the integration and API in the middle."
          chart={`
            sequenceDiagram
              autonumber
              participant C as Your code
              participant L as LangChain chat model
              participant A as Provider API
              C->>L: model.invoke(prompt)
              Note over L: reads API key from env
              L->>A: HTTPS request: model, messages,<br/>temperature, max_tokens
              A-->>L: provider-specific JSON
              L-->>C: AIMessage (content, metadata)
          `}
        />
      </Section>

      <Section title="Provider classes" eyebrow="Hands-on">
        <p>
          The alternative to <code>init_chat_model</code> is the provider’s own class. Same behaviour; the class takes the model
          as a named parameter, <code>model=</code>.
        </p>
        <Compare
          items={[
            {
              title: 'init_chat_model',
              subtitle: 'universal',
              tone: 'blue',
              icon: Boxes,
              points: ['init_chat_model("gpt-4.1")', 'Infers the provider from the name', 'Pass the provider when the name is ambiguous'],
            },
            {
              title: 'Provider class',
              subtitle: 'ChatOpenAI, ChatGroq, …',
              tone: 'violet',
              icon: Plug,
              points: ['ChatOpenAI(model="gpt-5")', 'Provider implied by the class', 'Exposes provider-specific options'],
            },
          ]}
        />
        <CodeBlock
          code={`
            from langchain_openai import ChatOpenAI
            model = ChatOpenAI(model="gpt-5")

            # Gemini (GOOGLE_API_KEY)
            model = init_chat_model("google_genai:gemini-2.5-flash-lite")
            from langchain_google_genai import ChatGoogleGenerativeAI
            model = ChatGoogleGenerativeAI(model="gemini-2.5-flash-lite")

            # Groq (GROQ_API_KEY): the name alone doesn't reveal the provider
            model = init_chat_model("openai/gpt-oss-120b", model_provider="groq")
            # shorthand: init_chat_model("groq:openai/gpt-oss-120b")
            from langchain_groq import ChatGroq
            model = ChatGroq(model="openai/gpt-oss-120b")
          `}
        />
        <DataTable
          columns={['Provider', 'Package', 'Class', 'Model', 'init_chat_model form']}
          rows={[
            ['OpenAI', <code>langchain-openai</code>, <code>ChatOpenAI</code>, <code>gpt-4.1</code>, <code>"gpt-4.1"</code>],
            ['Google Gemini', <code>langchain-google-genai</code>, <code>ChatGoogleGenerativeAI</code>, <code>gemini-2.5-flash-lite</code>, <code>"google_genai:gemini-2.5-flash-lite"</code>],
            ['Groq', <code>langchain-groq</code>, <code>ChatGroq</code>, <code>openai/gpt-oss-120b</code>, <code>model_provider="groq"</code>],
            ['Mistral', <code>langchain-mistralai</code>, <code>ChatMistralAI</code>, <code>mistral-small-2506</code>, <code>"mistralai:mistral-small-2506"</code>],
          ]}
          caption="Model names change often; use current, non-deprecated IDs from each provider’s model list (Groq Playground, Mistral Docs → Models)."
        />
        <SubSection title="Common errors">
          <Terminal
            code={`
              $ python chatmodels/chat.py
              ValueError: Unable to infer model provider for model='meta-llama/…', please specify model_provider directly.
            `}
          />
          <ul>
            <li>
              <strong>Unable to infer model provider</strong>: Groq hosts models from many makers (Llama, gpt-oss, Qwen), so a
              name like <code>openai/gpt-oss-120b</code> is ambiguous. Pass <code>model_provider="groq"</code>, use the{' '}
              <code>groq:</code> prefix, or use <code>ChatGroq</code>.
            </li>
          </ul>
          <Callout variant="clarify" title="Groq, not Grok">
            <p>
              <strong>Groq</strong> is an inference cloud serving open models (here, OpenAI’s open-weight gpt-oss-120b).{' '}
              <strong>Grok</strong> is xAI’s model, with a different integration and key.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Same code for every provider" eyebrow="Key insight">
        <p>
          Only the import and model name change; the key comes from <code>.env</code>. Write the app once and switch provider in
          one line: free tier → paid frontier model, or fallback during an outage.
        </p>
        <CodeBlock
          filename="chatmodels/chat.py"
          code={`
            from dotenv import load_dotenv

            load_dotenv()

            from langchain_mistralai import ChatMistralAI

            model = ChatMistralAI(model = "mistral-small-2506",temperature=0.9)

            response = model.invoke("write a poem on AI")

            print(response.content)
          `}
        />
      </Section>

      <Section title="Temperature" eyebrow="Model parameters">
        <Compare
          items={[
            {
              title: 'Low temperature',
              subtitle: 'toward 0',
              tone: 'blue',
              icon: Calculator,
              points: ['Focused, predictable', 'Same prompt → nearly same output', 'Maths, logic, facts, code, extraction'],
            },
            {
              title: 'High temperature',
              subtitle: 'e.g. 0.7–0.9',
              tone: 'amber',
              icon: Feather,
              points: ['Varied word choices', 'Different output each run', 'Poems, stories, brainstorming'],
            },
          ]}
        />
        <TemperatureBars />
        <Callout variant="clarify">
          <p>
            Temperature doesn’t turn a model into a “reasoning model”; it only makes the top token more or less dominant.
            Reasoning models (OpenAI o-series, GPT-5 with reasoning) are trained to think before answering. Ranges differ by
            provider (OpenAI: 0–2), and even 0 isn’t guaranteed to be byte-identical across runs.
          </p>
        </Callout>
      </Section>

      <Section title="max_tokens" eyebrow="Model parameters">
        <CodeBlock
          code={`
            model = ChatMistralAI(model="mistral-small-2506", temperature=0.9, max_tokens=20)
            print(model.invoke("write a poem on AI").content)
          `}
        />
        <Terminal
          caption="Output stops mid-poem at 20 tokens."
          code={`
            $ python chatmodels/chat.py
            The Rise of AI

            In Silicon Valley cold and bright
            A mind awakes
          `}
        />
        <CardGrid
          columns={3}
          items={[
            { icon: Wallet, tone: 'green', title: 'Cost control', text: 'You pay per output token; a cap bounds each call’s cost.' },
            { icon: Scissors, tone: 'rose', title: 'Hard cut-off', text: 'Stops mid-sentence; it doesn’t summarise to fit.' },
            { icon: MessageSquare, tone: 'blue', title: 'Ask for brevity', text: 'Request short answers in the prompt so the model plans for it.' },
          ]}
        />
        <Callout variant="clarify" title="Tokens aren’t words">
          <p>
            A token is a sub-word chunk, ~¾ of an English word, so 20 tokens ≈ 15 words. A truncated answer has finish reason{' '}
            <code>"length"</code> instead of <code>"stop"</code> in <code>response_metadata</code>.
          </p>
        </Callout>
      </Section>

      <KeyTakeaways
        items={[
          <>Call <code>load_dotenv()</code> first; LangChain classes read API keys from the environment.</>,
          <><code>init_chat_model("name")</code> works for any provider; add <code>model_provider="groq"</code> (or <code>groq:</code>) when the name is ambiguous. Provider classes take <code>model=</code>.</>,
          <><code>invoke()</code> returns an <code>AIMessage</code>: <code>.content</code> is the text, metadata holds token usage.</>,
          'Code is the same across providers: only the import and model name change.',
          'Low temperature → focused, repeatable; high → varied, creative.',
          <><code>max_tokens</code> hard-caps output length and cost; tokens are sub-word pieces.</>,
        ]}
      />

      <References
        items={[
          {
            title: 'chatmodels/chat.py — course source code',
            source: 'GitHub · AkarshVyas/GenAI-Youtube-1',
            url: 'https://github.com/AkarshVyas/GenAI-Youtube-1/blob/main/chatmodels/chat.py',
            description: 'Final chat model script (Mistral, temperature 0.9).',
            kind: 'code',
          },
          {
            title: 'Models',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/models',
            description: 'init_chat_model, invoke, model classes and parameters such as temperature and max_tokens.',
            kind: 'docs',
          },
          {
            title: 'init_chat_model API reference',
            source: 'LangChain reference',
            url: 'https://reference.langchain.com/python/langchain/models/#langchain.chat_models.init_chat_model',
            description: 'Full signature, supported model_provider values and the provider:model shorthand.',
            kind: 'docs',
          },
          {
            title: 'ChatGroq integration',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/integrations/chat/groq',
            description: 'Setup, GROQ_API_KEY and usage for Groq-hosted models.',
            kind: 'docs',
          },
          {
            title: 'ChatMistralAI integration',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/integrations/chat/mistralai',
            description: 'Setup, MISTRAL_API_KEY and parameters for Mistral models.',
            kind: 'docs',
          },
          {
            title: 'What are tokens and how to count them?',
            source: 'OpenAI Help Center',
            url: 'https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them',
            description: 'Why a token is about ¾ of an English word, and how tokens relate to cost and limits.',
            kind: 'article',
          },
        ]}
      />
    </>
  )
}
