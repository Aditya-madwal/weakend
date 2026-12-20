import { FileJson, MessageSquareText, ClipboardList, BookOpen, Cpu, UserCheck } from 'lucide-react'
import {
  Lead,
  Section,
  Callout,
  CodeBlock,
  Terminal,
  Mermaid,
  Flow,
  DataTable,
  Compare,
  Definition,
  KeyTakeaways,
  References,
} from '@/components/notes'

export default function StructuredOutput() {
  return (
    <>
      <Lead>
        <strong>Structured output</strong> makes the model answer in a fixed, machine-readable shape (JSON matching a
        schema) so code can validate, store and pass it on. The recipe: a Pydantic <em>schema</em>, an output{' '}
        <em>parser</em>, and a template that injects the parser’s <em>format instructions</em>.
      </Lead>

      <Section title="Why structured output" eyebrow="Introduction">
        <Definition term="Structured output" aka="machine-readable output">
          An AI response in a <strong>fixed, machine-readable format</strong> (here JSON) whose keys and types are defined
          in advance, instead of natural language.
        </Definition>
        <p>
          LLMs now run <strong>inside systems</strong>, not just chat windows. Downstream code needs data it can store,
          search, filter, analyse, export and send to APIs, which is impossible with raw paragraphs.
        </p>
        <Compare
          items={[
            {
              title: 'Human-friendly',
              tone: 'amber',
              icon: MessageSquareText,
              points: [
                '“Interstellar was released in 2014 and directed by Christopher Nolan.”',
                'Code must guess where the year is',
                'Phrasing varies per answer',
              ],
            },
            {
              title: 'Machine-friendly',
              tone: 'blue',
              icon: FileJson,
              points: [
                '{"title": "Interstellar", "year": 2014, "director": "Christopher Nolan"}',
                'Every value has a named key and predictable type',
                'Loads straight into SQL / MongoDB',
              ],
            },
          ]}
        />
        <Mermaid
          caption="The LLM is one component; everything downstream expects JSON. One stray “Sure! Here’s the info…” breaks it."
          chart={`
            flowchart LR
              A["🤖 LLM"] -->|generates| B["{ } JSON"]
              B --> C["JSON parser"]
              C --> D["Backend"]
              D -->|builds| E["API"]
              E -->|consumed by| F["🖥️ Frontend"]
              D -->|stores| G[("MongoDB / SQL")]
          `}
        />
      </Section>

      <Section title="Step 1: a Pydantic schema" eyebrow="The form">
        <Callout variant="analogy">
          <p>
            A school admission form fixes what goes where: age goes in the age box as a number, name can’t be empty, email
            is optional. A schema is that form, for the AI.
          </p>
        </Callout>
        <p>
          A class becomes a schema by inheriting from <code>BaseModel</code>; type hints are the rules.{' '}
          <code>List</code> and <code>Optional</code> come from <code>typing</code>.
        </p>
        <CodeBlock
          filename="CineSage/core.py (schema)"
          highlight={[4]}
          code={`
            from pydantic import BaseModel
            from typing import List, Optional

            class Movie(BaseModel):
                title: str
                release_year : Optional[int]
                genre: List[str]
                director: Optional[str]
                cast: List[str]
                rating: Optional[float]
                summary: str
          `}
        />
        <ul>
          <li><code>Optional[…]</code>: the paragraph may not mention it (year, director, rating).</li>
          <li><code>List[str]</code>: multiple values (a film can be comedy + drama; many cast members).</li>
          <li><code>rating</code> is <code>float</code> because ratings have decimals.</li>
        </ul>
        <Callout variant="clarify">
          <p>
            In Pydantic v2, <code>Optional[int]</code> with no default means “required, but may be <code>null</code>”; the
            key must still be present. To allow omitting it, add a default: <code>release_year: Optional[int] = None</code>.
            Films with co-directors would need <code>List[str]</code> for <code>director</code>.
          </p>
        </Callout>
      </Section>

      <Section title="Step 2: the parser" eyebrow="The checker">
        <p>
          The output parser checks the model’s answer against the schema, like a teacher checking filled-in forms.
        </p>
        <CodeBlock
          code={`
            from langchain_core.output_parsers import PydanticOutputParser

            parser = PydanticOutputParser(pydantic_object=Movie)
          `}
        />
        <DataTable
          columns={['Method', 'When', 'What it does']}
          rows={[
            [<code>parser.get_format_instructions()</code>, 'Before the call', 'Text describing the JSON schema, inserted into the prompt.'],
            [<code>parser.parse(text)</code>, 'After the call', 'Validates the model’s JSON text and returns a Movie object, or raises.'],
          ]}
        />
      </Section>

      <Section title="Step 3: format instructions in the template" eyebrow="The prompt">
        <p>
          Hand-written format rules are no longer needed. The template gets two placeholders,{' '}
          <code>{'{format_instructions}'}</code> and <code>{'{paragraph}'}</code>, filled in the same <code>invoke</code>{' '}
          dict.
        </p>
        <CodeBlock
          highlight={[4, 6, 12]}
          code={`
            prompt = ChatPromptTemplate.from_messages([
                ('system',"""
            Extract movie information from the paragraph
                 {format_instructions}
            """),
            ("human","{paragraph}")
            ]
            )

            final_prompt = prompt.invoke(
                {"paragraph" : para,
                 'format_instructions': parser.get_format_instructions()
                 }
            )
          `}
        />
        <CodeBlock
          language="text"
          caption="Illustrative and abbreviated: what get_format_instructions() returns for Movie."
          code={`
            The output should be formatted as a JSON instance that conforms to the JSON schema below.
            ...
            Here is the output schema:
            \`\`\`
            {"properties": {"title": {"title": "Title", "type": "string"},
                            "release_year": {"anyOf": [{"type": "integer"}, {"type": "null"}], "title": "Release Year"},
                            ...
             "required": ["title", "release_year", "genre", "director", "cast", "rating", "summary"]}
            \`\`\`
          `}
        />
        <Callout variant="insight" title="It’s still just a prompt">
          <p>
            Format instructions are text: the model usually follows them, but nothing forces it to. That’s why{' '}
            <code>parse()</code> validates afterwards. (Braces in injected values don’t clash with the template; values
            passed through <code>invoke</code> aren’t re-read as placeholders.)
          </p>
        </Callout>
      </Section>

      <Section title="End-to-end flow and result" eyebrow="How it works">
        <Flow
          steps={[
            { title: 'Schema', text: 'class Movie(BaseModel)', icon: ClipboardList, tone: 'violet' },
            { title: 'Instructions', text: 'get_format_instructions() into the prompt', icon: BookOpen, tone: 'amber' },
            { title: 'Model', text: 'JSON as text in response.content', icon: Cpu, tone: 'blue' },
            { title: 'Validate', text: 'parser.parse(...) → typed Movie', icon: UserCheck, tone: 'green' },
          ]}
        />
        <CodeBlock
          language="json"
          caption="Model output for a 3 Idiots paragraph (summary illustrative)."
          code={`
            {
              "title": "3 Idiots",
              "release_year": 2009,
              "genre": ["Comedy", "Drama"],
              "director": "Rajkumar Hirani",
              "cast": ["Aamir Khan", "R. Madhavan", "Sharman Joshi", "Kareena Kapoor", "Boman Irani"],
              "rating": 8.4,
              "summary": "Two friends search for their long-lost college companion, whose unconventional approach to learning changed their lives."
            }
          `}
        />
        <p>
          The raw reply is a JSON <em>string</em>; <code>parser.parse(response.content)</code> turns it into a{' '}
          <code>Movie</code> with real types (<code>title: str</code>, <code>release_year: int</code>,{' '}
          <code>genre: list</code>), ready for a database.
        </p>
      </Section>

      <Section title="Final code" eyebrow="Code">
        <CodeBlock
          filename="CineSage/core.py"
          highlight={[3, 5, 15, 26, 29, 30, 31, 32, 33, 34, 35, 36, 42, 43, 44, 45, 46, 49]}
          caption="Exactly as in the repo."
          code={`
            from dotenv import load_dotenv
            from langchain_core.prompts import ChatPromptTemplate
            from pydantic import BaseModel
            from typing import List,Optional
            from langchain_core.output_parsers import PydanticOutputParser

            load_dotenv()
            from langchain_mistralai import ChatMistralAI


            model = ChatMistralAI(model = 'mistral-small-2506')



            class Movie(BaseModel):
                title: str
                release_year : Optional[int]
                genre: List[str]
                director: Optional[str]
                cast: List[str]
                rating: Optional[float]
                summary: str



            parser = PydanticOutputParser(pydantic_object=Movie)


            prompt = ChatPromptTemplate.from_messages([
                ('system',"""
            Extract movie information from the paragraph
                 {format_instructions}
            """),
            ("human","{paragraph}")
            ]
            )



            para = input("Give your paragraph : ")

            final_prompt = prompt.invoke(
                {"paragraph" : para,
                 'format_instructions': parser.get_format_instructions()
                 }
            )

            response = model.invoke(final_prompt)
            movie_data = parser.parse(response.content)

            print(movie_data)
          `}
        />
        <p>
          The Streamlit version (<code>UICore.py</code>) runs the same steps on button click, shows{' '}
          <strong>Raw Model Output</strong> (<code>st.code(response.content)</code>) and <strong>Structured Output</strong>{' '}
          (<code>st.json(...)</code>), wraps parsing in <code>try/except</code>, and caches the model with{' '}
          <code>@st.cache_resource</code> so reruns don’t rebuild the client.
        </p>
        <Terminal
          code={`
            $ streamlit run CineSage/UICore.py
            # paste a movie paragraph and click "Extract Data"
          `}
        />
        <Callout variant="warning" title="Common errors">
          <ul>
            <li>
              <code>ValueError</code> about an unsupported template format: the <code>from_messages</code> tuples aren’t
              wrapped in a <strong>list</strong>.
            </li>
            <li>
              <code>.dict()</code> is deprecated in Pydantic v2: use <code>model_dump()</code> (and{' '}
              <code>model_dump_json()</code> instead of <code>.json()</code>).
            </li>
            <li>Parsing fails if the model adds prose around the JSON; catch the exception and report it.</li>
          </ul>
        </Callout>
      </Section>

      <Section title="Native alternative and chaining" eyebrow="Modern LangChain">
        <p>
          Most chat models (Mistral included) support <strong>native structured output</strong> via tool calling or JSON
          mode. <code>model.with_structured_output(Schema)</code> needs no format instructions and no parse step.
        </p>
        <CodeBlock
          caption="invoke returns a Movie instance directly."
          code={`
            prompt = ChatPromptTemplate.from_messages([
                ("system", "Extract movie information from the paragraph."),
                ("human", "{paragraph}"),
            ])

            structured_model = model.with_structured_output(Movie)

            movie_data = structured_model.invoke(prompt.invoke({"paragraph": para}))
            print(movie_data.title, movie_data.release_year)
          `}
        />
        <DataTable
          columns={['', 'PydanticOutputParser', 'with_structured_output()']}
          rows={[
            ['Enforcement', 'Prompt instructions + validation after', 'Provider’s tool calling / JSON mode'],
            ['Works with', 'Any LLM', 'Models that support structured output'],
            ['Prompt changes', <>Needs <code>{'{format_instructions}'}</code></>, 'None'],
            ['Steps', 'Schema → parser → instructions → invoke → parse', 'Schema → with_structured_output → invoke'],
          ]}
        />
        <p>Prompt, model and parser are all runnables, so the parser pipeline can be piped (LCEL):</p>
        <CodeBlock
          code={`
            chain = prompt | model | parser

            movie_data = chain.invoke({
                "paragraph": para,
                "format_instructions": parser.get_format_instructions(),
            })
          `}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Structured output = a fixed, machine-readable format (JSON) instead of prose, because LLMs run inside systems.',
          <>A Pydantic <code>BaseModel</code> is the schema: field names + types, <code>Optional</code> for nullable, <code>List</code> for many values.</>,
          <><code>PydanticOutputParser</code>: <code>get_format_instructions()</code> before the call, <code>parse()</code> after.</>,
          <>Inject instructions via a <code>{'{format_instructions}'}</code> placeholder in the same <code>invoke</code> dict as <code>{'{paragraph}'}</code>.</>,
          <>Use <code>model_dump()</code> not <code>.dict()</code> in Pydantic v2; <code>with_structured_output()</code> is the native alternative.</>,
        ]}
      />

      <References
        items={[
          {
            title: 'CineSage/ — course source code',
            source: 'GitHub · AkarshVyas/GenAI-Youtube-1',
            url: 'https://github.com/AkarshVyas/GenAI-Youtube-1/tree/main/CineSage',
            description: 'core.py and UICore.py for this project.',
            kind: 'code',
          },
          {
            title: 'PydanticOutputParser',
            source: 'LangChain reference (langchain_core)',
            url: 'https://reference.langchain.com/python/langchain-core/output_parsers/pydantic/PydanticOutputParser',
            description: 'API reference: pydantic_object, get_format_instructions and parse.',
            kind: 'docs',
          },
          {
            title: 'Models: structured output',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/models',
            description: 'Chat model guide, including with_structured_output() for native schema-constrained responses.',
            kind: 'docs',
          },
          {
            title: 'Models',
            source: 'Pydantic docs',
            url: 'https://pydantic.dev/docs/validation/latest/concepts/models/',
            description: 'How BaseModel, type hints, validation and model_dump work.',
            kind: 'docs',
          },
          {
            title: 'Migration guide (v1 → v2)',
            source: 'Pydantic docs',
            url: 'https://pydantic.dev/docs/validation/latest/get-started/migration/',
            description: 'Renamed methods such as .dict() → model_dump(), and Optional fields without defaults.',
            kind: 'docs',
          },
          {
            title: 'st.json',
            source: 'Streamlit docs',
            url: 'https://docs.streamlit.io/develop/api-reference/data/st.json',
            description: 'The Streamlit element used to display the structured Movie output.',
            kind: 'docs',
          },
        ]}
      />
    </>
  )
}
