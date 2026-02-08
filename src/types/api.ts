export type ApiErrorResponse = {
  error: {
    message: string;
    details?: unknown;
  };
};

export type UserSettings = {
  theme: "light" | "dark" | "system";
  privacy?: {
    profileVisibility: "public" | "friends" | "private";
    showOnlineStatus: boolean;
  };
  connection?: {
    allowFriendRequests: boolean;
    allowMessages: boolean;
  };
};

export type User = {
  id: string;
  email: string;
  username: string;
  role?: "user" | "admin";
  level?: number;
  xpTotal?: number;
  xpMonthly?: number;
  settings?: UserSettings;
  createdAt?: string;
  updatedAt?: string;
};

export type UserStats = {
  followersCount: number;
  followingCount: number;
  communitiesFollowingCount: number;
  postsCount: number;
  commentsCount: number;
  gamesStartedCount: number;
  gamesCompletedCount: number;
  conversationsCount: number;
  unreadNotificationsCount: number;
};

export type PublicUser = {
  id: string;
  username: string;
  role?: "user" | "admin";
  level: number;
  xpTotal: number;
  xpMonthly: number;
  isFollowing?: boolean;
  followersCount?: number;
  followingCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type HubCategory = {
  _id: any;
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  order?: number;
};

export type CommunityGroup = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  order?: number;
  followerCount?: number;
  postCount?: number;
  isFollowing?: boolean;
  topics?: string[];
};

export type GameStep = {
  _id?: string;
  title: string;
  instruction: string;
  order: number;
  data?: unknown;
};

export type GameMap = {
  _id?: string;
  name: string;
  order: number;
  steps?: GameStep[];
};

export type Game = {
  id: string;
  title: string;
  description?: string;
  category: HubCategory;
  maps?: GameMap[];
};

export type Post = {
  id: string;
  author: { id?: string; username: string };
  community?: CommunityGroup | null;
  category?: HubCategory | null;
  title: string;
  body: string;
  tags?: string[];
  viewCount: number;
  likeCount: number;
  upVoteCount: number;
  downVoteCount: number;
  commentCount: number;
  createdAt?: string;
  updatedAt?: string;
};

export type Comment = {
  id: string;
  post: string;
  author: { id?: string; username: string };
  parentComment?: string | null;
  body: string;
  deleted?: boolean;
  likeCount: number;
  upVoteCount: number;
  downVoteCount: number;
  replyCount: number;
  replies?: Comment[];
  createdAt?: string;
  updatedAt?: string;
};

export type Paginated<T> = {
  page: number;
  limit: number;
  total: number;
  items: T[];
};

export type LeaderboardEntry = {
  id: string;
  username: string;
  level: number;
  xpTotal: number;
  xpMonthly: number;
};

export type LeaderboardResponse = {
  limit: number;
  monthKey: string;
  total: LeaderboardEntry[];
  monthly: LeaderboardEntry[];
};

export type DmConversation = {
  id: string;
  otherUser: { id: string; username: string } | null;
  lastMessageAt?: string | null;
  lastMessageBody?: string;
  lastMessageSender?: string | null;
};

export type DmMessage = {
  id: string;
  conversationId: string;
  sender?: { id: string; username?: string } | null;
  recipient?: { id: string; username?: string } | null;
  body: string;
  createdAt: string;
};

export type Notification = {
  id: string;
  type: string;
  title: string;
  body?: string;
  data?: unknown;
  readAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CommunityEvent = {
  id: string;
  community: string;
  createdBy?: { id: string; username?: string } | null;
  title: string;
  description?: string;
  startsAt: string;
  endsAt?: string | null;
  location?: string;
  cancelled?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type CommunityPollOption = {
  text: string;
  voteCount: number;
};

export type CommunityPoll = {
  id: string;
  community: string;
  createdBy?: { id: string; username?: string } | null;
  question: string;
  options: CommunityPollOption[];
  totalVotes: number;
  closesAt?: string | null;
  closed?: boolean;
  myVote?: number | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CoinProduct = {
  id: string;
  coins: number;
  title: string;
  price: number;
};

export type CoinTransaction = {
  id: string;
  amount: number;
  type: "purchase" | "spend" | "refund" | "grant";
  productId?: string;
  orderId?: string;
  purchaseToken?: string;
  description?: string;
  meta?: any;
  createdAt?: string;
  updatedAt?: string;
};
