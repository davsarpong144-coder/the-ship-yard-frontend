import React from "react";
import ReactDOM from "react-dom/client";
import { ClerkProvider } from "@clerk/react";
import App from "./App.jsx";
import "./index.css";

const pubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {pubKey ? (
      <ClerkProvider publishableKey={pubKey} afterSignOutUrl="/">
        <App />
      </ClerkProvider>
    ) : (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md bg-white border border-slate-200 rounded-3xl p-6 text-xs space-y-3">
          <h2 className="text-base font-extrabold text-slate-900">Clerk Publishable Key Needed</h2>
          <p className="text-slate-600">Add <code>VITE_CLERK_PUBLISHABLE_KEY=pk_test_...</code> to <code>.env</code> and rebuild.</p>
        </div>
      </div>
    )}
  </React.StrictMode>
);
