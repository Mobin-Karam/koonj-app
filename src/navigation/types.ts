export type IntroStackParamList = {
  Intro: undefined;
};

export type NotificationsStackParamList = {
  Notifications: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ForgotUsername: undefined;
  ResetPassword: { token?: string } | undefined;
  OtpLogin: undefined;
};

export type HubStackParamList = {
  HubHome: undefined;
};

export type GamesStackParamList = {
  GamesHome: { categoryId?: string; categoryName?: string } | undefined;
  GameDetails: { gameId: string };
  GameMap: { gameId: string; mapIndex: number };
};

export type CommunityStackParamList = {
  CommunityHome: undefined;
  CommunityPage: { communityId: string };
  CommunityEvents: { communityId: string; communityName?: string };
  CommunityPolls: { communityId: string; communityName?: string };
  CreatePost: { communityId?: string; communityName?: string } | undefined;
  PostDetails: { postId: string };
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
  Wallet: undefined;
};

export type ProfileStackParamList = {
  ProfileHome: undefined;
  Players: undefined;
  PlayerProfile: { userId: string };
  Notifications: undefined;
  Messages: undefined;
  Chat: { conversationId: string; title?: string };
  AdminHome: undefined;
  AdminCategories: undefined;
  AdminGames: undefined;
};

export type AppTabsParamList = {
  ExploreTab: undefined;
  CommunityTab: undefined;
  AddTab: undefined;
  GamesTab: undefined;
  NotificationsTab: undefined;
};
