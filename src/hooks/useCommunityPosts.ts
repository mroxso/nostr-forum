import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import type { NostrEvent } from '@nostrify/nostrify';

function validatePost(event: NostrEvent): boolean {
  if (event.kind !== 1111) return false;

  const hasRootScope = event.tags.some(([name]) => name === 'A' || name === 'E' || name === 'I');
  const hasRootKind = event.tags.some(([name]) => name === 'K');

  return hasRootScope && hasRootKind;
}

export interface Post {
  event: NostrEvent;
  title?: string;
  communityAddress?: string;
  parentEventId?: string;
  isTopLevel: boolean;
}

function parsePost(event: NostrEvent): Post {
  const title = event.tags.find(([name]) => name === 'title')?.[1];
  const communityAddress = event.tags.find(([name]) => name === 'A')?.[1];
  const parentEventId = event.tags.find(([name]) => name === 'e')?.[1];
  
  const isTopLevel = event.tags.some(([name, value]) => {
    if (name === 'A' || name === 'a') {
      return event.tags.filter(([n]) => n === 'A' || n === 'a')
        .every(([, val]) => val === value);
    }
    return false;
  });

  return {
    event,
    title,
    communityAddress,
    parentEventId,
    isTopLevel,
  };
}

export function useCommunityPosts(communityPubkey: string, communityId: string) {
  const { nostr } = useNostr();
  const communityAddress = `34550:${communityPubkey}:${communityId}`;

  return useQuery({
    queryKey: ['community-posts', communityAddress],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      
      const events = await nostr.query(
        [
          {
            kinds: [1111],
            '#A': [communityAddress],
            limit: 100,
          },
        ],
        { signal }
      );

      const posts = events
        .filter(validatePost)
        .map(parsePost)
        .filter((post) => post.isTopLevel);

      return posts.sort((a, b) => b.event.created_at - a.event.created_at);
    },
  });
}
