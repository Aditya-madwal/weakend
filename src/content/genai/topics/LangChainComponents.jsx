import { Link } from 'react-router-dom'
import {
  Cpu,
  MessageSquareText,
  Link2,
  Brain,
  BookOpen,
  Bot,
  Languages,
  FileText,
  CheckCircle2,
} from 'lucide-react'
import {
  Lead,
  Section,
  Callout,
  CodeBlock,
  Mermaid,
  Flow,
  DataTable,
  CardGrid,
  Definition,
  KeyTakeaways,
  References,
} from '@/components/notes'

export default function LangChainComponents() {
  return (
    <>
      <Lead>
        LangChain gives every LLM provider one common interface, plus the building blocks real AI apps need: prompts,
        chains, memory, external data and agents.
      </Lead>

      <Section title="Why LangChain exists" eyebrow="The problem">
        <p>
          Every provider has a <strong>different SDK</strong>, <strong>different syntax</strong> and a{' '}
          <strong>different response format</strong>. Supporting many models directly means learning many coding styles,
          and switching models means rewriting code.
        </p>
        <CodeBlock
          filename="without_langchain.py"
          caption="Three official SDKs, three ways to get the answer text."
          highlight={[8, 16, 25]}
          code={`
            # OpenAI
            from openai import OpenAI
            client = OpenAI()
            resp = client.chat.completions.create(
                model="gpt-5-mini",
                messages=[{"role": "user", "content": "What is Python?"}],
            )
            print(resp.choices[0].message.content)

            # Google Gemini (google-genai, the successor to google.generativeai)
            from google import genai
            client = genai.Client()
            resp = client.models.generate_content(
                model="gemini-2.5-flash", contents="What is Python?"
            )
            print(resp.text)

            # Anthropic Claude
            import anthropic
            client = anthropic.Anthropic()
            msg = client.messages.create(
                model="claude-sonnet-5-5", max_tokens=1024,
                messages=[{"role": "user", "content": "What is Python?"}],
            )
            print(msg.content[0].text)
          `}
        />
        <p>
          With LangChain you still need each provider’s API key, but the code is the same for every model.
        </p>
        <CodeBlock
          filename="with_langchain.py"
          caption="Only the class name differs; invoke() and .content are identical."
          highlight={[9, 10]}
          code={`
            from langchain_openai import ChatOpenAI
            from langchain_google_genai import ChatGoogleGenerativeAI
            from langchain_anthropic import ChatAnthropic

            for model in [ChatOpenAI(model="gpt-5-mini"),
                          ChatGoogleGenerativeAI(model="gemini-2.5-flash"),
                          ChatAnthropic(model="claude-sonnet-5-5")]:

                response = model.invoke("What is Python?")   # same method
                print(response.content)                       # same response shape
          `}
        />
        <Mermaid
          caption="Direct SDKs vs one interface in front of every provider."
          chart={`
            flowchart LR
              subgraph W["Without LangChain"]
                A1["Your app"] --> S1["openai SDK"] --> P1["OpenAI"]
                A1 --> S2["google-genai SDK"] --> P2["Gemini"]
                A1 --> S3["anthropic SDK"] --> P3["Claude"]
              end
              subgraph L["With LangChain"]
                A2["Your app"] --> LC["LangChain<br/>(one interface + API keys)"]
                LC --> Q1["OpenAI"]
                LC --> Q2["Gemini"]
                LC --> Q3["Claude"]
                LC --> Q4["Hugging Face, …"]
              end
          `}
        />
        <Callout variant="tip" title="Shortcut: init_chat_model">
          <p>
            <code>init_chat_model("openai:gpt-5-mini")</code> picks the provider class from a <code>"provider:model"</code>{' '}
            string. The integration package (<code>langchain-openai</code>, …) and API key are still required.
          </p>
        </Callout>
      </Section>

      <Section title="The six components" eyebrow="Overview">
        <CardGrid
          columns={3}
          items={[
            { icon: Cpu, tone: 'blue', meta: '01', title: 'Models', text: 'The intelligence layer: chat, embedding and multimodal models.' },
            { icon: MessageSquareText, tone: 'violet', meta: '02', title: 'Prompts', text: 'Instructions to the model: simple, system + user, templates, structured.' },
            { icon: Link2, tone: 'teal', meta: '03', title: 'Chains', text: 'Steps wired in a fixed sequence, e.g. summarise → translate.' },
            { icon: Brain, tone: 'amber', meta: '04', title: 'Memory', text: 'Earlier messages are reused instead of treating each one alone.' },
            { icon: BookOpen, tone: 'green', meta: '05', title: 'Indexes', text: 'Connect external data (PDFs, DBs, company docs). The root of RAG.' },
            { icon: Bot, tone: 'rose', meta: '06', title: 'Agents', text: 'Decide their own next step and use tools.' },
          ]}
        />
        <Mermaid
          caption="How the components fit together in one app."
          chart={`
            flowchart TB
              U["👤 User input"] --> P["Prompts<br/>(system + user, templates)"]
              M["Memory<br/>(past messages)"] --> P
              I["Indexes / retrieval<br/>(PDFs, DBs, company data)"] --> P
              P --> C["Chains<br/>(fixed sequence of steps)"]
              C --> LLM["Models<br/>(chat · embedding · multimodal)"]
              LLM --> O["✅ Output"]
              O -.->|saved| M
              A["Agents<br/>(decide next step)"] <--> LLM
              A <--> T["🛠 Tools<br/>web search · APIs · DB · calculator"]
          `}
        />
      </Section>

      <Section title="1 · Models" eyebrow="Component 1">
        <p>Models connect your app to LLM providers. Three kinds matter in practice:</p>
        <DataTable
          columns={['Type', 'What it does', 'Typical use', 'Covered in']}
          rows={[
            [<strong>Chat models</strong>, 'Text in, text out', 'Q&A, summaries, any text task', <Link to="/genai/chat-models">Chat Models</Link>],
            [<strong>Embedding models</strong>, 'Text → vectors (numbers)', 'Search, RAG, similarity', <Link to="/genai/embeddings">Embedding Models</Link>],
            [<strong>Multimodal models</strong>, 'More than text', 'Images, audio, other files', <Link to="/genai/open-source-models">Hugging Face &amp; Local Models</Link>],
          ]}
        />
        <p>
          A provider’s model was never trained on your company or personal data. To use those documents, their text is
          first converted into <strong>embeddings</strong> (vectors) by an embedding model, which makes them searchable
          for RAG.
        </p>
      </Section>

      <Section title="2 · Prompts" eyebrow="Component 2">
        <Definition term="Prompt">
          The instruction given to a language model: <em>what to do</em>, <em>how to respond</em> and{' '}
          <em>what format to use</em>.
        </Definition>
        <Callout variant="important" title="LLMs aren’t mind readers">
          <p>Output quality depends on how clearly you instruct. <strong>Better prompt → better output.</strong></p>
        </Callout>
        <DataTable
          columns={['Type', 'Idea', 'Example']}
          rows={[
            ['Simple', 'A direct instruction', <em>“Explain what is machine learning.”</em>],
            [
              'System + user',
              'System sets behaviour/tone; user asks',
              <>System: <em>“You are a helpful AI teacher.”</em> User: <em>“Explain LLM in simple terms.”</em></>,
            ],
            ['Template', 'Reusable prompt with blanks', <em>“Explain {'{topic}'} in simple terms.”</em>],
            ['Structured', 'Fixed, machine-readable output (used on backends)', <em>“Respond in JSON format with keys: definition, examples.”</em>],
          ]}
        />
        <CodeBlock
          filename="prompt_types.py"
          code={`
            from langchain_openai import ChatOpenAI
            from langchain_core.prompts import ChatPromptTemplate

            model = ChatOpenAI(model="gpt-5-mini")

            # 1. Simple prompt
            model.invoke("Explain what is machine learning.")

            # 2. System + user prompt (roles)
            model.invoke([
                ("system", "You are a helpful AI teacher."),
                ("user", "Explain LLM in simple terms."),
            ])

            # 3. Prompt template: write once, fill the blank each time
            template = ChatPromptTemplate.from_template("Explain {topic} in simple terms.")
            model.invoke(template.invoke({"topic": "LLM"}))

            # 4. Structured prompt: ask for a machine-readable format
            model.invoke("What is an LLM? Respond in JSON format with keys: definition, examples.")
          `}
        />
        <Callout variant="clarify">
          <p>
            Putting a document (e.g. a lecture transcript) in the system prompt so the model answers questions about it is
            prompting, not training. Fine-tuning changes model weights and is a much bigger job.
          </p>
        </Callout>
        <p>
          More in <Link to="/genai/prompt-templates">Prompt Templates</Link> and{' '}
          <Link to="/genai/structured-output">Structured Output</Link>.
        </p>
      </Section>

      <Section title="3 · Chains" eyebrow="Component 3">
        <Definition term="Chain">
          A fixed sequence of steps where each step’s output feeds the next: Step 1 → Step 2 → … → final output.
        </Definition>
        <p>
          Real apps are rarely one prompt → one answer. “Summarise this article and translate it into Hindi” is several
          steps in a known order:
        </p>
        <Flow
          steps={[
            { title: 'Article', text: 'Long input text', icon: FileText, tone: 'neutral' },
            { title: 'Summarise', text: 'Condense it', icon: Link2, tone: 'teal' },
            { title: 'Translate', text: 'Summary → Hindi', icon: Languages, tone: 'violet' },
            { title: 'Return', text: 'Hindi summary', icon: CheckCircle2, tone: 'green' },
          ]}
        />
        <CodeBlock
          filename="summarise_translate_chain.py"
          caption="Each | passes one step’s output to the next."
          code={`
            from langchain_openai import ChatOpenAI
            from langchain_core.prompts import ChatPromptTemplate
            from langchain_core.output_parsers import StrOutputParser

            model = ChatOpenAI(model="gpt-5-mini")

            summarise = ChatPromptTemplate.from_template("Summarise this article in 3 sentences:\\n\\n{article}")
            translate = ChatPromptTemplate.from_template("Translate into Hindi:\\n\\n{summary}")

            chain = (
                summarise | model | StrOutputParser()        # step 1: summary text
                | (lambda summary: {"summary": summary})      # reshape for the next prompt
                | translate | model | StrOutputParser()       # step 2: Hindi translation
            )

            print(chain.invoke({"article": open("article.txt").read()}))
          `}
        />
      </Section>

      <Section title="4 · Memory" eyebrow="Component 4">
        <p>
          <strong>Without memory, every message is independent; with memory, the model can use previous context.</strong>{' '}
          Tell it “My name is Asha”, then ask “What is my name?”: only with memory does it answer correctly.
        </p>
        <Callout variant="clarify">
          <p>
            LLMs are <strong>stateless</strong>. “Memory” means the app stores earlier messages and resends them with each
            new one. In LangChain this is <strong>short-term memory</strong> (one conversation’s history), distinct from
            long-term memory across conversations. Built in <Link to="/genai/building-a-chatbot">Building a Chatbot</Link>.
          </p>
        </Callout>
        <CodeBlock
          filename="memory_idea.py"
          code={`
            from langchain_openai import ChatOpenAI

            model = ChatOpenAI(model="gpt-5-mini")
            history = []

            for text in ["My name is Asha.", "What is my name?"]:
                history.append(("user", text))
                reply = model.invoke(history)          # the full history goes every time
                history.append(("assistant", reply.content))
                print(reply.content)                   # 2nd reply: "Your name is Asha."
          `}
        />
      </Section>

      <Section title="5 · Indexes" eyebrow="Component 5">
        <p>
          Indexes <strong>connect external data to an LLM</strong> by searching and retrieving the relevant pieces. They
          solve three gaps: LLMs don’t know your company’s data, your private documents, or anything after training. This
          is <strong>Retrieval-Augmented Generation (RAG)</strong>, built on embedding models.
        </p>
        <Callout variant="analogy" title="The fourth book">
          <p>
            An LLM trained on books 1–3 knows them well. Book 4 (your PDFs, DBs, docs) is external data; an index links it
            to the model at question time.
          </p>
        </Callout>
        <Mermaid
          caption="Training covers books 1–3; an index brings in book 4 at question time."
          chart={`
            flowchart LR
              B1["📕 Book 1"] --> T["Training"]
              B2["📗 Book 2"] --> T
              B3["📘 Book 3"] --> T
              T --> LLM["🧠 LLM<br/>(knows books 1–3)"]
              B4["📙 Book 4<br/>PDFs · DBs · company docs"] --> IX["Index<br/>(search & retrieve)"]
              IX -->|"relevant parts"| LLM
              LLM --> A["Answer using all four"]
          `}
        />
        <Callout variant="clarify" title="“Indexes” is an older term">
          <p>
            Current LangChain docs have no “Indexes” module. The job is split across <strong>document loaders</strong>,{' '}
            <strong>text splitters</strong>, <strong>embedding models</strong>, <strong>vector stores</strong> and{' '}
            <strong>retrievers</strong>.
          </p>
        </Callout>
      </Section>

      <Section title="6 · Agents" eyebrow="Component 6">
        <p>
          <strong>Agents are AI systems that decide what actions to take</strong>, acting through{' '}
          <strong>tools</strong> (web search, calculator, APIs, databases). Chains follow fixed steps set by the developer;
          agents choose the next step at run time.
        </p>
        <p>
          A single agent is an LLM in a loop: read the goal, pick a tool, observe the result, repeat until it can answer.
          Multi-agent systems connect several agents, e.g. one for trip planning, one for flight booking, one for hotels.
        </p>
        <Mermaid
          caption="The agent loop."
          chart={`
            flowchart LR
              G["🎯 Goal"] --> D{"LLM decides:<br/>tool or answer?"}
              D -->|"call a tool"| T["🛠 Tool<br/>(search, API, DB…)"]
              T -->|"observation"| D
              D -->|"done"| F["✅ Final answer"]
          `}
        />
        <DataTable
          columns={['', 'Chain', 'Agent']}
          rows={[
            ['Who decides the steps', 'Developer, in advance', 'LLM, at run time'],
            ['Path', 'Fixed: 1 → 2 → 3', 'Dynamic: loops until done'],
            ['Uses tools', 'Not necessarily', 'Yes'],
            ['Example', 'Summarise → translate', 'Book a flight + plan a trip'],
            ['Best for', 'Predictable tasks', 'Open-ended tasks'],
          ]}
        />
        <Callout variant="clarify" title="Agents and LangGraph">
          <p>
            Most agents today are built with <strong>LangGraph</strong>, LangChain’s library for stateful, multi-step
            workflows. LangChain’s <code>create_agent</code> runs on top of LangGraph.
          </p>
        </Callout>
      </Section>

      <Section title="Where each component is covered" eyebrow="Roadmap">
        <DataTable
          columns={['Component', 'Where it’s covered']}
          rows={[
            [
              'Models',
              <>Part 1: <Link to="/genai/chat-models">Chat Models</Link>, <Link to="/genai/open-source-models">Hugging Face &amp; Local Models</Link>, <Link to="/genai/embeddings">Embedding Models</Link></>,
            ],
            ['Prompts', <>Part 1: <Link to="/genai/prompt-templates">Prompt Templates</Link>, <Link to="/genai/structured-output">Structured Output</Link></>],
            ['Chains', 'Once prompts and models are in place'],
            ['Memory', <>Part 1: <Link to="/genai/building-a-chatbot">Building a Chatbot</Link></>],
            ['Indexes', 'Part 2: RAG'],
            ['Agents', 'Part 3: Agentic AI with tools and LangGraph'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'LangChain puts one interface in front of every provider; switching models is a one-line change.',
          'Six components: Models, Prompts, Chains, Memory, Indexes, Agents.',
          'Models: chat (text), embedding (vectors for search/RAG), multimodal (images, audio).',
          'Prompts: simple, system + user, template, structured. Better prompt → better output.',
          'Chains run fixed steps; memory resends history to a stateless LLM; indexes retrieve external data (RAG).',
          'Agents choose their next step and act through tools, usually built with LangGraph.',
        ]}
      />

      <References
        items={[
          {
            title: 'LangChain overview',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/overview',
            description: 'Official introduction: the standard model interface, agents and the relationship to LangGraph.',
            kind: 'docs',
          },
          {
            title: 'Models',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/models',
            description: 'Chat models from every provider behind one interface, including init_chat_model.',
            kind: 'docs',
          },
          {
            title: 'Short-term memory',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/short-term-memory',
            description: 'Storing conversation history and passing it back to the model.',
            kind: 'docs',
          },
          {
            title: 'Agents',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/agents',
            description: 'create_agent: an LLM that calls tools in a loop until the task is done.',
            kind: 'docs',
          },
          {
            title: 'LangGraph overview',
            source: 'LangGraph docs',
            url: 'https://docs.langchain.com/oss/python/langgraph/overview',
            description: 'Low-level orchestration library for stateful agents.',
            kind: 'docs',
          },
          {
            title: 'Building effective agents',
            source: 'Anthropic',
            url: 'https://www.anthropic.com/research/building-effective-agents',
            description: 'Provider-neutral explanation of fixed workflows (chains) versus agents that choose their own steps.',
            kind: 'article',
          },
        ]}
      />
    </>
  )
}
