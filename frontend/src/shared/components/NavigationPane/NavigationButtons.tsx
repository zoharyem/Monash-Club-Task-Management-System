import type { ReactNode } from "react";

type NavigationButton = {
    label: string;
    onClick: () => void;
    icon: ReactNode;
};

export function NavigationPaneButton({label, onClick, icon }: NavigationButton) {
  return (
    <button onClick = {onClick} className = "flex flex-col items-center justify-center w-16 h-16 p-1 mb-2 text-gray-500 text-xs bg-transparent border-0 cursor-pointer hover:bg-gray-300 rounded">
      <span className="icon">{icon}</span>
      <span>{label}</span>
    </button>
  );
}