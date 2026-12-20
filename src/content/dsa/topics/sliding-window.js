import { RectangleEllipsis } from 'lucide-react'

const lc = (slug) => `https://leetcode.com/problems/${slug}/`

export default {
  slug: 'sliding-window',
  title: 'Sliding Window',
  description: 'A window over a contiguous range that grows and shrinks to track the best subarray or substring.',
  icon: RectangleEllipsis,
  items: [
    { slug: 'best-time-to-buy-and-sell-stock', title: 'Best Time to Buy And Sell Stock', difficulty: 'Easy', done: true, leetcode: lc('best-time-to-buy-and-sell-stock'), tags: ['running min', 'sliding window'], load: () => import('../questions/sliding-window/BestTimeToBuyAndSellStock.jsx') },
    { slug: 'longest-substring-without-repeating-characters', title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', done: true, leetcode: lc('longest-substring-without-repeating-characters'), tags: ['hash set', 'sliding window'], load: () => import('../questions/sliding-window/LongestSubstringWithoutRepeating.jsx') },
    { slug: 'longest-repeating-character-replacement', title: 'Longest Repeating Character Replacement', difficulty: 'Medium', done: true, leetcode: lc('longest-repeating-character-replacement'), tags: ['counting', 'sliding window'], load: () => import('../questions/sliding-window/LongestRepeatingCharacterReplacement.jsx') },
    { slug: 'permutation-in-string', title: 'Permutation In String', difficulty: 'Medium', done: true, leetcode: lc('permutation-in-string'), tags: ['counting', 'fixed window'], load: () => import('../questions/sliding-window/PermutationInString.jsx') },
    { slug: 'minimum-window-substring', title: 'Minimum Window Substring', difficulty: 'Hard', done: false, leetcode: lc('minimum-window-substring'), tags: ['counting', 'sliding window'], load: () => import('../questions/sliding-window/MinimumWindowSubstring.jsx') },
    { slug: 'sliding-window-maximum', title: 'Sliding Window Maximum', difficulty: 'Hard', done: false, leetcode: lc('sliding-window-maximum'), tags: ['monotonic deque'], load: () => import('../questions/sliding-window/SlidingWindowMaximum.jsx') },
  ],
}
