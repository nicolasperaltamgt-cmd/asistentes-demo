export default function FlowLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-dvh max-w-[480px] bg-paper shadow-[0_0_0_1px_var(--color-line)]">
      <main id="main" className="px-5 pb-10">{children}</main>
    </div>
  );
}
