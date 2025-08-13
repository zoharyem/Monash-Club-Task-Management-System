import type { ReactNode } from "react";
import './NavigationPane.css';

type NavigationButton = {
    label: string;
    onClick: () => void;
    icon: ReactNode;
};

export function NavigationPaneButton({label, onClick, icon }: NavigationButton) {
  return (
    <button onClick = {onClick} className = "navigationButton">
      <span className="icon">{icon}</span>
      <span>{label}</span>
    </button>
  );
}