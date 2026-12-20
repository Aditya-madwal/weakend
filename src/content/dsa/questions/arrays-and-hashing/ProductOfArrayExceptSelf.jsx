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

export default function ProductOfArrayExceptSelf() {
  return (
    <>
      <Lead>
        For every index, return the product of all the other elements — without division. The pattern is{' '}
        <strong>prefix and suffix products</strong>: the answer at <code>i</code> is (product of everything left of{' '}
        <code>i</code>) × (product of everything right of <code>i</code>).
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an integer array <code>nums</code>, return an array <code>answer</code> where <code>answer[i]</code> is the
          product of every element of <code>nums</code> except <code>nums[i]</code>.
        </p>
        <ul>
          <li>Must run in O(n) time.</li>
          <li>The division operator is not allowed.</li>
          <li>Every prefix and suffix product fits in a 32-bit integer.</li>
          <li>Follow-up: use O(1) extra space (the output array doesn’t count).</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>2 ≤ nums.length ≤ 10⁵</code>, <code>-30 ≤ nums[i] ≤ 30</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="nums = [1, 2, 3, 4]" output="[24, 12, 8, 6]">
          e.g. <code>answer[1] = 1 × 3 × 4 = 12</code>.
        </Example>
        <Example n={2} input="nums = [-1, 1, 0, -3, 3]" output="[0, 0, 9, 0, 0]">
          One zero: every product that includes it is 0; only the zero’s own slot is non-zero (<code>-1 × 1 × -3 × 3 = 9</code>).
        </Example>
        <Example n={3} input="nums = [0, 0]" output="[0, 0]">
          Edge case: two zeros make every answer 0.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>For each index <code>i</code>, multiply every element at <code>j ≠ i</code>.</p>
        <Mermaid
          caption="Nested loops: one full pass per output slot."
          chart={`
            flowchart TD
              A["res = [1] * n"] --> B["for i in range(n)"]
              B --> C["for j in range(n)"]
              C --> D{"j != i?"}
              D -- yes --> E["res[i] *= nums[j]"]
              D -- no --> C
              E --> C
              C -- done --> B
              B -- done --> F["return res"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def productExceptSelf(self, nums: list[int]) -> list[int]:
                    n = len(nums)
                    res = [1] * n
                    for i in range(n):
                        for j in range(n):
                            if j != i:
                                res[i] *= nums[j]
                    return res
          `}
        />
        <Complexity time="O(n²)" space="O(1)" note="~10¹⁰ multiplications at n = 10⁵ — too slow." />
        <Callout variant="warning" title="Why not total product ÷ nums[i]?">
          <p>
            Computing the total product once and dividing is O(n), but division is explicitly banned — and it breaks on zeros:{' '}
            <code>nums[i] = 0</code> means dividing by zero. Patching it requires counting zeros (one zero → only that slot is
            non-zero; two or more → all zeros). The prefix/suffix approach handles zeros with no special cases.
          </p>
        </Callout>
      </Section>

      <Section title="Optimal: prefix & suffix products" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            <code>answer[i] = (nums[0] × … × nums[i−1]) × (nums[i+1] × … × nums[n−1])</code>. Both halves can be built
            incrementally: a running <code>prefix</code> product from the left and a running <code>suffix</code> product from the
            right.
          </p>
          <Callout variant="insight" title="O(1) extra space">
            <p>
              The textbook version stores two arrays, <code>pre</code> and <code>suf</code>. Instead, write the prefix products
              straight into <code>res</code>, then sweep right-to-left multiplying in a single running <code>suffix</code>{' '}
              variable. Only the output array is allocated.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Two passes over the array, two scalar accumulators."
            chart={`
              flowchart TD
                A["res = [1] * n<br/>prefix = 1"] --> B["left → right: i = 0..n-1"]
                B --> C["res[i] = prefix<br/>prefix *= nums[i]"]
                C --> D["suffix = 1"]
                D --> E["right → left: i = n-1..0"]
                E --> F["res[i] *= suffix<br/>suffix *= nums[i]"]
                F --> G["return res"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>nums = [1, 2, 3, 4]</code>. The cells show <code>res</code>.
          </p>
          <ArrayTrace
            caption="Blue = slot just written, green = final value."
            steps={[
              { array: [1, 1, 1, 1], pointers: { i: 1 }, highlight: [0, 1], note: 'Prefix pass, i = 0..1: res[0] = 1 (nothing on the left), prefix = 1; res[1] = 1, prefix = 1 × 2 = 2.', state: 'prefix = 2' },
              { array: [1, 1, 2, 6], pointers: { i: 3 }, highlight: [2, 3], note: 'i = 2..3: res[2] = 2, prefix = 6; res[3] = 6, prefix = 24. res now holds left products.', state: 'prefix = 24' },
              { array: [1, 1, 2, 6], pointers: { i: 3 }, found: [3], note: 'Suffix pass, i = 3: res[3] = 6 × 1 = 6 (nothing on the right), suffix = 1 × 4 = 4.', state: 'suffix = 4' },
              { array: [1, 1, 8, 6], pointers: { i: 2 }, found: [2, 3], note: 'i = 2: res[2] = 2 × 4 = 8, suffix = 4 × 3 = 12.', state: 'suffix = 12' },
              { array: [1, 12, 8, 6], pointers: { i: 1 }, found: [1, 2, 3], note: 'i = 1: res[1] = 1 × 12 = 12, suffix = 12 × 2 = 24.', state: 'suffix = 24' },
              { array: [24, 12, 8, 6], pointers: { i: 0 }, found: [0, 1, 2, 3], note: 'i = 0: res[0] = 1 × 24 = 24. Done.', state: 'return [24, 12, 8, 6]' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[5, 6, 7, 8, 9, 10, 11, 12]}
            code={`
              class Solution:
                  def productExceptSelf(self, nums: list[int]) -> list[int]:
                      n = len(nums)
                      res = [1] * n
                      prefix = 1
                      for i in range(n):
                          res[i] = prefix      # product of nums[:i]
                          prefix *= nums[i]
                      suffix = 1
                      for i in range(n - 1, -1, -1):
                          res[i] *= suffix     # times product of nums[i+1:]
                          suffix *= nums[i]
                      return res
            `}
          />
          <Complexity time="O(n)" space="O(1)" note="Two linear passes; only the output array is allocated." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n²)</code>, <code>O(1)</code>, 'Recomputes the product for every slot'],
            ['Total product ÷ nums[i]', <code>O(n)</code>, <code>O(1)</code>, 'Not allowed; needs zero-count special cases'],
            ['Prefix + suffix arrays', <code>O(n)</code>, <code>O(n)</code>, 'Clear, but two extra arrays'],
            ['Prefix in res + running suffix', <code>O(n)</code>, <code>O(1)</code>, 'Best: meets the follow-up'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Everything except i” → split into “everything left of i” × “everything right of i”.',
          'Prefix/suffix passes replace division and handle zeros with no special cases.',
          'Reuse the output array for one pass and a scalar for the other to get O(1) extra space.',
          'Initialize accumulators to 1 (the multiplicative identity), and write before multiplying so nums[i] is excluded.',
        ]}
      />

      <References
        items={[
          { title: '238. Product of Array Except Self', source: 'LeetCode', url: 'https://leetcode.com/problems/product-of-array-except-self/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
