import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import type { NostrEvent } from '@nostrify/nostrify';

function validatePost(event: NostrEvent): boolean {
  if (event.kind !== 1111) return false;

  const hasRootScope = event.tags.some(([name]) => name === 'A' || name === 'E' || name === 'I');
  const hasRootKind = event.tags.some(([name]) => name === 'K');

  return hasRootScope && hasRootKind;
}

export interface Reply {
  event: NostrEvent;
  parentEventId?: string;
  depth: number;
}

function calculateDepth(event: NostrEvent, allEvents: NostrEvent[]): number {
  const parentId = event.tags.find(([name]) => name === 'e')?.[1];
  if (!parentId) return 0;

  const parent = allEvents.find((e) => e.id === parentId);
  if (!parent) return 1;

  return 1 + calculateDepth(parent, allEvents);
}

export function usePostReplies(postId: string) {
  const { nostr } = useNostr();

  return useQuery({
    queryKey: ['post-replies', postId],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      
      const events = await nostr.query(
        [
          {
            kinds: [1111],
            '#e': [postId],
            limit: 200,
          },
        ],
        { signal }
      );

      const validEvents = events.filter(validatePost);
      
      const replies: Reply[] = validEvents.map((event) => ({
        event,
        parentEventId: event.tags.find(([name]) => name === 'e')?.[1],
        depth: calculateDepth(event, validEvents),
      }));

      return replies.sort((a, b) => a.event.created_at - b.event.created_at);
    },
  });
}
