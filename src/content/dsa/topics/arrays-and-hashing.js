import { Hash } from 'lucide-react'

const lc = (slug) => `https://leetcode.com/problems/${slug}/`

export default {
  slug: 'arrays-and-hashing',
  title: 'Arrays & Hashing',
  description: 'Hash sets and maps for O(1) lookups, counting, grouping and prefix/suffix tricks.',
  icon: Hash,
  items: [
    { slug: 'contains-duplicate', title: 'Contains Duplicate', difficulty: 'Easy', done: true, leetcode: lc('contains-duplicate'), tags: ['hash set'], load: () => import('../questions/arrays-and-hashing/ContainsDuplicate.jsx') },
    { slug: 'valid-anagram', title: 'Valid Anagram', difficulty: 'Easy', done: true, leetcode: lc('valid-anagram'), tags: ['hash map', 'counting'], load: () => import('../questions/arrays-and-hashing/ValidAnagram.jsx') },
    { slug: 'two-sum', title: 'Two Sum', difficulty: 'Easy', done: true, leetcode: lc('two-sum'), tags: ['hash map', 'complement'], load: () => import('../questions/arrays-and-hashing/TwoSum.jsx') },
    { slug: 'group-anagrams', title: 'Group Anagrams', difficulty: 'Medium', done: true, leetcode: lc('group-anagrams'), tags: ['hash map', 'sorting', 'counting'], load: () => import('../questions/arrays-and-hashing/GroupAnagrams.jsx') },
    { slug: 'top-k-frequent-elements', title: 'Top K Frequent Elements', difficulty: 'Medium', done: true, leetcode: lc('top-k-frequent-elements'), tags: ['hash map', 'bucket sort', 'heap'], load: () => import('../questions/arrays-and-hashing/TopKFrequentElements.jsx') },
    { slug: 'encode-and-decode-strings', title: 'Encode and Decode Strings', difficulty: 'Medium', done: true, leetcode: lc('encode-and-decode-strings'), tags: ['string', 'design'], load: () => import('../questions/arrays-and-hashing/EncodeAndDecodeStrings.jsx') },
    { slug: 'product-of-array-except-self', title: 'Product of Array Except Self', difficulty: 'Medium', done: true, leetcode: lc('product-of-array-except-self'), tags: ['prefix', 'suffix'], load: () => import('../questions/arrays-and-hashing/ProductOfArrayExceptSelf.jsx') },
    { slug: 'valid-sudoku', title: 'Valid Sudoku', difficulty: 'Medium', done: true, leetcode: lc('valid-sudoku'), tags: ['hash set', 'matrix'], load: () => import('../questions/arrays-and-hashing/ValidSudoku.jsx') },
    { slug: 'longest-consecutive-sequence', title: 'Longest Consecutive Sequence', difficulty: 'Medium', done: false, leetcode: lc('longest-consecutive-sequence'), tags: ['hash set'], load: () => import('../questions/arrays-and-hashing/LongestConsecutiveSequence.jsx') },
  ],
}
