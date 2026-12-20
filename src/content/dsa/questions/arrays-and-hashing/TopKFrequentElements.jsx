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

export default function TopKFrequentElements() {
  return (
    <>
      <Lead>
        Return the <code>k</code> values that occur most often. Count with a hash map, then avoid a full sort:{' '}
        <strong>bucket sort by frequency</strong> works because a frequency can never exceed <code>n</code>.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an integer array <code>nums</code> and an integer <code>k</code>, return the <code>k</code> distinct values
          with the highest number of occurrences.
        </p>
        <ul>
          <li>The answer is guaranteed to be unique (no ties at the cut-off).</li>
          <li>The result may be in any order.</li>
          <li>Follow-up: do better than O(n log n).</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ nums.length ≤ 10⁵</code>, <code>-10⁴ ≤ nums[i] ≤ 10⁴</code>,{' '}
          <code>1 ≤ k ≤</code> number of distinct values.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [1, 1, 1, 2, 2, 3], k = 2" output="[1, 2]">
          <code>1</code> appears 3 times, <code>2</code> twice, <code>3</code> once.
        </Example>
        <Example n={2} input="nums = [1], k = 1" output="[1]">
          Single element, single answer.
        </Example>
        <Example n={3} input="nums = [4, 4, 5, 5, 5, 6], k = 1" output="[5]">
          The most frequent value doesn’t have to come first in the array.
        </Example>
      </Section>

      <Section title="Brute force: sort by frequency" eyebrow="Approach 1">
        <p>Count occurrences, sort the distinct values by count (descending) and take the first <code>k</code>.</p>
        <Mermaid
          caption="Count, sort, slice."
          chart={`
            flowchart LR
              A["nums"] --> B["count = Counter(nums)"]
              B --> C["sort keys by count, desc"]
              C --> D["return first k"]
          `}
        />
        <CodeBlock
          filename="sort_by_freq.py"
          code={`
            from collections import Counter

            class Solution:
                def topKFrequent(self, nums: list[int], k: int) -> list[int]:
                    count = Counter(nums)
                    ordered = sorted(count, key=lambda x: count[x], reverse=True)
                    return ordered[:k]
          `}
        />
        <Complexity time="O(n log n)" space="O(n)" note="Sorting up to n distinct values." />
      </Section>

      <Section title="Min-heap of size k" eyebrow="Approach 2">
        <p>
          Keep a min-heap of <code>(frequency, value)</code> pairs. Push each distinct value; if the heap grows past{' '}
          <code>k</code>, pop the least frequent. What remains is the top <code>k</code>.
        </p>
        <CodeBlock
          filename="heap.py"
          highlight={[9, 10, 11]}
          code={`
            import heapq
            from collections import Counter

            class Solution:
                def topKFrequent(self, nums: list[int], k: int) -> list[int]:
                    count = Counter(nums)
                    heap = []  # (freq, value), smallest freq on top
                    for x, f in count.items():
                        heapq.heappush(heap, (f, x))
                        if len(heap) > k:
                            heapq.heappop(heap)
                    return [x for f, x in heap]
          `}
        />
        <Complexity time="O(n log k)" space="O(n + k)" note="Good when k ≪ n; heapq.nlargest does the same in one call." />
      </Section>

      <Section title="Optimal: bucket sort" eyebrow="Approach 3">
        <SubSection title="Intuition">
          <p>
            Frequencies are integers between 1 and <code>n</code>. Make an array of <code>n + 1</code> buckets where{' '}
            <code>buckets[f]</code> lists the values that occur exactly <code>f</code> times, then read buckets from the
            highest frequency down until <code>k</code> values are collected.
          </p>
          <Callout variant="insight" title="Index by frequency, not by value">
            <p>
              A normal counting sort indexes by value (range could be huge). Here the index is the <em>count</em>, which is
              bounded by the array length — that bound is what makes linear time possible.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Count → bucket by frequency → scan from high to low."
            chart={`
              flowchart TD
                A["count[x] = occurrences of x"] --> B["buckets = n + 1 empty lists"]
                B --> C["buckets[f].append(x) for each x, f"]
                C --> D["f = n down to 1"]
                D --> E["add values in buckets[f] to res"]
                E --> F{"len(res) == k?"}
                F -- yes --> G["return res"]
                F -- no --> D
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [1, 1, 1, 2, 2, 3]</code>, <code>k = 2</code>. Step 1 shows <code>nums</code>; later steps show the
            7 buckets (index = frequency, – = empty).
          </p>
          <ArrayTrace
            caption="Blue = bucket being read, green = values added to the result."
            steps={[
              { array: [1, 1, 1, 2, 2, 3], highlight: [0, 1, 2, 3, 4, 5], note: 'Count every value.', state: 'count = {1: 3, 2: 2, 3: 1}' },
              { array: ['–', '3', '2', '1', '–', '–', '–'], note: 'Place each value in the bucket for its frequency.', state: 'buckets[1] = [3], buckets[2] = [2], buckets[3] = [1]' },
              { array: ['–', '3', '2', '1', '–', '–', '–'], pointers: { f: 6 }, dim: [4, 5, 6], note: 'Scan f = 6, 5, 4: all empty.', state: 'res = []' },
              { array: ['–', '3', '2', '1', '–', '–', '–'], pointers: { f: 3 }, found: [3], dim: [4, 5, 6], note: 'buckets[3] = [1] → add 1.', state: 'res = [1]' },
              { array: ['–', '3', '2', '1', '–', '–', '–'], pointers: { f: 2 }, found: [2, 3], dim: [4, 5, 6], note: 'buckets[2] = [2] → add 2. len(res) == k → return.', state: 'res = [1, 2]' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[6, 7, 8, 10, 11, 12, 13, 14]}
            code={`
              class Solution:
                  def topKFrequent(self, nums: list[int], k: int) -> list[int]:
                      count = {}
                      for x in nums:
                          count[x] = count.get(x, 0) + 1
                      buckets = [[] for _ in range(len(nums) + 1)]
                      for x, f in count.items():
                          buckets[f].append(x)
                      res = []
                      for f in range(len(buckets) - 1, 0, -1):
                          for x in buckets[f]:
                              res.append(x)
                              if len(res) == k:
                                  return res
                      return res
            `}
          />
          <Complexity time="O(n)" space="O(n)" note="Counting, bucketing and the scan are each linear." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Sort by frequency', <code>O(n log n)</code>, <code>O(n)</code>, 'Simplest; fails the follow-up'],
            ['Min-heap (size k)', <code>O(n log k)</code>, <code>O(n + k)</code>, 'Great for small k or streaming input'],
            ['Bucket sort', <code>O(n)</code>, <code>O(n)</code>, 'Best: frequency is bounded by n'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Top k / most frequent” → count with a hash map first.',
          'Need the k largest of something → a min-heap of size k gives O(n log k).',
          'When the sort key is a small bounded integer (here, frequency ≤ n), bucket sort beats comparison sorts.',
          'Use [[] for _ in range(n + 1)], not [[]] * (n + 1) — the latter shares one list across all buckets.',
        ]}
      />

      <References
        items={[
          { title: '347. Top K Frequent Elements', source: 'LeetCode', url: 'https://leetcode.com/problems/top-k-frequent-elements/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
