import type { ReactNode } from "react";

type NavigationButton = {
  onClick: () => void;
  icon?: ReactNode;
  label: string;
};

export function NavigationPaneButton({label, onClick, icon }: NavigationButton) {
  return (
    <button onClick = {onClick} className = " flex flex-col items-center justify-center w-16 h-16 p-1 m-3 text-gray-500 text-xs cursor-pointer hover:bg-gray-300 rounded ">
      { icon && <span className="icon">{icon}</span> }
      <span className= "font-bold">{label}</span>
    </button>
  );
}