export type Wish = {
  id: string
  text: string
  author: string
  color: string
  date: string
  seed?: boolean
  likes: number
  liked?: boolean
}

export type WishSort = 'recent' | 'popular'

export type WishSelection = {
  query: string
  color: string
  mineOnly: boolean
  likedOnly: boolean
  sortBy: WishSort
}

export function selectWishes(wishes: readonly Wish[], selection: WishSelection): Wish[] {
  const search = selection.query.trim().toLocaleLowerCase()
  const filtered = wishes.filter(wish =>
    (selection.color === 'all' || wish.color === selection.color) &&
    (!selection.likedOnly || wish.liked === true) &&
    (!selection.mineOnly || !wish.seed) &&
    (!search || `${wish.text} ${wish.author}`.toLocaleLowerCase().includes(search)),
  )

  return selection.sortBy === 'popular'
    ? filtered.sort((first, second) => second.likes - first.likes)
    : filtered
}
