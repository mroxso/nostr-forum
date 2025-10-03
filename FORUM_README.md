# Nostr Forum

A Reddit-style forum built on Nostr using NIP-72 (Moderated Communities), NIP-22 (Comments), and NIP-25 (Reactions).

## Features

### 🏘️ Communities (Categories)
- Browse and join communities based on NIP-72
- Public/Private and Open/Closed community types
- Community moderation support
- Search communities by name or description

### 📝 Posts and Discussions
- Create posts with optional titles
- Rich text content support
- Threaded discussions with unlimited nesting
- Reply to posts and comments
- Sort by Hot, New, or Top

### 👍 Voting & Reputation
- Upvote/downvote posts and comments (NIP-25 reactions)
- User reputation calculated from received votes
- Reputation levels: New → Active → Advanced → Expert → Elite → Legendary
- Reddit-style hot algorithm for post ranking

### 🔍 Search
- Search across communities and posts
- Filter by content type (communities or posts)
- Client-side relevance ranking

### 🎨 User Experience
- **Responsive Design**: Works seamlessly on mobile and desktop
- **Dark/Light Theme**: Toggle between themes
- **Mobile Navigation**: Drawer menu for mobile devices
- **Real-time Updates**: Live data from Nostr relays

## How It Works

This forum implementation uses existing Nostr NIPs without creating custom event kinds:

- **Communities**: `kind:34550` (NIP-72) - Addressable events for community metadata
- **Posts**: `kind:1111` (NIP-22) - Comments scoped to communities
- **Votes**: `kind:7` (NIP-25) - Reactions with `+` (upvote) or `-` (downvote)
- **Reputation**: Calculated from reactions received on user's posts

### Event Structure

#### Community (Category)
```json
{
  "kind": 34550,
  "tags": [
    ["d", "tech-discussion"],
    ["name", "Technology Discussion"],
    ["description", "Discuss latest tech trends"],
    ["public"],
    ["open"]
  ]
}
```

#### Post
```json
{
  "kind": 1111,
  "content": "Your post content",
  "tags": [
    ["A", "34550:<community-pubkey>:<community-id>"],
    ["a", "34550:<community-pubkey>:<community-id>"],
    ["title", "Optional Title"],
    ["K", "34550"],
    ["k", "34550"]
  ]
}
```

#### Vote
```json
{
  "kind": 7,
  "content": "+",
  "tags": [
    ["e", "<post-id>"],
    ["p", "<post-author-pubkey>"],
    ["k", "1111"]
  ]
}
```

## Technology Stack

- **React** - UI framework
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Nostrify** - Nostr protocol implementation
- **shadcn/ui** - Component library
- **React Query** - Data fetching and caching
- **React Router** - Client-side routing
- **Vite** - Build tool

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Environment Setup

Configure your Nostr relays in the app settings or via the RelaySelector component.

## Project Structure

```
src/
├── components/
│   ├── forum/          # Forum-specific components
│   │   ├── CommunityCard.tsx
│   │   ├── PostCard.tsx
│   │   ├── ReplyItem.tsx
│   │   ├── VoteButtons.tsx
│   │   ├── ReputationBadge.tsx
│   │   ├── PostEditor.tsx
│   │   └── ForumHeader.tsx
│   └── ui/             # UI components (shadcn)
├── hooks/
│   ├── useCommunities.ts
│   ├── useCommunityPosts.ts
│   ├── usePostReplies.ts
│   ├── usePostVotes.ts
│   ├── useUserReputation.ts
│   ├── useForumSearch.ts
│   ├── useCreatePost.ts
│   └── useVote.ts
├── pages/
│   ├── ForumHomePage.tsx    # Browse communities
│   ├── CommunityPage.tsx    # View community posts
│   ├── PostPage.tsx         # View post with replies
│   └── SearchPage.tsx       # Search functionality
└── lib/
    └── sortPosts.ts         # Sorting algorithms
```

## Interoperability

This forum is fully compatible with:
- Other NIP-72 community clients
- NIP-22 commenting systems
- NIP-25 reaction systems
- Standard Nostr clients

Posts and votes can be viewed and interacted with from any compatible Nostr client.

## Documentation

See [docs/FORUM_STRUCTURE.md](docs/FORUM_STRUCTURE.md) for detailed information about:
- Query patterns
- Filtering and sorting algorithms
- Tag usage and indexing
- NIP compliance details

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT
