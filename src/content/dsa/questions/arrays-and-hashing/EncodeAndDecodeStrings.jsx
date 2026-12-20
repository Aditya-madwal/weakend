import {
  Lead,
  Section,
  SubSection,
  Callout,
  CodeBlock,
  Mermaid,
  DataTable,
  Example,
  Complexity,
  ArrayTrace,
  KeyTakeaways,
  References,
} from '@/components/notes'

export default function EncodeAndDecodeStrings() {
  return (
    <>
      <Lead>
        Serialize a list of strings into one string and recover the exact list. Any delimiter can appear inside the data, so
        the robust pattern is a <strong>length prefix</strong>: write each string as <code>len#str</code> and read exactly{' '}
        <code>len</code> characters back.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Design two functions: <code>encode</code> turns a list of strings into a single string, and <code>decode</code> turns
          that string back into the original list. <code>decode(encode(strs))</code> must equal <code>strs</code>.
        </p>
        <ul>
          <li>Strings may contain any character — including commas, <code>#</code> and digits.</li>
          <li>Empty strings and an empty list are valid inputs and must round-trip correctly.</li>
          <li>No built-in serializers (<code>eval</code>, <code>json</code>, <code>pickle</code>): the encoding must be your own.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>0 ≤ strs.length ≤ 200</code>, <code>0 ≤ strs[i].length ≤ 200</code>.
        </p>
        <Callout variant="note" title="Premium problem">
          <p>LeetCode 271 is premium. On LeetCode the class is named <code>Codec</code> with <code>encode</code> and <code>decode</code> methods.</p>
        </Callout>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input='strs = ["neet", "code", "love", "you"]' output='["neet", "code", "love", "you"]'>
          Encoded as <code>4#neet4#code4#love3#you</code>.
        </Example>
        <Example n={2} input='strs = ["hi", "a#b"]' output='["hi", "a#b"]'>
          Encoded as <code>2#hi3#a#b</code>. The <code>#</code> inside <code>a#b</code> is harmless: the decoder reads 3 characters
          without looking at them.
        </Example>
        <Example n={3} input='strs = [""]' output='[""]'>
          Edge case: encoded as <code>0#</code>, which is different from the empty list’s encoding <code>""</code>.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          Join the strings with a delimiter (say <code>,</code>) and split on it when decoding. Short and fast — but wrong for
          general input.
        </p>
        <Mermaid
          caption="Naive delimiter encoding."
          chart={`
            flowchart LR
              A["strs"] --> B["encode: ','.join(strs)"]
              B --> C["'a,b,c'"]
              C --> D["decode: s.split(',')"]
              D --> E["['a', 'b', 'c']"]
          `}
        />
        <CodeBlock
          filename="naive_delimiter.py"
          code={`
            class Codec:
                def encode(self, strs: list[str]) -> str:
                    return ','.join(strs)

                def decode(self, s: str) -> list[str]:
                    return s.split(',')
          `}
        />
        <Complexity time="O(n)" space="O(n)" note="n = total characters. Fast, but not correct." />
        <Callout variant="warning" title="Why it breaks">
          <ul>
            <li>
              <strong>Delimiter in the data:</strong> <code>["a,b", "c"]</code> encodes to <code>a,b,c</code> and decodes to{' '}
              <code>["a", "b", "c"]</code>.
            </li>
            <li>
              <strong>Empty list vs. one empty string:</strong> both <code>[]</code> and <code>[""]</code> encode to <code>""</code>;{' '}
              <code>"".split(',')</code> returns <code>[""]</code>, so <code>[]</code> can’t round-trip.
            </li>
            <li>Picking a “rare” delimiter or escaping it works but is fragile; any character may legally appear.</li>
          </ul>
        </Callout>
      </Section>

      <Section title="Optimal: length-prefix encoding" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Instead of marking where a string <em>ends</em>, say up front how long it is. Write <code>len(s)</code>, a{' '}
            <code>#</code> separator, then the raw string. The decoder reads digits up to the first <code>#</code>, then copies
            exactly that many characters — it never inspects the payload, so any character is safe.
          </p>
          <Callout variant="insight" title="Why the # is still needed">
            <p>
              Lengths can have several digits (<code>12</code>, <code>200</code>), and a string can start with a digit. The{' '}
              <code>#</code> marks where the length ends. It’s always the first <code>#</code> after the current position,
              because the length itself contains only digits.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Decode: read the length, then jump over exactly that many characters."
            chart={`
              flowchart TD
                A["res = [], i = 0"] --> B{"i < len(s)?"}
                B -- no --> Z["return res"]
                B -- yes --> C["j = i<br/>advance j to the next '#'"]
                C --> D["length = int(s[i:j])"]
                D --> E["res.append(s[j+1 : j+1+length])"]
                E --> F["i = j + 1 + length"]
                F --> B
          `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            Decode <code>s = "2#hi3#a#b"</code> (the encoding of <code>["hi", "a#b"]</code>).
          </p>
          <ArrayTrace
            caption="Blue = length digits being parsed, shaded = the payload copied verbatim."
            steps={[
              { array: '2#hi3#a#b', pointers: { i: 0, j: 1 }, highlight: [0], note: 'Scan j from i to the first #: j = 1. length = int(s[0:1]) = 2.', state: 'res = []' },
              { array: '2#hi3#a#b', pointers: { i: 0, j: 1 }, window: [2, 3], note: 'Copy s[2:4] = "hi". Next i = 1 + 1 + 2 = 4.', state: "res = ['hi']" },
              { array: '2#hi3#a#b', pointers: { i: 4, j: 5 }, highlight: [4], dim: [0, 1, 2, 3], note: 'Scan j from 4 to the first #: j = 5. length = int(s[4:5]) = 3.', state: "res = ['hi']" },
              { array: '2#hi3#a#b', pointers: { i: 4, j: 5 }, window: [6, 8], dim: [0, 1, 2, 3], note: 'Copy s[6:9] = "a#b" — the # at index 7 is just data. Next i = 5 + 1 + 3 = 9.', state: "res = ['hi', 'a#b']" },
              { array: '2#hi3#a#b', found: [0, 1, 2, 3, 4, 5, 6, 7, 8], note: 'i = 9 = len(s) → stop.', state: "return ['hi', 'a#b']" },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[3, 9, 10, 11, 12, 13]}
            code={`
              class Codec:
                  def encode(self, strs: list[str]) -> str:
                      return ''.join(f'{len(s)}#{s}' for s in strs)

                  def decode(self, s: str) -> list[str]:
                      res, i = [], 0
                      while i < len(s):
                          j = i
                          while s[j] != '#':
                              j += 1
                          length = int(s[i:j])
                          res.append(s[j + 1 : j + 1 + length])
                          i = j + 1 + length
                      return res
            `}
          />
          <Complexity time="O(n)" space="O(n)" note="n = total characters; each character is visited a constant number of times. Space is the output." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Naive delimiter', <code>O(n)</code>, <code>O(n)</code>, 'Breaks if the delimiter appears in data; can’t tell [] from [""]'],
            ['Escaping the delimiter', <code>O(n)</code>, <code>O(n)</code>, 'Correct but fiddly: must escape the escape character too'],
            ['Length prefix (len#str)', <code>O(n)</code>, <code>O(n)</code>, 'Best: payload never parsed, any character allowed'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Serializing arbitrary data → length-prefix it; delimiters only work when the alphabet excludes them.',
          'Read the length up to the first #, then skip exactly that many characters — never search inside the payload.',
          'Test the edge cases: empty list, list with an empty string, strings containing # and digits.',
          'Same idea as real wire formats (HTTP Content-Length, netstrings, protobuf length-delimited fields).',
        ]}
      />

      <References
        items={[
          { title: '271. Encode and Decode Strings', source: 'LeetCode', url: 'https://leetcode.com/problems/encode-and-decode-strings/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
