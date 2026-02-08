export type Lang = "en" | "fa";

export const translations: Record<Lang, Record<string, any>> = {
  en: {
    common: {
      appName: "Nextera",
      loading: "Loading...",
      save: "Save",
      cancel: "Cancel",
      retry: "Retry",
      search: "Search",
      new: "New",
      loadMore: "Load more",
      follow: "Follow",
      following: "Following",
      unfollow: "Unfollow"
    },
    tabs: {
      hub: "Hub",
      home: "Home",
      games: "Games",
      community: "Community",
      settings: "Settings",
      profile: "Profile",
      notifications: "Notifications"
    },
    intro: {
      subtitle: "Game Platform",
      next: "Next",
      getStarted: "Get Started",
      slides: {
        s1Title: "Welcome to Nextera",
        s1Body: "Pick a category in the Hub, discover games, and play step-by-step maps.",
        s2Title: "Progress With Steps",
        s2Body: "Each game includes maps and steps. Steps unlock as you complete the previous ones.",
        s3Title: "Join the Community",
        s3Body: "Create posts, comment, reply, and see updates in real time."
      },
      language: "Language",
      english: "English",
      persian: "Persian"
    },
    auth: {
      login: {
        title: "Welcome back",
        subtitle: "Login to continue",
        identifierLabel: "Email or Username",
        passwordLabel: "Password",
        signIn: "Sign In",
        signingIn: "Signing in…",
        forgotPassword: "Forgot Password?",
        forgotUsername: "Forgot Username?",
        useOtp: "Sign in with OTP",
        continueWithGoogle: "Continue with Google",
        noAccount: "No account?",
        createOne: "Create one"
      },
      register: {
        title: "Create your account",
        subtitle: "Join the platform in seconds",
        email: "Email",
        username: "Username",
        password: "Password",
        createAccount: "Create Account",
        creating: "Creating…",
        haveAccount: "Already have an account?",
        login: "Login"
      },
      forgotPassword: {
        title: "Reset your password",
        subtitle: "Enter your email or username and we’ll send a reset link if an account exists.",
        send: "Send Reset Link",
        sending: "Sending…",
        done: "If the account exists, a reset link has been sent to the email on file.",
        backToLogin: "Back to Login",
        forgotUsername: "Forgot Username?"
      },
      forgotUsername: {
        title: "Find your username",
        subtitle: "Enter your email and we’ll send your username if an account exists.",
        send: "Send Username",
        sending: "Sending…",
        done: "If the account exists, your username has been sent to your email.",
        backToLogin: "Back to Login",
        resetPassword: "Reset Password"
      },
      resetPassword: {
        title: "Set a new password",
        subtitle: "Enter your new password to finish resetting your account.",
        tokenLabel: "Reset Token",
        newPasswordLabel: "New Password",
        confirmPasswordLabel: "Confirm Password",
        mismatch: "Passwords do not match",
        reset: "Reset Password",
        saving: "Saving…",
        done: "Password updated. You can log in now.",
        backToLogin: "Back to Login"
      },
      otp: {
        title: "Login with OTP",
        subtitle: "Enter your phone number to get a voice code.",
        subtitleVerify: "Enter the code you received. First-time users can add email/username.",
        phoneLabel: "Phone number",
        codeLabel: "OTP code",
        emailOptional: "Email (optional for first login)",
        usernameOptional: "Username (optional for first login)",
        requestCode: "Request code",
        requesting: "Requesting…",
        verifyCode: "Verify & Login",
        verifying: "Verifying…",
        expiresIn: "Code expires in {{seconds}}s"
      }
    },
    settings: {
      title: "Settings",
      theme: "Theme",
      light: "Light",
      dark: "Dark",
      system: "System",
      language: "Language",
      privacy: "Privacy",
      connection: "Connection",
      showOnlineStatus: "Show Online Status",
      showOnlineStatusHint: "Let other players see when you're online",
      allowFriendRequests: "Allow Friend Requests",
      allowFriendRequestsHint: "Players can send you friend requests",
      allowMessages: "Allow Messages",
      allowMessagesHint: "Players can message you",
      loginToSave: "Login to save settings to your profile.",
      wallet: "Wallet & Coins",
      saveSettings: "Save Settings",
      saving: "Saving…"
    },
    wallet: {
      title: "Wallet",
      balance: "Balance",
      refresh: "Refresh",
      products: "Coin packs",
      getPayload: "Get payload",
      payload: "Payload",
      purchaseToken: "Purchase token",
      verifyPurchase: "Verify purchase",
      verifying: "Verifying…",
      spend: "Spend coins",
      amount: "Amount",
      itemId: "Item (optional)",
      consumable: "Consumable",
      nonConsumable: "Non-consumable",
      spending: "Spending…",
      transactions: "Transactions",
      noTransactions: "No transactions yet."
    },
    hub: {
      categories: "Categories",
      playEarnXp: "Play and earn XP",
      playEarnXpBody: "Login to save progress, earn XP, and appear on the leaderboard.",
      topPlayers: "Top Players",
      total: "Total",
      monthly: "Monthly",
      month: "Month",
      noPlayers: "No players yet.",
      noCategories: "No categories yet",
      adminTipCategories: "If you're an admin: Profile - Admin Panel - Categories."
    },
    games: {
      chooseHub: "Choose a hub",
      searchHubs: "Search hubs...",
      all: "All",
      showingAll: "Showing games from all hubs.",
      showingIn: "Showing games in {{hub}}",
      noGames: "No games found",
      adminTipGames: "If you're an admin: Profile → Admin Panel → Games."
    },
    community: {
      title: "Community",
      subtitle: "Find groups, follow them, and read updates.",
      searchPlaceholder: "Search communities...",
      available: "Available Communities",
      noCommunities: "No communities yet",
      noCommunitiesAdmin: "Create the first community above.",
      noCommunitiesUser: "Ask an admin to create a community.",
      loginToFollow: "Login to follow communities."
    },
    profile: {
      title: "Profile",
      loginToView: "Login to see your profile.",
      progress: "Progress",
      refresh: "Refresh Profile",
      refreshing: "Refreshing…",
      players: "Players",
      notifications: "Notifications",
      messages: "Messages",
      adminPanel: "Admin Panel",
      logout: "Logout",
      settingsSnapshot: "Settings Snapshot"
    }
  },
  fa: {
    common: {
      appName: "نکسترا",
      loading: "در حال بارگذاری...",
      save: "ذخیره",
      cancel: "انصراف",
      retry: "تلاش دوباره",
      search: "جستجو",
      new: "جدید",
      loadMore: "موارد بیشتر",
      follow: "دنبال کردن",
      following: "دنبال می‌کنید",
      unfollow: "لغو دنبال"
    },
    tabs: {
      hub: "هاب",
      home: "خانه",
      games: "بازی‌ها",
      community: "انجمن",
      settings: "تنظیمات",
      profile: "پروفایل",
      notifications: "اعلان‌ها"
    },
    intro: {
      subtitle: "پلتفرم بازی",
      next: "بعدی",
      getStarted: "شروع",
      slides: {
        s1Title: "به نکسترا خوش آمدید",
        s1Body: "در هاب دسته‌بندی انتخاب کنید، بازی‌ها را پیدا کنید و مرحله‌به‌مرحله بازی کنید.",
        s2Title: "پیشرفت با مراحل",
        s2Body: "هر بازی نقشه و مرحله دارد. مراحل با حل مرحله قبل باز می‌شوند.",
        s3Title: "به انجمن بپیوندید",
        s3Body: "پست بسازید، کامنت بگذارید، پاسخ دهید و آپدیت‌ها را زنده ببینید."
      },
      language: "زبان",
      english: "English",
      persian: "فارسی"
    },
    auth: {
      login: {
        title: "خوش آمدید",
        subtitle: "برای ادامه وارد شوید",
        identifierLabel: "ایمیل یا نام کاربری",
        passwordLabel: "رمز عبور",
        signIn: "ورود",
        signingIn: "در حال ورود…",
        forgotPassword: "فراموشی رمز؟",
        forgotUsername: "فراموشی نام کاربری؟",
        useOtp: "ورود با کد تلفنی",
        continueWithGoogle: "ادامه با گوگل",
        noAccount: "حساب ندارید؟",
        createOne: "ثبت‌نام"
      },
      register: {
        title: "ایجاد حساب",
        subtitle: "در چند ثانیه عضو شوید",
        email: "ایمیل",
        username: "نام کاربری",
        password: "رمز عبور",
        createAccount: "ایجاد حساب",
        creating: "در حال ایجاد…",
        haveAccount: "قبلاً حساب دارید؟",
        login: "ورود"
      },
      forgotPassword: {
        title: "بازیابی رمز عبور",
        subtitle: "ایمیل یا نام کاربری را وارد کنید تا در صورت وجود حساب، لینک بازیابی ارسال شود.",
        send: "ارسال لینک",
        sending: "در حال ارسال…",
        done: "اگر حساب وجود داشته باشد، لینک بازیابی به ایمیل شما ارسال شد.",
        backToLogin: "بازگشت به ورود",
        forgotUsername: "فراموشی نام کاربری؟"
      },
      forgotUsername: {
        title: "یافتن نام کاربری",
        subtitle: "ایمیل را وارد کنید تا در صورت وجود حساب، نام کاربری ارسال شود.",
        send: "ارسال نام کاربری",
        sending: "در حال ارسال…",
        done: "اگر حساب وجود داشته باشد، نام کاربری به ایمیل شما ارسال شد.",
        backToLogin: "بازگشت به ورود",
        resetPassword: "بازیابی رمز"
      },
      resetPassword: {
        title: "تنظیم رمز جدید",
        subtitle: "رمز جدید را وارد کنید تا بازیابی کامل شود.",
        tokenLabel: "توکن بازیابی",
        newPasswordLabel: "رمز جدید",
        confirmPasswordLabel: "تکرار رمز",
        mismatch: "رمزها یکسان نیستند",
        reset: "تغییر رمز",
        saving: "در حال ذخیره…",
        done: "رمز تغییر کرد. اکنون می‌توانید وارد شوید.",
        backToLogin: "بازگشت به ورود"
      },
      otp: {
        title: "ورود با کد تلفنی",
        subtitle: "شماره تلفن را وارد کنید تا کد صوتی دریافت کنید.",
        subtitleVerify: "کد دریافتی را وارد کنید. برای اولین ورود ایمیل/نام کاربری را اضافه کنید.",
        phoneLabel: "شماره تلفن",
        codeLabel: "کد OTP",
        emailOptional: "ایمیل (اختیاری)",
        usernameOptional: "نام کاربری (اختیاری)",
        requestCode: "درخواست کد",
        requesting: "در حال ارسال…",
        verifyCode: "تأیید و ورود",
        verifying: "در حال تأیید…",
        expiresIn: "کد تا {{seconds}} ثانیه معتبر است"
      }
    },
    settings: {
      title: "تنظیمات",
      theme: "تم",
      light: "روشن",
      dark: "تیره",
      system: "سیستم",
      language: "زبان",
      privacy: "حریم خصوصی",
      connection: "ارتباطات",
      showOnlineStatus: "نمایش وضعیت آنلاین",
      showOnlineStatusHint: "بازیکنان بتوانند وضعیت آنلاین شما را ببینند",
      allowFriendRequests: "درخواست دوستی",
      allowFriendRequestsHint: "بازیکنان بتوانند درخواست دوستی بفرستند",
      allowMessages: "پیام‌ها",
      allowMessagesHint: "بازیکنان بتوانند پیام بدهند",
      loginToSave: "برای ذخیره تنظیمات وارد شوید.",
      wallet: "کیف پول و سکه",
      saveSettings: "ذخیره تنظیمات",
      saving: "در حال ذخیره…"
    },
    wallet: {
      title: "کیف پول",
      balance: "موجودی",
      refresh: "بروزرسانی",
      products: "بسته‌های سکه",
      getPayload: "دریافت payload",
      payload: "Payload",
      purchaseToken: "توکن خرید",
      verifyPurchase: "تأیید خرید",
      verifying: "در حال تأیید…",
      spend: "خرج کردن سکه",
      amount: "مبلغ",
      itemId: "آیتم (اختیاری)",
      consumable: "مصرفی",
      nonConsumable: "غیرمصرفی",
      spending: "در حال خرج…",
      transactions: "تراکنش‌ها",
      noTransactions: "تراکنشی نیست."
    },
    hub: {
      categories: "دسته‌بندی‌ها",
      playEarnXp: "با بازی XP بگیر",
      playEarnXpBody: "وارد شوید تا پیشرفت ذخیره شود و در جدول بهترین‌ها دیده شوید.",
      topPlayers: "بهترین بازیکنان",
      total: "کل",
      monthly: "ماهانه",
      month: "ماه",
      noPlayers: "هنوز بازیکنی نیست.",
      noCategories: "هنوز دسته‌ای نیست",
      adminTipCategories: "اگر ادمین هستید: پروفایل - پنل ادمین - دسته‌ها"
    },
    games: {
      chooseHub: "انتخاب هاب",
      searchHubs: "جستجوی هاب...",
      all: "همه",
      showingAll: "نمایش بازی‌های همه هاب‌ها.",
      showingIn: "نمایش بازی‌های {{hub}}",
      noGames: "بازی‌ای پیدا نشد",
      adminTipGames: "اگر ادمین هستید: پروفایل → پنل ادمین → بازی‌ها"
    },
    community: {
      title: "انجمن",
      subtitle: "گروه‌ها را پیدا کنید، دنبال کنید و آپدیت‌ها را ببینید.",
      searchPlaceholder: "جستجوی انجمن‌ها...",
      available: "انجمن‌های موجود",
      noCommunities: "هنوز انجمنی نیست",
      noCommunitiesAdmin: "اولین انجمن را بسازید.",
      noCommunitiesUser: "از ادمین بخواهید انجمن بسازد.",
      loginToFollow: "برای دنبال کردن وارد شوید."
    },
    profile: {
      title: "پروفایل",
      loginToView: "برای دیدن پروفایل وارد شوید.",
      progress: "پیشرفت",
      refresh: "به‌روزرسانی پروفایل",
      refreshing: "در حال به‌روزرسانی…",
      players: "بازیکنان",
      notifications: "اعلان‌ها",
      messages: "پیام‌ها",
      adminPanel: "پنل ادمین",
      logout: "خروج",
      settingsSnapshot: "خلاصه تنظیمات"
    }
  }
};

function getPath(obj: any, path: string): unknown {
  const parts = path.split(".");
  let cur = obj;
  for (const p of parts) {
    if (!cur || typeof cur !== "object" || !(p in cur)) return undefined;
    cur = cur[p];
  }
  return cur;
}

export function t(lang: Lang, key: string, params?: Record<string, string | number>) {
  const raw = (getPath(translations[lang], key) ?? getPath(translations.en, key) ?? key) as unknown;
  const str = typeof raw === "string" ? raw : key;
  if (!params) return str;
  return str.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_m, name) => {
    const v = params[name];
    return v === undefined || v === null ? "" : String(v);
  });
}
