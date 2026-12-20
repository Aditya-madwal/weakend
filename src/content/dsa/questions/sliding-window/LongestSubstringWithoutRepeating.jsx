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

export default function LongestSubstringWithoutRepeating() {
  return (
    <>
      <Lead>
        Find the length of the longest substring with no repeated characters. A <strong>variable-size sliding window</strong>{' '}
        with a hash set: grow on the right, shrink from the left whenever a duplicate enters.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given a string <code>s</code>, return the length of the longest contiguous substring in which every character is
          distinct.
        </p>
        <ul>
          <li>Substring = contiguous; a subsequence doesn’t count.</li>
          <li>
            <code>s</code> may contain letters, digits, symbols and spaces.
          </li>
          <li>The empty string has answer <code>0</code>.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>0 ≤ s.length ≤ 5 · 10⁴</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input={'s = "abcabcbb"'} output="3">
          <code>"abc"</code> is the longest run of distinct characters.
        </Example>
        <Example n={2} input={'s = "pwwkew"'} output="3">
          <code>"wke"</code>. <code>"pwke"</code> is a subsequence, not a substring.
        </Example>
        <Example n={3} input={'s = "bbbbb"'} output="1">
          Every window longer than 1 contains a repeat.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          From every start <code>i</code>, extend <code>j</code> while characters stay unique (tracked in a set); stop at the
          first repeat.
        </p>
        <Mermaid
          caption="Grow a substring from each start until a repeat appears."
          chart={`
            flowchart TD
              A["i = 0"] --> B["seen = {}, j = i"]
              B --> C{"s[j] in seen?"}
              C -- no --> D["add s[j]<br/>best = max(best, j - i + 1)<br/>j += 1"]
              D --> C
              C -- "yes / end" --> E["i += 1"]
              E --> B
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def lengthOfLongestSubstring(self, s: str) -> int:
                    best = 0
                    for i in range(len(s)):
                        seen = set()
                        for j in range(i, len(s)):
                            if s[j] in seen:
                                break
                            seen.add(s[j])
                            best = max(best, j - i + 1)
                    return best
          `}
        />
        <Complexity time="O(n · m)" space="O(m)" note="m = alphabet size (the inner loop stops after at most m + 1 steps); O(n²) in general." />
      </Section>

      <Section title="Optimal: sliding window + hash set" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            When <code>s[r]</code> is already in the window, every window starting at the current <code>l</code> and reaching{' '}
            <code>r</code> is invalid — restarting from <code>l + 1</code> and rescanning (as brute force does) wastes work.
            Instead, keep the window and drop characters from the left until the duplicate is gone.
          </p>
          <Callout variant="insight" title="Each character enters and leaves once">
            <p>
              <code>r</code> only moves right and <code>l</code> only moves right, so the inner <code>while</code> runs at
              most <code>n</code> times in total — the whole scan is O(n).
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Expand r; shrink l until the window is duplicate-free again."
            chart={`
              flowchart TD
                A["l = 0, seen = {}"] --> B["for r, ch in enumerate(s)"]
                B --> C{"ch in seen?"}
                C -- yes --> D["remove s[l]<br/>l += 1"]
                D --> C
                C -- no --> E["add ch<br/>best = max(best, r - l + 1)"]
                E --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>s = "abcabcbb"</code>
          </p>
          <ArrayTrace
            caption="Shaded = current window [l, r]. Blue = incoming character. Green = a longest window."
            steps={[
              { array: 'abcabcbb', pointers: { l: 0, r: 2 }, window: [0, 2], found: [0, 1, 2], note: 'r = 0..2: a, b, c are all new → window "abc", best = 3.', state: 'seen = {a, b, c}, best = 3' },
              { array: 'abcabcbb', pointers: { l: 1, r: 3 }, window: [1, 3], highlight: [3], note: 'r = 3: a is in seen → drop s[0] = a, l = 1. Add a.', state: 'seen = {b, c, a}, best = 3' },
              { array: 'abcabcbb', pointers: { l: 3, r: 5 }, window: [3, 5], highlight: [5], note: 'r = 4, 5: same pattern — each repeat drops one char from the left. Window "abc".', state: 'seen = {a, b, c}, best = 3' },
              { array: 'abcabcbb', pointers: { l: 5, r: 6 }, window: [5, 6], highlight: [6], note: 'r = 6: b repeats → drop a (l = 4), then b (l = 5). Add b.', state: 'seen = {c, b}, best = 3' },
              { array: 'abcabcbb', pointers: { l: 7, r: 7 }, window: [7, 7], highlight: [7], note: 'r = 7: b repeats → drop c, b; l = 7. Window "b". Return 3.', state: 'seen = {b}, best = 3' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[6, 7, 8, 9, 10]}
            code={`
              class Solution:
                  def lengthOfLongestSubstring(self, s: str) -> int:
                      seen = set()
                      l = best = 0
                      for r, ch in enumerate(s):
                          while ch in seen:
                              seen.remove(s[l])
                              l += 1
                          seen.add(ch)
                          best = max(best, r - l + 1)
                      return best
            `}
          />
          <Complexity time="O(n)" space="O(m)" note="Each index is added and removed at most once; m = distinct characters." />
          <Callout variant="tip" title="Variant: last-index map">
            <p>
              Store <code>last[ch] = index</code> and jump straight to <code>l = max(l, last[ch] + 1)</code> instead of
              removing one by one. Same O(n), fewer steps; the <code>max</code> stops <code>l</code> from moving backwards to
              a stale index.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n²)</code>, <code>O(m)</code>, 'Restarts from every index'],
            ['Window + hash set', <code>O(n)</code>, <code>O(m)</code>, 'Shrinks one character at a time'],
            ['Window + last-index map', <code>O(n)</code>, <code>O(m)</code>, 'Jumps l directly; needs max() guard'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Longest substring with property P” where P breaks monotonically → variable sliding window.',
          'Expand r every step; shrink l only while the window is invalid.',
          'Update the answer after the window is valid again, not before.',
          'Both pointers move only forward → amortised O(n) despite the nested loop.',
        ]}
      />

      <References
        items={[
          { title: '3. Longest Substring Without Repeating Characters', source: 'LeetCode', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
