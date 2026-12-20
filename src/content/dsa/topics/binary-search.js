import { SearchCode } from 'lucide-react'

const lc = (slug) => `https://leetcode.com/problems/${slug}/`

export default {
  slug: 'binary-search',
  title: 'Binary Search',
  description: 'Halve the search space each step — on sorted arrays and on the answer itself.',
  icon: SearchCode,
  items: [
    { slug: 'binary-search', title: 'Binary Search', difficulty: 'Easy', done: true, leetcode: lc('binary-search'), tags: ['binary search'], load: () => import('../questions/binary-search/BinarySearch.jsx') },
    { slug: 'search-a-2d-matrix', title: 'Search a 2D Matrix', difficulty: 'Medium', done: true, leetcode: lc('search-a-2d-matrix'), tags: ['matrix', 'binary search'], load: () => import('../questions/binary-search/SearchA2DMatrix.jsx') },
    { slug: 'koko-eating-bananas', title: 'Koko Eating Bananas', difficulty: 'Medium', done: true, leetcode: lc('koko-eating-bananas'), tags: ['binary search on answer'], load: () => import('../questions/binary-search/KokoEatingBananas.jsx') },
    { slug: 'find-minimum-in-rotated-sorted-array', title: 'Find Minimum In Rotated Sorted Array', difficulty: 'Medium', done: true, leetcode: lc('find-minimum-in-rotated-sorted-array'), tags: ['rotated array', 'binary search'], load: () => import('../questions/binary-search/FindMinimumInRotatedSortedArray.jsx') },
    { slug: 'search-in-rotated-sorted-array', title: 'Search In Rotated Sorted Array', difficulty: 'Medium', done: false, leetcode: lc('search-in-rotated-sorted-array'), tags: ['rotated array', 'binary search'], load: () => import('../questions/binary-search/SearchInRotatedSortedArray.jsx') },
    { slug: 'time-based-key-value-store', title: 'Time Based Key Value Store', difficulty: 'Medium', done: false, leetcode: lc('time-based-key-value-store'), tags: ['design', 'binary search'], load: () => import('../questions/binary-search/TimeBasedKeyValueStore.jsx') },
    { slug: 'median-of-two-sorted-arrays', title: 'Median of Two Sorted Arrays', difficulty: 'Hard', done: false, leetcode: lc('median-of-two-sorted-arrays'), tags: ['partition', 'binary search'], load: () => import('../questions/binary-search/MedianOfTwoSortedArrays.jsx') },
  ],
}
