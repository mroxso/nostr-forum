# Nostr Forum Structure

This document describes how the forum uses existing Nostr NIPs to create a Reddit-style forum experience.

## Architecture Overview

The forum uses existing, well-established Nostr NIPs rather than creating custom event kinds:

- **NIP-72**: Moderated Communities (Reddit Style) - for forum categories/communities
- **NIP-22**: Comments - for posts and threaded discussions
- **NIP-25**: Reactions - for upvotes/downvotes and reputation
- **NIP-10**: Text Notes and Threads - for basic threading

## Event Kinds Used

| Kind | Purpose | NIP |
|------|---------|-----|
| 34550 | Community Definition (Category) | NIP-72 |
| 1111 | Post/Comment | NIP-22 |
| 7 | Reaction (Upvote/Downvote) | NIP-25 |
| 4550 | Post Approval (Moderation) | NIP-72 |

## Community Structure (Categories)

Communities (forum categories) use `kind:34550` addressable events:

```json
{
  "kind": 34550,
  "tags": [
    ["d", "tech-discussion"],
    ["name", "Technology Discussion"],
    ["description", "Discuss latest tech trends"],
    ["image", "https://example.com/tech.png"],
    ["public"],
    ["open"],
    ["p", "<moderator-pubkey>", "<relay-hint>", "moderator"]
  ]
}
```

- **d tag**: Unique identifier for the community
- **name**: Display name
- **description**: Community description
- **image**: Community avatar/banner
- **public**: Anyone can read
- **open**: Anyone can post (vs "closed" requiring approval)

## Posts and Comments

Posts use `kind:1111` events with NIP-22 structure:

### Top-Level Post

```json
{
  "kind": 1111,
  "content": "What's your favorite programming language?",
  "tags": [
    ["A", "34550:<community-creator-pubkey>:<community-d-tag>", "<relay>"],
    ["a", "34550:<community-creator-pubkey>:<community-d-tag>", "<relay>"],
    ["P", "<community-creator-pubkey>"],
    ["p", "<community-creator-pubkey>"],
    ["K", "34550"],
    ["k", "34550"],
    ["title", "Favorite Programming Language?"]
  ]
}
```

### Nested Reply

```json
{
  "kind": 1111,
  "content": "I love TypeScript!",
  "tags": [
    ["A", "34550:<community-creator-pubkey>:<community-d-tag>", "<relay>"],
    ["P", "<community-creator-pubkey>"],
    ["K", "34550"],
    ["e", "<parent-post-id>", "<relay>"],
    ["p", "<parent-author-pubkey>", "<relay>"],
    ["k", "1111"]
  ]
}
```

## Voting System (Reactions)

Votes use `kind:7` reactions:

### Upvote
```json
{
  "kind": 7,
  "content": "+",
  "tags": [
    ["e", "<post-id>", "<relay>", "<post-author-pubkey>"],
    ["p", "<post-author-pubkey>", "<relay>"],
    ["k", "1111"]
  ]
}
```

### Downvote
```json
{
  "kind": 7,
  "content": "-",
  "tags": [
    ["e", "<post-id>", "<relay>", "<post-author-pubkey>"],
    ["p", "<post-author-pubkey>", "<relay>"],
    ["k", "1111"]
  ]
}
```

## Reputation System

User reputation is calculated from reactions received on their posts:

- **Upvote** (+): +1 point
- **Downvote** (-): -1 point
- **Other reactions**: No reputation impact

Reputation is calculated client-side by:
1. Querying all posts by a user
2. Querying all reactions to those posts
3. Counting `+` and `-` reactions
4. Calculating: `reputation = upvotes - downvotes`

## Query Patterns

### Get All Communities
```typescript
const communities = await nostr.query([{
  kinds: [34550],
  limit: 50
}], { signal });
```

### Get Posts in a Community
```typescript
const posts = await nostr.query([{
  kinds: [1111],
  '#A': [`34550:${communityPubkey}:${communityId}`],
  limit: 20
}], { signal });
```

### Get Replies to a Post
```typescript
const replies = await nostr.query([{
  kinds: [1111],
  '#e': [postId],
  limit: 50
}], { signal });
```

### Get Votes for a Post
```typescript
const votes = await nostr.query([{
  kinds: [7],
  '#e': [postId],
  limit: 500
}], { signal });
```

### Get User's Posts
```typescript
const userPosts = await nostr.query([{
  kinds: [1111],
  authors: [userPubkey],
  limit: 100
}], { signal });
```

## Filtering and Sorting

### Sort by Score
Calculate score for each post:
```typescript
score = upvotes - downvotes
```

### Sort by "Hot"
Use Reddit's hot algorithm:
```typescript
const order = Math.log10(Math.max(Math.abs(score), 1));
const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
const seconds = createdAt - 1134028003; // epoch
hot = sign * order + seconds / 45000;
```

### Sort by "New"
Simply sort by `created_at` timestamp descending.

### Sort by "Top"
Sort by raw score (upvotes - downvotes) for a time period:
- Today
- This Week
- This Month
- All Time

## Tag Usage

Single-letter tags are indexed by relays and should be used for filtering:

- **t tag**: Used for hashtags and categories (relay-indexed)
- **A tag**: Root community reference (uppercase)
- **a tag**: Parent post reference (lowercase)
- **E tag**: Root event ID (uppercase)
- **e tag**: Parent event ID (lowercase)
- **P tag**: Root author pubkey (uppercase)
- **p tag**: Parent author pubkey (lowercase)
- **K tag**: Root event kind (uppercase)
- **k tag**: Parent event kind (lowercase)

## Interoperability

This implementation is fully compatible with:
- Other NIP-72 community clients
- NIP-22 commenting systems
- NIP-25 reaction systems
- Standard Nostr clients

Users can interact with forum content from any Nostr client that supports these NIPs.
