import { Database, FileText, Film, GitCompareArrows, Sparkles, Search, Network, MessageSquareText, ScanSearch } from 'lucide-react'
import {
  Lead,
  Section,
  SubSection,
  Callout,
  CodeBlock,
  Terminal,
  Mermaid,
  Flow,
  DataTable,
  CardGrid,
  Definition,
  KeyTakeaways,
  References,
} from '@/components/notes'

/**
 * Illustrative 2-D projection of an embedding space. Real embeddings have
 * hundreds or thousands of dimensions; this only shows the intuition that
 * similar meanings sit close together.
 */
function VectorSpace() {
  const clusters = [
    { label: 'Space & sci-fi', color: 'var(--color-blue-solid)', points: [[92, 70], [118, 58], [104, 96], [136, 84], [80, 104]] },
    { label: 'Romance', color: 'var(--color-rose-solid)', points: [[318, 92], [344, 74], [352, 112], [326, 126], [372, 96]] },
    { label: 'Animated family', color: 'var(--color-green-solid)', points: [[196, 222], [224, 208], [238, 240], [206, 252], [260, 224]] },
  ]
  const query = [150, 120]
  const nearest = [136, 84]
  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <svg viewBox="0 0 440 290" className="mx-auto w-full max-w-[560px]" role="img" aria-label="Movies plotted as points; similar genres cluster together and a new movie lands nearest the sci-fi cluster">
          <defs>
            <pattern id="vs-grid" width="22" height="22" patternUnits="userSpaceOnUse">
              <path d="M22 0H0V22" fill="none" style={{ stroke: 'var(--color-line)' }} strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="440" height="290" fill="url(#vs-grid)" rx="12" />
          {clusters.map((c) => (
            <g key={c.label}>
              {c.points.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="6.5" fillOpacity="0.85" style={{ fill: c.color, stroke: 'var(--color-surface)' }} strokeWidth="2" />
              ))}
              <text x={c.points[0][0] - 14} y={c.points[0][1] - 22} fontSize="12" fontWeight="600" style={{ fill: c.color }} fontFamily="Inter Variable, sans-serif">
                {c.label}
              </text>
            </g>
          ))}
          <line x1={query[0]} y1={query[1]} x2={nearest[0]} y2={nearest[1]} style={{ stroke: 'var(--color-ink)' }} strokeDasharray="4 4" strokeWidth="1.5" />
          <line x1={query[0]} y1={query[1]} x2="318" y2="92" style={{ stroke: 'var(--color-faint)' }} strokeDasharray="3 5" strokeWidth="1.2" />
          <line x1={query[0]} y1={query[1]} x2="206" y2="222" style={{ stroke: 'var(--color-faint)' }} strokeDasharray="3 5" strokeWidth="1.2" />
          <circle cx={query[0]} cy={query[1]} r="9" style={{ fill: 'var(--color-surface)', stroke: 'var(--color-ink)' }} strokeWidth="2.5" />
          <circle cx={query[0]} cy={query[1]} r="3.5" style={{ fill: 'var(--color-ink)' }} />
          <text x={query[0] + 14} y={query[1] + 22} fontSize="12" fontWeight="600" style={{ fill: 'var(--color-ink)' }} fontFamily="Inter Variable, sans-serif">
            New movie
          </text>
          <text x={query[0] + 14} y={query[1] + 37} fontSize="11" style={{ fill: 'var(--color-muted)' }} fontFamily="Inter Variable, sans-serif">
            nearest → recommend sci-fi
          </text>
        </svg>
      </div>
      <figcaption className="mt-2.5 px-1 text-center text-[13.5px] text-muted">
        Illustrative 2-D view of an embedding space. Real vectors have 64 to 3,072 dimensions; similar meaning, nearby points.
      </figcaption>
    </figure>
  )
}

export default function Embeddings() {
  return (
    <>
      <Lead>
        Embedding models turn text into a list of numbers that captures its meaning. With meaning as numbers, similarity
        becomes measurable — the basis of recommendations, semantic search and RAG.
      </Lead>

      <Section title="What is an embedding?" eyebrow="Introduction">
        <p>
          Embedding models aren’t chat models: text goes in, a <strong>vector</strong> (a fixed-length list of floats) comes out.
        </p>
        <Definition term="Embedding" aka="vector embedding, dense vector">
          A fixed-length numerical representation of a piece of text, e.g. <code>[0.0, 0.6, 0.2, 1.9, …]</code>. Texts with
          similar meaning produce vectors that sit close together.
        </Definition>
        <ul>
          <li>Individual dimensions aren’t human-readable; only the <strong>relationships between vectors</strong> matter.</li>
          <li>
            “Astronauts stranded on Mars” and “a space survival drama” share almost no words but land close together.
          </li>
        </ul>
      </Section>

      <Section title="Why embeddings exist" eyebrow="The problem">
        <p>
          Keyword matching compares spelling, so <em>“cheap flights”</em> and <em>“low-cost airfare”</em> look unrelated.
          Applications need to compare <strong>meaning</strong>: recommend similar items, find the passage that answers a
          question in different words, group tickets by topic. Embeddings map text into a space where distance = difference
          in meaning. Any RAG application starts by embedding your documents.
        </p>
      </Section>

      <Section title="How it works: a movie recommender" eyebrow="Mental model">
        <Mermaid
          caption="Embed the catalogue once, embed the new item with the same model, return the closest vectors."
          chart={`
            flowchart TD
              A["🎬 1,000 movie<br/>descriptions"] -->|embedding model| B["1,000 stored vectors"]
              C["🆕 New movie"] -->|same model| D["Query vector"]
              B --> E{"Compare<br/>similarity"}
              D --> E
              E --> F["Closest vectors"]
              F --> G["✅ Recommend those movies"]
          `}
        />
        <VectorSpace />
        <Callout variant="clarify" title="Measuring closeness">
          <p>
            The usual metric is <strong>cosine similarity</strong> — the angle between vectors: 1 = same direction (very
            similar), 0 = unrelated. Euclidean distance and dot product are also used. OpenAI embeddings are normalised to
            length 1, so cosine similarity and dot product give the same ranking.
          </p>
        </Callout>
        <CodeBlock
          filename="similarity.py"
          caption="Cosine similarity on vectors from any LangChain embedding model."
          code={`
            import numpy as np

            def cosine_similarity(a, b):
                a, b = np.array(a), np.array(b)
                return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

            query = embeddings.embed_query("a space survival drama")
            movie = embeddings.embed_query("astronaut stranded on Mars grows potatoes")

            print(cosine_similarity(query, movie))  # close to 1 → similar meaning
          `}
        />
      </Section>

      <Section title="Embeddings in LangChain" eyebrow="Hands-on">
        <p>Every provider shares one interface with two methods:</p>
        <DataTable
          columns={['Method', 'Input', 'Output', 'Use']}
          rows={[
            [<code>embed_query(text)</code>, 'One string', 'list[float]', 'A user’s question or search term'],
            [<code>embed_documents(texts)</code>, 'List of strings', 'list[list[float]]', 'A corpus to store and search'],
          ]}
        />

        <SubSection title="Paid: OpenAI embeddings">
          <p>
            <code>langchain_openai</code> provides <code>OpenAIEmbeddings</code>. Models: <code>text-embedding-3-large</code>{' '}
            (most capable), <code>text-embedding-3-small</code>, legacy <code>text-embedding-ada-002</code>.
          </p>
          <CodeBlock
            filename="embeddingmodels/embeddings.py"
            highlight={[4, 6, 7, 8, 9, 17]}
            code={`
              from langchain_openai import OpenAIEmbeddings
              from dotenv import load_dotenv

              load_dotenv()

              embeddings = OpenAIEmbeddings(
                  model = 'text-embedding-3-large',
                  dimensions=64
              )

              texts = [
                  "Hello this is Akarsh Vyas",
                  "Hello your name is YouTube",
                  "And you all are very beautiful"
              ]

              vector = embeddings.embed_documents(texts)

              print(vector)
            `}
          />
          <ul>
            <li>Output: three lists of 64 floats, one per sentence.</li>
            <li>
              A validation error on the first run means <code>OPENAI_API_KEY</code> wasn’t loaded — call{' '}
              <code>load_dotenv()</code> before creating the model.
            </li>
            <li>
              <code>dimensions</code> sets vector length. Default for <code>-3-large</code> is <strong>3,072</strong>; more
              dimensions = finer meaning but more storage and slower search.
            </li>
            <li>
              No fixed minimum: <code>text-embedding-3</code> vectors can be shortened to any size. <code>ada-002</code> doesn’t
              support <code>dimensions</code>.
            </li>
            <li>
              Price: <strong>$0.13 per million tokens</strong> for <code>-3-large</code> — far cheaper than chat completions.
            </li>
          </ul>
        </SubSection>

        <SubSection title="Free: Hugging Face embeddings (local)">
          <p>
            <code>sentence-transformers/all-MiniLM-L6-v2</code> is a small semantic-search model, downloaded once and run
            locally — no API key, no per-token cost.
          </p>
          <CodeBlock
            filename="embeddingmodels/huggingface_embedding.py"
            highlight={[3, 4, 5]}
            code={`
              from langchain_huggingface import HuggingFaceEmbeddings

              embedding = HuggingFaceEmbeddings(
                  model_name = "sentence-transformers/all-MiniLM-L6-v2"
              )
              texts = [
                  "Hello this is Akarsh Vyas",
                  "Hello your name is YouTube",
                  "And you all are very beautiful"
              ]

              vector = embedding.embed_documents(texts)

              print(vector)
            `}
          />
          <Terminal
            caption="The model needs the sentence-transformers library."
            code={`
              $ uv pip install sentence-transformers
              $ python embeddingmodels/huggingface_embedding.py
            `}
          />
          <ul>
            <li>Output size is <strong>fixed at 384 dimensions</strong> (per the model card).</li>
            <li>
              Check “Files and versions” before downloading: the repo total (~977 MB) counts every format; the PyTorch weights
              are ~90 MB.
            </li>
          </ul>
        </SubSection>
      </Section>

      <Section title="OpenAI vs Hugging Face" eyebrow="Comparison">
        <DataTable
          columns={['', 'OpenAI text-embedding-3-large', 'HF all-MiniLM-L6-v2']}
          rows={[
            ['Runs on', 'OpenAI’s servers (API)', 'Your machine'],
            ['Cost', '$0.13 / 1M tokens', 'Free'],
            ['Needs', 'OPENAI_API_KEY in .env', 'sentence-transformers'],
            ['Dimensions', 'Up to 3,072, adjustable', 'Fixed at 384'],
            ['Privacy', 'Text sent to a third party', 'Stays local, works offline'],
            ['Best for', 'Highest quality, no local compute', 'Prototyping, privacy, offline'],
          ]}
        />
        <Callout variant="important" title="Never mix models">
          <p>
            Vectors from different models live in different spaces, even at the same dimension. Embed documents and queries
            with the <strong>same model</strong>, or similarity scores are meaningless.
          </p>
        </Callout>
      </Section>

      <Section title="Where embeddings are used" eyebrow="Applications">
        <CardGrid
          columns={3}
          items={[
            { icon: Film, tone: 'violet', title: 'Recommendations', text: 'Suggest items similar to what a user liked.' },
            { icon: Search, tone: 'blue', title: 'Semantic search', text: '“laptop won’t turn on” matches “device fails to boot”.' },
            { icon: Database, tone: 'teal', title: 'RAG', text: 'Retrieve relevant document chunks as LLM context.' },
            { icon: GitCompareArrows, tone: 'amber', title: 'Deduplication', text: 'Find near-duplicates worded differently.' },
            { icon: Network, tone: 'green', title: 'Clustering', text: 'Group text by topic without labels.' },
            { icon: ScanSearch, tone: 'rose', title: 'Classification', text: 'Vectors as features for spam or sentiment models.' },
          ]}
        />
        <Flow
          caption="Embeddings in a RAG pipeline."
          steps={[
            { title: 'Documents', text: 'Split into chunks', icon: FileText, tone: 'neutral' },
            { title: 'Embed & store', text: 'embed_documents → vector store', icon: Database, tone: 'blue' },
            { title: 'Embed question', text: 'embed_query', icon: MessageSquareText, tone: 'violet' },
            { title: 'Retrieve + generate', text: 'Closest chunks → LLM', icon: Sparkles, tone: 'green' },
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'An embedding is a fixed-length vector capturing meaning; similar texts produce nearby vectors.',
          'Similarity search: embed the data once, embed each query with the same model, return the closest vectors (usually by cosine similarity).',
          <><code>embed_query</code> takes one string; <code>embed_documents</code> takes a list.</>,
          <><code>text-embedding-3-large</code>: paid, up to 3,072 dims, adjustable via <code>dimensions=</code>; needs <code>load_dotenv()</code>.</>,
          <><code>all-MiniLM-L6-v2</code> via <code>HuggingFaceEmbeddings</code>: free, local, 384 dims; install <code>sentence-transformers</code>.</>,
        ]}
      />

      <References
        items={[
          {
            title: 'embeddingmodels/ — course source code',
            source: 'GitHub · AkarshVyas/GenAI-Youtube-1',
            url: 'https://github.com/AkarshVyas/GenAI-Youtube-1/tree/main/embeddingmodels',
            description: 'The OpenAI and Hugging Face embedding scripts.',
            kind: 'code',
          },
          {
            title: 'Vector embeddings guide',
            source: 'OpenAI Platform docs',
            url: 'https://platform.openai.com/docs/guides/embeddings',
            description: 'OpenAI’s embedding models, use cases, and how distances relate to similarity.',
            kind: 'docs',
          },
          {
            title: 'New embedding models and API updates',
            source: 'OpenAI blog',
            url: 'https://openai.com/index/new-embedding-models-and-api-updates/',
            description: 'text-embedding-3-small/large and shortening embeddings with the dimensions parameter.',
            kind: 'article',
          },
          {
            title: 'Embedding model integrations',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/integrations/text_embedding',
            description: 'The shared embedding interface (embed_query / embed_documents) and supported providers.',
            kind: 'docs',
          },
          {
            title: 'sentence-transformers/all-MiniLM-L6-v2',
            source: 'Hugging Face model card',
            url: 'https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2',
            description: 'Maps sentences to a 384-dimensional dense vector space.',
            kind: 'docs',
          },
          {
            title: 'Sentence Transformers documentation',
            source: 'SBERT.net',
            url: 'https://www.sbert.net/',
            description: 'The library behind the local model, with guides on semantic search and similarity.',
            kind: 'docs',
          },
        ]}
      />
    </>
  )
}
