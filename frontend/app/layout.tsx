import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ChatbotDrawer } from "@/components/chat/ChatbotDrawer";
import "./globals.css";

export const metadata: Metadata = {
  title: "AAVYA | Women's Endocrine & Health Intelligence",
  description:
    "AI-assisted multi-generational PCOS risk estimation, clinical symptom intelligence, and trusted specialist connectivity.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#BD737D",
          colorPrimaryForeground: "#FFF8F4",
          colorBackground: "#F8D8CE",
          colorForeground: "#352326",
          colorMutedForeground: "#79585A",
          colorNeutral: "#352326",
          colorInput: "#FFF8F4",
          colorInputForeground: "#352326",
          borderRadius: "20px",
        },
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <body className="antialiased selection:bg-[#E99196] selection:text-[#352326]">
          <ThemeProvider>
            {children}
            <ChatbotDrawer />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
