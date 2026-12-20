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

export default function TimeBasedKeyValueStore() {
  return (
    <>
      <Lead>
        Design a key-value store that keeps every version of a value and answers “what was the value at time t?”. Store each
        key’s history as a list, which is already sorted by timestamp, and <strong>binary search</strong> for the latest
        timestamp ≤ t.
      </Lead>

      <Section title="Problem" eyebrow="Question">
        <p>
          Implement a class <code>TimeMap</code>:
        </p>
        <ul>
          <li>
            <code>set(key, value, timestamp)</code>: record <code>value</code> for <code>key</code> at{' '}
            <code>timestamp</code>.
          </li>
          <li>
            <code>get(key, timestamp)</code>: return the value from the <code>set</code> with the largest timestamp{' '}
            <code>≤ timestamp</code>, or <code>""</code> if there is none.
          </li>
          <li>
            Timestamps passed to <code>set</code> are strictly increasing across all calls.
          </li>
        </ul>
        <p>
          <strong>Constraints:</strong> <code>1 ≤ timestamp ≤ 10⁷</code>, keys and values up to 100 characters, at most{' '}
          <code>2 · 10⁵</code> calls in total.
        </p>
      </Section>

      <Section title="Examples" eyebrow="Test cases">
        <Example
          n={1}
          input={'set("foo","bar",1), get("foo",1), get("foo",3), set("foo","bar2",4), get("foo",4), get("foo",5)'}
          output={'null, "bar", "bar", null, "bar2", "bar2"'}
        >
          <code>get("foo", 3)</code>: no entry at 3, the latest earlier one is at 1 → <code>"bar"</code>.
        </Example>
        <Example n={2} input={'set("love","high",10), get("love",5)'} output={'null, ""'}>
          Edge case: the query is earlier than every stored timestamp → empty string.
        </Example>
        <Example n={3} input={'get("missing",1)'} output={'""'}>
          Unknown key → empty string.
        </Example>
      </Section>

      <Section title="Brute force" eyebrow="Approach 1">
        <p>
          Keep a dict of lists (<code>key → [(timestamp, value), …]</code>). On <code>get</code>, scan the key’s list and
          keep the last entry whose timestamp is ≤ t.
        </p>
        <Mermaid
          caption="get(): linear scan of one key’s history."
          chart={`
            flowchart TD
              A["res = empty string"] --> B["for ts, val in store[key]"]
              B --> C{"ts <= t?"}
              C -- yes --> D["res = val"]
              C -- no --> E["break: later entries are newer"]
              D --> B
              B -->|done| F["return res"]
              E --> F
          `}
        />
        <CodeBlock
          filename="brute_force.py"
          code={`
            from collections import defaultdict

            class TimeMap:
                def __init__(self):
                    self.store = defaultdict(list)  # key -> [(timestamp, value)]

                def set(self, key: str, value: str, timestamp: int) -> None:
                    self.store[key].append((timestamp, value))

                def get(self, key: str, timestamp: int) -> str:
                    res = ""
                    for ts, val in self.store.get(key, []):
                        if ts > timestamp:
                            break
                        res = val
                    return res
          `}
        />
        <Complexity time="set O(1), get O(k)" space="O(N)" note="k = entries for that key, N = total set calls." />
      </Section>

      <Section title="Optimal: binary search per key" eyebrow="Approach 2">
        <SubSection title="Intuition">
          <p>
            Because timestamps arrive in increasing order, appending keeps each key’s list sorted for free. <code>get</code>{' '}
            is then “find the rightmost timestamp ≤ t”: a binary search that records a candidate whenever{' '}
            <code>ts ≤ t</code> and keeps looking right for a later one.
          </p>
          <Callout variant="insight" title="Sorted for free">
            <p>
              The guarantee of increasing timestamps is what makes this work. Without it you’d need to insert in order{' '}
              (<code>bisect.insort</code>, O(k)) or use a balanced tree.
            </p>
          </Callout>
        </SubSection>

        <SubSection title="Algorithm">
          <Mermaid
            caption="get(): rightmost entry with timestamp <= t."
            chart={`
              flowchart TD
                A["pairs = store[key]<br/>l = 0, r = len - 1, res = empty"] --> B{"l <= r?"}
                B -- no --> G["return res"]
                B -- yes --> C["m = (l + r) // 2"]
                C --> D{"pairs[m].ts <= t?"}
                D -- yes --> E["res = pairs[m].value<br/>l = m + 1"]
                D -- no --> F["r = m - 1"]
                E --> B
                F --> B
            `}
          />
        </SubSection>

        <SubSection title="Dry run">
          <DataTable
            caption="Operations on one TimeMap."
            columns={['Operation', 'store["foo"] after', 'Binary search', 'Returns']}
            rows={[
              [<code>set("foo","a",1)</code>, <code>[(1,a)]</code>, '—', <code>null</code>],
              [<code>set("foo","b",4)</code>, <code>[(1,a), (4,b)]</code>, '—', <code>null</code>],
              [<code>set("foo","c",7)</code>, <code>[(1,a), (4,b), (7,c)]</code>, '—', <code>null</code>],
              [<code>set("foo","d",10)</code>, <code>[(1,a), (4,b), (7,c), (10,d)]</code>, '—', <code>null</code>],
              [<code>get("foo",5)</code>, 'unchanged', 'm=1: 4 ≤ 5 → res=b, l=2 · m=2: 7 > 5 → r=1 · stop', <code>"b"</code>],
              [<code>get("foo",10)</code>, 'unchanged', 'm=1: 4 ≤ 10 → l=2 · m=2: 7 ≤ 10 → l=3 · m=3: 10 ≤ 10 → res=d, l=4 · stop', <code>"d"</code>],
              [<code>get("foo",0)</code>, 'unchanged', 'm=1: 4 > 0 → r=0 · m=0: 1 > 0 → r=-1 · stop', <code>""</code>],
              [<code>get("bar",3)</code>, '—', 'empty list, loop never runs', <code>""</code>],
            ]}
          />
          <p>
            <code>get("foo", 5)</code> on the timestamps list:
          </p>
          <ArrayTrace
            caption="Blue = timestamp compared, grey = eliminated, green = answer (rightmost ts ≤ 5)."
            steps={[
              { array: [1, 4, 7, 10], pointers: { l: 0, m: 1, r: 3 }, highlight: [1], note: '4 ≤ 5 → candidate. res = "b", search right: l = 2.', state: 'res = "b"' },
              { array: [1, 4, 7, 10], pointers: { l: 2, m: 2, r: 3 }, highlight: [2], dim: [0, 1], note: '7 > 5 → too late. r = 1.', state: 'res = "b"' },
              { array: [1, 4, 7, 10], pointers: { r: 1, l: 2 }, found: [1], dim: [0, 2, 3], note: 'l > r → stop. Return "b".', state: 'res = "b"' },
            ]}
          />
        </SubSection>

        <SubSection title="Code">
          <CodeBlock
            filename="optimal.py"
            highlight={[12, 13, 14, 15, 16, 17, 18, 19]}
            code={`
              from collections import defaultdict

              class TimeMap:
                  def __init__(self):
                      self.store = defaultdict(list)  # key -> [(timestamp, value)]

                  def set(self, key: str, value: str, timestamp: int) -> None:
                      self.store[key].append((timestamp, value))  # stays sorted

                  def get(self, key: str, timestamp: int) -> str:
                      pairs = self.store.get(key, [])
                      res, l, r = "", 0, len(pairs) - 1
                      while l <= r:
                          m = (l + r) // 2
                          if pairs[m][0] <= timestamp:
                              res = pairs[m][1]   # candidate; look for a later one
                              l = m + 1
                          else:
                              r = m - 1
                      return res
            `}
          />
          <Complexity time="set O(1), get O(log k)" space="O(N)" note="k = entries for that key, N = total set calls." />
          <p>
            The same lookup with the standard library: <code>bisect_right</code> returns the first index with timestamp{' '}
            <code>&gt; t</code>, so the answer is one to its left.
          </p>
          <CodeBlock
            filename="bisect_version.py"
            highlight={[14, 15]}
            code={`
              from bisect import bisect_right
              from collections import defaultdict

              class TimeMap:
                  def __init__(self):
                      self.times = defaultdict(list)   # key -> [timestamp]
                      self.values = defaultdict(list)  # key -> [value]

                  def set(self, key: str, value: str, timestamp: int) -> None:
                      self.times[key].append(timestamp)
                      self.values[key].append(value)

                  def get(self, key: str, timestamp: int) -> str:
                      i = bisect_right(self.times.get(key, []), timestamp)
                      return self.values[key][i - 1] if i else ""
            `}
          />
        </SubSection>
      </Section>

      <Section title="Comparison" eyebrow="Trade-offs">
        <DataTable
          columns={['Approach', 'Time', 'Space', 'Notes']}
          rows={[
            ['Dict of lists + linear scan', <code>get O(k)</code>, <code>O(N)</code>, 'Simple; slow for keys with long histories'],
            ['Dict of lists + binary search', <code>get O(log k)</code>, <code>O(N)</code>, 'Relies on increasing timestamps'],
            ['bisect_right on parallel lists', <code>get O(log k)</code>, <code>O(N)</code>, 'Same idea, library-backed; i - 1 is the answer'],
          ]}
        />
      </Section>

      <KeyTakeaways
        items={[
          '“Latest value at or before t” = rightmost element ≤ t: binary search that records a candidate and keeps going right.',
          'Appending increasing timestamps keeps each list sorted with zero extra work.',
          'bisect_right(times, t) - 1 is the index of the largest timestamp ≤ t; if bisect_right returns 0, there is none.',
          'Handle unknown keys and queries before the first timestamp: both return "".',
        ]}
      />

      <References
        items={[
          { title: '981. Time Based Key-Value Store', source: 'LeetCode', url: 'https://leetcode.com/problems/time-based-key-value-store/', description: 'Problem statement and judge.', kind: 'code' },
        ]}
      />
    </>
  )
}
