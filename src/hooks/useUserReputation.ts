import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';

export interface UserReputation {
  totalPosts: number;
  upvotes: number;
  downvotes: number;
  score: number;
  reputation: number;
}

export function useUserReputation(pubkey: string) {
  const { nostr } = useNostr();

  return useQuery({
    queryKey: ['user-reputation', pubkey],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      
      // Get all posts by the user
      const userPosts = await nostr.query(
        [
          {
            kinds: [1111],
            authors: [pubkey],
            limit: 500,
          },
        ],
        { signal }
      );

      // Get all votes on those posts
      const postIds = userPosts.map((post) => post.id);
      
      if (postIds.length === 0) {
        return {
          totalPosts: 0,
          upvotes: 0,
          downvotes: 0,
          score: 0,
          reputation: 0,
        };
      }

      const allVotes = await nostr.query(
        [
          {
            kinds: [7],
            '#e': postIds,
            limit: 1000,
          },
        ],
        { signal }
      );

      const upvotes = allVotes.filter(
        (v) => v.content.trim() === '+' || v.content.trim() === ''
      ).length;
      const downvotes = allVotes.filter((v) => v.content.trim() === '-').length;
      const score = upvotes - downvotes;

      const reputation: UserReputation = {
        totalPosts: userPosts.length,
        upvotes,
        downvotes,
        score,
        reputation: score,
      };

      return reputation;
    },
    staleTime: 60000, // Cache for 1 minute
  });
}
