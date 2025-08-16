import React from "react";
import { NavigationPane } from "../components/NavigationPane/NavigationPane";
import armsOfMonash from "../../../Arms_of_Monash_University.svg"

interface PageProps {
  content: React.ReactNode;
}

export function Page({content}: PageProps) {
    return (
        <div className="flex flex-col h-screen w-screen overflow-hidden">
            <div className="flex flex-row items-center space-x-4 p-5 bg-blue-100 flex-shrink-0">
                <img src={armsOfMonash} alt="" className="w-12 h-12 mr-20" />
                <h1 className="text-4xl font-bold text-gray-700">CS-17 Task Manager</h1>
            </div>
            <div className="flex flex-row flex-1 overflow-hidden">
                <NavigationPane className="flex-shrink-0"/>
                <div className="flex-1 overflow-auto p-4">
                    {content}
                </div>
            </div>
        </div>
    );
}