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
  KeyTakeaways,
  References,
} from '@/components/notes'

const BOARD_1 = ['53..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419..5', '....8..79']
const BOARD_2 = ['83..7....', ...BOARD_1.slice(1)]

function Board({ rows }) {
  return (
    <>
      {rows.map((r, i) => (
        <span key={i} className="block">
          {r}
        </span>
      ))}
    </>
  )
}

export default function ValidSudoku() {
  return (
    <>
      <Lead>
        Check whether a partially filled 9×9 Sudoku board breaks any rule. The pattern is <strong>hash sets per unit</strong>:
        one set for each row, column and 3×3 box, with the box identified by the key <code>(r // 3, c // 3)</code>.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given a 9×9 board of digits <code>'1'</code>–<code>'9'</code> and empty cells <code>'.'</code>, return whether the{' '}
          <em>filled</em> cells are valid:
        </p>
        <ul>
          <li>No digit repeats within a row.</li>
          <li>No digit repeats within a column.</li>
          <li>No digit repeats within any of the nine 3×3 boxes.</li>
          <li>Only the filled cells are checked — the board doesn’t have to be solvable.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>board</code> is exactly 9×9; each cell is a digit <code>1–9</code> or{' '}
          <code>'.'</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <p>Each row is written as a 9-character string.</p>
        <Example n={1} input={<Board rows={BOARD_1} />} output="true">
          No row, column or box contains a repeated digit.
        </Example>
        <Example n={2} input={<Board rows={BOARD_2} />} output="false">
          Same board with the top-left cell changed to <code>8</code>. The top-left box now has two 8s (at <code>(0, 0)</code>{' '}
          and <code>(2, 2)</code>) — and column 0 also has two 8s.
        </Example>
        <Example n={3} input="only (0, 0) = '5' and (8, 0) = '5'; every other cell '.'" output="false">
          Edge case: rows and boxes are fine, but column 0 repeats 5. A mostly empty board can still be invalid.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          Run three separate passes: check all 9 rows, then all 9 columns, then all 9 boxes, each with a fresh “any duplicates?”
          test.
        </p>
        <Mermaid
          caption="Three independent sweeps over the board."
          chart={`
            flowchart LR
              A["9 rows:<br/>duplicates?"] -- no --> B["9 columns:<br/>duplicates?"]
              B -- no --> C["9 boxes:<br/>duplicates?"]
              C -- no --> D["return True"]
              A -- yes --> F["return False"]
              B -- yes --> F
              C -- yes --> F
          `}
        />
        <CodeBlock
          filename="three_passes.py"
          code={`
            class Solution:
                def isValidSudoku(self, board: list[list[str]]) -> bool:
                    def ok(cells: list[str]) -> bool:
                        digits = [v for v in cells if v != '.']
                        return len(digits) == len(set(digits))

                    for r in range(9):
                        if not ok(board[r]):
                            return False
                    for c in range(9):
                        if not ok([board[r][c] for r in range(9)]):
                            return False
                    for br in range(0, 9, 3):
                        for bc in range(0, 9, 3):
                            box = [board[r][c] for r in range(br, br + 3) for c in range(bc, bc + 3)]
                            if not ok(box):
                                return False
                    return True
          `}
        />
        <Complexity time="O(81 × 3) = O(1)" space="O(9) = O(1)" note="Fixed-size board, so everything is constant; each cell is read three times." />
        <Callout variant="clarify" title="It isn’t really slow">
          <p>
            For a fixed 9×9 board every approach is O(1). For an n×n board this is O(n²) — same as the single pass. The
            single pass wins on elegance: one sweep, one check per cell, and it stops at the first conflict.
          </p>
        </Callout>
      </Section>

      <Section title="Optimal: single pass with hash sets" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Every filled cell belongs to exactly one row, one column and one box. Keep a set of seen digits for each of the 27
            units; when visiting a cell, if its digit is already in any of its three sets, the board is invalid.
          </p>
          <Callout variant="insight" title="Naming the box">
            <p>
              Integer division maps a cell to its box: <code>(r // 3, c // 3)</code> ranges over <code>(0, 0)</code>…
              <code>(2, 2)</code>. Cells <code>(1, 2)</code> and <code>(2, 0)</code> share key <code>(0, 0)</code>; cell{' '}
              <code>(4, 7)</code> is in box <code>(1, 2)</code>. (A flat index <code>(r // 3) * 3 + c // 3</code> works too.)
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="One sweep; three set lookups per filled cell."
            chart={`
              flowchart TD
                A["rows, cols, boxes = sets"] --> B["for each cell (r, c)"]
                B --> C{"v == '.'?"}
                C -- yes --> B
                C -- no --> D["box = (r // 3, c // 3)"]
                D --> E{"v in rows[r] or cols[c]<br/>or boxes[box]?"}
                E -- yes --> F["return False"]
                E -- no --> G["add v to all three sets"]
                G --> B
                B -- done --> H["return True"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            Board from Example 2, scanned row by row (empty cells skipped).
          </p>
          <DataTable
            caption="The duplicate 8 is caught by the box set before the scan ever reaches row 3."
            columns={['Cell (r, c)', 'v', 'Box key', 'Check', 'boxes[key] after']}
            rows={[
              [<code>(0, 0)</code>, '8', <code>(0, 0)</code>, 'new in row 0, col 0, box → add', <code>{'{8}'}</code>],
              [<code>(0, 1)</code>, '3', <code>(0, 0)</code>, 'new → add', <code>{'{8, 3}'}</code>],
              [<code>(0, 4)</code>, '7', <code>(0, 1)</code>, 'new → add (different box)', <code>{'{7}'}</code>],
              [<code>(1, 0)</code>, '6', <code>(0, 0)</code>, 'new → add', <code>{'{8, 3, 6}'}</code>],
              [<code>(1, 3)…(1, 5)</code>, '1, 9, 5', <code>(0, 1)</code>, 'new → add', <code>{'{7, 1, 9, 5}'}</code>],
              [<code>(2, 1)</code>, '9', <code>(0, 0)</code>, '9 is in rows[1], but not rows[2] / cols[1] / box → add', <code>{'{8, 3, 6, 9}'}</code>],
              [<code>(2, 2)</code>, '8', <code>(0, 0)</code>, <strong>8 ∈ boxes[(0, 0)] → return False</strong>, '—'],
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[5, 6, 7, 13, 14, 15, 16, 17, 18]}
            code={`
              from collections import defaultdict

              class Solution:
                  def isValidSudoku(self, board: list[list[str]]) -> bool:
                      rows = defaultdict(set)
                      cols = defaultdict(set)
                      boxes = defaultdict(set)  # key: (r // 3, c // 3)
                      for r in range(9):
                          for c in range(9):
                              v = board[r][c]
                              if v == '.':
                                  continue
                              box = (r // 3, c // 3)
                              if v in rows[r] or v in cols[c] or v in boxes[box]:
                                  return False
                              rows[r].add(v)
                              cols[c].add(v)
                              boxes[box].add(v)
                      return True
            `}
          />
          <Complexity time="O(81) = O(1)" space="O(81) = O(1)" note="O(n²) time and space for a general n×n board." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Three separate passes', <code>O(n²)</code>, <code>O(n)</code>, 'Each cell read 3 times; easy to reason about'],
            ['Single pass + 27 hash sets', <code>O(n²)</code>, <code>O(n²)</code>, 'Best: one sweep, early exit'],
            ['Single pass + bitmasks', <code>O(n²)</code>, <code>O(n)</code>, '27 integers instead of sets; bit d marks digit d'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“No duplicates within each group” → one hash set per group.',
          'Map a cell to its 3×3 box with (r // 3, c // 3) — a reusable grid-bucketing trick.',
          'Validate only what’s filled: skip "." cells, and don’t try to solve the board.',
          'Fixed-size input makes every approach O(1); compare approaches by passes and clarity, not big-O.',
        ]}
      />

      <References
        items={[
          { title: '36. Valid Sudoku', source: 'LeetCode', url: 'https://leetcode.com/problems/valid-sudoku/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
