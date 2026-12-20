import { Building2, User, Boxes, MessageSquareText, Cloud, Server, HardDrive, Download, Infinity as InfinityIcon } from 'lucide-react'
import {
  Lead,
  Section,
  SubSection,
  Callout,
  CodeBlock,
  Terminal,
  Mermaid,
  Flow,
  Steps,
  Step,
  DataTable,
  Compare,
  Definition,
  KeyTakeaways,
  References,
} from '@/components/notes'

export default function OpenSourceModels() {
  return (
    <>
      <Lead>
        Hugging Face hosts hundreds of thousands of open models. LangChain can call one through Hugging Face’s hosted API (
        <code>HuggingFaceEndpoint</code>) or download and run it locally (<code>HuggingFacePipeline</code>); both are wrapped by{' '}
        <code>ChatHuggingFace</code>.
      </Lead>

      <Section title="Hugging Face and open models" eyebrow="Introduction">
        <Definition term="Hugging Face Hub" aka="huggingface.co">
          A platform hosting ML <strong>models</strong>, <strong>datasets</strong> and demo apps (Spaces). Each model is a
          Git-style repo with a <strong>repo ID</strong> <code>owner/model-name</code>, e.g.{' '}
          <code>TinyLlama/TinyLlama-1.1B-Chat-v1.0</code>. The repo ID is what you pass to LangChain.
        </Definition>
        <Compare
          items={[
            {
              title: 'Closed source',
              subtitle: 'OpenAI, Gemini, Mistral’s paid tiers',
              tone: 'blue',
              icon: Building2,
              points: ['Company recovers its huge training cost by selling access', 'Weights never leave the provider', 'Free tier at best, then pay per token', 'Usually the most capable'],
            },
            {
              title: 'Open source',
              subtitle: 'Models on the Hub',
              tone: 'green',
              icon: User,
              points: ['Released publicly by individuals, labs or companies', 'Anyone can download, improve or fine-tune', 'Free if you run it yourself', 'Thousands, of every size'],
            },
          ]}
        />
        <Callout variant="clarify" title="“Open source” vs “open weights”">
          <p>
            Most Hub models are <strong>open-weights</strong>: parameters are downloadable, but training data and code often
            aren’t. Licences vary: DeepSeek-R1 (MIT) and TinyLlama (Apache 2.0) are permissive; Meta’s Llama has its own terms.
            Check the model card before building a product. Many popular open models come from large labs (DeepSeek, Meta,
            Mistral, Qwen, Gemma).
          </p>
        </Callout>
        <p>
          Models are grouped by task: multimodal, computer vision, NLP, audio. Text Generation alone lists ~332,000 models. On a
          model page, use the <strong>repo ID</strong> (copy button), the <strong>model card</strong> (training, benchmarks,
          licence, usage) and <strong>Files and versions</strong> (real download size).
        </p>
      </Section>

      <Section title="Two ways to use a Hugging Face model" eyebrow="The key idea">
        <p>
          Any model behind an API runs on the <strong>provider’s GPUs</strong>. When Hugging Face serves a model, it is a
          provider too: limited and eventually paid. The alternative is downloading the whole model.
        </p>
        <Compare
          items={[
            {
              title: 'Hugging Face API',
              subtitle: 'HuggingFaceEndpoint',
              tone: 'amber',
              icon: Cloud,
              points: ['Hugging Face (or a partner) runs the model', 'Needs an access token', 'No download, any model size', 'Small free credit, then paid'],
            },
            {
              title: 'Run locally',
              subtitle: 'HuggingFacePipeline',
              tone: 'green',
              icon: HardDrive,
              points: ['Download all model files', 'Your CPU/GPU does the work', 'Free and unlimited after download', 'Only feasible for small models'],
            },
          ]}
        />
        <Mermaid
          caption="Where the prompt goes for each approach."
          chart={`
            flowchart LR
              P["🧑‍💻 Python script<br/>model.invoke(...)"]
              P -->|"ChatOpenAI etc.<br/>API key"| A["☁️ Provider servers<br/>(OpenAI, Gemini, Mistral)"]
              P -->|"HuggingFaceEndpoint<br/>HF token"| B["🤗 Hugging Face<br/>(Inference Providers)"]
              P -->|"HuggingFacePipeline<br/>no network after download"| C["💻 Your machine<br/>(transformers + torch)"]
          `}
        />
      </Section>

      <Section title="Hosted: DeepSeek-R1 via HuggingFaceEndpoint" eyebrow="Hands-on">
        <Steps>
          <Step title="Create a token">
            huggingface.co → profile → <strong>Access Tokens</strong> → <strong>Create new token</strong>, type{' '}
            <strong>Read</strong> (enough for inference). It starts with <code>hf_</code> and is shown once.
          </Step>
          <Step title="Store it">
            Add it to <code>.env</code> and call <code>load_dotenv()</code>, or run <code>hf auth login</code> once to cache it.
          </Step>
          <Step title="Install">
            <code>uv pip install langchain-huggingface</code>
          </Step>
          <Step title="Copy the repo ID">
            <code>deepseek-ai/DeepSeek-R1</code>. Its weights are dozens of multi-GB files (~700 GB total), so it must run
            hosted.
          </Step>
        </Steps>
        <CodeBlock
          language="bash"
          filename=".env"
          code={`
            HUGGINGFACEHUB_API_TOKEN=hf_xxxxxxxxxxxxxxxxxxxxxxxx
          `}
        />
        <Callout variant="clarify" title="Token variable name">
          <p>
            <code>HuggingFaceEndpoint</code> reads <code>HUGGINGFACEHUB_API_TOKEN</code>, falling back to <code>HF_TOKEN</code>.
            Other names (e.g. <code>HUGGINGFACEHUB_ACCESS_TOKEN</code>) are ignored. You can also pass{' '}
            <code>huggingfacehub_api_token=...</code> explicitly.
          </p>
        </Callout>
        <CodeBlock
          filename="chatmodels/huggingface.py"
          caption="Course script. It doesn’t call load_dotenv(); add it if the token is in .env."
          code={`
            from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint

            llm = HuggingFaceEndpoint(
                repo_id="deepseek-ai/DeepSeek-R1"
            )

            model = ChatHuggingFace(llm=llm)

            response = model.invoke("who are you ? ")

            print(response.content)
          `}
        />
        <ul>
          <li>
            <code>HuggingFaceEndpoint</code>: connects to the hosted model with your token. Also accepts{' '}
            <code>temperature</code>, <code>max_new_tokens</code>, etc.
          </li>
          <li>
            <code>ChatHuggingFace</code>: wraps any Hugging Face LLM as a LangChain chat model (messages in,{' '}
            <code>AIMessage</code> out).
          </li>
          <li>DeepSeek-R1 is a reasoning model, so its chain of thought comes back before the answer.</li>
          <li>
            Requests go through <strong>Inference Providers</strong>: Hugging Face’s own infrastructure or partners (Together,
            Fireworks, Novita…). Free accounts get a small monthly credit. Only models with an “Inference Providers” box on
            their page are served.
          </li>
        </ul>
      </Section>

      <Section title="Local: TinyLlama via HuggingFacePipeline" eyebrow="Hands-on">
        <p>
          <code>HuggingFacePipeline.from_model_id()</code> downloads the model (first run only; later runs use the cache) and runs
          it on your machine. Check <em>Files and versions</em> first.
        </p>
        <DataTable
          columns={['', 'DeepSeek-R1', 'TinyLlama-1.1B-Chat-v1.0']}
          rows={[
            ['Parameters', '≈ 671B', '1.1B'],
            ['Download size', '≈ 700 GB', '≈ 2.2 GB'],
            ['Run locally?', 'No, on almost any personal computer', 'Yes, even on a laptop CPU'],
          ]}
        />
        <Callout variant="clarify" title="Memory matters, not just disk">
          <p>
            Weights must fit in VRAM (GPU) or RAM (CPU). Rule of thumb at 16-bit: ~2 GB per billion parameters (TinyLlama ≈ 2.2
            GB, 7B ≈ 14 GB). <strong>Quantization</strong> to 8- or 4-bit cuts memory 2–4× with modest quality loss (4-bit 7B ≈
            4–5 GB), via bitsandbytes or pre-quantized models in Ollama / llama.cpp. CPUs work for small models, just slowly.
          </p>
        </Callout>
        <CodeBlock
          filename="chatmodels/localmodel.py"
          code={`
            from langchain_huggingface import ChatHuggingFace, HuggingFacePipeline

            llm = HuggingFacePipeline.from_model_id(
                model_id = "TinyLlama/TinyLlama-1.1B-Chat-v1.0",
                task="text-generation",
                pipeline_kwargs = dict(
                     max_new_tokens=512,
                    do_sample=False,
                    repetition_penalty=1.03,
                )

            )


            chat_model = ChatHuggingFace(llm=llm)

            result = chat_model.invoke("what is data science ?")

            print(result.content)
          `}
        />
        <DataTable
          columns={['Argument', 'Meaning']}
          rows={[
            [<code>model_id</code>, 'Repo ID from the Hub.'],
            [<code>task="text-generation"</code>, 'Which transformers pipeline to build.'],
            [<code>pipeline_kwargs</code>, 'A dict passed straight to the transformers pipeline.'],
            [<code>max_new_tokens=512</code>, 'Cap on generated tokens (excluding the prompt); like max_tokens.'],
            [<code>do_sample=False</code>, 'Greedy decoding: deterministic, like temperature 0. Set True plus a temperature for variety.'],
            [<code>repetition_penalty=1.03</code>, 'Slightly penalises repeated tokens so small models don’t loop. 1.0 = none.'],
          ]}
        />
        <p>
          A 1.1B model handles simple questions but is weak at reasoning compared with models hundreds of times larger.
        </p>
        <Flow
          caption="First run of localmodel.py; later runs skip the download."
          steps={[
            { title: 'Resolve repo ID', text: 'TinyLlama/TinyLlama-1.1B-Chat-v1.0', icon: Boxes, tone: 'neutral' },
            { title: 'Download once', text: '≈ 2.2 GB into the HF cache', icon: Download, tone: 'blue' },
            { title: 'Load with torch', text: 'transformers builds the pipeline', icon: Server, tone: 'violet' },
            { title: 'Generate', text: 'ChatHuggingFace returns an AIMessage', icon: MessageSquareText, tone: 'green' },
          ]}
        />
        <SubSection title="Common errors">
          <Terminal
            code={`
              $ python chatmodels/localmodel.py
              ModuleNotFoundError: No module named 'transformers'
              $ uv pip install transformers
              $ python chatmodels/localmodel.py
              PyTorch was not found. Models won't be available ...
              $ uv pip install torch torchvision torchaudio
            `}
          />
          <ul>
            <li>
              <strong>Package not found after install</strong>: the virtual environment isn’t activated. Activate it and rerun.
            </li>
            <li>
              <strong>No module named 'transformers'</strong>: install <code>transformers</code> (plural; <code>transformer</code>{' '}
              fails).
            </li>
            <li>
              <strong>PyTorch was not found</strong>: install <code>torch</code>. <code>torchvision</code>/
              <code>torchaudio</code> are only needed for vision/audio models.
            </li>
          </ul>
          <Callout variant="tip" title="Where downloads go">
            <p>
              <code>~/.cache/huggingface/hub</code> (Windows: <code>C:\Users\&lt;you&gt;\.cache\huggingface\hub</code>). Delete a
              model’s folder to reclaim space.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <Compare
          items={[
            {
              title: 'Local: pros',
              tone: 'green',
              icon: InfinityIcon,
              points: ['Unlimited use, no server load', 'Free', 'Fine-tune it your way', 'Private and works offline'],
            },
            {
              title: 'Local: cons',
              tone: 'rose',
              icon: HardDrive,
              points: ['Big models need huge storage (DeepSeek-R1 ≈ 700 GB)', 'In practice, only small models', 'Weaker answers', 'Needs RAM/VRAM; slow without a GPU'],
            },
          ]}
        />
        <DataTable
          columns={['', 'Provider API', 'HF endpoint', 'Local pipeline']}
          rows={[
            ['Classes', <><code>ChatOpenAI</code>, <code>ChatMistralAI</code>…</>, <><code>HuggingFaceEndpoint</code> + <code>ChatHuggingFace</code></>, <><code>HuggingFacePipeline</code> + <code>ChatHuggingFace</code></>],
            ['Runs on', 'Provider’s GPUs', 'Hugging Face or partners', 'Your CPU/GPU'],
            ['Credentials', 'Provider API key', 'HF token', 'None after download'],
            ['Cost / limits', 'Paid; rate limits', 'Small free credit, then paid', 'Free; bounded by hardware'],
            ['Model size', 'Frontier, closed', 'Huge open models', 'Small open models'],
            ['Extra deps', 'Provider package', <code>langchain-huggingface</code>, <><code>transformers</code>, <code>torch</code></>],
            ['Fine-tuning', 'Only if offered', 'No', 'Yes'],
          ]}
        />
        <Mermaid
          caption="Choosing an approach."
          chart={`
            flowchart TD
              Q1{"Data must stay local<br/>or work offline?"}
              Q1 -->|Yes| Q2{"Fits in RAM / VRAM?"}
              Q2 -->|Yes| L["💻 Local<br/>HuggingFacePipeline"]
              Q2 -->|No| QZ["Smaller or<br/>quantized model"]
              QZ --> L
              Q1 -->|No| Q3{"Need top-tier<br/>closed-model quality?"}
              Q3 -->|Yes| P["☁️ Provider API"]
              Q3 -->|No| Q4{"Heavy usage and a<br/>small model is enough?"}
              Q4 -->|Yes| L
              Q4 -->|No| H["🤗 HF endpoint"]
          `}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Hugging Face hosts open models and datasets; each model has a repo ID like owner/model-name.',
          'Closed models are sold to recover their cost; open (strictly, open-weights) models are free to use — check the licence.',
          <><code>HuggingFaceEndpoint</code> + <code>ChatHuggingFace</code> calls a hosted model with an HF Read token (<code>HUGGINGFACEHUB_API_TOKEN</code> or <code>HF_TOKEN</code>); usage is limited and eventually paid.</>,
          <><code>HuggingFacePipeline.from_model_id()</code> downloads and runs locally; needs <code>transformers</code> + <code>torch</code>.</>,
          'Check Files and versions first: TinyLlama ≈ 2.2 GB, DeepSeek-R1 ≈ 700 GB. Memory, not just disk, limits local models.',
          'Local models are free, private and unlimited, but restricted to small models.',
        ]}
      />

      <References
        items={[
          {
            title: 'chatmodels/ — course source code',
            source: 'GitHub · AkarshVyas/GenAI-Youtube-1',
            url: 'https://github.com/AkarshVyas/GenAI-Youtube-1/tree/main/chatmodels',
            description: 'huggingface.py and localmodel.py.',
            kind: 'code',
          },
          {
            title: 'ChatHuggingFace integration',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/integrations/chat/huggingface',
            description: 'Setup, the HUGGINGFACEHUB_API_TOKEN variable, and examples of HuggingFaceEndpoint and HuggingFacePipeline.',
            kind: 'docs',
          },
          {
            title: 'User access tokens',
            source: 'Hugging Face Hub docs',
            url: 'https://huggingface.co/docs/hub/security-tokens',
            description: 'How to create Read, Write and fine-grained tokens and use them from code.',
            kind: 'docs',
          },
          {
            title: 'deepseek-ai/DeepSeek-R1',
            source: 'Hugging Face model card',
            url: 'https://huggingface.co/deepseek-ai/DeepSeek-R1',
            description: 'Reasoning model, 671B parameters, MIT licence.',
            kind: 'docs',
          },
          {
            title: 'TinyLlama/TinyLlama-1.1B-Chat-v1.0',
            source: 'Hugging Face model card',
            url: 'https://huggingface.co/TinyLlama/TinyLlama-1.1B-Chat-v1.0',
            description: '1.1B-parameter chat model, with a transformers pipeline example.',
            kind: 'docs',
          },
          {
            title: 'Pipelines',
            source: 'Hugging Face Transformers docs',
            url: 'https://huggingface.co/docs/transformers/main_classes/pipelines',
            description: 'The pipeline() API behind HuggingFacePipeline, including the text-generation task.',
            kind: 'docs',
          },
        ]}
      />
    </>
  )
}
