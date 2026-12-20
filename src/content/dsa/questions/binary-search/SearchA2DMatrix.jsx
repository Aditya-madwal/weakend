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

const flat = [1, 3, 5, 7, 10, 11, 16, 20, 23, 30, 34, 60]

export default function SearchA2DMatrix() {
  return (
    <>
      <Lead>
        Decide whether a value exists in a row-sorted matrix where each row starts after the previous one ends. Read row by
        row, the matrix is <strong>one sorted array</strong>, so a single binary search over indices{' '}
        <code>0 … m·n − 1</code> solves it.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an <code>m × n</code> integer matrix and a <code>target</code>, return <code>true</code> if the target appears
          in the matrix, otherwise <code>false</code>.
        </p>
        <ul>
          <li>Each row is sorted in non-decreasing order.</li>
          <li>The first value of each row is greater than the last value of the previous row.</li>
          <li>The solution must run in O(log(m·n)) time.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ m, n ≤ 100</code>, <code>-10⁴ ≤ matrix[i][j], target ≤ 10⁴</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example n={1} input="matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3" output="true">
          3 is at row 0, column 1.
        </Example>
        <Example n={2} input="matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 13" output="false">
          13 would fall between 11 and 16 in row 1, but isn’t there.
        </Example>
        <Example n={3} input="matrix = [[1]], target = 2" output="false">
          Single cell, no match.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>Check every cell. Uses none of the ordering.</p>
        <Mermaid
          caption="Scan all m·n cells."
          chart={`
            flowchart TD
              A["for each row"] --> B["for each value in row"]
              B --> C{"value == target?"}
              C -- yes --> D["return True"]
              C -- no --> B
              B -->|row done| A
              A -->|all rows done| E["return False"]
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def searchMatrix(self, matrix: list[list[int]], target: int) -> bool:
                    for row in matrix:
                        for value in row:
                            if value == target:
                                return True
                    return False
          `}
        />
        <Complexity time="O(m·n)" space="O(1)" />
      </Section>

      <Section title="Better: row, then column" eyebrow="Approach 2">
        <p>
          Binary search the rows to find the one whose range <code>[row[0], row[-1]]</code> contains the target, then binary
          search inside that row. Already logarithmic, but needs two loops.
        </p>
        <CodeBlock
          filename="two_searches.py"
          code={`
            class Solution:
                def searchMatrix(self, matrix: list[list[int]], target: int) -> bool:
                    top, bot = 0, len(matrix) - 1
                    while top <= bot:
                        mid = (top + bot) // 2
                        if target < matrix[mid][0]:
                            bot = mid - 1
                        elif target > matrix[mid][-1]:
                            top = mid + 1
                        else:
                            break
                    if top > bot:
                        return False
                    row = matrix[(top + bot) // 2]
                    l, r = 0, len(row) - 1
                    while l <= r:
                        m = (l + r) // 2
                        if row[m] == target:
                            return True
                        if row[m] < target:
                            l = m + 1
                        else:
                            r = m - 1
                    return False
          `}
        />
        <Complexity time="O(log m + log n)" space="O(1)" note="Same as O(log(m·n)); just more code." />
      </Section>

      <Section title="Optimal: flatten into one sorted array" eyebrow="Approach 3">
        <SubSection title="Intuition">
          <p>
            Number the cells row by row: index <code>k</code> runs from <code>0</code> to <code>m·n − 1</code>. Thanks to the
            two ordering rules, values are sorted by <code>k</code>, so run a normal binary search on <code>k</code> and convert
            each midpoint back to a cell.
          </p>
          <Callout variant="insight" title="Index ↔ cell">
            <p>
              With <code>n</code> columns, index <code>k</code> lives at <code>row = k // n</code>, <code>col = k % n</code>. No
              copy of the matrix is made; the flattening is virtual.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Binary search on virtual indices."
            chart={`
              flowchart TD
                A["l = 0, r = m·n - 1"] --> B{"l <= r?"}
                B -- no --> G["return False"]
                B -- yes --> C["mid = (l + r) // 2<br/>val = matrix[mid // n][mid % n]"]
                C --> D{"val vs target"}
                D -- equal --> E["return True"]
                D -- less --> F["l = mid + 1"]
                D -- greater --> H["r = mid - 1"]
                F --> B
                H --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            Example 1 with <code>target = 3</code>, <code>n = 4</code>. The flattened view:
          </p>
          <ArrayTrace
            caption="m = mid. Blue = value at matrix[mid // 4][mid % 4], grey = eliminated."
            steps={[
              { array: flat, pointers: { l: 0, m: 5, r: 11 }, highlight: [5], note: 'mid = 5 → matrix[1][1] = 11 > 3 → r = 4.' },
              { array: flat, pointers: { l: 0, m: 2, r: 4 }, highlight: [2], dim: [5, 6, 7, 8, 9, 10, 11], note: 'mid = 2 → matrix[0][2] = 5 > 3 → r = 1.' },
              { array: flat, pointers: { l: 0, m: 0, r: 1 }, highlight: [0], dim: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], note: 'mid = 0 → matrix[0][0] = 1 < 3 → l = 1.' },
              { array: flat, pointers: { l: 1, m: 1, r: 1 }, found: [1], dim: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], note: 'mid = 1 → matrix[0][1] = 3 == target → return True.' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[4, 6, 7]}
            code={`
              class Solution:
                  def searchMatrix(self, matrix: list[list[int]], target: int) -> bool:
                      rows, cols = len(matrix), len(matrix[0])
                      l, r = 0, rows * cols - 1
                      while l <= r:
                          mid = (l + r) // 2
                          val = matrix[mid // cols][mid % cols]
                          if val == target:
                              return True
                          if val < target:
                              l = mid + 1
                          else:
                              r = mid - 1
                      return False
            `}
          />
          <Complexity time="O(log(m·n))" space="O(1)" note="At most ~14 checks for a 100 × 100 matrix." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Scan every cell', <code>O(m·n)</code>, <code>O(1)</code>, 'Ignores ordering'],
            ['Row search, then column search', <code>O(log m + log n)</code>, <code>O(1)</code>, 'Optimal, but two loops and an extra edge case'],
            ['Flattened binary search', <code>O(log(m·n))</code>, <code>O(1)</code>, 'One loop; index → (k // n, k % n)'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          'A matrix whose rows continue each other is a sorted 1-D array in disguise.',
          'Map a flat index to a cell with row = k // n, col = k % n (divide by the number of columns, not rows).',
          'log m + log n = log(m·n): both binary-search approaches have the same complexity.',
          'Contrast with Search a 2D Matrix II (rows and columns sorted independently), which needs the staircase walk from a corner.',
        ]}
      />

      <References
        items={[
          { title: '74. Search a 2D Matrix', source: 'LeetCode', url: 'https://leetcode.com/problems/search-a-2d-matrix/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
