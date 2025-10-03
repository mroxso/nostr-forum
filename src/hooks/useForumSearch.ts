import { useQuery } from '@tanstack/react-query';
import { useNostr } from '@nostrify/react';
import type { NostrEvent } from '@nostrify/nostrify';

export interface SearchFilters {
  query?: string;
  communityAddress?: string;
  author?: string;
  startDate?: number;
  endDate?: number;
  kind?: number;
}

export interface SearchResult {
  event: NostrEvent;
  type: 'community' | 'post' | 'reply';
  title?: string;
  excerpt?: string;
  relevance: number;
}

function calculateRelevance(event: NostrEvent, query: string): number {
  if (!query) return 1;
  
  const lowerQuery = query.toLowerCase();
  let score = 0;

  // Check title
  const title = event.tags.find(([name]) => name === 'title')?.[1];
  if (title?.toLowerCase().includes(lowerQuery)) {
    score += 10;
  }

  // Check content
  const contentMatches = (event.content.toLowerCase().match(new RegExp(lowerQuery, 'g')) || []).length;
  score += contentMatches * 2;

  // Check tags
  const tagMatches = event.tags.filter(([, value]) =>
    value?.toLowerCase().includes(lowerQuery)
  ).length;
  score += tagMatches;

  return score;
}

export function useForumSearch(filters: SearchFilters) {
  const { nostr } = useNostr();

  return useQuery({
    queryKey: ['forum-search', filters],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(5000)]);
      
      const kinds: number[] = [];
      if (!filters.kind || filters.kind === 34550) kinds.push(34550);
      if (!filters.kind || filters.kind === 1111) kinds.push(1111);

      const baseFilter: {
        kinds: number[];
        limit: number;
        '#A'?: string[];
        authors?: string[];
        since?: number;
        until?: number;
      } = {
        kinds,
        limit: 200,
      };

      if (filters.communityAddress) {
        baseFilter['#A'] = [filters.communityAddress];
      }

      if (filters.author) {
        baseFilter.authors = [filters.author];
      }

      if (filters.startDate) {
        baseFilter.since = filters.startDate;
      }

      if (filters.endDate) {
        baseFilter.until = filters.endDate;
      }

      const events = await nostr.query([baseFilter], { signal });

      let results: SearchResult[] = events.map((event) => {
        const type = event.kind === 34550 ? 'community' : 
                     event.kind === 1111 ? 'post' : 'reply';
        
        const title = event.tags.find(([name]) => name === 'title' || name === 'name')?.[1];
        const excerpt = event.content.slice(0, 200);
        const relevance = calculateRelevance(event, filters.query || '');

        return {
          event,
          type,
          title,
          excerpt,
          relevance,
        };
      });

      // Filter by query if provided
      if (filters.query) {
        const lowerQuery = filters.query.toLowerCase();
        results = results.filter((result) =>
          result.title?.toLowerCase().includes(lowerQuery) ||
          result.event.content.toLowerCase().includes(lowerQuery) ||
          result.event.tags.some(([, value]) =>
            value?.toLowerCase().includes(lowerQuery)
          )
        );
      }

      // Sort by relevance
      results.sort((a, b) => b.relevance - a.relevance);

      return results;
    },
    enabled: !!(filters.query || filters.communityAddress || filters.author),
  });
}
