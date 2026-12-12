import React from 'react';

export type AppView = 'briefs' | 'dashboard' | 'syllabus';

interface HeaderBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenSettings: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeView,
  onSelectView,
  onOpenSettings,
}) => {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'briefs', label: 'Weekly Briefs' },
    { id: 'dashboard', label: 'Progress Dashboard' },
    { id: 'syllabus', label: 'Syllabus & UCAS' },
  ];

  return (
    <header className="border-b border-stone-200 bg-[#FBFBF9]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('briefs')}
          className="font-serif text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] cursor-pointer"
        >
          Economics Journal
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] ${
                  isActive
                    ? 'text-[#1C1917] font-semibold'
                    : 'text-stone-600 hover:text-[#1C1917]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-[#1E3A8A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[40px] rounded-md border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            Family &amp; Data
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden border-t border-stone-200 px-4 overflow-x-auto"
      >
        <div className="flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative min-h-[44px] py-2.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-[#1E3A8A] font-semibold' : 'text-stone-600'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1E3A8A]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
