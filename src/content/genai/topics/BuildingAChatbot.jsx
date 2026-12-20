import { Bot, User, Settings2, Scissors, Layers, ListX, Tags, Gauge, Coins, Timer } from 'lucide-react'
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

export default function BuildingAChatbot() {
  return (
    <>
      <Lead>
        A chatbot is <code>model.invoke</code> in a loop. Because the model remembers nothing between calls, the application
        must store the conversation and send it back on every turn.
      </Lead>

      <Section title="Step 1: the conversation loop" eyebrow="Building it">
        <ul>
          <li>Read the prompt from the user: <code>input("You : ")</code>.</li>
          <li>Wrap input → invoke → print in <code>while True</code>.</li>
          <li>Exit on <code>"0"</code> with <code>break</code>; print the welcome banner once, above the loop.</li>
        </ul>
        <CodeBlock
          filename="chatmodels/chatbot.py (first version)"
          highlight={[9, 10, 11, 12, 13, 14, 15]}
          caption="Each turn sends only the latest prompt."
          code={`
            from dotenv import load_dotenv

            load_dotenv()

            from langchain_mistralai import ChatMistralAI

            model = ChatMistralAI(model = "mistral-small-2506")

            print("----------------- welcome type 0 to exit the application-----------------")
            while True:
                prompt = input("You : ")
                if prompt == "0":
                    break
                response = model.invoke(prompt)
                print("Bot :", response.content)
          `}
        />
        <p>
          <code>mistral-small-2506</code> via <code>ChatMistralAI</code> is free to use. All LangChain chat models share one
          interface, so <code>ChatOpenAI</code> or any other model drops in unchanged.
        </p>
      </Section>

      <Section title="Why it forgets: LLM APIs are stateless" eyebrow="The problem">
        <DataTable
          columns={['You', 'Bot']}
          rows={[
            ['what is your name?', 'I don’t have a name.'],
            ['From now your name is King.', 'Understood! From now on you can call me King…'],
            [<strong>what is your name?</strong>, <strong>I don’t have a name.</strong>],
          ]}
          caption="Without stored history (replies paraphrased)."
        />
        <p>
          On the last turn, <code>model.invoke(prompt)</code> receives one string: “what is your name?”. The earlier turns were
          never sent, so “King” doesn’t exist for the model.
        </p>
        <Callout variant="clarify" title="Statelessness">
          <p>
            A chat-model API keeps no memory of previous requests; each call uses only its own input. The “memory” in ChatGPT
            or Claude is the application re-sending the whole conversation with every message.
          </p>
        </Callout>
        <Definition term="Chat history" aka="conversation memory, context">
          The list of previous messages, stored by the application and passed to the model on each call.
        </Definition>
      </Section>

      <Section title="Step 2: keep a history list" eyebrow="First fix">
        <p>
          Append every prompt and every reply to a list, and pass the <strong>whole list</strong> to <code>invoke</code>{' '}
          (it accepts a list of messages).
        </p>
        <CodeBlock
          filename="chatmodels/chatbot.py (plain-list version)"
          highlight={[1, 5, 8, 9]}
          code={`
            messages = []
            print("----------------- welcome type 0 to exit the application-----------------")
            while True:
                prompt = input("You : ")
                messages.append(prompt)
                if prompt == "0":
                    break
                response = model.invoke(messages)
                messages.append(response.content)
                print("Bot :", response.content)
            print(messages)
          `}
        />
        <p>
          Now “what is your name?” after the naming returns <em>“…you have bestowed upon me the noble title of King.”</em>
        </p>
        <Mermaid
          caption="The list grows every turn and is re-sent in full on every call."
          chart={`
            sequenceDiagram
              participant U as You
              participant L as messages list
              participant M as Model
              U->>L: append "hello"
              L->>M: invoke(["hello"])
              M-->>L: append reply 1
              U->>L: append "your name is King"
              L->>M: invoke(["hello", reply 1, "your name is King"])
              M-->>L: append reply 2
              U->>L: append "what is your name?"
              L->>M: invoke([... 4 earlier items, "what is your name?"])
              M-->>U: "...the noble title of King"
          `}
        />

        <SubSection title="Problems with a plain list">
          <ul>
            <li>
              <strong>No roles.</strong> Raw strings don’t say who wrote what, and there’s nowhere to put behaviour rules.
              LangChain converts bare strings to <em>human</em> messages, so the bot’s own replies are sent back as if the user
              wrote them.
            </li>
            <li>
              <strong>Unbounded growth.</strong> Two items per turn, nothing removed, everything re-sent:
            </li>
          </ul>
          <CardGrid
            columns={3}
            items={[
              { icon: Gauge, tone: 'rose', title: 'Context limit', text: 'Eventually exceeds the model’s maximum input tokens.' },
              { icon: Coins, tone: 'amber', title: 'Rising cost', text: 'Input tokens are billed; each turn costs more.' },
              { icon: Timer, tone: 'violet', title: 'Slower replies', text: 'More input to process on every call.' },
            ]}
          />
          <Callout variant="clarify">
            <p>
              The constraint isn’t storage — a Python list holds plenty of text. It’s the <strong>context window</strong> and
              the per-token cost of re-sending everything.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Step 3: LangChain message types" eyebrow="Roles">
        <p>
          <code>langchain_core.messages</code> provides one class per role; these map to the <code>system</code>,{' '}
          <code>user</code> and <code>assistant</code> roles of the OpenAI, Mistral and Anthropic APIs.
        </p>
        <CardGrid
          columns={3}
          items={[
            { icon: Settings2, tone: 'violet', title: 'SystemMessage', text: 'Behaviour, tone and rules. First in the list; the model doesn’t reply to it.' },
            { icon: User, tone: 'blue', title: 'HumanMessage', text: 'What the user typed; needs a response.' },
            { icon: Bot, tone: 'green', title: 'AIMessage', text: 'The model’s reply, kept so later turns have context.' },
          ]}
        />
        <p>The loop stays the same; only what gets appended changes:</p>
        <CodeBlock
          code={`
            from langchain_core.messages import AIMessage, SystemMessage, HumanMessage

            messages = [SystemMessage(content="You are a funny AI agent")]
            ...
            messages.append(HumanMessage(content=prompt))
            response = model.invoke(messages)
            messages.append(AIMessage(content=response.content))
          `}
        />
        <Compare
          items={[
            { title: 'Plain list', subtitle: 'messages.append(prompt)', tone: 'amber', icon: ListX, points: ['No roles', 'No behaviour rules', 'Bot replies sent as user text', 'Grows forever'] },
            { title: 'Message objects', subtitle: 'HumanMessage / AIMessage', tone: 'blue', icon: Tags, points: ['Every entry labelled', 'SystemMessage sets behaviour', 'Model knows its own lines', 'Still grows forever'] },
          ]}
        />
        <Callout variant="clarify">
          <p>
            Message classes are Python (Pydantic) objects that serialise to JSON, not JSON objects themselves.
          </p>
        </Callout>
        <Callout variant="tip" title="Write system prompts as rules">
          <p>
            “You are a sad AI agent” barely changes replies. “…and reply every message in sad way” does. State both identity
            and how to respond (“You respond aggressively and impatiently”).
          </p>
        </Callout>
      </Section>

      <Section title="Final terminal chatbot: mood modes" eyebrow="Code">
        <p>
          The user picks a mood; an <code>if / elif</code> chooses the system prompt. (Prompt templates are the cleaner tool
          for this.)
        </p>
        <CodeBlock
          filename="chatmodels/chatbot.py"
          highlight={[6, 18, 19, 20, 21, 22, 23, 26, 27, 28, 34, 37, 38]}
          caption="Final file from the course repo (typos in printed text included)."
          code={`
            from dotenv import load_dotenv

            load_dotenv()

            from langchain_mistralai import ChatMistralAI
            from langchain_core.messages import AIMessage, SystemMessage , HumanMessage


            model = ChatMistralAI(model = "mistral-small-2506",temperature=0.9)

            print("chosse your AI mode")
            print("press 1 for Angry mode")
            print("press 2 for funny mode ")
            print("press 3 for sad mode")

            choice = int(input("tell your response :- "))

            if choice == 1:
                mode = "You are an angry AI agent. You respond aggressively and impatiently."
            elif choice == 2:
                mode = "You are a very funny AI agent. You respond with humor and jokes."
            elif choice == 3:
                mode = "You are a very sad AI agent. You respond in a depressed and emotional tone."


            messages = [
                SystemMessage(content=mode)
            ]

            print("----------------- welcom type 0 to exit the application-----------------")
            while True:

                prompt = input("You : ")
                messages.append(HumanMessage(content=prompt))
                if prompt == "0":
                    break
                response = model.invoke(messages)
                messages.append(AIMessage(content=response.content))
                print("Bot :",response.content)

            print(messages)
          `}
        />
        <Callout variant="warning" title="The “0” ends up in the history">
          <p>
            The append runs <strong>before</strong> the exit check, so a final <code>HumanMessage(content='0')</code> is stored.
            Harmless here, but a saved-and-resumed history would contain it. Check for “0” first.
          </p>
        </Callout>
        <CodeBlock
          caption="Printed history (AI replies shortened)."
          code={`
            [SystemMessage(content='You are a funny AI agent', additional_kwargs={}, response_metadata={}),
             HumanMessage(content='hello', additional_kwargs={}, response_metadata={}),
             AIMessage(content='Well hello there! ...', additional_kwargs={}, response_metadata={}),
             HumanMessage(content='0', additional_kwargs={}, response_metadata={})]
          `}
        />
        <Callout variant="clarify" title="Empty metadata">
          <p>
            The fields are empty because the code builds each <code>AIMessage</code> from <code>response.content</code>.{' '}
            <code>response</code> is already an <code>AIMessage</code>: its <code>response_metadata</code> holds model name,
            finish reason and token usage; <code>additional_kwargs</code> holds provider-specific payloads (e.g. tool calls).
            Append <code>response</code> directly to keep them.
          </p>
        </Callout>
      </Section>

      <Section title="Streamlit UI" eyebrow="Interface">
        <Terminal
          code={`
            $ uv pip install streamlit
            # wrong: bare mode, prints a ScriptRunContext warning
            $ python chatmodels/UIchatbot.py
            # right: starts the server and opens the browser
            $ streamlit run chatmodels/UIchatbot.py
          `}
        />
        <CodeBlock
          filename="chatmodels/UIchatbot.py"
          highlight={[26, 27, 28, 29, 30, 43, 44, 45, 49, 51, 55, 60, 64, 65, 66, 74, 85, 86, 87]}
          caption="AI-generated Streamlit app from the course repo; chat logic unchanged."
          code={`
            import streamlit as st
            from dotenv import load_dotenv

            load_dotenv()

            from langchain_mistralai import ChatMistralAI
            from langchain_core.messages import AIMessage, SystemMessage, HumanMessage


            # ---------------- MODEL ----------------
            model = ChatMistralAI(model="mistral-small-2506", temperature=0.9)


            # ---------------- PAGE ----------------
            st.set_page_config(
                page_title="AI Mood Chatbot",
                page_icon="🤖",
                layout="centered"
            )

            st.title("🤖 Mood Based AI Chatbot")
            st.caption("Choose AI personality and start chatting | Type 0 to stop")


            # ---------------- MODE SELECTION ----------------
            mode_choice = st.radio(
                "Choose your AI Mode:",
                ["😡 Angry", "😂 Funny", "😢 Sad"],
                horizontal=True
            )


            # Map mode
            if mode_choice == "😡 Angry":
                mode = "You are an angry AI agent. You respond aggressively and impatiently."
            elif mode_choice == "😂 Funny":
                mode = "You are a very funny AI agent. You respond with humor and jokes."
            else:
                mode = "You are a very sad AI agent. You respond in a depressed and emotional tone."


            # ---------------- SESSION MEMORY ----------------
            if "messages" not in st.session_state or st.session_state.get("current_mode") != mode:
                st.session_state.current_mode = mode
                st.session_state.messages = [SystemMessage(content=mode)]


            # ---------------- DISPLAY CHAT ----------------
            for msg in st.session_state.messages:
                if isinstance(msg, HumanMessage):
                    with st.chat_message("user"):
                        st.write(msg.content)

                elif isinstance(msg, AIMessage):
                    with st.chat_message("assistant"):
                        st.write(msg.content)


            # ---------------- USER INPUT ----------------
            user_input = st.chat_input("Say something...")

            if user_input:

                if user_input == "0":
                    st.warning("Conversation ended. Refresh page to start again.")
                    st.stop()

                # Add user message
                st.session_state.messages.append(HumanMessage(content=user_input))
                with st.chat_message("user"):
                    st.write(user_input)

                # Get AI response
                response = model.invoke(st.session_state.messages)

                # Add AI message
                st.session_state.messages.append(AIMessage(content=response.content))

                with st.chat_message("assistant"):
                    st.write(response.content)


            # ---------------- CLEAR BUTTON ----------------
            st.divider()
            if st.button("🔄 Reset Chat"):
                st.session_state.messages = [SystemMessage(content=mode)]
                st.rerun()
          `}
        />
        <DataTable
          columns={['Piece', 'What it does']}
          rows={[
            [<code>st.radio(..., horizontal=True)</code>, 'Mood picker; the label maps to a system-prompt string.'],
            [<code>st.session_state.messages</code>, 'Chat history that survives reruns.'],
            [<code>current_mode != mode</code>, 'Mood changed → fresh history with the new SystemMessage (switching wipes the chat).'],
            [<code>st.chat_message(role)</code>, 'Role-styled bubble; isinstance skips the SystemMessage.'],
            [<code>st.chat_input(...)</code>, 'Bottom input box; returns text on submit, else None.'],
            [<code>st.stop()</code>, '“0” ends the run — checked before appending.'],
            [<code>st.button + st.rerun()</code>, 'Reset: history back to just the system message.'],
          ]}
        />
        <Mermaid
          caption="Streamlit re-runs the whole script on every interaction; only st.session_state persists."
          chart={`
            flowchart TD
              A["Interaction<br/>(message, radio, Reset)"] --> B["Re-run script top to bottom"]
              B --> D{"messages missing or<br/>mode changed?"}
              D -->|yes| E["messages = [SystemMessage(mode)]"]
              D -->|no| F["Keep history"]
              E --> G["Redraw Human/AI bubbles"]
              F --> G
              G --> H{"New chat_input?"}
              H -->|yes| J["Append HumanMessage → invoke(history)<br/>→ append AIMessage"]
              H -->|no| A
              J --> A
          `}
        />
        <Callout variant="clarify" title="Why session_state">
          <p>
            A plain <code>messages = [...]</code> would be recreated empty on every rerun — the same forgetting problem.{' '}
            <code>st.session_state</code> persists for one browser session; refreshing the page starts a new one.
          </p>
        </Callout>
      </Section>

      <Section title="Managing context growth" eyebrow="Production">
        <Compare
          items={[
            { title: 'Trimming', subtitle: 'keep the last N messages', tone: 'blue', icon: Scissors, points: ['Always keep the SystemMessage', 'Send only recent turns', 'Predictable token cost', 'Older details forgotten'] },
            { title: 'Summarising', subtitle: 'condense old turns', tone: 'violet', icon: Layers, points: ['Model summarises older turns', 'One summary message replaces them', 'Keeps key facts', 'Extra model call'] },
          ]}
        />
        <CodeBlock
          filename="trimmed_chatbot.py"
          highlight={[1, 3, 4, 5, 13]}
          caption="Sliding window: limits what is sent; the full history is still stored. Exit check moved above the append."
          code={`
            MAX_TURNS = 10  # one turn = one HumanMessage + one AIMessage

            def trimmed(messages):
                system, rest = messages[0], messages[1:]
                return [system] + rest[-MAX_TURNS * 2:]

            while True:
                prompt = input("You : ")
                if prompt == "0":
                    break
                messages.append(HumanMessage(content=prompt))

                response = model.invoke(trimmed(messages))
                messages.append(AIMessage(content=response.content))
                print("Bot :", response.content)
          `}
        />
        <ul>
          <li>
            <code>trim_messages</code> in <code>langchain_core.messages</code> does this by token count instead of message count.
          </li>
          <li>Size the window from the model’s context limit and typical message length.</li>
          <li>Storing the full log is fine; the limit applies to what goes into each <code>invoke</code>.</li>
        </ul>
      </Section>

      <KeyTakeaways
        items={[
          <>A chatbot is <code>input()</code> → <code>invoke()</code> → <code>print()</code> in a <code>while True</code> loop with an exit condition.</>,
          'LLM APIs are stateless: store every prompt and reply and send the whole history each turn.',
          <><code>SystemMessage</code> sets behaviour, <code>HumanMessage</code> wraps user input, <code>AIMessage</code> stores replies.</>,
          'Write system prompts as explicit rules for every reply, not just identities.',
          <>Run Streamlit with <code>streamlit run</code>; keep history in <code>st.session_state</code> because the script re-runs on every interaction.</>,
          'Unbounded history hits context limits and raises cost — trim or summarise.',
        ]}
      />

      <References
        items={[
          {
            title: 'chatmodels/ — course source code',
            source: 'GitHub · AkarshVyas/GenAI-Youtube-1',
            url: 'https://github.com/AkarshVyas/GenAI-Youtube-1/tree/main/chatmodels',
            description: 'chatbot.py (terminal mood chatbot) and UIchatbot.py (Streamlit UI).',
            kind: 'code',
          },
          {
            title: 'Messages',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/messages',
            description: 'System, human and AI message types, content and metadata.',
            kind: 'docs',
          },
          {
            title: 'Short-term memory',
            source: 'LangChain docs',
            url: 'https://docs.langchain.com/oss/python/langchain/short-term-memory',
            description: 'Managing conversation history, including trimming and summarising.',
            kind: 'docs',
          },
          {
            title: 'Build a basic LLM chat app',
            source: 'Streamlit docs',
            url: 'https://docs.streamlit.io/develop/tutorials/chat-and-llm-apps/build-conversational-apps',
            description: 'st.chat_message, st.chat_input and session state — the same pattern as UIchatbot.py.',
            kind: 'docs',
          },
          {
            title: 'Chat elements',
            source: 'Streamlit API reference',
            url: 'https://docs.streamlit.io/develop/api-reference/chat',
            description: 'Reference for st.chat_message and st.chat_input.',
            kind: 'docs',
          },
          {
            title: 'Add statefulness to apps (Session State)',
            source: 'Streamlit docs',
            url: 'https://docs.streamlit.io/develop/concepts/architecture/session-state',
            description: 'Why Streamlit reruns your script and how st.session_state persists values.',
            kind: 'docs',
          },
        ]}
      />
    </>
  )
}
