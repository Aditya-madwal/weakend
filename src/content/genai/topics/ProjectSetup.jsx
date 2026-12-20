import { HardDrive, Cloud } from 'lucide-react'
import {
  Lead,
  Section,
  Callout,
  CodeBlock,
  Terminal,
  Mermaid,
  DataTable,
  Compare,
  Definition,
  KeyTakeaways,
  References,
} from '@/components/notes'

export default function ProjectSetup() {
  return (
    <>
      <Lead>
        Setup for every LangChain project in this course: a uv-managed virtual environment, LangChain plus provider
        packages, and API keys in a <code>.env</code> file.
      </Lead>

      <Section title="Prerequisites" eyebrow="Before you start">
        <ul>
          <li><strong>VS Code</strong>, using its built-in terminal (Terminal → New Terminal).</li>
          <li><strong>Python 3.10+</strong> (required by LangChain).</li>
          <li>An empty project folder (here <code>generative-ai</code>) opened in VS Code.</li>
        </ul>
      </Section>

      <Section title="Virtual environment with uv" eyebrow="Environment">
        <Definition term="Virtual environment" aka="venv">
          A self-contained folder with its own Python interpreter link and installed packages. Activating it points{' '}
          <code>python</code> and installs at that folder instead of the system Python.
        </Definition>
        <p>
          Always build in a venv: GenAI projects pull in many dependencies, and they should stay inside the project
          folder, not the system Python.
        </p>
        <p>
          <strong>uv</strong> is a Python package and project manager written in Rust (by Astral), claimed 10–100× faster
          than pip. <code>uv venv</code> creates environments; <code>uv pip install</code> is a drop-in pip replacement.
        </p>
        <Terminal
          title="Install uv"
          code={`
            # macOS / Linux
            $ curl -LsSf https://astral.sh/uv/install.sh | sh
            # Windows (PowerShell)
            $ powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
          `}
        />
        <Terminal
          title="Create and activate (macOS / Linux)"
          code={`
            $ uv venv
            Using CPython 3.x
            Creating virtual environment at: .venv
            Activate with: source .venv/bin/activate
            $ source .venv/bin/activate
            (generative-ai) $
          `}
        />
        <Terminal
          title="Activate (Windows)"
          code={`
            # PowerShell
            $ .venv\\Scripts\\activate
            # Command Prompt
            $ .venv\\Scripts\\activate.bat
          `}
        />
        <Callout variant="note">
          <p>
            Using Anaconda? Run <code>conda deactivate</code> first so you aren’t inside <code>(base)</code>.
          </p>
        </Callout>
      </Section>

      <Section title="Install LangChain" eyebrow="Packages">
        <Terminal
          code={`
            $ uv pip install langchain
          `}
        />
        <CodeBlock
          filename="test.py"
          caption="Quick check that the install worked."
          code={`
            import langchain
            print(langchain.__version__)
          `}
        />
        <Callout variant="tip" title="Use the docs">
          <p>
            LangChain changes fast; the official docs (Install, Integrations) are the reliable source for package names
            and environment variables.
          </p>
        </Callout>
      </Section>

      <Section title="Local model vs API" eyebrow="Concept">
        <Compare
          items={[
            {
              title: 'Run locally',
              tone: 'violet',
              icon: HardDrive,
              points: ['Download and run model files yourself', 'No per-call cost, but needs disk, RAM, GPU', 'Large models are hundreds of GB to TBs'],
            },
            {
              title: 'Call via API key',
              tone: 'blue',
              icon: Cloud,
              points: ['Provider runs the model', 'You need a key; LangChain makes the call', 'Paid per token, or limited free tiers'],
            },
          ]}
        />
        <p>This part of the course uses APIs (OpenAI, Groq, Gemini, Mistral); a small local Hugging Face model comes later.</p>
      </Section>

      <Section title="API keys and .env" eyebrow="Configuration">
        <p>
          Put every key in <code>.env</code> at the project root, under the <strong>exact variable name</strong> the
          LangChain integration expects (listed on each provider’s page under LangChain docs → Integrations).
        </p>
        <DataTable
          columns={['Provider', 'Get the key', 'Env variable', 'Cost', 'Package']}
          rows={[
            ['OpenAI', 'platform.openai.com → API keys', <code>OPENAI_API_KEY</code>, 'Prepaid credit (e.g. $5)', <code>langchain-openai</code>],
            ['Groq', 'console.groq.com → API Keys', <code>GROQ_API_KEY</code>, 'Free tier', <code>langchain-groq</code>],
            ['Google Gemini', 'aistudio.google.com → API keys', <><code>GOOGLE_API_KEY</code> (or <code>GEMINI_API_KEY</code>)</>, 'Free tier', <code>langchain-google-genai</code>],
            ['Mistral', 'console.mistral.ai → API Keys', <code>MISTRAL_API_KEY</code>, 'Free “Experiment” plan', <code>langchain-mistralai</code>],
          ]}
        />
        <ul>
          <li><strong>OpenAI:</strong> prepaid; calls fail until you add credit, then are billed per token. Set usage limits on the billing page.</li>
          <li><strong>Groq:</strong> one key unlocks many hosted open models (Llama, Qwen, gpt-oss, Compound).</li>
          <li><strong>Gemini:</strong> use Google AI Studio; creating a key also needs a Google Cloud project. <code>ChatGoogleGenerativeAI</code> reads <code>GOOGLE_API_KEY</code> first, then <code>GEMINI_API_KEY</code>.</li>
          <li><strong>Mistral:</strong> in AI Studio choose <strong>Experiment</strong> (free; anonymised requests may be used for research), not Scale (paid). Phone verification required.</li>
        </ul>
        <Callout variant="clarify" title="Groq ≠ Grok">
          <p>
            <strong>Groq</strong> is a fast-inference cloud for open models. <strong>Grok</strong> is xAI’s chatbot model.
            Unrelated.
          </p>
        </Callout>
        <CodeBlock
          filename=".env"
          language="bash"
          code={`
            OPENAI_API_KEY="sk-..."
            GROQ_API_KEY="gsk_..."
            GOOGLE_API_KEY="..."
            MISTRAL_API_KEY="..."
          `}
        />
        <Callout variant="warning" title="Keep keys secret">
          <p>
            Never paste keys into any AI tool or share them. Never commit <code>.env</code>: add it to{' '}
            <code>.gitignore</code> before the first commit (uv’s generated <code>.gitignore</code> only covers{' '}
            <code>.venv/</code>). Revoke a leaked key immediately in the provider console.
          </p>
          <CodeBlock
            filename=".gitignore"
            language="bash"
            code={`
              .env
              .venv/
              __pycache__/
            `}
          />
        </Callout>
      </Section>

      <Section title="Project structure" eyebrow="Layout">
        <CodeBlock
          language="text"
          filename="generative-ai/"
          code={`
            generative-ai/
            ├── .venv/              ← virtual environment (never edit by hand)
            ├── .env                ← API keys (never commit)
            ├── requirements.txt    ← every package the project needs
            ├── chatmodels/
            │   └── chat.py         ← chat model demos (next topic)
            └── embeddingmodels/
                └── embeddings.py   ← embedding model demos (later)
          `}
        />
      </Section>

      <Section title="requirements.txt" eyebrow="Dependencies">
        <CodeBlock
          filename="requirements.txt"
          language="text"
          caption="Unpinned, so the latest versions install. langchain_huggingface is used later."
          code={`
            langchain
            langchain-core
            langchain-community
            langgraph
            langchain-openai
            langchain-google-genai
            langchain-groq
            langchain-mistralai
            python-dotenv
            faiss-cpu
            tiktoken
            fastapi
            uvicorn
            requests
            langchain_huggingface
          `}
        />
        <DataTable
          columns={['Group', 'Packages', 'Why']}
          rows={[
            ['Framework', <><code>langchain</code>, <code>langchain-core</code>, <code>langchain-community</code>, <code>langgraph</code></>, 'Models, prompts, chains, agents, integrations'],
            ['Providers', <><code>langchain-openai</code>, <code>langchain-google-genai</code>, <code>langchain-groq</code>, <code>langchain-mistralai</code></>, 'One per API key in .env'],
            ['Environment', <code>python-dotenv</code>, 'Loads .env via load_dotenv()'],
            ['Vectors & tokens', <><code>faiss-cpu</code>, <code>tiktoken</code>, <code>langchain_huggingface</code></>, 'Vector search, token counting, HF models'],
            ['Serving', <><code>fastapi</code>, <code>uvicorn</code>, <code>requests</code></>, 'Building APIs around the app'],
          ]}
        />
        <Terminal
          code={`
            $ uv pip install -r requirements.txt
          `}
        />
        <Callout variant="clarify" title="Pinning">
          <p>
            Unpinned is fine for learning, but LangChain APIs change quickly. For anything deployed, pin versions, e.g.{' '}
            <code>uv pip freeze &gt; requirements.txt</code> after a working install.
          </p>
        </Callout>
      </Section>

      <Section title="Common errors" eyebrow="Troubleshooting">
        <ul>
          <li>
            <code>uv add langchain</code> → <em>No `pyproject.toml` found</em>: <code>uv add</code> needs a uv project
            (<code>uv init</code>). Without one, use <code>uv pip install</code>.
          </li>
          <li>
            <code>pip: command not found</code> inside the venv: <code>uv venv</code> doesn’t install pip. Use{' '}
            <code>uv pip …</code>, or create the venv with <code>uv venv --seed</code>.
          </li>
          <li>Prompt lost the <code>(generative-ai)</code> prefix: reactivate the venv before installing.</li>
          <li><em>Permission denied</em> (common on macOS) when activating or installing: check the full error message and fix permissions.</li>
          <li>Gemini “Failed to create project”: reload AI Studio and retry.</li>
          <li>VS Code’s “Run Python file” opens a separate terminal; install packages in the activated one.</li>
        </ul>
        <Mermaid
          caption="The full setup in order."
          chart={`
            flowchart LR
              A["Install uv"] --> B["uv venv"]
              B --> C["Activate .venv"]
              C --> D["Get API keys<br/>OpenAI · Groq · Gemini · Mistral"]
              D --> E[".env"]
              C --> F["requirements.txt"]
              F --> G["uv pip install -r requirements.txt"]
              E --> H["✅ Ready for chat models"]
              G --> H
          `}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Always work in a virtual environment so packages stay inside the project.',
          <><code>uv venv</code> creates <code>.venv</code>; activate with <code>source .venv/bin/activate</code> or <code>.venv\Scripts\activate</code>.</>,
          <>Use <code>uv pip install</code> unless you’ve run <code>uv init</code> (then <code>uv add</code> works).</>,
          <>Keys go in <code>.env</code> under exact names: <code>OPENAI_API_KEY</code>, <code>GROQ_API_KEY</code>, <code>GOOGLE_API_KEY</code>, <code>MISTRAL_API_KEY</code>.</>,
          <>Install everything with <code>uv pip install -r requirements.txt</code>.</>,
          'Never share keys or commit .env.',
        ]}
      />

      <References
        items={[
          {
            title: 'requirements.txt — course source code',
            source: 'GitHub · AkarshVyas/GenAI-Youtube-1',
            url: 'https://github.com/AkarshVyas/GenAI-Youtube-1/blob/main/requirements.txt',
            description: 'The exact dependency list used here.',
            kind: 'code',
          },
          {
            title: 'Installing uv',
            source: 'uv docs · Astral',
            url: 'https://docs.astral.sh/uv/getting-started/installation/',
            description: 'Official install commands for macOS, Linux and Windows.',
            kind: 'docs',
          },
          {
            title: 'Using Python environments',
            source: 'uv docs · Astral',
            url: 'https://docs.astral.sh/uv/pip/environments/',
            description: 'uv venv, activation on each OS, and installing with the uv pip interface.',
            kind: 'docs',
          },
          {
            title: 'Install LangChain',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/install',
            description: 'pip and uv install commands and provider packages.',
            kind: 'docs',
          },
          {
            title: 'python-dotenv',
            source: 'GitHub · theskumar/python-dotenv',
            url: 'https://github.com/theskumar/python-dotenv',
            description: 'The library behind load_dotenv(): reads .env into environment variables.',
            kind: 'code',
          },
          {
            title: 'Ignoring files',
            source: 'GitHub Docs',
            url: 'https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files',
            description: 'How .gitignore keeps .env and .venv out of your repository.',
            kind: 'docs',
          },
        ]}
      />
    </>
  )
}
