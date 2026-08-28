import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/context";
import AuthHeader from "@/components/revenue-agent/auth-header";
import ChatAssistant from "@/components/revenue-agent/chat";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Revenue Agent — Find your best online income stream",
  description: "AI-powered research agent that matches your skills and goals to proven online revenue opportunities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <AuthHeader />
          {children}
          <ChatAssistant />
        </AuthProvider>
        <script dangerouslySetInnerHTML={{ __html: `(function(){var b='https://platform.programai.co',i='766b67f6-d5e6-461e-a376-df9e8a62453b',s=function(){fetch(b+'/api/analytics/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({repoId:i,path:location.pathname,referrer:document.referrer})}).catch(function(){});try{window.parent.postMessage({type:'adorable-preview-ready',repoId:i},'*')}catch(e){}};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',s):s();var p=history.pushState;history.pushState=function(){var r=p.apply(this,arguments);setTimeout(s,0);return r;}})();` }} />
      </body>
    </html>
  );
}