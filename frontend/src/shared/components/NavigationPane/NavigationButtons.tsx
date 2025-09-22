import type { ReactNode } from "react";

type NavigationButton = {
  onClick: () => void;
  icon?: ReactNode;
  label: string;
};

export function NavigationPaneButton({ label, onClick, icon }: NavigationButton) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center w-16 h-16 p-1 m-2 text-gray-600 text-xs cursor-pointer hover:bg-white hover:text-gray-900 hover:shadow-sm rounded-lg border border-transparent hover:border-gray-200 transition-all duration-200 group"
    >
      {icon && <span className="icon mb-1 group-hover:scale-110 transition-transform duration-200">{icon}</span>}
      <span className="font-semibold text-center leading-tight">{label}</span>
    </button>
  );
}