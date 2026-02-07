type Props = {
  user: any;
};

const Header = ({ user }: Props) => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
          <span className="text-sm text-slate-300">Auto-scraping enabled</span>
        </div>
        <div className="flex items-center gap-3">
          <a href="/dashboard" className="text-sm text-slate-200 hover:text-white">
            Dashboard
          </a>
          {user ? (
            <div className="flex items-center gap-2 text-sm text-slate-200">
              <span className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-xs">
                {user.name?.[0] || "U"}
              </span>
              {user.email}
            </div>
          ) : (
            <a
              href="http://localhost:5000/api/auth/google"
              className="rounded-lg border border-slate-700 px-3 py-1 text-sm text-slate-200 hover:border-sky-500 hover:text-white"
            >
              Sign in with Google
            </a>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
