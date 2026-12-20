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

export default function MinimumWindowSubstring() {
  return (
    <>
      <Lead>
        Find the shortest substring of <code>s</code> that contains every character of <code>t</code> (with multiplicity).
        The template for “smallest valid window”: <strong>expand right until valid, then shrink left while still valid</strong>,
        tracking how many requirements are satisfied with a <code>have / need</code> counter.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given strings <code>s</code> and <code>t</code>, return the minimum-length substring of <code>s</code> that includes
          every character of <code>t</code>, duplicates included. Return <code>""</code> if none exists.
        </p>
        <ul>
          <li>
            If <code>t</code> has two <code>a</code>s, the window needs at least two <code>a</code>s.
          </li>
          <li>The answer is guaranteed unique when it exists.</li>
          <li>Characters are upper- and lowercase English letters (case-sensitive).</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ s.length, t.length ≤ 10⁵</code>. Target: O(m + n).
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input={'s = "ADOBECODEBANC", t = "ABC"'} output={'"BANC"'}>
          <code>"BANC"</code> (length 4) contains <code>A</code>, <code>B</code> and <code>C</code>; no shorter window does.
        </Example>
        <Example n={2} input={'s = "a", t = "a"'} output={'"a"'} />
        <Example n={3} input={'s = "a", t = "aa"'} output={'""'}>
          <code>t</code> needs two <code>a</code>s but <code>s</code> has only one.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          For every start <code>i</code>, extend <code>j</code> until the substring covers <code>t</code>; that’s the shortest
          window starting at <code>i</code>. Keep the overall shortest.
        </p>
        <Mermaid
          caption="Shortest covering window from each start."
          chart={`
            flowchart TD
              A["need = Counter(t), i = 0"] --> B["j = i"]
              B --> C{"s[i..j] covers t?"}
              C -- yes --> D["update best if shorter<br/>i += 1"]
              D --> B
              C -- no --> E["j += 1"]
              E --> F{"j < n and window<br/>shorter than best?"}
              F -- yes --> C
              F -- no --> G["i += 1"]
              G --> B
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            from collections import Counter

            class Solution:
                def minWindow(self, s: str, t: str) -> str:
                    need = Counter(t)
                    best = ""
                    for i in range(len(s)):
                        for j in range(i, len(s)):
                            sub = s[i:j + 1]
                            if best and len(sub) >= len(best):
                                break
                            if not need - Counter(sub):  # sub covers t
                                best = sub
                                break
                    return best
          `}
        />
        <Complexity time="O(n³)" space="O(n)" note="O(n²) windows, each rebuilt and counted in O(n)." />
      </Section>

      <Section title="Optimal: expand / shrink with have–need counts" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Let <code>need</code> be the character counts of <code>t</code> and <code>required</code> the number of distinct
            characters in it. Maintain counts for the window and <code>have</code> = how many distinct characters currently
            meet their requirement. The window is valid exactly when <code>have == required</code>.
          </p>
          <ul>
            <li>
              <strong>Expand</strong> <code>r</code> until the window is valid.
            </li>
            <li>
              <strong>Shrink</strong> <code>l</code> while it stays valid, recording each valid window — the last one before
              it breaks is the shortest ending at <code>r</code>.
            </li>
          </ul>
          <Callout variant="insight" title="Why have, not a full comparison">
            <p>
              <code>have</code> only changes when a count crosses its requirement: it rises when{' '}
              <code>window[c] == need[c]</code> after adding, and falls when <code>window[c] &lt; need[c]</code> after
              removing. Extra copies (e.g. a second <code>B</code>) don’t touch it. Validity is then an O(1) check.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Expand r; while the window is valid, record it and shrink l."
            chart={`
              flowchart TD
                A["need = Counter(t), have = 0<br/>required = len(need), l = 0"] --> B["for r in range(len(s))"]
                B --> C["window[s[r]] += 1<br/>if it now equals need: have += 1"]
                C --> D{"have == required?"}
                D -- yes --> E["record [l, r] if shorter"]
                E --> F["window[s[l]] -= 1<br/>if below need: have -= 1<br/>l += 1"]
                F --> D
                D -- no --> B
                B -- done --> G["return best window or empty"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>s = "ADOBECODEBANC"</code>, <code>t = "ABC"</code> → <code>need = {'{A: 1, B: 1, C: 1}'}</code>,{' '}
            <code>required = 3</code>
          </p>
          <ArrayTrace
            caption="Shaded = window [l, r]. Blue = character that changed have. Green = answer."
            steps={[
              { array: 'ADOBECODEBANC', pointers: { l: 0, r: 5 }, window: [0, 5], highlight: [5], note: 'Expand r = 0..5. C at r = 5 completes the set → valid. Record "ADOBEC" (6).', state: 'have = 3/3, best = "ADOBEC"' },
              { array: 'ADOBECODEBANC', pointers: { l: 1, r: 5 }, window: [1, 5], highlight: [0], note: 'Shrink: drop A → window[A] = 0 < 1 → have = 2. Invalid; stop shrinking.', state: 'have = 2/3, best = "ADOBEC"' },
              { array: 'ADOBECODEBANC', pointers: { l: 1, r: 10 }, window: [1, 10], highlight: [10], note: 'Expand r = 6..10. A at r = 10 → valid again. Length 10, not better.', state: 'have = 3/3, window[B] = 2' },
              { array: 'ADOBECODEBANC', pointers: { l: 6, r: 10 }, window: [6, 10], highlight: [5], note: 'Shrink past D, O, B (B: 2 → 1, still OK), E to "CODEBA" (6, not shorter). Drop C → have = 2, l = 6.', state: 'have = 2/3, best = "ADOBEC"' },
              { array: 'ADOBECODEBANC', pointers: { l: 6, r: 12 }, window: [6, 12], highlight: [12], note: 'Expand r = 11, 12. C at r = 12 → valid: "ODEBANC" (7).', state: 'have = 3/3, best = "ADOBEC"' },
              { array: 'ADOBECODEBANC', pointers: { l: 9, r: 12 }, window: [9, 12], found: [9, 10, 11, 12], note: 'Shrink past O, D, E: "EBANC" (5) then "BANC" (4) become best. Dropping B breaks it. s is exhausted → return "BANC".', state: 'have = 2/3, best = "BANC"' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[11, 12, 13, 14, 15, 16, 17, 18, 19, 20]}
            code={`
              from collections import Counter

              class Solution:
                  def minWindow(self, s: str, t: str) -> str:
                      need = Counter(t)
                      window = {}
                      have, required = 0, len(need)
                      best, best_len = (0, 0), float("inf")
                      l = 0
                      for r, ch in enumerate(s):
                          window[ch] = window.get(ch, 0) + 1
                          if ch in need and window[ch] == need[ch]:
                              have += 1
                          while have == required:
                              if r - l + 1 < best_len:
                                  best, best_len = (l, r), r - l + 1
                              window[s[l]] -= 1
                              if s[l] in need and window[s[l]] < need[s[l]]:
                                  have -= 1
                              l += 1
                      l, r = best
                      return s[l:r + 1] if best_len != float("inf") else ""
            `}
          />
          <Complexity time="O(m + n)" space="O(k)" note="m = len(s), n = len(t) (building need); k = distinct characters." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n³)</code>, <code>O(n)</code>, 'Recounts every substring'],
            ['Window + full count compare', <code>O(52 · m)</code>, <code>O(52)</code>, 'Compares all letter counts each step'],
            ['Window + have / need', <code>O(m + n)</code>, <code>O(k)</code>, 'Best: O(1) validity check'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Shortest window satisfying a condition” → expand until valid, shrink while valid, record inside the shrink loop.',
          'Count satisfied distinct characters (have) instead of comparing whole maps.',
          'Only adjust have when a count crosses its threshold — surplus copies don’t matter.',
          'Store the best window as indices, and handle the “no window” case (return "").',
        ]}
      />

      <References
        items={[
          { title: '76. Minimum Window Substring', source: 'LeetCode', url: 'https://leetcode.com/problems/minimum-window-substring/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
