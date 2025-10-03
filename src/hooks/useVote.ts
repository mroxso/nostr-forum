import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNostrPublish } from './useNostrPublish';

interface VoteParams {
  postId: string;
  postAuthorPubkey: string;
  voteType: 'upvote' | 'downvote';
}

export function useVote() {
  const { mutateAsync: createEvent } = useNostrPublish();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: VoteParams) => {
      const content = params.voteType === 'upvote' ? '+' : '-';
      
      const tags: string[][] = [
        ['e', params.postId, '', params.postAuthorPubkey],
        ['p', params.postAuthorPubkey],
        ['k', '1111'],
      ];

      return createEvent({
        kind: 7,
        content,
        tags,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['post-votes', variables.postId] });
      queryClient.invalidateQueries({ queryKey: ['user-reputation', variables.postAuthorPubkey] });
    },
  });
}
