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

const H = [1, 8, 6, 2, 5, 4, 8, 3, 7]

export default function ContainerWithMostWater() {
  return (
    <>
      <Lead>
        Pick two vertical lines that hold the most water between them. Start with the widest container and greedily{' '}
        <strong>move the shorter wall inward</strong>; this provably never skips the best pair.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an array <code>height</code> where <code>height[i]</code> is the height of a vertical line at <code>x = i</code>,
          choose two lines that, together with the x-axis, form the container holding the most water. Return that amount.
        </p>
        <ul>
          <li>
            Area of lines <code>i &lt; j</code> = <code>min(height[i], height[j]) × (j − i)</code>.
          </li>
          <li>The container can’t be tilted; lines in between don’t matter.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>2 ≤ n ≤ 10⁵</code>, <code>0 ≤ height[i] ≤ 10⁴</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="height = [1, 8, 6, 2, 5, 4, 8, 3, 7]" output="49">
          Lines at index 1 (height 8) and 8 (height 7): <code>min(8, 7) × 7 = 49</code>.
        </Example>
        <Example n={2} input="height = [1, 1]" output="1">
          Edge case: only one possible container, <code>1 × 1</code>.
        </Example>
        <Example n={3} input="height = [4, 3, 2, 1, 4]" output="16">
          The two outer 4s: <code>4 × 4 = 16</code>. Taller middle lines can’t compensate for lost width.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Compute the area for every pair of lines and keep the maximum.</p>
        <Mermaid
          caption="Evaluate all n(n − 1)/2 pairs."
          chart={`
            flowchart TD
              A["best = 0"] --> B["for each pair i < j"]
              B --> C["area = min(h[i], h[j]) * (j - i)"]
              C --> D["best = max(best, area)"]
              D --> B
              B -- "all pairs done" --> E["return best"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def maxArea(self, height: list[int]) -> int:
                    n = len(height)
                    best = 0
                    for i in range(n):
                        for j in range(i + 1, n):
                            best = max(best, min(height[i], height[j]) * (j - i))
                    return best
          `}
        />
        <Complexity time="O(n²)" space="O(1)" note="~5 billion pairs at n = 10⁵: times out." />
      </Section>

      <Section title="Optimal: two pointers (move the shorter wall)" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Begin with <code>l = 0</code>, <code>r = n − 1</code>: the widest container. Every later container is narrower, so
            it can only win by having a taller limiting wall. The water level is set by the <em>shorter</em> wall, so that’s
            the one to replace.
          </p>
          <Callout variant="insight" title="Why moving the shorter wall is safe">
            <p>
              Say <code>height[l] ≤ height[r]</code>. Any other container that uses <code>l</code> pairs it with some{' '}
              <code>r′ &lt; r</code>. Its width is smaller, and its height is <code>min(height[l], height[r′]) ≤ height[l]</code>
              , still capped by <code>l</code>. So every container using <code>l</code> is no larger than the current one, which
              we’ve already recorded. Discarding <code>l</code> loses nothing. Moving the taller wall instead could only keep or
              lower the cap while losing width.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Record the area, then drop the wall that limits it."
            chart={`
              flowchart TD
                A["l = 0, r = n - 1, best = 0"] --> B{"l < r?"}
                B -- no --> Z["return best"]
                B -- yes --> C["area = min(h[l], h[r]) * (r - l)<br/>best = max(best, area)"]
                C --> D{"h[l] < h[r]?"}
                D -- yes --> E["l += 1"]
                D -- no --> F["r -= 1"]
                E --> B
                F --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>height = [1, 8, 6, 2, 5, 4, 8, 3, 7]</code>
          </p>
          <ArrayTrace
            caption="Blue = current walls, green = best pair, grey = discarded walls."
            steps={[
              { array: H, pointers: { l: 0, r: 8 }, highlight: [0, 8], note: 'min(1, 7) × 8 = 8. Left wall (1) is shorter → l += 1.', state: 'best = 8' },
              { array: H, pointers: { l: 1, r: 8 }, found: [1, 8], dim: [0], note: 'min(8, 7) × 7 = 49 → new best. Right wall (7) is shorter → r -= 1.', state: 'best = 49' },
              { array: H, pointers: { l: 1, r: 7 }, highlight: [1, 7], dim: [0, 8], note: 'min(8, 3) × 6 = 18. Right is shorter → r -= 1.', state: 'best = 49' },
              { array: H, pointers: { l: 1, r: 6 }, highlight: [1, 6], dim: [0, 7, 8], note: 'min(8, 8) × 5 = 40. Tie → either side works; the code moves r.', state: 'best = 49' },
              { array: H, pointers: { l: 1, r: 2 }, highlight: [1, 2], dim: [0, 3, 4, 5, 6, 7, 8], note: 'r continues 5 → 2 with areas 16, 15, 4, 6 (each time h[r] < 8). Then r = 1 = l and the loop ends.', state: 'best = 49' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[6, 7, 8, 9, 10, 11, 12]}
            code={`
              class Solution:
                  def maxArea(self, height: list[int]) -> int:
                      l, r = 0, len(height) - 1
                      best = 0
                      while l < r:
                          area = min(height[l], height[r]) * (r - l)
                          best = max(best, area)
                          if height[l] < height[r]:
                              l += 1
                          else:
                              r -= 1
                      return best
            `}
          />
          <Complexity time="O(n)" space="O(1)" note="One pointer moves per iteration: n − 1 iterations total." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n²)</code>, <code>O(1)</code>, 'Checks all pairs; times out'],
            ['Two pointers', <code>O(n)</code>, <code>O(1)</code>, 'Greedy; each step discards a wall that can’t do better'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Maximise over pairs with a width term → start widest and shrink with two pointers.',
          'Always move the shorter wall: it caps every container it could still be part of.',
          'On ties, moving either pointer is correct.',
          'Don’t confuse with Trapping Rain Water: here only two lines matter and the middle is ignored.',
        ]}
      />

      <References
        items={[
          { title: '11. Container With Most Water', source: 'LeetCode', url: 'https://leetcode.com/problems/container-with-most-water/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
