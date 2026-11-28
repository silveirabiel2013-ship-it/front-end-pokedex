import './globals.css';

export const metadata = {
  title: 'Pokédex | TCC',
  description: 'Pokédex desenvolvida com Next.js, Node.js, Drizzle ORM e Neon DB',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="antialiased bg-gray-100 text-gray-800">
        {children}
      </body>
    </html>
  );
}