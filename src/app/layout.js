import "./globals.css";

export const metadata = {
  title: "Construction Hub",
  description: "Marketplace connecting property owners and verified builders"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main className="mx-auto min-h-screen max-w-6xl px-4 py-10 md:px-6">{children}</main>
      </body>
    </html>
  );
}
