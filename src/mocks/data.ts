import type {
  CoinProduct,
  CoinTransaction,
  Comment,
  CommunityEvent,
  CommunityGroup,
  CommunityPoll,
  DmConversation,
  DmMessage,
  Game,
  HubCategory,
  LeaderboardEntry,
  Notification,
  Post,
  PublicUser,
  User,
  UserStats
} from "../types/api";

export type MockDb = {
  users: User[];
  publicUsers: PublicUser[];
  categories: HubCategory[];
  communities: CommunityGroup[];
  posts: Post[];
  commentsByPost: Record<string, Comment[]>;
  pollsByCommunity: Record<string, CommunityPoll[]>;
  eventsByCommunity: Record<string, CommunityEvent[]>;
  games: Game[];
  leaderboard: { monthKey: string; total: LeaderboardEntry[]; monthly: LeaderboardEntry[] };
  conversations: DmConversation[];
  messagesByConversation: Record<string, DmMessage[]>;
  notifications: Notification[];
  coinProducts: CoinProduct[];
  transactions: CoinTransaction[];
  walletBalance: number;
  userStats: Record<string, UserStats>;
};

const now = Date.now();
const iso = (daysFromNow = 0) => new Date(now + daysFromNow * 86_400_000).toISOString();

const categories: HubCategory[] = [
  { _id: "hub_trivia", id: "hub_trivia", name: "Trivia", slug: "trivia", description: "Fast facts and quick answers.", icon: "sparkles", order: 1 },
  { _id: "hub_logic", id: "hub_logic", name: "Logic", slug: "logic", description: "Riddles and critical thinking.", icon: "bulb", order: 2 },
  { _id: "hub_world", id: "hub_world", name: "World", slug: "world", description: "Places, travel, and cultures.", icon: "globe", order: 3 }
];

const communities: CommunityGroup[] = [
  {
    id: "com-space",
    name: "Space Explorers",
    slug: "space-explorers",
    description: "For people who look up more than they look down.",
    icon: "satellite",
    order: 1,
    followerCount: 1280,
    postCount: 24,
    isFollowing: true,
    topics: ["nasa", "mars", "spacex"]
  },
  {
    id: "com-devs",
    name: "Indie Devs",
    slug: "indie-devs",
    description: "Building, shipping, and learning in public.",
    icon: "laptop",
    order: 2,
    followerCount: 860,
    postCount: 18,
    isFollowing: false,
    topics: ["react-native", "expo", "design"]
  },
  {
    id: "com-brain",
    name: "Brain Teasers",
    slug: "brain-teasers",
    description: "Riddles, puzzles, and logic lovers unite.",
    icon: "brain",
    order: 3,
    followerCount: 1540,
    postCount: 31,
    isFollowing: true,
    topics: ["logic", "riddles", "math"]
  }
];

const users: User[] = [
  {
    id: "u1",
    email: "lara@koonj.test",
    username: "lara",
    role: "admin",
    level: 12,
    xpTotal: 18450,
    xpMonthly: 1230,
    createdAt: iso(-18),
    updatedAt: iso(-1),
    settings: {
      theme: "light",
      privacy: { profileVisibility: "public", showOnlineStatus: true },
      connection: { allowFriendRequests: true, allowMessages: true }
    }
  },
  {
    id: "u2",
    email: "omid@koonj.test",
    username: "omid",
    role: "user",
    level: 9,
    xpTotal: 12780,
    xpMonthly: 980,
    createdAt: iso(-40),
    updatedAt: iso(-2)
  },
  {
    id: "u3",
    email: "sana@koonj.test",
    username: "sana",
    role: "user",
    level: 7,
    xpTotal: 8210,
    xpMonthly: 640,
    createdAt: iso(-60),
    updatedAt: iso(-4)
  }
];

const publicUsers: PublicUser[] = [
  { id: "u1", username: "lara", role: "admin", level: 12, xpTotal: 18450, xpMonthly: 1230, followersCount: 320, followingCount: 180, isFollowing: false, createdAt: iso(-18), updatedAt: iso(-1) },
  { id: "u2", username: "omid", role: "user", level: 9, xpTotal: 12780, xpMonthly: 980, followersCount: 140, followingCount: 120, isFollowing: true, createdAt: iso(-40), updatedAt: iso(-2) },
  { id: "u3", username: "sana", role: "user", level: 7, xpTotal: 8210, xpMonthly: 640, followersCount: 90, followingCount: 150, isFollowing: false, createdAt: iso(-60), updatedAt: iso(-4) }
];

const posts: Post[] = [
  {
    id: "post-mars",
    author: { id: "u1", username: "lara" },
    community: communities[0],
    category: categories[0],
    title: "Landing on Mars: a 5 step checklist",
    body: "From entry to touchdown, here are the signals I watch before calling it a go.",
    tags: ["space", "checklist", "mars"],
    viewCount: 1320,
    likeCount: 220,
    upVoteCount: 315,
    downVoteCount: 12,
    commentCount: 3,
    createdAt: iso(-3),
    updatedAt: iso(-1)
  },
  {
    id: "post-react-native",
    author: { id: "u2", username: "omid" },
    community: communities[1],
    category: categories[1],
    title: "How I cut bundle size by 30% with Expo",
    body: "A quick write-up on image formats, dead code elimination, and lazy screens.",
    tags: ["expo", "performance"],
    viewCount: 980,
    likeCount: 150,
    upVoteCount: 210,
    downVoteCount: 8,
    commentCount: 2,
    createdAt: iso(-5),
    updatedAt: iso(-2)
  },
  {
    id: "post-riddle",
    author: { id: "u3", username: "sana" },
    community: communities[2],
    category: categories[1],
    title: "Riddle of the week: I speak without a mouth...",
    body: "Drop your guesses below. Winner gets 50 coins!",
    tags: ["riddle", "logic"],
    viewCount: 720,
    likeCount: 90,
    upVoteCount: 130,
    downVoteCount: 6,
    commentCount: 4,
    createdAt: iso(-1),
    updatedAt: iso(-1)
  }
];

const commentsByPost: Record<string, Comment[]> = {
  "post-mars": [
    {
      id: "c-mars-1",
      post: "post-mars",
      author: { id: "u2", username: "omid" },
      body: "Love this breakdown!",
      likeCount: 3,
      upVoteCount: 5,
      downVoteCount: 0,
      replyCount: 1,
      replies: [
        {
          id: "c-mars-1-r1",
          post: "post-mars",
          parentComment: "c-mars-1",
          author: { id: "u1", username: "lara" },
          body: "Glad it helps!",
          likeCount: 1,
          upVoteCount: 2,
          downVoteCount: 0,
          replyCount: 0,
          replies: [],
          createdAt: iso(-2),
          updatedAt: iso(-2)
        }
      ],
      createdAt: iso(-3),
      updatedAt: iso(-2)
    },
    {
      id: "c-mars-2",
      post: "post-mars",
      author: { id: "u3", username: "sana" },
      body: "Do you simulate comms blackout?",
      likeCount: 0,
      upVoteCount: 1,
      downVoteCount: 0,
      replyCount: 0,
      replies: [],
      createdAt: iso(-2),
      updatedAt: iso(-2)
    }
  ],
  "post-react-native": [
    {
      id: "c-rn-1",
      post: "post-react-native",
      author: { id: "u1", username: "lara" },
      body: "Screenshots please!",
      likeCount: 2,
      upVoteCount: 3,
      downVoteCount: 0,
      replyCount: 1,
      replies: [
        {
          id: "c-rn-1-r1",
          post: "post-react-native",
          parentComment: "c-rn-1",
          author: { id: "u2", username: "omid" },
          body: "Adding them tonight.",
          likeCount: 0,
          upVoteCount: 1,
          downVoteCount: 0,
          replyCount: 0,
          replies: [],
          createdAt: iso(-4),
          updatedAt: iso(-4)
        }
      ],
      createdAt: iso(-5),
      updatedAt: iso(-4)
    }
  ],
  "post-riddle": [
    {
      id: "c-riddle-1",
      post: "post-riddle",
      author: { id: "u1", username: "lara" },
      body: "An echo?",
      likeCount: 4,
      upVoteCount: 6,
      downVoteCount: 0,
      replyCount: 0,
      replies: [],
      createdAt: iso(-1),
      updatedAt: iso(-1)
    },
    {
      id: "c-riddle-2",
      post: "post-riddle",
      author: { id: "u2", username: "omid" },
      body: "A radio signal?",
      likeCount: 1,
      upVoteCount: 1,
      downVoteCount: 0,
      replyCount: 0,
      replies: [],
      createdAt: iso(-1),
      updatedAt: iso(-1)
    }
  ]
};

const pollsByCommunity: Record<string, CommunityPoll[]> = {
  "com-space": [
    {
      id: "poll-space-1",
      community: "com-space",
      createdBy: { id: "u1", username: "lara" },
      question: "Where should we send the next rover?",
      options: [
        { text: "Mars", voteCount: 42 },
        { text: "Europa", voteCount: 28 },
        { text: "Titan", voteCount: 18 }
      ],
      totalVotes: 88,
      closesAt: iso(5),
      myVote: 0,
      createdAt: iso(-1),
      updatedAt: iso(-1)
    }
  ],
  "com-devs": [
    {
      id: "poll-dev-1",
      community: "com-devs",
      createdBy: { id: "u2", username: "omid" },
      question: "Which Expo API should we cover next?",
      options: [
        { text: "Image Picker", voteCount: 12 },
        { text: "FileSystem", voteCount: 7 },
        { text: "Push Notifications", voteCount: 19 }
      ],
      totalVotes: 38,
      closesAt: iso(4),
      myVote: 2,
      createdAt: iso(-3),
      updatedAt: iso(-2)
    }
  ],
  "com-brain": [
    {
      id: "poll-brain-1",
      community: "com-brain",
      createdBy: { id: "u3", username: "sana" },
      question: "Pick Friday's puzzle difficulty",
      options: [
        { text: "Easy warm-up", voteCount: 12 },
        { text: "Spicy", voteCount: 33 },
        { text: "Nightmare", voteCount: 9 }
      ],
      totalVotes: 54,
      closesAt: iso(2),
      myVote: 1,
      createdAt: iso(-2),
      updatedAt: iso(-2)
    }
  ]
};

const eventsByCommunity: Record<string, CommunityEvent[]> = {
  "com-space": [
    {
      id: "event-space-1",
      community: "com-space",
      createdBy: { id: "u1", username: "lara" },
      title: "Launch watch party",
      description: "Stream and chat during the PSLV launch.",
      startsAt: iso(1),
      endsAt: iso(1.05),
      location: "Online / Discord",
      cancelled: false,
      createdAt: iso(-6),
      updatedAt: iso(-2)
    }
  ],
  "com-devs": [
    {
      id: "event-dev-1",
      community: "com-devs",
      createdBy: { id: "u2", username: "omid" },
      title: "Expo 54 upgrade clinic",
      description: "Bring your errors; we'll fix them live.",
      startsAt: iso(3),
      endsAt: iso(3.04),
      location: "Koonj voice room",
      cancelled: false,
      createdAt: iso(-2),
      updatedAt: iso(-1)
    }
  ],
  "com-brain": [
    {
      id: "event-brain-1",
      community: "com-brain",
      createdBy: { id: "u3", username: "sana" },
      title: "Friday Riddle Jam",
      description: "Live solve-along with lightning riddles.",
      startsAt: iso(2),
      endsAt: iso(2.02),
      location: "Voice room",
      cancelled: false,
      createdAt: iso(-1),
      updatedAt: iso(-1)
    }
  ]
};

const games: Game[] = [
  {
    id: "game-solar",
    title: "Solar Sprint",
    description: "Short trivia rounds about our solar system.",
    category: categories[0],
    maps: [
      {
        _id: "map-solar-1",
        name: "Launch Pad",
        order: 1,
        steps: [
          { _id: "step-solar-1", title: "Red Planet", instruction: "Name the planet known as the Red Planet.", order: 1, data: { answer: "mars", hint: "Fourth from the Sun" } },
          { _id: "step-solar-2", title: "Rings", instruction: "Which planet has the most visible rings?", order: 2, data: { answer: "saturn", hint: "Gas giant" } }
        ]
      },
      {
        _id: "map-solar-2",
        name: "Deep Space",
        order: 2,
        steps: [
          { _id: "step-solar-3", title: "Ice World", instruction: "Name Jupiter's icy moon with a salty ocean.", order: 1, data: { answer: "europa", hint: "Galilean moon" } }
        ]
      }
    ]
  },
  {
    id: "game-riddles",
    title: "Riddle Rush",
    description: "Quick logic riddles with escalating difficulty.",
    category: categories[1],
    maps: [
      {
        _id: "map-riddle-1",
        name: "Warm Up",
        order: 1,
        steps: [
          { _id: "step-riddle-1", title: "Speak Without a Mouth", instruction: "I speak without a mouth and hear without ears. What am I?", order: 1, data: { answer: "echo", hint: "Mountains like it" } },
          { _id: "step-riddle-2", title: "More Taken, More Left", instruction: "The more you take, the more you leave behind. What are they?", order: 2, data: { answer: "footsteps", hint: "Tracks" } }
        ]
      }
    ]
  },
  {
    id: "game-world",
    title: "World Streak",
    description: "How fast can you place landmarks on the map?",
    category: categories[2],
    maps: [
      {
        _id: "map-world-1",
        name: "Capitals",
        order: 1,
        steps: [
          { _id: "step-world-1", title: "Land of Fjords", instruction: "Capital city of Norway?", order: 1, data: { answer: "oslo", hint: "Starts with O" } }
        ]
      }
    ]
  }
];

const leaderboardMonth = "2026-02";
const leaderboardTotal: LeaderboardEntry[] = [
  { id: "u1", username: "lara", level: 12, xpTotal: 18450, xpMonthly: 1230 },
  { id: "u2", username: "omid", level: 9, xpTotal: 12780, xpMonthly: 980 },
  { id: "u3", username: "sana", level: 7, xpTotal: 8210, xpMonthly: 640 }
];
const leaderboardMonthly: LeaderboardEntry[] = [
  { id: "u2", username: "omid", level: 9, xpTotal: 12780, xpMonthly: 980 },
  { id: "u1", username: "lara", level: 12, xpTotal: 18450, xpMonthly: 1230 },
  { id: "u3", username: "sana", level: 7, xpTotal: 8210, xpMonthly: 640 }
];

const conversations: DmConversation[] = [
  {
    id: "dm-omid",
    otherUser: { id: "u2", username: "omid" },
    lastMessageAt: iso(-0.4),
    lastMessageBody: "Did you try the new build?",
    lastMessageSender: "u2"
  },
  {
    id: "dm-sana",
    otherUser: { id: "u3", username: "sana" },
    lastMessageAt: iso(-0.05),
    lastMessageBody: "See you at Friday's jam!",
    lastMessageSender: "u3"
  }
];

const messagesByConversation: Record<string, DmMessage[]> = {
  "dm-omid": [
    { id: "msg-omid-1", conversationId: "dm-omid", sender: { id: "u2", username: "omid" }, recipient: { id: "u1", username: "lara" }, body: "Did you try the new build?", createdAt: iso(-0.4) },
    { id: "msg-omid-2", conversationId: "dm-omid", sender: { id: "u1", username: "lara" }, recipient: { id: "u2", username: "omid" }, body: "Yep! Mock mode is slick.", createdAt: iso(-0.35) }
  ],
  "dm-sana": [
    { id: "msg-sana-1", conversationId: "dm-sana", sender: { id: "u3", username: "sana" }, recipient: { id: "u1", username: "lara" }, body: "Puzzle drop on Friday!", createdAt: iso(-1.2) },
    { id: "msg-sana-2", conversationId: "dm-sana", sender: { id: "u3", username: "sana" }, recipient: { id: "u1", username: "lara" }, body: "See you at Friday's jam!", createdAt: iso(-0.05) }
  ]
};

const notifications: Notification[] = [
  { id: "notif-1", type: "post_like", title: "Omid liked your post", body: "How I cut bundle size by 30%", data: { postId: "post-react-native" }, readAt: null, createdAt: iso(-0.5) },
  { id: "notif-2", type: "comment_reply", title: "New reply on your comment", body: "Lara replied: Glad it helps!", data: { postId: "post-mars" }, readAt: iso(-0.2), createdAt: iso(-0.3) },
  { id: "notif-3", type: "poll", title: "Poll closing soon", body: "Where should we send the next rover?", data: { pollId: "poll-space-1" }, readAt: null, createdAt: iso(-0.1) },
  { id: "notif-4", type: "dm", title: "New message from Sana", body: "See you at Friday's jam!", data: { conversationId: "dm-sana" }, readAt: null, createdAt: iso(-0.05) }
];

const coinProducts: CoinProduct[] = [
  { id: "coins-100", coins: 100, title: "Starter Pack", price: 0.99 },
  { id: "coins-550", coins: 550, title: "Booster Pack", price: 4.99 },
  { id: "coins-1500", coins: 1500, title: "Creator Pack", price: 9.99 }
];

const transactions: CoinTransaction[] = [
  { id: "txn-1", amount: 550, type: "purchase", productId: "coins-550", description: "Booster Pack purchase", meta: { store: "mock" }, createdAt: iso(-5) },
  { id: "txn-2", amount: -120, type: "spend", description: "Entered Riddle Rush", meta: { gameId: "game-riddles" }, createdAt: iso(-2) }
];

const userStats: Record<string, UserStats> = {
  u1: {
    followersCount: 320,
    followingCount: 180,
    communitiesFollowingCount: 2,
    postsCount: 18,
    commentsCount: 54,
    gamesStartedCount: 26,
    gamesCompletedCount: 19,
    conversationsCount: 5,
    unreadNotificationsCount: 2
  }
};

export const db: MockDb = {
  users,
  publicUsers,
  categories,
  communities,
  posts,
  commentsByPost,
  pollsByCommunity,
  eventsByCommunity,
  games,
  leaderboard: { monthKey: leaderboardMonth, total: leaderboardTotal, monthly: leaderboardMonthly },
  conversations,
  messagesByConversation,
  notifications,
  coinProducts,
  transactions,
  walletBalance: 1250,
  userStats
};

export function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}
