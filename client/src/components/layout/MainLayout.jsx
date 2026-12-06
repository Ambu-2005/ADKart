import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { AiAssistantWidget } from '../ai/AiAssistantWidget.jsx';

export function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-adkart-bg text-adkart-ink">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AiAssistantWidget />
    </div>
  );
}
