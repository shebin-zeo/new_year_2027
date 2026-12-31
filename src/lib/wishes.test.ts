import { describe, expect, it } from 'vitest'
import { selectWishes, type Wish, type WishSelection } from './wishes'

const wishes: Wish[] = [
  { id: 'seed', text: 'Peace and joy', author: 'The Midnight Edit', color: 'gold', date: '2027', seed: true, likes: 10 },
  { id: 'mine-liked', text: 'Learn to dance', author: 'A Dreamer', color: 'violet', date: '2027', liked: true, likes: 3 },
  { id: 'mine-other', text: 'Travel more', author: 'A Friend', color: 'rose', date: '2027', likes: 8 },
]

const defaultSelection: WishSelection = {
  query: '', color: 'all', mineOnly: false, likedOnly: false, sortBy: 'recent',
}

describe('wish wall selection', () => {
  it('searches wish text and author without case sensitivity', () => {
    expect(selectWishes(wishes, { ...defaultSelection, query: '  DANCE ' }).map(wish => wish.id)).toEqual(['mine-liked'])
    expect(selectWishes(wishes, { ...defaultSelection, query: 'friend' }).map(wish => wish.id)).toEqual(['mine-other'])
  })

  it('combines color, local, and liked filters', () => {
    expect(selectWishes(wishes, { ...defaultSelection, color: 'violet', mineOnly: true, likedOnly: true }).map(wish => wish.id)).toEqual(['mine-liked'])
    expect(selectWishes(wishes, { ...defaultSelection, color: 'gold', mineOnly: true })).toEqual([])
  })

  it('sorts by likes without changing the saved order', () => {
    expect(selectWishes(wishes, { ...defaultSelection, sortBy: 'popular' }).map(wish => wish.id)).toEqual(['seed', 'mine-other', 'mine-liked'])
    expect(wishes.map(wish => wish.id)).toEqual(['seed', 'mine-liked', 'mine-other'])
    expect(selectWishes(wishes, defaultSelection).map(wish => wish.id)).toEqual(['seed', 'mine-liked', 'mine-other'])
  })
})
