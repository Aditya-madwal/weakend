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
  KeyTakeaways,
  References,
} from '@/components/notes'

export default function MedianOfTwoSortedArrays() {
  return (
    <>
      <Lead>
        Find the median of two sorted arrays without merging them. Binary search for a <strong>partition</strong>: how many
        elements the left half takes from the smaller array. The right partition puts every left-half value ≤ every
        right-half value.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given sorted arrays <code>nums1</code> (size <code>m</code>) and <code>nums2</code> (size <code>n</code>), return
          the median of all <code>m + n</code> values combined.
        </p>
        <ul>
          <li>Odd total: the middle value. Even total: the mean of the two middle values.</li>
          <li>The solution must run in O(log(m + n)) time.</li>
          <li>One array may be empty (but not both).</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>0 ≤ m, n ≤ 1000</code>, <code>1 ≤ m + n ≤ 2000</code>,{' '}
          <code>-10⁶ ≤ nums1[i], nums2[i] ≤ 10⁶</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums1 = [1, 3], nums2 = [2]" output="2.0">
          Combined <code>[1, 2, 3]</code>; middle value is 2.
        </Example>
        <Example n={2} input="nums1 = [1, 2], nums2 = [3, 4]" output="2.5">
          Combined <code>[1, 2, 3, 4]</code>; <code>(2 + 3) / 2 = 2.5</code>.
        </Example>
        <Example n={3} input="nums1 = [], nums2 = [1]" output="1.0">
          Edge case: one array empty; the median comes entirely from the other.
        </Example>
      </Section>

      <Section title="Brute force: merge" eyebrow="Approach 1">
        <p>
          Merge the two arrays with two pointers (as in merge sort), then read the middle of the merged array.
        </p>
        <Mermaid
          caption="Two-pointer merge, then pick the middle."
          chart={`
            flowchart TD
              A["i = 0, j = 0, merged = []"] --> B{"both arrays<br/>have elements left?"}
              B -- yes --> C{"nums1[i] <= nums2[j]?"}
              C -- yes --> D["append nums1[i], i += 1"]
              C -- no --> E["append nums2[j], j += 1"]
              D --> B
              E --> B
              B -- no --> F["append the leftovers"]
              F --> G{"total odd?"}
              G -- yes --> H["return merged[total // 2]"]
              G -- no --> I["return mean of the<br/>two middle values"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def findMedianSortedArrays(self, nums1: list[int], nums2: list[int]) -> float:
                    merged, i, j = [], 0, 0
                    while i < len(nums1) and j < len(nums2):
                        if nums1[i] <= nums2[j]:
                            merged.append(nums1[i])
                            i += 1
                        else:
                            merged.append(nums2[j])
                            j += 1
                    merged.extend(nums1[i:])
                    merged.extend(nums2[j:])
                    total = len(merged)
                    if total % 2:
                        return float(merged[total // 2])
                    return (merged[total // 2 - 1] + merged[total // 2]) / 2
          `}
        />
        <Complexity time="O(m + n)" space="O(m + n)" note="Can be O(1) space by only counting to the middle, but time stays linear." />
      </Section>

      <Section title="Optimal: binary search the partition" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            The median splits the combined values into a left half of size <code>half = (m + n + 1) // 2</code> and a right
            half. If the left half takes <code>i</code> elements from <code>A</code> (the smaller array), it must take{' '}
            <code>j = half − i</code> from <code>B</code>. Only <code>i</code> is free, so binary search it over{' '}
            <code>[0, m]</code>.
          </p>
          <p>
            Let <code>Aleft = A[i−1]</code>, <code>Aright = A[i]</code>, <code>Bleft = B[j−1]</code>,{' '}
            <code>Bright = B[j]</code> (use ±∞ past the ends). Each array is sorted internally, so the partition is valid iff
            the cross conditions hold:
          </p>
          <ul>
            <li>
              <code>Aleft ≤ Bright</code> and <code>Bleft ≤ Aright</code> → done. Median = <code>max(Aleft, Bleft)</code>{' '}
              (odd) or the mean of that and <code>min(Aright, Bright)</code> (even).
            </li>
            <li>
              <code>Aleft &gt; Bright</code> → took too many from <code>A</code>: <code>r = i − 1</code>.
            </li>
            <li>
              <code>Bleft &gt; Aright</code> → took too few from <code>A</code>: <code>l = i + 1</code>.
            </li>
          </ul>
          <Callout variant="insight" title="Why search the smaller array?">
            <p>
              With <code>m ≤ n</code>, every <code>i</code> in <code>[0, m]</code> gives <code>j = half − i</code> in{' '}
              <code>[0, n]</code>, so <code>B</code> is never indexed out of range, and the search costs only{' '}
              <code>O(log(min(m, n)))</code>.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Adjust i until the left half's maxima are ≤ the right half's minima."
            chart={`
              flowchart TD
                A["swap so A is the smaller array<br/>half = (m + n + 1) // 2, l = 0, r = m"] --> B["i = (l + r) // 2<br/>j = half - i"]
                B --> C["Aleft, Aright, Bleft, Bright<br/>(±inf past the ends)"]
                C --> D{"Aleft <= Bright and<br/>Bleft <= Aright?"}
                D -- yes --> E{"total odd?"}
                E -- yes --> F["return max(Aleft, Bleft)"]
                E -- no --> G["return (max(Aleft, Bleft) +<br/>min(Aright, Bright)) / 2"]
                D -- no --> H{"Aleft > Bright?"}
                H -- yes --> I["r = i - 1"]
                H -- no --> J["l = i + 1"]
                I --> B
                J --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>A = [1, 3, 8, 9, 15]</code> (m = 5), <code>B = [7, 11, 18, 19, 21, 25]</code> (n = 6). Total 11 (odd),{' '}
            <code>half = 6</code>.
          </p>
          <DataTable
            caption="Partition steps. Combined sorted: [1, 3, 7, 8, 9, 11, 15, 18, 19, 21, 25] → median 11."
            columns={['Step', 'l, r', 'i, j', 'Left half', 'Aleft, Aright', 'Bleft, Bright', 'Check → action']}
            rows={[
              ['1', <code>0, 5</code>, <code>2, 4</code>, <code>[1, 3] + [7, 11, 18, 19]</code>, <code>3, 8</code>, <code>19, 21</code>, 'Bleft 19 > Aright 8 → too few from A: l = 3'],
              ['2', <code>3, 5</code>, <code>4, 2</code>, <code>[1, 3, 8, 9] + [7, 11]</code>, <code>9, 15</code>, <code>11, 18</code>, '9 ≤ 18 and 11 ≤ 15 ✓ → odd: max(9, 11) = 11'],
            ]}
          />
          <p>
            Even case, <code>A = [1, 2]</code>, <code>B = [3, 4]</code>: <code>half = 2</code>. Step 1: <code>i = 1, j = 1</code>,{' '}
            <code>Bleft 3 &gt; Aright 2</code> → <code>l = 2</code>. Step 2: <code>i = 2, j = 0</code>,{' '}
            <code>Aleft = 2, Aright = +∞, Bleft = −∞, Bright = 3</code> ✓ → <code>(max(2, −∞) + min(+∞, 3)) / 2 = 2.5</code>.
          </p>
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[7, 10, 11, 16, 20, 21, 22, 23]}
            code={`
              class Solution:
                  def findMedianSortedArrays(self, nums1: list[int], nums2: list[int]) -> float:
                      A, B = nums1, nums2
                      if len(A) > len(B):
                          A, B = B, A                    # binary search the smaller array
                      m, n = len(A), len(B)
                      half = (m + n + 1) // 2
                      l, r = 0, m
                      while l <= r:
                          i = (l + r) // 2               # elements from A in the left half
                          j = half - i                   # elements from B in the left half
                          a_left = A[i - 1] if i > 0 else float("-inf")
                          a_right = A[i] if i < m else float("inf")
                          b_left = B[j - 1] if j > 0 else float("-inf")
                          b_right = B[j] if j < n else float("inf")
                          if a_left <= b_right and b_left <= a_right:
                              if (m + n) % 2:
                                  return float(max(a_left, b_left))
                              return (max(a_left, b_left) + min(a_right, b_right)) / 2
                          if a_left > b_right:
                              r = i - 1                  # too many from A
                          else:
                              l = i + 1                  # too few from A
          `}
          />
          <Complexity time="O(log(min(m, n)))" space="O(1)" note="The loop always returns: a valid partition exists." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Concatenate + sort', <code>O((m+n) log(m+n))</code>, <code>O(m + n)</code>, 'Simplest; ignores that inputs are sorted'],
            ['Two-pointer merge', <code>O(m + n)</code>, <code>O(m + n)</code>, 'O(1) space if you stop at the middle'],
            ['Partition binary search', <code>O(log(min(m, n)))</code>, <code>O(1)</code>, 'Meets the log bound; edge handling via ±∞'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Median = a partition of the combined data into equal halves; choose i from A and j = half − i from B.',
          'Valid partition: Aleft ≤ Bright and Bleft ≤ Aright. Otherwise move i toward the violated side.',
          'Always binary search the smaller array so j stays in range and the cost is log(min(m, n)).',
          'Use −∞ / +∞ for empty sides; half = (m + n + 1) // 2 makes the left half hold the extra element when the total is odd.',
        ]}
      />

      <References
        items={[
          { title: '4. Median of Two Sorted Arrays', source: 'LeetCode', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
