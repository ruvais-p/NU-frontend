export const metadata = { title: "Nu App" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="/assets/global.css" /></head>
      <body>{children}</body>
    </html>
  );
}
