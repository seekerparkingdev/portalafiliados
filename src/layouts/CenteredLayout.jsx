/** Centra el contenido en pantallas públicas. @param {{ children: import('react').ReactNode }} props */
export function CenteredLayout({ children }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 py-8">{children}</main>
  )
}
