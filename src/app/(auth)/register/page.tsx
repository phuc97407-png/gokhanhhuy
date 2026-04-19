export default function RegisterPage() {
  return (
    <section className="mx-auto max-w-md space-y-4 rounded-xl border bg-card p-6">
      <h1 className="text-2xl font-bold">Dang ky</h1>
      <p className="text-sm text-muted-foreground">
        Placeholder cho dang ky nguoi dung. Route group (auth) da san sang de mo
        rong.
      </p>
      <input
        className="w-full rounded-md border px-3 py-2"
        placeholder="Ho ten"
      />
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
        Tao tai khoan
      </button>
    </section>
  );
}
