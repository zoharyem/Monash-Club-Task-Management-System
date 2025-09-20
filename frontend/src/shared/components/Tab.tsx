import { useState } from "react";

interface Tab {
  id: string;
  title: string;
  content: React.ReactNode;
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
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-t-lg transition-all hover:cursor-pointer ${
              activeTab === tab.id
                ? "bg-white border-x border-t border-gray-300 -mb-px font-semibold"
                : "bg-gray-100 hover:bg-gray-200 text-gray-600"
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