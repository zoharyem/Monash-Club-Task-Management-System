import React from "react";
import { NavigationPane } from "../components/NavigationPane/NavigationPane";
const armsOfMonash = "/Arms_of_Monash_University.svg"

interface PageProps {
  content: React.ReactNode;
}

export function DefultPage({content}: PageProps) {
    return (
        <div className="w-full h-screen flex flex-col">
            <div className="flex flex-row items-center space-x-4 p-4 bg-blue-100 flex-shrink-0">
                <img src="/Arms_of_Monash_University.svg" alt="Arms of Monash" className="w-12 h-12 ml-2 mr-20" />
                <h1 className="text-4xl font-bold text-gray-700">CS-17 Task Manager</h1>
            </div>
            <div className="flex flex-row flex-1">
                <NavigationPane className="flex-shrink-0"/>
                <div className="flex flex-1 p-2 text-slate-900">
                    {content}
                </div>
            </div>
        </div>
    );
}