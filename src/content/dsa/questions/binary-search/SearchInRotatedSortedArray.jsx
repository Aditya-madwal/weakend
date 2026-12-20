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

export default function SearchInRotatedSortedArray() {
  return (
    <>
      <Lead>
        Find a target’s index in a rotated sorted array in O(log n). Whatever <code>m</code> is, at least one half of{' '}
        <code>[l, r]</code> is <strong>sorted</strong>; check whether the target lies in that half and discard the other.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          An ascending array of distinct integers may have been rotated at an unknown pivot (e.g.{' '}
          <code>[0, 1, 2, 4, 5, 6, 7]</code> → <code>[4, 5, 6, 7, 0, 1, 2]</code>). Given <code>nums</code> and{' '}
          <code>target</code>, return the target’s index, or <code>-1</code> if it’s absent.
        </p>
        <ul>
          <li>All values are distinct.</li>
          <li>The solution must run in O(log n) time.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ n ≤ 5000</code>, <code>-10⁴ ≤ nums[i], target ≤ 10⁴</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [4, 5, 6, 7, 0, 1, 2], target = 0" output="4" />
        <Example n={2} input="nums = [4, 5, 6, 7, 0, 1, 2], target = 3" output="-1">
          3 isn’t in the array.
        </Example>
        <Example n={3} input="nums = [1], target = 0" output="-1">
          Single element, no match.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Scan every index and return the one holding the target.</p>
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
        <Complexity time="O(n)" space="O(1)" />
      </Section>

      <Section title="Optimal: one binary search, pick the sorted half" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Splitting a rotated array at <code>m</code> leaves one half fully sorted (the rotation point can only be in one
            of them). For a sorted half you can test membership with two comparisons:
          </p>
          <ul>
            <li>
              <code>nums[l] ≤ nums[m]</code> → left half sorted. Target in <code>[nums[l], nums[m])</code>? Go left, else go
              right.
            </li>
            <li>
              Otherwise right half sorted. Target in <code>(nums[m], nums[r]]</code>? Go right, else go left.
            </li>
          </ul>
          <Callout variant="insight" title="Why <= in nums[l] <= nums[m]?">
            <p>
              When <code>l == m</code> (two elements left), the left “half” is just <code>nums[m]</code> itself, which is
              trivially sorted. Using <code>&lt;</code> would wrongly classify it as unsorted and check the wrong side.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Decide which half is sorted, then whether the target is inside it."
            chart={`
              flowchart TD
                A["l = 0, r = n - 1"] --> B{"l <= r?"}
                B -- no --> Z["return -1"]
                B -- yes --> C["m = (l + r) // 2"]
                C --> D{"nums[m] == target?"}
                D -- yes --> Y["return m"]
                D -- no --> E{"nums[l] <= nums[m]?<br/>(left half sorted)"}
                E -- yes --> F{"nums[l] <= target < nums[m]?"}
                F -- yes --> G["r = m - 1"]
                F -- no --> H["l = m + 1"]
                E -- no --> I{"nums[m] < target <= nums[r]?"}
                I -- yes --> H
                I -- no --> G
                G --> B
                H --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [4, 5, 6, 7, 0, 1, 2]</code>, <code>target = 0</code>
          </p>
          <ArrayTrace
            caption="Shaded = the sorted half being tested, blue = nums[m], grey = eliminated, green = found."
            steps={[
              { array: nums, pointers: { l: 0, m: 3, r: 6 }, window: [0, 3], highlight: [3], note: 'nums[3] = 7 ≠ 0. nums[0] = 4 ≤ 7 → left [4..7] sorted. Is 4 ≤ 0 < 7? No → l = 4.' },
              { array: nums, pointers: { l: 4, m: 5, r: 6 }, window: [4, 5], highlight: [5], dim: [0, 1, 2, 3], note: 'nums[5] = 1 ≠ 0. nums[4] = 0 ≤ 1 → left [0..1] sorted. Is 0 ≤ 0 < 1? Yes → r = 4.' },
              { array: nums, pointers: { l: 4, m: 4, r: 4 }, found: [4], dim: [0, 1, 2, 3, 5, 6], note: 'nums[4] = 0 == target → return 4.' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[8, 9, 10, 11, 12, 13, 14, 15, 16, 17]}
            code={`
              class Solution:
                  def search(self, nums: list[int], target: int) -> int:
                      l, r = 0, len(nums) - 1
                      while l <= r:
                          m = (l + r) // 2
                          if nums[m] == target:
                              return m
                          if nums[l] <= nums[m]:              # left half sorted
                              if nums[l] <= target < nums[m]:
                                  r = m - 1
                              else:
                                  l = m + 1
                          else:                               # right half sorted
                              if nums[m] < target <= nums[r]:
                                  l = m + 1
                              else:
                                  r = m - 1
                      return -1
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
            ['Find pivot, then binary search one run', <code>O(log n)</code>, <code>O(1)</code>, 'Two passes: reuse Find Minimum, then classic search'],
            ['One-pass sorted-half search', <code>O(log n)</code>, <code>O(1)</code>, 'Single loop; careful with the boundary comparisons'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'In a rotated sorted array, one side of any midpoint is sorted; use it to decide where the target can be.',
          'Left sorted: nums[l] <= nums[m]. Then test nums[l] <= target < nums[m]; mirror it for the right half.',
          'The <= in nums[l] <= nums[m] handles l == m; getting it wrong fails on two-element windows.',
          'Alternative: find the rotation point first (LeetCode 153), then binary search the correct run.',
        ]}
      />

      <References
        items={[
          { title: '33. Search in Rotated Sorted Array', source: 'LeetCode', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
