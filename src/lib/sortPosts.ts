import type { Post } from '@/hooks/useCommunityPosts';

export type SortOption = 'hot' | 'new' | 'top';

interface PostWithScore extends Post {
  score: number;
}

// Reddit's hot algorithm
function calculateHotScore(score: number, createdAt: number): number {
  const order = Math.log10(Math.max(Math.abs(score), 1));
  const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
  const seconds = createdAt - 1134028003; // Reddit epoch
  return sign * order + seconds / 45000;
}

export function sortPosts(
  posts: PostWithScore[],
  sortOption: SortOption
): PostWithScore[] {
  const sorted = [...posts];

  switch (sortOption) {
    case 'hot':
      return sorted.sort((a, b) => {
        const hotA = calculateHotScore(a.score, a.event.created_at);
        const hotB = calculateHotScore(b.score, b.event.created_at);
        return hotB - hotA;
      });

    case 'new':
      return sorted.sort((a, b) => b.event.created_at - a.event.created_at);

    case 'top':
      return sorted.sort((a, b) => b.score - a.score);

    default:
      return sorted;
  }
}
