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

const nums = [4, 5, 6, 7, 0, 1, 2]

export default function FindMinimumInRotatedSortedArray() {
  return (
    <>
      <Lead>
        Find the smallest value in a sorted array that has been rotated. The minimum is the rotation point; comparing{' '}
        <code>nums[m]</code> with <code>nums[r]</code> tells you which side of <code>m</code> it’s on, so binary search
        finds it in O(log n).
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          An ascending array of distinct integers was rotated between 1 and <code>n</code> times (e.g.{' '}
          <code>[0, 1, 2, 4, 5, 6, 7]</code> → <code>[4, 5, 6, 7, 0, 1, 2]</code>). Return its minimum element.
        </p>
        <ul>
          <li>All values are unique.</li>
          <li>
            Rotating <code>n</code> times gives back the original sorted array.
          </li>
          <li>The solution must run in O(log n) time.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ n ≤ 5000</code>, <code>-5000 ≤ nums[i] ≤ 5000</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [3, 4, 5, 1, 2]" output="1">
          Original <code>[1, 2, 3, 4, 5]</code> rotated 3 times.
        </Example>
        <Example n={2} input="nums = [4, 5, 6, 7, 0, 1, 2]" output="0" />
        <Example n={3} input="nums = [11, 13, 15, 17]" output="11">
          Rotated <code>n</code> times → not rotated at all; the minimum is the first element.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Scan the whole array and keep the smallest value seen.</p>
        <Mermaid
          caption="Linear minimum."
          chart={`
            flowchart TD
              A["best = nums[0]"] --> B["for x in nums"]
              B --> C{"x < best?"}
              C -- yes --> D["best = x"]
              C -- no --> B
              D --> B
              B -->|done| E["return best"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def findMin(self, nums: list[int]) -> int:
                    best = nums[0]
                    for x in nums:
                        best = min(best, x)
                    return best
          `}
        />
        <Complexity time="O(n)" space="O(1)" note="Equivalent to min(nums); misses the O(log n) requirement." />
      </Section>

      <Section title="Optimal: compare the middle with the right end" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            A rotated array is two sorted runs: a left run of large values and a right run of small values. The minimum is the
            first element of the right run.
          </p>
          <ul>
            <li>
              <code>nums[m] &gt; nums[r]</code>: <code>m</code> is in the left (large) run, so the minimum is strictly to the
              right → <code>l = m + 1</code>.
            </li>
            <li>
              <code>nums[m] &lt; nums[r]</code>: <code>m..r</code> is sorted, so the minimum is at <code>m</code> or to its
              left → <code>r = m</code> (keep <code>m</code>).
            </li>
          </ul>
          <Callout variant="insight" title="Why compare with the right end, not the left?">
            <p>
              <code>nums[r]</code> always belongs to the right run, so the comparison is unambiguous. Comparing with{' '}
              <code>nums[l]</code> breaks on an unrotated array: <code>nums[m] &gt; nums[l]</code> would push you right, away
              from the minimum at index 0.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Shrink until l == r; that index holds the minimum."
            chart={`
              flowchart TD
                A["l = 0, r = n - 1"] --> B{"l < r?"}
                B -- no --> G["return nums[l]"]
                B -- yes --> C["m = (l + r) // 2"]
                C --> D{"nums[m] > nums[r]?"}
                D -- yes --> E["l = m + 1"]
                D -- no --> F["r = m"]
                E --> B
                F --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [4, 5, 6, 7, 0, 1, 2]</code>
          </p>
          <ArrayTrace
            caption="Blue = nums[m] being compared with nums[r], grey = eliminated, green = minimum."
            steps={[
              { array: nums, pointers: { l: 0, m: 3, r: 6 }, highlight: [3, 6], note: 'nums[3] = 7 > nums[6] = 2 → minimum is right of m. l = 4.' },
              { array: nums, pointers: { l: 4, m: 5, r: 6 }, highlight: [5, 6], dim: [0, 1, 2, 3], note: 'nums[5] = 1 < nums[6] = 2 → m..r sorted. r = 5.' },
              { array: nums, pointers: { l: 4, m: 4, r: 5 }, highlight: [4, 5], dim: [0, 1, 2, 3, 6], note: 'nums[4] = 0 < nums[5] = 1 → r = 4.' },
              { array: nums, pointers: { l: 4, r: 4 }, found: [4], dim: [0, 1, 2, 3, 5, 6], note: 'l == r → return nums[4] = 0.' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[4, 6, 7, 8, 9]}
            code={`
              class Solution:
                  def findMin(self, nums: list[int]) -> int:
                      l, r = 0, len(nums) - 1
                      while l < r:
                          m = (l + r) // 2
                          if nums[m] > nums[r]:
                              l = m + 1   # min is strictly right of m
                          else:
                              r = m       # min is m or left of it
                      return nums[l]
            `}
          />
          <Complexity time="O(log n)" space="O(1)" />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Linear scan', <code>O(n)</code>, <code>O(1)</code>, 'Ignores the structure'],
            ['Binary search vs nums[r]', <code>O(log n)</code>, <code>O(1)</code>, 'Uses while l < r and r = m (not m - 1)'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'A rotated sorted array is two sorted runs; the minimum starts the second run.',
          'Compare nums[m] with nums[r]: greater → go right (l = m + 1), otherwise keep m (r = m).',
          'Use while l < r with r = m; the loop ends with l == r on the answer.',
          'The unrotated array is the edge case that breaks comparisons against nums[l].',
        ]}
      />

      <References
        items={[
          { title: '153. Find Minimum in Rotated Sorted Array', source: 'LeetCode', url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
