import { ClipboardPaste, LayoutTemplate, MessageSquareText, Variable, Bot } from 'lucide-react'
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

export default function PromptTemplates() {
  return (
    <>
      <Lead>
        A <strong>prompt template</strong> is a prompt written once with named blanks such as <code>{'{paragraph}'}</code>;
        at run time you fill only the blanks. Any app that does one job repeatedly should use one.
      </Lead>

      <Section title="Running example: CineSage" eyebrow="Introduction">
        <p>
          CineSage is a project that turns long, messy movie paragraphs (press releases, blogs, review summaries) into
          structured metadata for streaming platforms. The tool should:
        </p>
        <ol>
          <li>take a raw movie paragraph,</li>
          <li>extract structured information,</li>
          <li>write a short summary,</li>
          <li>return the result as <strong>JSON</strong>,</li>
          <li>store it in a database.</li>
        </ol>
        <Mermaid
          caption="Steps 1–3 use prompt templates (this topic); steps 4–5 need structured output (next topic)."
          chart={`
            flowchart LR
              A["📰 Raw movie paragraph"] --> B
              subgraph PT["Prompt templates · steps 1–3"]
                B["LLM + template<br/>extract info + short summary"]
              end
              subgraph SO["Structured output · steps 4–5"]
                C["JSON object"] --> D[("Database<br/>MongoDB / SQL")]
              end
              B --> C
          `}
        />
        <p>
          Stack: a <code>core.py</code> for logic, Streamlit for the UI, and <code>ChatMistralAI</code> (free tier; OpenAI or
          Gemini work the same way through LangChain).
        </p>
      </Section>

      <Section title="Why templates exist" eyebrow="Motivation">
        <p>
          The naïve approach pastes the paragraph plus a hand-typed instruction into every call. It works, but an app that
          extracts movie data 100 times a day can’t retype the instruction each time.
        </p>
        <CodeBlock
          caption="Naïve call: data and instruction typed straight into invoke."
          code={`
            response = model.invoke("""
            Interstellar is a 2014 epic science fiction film directed by Christopher Nolan ...
            (the whole paragraph pasted here)

            Can you please extract the summary and information of the movie?
            """)
            print(response.content)
          `}
        />
        <Compare
          items={[
            {
              title: 'Paste and instruct every call',
              tone: 'rose',
              icon: ClipboardPaste,
              points: [
                'Instruction retyped on every request',
                'Wording drifts, so output drifts',
                'Data and instructions tangled in one string',
              ],
            },
            {
              title: 'Prompt template',
              tone: 'green',
              icon: LayoutTemplate,
              points: [
                'Instructions written and tuned once',
                'Only the variable part (the paragraph) changes',
                'A UI just collects input and fills the slot',
              ],
            },
          ]}
        />
      </Section>

      <Section title="What a prompt template is" eyebrow="Concept">
        <Definition term="Prompt template" aka="reusable prompt">
          A prompt written in advance with named <strong>placeholders</strong> in curly braces. At run time you pass values
          for the placeholders and get back a complete prompt ready for the model.
        </Definition>
        <Flow
          caption="Template + variables → filled prompt → model."
          steps={[
            { title: 'Template', text: 'Fixed instructions with a {paragraph} slot', icon: LayoutTemplate, tone: 'violet' },
            { title: 'Variables', text: '{"paragraph": user_text}, new each call', icon: Variable, tone: 'amber' },
            { title: 'Filled prompt', text: 'prompt.invoke(...) → system + human messages', icon: MessageSquareText, tone: 'blue' },
            { title: 'Model', text: 'model.invoke(final_prompt) → answer', icon: Bot, tone: 'green' },
          ]}
        />
        <Callout variant="analogy">
          <p>
            ChatGPT and Gemini run hidden pre-written system prompts that shape every answer. A prompt template is you
            preparing that hidden part in advance for your own app.
          </p>
        </Callout>
      </Section>

      <Section title="PromptTemplate vs ChatPromptTemplate" eyebrow="LangChain API">
        <p>
          Both live in <code>langchain_core.prompts</code> and use f-string placeholders by default (jinja2 and mustache are
          also supported). Chat models like <code>ChatMistralAI</code> take a <code>ChatPromptTemplate</code>.
        </p>
        <DataTable
          columns={['', 'PromptTemplate', 'ChatPromptTemplate']}
          rows={[
            ['Built for', 'Plain text-completion LLMs', 'Chat models (ChatMistralAI, ChatOpenAI…)'],
            ['Constructor', <code>from_template("…")</code>, <code>from_messages([...])</code>],
            ['Input', 'One string with placeholders', 'List of (role, text) tuples'],
            ['Roles', 'None', 'system, human, ai'],
            ['invoke() returns', <code>StringPromptValue</code>, <code>ChatPromptValue</code>],
          ]}
        />
        <CodeBlock
          code={`
            from langchain_core.prompts import PromptTemplate, ChatPromptTemplate

            # Plain LLM: one string
            text_prompt = PromptTemplate.from_template(
                "Summarise this movie paragraph: {paragraph}"
            )

            # Chat model: a LIST of (role, text) tuples
            chat_prompt = ChatPromptTemplate.from_messages([
                ("system", "You are a movie information extraction assistant."),
                ("human", "Extract information from this paragraph: {paragraph}"),
            ])
          `}
        />
        <Callout variant="clarify">
          <p>
            Role strings are lowercase: <code>"system"</code>, <code>"human"</code> (or <code>"user"</code>),{' '}
            <code>"ai"</code> (or <code>"assistant"</code>). With roles inside the template, <code>SystemMessage</code> /{' '}
            <code>HumanMessage</code> objects are no longer needed.
          </p>
        </Callout>
      </Section>

      <Section title="The CineSage template" eyebrow="Code">
        <p>
          Drafting the system prompt with an AI assistant works well: describe the task, paste a sample paragraph, list the
          fields you want.
        </p>
        <CodeBlock
          filename="CineSage/core.py (prompt-template stage)"
          highlight={[2, 8, 13, 14, 18]}
          caption="System text abbreviated. Triple quotes let messages span lines."
          code={`
            from dotenv import load_dotenv
            from langchain_core.prompts import ChatPromptTemplate
            load_dotenv()
            from langchain_mistralai import ChatMistralAI

            model = ChatMistralAI(model = 'mistral-small-2506')

            prompt = ChatPromptTemplate.from_messages([
                ("system", """You are a professional movie information extraction assistant.
            Rules: no explanation, no extra commentary, follow the exact format,
            write null if information is missing, keep summary short, do not guess.
            Output format: Movie Title, Release Year, Genre, Director, Main Cast, ... Short Summary"""),
                ("human", """Extract information from this paragraph:
            {paragraph}"""),
            ])

            para = input("Give your paragraph : ")
            final_prompt = prompt.invoke({"paragraph": para})
            response = model.invoke(final_prompt)
            print(response.content)
          `}
        />
        <ul>
          <li>
            <code>prompt.invoke({'{…}'})</code> takes a dict mapping every placeholder name to a value; a template can hold
            many placeholders.
          </li>
          <li>
            It returns a <code>ChatPromptValue</code> (a list of filled messages), not a string. Chat models accept it
            directly; inspect it with <code>final_prompt.to_messages()</code>.
          </li>
          <li>
            Anything you can <code>invoke</code> (template, model, parser) is a <strong>runnable</strong>; runnables can be
            chained.
          </li>
        </ul>
        <Callout variant="warning" title="Common errors">
          <ul>
            <li>
              <strong>Tuples not wrapped in a list.</strong> <code>from_messages(messages, template_format=…)</code> then
              treats the second tuple as <code>template_format</code> and raises a confusing <code>ValueError</code> about
              an unsupported template format. Fix: <code>from_messages([ … ])</code>.
            </li>
            <li>
              <strong>Literal braces in template text.</strong> Every <code>{'{…}'}</code> is a placeholder; write literal
              braces (e.g. example JSON) as <code>{'{{ }}'}</code>. Values passed through <code>invoke</code> need no
              escaping.
            </li>
          </ul>
        </Callout>
      </Section>

      <Section title="Streamlit UI and prompt tips" eyebrow="Practice">
        <Terminal
          code={`
            $ streamlit run CineSage/UICore.py
            # text area for the paragraph + "Extract Information" button
          `}
        />
        <ul>
          <li><strong>Scope AI requests:</strong> “don’t add any other features” stops generated code from growing extras.</li>
          <li><strong>Spell out the format:</strong> list the exact fields, in order, so every answer has the same shape.</li>
          <li><strong>Forbid guessing:</strong> “write null if missing” and “do not guess unknown facts”.</li>
          <li><strong>Check the docs:</strong> for chat models, use <code>ChatPromptTemplate</code>, not <code>PromptTemplate</code>.</li>
        </ul>
        <p>
          Templates make extraction repeatable, but the answer is still <strong>free text</strong>, useless to a database.
          Structured output (next topic) adds a fixed, validated JSON shape on top of the same template.
        </p>
      </Section>

      <KeyTakeaways
        items={[
          'An app that does one job should use a prompt template instead of retyping instructions per call.',
          <>A template is a reusable prompt with named placeholders like <code>{'{paragraph}'}</code>, filled at run time.</>,
          <><code>PromptTemplate.from_template</code> for plain LLMs; <code>ChatPromptTemplate.from_messages</code> for chat models.</>,
          <>Chat-template roles are <code>(role, text)</code> tuples, and they must be wrapped in a <strong>list</strong>.</>,
          <><code>prompt.invoke(dict)</code> returns a prompt value you pass to <code>model.invoke</code>; anything invokable is a runnable.</>,
        ]}
      />

      <References
        items={[
          {
            title: 'CineSage/ — course source code',
            source: 'GitHub · AkarshVyas/GenAI-Youtube-1',
            url: 'https://github.com/AkarshVyas/GenAI-Youtube-1/tree/main/CineSage',
            description: 'core.py and UICore.py (final, structured-output versions of this project).',
            kind: 'code',
          },
          {
            title: 'ChatPromptTemplate',
            source: 'LangChain reference (langchain_core)',
            url: 'https://reference.langchain.com/python/langchain-core/prompts/chat/ChatPromptTemplate',
            description: 'API reference for from_messages, role tuples, placeholders and invoke.',
            kind: 'docs',
          },
          {
            title: 'PromptTemplate',
            source: 'LangChain reference (langchain_core)',
            url: 'https://reference.langchain.com/python/langchain-core/prompts/prompt/PromptTemplate',
            description: 'String template for plain LLMs: from_template and f-string / jinja2 / mustache formats.',
            kind: 'docs',
          },
          {
            title: 'ChatPromptValue',
            source: 'LangChain reference (langchain_core)',
            url: 'https://reference.langchain.com/python/langchain-core/prompt_values/ChatPromptValue',
            description: 'What a chat template’s invoke() returns: a wrapper around the filled list of messages.',
            kind: 'docs',
          },
          {
            title: 'ChatMistralAI integration',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/integrations/chat/mistralai',
            description: 'Setup and usage of the Mistral chat model used in CineSage.',
            kind: 'docs',
          },
        ]}
      />
    </>
  )
}
