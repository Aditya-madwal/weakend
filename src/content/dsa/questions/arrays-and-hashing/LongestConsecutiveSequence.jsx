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

export default function LongestConsecutiveSequence() {
  return (
    <>
      <Lead>
        Find the length of the longest run of consecutive integers hidden in an unsorted array, in O(n). The pattern: put
        everything in a <strong>hash set</strong> and only start counting from <strong>sequence starts</strong> — numbers whose{' '}
        <code>x − 1</code> is absent.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an unsorted integer array <code>nums</code>, return the length of the longest sequence of consecutive values
          (<code>x, x+1, x+2, …</code>) that can be formed from its elements.
        </p>
        <ul>
          <li>Elements may appear in any order; their positions don’t matter.</li>
          <li>Duplicates count once.</li>
          <li>Must run in O(n) time.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>0 ≤ nums.length ≤ 10⁵</code>, <code>-10⁹ ≤ nums[i] ≤ 10⁹</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [100, 4, 200, 1, 3, 2]" output="4">
          The run is <code>1, 2, 3, 4</code>.
        </Example>
        <Example n={2} input="nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]" output="9">
          <code>0…8</code>; the duplicate 0 doesn’t extend it.
        </Example>
        <Example n={3} input="nums = []" output="0">
          Edge case: an empty array has no sequence.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          For each number <code>x</code>, keep checking whether <code>x + 1</code>, <code>x + 2</code>, … exist by scanning the
          array.
        </p>
        <Mermaid
          caption="Extend a run from every element, using linear membership checks."
          chart={`
            flowchart TD
              A["for x in nums"] --> B["length = 1"]
              B --> C{"x + length in nums?<br/>(linear scan)"}
              C -- yes --> D["length += 1"]
              D --> C
              C -- no --> E["longest = max(longest, length)"]
              E --> A
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def longestConsecutive(self, nums: list[int]) -> int:
                    longest = 0
                    for x in nums:
                        length = 1
                        while x + length in nums:  # O(n) list scan
                            length += 1
                        longest = max(longest, length)
                    return longest
          `}
        />
        <Complexity time="O(n³)" space="O(1)" note="n starts × up to n extensions × O(n) per list lookup." />
      </Section>

      <Section title="Sorting" eyebrow="Approach 2">
        <p>
          Sort, then walk once: extend the current run when <code>nums[i] == nums[i−1] + 1</code>, skip equal neighbours, reset
          otherwise. Simple, but sorting breaks the O(n) requirement.
        </p>
        <CodeBlock
          filename="sorting.py"
          code={`
            class Solution:
                def longestConsecutive(self, nums: list[int]) -> int:
                    if not nums:
                        return 0
                    nums.sort()
                    longest = cur = 1
                    for i in range(1, len(nums)):
                        if nums[i] == nums[i - 1]:
                            continue  # duplicate: run unchanged
                        if nums[i] == nums[i - 1] + 1:
                            cur += 1
                        else:
                            cur = 1
                        longest = max(longest, cur)
                    return longest
          `}
        />
        <Complexity time="O(n log n)" space="O(1) to O(n)" note="Depends on the sort’s memory use; sorts the input in place." />
      </Section>

      <Section title="Optimal: hash set + sequence starts" eyebrow="Approach 3">
        <SubSection title="Intuition">
          <p>
            A set makes “does <code>x + 1</code> exist?” O(1). But extending from <em>every</em> number is still O(n²) on input
            like <code>[1, 2, …, n]</code>. Fix: only extend from a number with no left neighbour (<code>x − 1</code> not in the
            set). Each run is then counted exactly once, from its smallest element.
          </p>
          <Callout variant="insight" title="Why it’s O(n), despite the nested while">
            <p>
              The inner <code>while</code> runs only from sequence starts, and the runs are disjoint. Across the whole loop it
              steps through each number at most once — about 2n set lookups in total.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Skip non-starts; count up from starts."
            chart={`
              flowchart TD
                A["num_set = set(nums)"] --> B["for x in num_set"]
                B --> C{"x - 1 in num_set?"}
                C -- yes --> B
                C -- no --> D["length = 1"]
                D --> E{"x + length in num_set?"}
                E -- yes --> F["length += 1"]
                F --> E
                E -- no --> G["longest = max(longest, length)"]
                G --> B
                B -- done --> H["return longest"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [100, 4, 200, 1, 3, 2]</code>, <code>num_set = {'{100, 4, 200, 1, 3, 2}'}</code>. Shown in array order;
            set iteration order doesn’t affect the result.
          </p>
          <ArrayTrace
            caption="Blue = current number, grey = skipped (not a start), green = the counted run."
            steps={[
              { array: [100, 4, 200, 1, 3, 2], pointers: { x: 0 }, highlight: [0], note: '99 not in set → start. 101 not in set → length 1.', state: 'longest = 1' },
              { array: [100, 4, 200, 1, 3, 2], pointers: { x: 1 }, dim: [1], note: '3 is in set → 4 isn’t a start. Skip.', state: 'longest = 1' },
              { array: [100, 4, 200, 1, 3, 2], pointers: { x: 2 }, highlight: [2], dim: [1], note: '199 not in set → start. 201 not in set → length 1.', state: 'longest = 1' },
              { array: [100, 4, 200, 1, 3, 2], pointers: { x: 3 }, found: [3, 5, 4, 1], note: '0 not in set → start. 2, 3, 4 in set; 5 not → length 4.', state: 'longest = 4' },
              { array: [100, 4, 200, 1, 3, 2], pointers: { x: 5 }, found: [3, 5, 4, 1], note: '3 and 2 both have a left neighbour → skipped. Done.', state: 'return 4' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[3, 6, 7, 8, 9, 10]}
            code={`
              class Solution:
                  def longestConsecutive(self, nums: list[int]) -> int:
                      num_set = set(nums)
                      longest = 0
                      for x in num_set:
                          if x - 1 not in num_set:  # x starts a sequence
                              length = 1
                              while x + length in num_set:
                                  length += 1
                              longest = max(longest, length)
                      return longest
            `}
          />
          <Complexity time="O(n)" space="O(n)" note="Each number is inserted once and visited by an inner loop at most once." />
          <Callout variant="tip" title="Iterate the set, not nums">
            <p>
              Looping over <code>nums</code> gives the same answer, but with many duplicates of a sequence start (e.g. 50,000
              copies of 1 followed by 2…50,000) each copy re-walks the whole run — O(n²). Iterating <code>num_set</code> visits
              each value once.
            </p>
          </Callout>
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n³)</code>, <code>O(1)</code>, 'Linear membership checks from every element'],
            ['Sorting', <code>O(n log n)</code>, <code>O(1)–O(n)</code>, 'Simple; must skip duplicates; misses the O(n) bound'],
            ['Hash set, extend from every x', <code>O(n²)</code>, <code>O(n)</code>, 'O(1) lookups, but runs are recounted'],
            ['Hash set + sequence starts', <code>O(n)</code>, <code>O(n)</code>, 'Best: each run counted once from its start'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'O(n) with an unsorted array and an order-based question → reach for a hash set instead of sorting.',
          'Only start work at a “beginning” (x − 1 absent) so each run is processed once — amortized O(n).',
          'Nested loops aren’t automatically O(n²); count total inner-loop steps across the whole run.',
          'Iterate over the set to make duplicates harmless; handle the empty array (answer 0).',
        ]}
      />

      <References
        items={[
          { title: '128. Longest Consecutive Sequence', source: 'LeetCode', url: 'https://leetcode.com/problems/longest-consecutive-sequence/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
