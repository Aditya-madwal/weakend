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

export default function ContainsDuplicate() {
  return (
    <>
      <Lead>
        Decide whether any value appears more than once in an array. The simplest hash-set pattern: remember what you’ve
        seen and stop the moment a value repeats.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an integer array <code>nums</code>, return <code>true</code> if some value occurs at least twice, and{' '}
          <code>false</code> if every element is distinct.
        </p>
        <ul>
          <li>Only a yes/no answer is needed — not which value or where.</li>
          <li>Values can be negative and very large, so a fixed-size counting array won’t work.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ nums.length ≤ 10⁵</code>, <code>-10⁹ ≤ nums[i] ≤ 10⁹</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [1, 2, 3, 1]" output="true">
          <code>1</code> appears at indices 0 and 3.
        </Example>
        <Example n={2} input="nums = [1, 2, 3, 4]" output="false">
          All four values are distinct.
        </Example>
        <Example n={3} input="nums = [7]" output="false">
          A single element can’t have a duplicate.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Compare every pair <code>(i, j)</code> with <code>i &lt; j</code>; any equal pair means a duplicate exists.</p>
        <Mermaid
          caption="Nested loops over all pairs."
          chart={`
            flowchart TD
              A["i = 0"] --> B["j = i + 1"]
              B --> C{"nums[i] == nums[j]?"}
              C -- yes --> D["return True"]
              C -- no --> E["j += 1"]
              E --> F{"j < n?"}
              F -- yes --> C
              F -- no --> G["i += 1"]
              G --> H{"i < n?"}
              H -- yes --> B
              H -- no --> I["return False"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def containsDuplicate(self, nums: list[int]) -> bool:
                    n = len(nums)
                    for i in range(n):
                        for j in range(i + 1, n):
                            if nums[i] == nums[j]:
                                return True
                    return False
          `}
        />
        <Complexity time="O(n²)" space="O(1)" note="~5 billion comparisons at n = 10⁵ — times out." />
      </Section>

      <Section title="Sorting" eyebrow="Approach 2">
        <p>
          After sorting, equal values sit next to each other, so one scan comparing neighbours is enough. No extra data
          structure, but sorting dominates the cost (and <code>sorted</code> copies the list; sorting in place would mutate
          the input).
        </p>
        <CodeBlock
          filename="sorting.py"
          code={`
            class Solution:
                def containsDuplicate(self, nums: list[int]) -> bool:
                    nums = sorted(nums)
                    for i in range(1, len(nums)):
                        if nums[i] == nums[i - 1]:
                            return True
                    return False
          `}
        />
        <Complexity time="O(n log n)" space="O(1) – O(n)" note="O(1) extra if sorted in place; O(n) for the copy." />
      </Section>

      <Section title="Optimal: hash set" eyebrow="Approach 3">
        <SubSection title="Intuition">
          <p>
            A duplicate is just “a value I’ve already seen”. Keep a set of visited values; membership checks are O(1) on
            average, so a single pass answers the question.
          </p>
          <Callout variant="insight" title="Early exit">
            <p>
              Return as soon as a repeat appears — no need to finish the scan. The one-liner{' '}
              <code>len(set(nums)) &lt; len(nums)</code> is equally O(n) but always builds the whole set.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="One pass: check membership, otherwise add."
            chart={`
              flowchart TD
                A["seen = set()"] --> B["for x in nums"]
                B --> C{"x in seen?"}
                C -- yes --> D["return True"]
                C -- no --> E["seen.add(x)"]
                E --> B
                B -- done --> F["return False"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [1, 2, 3, 1]</code>
          </p>
          <ArrayTrace
            caption="Blue = current element, green = the duplicate pair."
            steps={[
              { array: [1, 2, 3, 1], pointers: { i: 0 }, highlight: [0], note: '1 not in seen → add it.', state: 'seen = {1}' },
              { array: [1, 2, 3, 1], pointers: { i: 1 }, highlight: [1], note: '2 not in seen → add it.', state: 'seen = {1, 2}' },
              { array: [1, 2, 3, 1], pointers: { i: 2 }, highlight: [2], note: '3 not in seen → add it.', state: 'seen = {1, 2, 3}' },
              { array: [1, 2, 3, 1], pointers: { i: 3 }, found: [0, 3], note: '1 is already in seen → return True.', state: 'seen = {1, 2, 3}' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[3, 5, 6, 7]}
            code={`
              class Solution:
                  def containsDuplicate(self, nums: list[int]) -> bool:
                      seen = set()
                      for x in nums:
                          if x in seen:
                              return True
                          seen.add(x)
                      return False
            `}
          />
          <Complexity time="O(n)" space="O(n)" note="One pass; the set holds up to n values when all are distinct." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n²)</code>, <code>O(1)</code>, 'Times out for n = 10⁵'],
            ['Sorting', <code>O(n log n)</code>, <code>O(1)</code>, 'In-place sort mutates the input'],
            ['Hash set', <code>O(n)</code>, <code>O(n)</code>, 'Best: early exit on first repeat'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Have I seen this before?” → hash set.',
          'Sorting groups equal values together — a useful fallback when memory is tight.',
          'Exit early on the first repeat instead of building the full set.',
          'Arbitrary integer ranges rule out a counting array; a set handles any hashable value.',
        ]}
      />

      <References
        items={[
          { title: '217. Contains Duplicate', source: 'LeetCode', url: 'https://leetcode.com/problems/contains-duplicate/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
