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

export default function GroupAnagrams() {
  return (
    <>
      <Lead>
        Bucket a list of words so that anagrams end up together. The grouping pattern: compute a <strong>canonical key</strong>{' '}
        that is identical for all anagrams, and use it as a hash-map key.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Given an array of strings <code>strs</code>, group the strings that are anagrams of each other and return the
          groups.
        </p>
        <ul>
          <li>Two strings are anagrams if they contain the same letters with the same counts.</li>
          <li>Groups, and the words inside each group, may be returned in any order.</li>
          <li>Strings contain only lowercase English letters; the empty string is allowed.</li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ strs.length ≤ 10⁴</code>, <code>0 ≤ strs[i].length ≤ 100</code>.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example
          n={1}
          input='strs = ["eat", "tea", "tan", "ate", "nat", "bat"]'
          output='[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]'
        >
          <code>eat</code>/<code>tea</code>/<code>ate</code> share letters a, e, t; <code>tan</code>/<code>nat</code> share
          a, n, t; <code>bat</code> is alone.
        </Example>
        <Example n={2} input='strs = [""]' output='[[""]]'>
          The empty string forms its own group.
        </Example>
        <Example n={3} input='strs = ["a"]' output='[["a"]]' />
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          For each word, scan the groups built so far and compare it with each group’s first word using an anagram check;
          join the first match or start a new group.
        </p>
        <Mermaid
          caption="Every word is compared against every existing group."
          chart={`
            flowchart TD
              A["groups = []"] --> B["for s in strs"]
              B --> C["for g in groups"]
              C --> D{"anagram(g[0], s)?"}
              D -- yes --> E["g.append(s)"]
              E --> B
              D -- no --> C
              C -- no match --> F["groups.append([s])"]
              F --> B
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            class Solution:
                def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
                    groups = []
                    for s in strs:
                        for g in groups:
                            if sorted(g[0]) == sorted(s):
                                g.append(s)
                                break
                        else:  # no group matched
                            groups.append([s])
                    return groups
          `}
        />
        <Complexity time="O(n² · k log k)" space="O(n · k)" note="n words of length ≤ k; up to n groups to scan per word." />
      </Section>

      <Section title="Sorted-string key" eyebrow="Approach 2">
        <p>
          Sorting a word’s letters gives the same string for every anagram (<code>"eat"</code>, <code>"tea"</code>,{' '}
          <code>"ate"</code> → <code>"aet"</code>). Use it as a dictionary key, so each word finds its group in O(1).
        </p>
        <CodeBlock
          filename="sorted_key.py"
          highlight={[7]}
          code={`
            from collections import defaultdict

            class Solution:
                def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
                    groups = defaultdict(list)
                    for s in strs:
                        groups["".join(sorted(s))].append(s)
                    return list(groups.values())
          `}
        />
        <Complexity time="O(n · k log k)" space="O(n · k)" note="Sorting each word dominates." />
      </Section>

      <Section title="Optimal: character-count key" eyebrow="Approach 3">
        <SubSection title="Intuition">
          <p>
            Anagrams have identical letter counts. Count the 26 letters of each word in O(k) and use the counts as the key —
            no sorting needed.
          </p>
          <Callout variant="insight" title="Lists can’t be keys">
            <p>
              Python lists are mutable and unhashable, so convert the count array to a <code>tuple</code> before using it as a
              dictionary key.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="Count letters → tuple key → append to that bucket."
            chart={`
              flowchart TD
                A["groups = defaultdict(list)"] --> B["for s in strs"]
                B --> C["count = [0] * 26"]
                C --> D["count[ch] += 1 for ch in s"]
                D --> E["groups[tuple(count)].append(s)"]
                E --> B
                B -- done --> F["return list(groups.values())"]
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <p>
            <code>strs = ["eat", "tea", "tan", "ate", "nat", "bat"]</code> — keys written as their non-zero counts (e.g.{' '}
            <code>a1 e1 t1</code> stands for the 26-tuple with 1 at a, e and t).
          </p>
          <ArrayTrace
            caption="Blue = current word, green = word joined an existing group."
            steps={[
              { array: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], pointers: { i: 0 }, highlight: [0], note: 'key a1 e1 t1 is new → new group.', state: '{a1e1t1: [eat]}' },
              { array: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], pointers: { i: 1 }, found: [1], note: 'key a1 e1 t1 exists → append.', state: '{a1e1t1: [eat, tea]}' },
              { array: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], pointers: { i: 2 }, highlight: [2], note: 'key a1 n1 t1 is new → new group.', state: '{a1e1t1: [eat, tea], a1n1t1: [tan]}' },
              { array: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], pointers: { i: 3 }, found: [3], note: 'key a1 e1 t1 → append.', state: '{a1e1t1: [eat, tea, ate], a1n1t1: [tan]}' },
              { array: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], pointers: { i: 4 }, found: [4], note: 'key a1 n1 t1 → append.', state: '{a1e1t1: [eat, tea, ate], a1n1t1: [tan, nat]}' },
              { array: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'], pointers: { i: 5 }, highlight: [5], note: 'key a1 b1 t1 is new → new group. Return the 3 groups.', state: '{a1e1t1: [eat, tea, ate], a1n1t1: [tan, nat], a1b1t1: [bat]}' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[7, 8, 9, 10]}
            code={`
              from collections import defaultdict

              class Solution:
                  def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
                      groups = defaultdict(list)
                      for s in strs:
                          count = [0] * 26
                          for ch in s:
                              count[ord(ch) - ord('a')] += 1
                          groups[tuple(count)].append(s)
                      return list(groups.values())
            `}
          />
          <Complexity time="O(n · k)" space="O(n · k)" note="Each key is a 26-tuple, so hashing it is O(26) = O(1) per word." />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Brute force', <code>O(n² · k log k)</code>, <code>O(n · k)</code>, 'Rescans groups for every word'],
            ['Sorted-string key', <code>O(n · k log k)</code>, <code>O(n · k)</code>, 'Simplest; any alphabet'],
            ['Count-tuple key', <code>O(n · k)</code>, <code>O(n · k)</code>, 'Best asymptotically for a fixed alphabet'],
          ]}
        />
        <p>
          With <code>k ≤ 100</code>, the sorted key is often just as fast in practice; the count key wins as words get longer.
        </p>
      </Section>

      <KeyTakeaways
        items={[
          'Grouping by equivalence → hash map from a canonical key to a list.',
          'Canonical key for anagrams: sorted letters, or a letter-count signature.',
          'Convert list signatures to tuples so they’re hashable.',
          'defaultdict(list) removes the “create the group if missing” branch.',
        ]}
      />

      <References
        items={[
          { title: '49. Group Anagrams', source: 'LeetCode', url: 'https://leetcode.com/problems/group-anagrams/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
