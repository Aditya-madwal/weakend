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

export default function ValidAnagram() {
  return (
    <>
      <Lead>
        Check whether two strings use exactly the same letters the same number of times. The counting pattern: build a
        frequency table for one string and cancel it out with the other.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given two strings <code>s</code> and <code>t</code>, return <code>true</code> if <code>t</code> is a rearrangement
          of <code>s</code> (an anagram), otherwise <code>false</code>.
        </p>
        <ul>
          <li>Every character must be used exactly as many times as it appears in the other string.</li>
          <li>Strings of different length can never be anagrams.</li>
          <li>Both strings contain only lowercase English letters.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ s.length, t.length ≤ 5 · 10⁴</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input='s = "anagram", t = "nagaram"' output="true">
          Both have three <code>a</code>, one each of <code>n</code>, <code>g</code>, <code>r</code>, <code>m</code>.
        </Example>
        <Example n={2} input='s = "rat", t = "car"' output="false">
          <code>t</code> has a <code>c</code> that <code>s</code> lacks (and no <code>t</code>).
        </Example>
        <Example n={3} input='s = "ab", t = "a"' output="false">
          Different lengths — rejected immediately.
        </Example>
      </Section>

      <Section title="Brute force: sort and compare" eyebrow="Approach 1">
        <p>Anagrams become identical strings once their characters are sorted, so sort both and compare.</p>
        <Mermaid
          caption="Sorting puts both strings into a canonical form."
          chart={`
            flowchart TD
              A["s, t"] --> B["a = sorted(s)"]
              A --> C["b = sorted(t)"]
              B --> D{"a == b?"}
              C --> D
              D -- yes --> E["return True"]
              D -- no --> F["return False"]
          `}
        />
        <CodeBlock
          filename="sort_compare.py"
          code={`
            class Solution:
                def isAnagram(self, s: str, t: str) -> bool:
                    return sorted(s) == sorted(t)
          `}
        />
        <Complexity time="O(n log n)" space="O(n)" note="Short and clear; sorting is the bottleneck." />
      </Section>

      <Section title="Optimal: character counting" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Order doesn’t matter — only how many of each letter. Count the letters of <code>s</code>, then subtract the
            letters of <code>t</code>. With only 26 possible letters, a fixed array of size 26 is the counter.
          </p>
          <Callout variant="insight" title="Why a negative count is enough">
            <p>
              Once lengths match, every letter <code>t</code> has “too many of” forces some other letter to be “too few”. So
              if no count ever drops below zero while consuming <code>t</code>, all counts end at exactly zero.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Count up over s, count down over t."
            chart={`
              flowchart TD
                A{"len(s) == len(t)?"} -- no --> X["return False"]
                A -- yes --> B["count = [0] * 26"]
                B --> C["for ch in s: count[ch] += 1"]
                C --> D["for ch in t: count[ch] -= 1"]
                D --> E{"count[ch] < 0?"}
                E -- yes --> X
                E -- no --> D
                D -- done --> F["return True"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>s = "cat"</code>, <code>t = "act"</code> (only non-zero counts shown)
          </p>
          <ArrayTrace
            caption="Step 1 counts s; the rest consume t. Blue = current character."
            steps={[
              { array: 'cat', highlight: [0, 1, 2], note: 'Lengths match (3). Count every letter of s.', state: 'count: c=1, a=1, t=1' },
              { array: 'act', pointers: { i: 0 }, highlight: [0], note: 'a → count[a] = 0, not negative.', state: 'count: c=1, a=0, t=1' },
              { array: 'act', pointers: { i: 1 }, highlight: [1], note: 'c → count[c] = 0.', state: 'count: c=0, a=0, t=1' },
              { array: 'act', pointers: { i: 2 }, highlight: [2], note: 't → count[t] = 0.', state: 'count: c=0, a=0, t=0' },
              { array: 'act', found: [0, 1, 2], note: 'No count went negative → return True.', state: 'count: all 0' },
            ]}
          />
          <p>
            For <code>s = "rat"</code>, <code>t = "car"</code>: the first character <code>c</code> makes{' '}
            <code>count[c] = -1</code>, so it returns <code>False</code> immediately.
          </p>
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[5, 6, 7, 9, 10, 11, 12]}
            code={`
              class Solution:
                  def isAnagram(self, s: str, t: str) -> bool:
                      if len(s) != len(t):
                          return False
                      count = [0] * 26
                      for ch in s:
                          count[ord(ch) - ord('a')] += 1
                      for ch in t:
                          i = ord(ch) - ord('a')
                          count[i] -= 1
                          if count[i] < 0:
                              return False
                      return True
            `}
          />
          <Complexity time="O(n)" space="O(1)" note="The counter has 26 slots regardless of input size." />
          <Callout variant="tip" title="Unicode follow-up">
            <p>
              If the input can contain any Unicode character, swap the 26-array for a hash map, e.g.{' '}
              <code>Counter(s) == Counter(t)</code> from <code>collections</code>. Still O(n) time; space becomes O(k) for k distinct
              characters.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Sort & compare', <code>O(n log n)</code>, <code>O(n)</code>, 'One line; works for any characters'],
            ['Hash map count', <code>O(n)</code>, <code>O(k)</code>, 'General alphabet (Unicode)'],
            ['26-array count', <code>O(n)</code>, <code>O(1)</code>, 'Best for lowercase letters only'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Anagram / permutation checks → compare character frequencies, not order.',
          'Check lengths first: it’s O(1) and makes the “no negative count” shortcut valid.',
          'A small fixed alphabet means a fixed-size array beats a hash map.',
          'Sorting gives a canonical form — the same idea powers Group Anagrams.',
        ]}
      />

      <References
        items={[
          { title: '242. Valid Anagram', source: 'LeetCode', url: 'https://leetcode.com/problems/valid-anagram/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
