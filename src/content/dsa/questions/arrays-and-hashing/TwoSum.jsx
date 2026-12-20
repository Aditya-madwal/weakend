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

export default function TwoSum() {
  return (
    <>
      <Lead>
        Find the two indices whose values add up to a target. The classic hash-map pattern: instead of searching for a pair,
        look up each number’s <strong>complement</strong> in O(1).
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an integer array <code>nums</code> and an integer <code>target</code>, return the indices of the two numbers
          that add up to <code>target</code>.
        </p>
        <ul>
          <li>Exactly one valid answer exists.</li>
          <li>The same element can’t be used twice.</li>
          <li>The answer can be returned in any order.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>2 ≤ nums.length ≤ 10⁴</code>, <code>-10⁹ ≤ nums[i], target ≤ 10⁹</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [2, 7, 11, 15], target = 9" output="[0, 1]">
          <code>nums[0] + nums[1] = 2 + 7 = 9</code>.
        </Example>
        <Example n={2} input="nums = [3, 2, 4], target = 6" output="[1, 2]">
          <code>2 + 4 = 6</code>. Index 0 (value 3) can’t be paired with itself.
        </Example>
        <Example n={3} input="nums = [3, 3], target = 6" output="[0, 1]" />
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Check every pair <code>(i, j)</code> with <code>i &lt; j</code> and return the first one that sums to the target.</p>
        <Mermaid
          caption="Nested loops over all pairs."
          chart={`
            flowchart TD
              A["i = 0"] --> B["j = i + 1"]
              B --> C{"nums[i] + nums[j]<br/>== target?"}
              C -- yes --> D["return [i, j]"]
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
                def twoSum(self, nums: list[int], target: int) -> list[int]:
                    n = len(nums)
                    for i in range(n):
                        for j in range(i + 1, n):
                            if nums[i] + nums[j] == target:
                                return [i, j]
                    return []
          `}
        />
        <Complexity time="O(n²)" space="O(1)" note="~50 million pair checks at n = 10⁴." />
      </Section>

      <Section title="Optimal: one-pass hash map" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            For each number <code>x</code>, the partner we need is <code>target - x</code>. If we remember every number we’ve
            already seen (value → index), checking for the partner is a single O(1) lookup.
          </p>
          <Callout variant="insight" title="Why check before inserting?">
            <p>
              Looking up the complement <em>before</em> storing the current number guarantees we never pair an element with
              itself (e.g. <code>nums = [3, 2, 4], target = 6</code> must not return <code>[0, 0]</code>).
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="One pass: look up the complement, otherwise remember the number."
            chart={`
              flowchart TD
                A["seen = {}"] --> B["for i, x in enumerate(nums)"]
                B --> C["need = target - x"]
                C --> D{"need in seen?"}
                D -- yes --> E["return [seen[need], i]"]
                D -- no --> F["seen[x] = i"]
                F --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [3, 2, 4, 7]</code>, <code>target = 6</code>
          </p>
          <ArrayTrace
            caption="Blue = current element, green = answer pair."
            steps={[
              { array: [3, 2, 4, 7], pointers: { i: 0 }, highlight: [0], note: 'need = 6 − 3 = 3 → not in seen. Store 3.', state: 'seen = {3: 0}' },
              { array: [3, 2, 4, 7], pointers: { i: 1 }, highlight: [1], note: 'need = 6 − 2 = 4 → not in seen. Store 2.', state: 'seen = {3: 0, 2: 1}' },
              { array: [3, 2, 4, 7], pointers: { i: 2 }, found: [1, 2], note: 'need = 6 − 4 = 2 → found at index 1. Return [1, 2].', state: 'seen = {3: 0, 2: 1}' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[3, 4, 5, 6, 7]}
            code={`
              class Solution:
                  def twoSum(self, nums: list[int], target: int) -> list[int]:
                      seen = {}  # value -> index
                      for i, x in enumerate(nums):
                          need = target - x
                          if need in seen:
                              return [seen[need], i]
                          seen[x] = i
                      return []
            `}
          />
          <Complexity time="O(n)" space="O(n)" note="Each element is visited once; the map holds up to n entries." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n²)</code>, <code>O(1)</code>, 'Simple; too slow for large inputs'],
            ['Sort + two pointers', <code>O(n log n)</code>, <code>O(n)</code>, 'Must keep original indices while sorting'],
            ['Hash map (one pass)', <code>O(n)</code>, <code>O(n)</code>, 'Best: trades memory for speed'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'Pair-sum problems → store what you’ve seen and look up the complement.',
          'Check the map before inserting the current element to avoid self-pairing.',
          'A hash map turns an O(n) search into an O(1) lookup: O(n²) → O(n) time for O(n) space.',
          'If the array were sorted, two pointers would solve it in O(1) extra space (see Two Sum II).',
        ]}
      />

      <References
        items={[
          { title: '1. Two Sum', source: 'LeetCode', url: 'https://leetcode.com/problems/two-sum/', description: 'Problem statement and judge.', kind: 'code' },
          { title: 'Two Sum — explanation', source: 'NeetCode', url: 'https://neetcode.io/problems/two-integer-sum', description: 'Video walkthrough of the hash-map solution.', kind: 'video' },
        ]}
      />
    </>
  )
}
