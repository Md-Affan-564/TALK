import { useLogout } from "../hooks/useLogout";

function Logout({ setLogout }) {
  const { isPending, error, handleLogout } = useLogout();

  async function logoutHandler() {
    try {
      await handleLogout();
      setLogout(false);
    } catch (err) {
      console.log(err.message);
    }
  }
  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#1c1c18]/25 p-4 backdrop-blur-[3px]"
      onClick={() => !isPending && setLogout(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-2xl border border-white/70 bg-[#fdf9f3]/85 p-6 shadow-[0_12px_45px_rgba(28,28,24,0.16)] backdrop-blur-xl"
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-terracotta-soft text-accent-text">
          <span className="text-xl">↗</span>
        </div>

        <h2
          id="logout-title"
          className="font-headline text-headline-sm text-on-surface"
        >
          Sign out?
        </h2>

        <p className="mt-2 font-body text-body-sm text-on-surface-variant">
          Are you sure you want to log out of your TALK account?
        </p>
        {error && (
          <p className="mt-3 font-body text-body-sm text-error">
            {error.message}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => setLogout(false)}
            className="rounded-full px-4 py-2 font-label text-label-md text-on-surface-variant hover:bg-surface-container disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={logoutHandler}
            className="rounded-full bg-accent px-5 py-2 font-label text-label-md text-white hover:bg-accent-text disabled:opacity-50"
          >
            {isPending ? "Signing out..." : "Logout"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Logout;
