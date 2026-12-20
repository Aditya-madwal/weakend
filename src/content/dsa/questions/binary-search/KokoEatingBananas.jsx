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

const speeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

export default function KokoEatingBananas() {
  return (
    <>
      <Lead>
        Find the slowest eating speed that still finishes all piles within <code>h</code> hours. There’s no sorted array
        here: you <strong>binary search on the answer</strong>, because “can she finish at speed k?” flips from no to yes
        exactly once as k grows.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          There are <code>n</code> piles of bananas, <code>piles[i]</code> in pile <code>i</code>. Koko picks a speed{' '}
          <code>k</code> (bananas per hour). Each hour she eats up to <code>k</code> bananas from one pile; if the pile has
          fewer, she finishes it and waits out the rest of that hour. Return the minimum integer <code>k</code> that lets her
          finish everything within <code>h</code> hours.
        </p>
        <ul>
          <li>A pile of size <code>p</code> takes <code>ceil(p / k)</code> hours.</li>
          <li>
            <code>h ≥ n</code>, so an answer always exists (at <code>k = max(piles)</code> every pile takes one hour).
          </li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ n ≤ 10⁴</code>, <code>n ≤ h ≤ 10⁹</code>, <code>1 ≤ piles[i] ≤ 10⁹</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="piles = [3, 6, 7, 11], h = 8" output="4">
          At <code>k = 4</code>: 1 + 2 + 2 + 3 = 8 hours. At <code>k = 3</code>: 1 + 2 + 3 + 4 = 10 hours, too slow.
        </Example>
        <Example n={2} input="piles = [30, 11, 23, 4, 20], h = 5" output="30">
          <code>h = n</code>: each pile must take exactly one hour, so <code>k = max(piles)</code>.
        </Example>
        <Example n={3} input="piles = [30, 11, 23, 4, 20], h = 6" output="23">
          At 23: 2 + 1 + 1 + 1 + 1 = 6 hours. At 22: 30 and 23 both need 2 hours → 7.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Try speeds 1, 2, 3, … and return the first one whose total hours fit in <code>h</code>.</p>
        <Mermaid
          caption="Linear search over speeds."
          chart={`
            flowchart TD
              A["k = 1"] --> B["hours = sum of ceil(p / k)"]
              B --> C{"hours <= h?"}
              C -- yes --> D["return k"]
              C -- no --> E["k += 1"]
              E --> B
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            import math

            class Solution:
                def minEatingSpeed(self, piles: list[int], h: int) -> int:
                    for k in range(1, max(piles) + 1):
                        hours = sum(math.ceil(p / k) for p in piles)
                        if hours <= h:
                            return k
                    return max(piles)
          `}
        />
        <Complexity time="O(n · max(piles))" space="O(1)" note="Up to 10⁹ speeds × 10⁴ piles: hopeless." />
      </Section>

      <Section title="Optimal: binary search on the answer" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            <code>hours(k) = Σ ceil(p / k)</code> never increases as <code>k</code> grows. So over the range{' '}
            <code>[1, max(piles)]</code>, the predicate <code>hours(k) ≤ h</code> looks like{' '}
            <code>F F F … F T T … T</code>. Binary search finds the first <code>T</code>.
          </p>
          <Callout variant="insight" title="Search the answer space">
            <p>
              Whenever the question is “the minimum x such that something is feasible” and feasibility is monotonic in x, binary
              search over x and evaluate feasibility in the loop. Here each check costs O(n).
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Feasible → record and go left; infeasible → go right."
            chart={`
              flowchart TD
                A["l = 1, r = max(piles), res = r"] --> B{"l <= r?"}
                B -- no --> G["return res"]
                B -- yes --> C["k = (l + r) // 2<br/>hours = sum of ceil(p / k)"]
                C --> D{"hours <= h?"}
                D -- yes --> E["res = k<br/>r = k - 1"]
                D -- no --> F["l = k + 1"]
                E --> B
                F --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>piles = [3, 6, 7, 11]</code>, <code>h = 8</code>. Cells are candidate speeds 1 … 11; <code>m</code> is the
            speed <code>k</code> being tested.
          </p>
          <ArrayTrace
            showIndex={false}
            caption="Blue = speed tested, grey = eliminated, green = answer."
            steps={[
              { array: speeds, pointers: { l: 0, m: 5, r: 10 }, highlight: [5], note: 'k = 6: hours = 1 + 1 + 2 + 2 = 6 ≤ 8 → feasible. res = 6, r = 5.', state: 'res = 6' },
              { array: speeds, pointers: { l: 0, m: 2, r: 4 }, highlight: [2], dim: [5, 6, 7, 8, 9, 10], note: 'k = 3: hours = 1 + 2 + 3 + 4 = 10 > 8 → too slow. l = 4.', state: 'res = 6' },
              { array: speeds, pointers: { l: 3, m: 3, r: 4 }, highlight: [3], dim: [0, 1, 2, 5, 6, 7, 8, 9, 10], note: 'k = 4: hours = 1 + 2 + 2 + 3 = 8 ≤ 8 → feasible. res = 4, r = 3.', state: 'res = 4' },
              { array: speeds, pointers: { r: 2, l: 3 }, found: [3], dim: [0, 1, 2, 4, 5, 6, 7, 8, 9, 10], note: 'l = 4 > r = 3 → stop. Return 4.', state: 'res = 4' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[3, 7, 8, 9, 10]}
            code={`
              class Solution:
                  def minEatingSpeed(self, piles: list[int], h: int) -> int:
                      l, r = 1, max(piles)
                      res = r
                      while l <= r:
                          k = (l + r) // 2
                          hours = sum((p + k - 1) // k for p in piles)  # ceil(p / k)
                          if hours <= h:
                              res = k
                              r = k - 1
                          else:
                              l = k + 1
                      return res
            `}
          />
          <Complexity time="O(n · log(max(piles)))" space="O(1)" note="~30 feasibility checks for max(piles) = 10⁹." />
          <Callout variant="note" title="Integer ceiling">
            <p>
              <code>(p + k - 1) // k</code> is <code>ceil(p / k)</code> without floats. <code>math.ceil(p / k)</code> also works
              in Python for these sizes, but integer arithmetic avoids precision issues.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Try every speed', <code>O(n · max(piles))</code>, <code>O(1)</code>, 'Times out on large piles'],
            ['Binary search on k', <code>O(n · log(max(piles)))</code>, <code>O(1)</code>, 'Relies on hours(k) being monotonic'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Minimum value that satisfies a condition” + monotonic condition → binary search on the answer.',
          'Bounds: lowest possible answer (1) to one that is always feasible (max(piles)).',
          'On a feasible k, record it and keep searching left; on an infeasible k, go right.',
          'Use (p + k - 1) // k for an integer ceiling.',
        ]}
      />

      <References
        items={[
          { title: '875. Koko Eating Bananas', source: 'LeetCode', url: 'https://leetcode.com/problems/koko-eating-bananas/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
