import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import type { NostrEvent } from '@nostrify/nostrify';

interface CommunityMetadata {
  d: string;
  name?: string;
  description?: string;
  image?: string;
  isPublic: boolean;
  isOpen: boolean;
  moderators: string[];
}

function parseCommunity(event: NostrEvent): CommunityMetadata | null {
  const d = event.tags.find(([name]) => name === 'd')?.[1];
  if (!d) return null;

  const name = event.tags.find(([name]) => name === 'name')?.[1];
  const description = event.tags.find(([name]) => name === 'description')?.[1];
  const image = event.tags.find(([name]) => name === 'image')?.[1];
  const isPublic = event.tags.some(([name]) => name === 'public');
  const isOpen = event.tags.some(([name]) => name === 'open');
  const moderators = event.tags
    .filter(([name, , , role]) => name === 'p' && role === 'moderator')
    .map(([, pubkey]) => pubkey);

  return {
    d,
    name,
    description,
    image,
    isPublic,
    isOpen,
    moderators,
  };
}

export interface Community extends CommunityMetadata {
  event: NostrEvent;
  author: string;
}

export function useCommunities() {
  const { nostr } = useNostr();

  return useQuery({
    queryKey: ['communities'],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      const events = await nostr.query([{ kinds: [34550], limit: 100 }], { signal });

      const communities: Community[] = [];
      for (const event of events) {
        const metadata = parseCommunity(event);
        if (metadata) {
          communities.push({
            ...metadata,
            event,
            author: event.pubkey,
          });
        }
      }

      return communities.sort((a, b) => b.event.created_at - a.event.created_at);
    },
  });
}
