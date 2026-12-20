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

export default function BinarySearch() {
  return (
    <>
      <Lead>
        Find a target’s index in a sorted array in O(log n). The template every other binary-search problem builds on: keep a
        window <code>[l, r]</code> that must contain the answer and <strong>halve it</strong> each step.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an array <code>nums</code> sorted in ascending order and an integer <code>target</code>, return the index of{' '}
          <code>target</code>, or <code>-1</code> if it isn’t present.
        </p>
        <ul>
          <li>All values are distinct.</li>
          <li>The solution must run in O(log n) time.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ nums.length ≤ 10⁴</code>, <code>-10⁴ &lt; nums[i], target &lt; 10⁴</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [-1, 0, 3, 5, 9, 12], target = 9" output="4">
          <code>nums[4] = 9</code>.
        </Example>
        <Example n={2} input="nums = [-1, 0, 3, 5, 9, 12], target = 2" output="-1">
          2 would sit between 0 and 3, but it isn’t in the array.
        </Example>
        <Example n={3} input="nums = [5], target = 5" output="0">
          Single element: <code>l = r = 0</code> on the first check.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Scan left to right and return the first index whose value equals the target. Ignores the fact that the array is sorted.</p>
        <Mermaid
          caption="Linear scan."
          chart={`
            flowchart TD
              A["i = 0"] --> B{"i < n?"}
              B -- no --> F["return -1"]
              B -- yes --> C{"nums[i] == target?"}
              C -- yes --> D["return i"]
              C -- no --> E["i += 1"]
              E --> B
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def search(self, nums: list[int], target: int) -> int:
                    for i, x in enumerate(nums):
                        if x == target:
                            return i
                    return -1
          `}
        />
        <Complexity time="O(n)" space="O(1)" note="Correct, but fails the O(log n) requirement." />
      </Section>

      <Section title="Optimal: classic binary search" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Compare the target with the middle element. Because the array is sorted, one comparison tells you which half can’t
            contain the target, so you discard it. Each step halves the window: 10⁴ elements need at most ~14 checks.
          </p>
          <Callout variant="insight" title="The loop invariant">
            <p>
              If the target exists, it is always inside <code>[l, r]</code>. Use <code>while l &lt;= r</code> (the window still
              has one element when <code>l == r</code>) and move past <code>m</code> with <code>m + 1</code> /{' '}
              <code>m - 1</code>, since <code>nums[m]</code> has already been checked.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Halve the window until the target is found or the window is empty."
            chart={`
              flowchart TD
                A["l = 0, r = n - 1"] --> B{"l <= r?"}
                B -- no --> G["return -1"]
                B -- yes --> C["m = l + (r - l) // 2"]
                C --> D{"nums[m] vs target"}
                D -- equal --> E["return m"]
                D -- less --> F["l = m + 1"]
                D -- greater --> H["r = m - 1"]
                F --> B
                H --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [-1, 0, 3, 5, 9, 12]</code>, <code>target = 12</code>
          </p>
          <ArrayTrace
            caption="Blue = middle element being compared, grey = eliminated, green = found."
            steps={[
              { array: [-1, 0, 3, 5, 9, 12], pointers: { l: 0, m: 2, r: 5 }, highlight: [2], note: 'nums[2] = 3 < 12 → target is to the right. l = 3.' },
              { array: [-1, 0, 3, 5, 9, 12], pointers: { l: 3, m: 4, r: 5 }, highlight: [4], dim: [0, 1, 2], note: 'nums[4] = 9 < 12 → l = 5.' },
              { array: [-1, 0, 3, 5, 9, 12], pointers: { l: 5, m: 5, r: 5 }, found: [5], dim: [0, 1, 2, 3, 4], note: 'nums[5] = 12 == target → return 5.' },
            ]}
          />
          <p>
            Miss case: <code>target = 2</code>.
          </p>
          <ArrayTrace
            steps={[
              { array: [-1, 0, 3, 5, 9, 12], pointers: { l: 0, m: 2, r: 5 }, highlight: [2], note: 'nums[2] = 3 > 2 → r = 1.' },
              { array: [-1, 0, 3, 5, 9, 12], pointers: { l: 0, m: 0, r: 1 }, highlight: [0], dim: [2, 3, 4, 5], note: 'nums[0] = -1 < 2 → l = 1.' },
              { array: [-1, 0, 3, 5, 9, 12], pointers: { l: 1, m: 1, r: 1 }, highlight: [1], dim: [0, 2, 3, 4, 5], note: 'nums[1] = 0 < 2 → l = 2.' },
              { array: [-1, 0, 3, 5, 9, 12], pointers: { r: 1, l: 2 }, dim: [0, 1, 2, 3, 4, 5], note: 'l = 2 > r = 1 → window empty, return -1.' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[3, 4, 5, 8, 9, 10, 11]}
            code={`
              class Solution:
                  def search(self, nums: list[int], target: int) -> int:
                      l, r = 0, len(nums) - 1
                      while l <= r:
                          m = l + (r - l) // 2
                          if nums[m] == target:
                              return m
                          if nums[m] < target:
                              l = m + 1
                          else:
                              r = m - 1
                      return -1
            `}
          />
          <Complexity time="O(log n)" space="O(1)" note="The window halves every iteration." />
          <Callout variant="note" title="Overflow-safe midpoint">
            <p>
              <code>l + (r - l) // 2</code> equals <code>(l + r) // 2</code> but never computes <code>l + r</code>. Python ints
              don’t overflow, so either works here; in Java/C++ with 32-bit ints, <code>l + r</code> can exceed{' '}
              <code>2³¹ − 1</code>, so use the safe form there.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Linear scan', <code>O(n)</code>, <code>O(1)</code>, 'Works on unsorted data; ignores the ordering'],
            ['Binary search', <code>O(log n)</code>, <code>O(1)</code>, 'Requires sorted input; ~14 steps for 10⁴ elements'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Sorted input + “find” → binary search; each comparison discards half the window.',
          'Inclusive window: while l <= r with l = m + 1 and r = m - 1. Mixing conventions causes infinite loops or skipped elements.',
          'Use m = l + (r - l) // 2 in fixed-width-integer languages to avoid overflow.',
          'When the loop ends without a match, l is the insertion point (useful for Search Insert Position).',
        ]}
      />

      <References
        items={[
          { title: '704. Binary Search', source: 'LeetCode', url: 'https://leetcode.com/problems/binary-search/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
