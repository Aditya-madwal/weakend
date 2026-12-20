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

const H = [2, 0, 3, 1, 0, 1, 2]

export default function TrappingRainWater() {
  return (
    <>
      <Lead>
        Compute how much rain an elevation map holds. Water above each bar is{' '}
        <code>min(tallest to the left, tallest to the right) − height</code>; the work is computing those maxima cheaply,
        ending with <strong>two pointers that need only O(1) space</strong>.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given <code>n</code> non-negative integers <code>height</code> describing bars of width 1, return the total units of
          water trapped between the bars after it rains.
        </p>
        <ul>
          <li>Water escapes over the two outer edges; it can’t pool past the first or last bar.</li>
          <li>
            Water at index <code>i</code> = <code>min(maxLeft(i), maxRight(i)) − height[i]</code>, where both maxima include{' '}
            <code>i</code> itself (so the value is never negative).
          </li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ n ≤ 2 · 10⁴</code>, <code>0 ≤ height[i] ≤ 10⁵</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]" output="6">
          Pools of 1 (index 2), 1 + 2 + 1 (indices 4–6) and 1 (index 9).
        </Example>
        <Example n={2} input="height = [4, 2, 0, 3, 2, 5]" output="9">
          The level between the 4 and the 5 is 4: water <code>2 + 4 + 1 + 2 = 9</code>.
        </Example>
        <Example n={3} input="height = [3]" output="0">
          Edge case: fewer than three bars can’t hold water.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>For every index, scan left and right to find the tallest bar on each side, then add the water above it.</p>
        <Mermaid
          caption="Two linear scans for every index."
          chart={`
            flowchart TD
              A["water = 0"] --> B["for i in 0..n-1"]
              B --> C["lm = max(height[0..i])"]
              C --> D["rm = max(height[i..n-1])"]
              D --> E["water += min(lm, rm) - height[i]"]
              E --> B
              B -- done --> F["return water"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def trap(self, height: list[int]) -> int:
                    n = len(height)
                    water = 0
                    for i in range(n):
                        left_max = max(height[: i + 1])
                        right_max = max(height[i:])
                        water += min(left_max, right_max) - height[i]
                    return water
          `}
        />
        <Complexity time="O(n²)" space="O(1)" note="The slices allocate, but an index loop gives the same idea in O(1)." />
      </Section>

      <Section title="Better: prefix and suffix max arrays" eyebrow="Approach 2">
        <p>
          The brute force recomputes the same maxima over and over. Precompute them once: <code>left_max[i]</code> sweeping
          left→right, <code>right_max[i]</code> sweeping right→left. Then each index is O(1).
        </p>
        <DataTable
          caption="For height = [2, 0, 3, 1, 0, 1, 2]: total = 6."
          columns={['i', '0', '1', '2', '3', '4', '5', '6']}
          rows={[
            ['height', '2', '0', '3', '1', '0', '1', '2'],
            ['left_max', '2', '2', '3', '3', '3', '3', '3'],
            ['right_max', '3', '3', '3', '2', '2', '2', '2'],
            ['water', '0', '2', '0', '1', '2', '1', '0'],
          ]}
        />
        <CodeBlock
          filename="prefix_suffix.py"
          highlight={[7, 8, 10, 11]}
          code={`
            class Solution:
                def trap(self, height: list[int]) -> int:
                    n = len(height)
                    left_max = [0] * n
                    right_max = [0] * n
                    left_max[0] = height[0]
                    for i in range(1, n):
                        left_max[i] = max(left_max[i - 1], height[i])
                    right_max[-1] = height[-1]
                    for i in range(n - 2, -1, -1):
                        right_max[i] = max(right_max[i + 1], height[i])
                    return sum(min(left_max[i], right_max[i]) - height[i] for i in range(n))
          `}
        />
        <Complexity time="O(n)" space="O(n)" note="Three passes, two extra arrays." />
      </Section>

      <Section title="Optimal: two pointers" eyebrow="Approach 3">
        <SubSection title="Intuition">
          <p>
            Water at an index depends only on the <em>smaller</em> of its two maxima. Keep pointers <code>l</code> and{' '}
            <code>r</code> with running maxima <code>left_max</code> (over <code>height[0..l]</code>) and{' '}
            <code>right_max</code> (over <code>height[r..n−1]</code>). Always process the side with the lower bar: its water is
            already fully determined.
          </p>
          <Callout variant="insight" title="Why the lower side is settled">
            <p>
              If <code>height[l] &lt; height[r]</code>, there is a bar of height <code>height[r]</code> to the right of{' '}
              <code>l</code>, so the true right maximum for <code>l</code> is at least that. Also <code>left_max</code> never
              exceeds <code>height[r]</code> here: every bar folded into it was lower than the right bar it was compared with, and{' '}
              <code>r</code> only moves inward once some left bar is at least as tall. So{' '}
              <code>min(maxLeft, maxRight) = left_max</code>, and the water at <code>l</code> is{' '}
              <code>left_max − height[l]</code>, without knowing anything else about the right side. The mirror holds for{' '}
              <code>r</code>.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Process the lower side; its own running max bounds its water."
            chart={`
              flowchart TD
                A["l = 0, r = n - 1<br/>left_max = right_max = 0"] --> B{"l < r?"}
                B -- no --> Z["return water"]
                B -- yes --> C{"h[l] < h[r]?"}
                C -- yes --> D["left_max = max(left_max, h[l])<br/>water += left_max - h[l]<br/>l += 1"]
                C -- no --> E["right_max = max(right_max, h[r])<br/>water += right_max - h[r]<br/>r -= 1"]
                D --> B
                E --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>height = [2, 0, 3, 1, 0, 1, 2]</code>
          </p>
          <ArrayTrace
            caption="Blue = bar being settled, green = bars that hold water, grey = already settled."
            steps={[
              { array: H, pointers: { l: 0, r: 6 }, highlight: [6], note: 'h[l] = 2 is not < h[r] = 2 → right side. right_max = 2, water += 2 − 2 = 0. r = 5.', state: 'left_max = 0, right_max = 2, water = 0' },
              { array: H, pointers: { l: 0, r: 5 }, found: [5], dim: [6], note: '2 not < 1 → right. right_max = 2, water += 2 − 1 = 1. r = 4.', state: 'left_max = 0, right_max = 2, water = 1' },
              { array: H, pointers: { l: 0, r: 4 }, found: [4, 5], dim: [6], note: '2 not < 0 → right. water += 2 − 0 = 2. r = 3.', state: 'left_max = 0, right_max = 2, water = 3' },
              { array: H, pointers: { l: 0, r: 3 }, found: [3, 4, 5], dim: [6], note: '2 not < 1 → right. water += 2 − 1 = 1. r = 2.', state: 'left_max = 0, right_max = 2, water = 4' },
              { array: H, pointers: { l: 0, r: 2 }, highlight: [0], found: [3, 4, 5], dim: [6], note: '2 < 3 → left side. left_max = 2, water += 2 − 2 = 0. l = 1.', state: 'left_max = 2, right_max = 2, water = 4' },
              { array: H, pointers: { l: 1, r: 2 }, found: [1, 3, 4, 5], dim: [0, 6], note: '0 < 3 → left. water += 2 − 0 = 2. l = 2 = r → stop. Answer 6.', state: 'left_max = 2, right_max = 2, water = 6' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[7, 8, 9, 10, 11, 12, 13, 14, 15]}
            code={`
              class Solution:
                  def trap(self, height: list[int]) -> int:
                      l, r = 0, len(height) - 1
                      left_max = right_max = 0
                      water = 0
                      while l < r:
                          if height[l] < height[r]:
                              left_max = max(left_max, height[l])
                              water += left_max - height[l]
                              l += 1
                          else:
                              right_max = max(right_max, height[r])
                              water += right_max - height[r]
                              r -= 1
                      return water
            `}
          />
          <Complexity time="O(n)" space="O(1)" note="Single pass; two running maxima replace the two arrays." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Per-index scan', <code>O(n²)</code>, <code>O(1)</code>, 'Recomputes maxima for every bar'],
            ['Prefix / suffix max', <code>O(n)</code>, <code>O(n)</code>, 'Easiest correct O(n); good stepping stone'],
            ['Monotonic stack', <code>O(n)</code>, <code>O(n)</code>, 'Fills water layer by layer between walls'],
            ['Two pointers', <code>O(n)</code>, <code>O(1)</code>, 'Best: the lower side’s running max is enough'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Per-cell answer = min(max left, max right) − height: reduce the problem to computing those maxima.',
          'Repeated range maxima → prefix/suffix arrays; then ask whether running values can replace them.',
          'Two pointers work because the lower side’s water depends only on its own running max.',
          'Include the current bar in its maxima so water is never negative.',
        ]}
      />

      <References
        items={[
          { title: '42. Trapping Rain Water', source: 'LeetCode', url: 'https://leetcode.com/problems/trapping-rain-water/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
