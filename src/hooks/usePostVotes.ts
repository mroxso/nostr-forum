import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import type { NostrEvent } from '@nostrify/nostrify';

export interface Vote {
  event: NostrEvent;
  type: 'upvote' | 'downvote' | 'other';
  voter: string;
}

function parseVote(event: NostrEvent): Vote {
  const content = event.content.trim();
  let type: Vote['type'] = 'other';
  
  if (content === '+' || content === '') {
    type = 'upvote';
  } else if (content === '-') {
    type = 'downvote';
  }

  return {
    event,
    type,
    voter: event.pubkey,
  };
}

export interface VoteSummary {
  upvotes: number;
  downvotes: number;
  score: number;
  votes: Vote[];
  userVote?: Vote;
}

export function usePostVotes(postId: string, userPubkey?: string) {
  const { nostr } = useNostr();

  return useQuery({
    queryKey: ['post-votes', postId, userPubkey],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      
      const events = await nostr.query(
        [
          {
            kinds: [7],
            '#e': [postId],
            limit: 500,
          },
        ],
        { signal }
      );

      const votes = events.map(parseVote);
      const upvotes = votes.filter((v) => v.type === 'upvote').length;
      const downvotes = votes.filter((v) => v.type === 'downvote').length;
      const score = upvotes - downvotes;
      const userVote = userPubkey
        ? votes.find((v) => v.voter === userPubkey)
        : undefined;

      const summary: VoteSummary = {
        upvotes,
        downvotes,
        score,
        votes,
        userVote,
      };

      return summary;
    },
  });
}
