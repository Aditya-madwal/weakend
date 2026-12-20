/**
 * DSA — subject registry.
 *
 * Each topic is a *collection*: instead of `load` it has `items` (question
 * folders). A question entry:
 *   { slug, title, difficulty: 'Easy' | 'Medium' | 'Hard', done, leetcode, tags, load }
 * `done` is the default status; the reader can toggle it in the app.
 */
import arraysAndHashing from './topics/arrays-and-hashing.js'
import twoPointers from './topics/two-pointers.js'
import slidingWindow from './topics/sliding-window.js'
import binarySearch from './topics/binary-search.js'

const dsa = {
  slug: 'dsa',
  title: 'DSA',
  description: 'Data structures & algorithms problems by pattern — brute force to optimal, with dry runs.',
  color: 'violet',
  topics: [arraysAndHashing, twoPointers, slidingWindow, binarySearch],
}

export default dsa
