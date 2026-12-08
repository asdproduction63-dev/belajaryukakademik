/** Centered card shared by the sign-up and sign-in pages. */
export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pt-8 pb-16 sm:pt-14">
      <div className="rounded-2xl p-6 border-2 border-foreground/10 sm:p-8">
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-5 text-center text-sm text-muted-foreground">{footer}</p>
    </main>
  );
}
