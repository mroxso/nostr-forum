import { nip19 } from 'nostr-tools';
import { useParams } from 'react-router-dom';
import { PostPage } from './PostPage';
import { CommunityPage } from './CommunityPage';
import NotFound from './NotFound';

export function NIP19Page() {
  const { nip19: identifier } = useParams<{ nip19: string }>();

  if (!identifier) {
    return <NotFound />;
  }

  let decoded;
  try {
    decoded = nip19.decode(identifier);
  } catch {
    return <NotFound />;
  }

  const { type, data } = decoded;

  switch (type) {
    case 'npub':
    case 'nprofile':
      // Profile view could be implemented here in the future
      return <NotFound />;

    case 'note':
      // Display post/note page
      return <PostPage />;

    case 'nevent':
      // Display event page
      return <PostPage />;

    case 'naddr':
      // Check if it's a community (kind 34550)
      if ('kind' in data && data.kind === 34550) {
        return <CommunityPage />;
      }
      return <NotFound />;

    default:
      return <NotFound />;
  }
} 