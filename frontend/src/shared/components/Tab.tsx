import { useState } from "react";

interface Tab {
  id: string;
  title: string;
  content: React.ReactNode;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
}

export function Tabs({ tabs }: TabsProps) {
  const [activeTab, setActiveTab] = useState((tabs[0])!.id);

  return (
    <div className="w-full">
      {/* Tab headers */}
      <div className="flex space-x-2 border-b border-gray-300">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            data-tab-id={tab.id}
            onClick={() => !tab.disabled && setActiveTab(tab.id)}
            disabled={tab.disabled}
            className={`px-4 py-2 rounded-t-lg transition-all ${tab.disabled
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : activeTab === tab.id
                ? "bg-white border-x border-t border-gray-300 -mb-px font-semibold cursor-pointer"
                : "bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer"
              }`}
          >
            {tab.title}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-4 border border-gray-300 rounded-b-lg bg-white">
        {tabs.find((t) => t.id === activeTab)?.content}
      </div>
    </div>
  );
}