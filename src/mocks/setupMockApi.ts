import AxiosMockAdapter from "axios-mock-adapter";
import type { AxiosInstance, AxiosRequestConfig } from "axios";

import { createId, db } from "./data";
import { emitMockSocketEvent } from "./socketBus";
import type { Comment, CommunityPoll, DmMessage, Game, Notification, Post, PublicUser, User } from "../types/api";

let mockInstance: AxiosMockAdapter | null = null;

function parseBody<T = any>(config: AxiosRequestConfig): T {
  try {
    return config.data ? JSON.parse(config.data as string) : ({} as T);
  } catch {
    return {} as T;
  }
}

function paginate<T>(items: T[], page = 1, limit = 20) {
  const p = Number(page) > 0 ? Number(page) : 1;
  const l = Number(limit) > 0 ? Number(limit) : 20;
  const start = (p - 1) * l;
  return { page: p, limit: l, total: items.length, items: items.slice(start, start + l) };
}

function findUser(identifier: string): User | undefined {
  const id = identifier?.toLowerCase();
  return db.users.find((u) => u.username.toLowerCase() === id || u.email?.toLowerCase() === id);
}

function ensurePublicUser(user: User): PublicUser {
  const existing = db.publicUsers.find((u) => u.id === user.id);
  if (existing) return existing;
  const created: PublicUser = {
    id: user.id,
    username: user.username,
    role: user.role,
    level: user.level ?? 1,
    xpTotal: user.xpTotal ?? 0,
    xpMonthly: user.xpMonthly ?? 0,
    followersCount: 0,
    followingCount: 0,
    isFollowing: false
  };
  db.publicUsers.push(created);
  return created;
}

function findComment(commentId: string): { comment: Comment; postId: string } | null {
  for (const [postId, list] of Object.entries(db.commentsByPost)) {
    for (const comment of list) {
      if (comment.id === commentId) return { comment, postId };
      const reply = comment.replies?.find((r) => r.id === commentId);
      if (reply) return { comment: reply, postId };
    }
  }
  return null;
}

function findPoll(communityId: string, pollId: string): { poll: CommunityPoll; list: CommunityPoll[] } | null {
  const list = db.pollsByCommunity[communityId];
  if (!list) return null;
  const poll = list.find((p) => p.id === pollId);
  return poll ? { poll, list } : null;
}

function findGame(gameId: string): Game | undefined {
  return db.games.find((g) => g.id === gameId);
}

function isoNow() {
  return new Date().toISOString();
}

function emitPostMetrics(post: Post) {
  emitMockSocketEvent("community", "post.metrics.updated", {
    postId: post.id,
    viewCount: post.viewCount,
    likeCount: post.likeCount,
    upVoteCount: post.upVoteCount,
    downVoteCount: post.downVoteCount,
    commentCount: post.commentCount
  });
}

function emitCommentMetrics(comment: Comment) {
  emitMockSocketEvent("community", "comment.updated", {
    commentId: comment.id,
    likeCount: comment.likeCount,
    upVoteCount: comment.upVoteCount,
    downVoteCount: comment.downVoteCount
  });
}

function emitNotificationEvent(event: "notification.created" | "notification.updated", notification: Notification) {
  emitMockSocketEvent("notifications", event, notification);
}

export function setupMockApi(api: AxiosInstance) {
  if (mockInstance) return mockInstance;

  mockInstance = new AxiosMockAdapter(api, { delayResponse: 250 });

  const currentUser = () => db.users[0];

  // ---------- Auth ----------
  mockInstance.onPost("/auth/login").reply((config) => {
    const body = parseBody<{ identifier?: string }>(config);
    const identifier = body.identifier ?? "player";
    let user = findUser(identifier);
    if (!user) {
      user = {
        id: createId("user"),
        email: identifier.includes("@") ? identifier : `${identifier}@mock.dev`,
        username: identifier,
        role: "user",
        level: 1,
        xpTotal: 0,
        xpMonthly: 0,
        createdAt: isoNow(),
        updatedAt: isoNow()
      };
      db.users.push(user);
      ensurePublicUser(user);
    }
    return [200, { token: `mock-token-${user.id}`, user }];
  });

  mockInstance.onPost("/auth/register").reply((config) => {
    const body = parseBody<{ email: string; username: string }>(config);
    let user = findUser(body.username) ?? findUser(body.email);
    if (!user) {
      user = {
        id: createId("user"),
        email: body.email,
        username: body.username,
        role: "user",
        level: 1,
        xpTotal: 0,
        xpMonthly: 0,
        createdAt: isoNow(),
        updatedAt: isoNow()
      };
      db.users.push(user);
      ensurePublicUser(user);
    }
    return [200, { token: `mock-token-${user.id}`, user }];
  });

  mockInstance.onPost("/auth/login/google").reply(() => {
    const user = currentUser();
    return [200, { token: `mock-token-${user.id}`, user }];
  });

  mockInstance.onPost("/auth/otp/request").reply(() => [200, { ok: true, expiresInSeconds: 120 }]);

  mockInstance.onPost("/auth/otp/verify").reply((config) => {
    const body = parseBody<{ phone?: string; email?: string; username?: string }>(config);
    const username = body.username ?? body.email ?? body.phone ?? "player";
    let user = findUser(username);
    if (!user) {
      user = {
        id: createId("user"),
        email: body.email ?? `${username}@mock.dev`,
        username,
        role: "user",
        level: 1,
        xpTotal: 0,
        xpMonthly: 0,
        createdAt: isoNow(),
        updatedAt: isoNow()
      };
      db.users.push(user);
      ensurePublicUser(user);
    }
    return [200, { token: `mock-token-${user.id}`, user }];
  });

  mockInstance.onGet("/auth/profile").reply(() => [200, { user: currentUser() }]);
  mockInstance.onPost("/auth/username/remind").reply(() => [200, { ok: true }]);
  mockInstance.onPost("/auth/password/forgot").reply(() => [200, { ok: true }]);
  mockInstance.onPost("/auth/password/reset").reply(() => [200, { ok: true }]);

  // ---------- Users ----------
  mockInstance.onGet("/users/me").reply(() => [200, { user: currentUser() }]);

  mockInstance.onPatch("/users/me/settings").reply((config) => {
    const patch = parseBody(config);
    const user = currentUser();
    user.settings = { ...(user.settings ?? { theme: "system" }), ...patch } as any;
    user.updatedAt = isoNow();
    return [200, { user }];
  });

  mockInstance.onGet("/users/me/stats").reply(() => {
    const stats = db.userStats[currentUser().id] ?? {
      followersCount: 0,
      followingCount: 0,
      communitiesFollowingCount: 0,
      postsCount: 0,
      commentsCount: 0,
      gamesStartedCount: 0,
      gamesCompletedCount: 0,
      conversationsCount: 0,
      unreadNotificationsCount: db.notifications.filter((n) => !n.readAt).length
    };
    stats.unreadNotificationsCount = db.notifications.filter((n) => !n.readAt).length;
    db.userStats[currentUser().id] = stats;
    return [200, { stats }];
  });

  mockInstance.onGet("/users/search").reply((config) => {
    const params = (config.params as any) ?? {};
    const q = (params.q ?? "").toString().trim().toLowerCase();
    const filtered = q ? db.publicUsers.filter((u) => u.username.toLowerCase().includes(q)) : db.publicUsers;
    return [200, paginate(filtered, Number(params.page ?? 1), Number(params.limit ?? 20))];
  });

  mockInstance.onGet(/\/users\/[^/]+$/).reply((config) => {
    if (!config.url) return [400, { error: { message: "Missing URL" } }];
    const id = config.url.split("/").pop() as string;
    if (id === "me" || id === "search") return [404];
    const user =
      db.publicUsers.find((u) => u.id === id) ??
      ensurePublicUser(db.users.find((u) => u.id === id) ?? db.users[0]);
    return [
      200,
      { user, followersCount: user.followersCount ?? 0, followingCount: user.followingCount ?? 0, isFollowing: Boolean(user.isFollowing) }
    ];
  });

  mockInstance.onPut(/\/users\/[^/]+\/follow$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const user = db.publicUsers.find((u) => u.id === id);
    if (!user) return [404, { error: { message: "User not found" } }];
    user.isFollowing = true;
    user.followersCount = (user.followersCount ?? 0) + 1;
    return [200, { ok: true, isFollowing: true }];
  });

  mockInstance.onDelete(/\/users\/[^/]+\/follow$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const user = db.publicUsers.find((u) => u.id === id);
    if (!user) return [404, { error: { message: "User not found" } }];
    user.isFollowing = false;
    user.followersCount = Math.max(0, (user.followersCount ?? 0) - 1);
    return [200, { ok: true, isFollowing: false }];
  });
  // ---------- Hubs / categories ----------
  mockInstance.onGet("/hubs/categories").reply(() => [200, { categories: db.categories }]);

  mockInstance.onPost("/hubs/categories").reply((config) => {
    const body = parseBody<{ name: string; description?: string; icon?: string; order?: number }>(config);
    const id = createId("hub");
    const category = {
      _id: id,
      id,
      name: body.name,
      slug: body.name.toLowerCase().replace(/\s+/g, "-"),
      description: body.description,
      icon: body.icon,
      order: body.order ?? db.categories.length + 1
    };
    db.categories.push(category);
    return [200, { category }];
  });

  mockInstance.onPatch(/\/hubs\/categories\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const patch = parseBody<any>(config);
    const category = db.categories.find((c) => c.id === id);
    if (!category) return [404, { error: { message: "Category not found" } }];
    Object.assign(category, patch, { updatedAt: isoNow() });
    return [200, { category }];
  });

  mockInstance.onDelete(/\/hubs\/categories\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx === -1) return [404, { error: { message: "Category not found" } }];
    db.categories.splice(idx, 1);
    return [200, { ok: true }];
  });

  // ---------- Communities ----------
  mockInstance.onGet("/communities").reply((config) => {
    const params = (config.params as any) ?? {};
    const q = (params.q ?? "").toString().trim().toLowerCase();
    let items = db.communities;
    if (q) items = items.filter((c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
    return [200, paginate(items, Number(params.page ?? 1), Number(params.limit ?? 20))];
  });

  mockInstance.onGet(/\/communities\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const community = db.communities.find((c) => c.id === id);
    if (!community) return [404, { error: { message: "Community not found" } }];
    return [200, { community }];
  });

  mockInstance.onPost("/communities").reply((config) => {
    const body = parseBody<{ name: string; description?: string; icon?: string; order?: number }>(config);
    const id = createId("com");
    const community = {
      id,
      name: body.name,
      slug: body.name.toLowerCase().replace(/\s+/g, "-"),
      description: body.description,
      icon: body.icon,
      order: body.order ?? db.communities.length + 1,
      followerCount: 0,
      postCount: 0,
      isFollowing: true
    };
    db.communities.push(community);
    return [200, { community }];
  });

  mockInstance.onPatch(/\/communities\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const patch = parseBody<any>(config);
    const community = db.communities.find((c) => c.id === id);
    if (!community) return [404, { error: { message: "Community not found" } }];
    Object.assign(community, patch, { updatedAt: isoNow() });
    return [200, { community }];
  });

  mockInstance.onPut(/\/communities\/[^/]+\/follow$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const community = db.communities.find((c) => c.id === id);
    if (!community) return [404, { error: { message: "Community not found" } }];
    community.isFollowing = true;
    community.followerCount = (community.followerCount ?? 0) + 1;
    return [200, { ok: true, isFollowing: true }];
  });

  mockInstance.onDelete(/\/communities\/[^/]+\/follow$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const community = db.communities.find((c) => c.id === id);
    if (!community) return [404, { error: { message: "Community not found" } }];
    community.isFollowing = false;
    community.followerCount = Math.max(0, (community.followerCount ?? 0) - 1);
    return [200, { ok: true, isFollowing: false }];
  });
  // ---------- Community posts ----------
  mockInstance.onGet("/community/posts").reply((config) => {
    const params = (config.params as any) ?? {};
    const { page = 1, limit = 20, communityId, categoryId, tag } = params;
    let items = [...db.posts];
    if (communityId)
      items = items.filter((p) => (p.community as any)?.id === communityId || (p.community as any)?._id === communityId);
    if (categoryId)
      items = items.filter((p) => (p.category as any)?.id === categoryId || (p.category as any)?._id === categoryId);
    if (tag) items = items.filter((p) => (p.tags ?? []).includes(tag));
    return [200, paginate(items, Number(page), Number(limit))];
  });

  mockInstance.onPost("/community/posts").reply((config) => {
    const body = parseBody<{ title: string; body: string; communityId?: string | null; categoryId?: string | null; tags?: string[] }>(config);
    const id = createId("post");
    const community = body.communityId ? db.communities.find((c) => c.id === body.communityId) ?? null : null;
    const category = body.categoryId ? db.categories.find((c) => c.id === body.categoryId) ?? null : null;
    const post: Post = {
      id,
      author: { id: currentUser().id, username: currentUser().username },
      community,
      category,
      title: body.title,
      body: body.body,
      tags: body.tags ?? [],
      viewCount: 0,
      likeCount: 0,
      upVoteCount: 0,
      downVoteCount: 0,
      commentCount: 0,
      createdAt: isoNow(),
      updatedAt: isoNow()
    };
    db.posts.unshift(post);
    if (community) community.postCount = (community.postCount ?? 0) + 1;
    db.commentsByPost[id] = [];
    emitMockSocketEvent("community", "post.created", post);
    emitPostMetrics(post);
    return [200, { post }];
  });

  mockInstance.onGet(/\/community\/posts\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const post = db.posts.find((p) => p.id === id);
    if (!post) return [404, { error: { message: "Post not found" } }];
    return [200, { post }];
  });

  mockInstance.onPatch(/\/community\/posts\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const patch = parseBody<any>(config);
    const post = db.posts.find((p) => p.id === id);
    if (!post) return [404, { error: { message: "Post not found" } }];
    Object.assign(post, patch, { updatedAt: isoNow() });
    return [200, { post }];
  });

  mockInstance.onDelete(/\/community\/posts\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const idx = db.posts.findIndex((p) => p.id === id);
    if (idx === -1) return [404, { error: { message: "Post not found" } }];
    db.posts.splice(idx, 1);
    delete db.commentsByPost[id];
    return [200, { ok: true }];
  });

  mockInstance.onPost(/\/community\/posts\/[^/]+\/view$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const post = db.posts.find((p) => p.id === id);
    if (!post) return [404, { error: { message: "Post not found" } }];
    post.viewCount += 1;
    const metrics = {
      postId: id,
      viewCount: post.viewCount,
      likeCount: post.likeCount,
      upVoteCount: post.upVoteCount,
      downVoteCount: post.downVoteCount,
      commentCount: post.commentCount
    };
    emitPostMetrics(post);
    return [200, { metrics }];
  });

  mockInstance.onGet(/\/community\/posts\/[^/]+\/comments$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    return [200, { comments: db.commentsByPost[id] ?? [] }];
  });

  mockInstance.onPost(/\/community\/posts\/[^/]+\/comments$/).reply((config) => {
    const postId = (config.url ?? "").split("/").slice(-2)[0];
    const body = parseBody<{ body: string }>(config);
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return [404, { error: { message: "Post not found" } }];
    const comment: Comment = {
      id: createId("c"),
      post: postId,
      author: { id: currentUser().id, username: currentUser().username },
      body: body.body,
      likeCount: 0,
      upVoteCount: 0,
      downVoteCount: 0,
      replyCount: 0,
      replies: [],
      createdAt: isoNow(),
      updatedAt: isoNow()
    };
    db.commentsByPost[postId] = db.commentsByPost[postId] ?? [];
    db.commentsByPost[postId].unshift(comment);
    post.commentCount += 1;
    emitMockSocketEvent("community", "comment.created", comment);
    emitPostMetrics(post);
    return [200, { comment }];
  });

  mockInstance.onPost(/\/community\/comments\/[^/]+\/replies$/).reply((config) => {
    const parentId = (config.url ?? "").split("/").slice(-2)[0];
    const body = parseBody<{ body: string }>(config);
    const found = findComment(parentId);
    if (!found) return [404, { error: { message: "Comment not found" } }];
    const reply: Comment = {
      id: createId("c"),
      post: found.postId,
      parentComment: parentId,
      author: { id: currentUser().id, username: currentUser().username },
      body: body.body,
      likeCount: 0,
      upVoteCount: 0,
      downVoteCount: 0,
      replyCount: 0,
      replies: [],
      createdAt: isoNow(),
      updatedAt: isoNow()
    };
    const list = db.commentsByPost[found.postId] ?? [];
    const parent = list.find((c) => c.id === parentId);
    if (parent) {
      parent.replies = parent.replies ?? [];
      parent.replies.push(reply);
      parent.replyCount = (parent.replyCount ?? 0) + 1;
    }
    const post = db.posts.find((p) => p.id === found.postId);
    if (post) {
      post.commentCount += 1;
      emitPostMetrics(post);
    }
    emitMockSocketEvent("community", "comment.created", reply);
    return [200, { comment: reply }];
  });

  mockInstance.onDelete(/\/community\/comments\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const found = findComment(id);
    if (!found) return [404, { error: { message: "Comment not found" } }];
    const list = db.commentsByPost[found.postId] ?? [];
    const idx = list.findIndex((c) => c.id === id);
    if (idx >= 0) list.splice(idx, 1);
    for (const c of list) {
      if (c.replies) c.replies = c.replies.filter((r) => r.id !== id);
    }
    const post = db.posts.find((p) => p.id === found.postId);
    if (post) {
      post.commentCount = Math.max(0, post.commentCount - 1);
      emitPostMetrics(post);
    }
    emitMockSocketEvent("community", "comment.deleted", { commentId: id, postId: found.postId });
    return [200, { ok: true, soft: false }];
  });

  mockInstance.onPatch(/\/community\/comments\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const body = parseBody<{ body: string }>(config);
    const found = findComment(id);
    if (!found) return [404, { error: { message: "Comment not found" } }];
    found.comment.body = body.body;
    found.comment.updatedAt = isoNow();
    emitMockSocketEvent("community", "comment.edited", found.comment);
    return [200, { comment: found.comment }];
  });

  mockInstance.onPut(/\/community\/posts\/[^/]+\/like$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const post = db.posts.find((p) => p.id === id);
    if (!post) return [404, { error: { message: "Post not found" } }];
    post.likeCount += 1;
    emitPostMetrics(post);
    return [200, { ok: true }];
  });

  mockInstance.onDelete(/\/community\/posts\/[^/]+\/like$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const post = db.posts.find((p) => p.id === id);
    if (!post) return [404, { error: { message: "Post not found" } }];
    post.likeCount = Math.max(0, post.likeCount - 1);
    emitPostMetrics(post);
    return [200, { ok: true }];
  });

  mockInstance.onPut(/\/community\/posts\/[^/]+\/vote$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const body = parseBody<{ value: 1 | -1 }>(config);
    const post = db.posts.find((p) => p.id === id);
    if (!post) return [404, { error: { message: "Post not found" } }];
    if (body.value === 1) post.upVoteCount += 1;
    if (body.value === -1) post.downVoteCount += 1;
    emitPostMetrics(post);
    return [200, { ok: true }];
  });

  mockInstance.onDelete(/\/community\/posts\/[^/]+\/vote$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const post = db.posts.find((p) => p.id === id);
    if (!post) return [404, { error: { message: "Post not found" } }];
    return [200, { ok: true }];
  });

  mockInstance.onPut(/\/community\/comments\/[^/]+\/like$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const found = findComment(id);
    if (!found) return [404, { error: { message: "Comment not found" } }];
    found.comment.likeCount += 1;
    emitCommentMetrics(found.comment);
    return [200, { ok: true }];
  });

  mockInstance.onDelete(/\/community\/comments\/[^/]+\/like$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const found = findComment(id);
    if (!found) return [404, { error: { message: "Comment not found" } }];
    found.comment.likeCount = Math.max(0, found.comment.likeCount - 1);
    emitCommentMetrics(found.comment);
    return [200, { ok: true }];
  });

  mockInstance.onPut(/\/community\/comments\/[^/]+\/vote$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const body = parseBody<{ value: 1 | -1 }>(config);
    const found = findComment(id);
    if (!found) return [404, { error: { message: "Comment not found" } }];
    if (body.value === 1) found.comment.upVoteCount += 1;
    if (body.value === -1) found.comment.downVoteCount += 1;
    emitCommentMetrics(found.comment);
    return [200, { ok: true }];
  });

  mockInstance.onDelete(/\/community\/comments\/[^/]+\/vote$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const found = findComment(id);
    if (!found) return [404, { error: { message: "Comment not found" } }];
    return [200, { ok: true }];
  });
  // ---------- Community events ----------
  mockInstance.onGet(/\/communities\/[^/]+\/events/).reply((config) => {
    const communityId = (config.url ?? "").split("/")[2];
    const params = (config.params as any) ?? {};
    const events = db.eventsByCommunity[communityId] ?? [];
    return [200, paginate(events, Number(params.page ?? 1), Number(params.limit ?? 20))];
  });

  mockInstance.onPost(/\/communities\/[^/]+\/events$/).reply((config) => {
    const parts = (config.url ?? "").split("/");
    const communityId = parts[2];
    const body = parseBody<any>(config);
    const event = {
      id: createId("event"),
      community: communityId,
      createdBy: { id: currentUser().id, username: currentUser().username },
      title: body.title,
      description: body.description,
      startsAt: body.startsAt,
      endsAt: body.endsAt,
      location: body.location,
      cancelled: false,
      createdAt: isoNow(),
      updatedAt: isoNow()
    };
    db.eventsByCommunity[communityId] = db.eventsByCommunity[communityId] ?? [];
    db.eventsByCommunity[communityId].unshift(event);
    return [200, { event }];
  });

  mockInstance.onPatch(/\/communities\/[^/]+\/events\/[^/]+$/).reply((config) => {
    const parts = (config.url ?? "").split("/");
    const communityId = parts[2];
    const eventId = parts[4];
    const body = parseBody<any>(config);
    const list = db.eventsByCommunity[communityId] ?? [];
    const event = list.find((e) => e.id === eventId);
    if (!event) return [404, { error: { message: "Event not found" } }];
    Object.assign(event, body, { updatedAt: isoNow() });
    return [200, { event }];
  });

  mockInstance.onDelete(/\/communities\/[^/]+\/events\/[^/]+$/).reply((config) => {
    const parts = (config.url ?? "").split("/");
    const communityId = parts[2];
    const eventId = parts[4];
    const list = db.eventsByCommunity[communityId] ?? [];
    const idx = list.findIndex((e) => e.id === eventId);
    if (idx === -1) return [404, { error: { message: "Event not found" } }];
    list.splice(idx, 1);
    return [200, { ok: true }];
  });

  // ---------- Community polls ----------
  mockInstance.onGet(/\/communities\/[^/]+\/polls/).reply((config) => {
    const communityId = (config.url ?? "").split("/")[2];
    const params = (config.params as any) ?? {};
    const polls = db.pollsByCommunity[communityId] ?? [];
    return [200, paginate(polls, Number(params.page ?? 1), Number(params.limit ?? 20))];
  });

  mockInstance.onPost(/\/communities\/[^/]+\/polls$/).reply((config) => {
    const communityId = (config.url ?? "").split("/")[2];
    const body = parseBody<{ question: string; options: string[]; closesAt?: string }>(config);
    const poll: CommunityPoll = {
      id: createId("poll"),
      community: communityId,
      createdBy: { id: currentUser().id, username: currentUser().username },
      question: body.question,
      options: (body.options ?? []).map((text) => ({ text, voteCount: 0 })),
      totalVotes: 0,
      closesAt: body.closesAt ?? null,
      myVote: null,
      createdAt: isoNow(),
      updatedAt: isoNow()
    };
    db.pollsByCommunity[communityId] = db.pollsByCommunity[communityId] ?? [];
    db.pollsByCommunity[communityId].unshift(poll);
    return [200, { poll }];
  });

  mockInstance.onPut(/\/communities\/[^/]+\/polls\/[^/]+\/vote$/).reply((config) => {
    const parts = (config.url ?? "").split("/");
    const communityId = parts[2];
    const pollId = parts[4];
    const body = parseBody<{ optionIndex: number }>(config);
    const found = findPoll(communityId, pollId);
    if (!found) return [404, { error: { message: "Poll not found" } }];
    const option = found.poll.options[body.optionIndex];
    if (option) {
      if (typeof found.poll.myVote === "number" && found.poll.options[found.poll.myVote]) {
        const prev = found.poll.options[found.poll.myVote];
        prev.voteCount = Math.max(0, prev.voteCount - 1);
        found.poll.totalVotes = Math.max(0, found.poll.totalVotes - 1);
      }
      option.voteCount += 1;
      found.poll.totalVotes += 1;
      found.poll.myVote = body.optionIndex;
      found.poll.updatedAt = isoNow();
    }
    return [200, { poll: found.poll }];
  });

  mockInstance.onDelete(/\/communities\/[^/]+\/polls\/[^/]+\/vote$/).reply((config) => {
    const parts = (config.url ?? "").split("/");
    const communityId = parts[2];
    const pollId = parts[4];
    const found = findPoll(communityId, pollId);
    if (!found) return [404, { error: { message: "Poll not found" } }];
    if (typeof found.poll.myVote === "number") {
      const opt = found.poll.options[found.poll.myVote];
      if (opt) {
        opt.voteCount = Math.max(0, opt.voteCount - 1);
        found.poll.totalVotes = Math.max(0, found.poll.totalVotes - 1);
      }
      found.poll.myVote = null;
    }
    return [200, { poll: found.poll }];
  });

  // ---------- Games ----------
  mockInstance.onGet("/games").reply((config) => {
    const params = (config.params as any) ?? {};
    const { page = 1, limit = 20, categoryId } = params;
    let items = [...db.games];
    if (categoryId)
      items = items.filter((g) => (g.category as any)?.id === categoryId || (g.category as any)?._id === categoryId);
    return [200, paginate(items, Number(page), Number(limit))];
  });

  mockInstance.onGet(/\/games\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const game = findGame(id);
    if (!game) return [404, { error: { message: "Game not found" } }];
    return [200, { game }];
  });

  mockInstance.onPost("/games").reply((config) => {
    const body = parseBody<any>(config);
    const category = db.categories.find((c) => c.id === body.categoryId) ?? null;
    const game: Game = {
      id: createId("game"),
      title: body.title,
      description: body.description,
      category: category as any,
      maps: body.maps ?? []
    };
    db.games.unshift(game);
    return [200, { game }];
  });

  mockInstance.onPatch(/\/games\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const body = parseBody<any>(config);
    const game = findGame(id);
    if (!game) return [404, { error: { message: "Game not found" } }];
    Object.assign(game, body, { updatedAt: isoNow() });
    return [200, { game }];
  });

  mockInstance.onDelete(/\/games\/[^/]+$/).reply((config) => {
    const id = (config.url ?? "").split("/").pop() as string;
    const idx = db.games.findIndex((g) => g.id === id);
    if (idx === -1) return [404, { error: { message: "Game not found" } }];
    db.games.splice(idx, 1);
    return [200, { ok: true }];
  });

  mockInstance.onPost(/\/games\/[^/]+\/steps\/[^/]+\/guess$/).reply((config) => {
    const parts = (config.url ?? "").split("/");
    const gameId = parts[2];
    const stepId = parts[4];
    const body = parseBody<{ guess: string }>(config);
    const game = findGame(gameId);
    const step = game?.maps?.flatMap((m) => m.steps ?? []).find((s) => (s as any)._id === stepId || (s as any).id === stepId);
    if (!game || !step) return [404, { error: { message: "Step not found" } }];
    const expected = (step as any).data?.answer?.toString().toLowerCase() ?? "";
    const guess = (body.guess ?? "").toString().trim().toLowerCase();
    const correct = expected ? guess === expected : false;
    const xpAwarded = correct ? 15 : 0;
    const user = currentUser();
    if (correct) {
      user.xpTotal = (user.xpTotal ?? 0) + xpAwarded;
      user.xpMonthly = (user.xpMonthly ?? 0) + xpAwarded;
    }
    return [200, { correct, xpAwarded, user }];
  });

  mockInstance.onPost(/\/games\/[^/]+\/complete$/).reply((config) => {
    const gameId = (config.url ?? "").split("/").slice(-2)[0];
    const game = findGame(gameId);
    if (!game) return [404, { error: { message: "Game not found" } }];
    const totalSteps = game.maps?.reduce((sum, m) => sum + (m.steps?.length ?? 0), 0) ?? 0;
    const solvedSteps = totalSteps;
    const xpAwarded = totalSteps * 10;
    const user = currentUser();
    user.xpTotal = (user.xpTotal ?? 0) + xpAwarded;
    user.xpMonthly = (user.xpMonthly ?? 0) + xpAwarded;
    const notif: Notification = {
      id: createId("notif"),
      type: "game_complete",
      title: `Completed ${game.title}`,
      body: `Earned ${xpAwarded} XP`,
      data: { gameId },
      readAt: null,
      createdAt: isoNow()
    };
    db.notifications.unshift(notif);
    emitNotificationEvent("notification.created", notif);
    if (db.userStats[user.id]) {
      db.userStats[user.id].unreadNotificationsCount = db.notifications.filter((n) => !n.readAt).length;
    }
    return [200, { ok: true, totalXp: xpAwarded, solvedSteps, totalSteps, completedAt: isoNow() }];
  });

  // ---------- DM ----------
  mockInstance.onGet("/dm/conversations").reply(() => {
    return [200, { items: db.conversations.map((c) => ({ conversation: c })) }];
  });

  mockInstance.onPost("/dm/conversations").reply((config) => {
    const body = parseBody<{ userId: string }>(config);
    const existing = db.conversations.find((c) => c.otherUser?.id === body.userId);
    if (existing) return [200, { conversation: existing }];
    const user = db.publicUsers.find((u) => u.id === body.userId) ?? ensurePublicUser(currentUser());
    const conversation = {
      id: createId("dm"),
      otherUser: { id: user.id, username: user.username },
      lastMessageAt: null,
      lastMessageBody: undefined,
      lastMessageSender: null
    };
    db.conversations.unshift(conversation);
    db.messagesByConversation[conversation.id] = [];
    return [200, { conversation }];
  });

  mockInstance.onGet(/\/dm\/conversations\/[^/]+\/messages$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const params = (config.params as any) ?? {};
    const msgs = db.messagesByConversation[id] ?? [];
    return [200, paginate(msgs, Number(params.page ?? 1), Number(params.limit ?? 20))];
  });

  mockInstance.onPost(/\/dm\/conversations\/[^/]+\/messages$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const body = parseBody<{ body: string }>(config);
    const conv = db.conversations.find((c) => c.id === id);
    const otherUser = conv?.otherUser ?? { id: "u2", username: "friend" };
    const message: DmMessage = {
      id: createId("msg"),
      conversationId: id,
      sender: { id: currentUser().id, username: currentUser().username },
      recipient: otherUser,
      body: body.body,
      createdAt: isoNow()
    };
    db.messagesByConversation[id] = db.messagesByConversation[id] ?? [];
    db.messagesByConversation[id].push(message);
    if (conv) {
      conv.lastMessageAt = message.createdAt;
      conv.lastMessageBody = message.body;
      conv.lastMessageSender = message.sender?.id ?? null;
    }
    emitMockSocketEvent("dm", "dm.message.created", message);
    return [200, { message }];
  });

  // ---------- Notifications ----------
  mockInstance.onGet("/notifications").reply((config) => {
    const params = (config.params as any) ?? {};
    const unreadOnly = params.unreadOnly === "true" || params.unreadOnly === true;
    const list = unreadOnly ? db.notifications.filter((n) => !n.readAt) : db.notifications;
    return [200, paginate(list, Number(params.page ?? 1), Number(params.limit ?? 20))];
  });

  mockInstance.onPatch(/\/notifications\/[^/]+\/read$/).reply((config) => {
    const id = (config.url ?? "").split("/").slice(-2)[0];
    const notif = db.notifications.find((n) => n.id === id);
    if (!notif) return [404, { error: { message: "Notification not found" } }];
    notif.readAt = isoNow();
    notif.updatedAt = isoNow();
    emitNotificationEvent("notification.updated", notif);
    if (db.userStats[currentUser().id]) {
      db.userStats[currentUser().id].unreadNotificationsCount = db.notifications.filter((n) => !n.readAt).length;
    }
    return [200, { notification: notif }];
  });

  mockInstance.onPatch("/notifications/read-all").reply(() => {
    let updated = 0;
    db.notifications.forEach((n) => {
      if (!n.readAt) {
        n.readAt = isoNow();
        n.updatedAt = isoNow();
        updated += 1;
        emitNotificationEvent("notification.updated", n);
      }
    });
    if (db.userStats[currentUser().id]) {
      db.userStats[currentUser().id].unreadNotificationsCount = db.notifications.filter((n) => !n.readAt).length;
    }
    return [200, { ok: true, updated }];
  });

  // ---------- Leaderboard ----------
  mockInstance.onGet("/leaderboard").reply((config) => {
    const params = (config.params as any) ?? {};
    const limit = Number(params.limit ?? db.leaderboard.total.length);
    return [
      200,
      {
        limit,
        monthKey: db.leaderboard.monthKey,
        total: db.leaderboard.total.slice(0, limit),
        monthly: db.leaderboard.monthly.slice(0, limit)
      }
    ];
  });

  // ---------- Billing ----------
  mockInstance.onGet("/billing/products").reply(() => [200, { products: db.coinProducts }]);

  mockInstance.onPost("/billing/bazaar/intent").reply((config) => {
    const body = parseBody<{ productId: string }>(config);
    const payload = `mock-${body.productId}-${Date.now()}`;
    return [200, { developerPayload: payload, expiresAt: new Date(Date.now() + 10 * 60_000).toISOString() }];
  });

  mockInstance.onPost("/billing/bazaar/verify").reply((config) => {
    const body = parseBody<{ productId: string; purchaseToken: string; developerPayload: string }>(config);
    const product = db.coinProducts.find((p) => p.id === body.productId);
    const coins = product?.coins ?? 0;
    db.walletBalance += coins;
    const txn: any = {
      id: createId("txn"),
      amount: coins,
      type: "purchase",
      productId: body.productId,
      purchaseToken: body.purchaseToken,
      orderId: body.developerPayload,
      description: `${product?.title ?? "Coins"} purchase`,
      createdAt: isoNow()
    };
    db.transactions.unshift(txn);
    return [200, { ok: true, coinsAdded: coins, balance: db.walletBalance, alreadyProcessed: false }];
  });

  mockInstance.onGet("/billing/wallet").reply(() => [200, { balance: db.walletBalance }]);

  mockInstance.onPost("/billing/spend").reply((config) => {
    const body = parseBody<{ amount: number; reason?: string }>(config);
    const amt = Number(body.amount ?? 0);
    db.walletBalance = Math.max(0, db.walletBalance - Math.max(0, amt));
    const txn: any = {
      id: createId("txn"),
      amount: -Math.abs(amt),
      type: "spend",
      description: body.reason ?? "Spend",
      createdAt: isoNow()
    };
    db.transactions.unshift(txn);
    return [200, { ok: true, balance: db.walletBalance }];
  });

  mockInstance.onGet("/billing/transactions").reply((config) => {
    const params = (config.params as any) ?? {};
    const limit = Number(params.limit ?? 20);
    const items = db.transactions.slice(0, limit);
    return [200, { items, hasMore: db.transactions.length > limit, nextCursor: null }];
  });

  // ---------- Default fallback ----------
  mockInstance.onAny().reply((config) => {
    return [404, { error: { message: `Mock route not implemented: ${config.method?.toUpperCase()} ${config.url}` } }];
  });

  return mockInstance;
}
