import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="flex w-full max-w-sm flex-col gap-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-2 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
            Writer Linkedin Picks
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sign in
          </h1>
          <p className="text-base text-slate-600">Sign in to open your app.</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
