import { ArrowLeftRight } from 'lucide-react'

const lc = (slug) => `https://leetcode.com/problems/${slug}/`

export default {
  slug: 'two-pointers',
  title: 'Two Pointers',
  description: 'Two indices moving through a (often sorted) array to cut O(n²) scans down to O(n).',
  icon: ArrowLeftRight,
  items: [
    { slug: 'valid-palindrome', title: 'Valid Palindrome', difficulty: 'Easy', done: true, leetcode: lc('valid-palindrome'), tags: ['string', 'two pointers'], load: () => import('../questions/two-pointers/ValidPalindrome.jsx') },
    { slug: 'two-sum-ii-input-array-is-sorted', title: 'Two Sum II Input Array Is Sorted', difficulty: 'Medium', done: true, leetcode: lc('two-sum-ii-input-array-is-sorted'), tags: ['sorted', 'two pointers'], load: () => import('../questions/two-pointers/TwoSumII.jsx') },
    { slug: '3sum', title: '3Sum', difficulty: 'Medium', done: true, leetcode: lc('3sum'), tags: ['sorting', 'two pointers'], load: () => import('../questions/two-pointers/ThreeSum.jsx') },
    { slug: 'container-with-most-water', title: 'Container With Most Water', difficulty: 'Medium', done: true, leetcode: lc('container-with-most-water'), tags: ['greedy', 'two pointers'], load: () => import('../questions/two-pointers/ContainerWithMostWater.jsx') },
    { slug: 'trapping-rain-water', title: 'Trapping Rain Water', difficulty: 'Hard', done: false, leetcode: lc('trapping-rain-water'), tags: ['prefix max', 'two pointers'], load: () => import('../questions/two-pointers/TrappingRainWater.jsx') },
  ],
}
