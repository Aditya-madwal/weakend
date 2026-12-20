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

export default function PermutationInString() {
  return (
    <>
      <Lead>
        Does <code>s2</code> contain some rearrangement of <code>s1</code> as a substring? A permutation is just “same
        letter counts”, so slide a <strong>fixed-size window</strong> of length <code>len(s1)</code> and compare counts in
        O(1) per step.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given two lowercase strings <code>s1</code> and <code>s2</code>, return <code>true</code> if any contiguous substring
          of <code>s2</code> is a permutation of <code>s1</code>, otherwise <code>false</code>.
        </p>
        <ul>
          <li>A permutation uses exactly the same letters with the same multiplicities, in any order.</li>
          <li>
            The matching substring must have length <code>len(s1)</code>.
          </li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ s1.length, s2.length ≤ 10⁴</code>, only <code>a–z</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input={'s1 = "ab", s2 = "eidbaooo"'} output="true">
          <code>"ba"</code> at indices 3–4 is a permutation of <code>"ab"</code>.
        </Example>
        <Example n={2} input={'s1 = "ab", s2 = "eidboaoo"'} output="false">
          <code>b</code> and <code>a</code> are both present but never adjacent.
        </Example>
        <Example n={3} input={'s1 = "abc", s2 = "ab"'} output="false">
          <code>s1</code> is longer than <code>s2</code> — impossible.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          Generating all <code>n!</code> permutations of <code>s1</code> is hopeless. A practical brute force: sort{' '}
          <code>s1</code> once, then sort every length-<code>n</code> substring of <code>s2</code> and compare.
        </p>
        <Mermaid
          caption="Sort each candidate window and compare with sorted s1."
          chart={`
            flowchart TD
              A["target = sorted(s1)<br/>i = 0"] --> B{"sorted(s2[i : i+n])<br/>== target?"}
              B -- yes --> C["return True"]
              B -- no --> D["i += 1"]
              D --> E{"i ≤ len(s2) - n?"}
              E -- yes --> B
              E -- no --> F["return False"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def checkInclusion(self, s1: str, s2: str) -> bool:
                    target = sorted(s1)
                    n = len(s1)
                    for i in range(len(s2) - n + 1):
                        if sorted(s2[i:i + n]) == target:
                            return True
                    return False
          `}
        />
        <Complexity time="O(m · n log n)" space="O(n)" note="n = len(s1), m = len(s2): one sort per window." />
      </Section>

      <Section title="Optimal: fixed window + count matches" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Keep two 26-slot count arrays: one for <code>s1</code>, one for the current window of <code>s2</code>. Sliding by
            one changes exactly two slots (one letter in, one out). Rather than comparing all 26 slots each step, track{' '}
            <code>matches</code> = how many of the 26 letters currently have equal counts. The window is a permutation when{' '}
            <code>matches == 26</code>.
          </p>
          <Callout variant="insight" title="Updating matches in O(1)">
            <p>
              After changing one slot: if it now equals the target, <code>matches += 1</code>; if it was equal and just moved
              off by one, <code>matches -= 1</code>. Any other change doesn’t affect equality.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Initialise the first window, then slide one step at a time."
            chart={`
              flowchart TD
                A["count s1 and s2[0 : n] into c1, c2<br/>matches = slots where c1 == c2"] --> B["for r in n..len(s2)-1"]
                B --> C{"matches == 26?"}
                C -- yes --> D["return True"]
                C -- no --> E["add s2[r]: c2 += 1<br/>update matches"]
                E --> F["remove s2[r - n]: c2 -= 1<br/>update matches"]
                F --> B
                B -- done --> G["return matches == 26"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>s1 = "ab"</code> (<code>c1: a = 1, b = 1</code>), <code>s2 = "eidbaooo"</code>
          </p>
          <ArrayTrace
            caption="Shaded = window of size 2. Blue = letter entering. Green = permutation found."
            steps={[
              { array: 'eidbaooo', pointers: { l: 0, r: 1 }, window: [0, 1], note: 'Initial window "ei": a, b, e, i all differ from c1 → 4 mismatches.', state: 'window {e:1, i:1}, matches = 22' },
              { array: 'eidbaooo', pointers: { l: 1, r: 2 }, window: [1, 2], highlight: [2], note: 'Add d (0 → 1, breaks a match: −1). Remove e (1 → 0, now equal: +1).', state: 'window {i:1, d:1}, matches = 22' },
              { array: 'eidbaooo', pointers: { l: 2, r: 3 }, window: [2, 3], highlight: [3], note: 'Add b (0 → 1 = c1[b]: +1). Remove i (1 → 0: +1).', state: 'window {d:1, b:1}, matches = 24' },
              { array: 'eidbaooo', pointers: { l: 3, r: 4 }, window: [3, 4], found: [3, 4], note: 'Add a (+1). Remove d (+1). All 26 slots match.', state: 'window {b:1, a:1}, matches = 26' },
              { array: 'eidbaooo', pointers: { l: 3, r: 4 }, window: [3, 4], found: [3, 4], note: 'Next iteration checks matches == 26 → return True.', state: 'return True' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[11, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26]}
            code={`
              class Solution:
                  def checkInclusion(self, s1: str, s2: str) -> bool:
                      n1, n2 = len(s1), len(s2)
                      if n1 > n2:
                          return False
                      c1, c2 = [0] * 26, [0] * 26
                      for i in range(n1):
                          c1[ord(s1[i]) - 97] += 1
                          c2[ord(s2[i]) - 97] += 1

                      matches = sum(c1[i] == c2[i] for i in range(26))
                      for r in range(n1, n2):
                          if matches == 26:
                              return True
                          i = ord(s2[r]) - 97           # letter entering
                          c2[i] += 1
                          if c2[i] == c1[i]:
                              matches += 1
                          elif c2[i] == c1[i] + 1:
                              matches -= 1
                          i = ord(s2[r - n1]) - 97      # letter leaving
                          c2[i] -= 1
                          if c2[i] == c1[i]:
                              matches += 1
                          elif c2[i] == c1[i] - 1:
                              matches -= 1
                      return matches == 26
            `}
          />
          <Complexity time="O(n1 + n2)" space="O(26)" note="O(1) work per slide; arrays are fixed-size." />
          <Callout variant="tip" title="Simpler, still linear">
            <p>
              Comparing <code>c1 == c2</code> directly at each step costs 26 operations — O(26 · n2), which is also fine in
              practice and less error-prone in an interview.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['All permutations of s1', <code>O(n! · m)</code>, <code>O(n!)</code>, 'Infeasible beyond tiny inputs'],
            ['Sort each window', <code>O(m · n log n)</code>, <code>O(n)</code>, 'Simple but repeats work'],
            ['Window + compare 26 counts', <code>O(26 · m)</code>, <code>O(26)</code>, 'Linear, easy to write'],
            ['Window + matches counter', <code>O(n + m)</code>, <code>O(26)</code>, 'Best: O(1) per slide'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Permutation / anagram of p inside s” → fixed-size window with letter counts.',
          'A slide changes only two counts — update incrementally instead of recounting.',
          'Track how many letters match to get an O(1) equality check.',
          'Guard len(s1) > len(s2) up front, and check the final window after the loop.',
        ]}
      />

      <References
        items={[
          { title: '567. Permutation in String', source: 'LeetCode', url: 'https://leetcode.com/problems/permutation-in-string/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
