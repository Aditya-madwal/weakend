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

export default function BestTimeToBuyAndSellStock() {
  return (
    <>
      <Lead>
        Pick one day to buy and a later day to sell for the largest profit. Instead of trying every pair, sweep once and keep
        the <strong>cheapest price so far</strong> as the left edge of a window.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          You get an array <code>prices</code> where <code>prices[i]</code> is a stock’s price on day <code>i</code>. Make at
          most one transaction (buy once, then sell once) and return the maximum profit.
        </p>
        <ul>
          <li>The sell day must come strictly after the buy day.</li>
          <li>If no transaction makes money, return <code>0</code>.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ prices.length ≤ 10⁵</code>, <code>0 ≤ prices[i] ≤ 10⁴</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="prices = [7, 1, 5, 3, 6, 4]" output="5">
          Buy at <code>1</code> (day 1), sell at <code>6</code> (day 4). Selling at <code>7</code> isn’t allowed — it comes
          before the buy.
        </Example>
        <Example n={2} input="prices = [7, 6, 4, 3, 1]" output="0">
          Prices only fall, so every trade loses money; don’t trade.
        </Example>
        <Example n={3} input="prices = [2, 4, 1]" output="2">
          The global minimum <code>1</code> is on the last day — the best buy is the earlier <code>2</code>.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Try every buy day <code>i</code> with every later sell day <code>j</code> and keep the largest difference.</p>
        <Mermaid
          caption="Nested loops over all (buy, sell) pairs."
          chart={`
            flowchart TD
              A["best = 0, i = 0"] --> B["j = i + 1"]
              B --> C["best = max(best,<br/>prices[j] - prices[i])"]
              C --> D["j += 1"]
              D --> E{"j < n?"}
              E -- yes --> C
              E -- no --> F["i += 1"]
              F --> G{"i < n?"}
              G -- yes --> B
              G -- no --> H["return best"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def maxProfit(self, prices: list[int]) -> int:
                    best = 0
                    for i in range(len(prices)):
                        for j in range(i + 1, len(prices)):
                            best = max(best, prices[j] - prices[i])
                    return best
          `}
        />
        <Complexity time="O(n²)" space="O(1)" note="~5 billion pairs at n = 10⁵ — times out." />
      </Section>

      <Section title="Optimal: one pass with a running minimum" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            For a fixed sell day <code>r</code>, the best buy day is simply the cheapest day before it. So keep a pointer{' '}
            <code>l</code> at the lowest price seen so far and move <code>r</code> forward. Whenever <code>prices[r]</code>{' '}
            drops below <code>prices[l]</code>, jump <code>l</code> to <code>r</code>: any future sale is better off buying
            there.
          </p>
          <Callout variant="insight" title="Why jumping l is safe">
            <p>
              A new low makes every older buy day worse for all future sell days. Profits from the old <code>l</code> were
              already recorded in <code>best</code>, so nothing is lost.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="l tracks the cheapest day; r scans sell days."
            chart={`
              flowchart TD
                A["l = 0, best = 0"] --> B["for r in 1..n-1"]
                B --> C{"prices[r] < prices[l]?"}
                C -- yes --> D["l = r<br/>(new cheapest buy)"]
                C -- no --> E["best = max(best,<br/>prices[r] - prices[l])"]
                D --> B
                E --> B
                B -- done --> F["return best"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>prices = [7, 1, 5, 3, 6, 4]</code>
          </p>
          <ArrayTrace
            caption="Shaded = window [l, r] (buy at l, sell at r). Green = best trade."
            steps={[
              { array: [7, 1, 5, 3, 6, 4], pointers: { l: 0, r: 1 }, window: [0, 1], highlight: [1], note: '1 < 7 → new cheapest day. Move l to 1.', state: 'l = 1, best = 0' },
              { array: [7, 1, 5, 3, 6, 4], pointers: { l: 1, r: 2 }, window: [1, 2], note: 'Profit 5 − 1 = 4 → best = 4.', state: 'l = 1, best = 4' },
              { array: [7, 1, 5, 3, 6, 4], pointers: { l: 1, r: 3 }, window: [1, 3], note: 'Profit 3 − 1 = 2 → best stays 4.', state: 'l = 1, best = 4' },
              { array: [7, 1, 5, 3, 6, 4], pointers: { l: 1, r: 4 }, window: [1, 4], found: [1, 4], note: 'Profit 6 − 1 = 5 → best = 5.', state: 'l = 1, best = 5' },
              { array: [7, 1, 5, 3, 6, 4], pointers: { l: 1, r: 5 }, window: [1, 5], note: 'Profit 4 − 1 = 3 → best stays 5. Return 5.', state: 'l = 1, best = 5' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[5, 6, 7, 8]}
            code={`
              class Solution:
                  def maxProfit(self, prices: list[int]) -> int:
                      l, best = 0, 0  # l = index of cheapest price so far
                      for r in range(1, len(prices)):
                          if prices[r] < prices[l]:
                              l = r
                          else:
                              best = max(best, prices[r] - prices[l])
                      return best
            `}
          />
          <Complexity time="O(n)" space="O(1)" note="Single scan; two integers of state." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n²)</code>, <code>O(1)</code>, 'Checks every pair; too slow'],
            ['Running minimum (l / r)', <code>O(n)</code>, <code>O(1)</code>, 'Best: one pass, constant memory'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Best pair with i < j” → fix the right end and keep the best left end seen so far.',
          'Move the left pointer only when a strictly better (cheaper) start appears.',
          'Initialise best = 0 so falling prices return 0, not a negative number.',
          'The global minimum isn’t always the right buy — it may come after the best sell (e.g. [2, 4, 1]).',
        ]}
      />

      <References
        items={[
          { title: '121. Best Time to Buy and Sell Stock', source: 'LeetCode', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
