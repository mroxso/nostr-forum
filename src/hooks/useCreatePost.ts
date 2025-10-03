import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNostrPublish } from './useNostrPublish';

interface CreatePostParams {
  content: string;
  title?: string;
  communityPubkey: string;
  communityId: string;
}

interface CreateReplyParams {
  content: string;
  parentPostId: string;
  parentAuthorPubkey: string;
  communityPubkey: string;
  communityId: string;
}

export function useCreatePost() {
  const { mutateAsync: createEvent } = useNostrPublish();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreatePostParams) => {
      const communityAddress = `34550:${params.communityPubkey}:${params.communityId}`;
      
      const tags: string[][] = [
        ['A', communityAddress],
        ['a', communityAddress],
        ['P', params.communityPubkey],
        ['p', params.communityPubkey],
        ['K', '34550'],
        ['k', '34550'],
      ];

      if (params.title) {
        tags.push(['title', params.title]);
      }

      return createEvent({
        kind: 1111,
        content: params.content,
        tags,
      });
    },
    onSuccess: (_, variables) => {
      const communityAddress = `34550:${variables.communityPubkey}:${variables.communityId}`;
      queryClient.invalidateQueries({ queryKey: ['community-posts', communityAddress] });
    },
  });
}

export function useCreateReply() {
  const { mutateAsync: createEvent } = useNostrPublish();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: CreateReplyParams) => {
      const communityAddress = `34550:${params.communityPubkey}:${params.communityId}`;
      
      const tags: string[][] = [
        ['A', communityAddress],
        ['P', params.communityPubkey],
        ['K', '34550'],
        ['e', params.parentPostId],
        ['p', params.parentAuthorPubkey],
        ['k', '1111'],
      ];

      return createEvent({
        kind: 1111,
        content: params.content,
        tags,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['post-replies', variables.parentPostId] });
    },
  });
}
