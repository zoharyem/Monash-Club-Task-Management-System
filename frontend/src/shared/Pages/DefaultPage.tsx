import React from "react";
import { NavigationPane } from "../components/NavigationPane/NavigationPane";

interface PageProps {
  content: React.ReactNode;
}

export function Page({content}: PageProps) {
    return (
        <div style={{ display: "flex", flexDirection: "row", height: "100vh" }}>
            <NavigationPane/>
            <div>
                {content}
            </div>
        </div>
    );
}