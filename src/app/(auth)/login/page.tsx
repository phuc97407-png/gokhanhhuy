export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md space-y-4 rounded-xl border bg-card p-6">
      <h1 className="text-2xl font-bold">Dang nhap</h1>
      <p className="text-sm text-muted-foreground">
        Placeholder cho auth route group. Ban co the tich hop NextAuth/Clerk o
        buoc tiep theo.
      </p>
      <input
        className="w-full rounded-md border px-3 py-2"
        placeholder="Email"
      />
      <input
        className="w-full rounded-md border px-3 py-2"
        type="password"
        placeholder="Mat khau"
      />
      <button
        type="button"
        className="w-full rounded-md bg-primary py-2 text-primary-foreground"
      >
        Dang nhap
      </button>
    </section>
  );
}
