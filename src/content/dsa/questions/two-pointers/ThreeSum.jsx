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

const A = [-4, -1, -1, 0, 1, 2]

export default function ThreeSum() {
  return (
    <>
      <Lead>
        Find every unique triplet that sums to zero. Sort first, then <strong>fix one number and run Two Sum II</strong> on the
        rest with two pointers, skipping equal values so no triplet is reported twice.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an integer array <code>nums</code>, return all triplets <code>[nums[i], nums[j], nums[k]]</code> with distinct
          indices <code>i</code>, <code>j</code>, <code>k</code> such that <code>nums[i] + nums[j] + nums[k] == 0</code>.
        </p>
        <ul>
          <li>The result must not contain duplicate triplets (same values, regardless of order).</li>
          <li>Triplets and the result list may be returned in any order.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>3 ≤ nums.length ≤ 3000</code>, <code>-10⁵ ≤ nums[i] ≤ 10⁵</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [-1, 0, 1, 2, -1, -4]" output="[[-1, -1, 2], [-1, 0, 1]]">
          <code>[-1, 0, 1]</code> can be formed with either <code>-1</code>, but it appears only once.
        </Example>
        <Example n={2} input="nums = [0, 1, 1]" output="[]">
          No three numbers sum to zero.
        </Example>
        <Example n={3} input="nums = [0, 0, 0, 0]" output="[[0, 0, 0]]">
          Edge case: many equal values still yield a single triplet.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          Check every triple of indices. Store each hit as a sorted tuple in a set so different orderings of the same values
          collapse into one.
        </p>
        <Mermaid
          caption="Three nested loops plus a set for de-duplication."
          chart={`
            flowchart TD
              A["for i < j < k"] --> B{"nums[i] + nums[j] + nums[k]<br/>== 0?"}
              B -- yes --> C["add sorted triple to set"]
              B -- no --> D["next triple"]
              C --> D
              D --> A
              D -- "all triples checked" --> E["return list of set"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def threeSum(self, nums: list[int]) -> list[list[int]]:
                    n = len(nums)
                    found = set()
                    for i in range(n):
                        for j in range(i + 1, n):
                            for k in range(j + 1, n):
                                if nums[i] + nums[j] + nums[k] == 0:
                                    found.add(tuple(sorted((nums[i], nums[j], nums[k]))))
                    return [list(t) for t in found]
          `}
        />
        <Complexity time="O(n³)" space="O(k)" note="k = number of unique triplets. ~4.5 billion triples at n = 3000." />
      </Section>

      <Section title="Optimal: sort + two pointers" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            After sorting, fix the smallest element <code>nums[i]</code>. The other two must sum to <code>-nums[i]</code> within{' '}
            <code>nums[i+1:]</code>, which is exactly Two Sum II on a sorted array. Sorting also puts duplicates next to each
            other, so skipping them is a simple “same as previous?” check.
          </p>
          <Callout variant="insight" title="Where duplicates are skipped">
            <ul>
              <li>
                <strong>Outer loop:</strong> if <code>nums[i] == nums[i - 1]</code>, every triplet starting with this value was
                already found → <code>continue</code>.
              </li>
              <li>
                <strong>After a hit:</strong> move <code>l</code> past copies of the value just used, otherwise the same triplet
                is recorded again.
              </li>
              <li>
                <strong>Early exit:</strong> if <code>nums[i] &gt; 0</code>, all three values are positive → stop.
              </li>
            </ul>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Outer loop fixes i; inner loop is Two Sum II on the suffix."
            chart={`
              flowchart TD
                A["sort nums"] --> B["for i in 0..n-3"]
                B --> C{"nums[i] > 0?"}
                C -- yes --> Z["return res"]
                C -- no --> D{"i > 0 and<br/>nums[i] == nums[i-1]?"}
                D -- yes --> B
                D -- no --> E["l = i + 1, r = n - 1"]
                E --> F{"l < r?"}
                F -- no --> B
                F -- yes --> G["total = nums[i] + nums[l] + nums[r]"]
                G --> H{"total vs 0"}
                H -- "< 0" --> I["l += 1"]
                H -- "> 0" --> J["r -= 1"]
                H -- "== 0" --> K["record triplet<br/>l += 1, r -= 1<br/>skip duplicate l"]
                I --> F
                J --> F
                K --> F
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [-1, 0, 1, 2, -1, -4]</code> → sorted <code>[-4, -1, -1, 0, 1, 2]</code>
          </p>
          <ArrayTrace
            caption="Blue = current triple, green = triplet found, grey = skipped."
            steps={[
              { array: A, pointers: { i: 0, l: 1, r: 5 }, highlight: [0, 1, 5], note: 'i = 0 (−4): even with the largest pair, −4 + 1 + 2 = −1 < 0. Every sum is negative, so l keeps moving right until it meets r. No triplet.', state: 'res = []' },
              { array: A, pointers: { i: 1, l: 2, r: 5 }, found: [1, 2, 5], dim: [0], note: 'i = 1 (−1): −1 + (−1) + 2 = 0 → record. l = 3, r = 4; nums[3] = 0 ≠ nums[2], no skip.', state: 'res = [[-1,-1,2]]' },
              { array: A, pointers: { i: 1, l: 3, r: 4 }, found: [1, 3, 4], dim: [0], note: '−1 + 0 + 1 = 0 → record. l = 4, r = 3 → inner loop ends.', state: 'res = [[-1,-1,2], [-1,0,1]]' },
              { array: A, pointers: { i: 2 }, highlight: [2], dim: [0, 1], note: 'i = 2: nums[2] == nums[1] = −1 → skip (would rediscover the same triplets).', state: 'res = [[-1,-1,2], [-1,0,1]]' },
              { array: A, pointers: { i: 3, l: 4, r: 5 }, highlight: [3, 4, 5], dim: [0, 1, 2], note: 'i = 3 (0): 0 + 1 + 2 = 3 > 0 → r = 4 = l, inner loop ends. Outer loop is done.', state: 'res = [[-1,-1,2], [-1,0,1]]' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[3, 9, 10, 22, 23]}
            code={`
              class Solution:
                  def threeSum(self, nums: list[int]) -> list[list[int]]:
                      nums.sort()
                      res = []
                      n = len(nums)
                      for i in range(n - 2):
                          if nums[i] > 0:
                              break
                          if i > 0 and nums[i] == nums[i - 1]:
                              continue
                          l, r = i + 1, n - 1
                          while l < r:
                              total = nums[i] + nums[l] + nums[r]
                              if total < 0:
                                  l += 1
                              elif total > 0:
                                  r -= 1
                              else:
                                  res.append([nums[i], nums[l], nums[r]])
                                  l += 1
                                  r -= 1
                                  while l < r and nums[l] == nums[l - 1]:
                                      l += 1
                      return res
            `}
          />
          <Complexity time="O(n²)" space="O(1) extra" note="Sort is O(n log n); n outer iterations × O(n) inner scan dominate. Output and sort buffer not counted." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force + set', <code>O(n³)</code>, <code>O(k)</code>, 'De-duplicates with sorted tuples; too slow'],
            ['Fix i + hash set for pair', <code>O(n²)</code>, <code>O(n)</code>, 'Works, but de-duplication is fiddlier'],
            ['Sort + two pointers', <code>O(n²)</code>, <code>O(1)</code>, 'Best: sorting gives both pruning and easy de-dup'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'k-Sum → sort, fix k − 2 elements, and finish with a two-pointer Two Sum.',
          'Sorting makes duplicates adjacent: skip them in the outer loop and after each hit.',
          'Break early once nums[i] > 0; no zero-sum triplet can start with a positive number.',
          'Skip duplicate values of l only after recording a triplet; skipping before can miss pairs like [-1, -1, 2].',
        ]}
      />

      <References
        items={[
          { title: '15. 3Sum', source: 'LeetCode', url: 'https://leetcode.com/problems/3sum/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
