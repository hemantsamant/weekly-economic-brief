import React from 'react';
import { UserProfiles, UserRole } from '../types/journal';

interface RoleToolbarProps {
  activeRole: UserRole;
  profiles: UserProfiles;
  onSelectRole: (role: UserRole) => void;
}

export const RoleToolbar: React.FC<RoleToolbarProps> = ({
  activeRole,
  profiles,
  onSelectRole,
}) => {
  const roles: { id: UserRole; label: string; subtitle: string }[] = [
    { id: 'student', label: profiles.studentName || 'Student', subtitle: 'Reflections' },
    { id: 'parent1', label: profiles.parent1Name || 'Parent 1', subtitle: 'Comments' },
    { id: 'parent2', label: profiles.parent2Name || 'Parent 2', subtitle: 'Comments' },
  ];

  return (
    <div className="border-b border-stone-200 bg-stone-100/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600">
          <span className="font-semibold text-[#1C1917]">Edexcel A-Level Economics (9EC0)</span>
          <span aria-hidden="true">·</span>
          <span>{profiles.targetCourses}</span>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="text-xs font-medium text-stone-500 whitespace-nowrap shrink-0">
            Active Reader:
          </span>
          <div
            role="tablist"
            aria-label="Select active user role"
            className="inline-flex items-center rounded-lg border border-stone-200 bg-stone-200/70 p-0.5"
          >
            {roles.map((role) => {
              const isSelected = activeRole === role.id;
              return (
                <button
                  key={role.id}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => onSelectRole(role.id)}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] ${
                    isSelected
                      ? 'bg-white text-[#1E3A8A] font-semibold shadow-xs'
                      : 'text-stone-600 hover:text-[#1C1917]'
                  }`}
                >
                  {role.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
