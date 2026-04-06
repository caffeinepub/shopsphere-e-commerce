import { Outlet } from "@tanstack/react-router";
import React from "react";
import ToastContainer from "../shop/ToastContainer";
import Footer from "./Footer";
import Navbar from "./Navbar";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <ToastContainer />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
