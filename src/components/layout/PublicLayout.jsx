import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";


export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-16 lg:pt-18">
        <Outlet />
      </main>

    </div>
  );
}