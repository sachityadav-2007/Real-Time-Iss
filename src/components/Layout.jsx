import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Sun, Moon, Rocket, Newspaper, MessageSquare, Map as MapIcon } from 'lucide-react';

const Layout = ({ children }) => {
  const { isDarkMode, setIsDarkMode } = useAppContext();

  return (
    <div className="min-h-screen transition-colors duration-300">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2 font-bold text-xl">
            <div className="bg-primary p-1.5 rounded-lg text-primary-foreground">
              <Rocket className="w-6 h-6" />
            </div>
            <span className="bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
              OrbitWatch
            </span>
          </div>

          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <a href="#iss" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <MapIcon className="w-4 h-4" /> ISS Tracker
              </a>
              <a href="#news" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <Newspaper className="w-4 h-4" /> News
              </a>
            </nav>

            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-muted transition-colors"
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto py-8 px-4">
        {children}
      </main>

      <footer className="border-t py-6 md:py-0">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row px-4">
          <p className="text-sm text-muted-foreground">
            © 2024 OrbitWatch. All data from Open-Notify and NewsAPI.
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            Built with React & Tailwind
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
