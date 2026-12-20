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

const S = ['N', 'o', ',', '␣', 'o', 'n']

export default function ValidPalindrome() {
  return (
    <>
      <Lead>
        Decide whether a string reads the same forwards and backwards once you ignore case and everything that isn’t a letter
        or digit. The textbook <strong>converging two pointers</strong> pattern: compare from both ends and walk inward.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given a string <code>s</code>, return <code>true</code> if it is a palindrome after lowercasing it and dropping all
          non-alphanumeric characters, otherwise <code>false</code>.
        </p>
        <ul>
          <li>Only letters and digits count; spaces and punctuation are skipped.</li>
          <li>Comparison is case-insensitive (<code>'A'</code> matches <code>'a'</code>).</li>
          <li>A string with no alphanumeric characters is an empty string, which is a palindrome.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ s.length ≤ 2 · 10⁵</code>, <code>s</code> consists of printable ASCII.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input={'s = "A man, a plan, a canal: Panama"'} output="true">
          Cleaned: <code>"amanaplanacanalpanama"</code>, which reads the same both ways.
        </Example>
        <Example n={2} input={'s = "race a car"'} output="false">
          Cleaned: <code>"raceacar"</code>. Reversed it’s <code>"racaecar"</code>.
        </Example>
        <Example n={3} input={'s = " "'} output="true">
          Edge case: nothing survives cleaning, and the empty string is a palindrome.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Build the cleaned, lowercased string, then compare it with its reverse.</p>
        <Mermaid
          caption="Clean, reverse, compare."
          chart={`
            flowchart LR
              A["s"] --> B["keep isalnum() chars,<br/>lowercase them"]
              B --> C["cleaned"]
              C --> D["cleaned[::-1]"]
              C --> E{"cleaned ==<br/>reversed?"}
              D --> E
              E -- yes --> F["true"]
              E -- no --> G["false"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def isPalindrome(self, s: str) -> bool:
                    cleaned = ''.join(c.lower() for c in s if c.isalnum())
                    return cleaned == cleaned[::-1]
          `}
        />
        <Complexity time="O(n)" space="O(n)" note="Already linear, but it allocates the cleaned string and its reverse." />
      </Section>

      <Section title="Optimal: two pointers" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            A palindrome check only ever compares position <code>i</code> from the left with position <code>i</code> from the
            right. Put <code>l</code> at the start and <code>r</code> at the end, skip characters that don’t count, compare,
            and move both inward. No copy of the string is needed.
          </p>
          <Callout variant="insight" title="Guard the inner loops">
            <p>
              The skip loops must also check <code>l &lt; r</code>. Without it, a string like <code>",,,"</code> walks{' '}
              <code>l</code> off the end of the string.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Skip non-alphanumerics on each side, then compare."
            chart={`
              flowchart TD
                A["l = 0, r = n - 1"] --> B{"l < r?"}
                B -- no --> T["return true"]
                B -- yes --> C["advance l past non-alphanumerics"]
                C --> D["retreat r past non-alphanumerics"]
                D --> E{"lower(s[l]) ==<br/>lower(s[r])?"}
                E -- no --> F["return false"]
                E -- yes --> G["l += 1, r -= 1"]
                G --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>s = "No, on"</code> (␣ marks the space)
          </p>
          <ArrayTrace
            caption="Blue = pair being compared, grey = already matched or skipped."
            steps={[
              { array: S, pointers: { l: 0, r: 5 }, highlight: [0, 5], note: "Both alphanumeric. 'n' == 'n' → move inward.", state: 'l = 0, r = 5' },
              { array: S, pointers: { l: 1, r: 4 }, highlight: [1, 4], dim: [0, 5], note: "'o' == 'o' → move inward.", state: 'l = 1, r = 4' },
              { array: S, pointers: { l: 2, r: 3 }, highlight: [2], dim: [0, 1, 4, 5], note: "s[2] = ',' isn’t alphanumeric → l = 3. Now l == r, so the skip loops stop.", state: 'l = 2 → 3, r = 3' },
              { array: S, pointers: { l: 3, r: 3 }, dim: [0, 1, 2, 4, 5], note: 's[3] is compared with itself (trivially equal), then l = 4, r = 2. Loop ends → true.', state: 'l = 4, r = 2' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[5, 6, 7, 8, 9, 10]}
            code={`
              class Solution:
                  def isPalindrome(self, s: str) -> bool:
                      l, r = 0, len(s) - 1
                      while l < r:
                          while l < r and not s[l].isalnum():
                              l += 1
                          while l < r and not s[r].isalnum():
                              r -= 1
                          if s[l].lower() != s[r].lower():
                              return False
                          l += 1
                          r -= 1
                      return True
            `}
          />
          <Complexity time="O(n)" space="O(1)" note="Each index is visited by at most one pointer." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Clean + reverse', <code>O(n)</code>, <code>O(n)</code>, 'Shortest code; builds two new strings'],
            ['Two pointers', <code>O(n)</code>, <code>O(1)</code>, 'In place; can exit early on the first mismatch'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Symmetry checks (palindromes, reversals) → two pointers converging from both ends.',
          'Skip ignored characters inside the loop instead of pre-cleaning the input.',
          'Every inner skip loop needs its own l < r guard.',
          'An all-punctuation string is a valid palindrome.',
        ]}
      />

      <References
        items={[
          { title: '125. Valid Palindrome', source: 'LeetCode', url: 'https://leetcode.com/problems/valid-palindrome/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
