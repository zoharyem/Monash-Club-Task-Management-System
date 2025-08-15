import React from "react";
import { NavigationPane } from "../components/NavigationPane/NavigationPane";
import armsOfMonash from "../../../Arms_of_Monash_University.svg"

interface PageProps {
  content: React.ReactNode;
}

export function Page({content}: PageProps) {
    return (
        <div>
            <div className="flex flex-row items-center space-x-4 p-5 bg-blue-100">
                <img src={armsOfMonash} alt="" className="w-12 h-12 mr-20" />
                <h1 className="text-4xl font-bold text-gray-700 ">CS-17 Task Manager</h1>
            </div>
            <div style={{ display: "flex", flexDirection: "row", height: "100vh" }}>
                <NavigationPane/>
                <div>
                    {content}
                </div>
            </div>
        </div>
    );
}