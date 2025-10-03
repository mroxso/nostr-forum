import { Users, Lock, LockOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Community } from '@/hooks/useCommunities';
import { nip19 } from 'nostr-tools';

interface CommunityCardProps {
  community: Community;
}

export function CommunityCard({ community }: CommunityCardProps) {
  const naddr = nip19.naddrEncode({
    kind: 34550,
    pubkey: community.author,
    identifier: community.d,
  });

  const displayName = community.name || community.d;
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <Link to={`/${naddr}`}>
      <Card className="hover:bg-accent transition-colors cursor-pointer h-full">
        <CardHeader>
          <div className="flex items-start gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={community.image} alt={displayName} />
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg truncate">{displayName}</CardTitle>
              <div className="flex gap-2 mt-1 flex-wrap">
                <Badge variant={community.isPublic ? 'default' : 'secondary'} className="text-xs">
                  {community.isPublic ? (
                    <>
                      <LockOpen className="h-3 w-3 mr-1" />
                      Public
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3 mr-1" />
                      Private
                    </>
                  )}
                </Badge>
                <Badge variant={community.isOpen ? 'default' : 'outline'} className="text-xs">
                  {community.isOpen ? 'Open' : 'Closed'}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        {community.description && (
          <CardContent>
            <CardDescription className="line-clamp-2">
              {community.description}
            </CardDescription>
            {community.moderators.length > 0 && (
              <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                <Users className="h-3 w-3" />
                <span>{community.moderators.length} moderator{community.moderators.length !== 1 ? 's' : ''}</span>
              </div>
            )}
          </CardContent>
        )}
      </Card>
    </Link>
  );
}
