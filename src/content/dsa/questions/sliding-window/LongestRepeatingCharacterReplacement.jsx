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

export default function LongestRepeatingCharacterReplacement() {
  return (
    <>
      <Lead>
        With at most <code>k</code> character changes, how long can a run of one repeated letter get? A window is fixable
        exactly when <strong>length − (count of its most frequent letter) ≤ k</strong> — slide a window that keeps that true.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an uppercase string <code>s</code> and an integer <code>k</code>, you may replace up to <code>k</code>{' '}
          characters with any uppercase letter. Return the length of the longest substring that can be made of a single
          repeated letter.
        </p>
        <ul>
          <li>Replacements are optional — use fewer than <code>k</code> if you like.</li>
          <li>Only the length is returned, not the substring.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ s.length ≤ 10⁵</code>, <code>s</code> has only <code>A–Z</code>,{' '}
          <code>0 ≤ k ≤ s.length</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input={'s = "ABAB", k = 2'} output="4">
          Replace both <code>A</code>s (or both <code>B</code>s) → <code>"BBBB"</code>.
        </Example>
        <Example n={2} input={'s = "AABABBA", k = 1'} output="4">
          Replace the <code>B</code> at index 2 → <code>"AAAA"</code> over indices 0–3.
        </Example>
        <Example n={3} input={'s = "AAAA", k = 0'} output="4">
          Already uniform; no replacements needed.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          For every start <code>i</code>, extend <code>j</code> while maintaining letter counts. The substring is fixable if
          its length minus its top count is at most <code>k</code>.
        </p>
        <Mermaid
          caption="Check every substring with an incremental count table."
          chart={`
            flowchart TD
              A["i = 0"] --> B["count = {}, j = i"]
              B --> C["count[s[j]] += 1"]
              C --> D{"(j - i + 1) - max(count) ≤ k?"}
              D -- yes --> E["best = max(best, j - i + 1)"]
              D -- no --> F["j += 1"]
              E --> F
              F --> H{"j < n?"}
              H -- yes --> C
              H -- no --> G["i += 1"]
              G --> B
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def characterReplacement(self, s: str, k: int) -> int:
                    best = 0
                    for i in range(len(s)):
                        count = {}
                        for j in range(i, len(s)):
                            count[s[j]] = count.get(s[j], 0) + 1
                            if (j - i + 1) - max(count.values()) <= k:
                                best = max(best, j - i + 1)
                    return best
          `}
        />
        <Complexity time="O(26 · n²)" space="O(26)" note="max over ≤ 26 counts for each of ~n²/2 substrings." />
      </Section>

      <Section title="Optimal: sliding window with max frequency" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            The cheapest way to make a window uniform is to keep its most frequent letter and replace everything else. So a
            window <code>[l, r]</code> is valid iff <code>(r − l + 1) − maxFreq ≤ k</code>. Grow <code>r</code>; when the
            window becomes invalid, slide <code>l</code> forward until it’s valid again.
          </p>
          <Callout variant="insight" title="maxFreq never has to decrease">
            <p>
              After shrinking, the true top count may drop, but we leave <code>max_freq</code> as is. That only makes the
              check looser for windows we already beat: <code>best</code> can grow only when a window has a <em>higher</em>{' '}
              real frequency than before, which raises <code>max_freq</code> correctly. A stale value never produces a wrong
              answer — it just stops us from shrinking unnecessarily.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Expand r, then shrink l while more than k replacements would be needed."
            chart={`
              flowchart TD
                A["l = 0, count = {}, max_freq = 0"] --> B["for r in range(n)"]
                B --> C["count[s[r]] += 1<br/>max_freq = max(max_freq, count[s[r]])"]
                C --> D{"(r - l + 1) - max_freq > k?"}
                D -- yes --> E["count[s[l]] -= 1<br/>l += 1"]
                E --> D
                D -- no --> F["best = max(best, r - l + 1)"]
                F --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>s = "AABABBA"</code>, <code>k = 1</code>
          </p>
          <ArrayTrace
            caption="Shaded = window [l, r]. Blue = incoming character. Green = best window."
            steps={[
              { array: 'AABABBA', pointers: { l: 0, r: 1 }, window: [0, 1], note: 'r = 0, 1: "AA", 2 − 2 = 0 ≤ 1 → valid.', state: 'count = {A: 2}, max_freq = 2, best = 2' },
              { array: 'AABABBA', pointers: { l: 0, r: 2 }, window: [0, 2], highlight: [2], note: 'r = 2: "AAB", 3 − 2 = 1 ≤ 1 → valid (replace the B).', state: 'count = {A: 2, B: 1}, max_freq = 2, best = 3' },
              { array: 'AABABBA', pointers: { l: 0, r: 3 }, window: [0, 3], found: [0, 1, 2, 3], note: 'r = 3: "AABA", 4 − 3 = 1 ≤ 1 → valid.', state: 'count = {A: 3, B: 1}, max_freq = 3, best = 4' },
              { array: 'AABABBA', pointers: { l: 1, r: 4 }, window: [1, 4], highlight: [4], note: 'r = 4: "AABAB", 5 − 3 = 2 > 1 → drop s[0] = A, l = 1. Now 4 − 3 = 1 ≤ 1.', state: 'count = {A: 2, B: 2}, max_freq = 3, best = 4' },
              { array: 'AABABBA', pointers: { l: 2, r: 5 }, window: [2, 5], highlight: [5], note: 'r = 5: B → 3. 5 − 3 = 2 > 1 → drop A, l = 2.', state: 'count = {A: 1, B: 3}, max_freq = 3, best = 4' },
              { array: 'AABABBA', pointers: { l: 3, r: 6 }, window: [3, 6], highlight: [6], note: 'r = 6: A → 2. 5 − 3 = 2 > 1 → drop B, l = 3. Window size stays 4. Return 4.', state: 'count = {A: 2, B: 2}, max_freq = 3, best = 4' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[7, 8, 9, 10]}
            code={`
              class Solution:
                  def characterReplacement(self, s: str, k: int) -> int:
                      count = {}
                      l = max_freq = best = 0
                      for r, ch in enumerate(s):
                          count[ch] = count.get(ch, 0) + 1
                          max_freq = max(max_freq, count[ch])
                          while (r - l + 1) - max_freq > k:
                              count[s[l]] -= 1
                              l += 1
                          best = max(best, r - l + 1)
                      return best
            `}
          />
          <Complexity time="O(n)" space="O(26)" note="Each index enters and leaves once; the count table has ≤ 26 keys." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(26 · n²)</code>, <code>O(26)</code>, 'Every substring with incremental counts'],
            ['Window, recompute max(count)', <code>O(26 · n)</code>, <code>O(26)</code>, 'Exact top count each step; easy to reason about'],
            ['Window, stale max_freq', <code>O(n)</code>, <code>O(26)</code>, 'Best: max_freq only ever grows'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Reframe “k replacements” as a validity rule: window length − top count ≤ k.',
          'Keep the most frequent letter, replace the rest — that’s always the cheapest fix.',
          'max_freq may go stale after shrinking; the answer is still correct because best only improves with a higher frequency.',
          'Once the window reaches the best size it never shrinks below it — it just slides.',
        ]}
      />

      <References
        items={[
          { title: '424. Longest Repeating Character Replacement', source: 'LeetCode', url: 'https://leetcode.com/problems/longest-repeating-character-replacement/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
