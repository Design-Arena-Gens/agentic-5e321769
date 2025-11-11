import './globals.css';

export const metadata = {
  title: 'Expense Dashboard',
  description: 'Minimalistic personal expense tracker'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
