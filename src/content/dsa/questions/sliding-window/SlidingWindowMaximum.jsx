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

export default function SlidingWindowMaximum() {
  return (
    <>
      <Lead>
        Report the maximum of every window of size <code>k</code>. A <strong>monotonic decreasing deque</strong> of indices
        keeps the current max at the front and discards elements that can never be a max again — O(n) total.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an integer array <code>nums</code> and a window size <code>k</code>, slide the window from the left end to the
          right end one step at a time and return the maximum of each window.
        </p>
        <ul>
          <li>
            There are <code>n − k + 1</code> windows, so the output has that many values.
          </li>
          <li>Values may be negative and may repeat.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ nums.length ≤ 10⁵</code>, <code>-10⁴ ≤ nums[i] ≤ 10⁴</code>,{' '}
          <code>1 ≤ k ≤ nums.length</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3" output="[3, 3, 5, 5, 6, 7]">
          Windows: <code>[1, 3, −1]</code> → 3, <code>[3, −1, −3]</code> → 3, <code>[−1, −3, 5]</code> → 5, … ,{' '}
          <code>[3, 6, 7]</code> → 7.
        </Example>
        <Example n={2} input="nums = [1], k = 1" output="[1]">
          With <code>k = 1</code> every element is its own window.
        </Example>
        <Example n={3} input="nums = [9, 8, 7, 6], k = 2" output="[9, 8, 7]">
          Strictly decreasing: the max always sits at the window’s left edge and leaves on the next slide.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>For each of the <code>n − k + 1</code> windows, scan its <code>k</code> elements for the maximum.</p>
        <Mermaid
          caption="Rescan every window from scratch."
          chart={`
            flowchart TD
              A["i = 0"] --> B["res.append(max(nums[i : i+k]))"]
              B --> C["i += 1"]
              C --> D{"i ≤ n - k?"}
              D -- yes --> B
              D -- no --> E["return res"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def maxSlidingWindow(self, nums: list[int], k: int) -> list[int]:
                    return [max(nums[i:i + k]) for i in range(len(nums) - k + 1)]
          `}
        />
        <Complexity time="O(n · k)" space="O(1)" note="Excluding output. ~2.5 billion steps at n = 10⁵, k = n/2." />
      </Section>

      <Section title="Optimal: monotonic deque" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            If <code>nums[j] ≥ nums[i]</code> with <code>j &gt; i</code>, then <code>i</code> can never be a window max again:{' '}
            <code>j</code> is at least as large and stays in the window longer. So keep a deque of indices whose values are{' '}
            <strong>strictly decreasing</strong>:
          </p>
          <ul>
            <li>
              <strong>Push</strong> <code>r</code>: first pop from the back every index with a smaller value.
            </li>
            <li>
              <strong>Expire</strong>: if the front index has slid out (<code>q[0] ≤ r − k</code>), pop it from the front.
            </li>
            <li>
              <strong>Read</strong>: the front is the current window’s maximum.
            </li>
          </ul>
          <Callout variant="insight" title="Why store indices, not values?">
            <p>
              The index tells us when an element leaves the window. With values alone, duplicates and expiry become
              ambiguous.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Each index is pushed once and popped at most once."
            chart={`
              flowchart TD
                A["q = deque(), res = []"] --> B["for r, x in enumerate(nums)"]
                B --> C{"q and nums[q[-1]] < x?"}
                C -- yes --> D["q.pop()"]
                D --> C
                C -- no --> E["q.append(r)"]
                E --> F{"q[0] ≤ r - k?"}
                F -- yes --> G["q.popleft()"]
                F -- no --> H{"r ≥ k - 1?"}
                G --> H
                H -- yes --> I["res.append(nums[q[0]])"]
                H -- no --> B
                I --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [1, 3, -1, -3, 5, 3, 6, 7]</code>, <code>k = 3</code>
          </p>
          <ArrayTrace
            caption="Shaded = current window. Blue = incoming element. Green = window max (deque front). State shows deque indices → values."
            steps={[
              { array: [1, 3, -1, -3, 5, 3, 6, 7], pointers: { r: 1 }, window: [0, 1], highlight: [1], note: 'r = 0 pushes 0. r = 1: 3 > 1 → pop index 0, push 1. Window not full yet.', state: 'q = [1] → [3], res = []' },
              { array: [1, 3, -1, -3, 5, 3, 6, 7], pointers: { l: 0, r: 2 }, window: [0, 2], found: [1], note: '−1 < 3 → push. First full window; max = nums[1] = 3.', state: 'q = [1, 2] → [3, −1], res = [3]' },
              { array: [1, 3, -1, -3, 5, 3, 6, 7], pointers: { l: 1, r: 3 }, window: [1, 3], found: [1], note: '−3 < −1 → push. Front index 1 > r − k = 0, still inside. Max = 3.', state: 'q = [1, 2, 3] → [3, −1, −3], res = [3, 3]' },
              { array: [1, 3, -1, -3, 5, 3, 6, 7], pointers: { l: 2, r: 4 }, window: [2, 4], found: [4], note: '5 beats −3, −1, 3 → pop all three, push 4. Max = 5.', state: 'q = [4] → [5], res = [3, 3, 5]' },
              { array: [1, 3, -1, -3, 5, 3, 6, 7], pointers: { l: 3, r: 5 }, window: [3, 5], found: [4], highlight: [5], note: '3 < 5 → push. Max = 5.', state: 'q = [4, 5] → [5, 3], res = [3, 3, 5, 5]' },
              { array: [1, 3, -1, -3, 5, 3, 6, 7], pointers: { l: 4, r: 6 }, window: [4, 6], found: [6], note: '6 pops 3 and 5, push 6. Max = 6.', state: 'q = [6] → [6], res = [3, 3, 5, 5, 6]' },
              { array: [1, 3, -1, -3, 5, 3, 6, 7], pointers: { l: 5, r: 7 }, window: [5, 7], found: [7], note: '7 pops 6, push 7. Max = 7. Done.', state: 'q = [7] → [7], res = [3, 3, 5, 5, 6, 7]' },
            ]}
          />
          <p>
            Expiry never fires above because every front is popped by a larger value first. In{' '}
            <code>[9, 8, 7, 6], k = 2</code> it does: at <code>r = 2</code> the deque is <code>[0, 1, 2]</code> and index{' '}
            <code>0 ≤ 2 − 2</code> is popped from the front, leaving max <code>8</code>.
          </p>
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[8, 9, 10, 11, 12, 13, 14]}
            code={`
              from collections import deque

              class Solution:
                  def maxSlidingWindow(self, nums: list[int], k: int) -> list[int]:
                      q = deque()  # indices; nums[q[i]] strictly decreasing
                      res = []
                      for r, x in enumerate(nums):
                          while q and nums[q[-1]] < x:
                              q.pop()
                          q.append(r)
                          if q[0] <= r - k:  # front slid out of the window
                              q.popleft()
                          if r >= k - 1:
                              res.append(nums[q[0]])
                      return res
            `}
          />
          <Complexity time="O(n)" space="O(k)" note="Each index is appended once and removed at most once; the deque holds ≤ k indices." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n · k)</code>, <code>O(1)</code>, 'Rescans each window'],
            ['Max-heap with lazy deletion', <code>O(n log n)</code>, <code>O(n)</code>, 'Pop heap top while its index is outside the window'],
            ['Monotonic deque', <code>O(n)</code>, <code>O(k)</code>, 'Best: amortised O(1) per step'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Max / min of every window” → monotonic deque of indices.',
          'Pop from the back anything the new element dominates; pop from the front anything that expired.',
          'Store indices so you can detect when the front leaves the window.',
          'Start emitting results only once r ≥ k − 1 (the first full window).',
        ]}
      />

      <References
        items={[
          { title: '239. Sliding Window Maximum', source: 'LeetCode', url: 'https://leetcode.com/problems/sliding-window-maximum/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
