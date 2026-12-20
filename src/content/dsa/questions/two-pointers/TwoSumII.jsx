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

const A = [1, 3, 4, 5, 7, 11]

export default function TwoSumII() {
  return (
    <>
      <Lead>
        Two Sum again, but the array is <strong>sorted</strong> and you may only use constant extra space. Sorted order lets
        two pointers at the ends steer toward the target: too big → move right inward, too small → move left inward.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given a 1-indexed array <code>numbers</code> sorted in non-decreasing order and an integer <code>target</code>,
          return the 1-based indices <code>[index1, index2]</code> of the two numbers that add up to <code>target</code>.
        </p>
        <ul>
          <li>
            <code>1 ≤ index1 &lt; index2</code>; the same element can’t be used twice.
          </li>
          <li>Exactly one valid answer exists.</li>
          <li>The solution must use only O(1) extra space.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>2 ≤ numbers.length ≤ 3 · 10⁴</code>, <code>-1000 ≤ numbers[i] ≤ 1000</code>,{' '}
          <code>-1000 ≤ target ≤ 1000</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="numbers = [2, 7, 11, 15], target = 9" output="[1, 2]">
          <code>2 + 7 = 9</code>. Indices are 1-based, so 0 and 1 become 1 and 2.
        </Example>
        <Example n={2} input="numbers = [2, 3, 4], target = 6" output="[1, 3]">
          <code>2 + 4 = 6</code>; the pair need not be adjacent.
        </Example>
        <Example n={3} input="numbers = [-1, 0], target = -1" output="[1, 2]">
          Edge case: negatives and the smallest possible array.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Try every pair <code>(i, j)</code> with <code>i &lt; j</code>. It ignores the sorted order entirely.</p>
        <Mermaid
          caption="Nested loops over all pairs."
          chart={`
            flowchart TD
              A["i = 0"] --> B["j = i + 1"]
              B --> C{"numbers[i] + numbers[j]<br/>== target?"}
              C -- yes --> D["return [i + 1, j + 1]"]
              C -- no --> E["j += 1"]
              E --> F{"j < n?"}
              F -- yes --> C
              F -- no --> G["i += 1"]
              G --> B
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def twoSum(self, numbers: list[int], target: int) -> list[int]:
                    n = len(numbers)
                    for i in range(n):
                        for j in range(i + 1, n):
                            if numbers[i] + numbers[j] == target:
                                return [i + 1, j + 1]
                    return []
          `}
        />
        <Complexity time="O(n²)" space="O(1)" note="~450 million checks at n = 3 · 10⁴." />
      </Section>

      <Section title="Better: binary search per element" eyebrow="Approach 2">
        <p>
          For each <code>numbers[i]</code>, binary-search the suffix after <code>i</code> for <code>target - numbers[i]</code>.
          Uses the sorted order and stays O(1) space, but pays a log factor. (The Two Sum hash map also works in O(n) time, but
          its O(n) memory breaks the space requirement.)
        </p>
        <CodeBlock
          filename="binary_search.py"
          highlight={[6, 7]}
          code={`
            from bisect import bisect_left

            class Solution:
                def twoSum(self, numbers: list[int], target: int) -> list[int]:
                    for i, x in enumerate(numbers):
                        j = bisect_left(numbers, target - x, i + 1)
                        if j < len(numbers) and numbers[j] == target - x:
                            return [i + 1, j + 1]
                    return []
          `}
        />
        <Complexity time="O(n log n)" space="O(1)" />
      </Section>

      <Section title="Optimal: two pointers" eyebrow="Approach 3">
        <SubSection title="Intuition">
          <p>
            Start with the smallest (<code>l = 0</code>) and largest (<code>r = n - 1</code>) values. If their sum is too large,
            the only way to shrink it is to drop the largest value (<code>r -= 1</code>). If it’s too small, drop the smallest
            (<code>l += 1</code>). Each step discards one element for good.
          </p>
          <Callout variant="insight" title="Why discarding is safe">
            <p>
              If <code>numbers[l] + numbers[r] &gt; target</code>, then <code>numbers[r]</code> plus anything at index ≥{' '}
              <code>l</code> is also too large, because every remaining partner is ≥ <code>numbers[l]</code>. So{' '}
              <code>r</code> can’t be in the answer. The mirror argument covers <code>l</code> when the sum is too small.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Shrink the range from whichever side moves the sum toward the target."
            chart={`
              flowchart TD
                A["l = 0, r = n - 1"] --> B["s = numbers[l] + numbers[r]"]
                B --> C{"s == target?"}
                C -- yes --> D["return [l + 1, r + 1]"]
                C -- no --> E{"s < target?"}
                E -- yes --> F["l += 1"]
                E -- no --> G["r -= 1"]
                F --> B
                G --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>numbers = [1, 3, 4, 5, 7, 11]</code>, <code>target = 9</code>
          </p>
          <ArrayTrace
            caption="Blue = current pair, grey = discarded, green = answer."
            steps={[
              { array: A, pointers: { l: 0, r: 5 }, highlight: [0, 5], note: '1 + 11 = 12 > 9 → too big, r -= 1.', state: 's = 12' },
              { array: A, pointers: { l: 0, r: 4 }, highlight: [0, 4], dim: [5], note: '1 + 7 = 8 < 9 → too small, l += 1.', state: 's = 8' },
              { array: A, pointers: { l: 1, r: 4 }, highlight: [1, 4], dim: [0, 5], note: '3 + 7 = 10 > 9 → r -= 1.', state: 's = 10' },
              { array: A, pointers: { l: 1, r: 3 }, highlight: [1, 3], dim: [0, 4, 5], note: '3 + 5 = 8 < 9 → l += 1.', state: 's = 8' },
              { array: A, pointers: { l: 2, r: 3 }, found: [2, 3], dim: [0, 1, 4, 5], note: '4 + 5 = 9 → return [2 + 1, 3 + 1] = [3, 4].', state: 's = 9' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[3, 4, 5, 6, 7, 8, 9, 10, 11]}
            code={`
              class Solution:
                  def twoSum(self, numbers: list[int], target: int) -> list[int]:
                      l, r = 0, len(numbers) - 1
                      while l < r:
                          s = numbers[l] + numbers[r]
                          if s == target:
                              return [l + 1, r + 1]
                          if s < target:
                              l += 1
                          else:
                              r -= 1
                      return []
            `}
          />
          <Complexity time="O(n)" space="O(1)" note="The gap r − l shrinks by one every iteration." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n²)</code>, <code>O(1)</code>, 'Ignores sortedness'],
            ['Hash map', <code>O(n)</code>, <code>O(n)</code>, 'Fast, but violates the O(1) space rule'],
            ['Binary search per element', <code>O(n log n)</code>, <code>O(1)</code>, 'Uses sortedness, one side at a time'],
            ['Two pointers', <code>O(n)</code>, <code>O(1)</code>, 'Best: uses sortedness from both ends'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Sorted input + pair condition → two pointers from both ends before reaching for a hash map.',
          'Too big → move r left; too small → move l right. Each move rules out one element for good.',
          'Watch the output format: this problem wants 1-based indices.',
          'Same idea is the inner loop of 3Sum.',
        ]}
      />

      <References
        items={[
          { title: '167. Two Sum II - Input Array Is Sorted', source: 'LeetCode', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
