"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Calendar,
  CheckCircle,
  Home,
  PenTool,
  Settings,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home, requiresPaid: false },
  { name: "Schedule", href: "/dashboard/schedule", icon: Calendar, requiresPaid: false },
  { name: "Habits", href: "/dashboard/habits", icon: CheckCircle, requiresPaid: true },
  { name: "Books", href: "/dashboard/books", icon: BookOpen, requiresPaid: true },
  { name: "Narration", href: "/dashboard/narration", icon: Sparkles, requiresPaid: true },
  { name: "Copywork", href: "/dashboard/copywork", icon: PenTool, requiresPaid: true },
  { name: "Settings", href: "/dashboard/settings", icon: Settings, requiresPaid: false },
];

export function Sidebar({ isPaid }: { isPaid: boolean }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-background border-r transform transition-transform duration-200 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-2 px-6 py-4 border-b">
            <BookOpen className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">CM Planner</span>
          </div>

          <nav className="flex-1 px-4 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const isLocked = item.requiresPaid && !isPaid;

              return (
                <Link
                  key={item.name}
                  href={isLocked ? "/dashboard/settings" : item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    isLocked && "opacity-50"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                  {isLocked && (
                    <span className="ml-auto text-xs bg-muted px-1.5 py-0.5 rounded">
                      Pro
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {!isPaid && (
            <div className="p-4 border-t">
              <div className="bg-primary/10 rounded-lg p-4">
                <p className="text-sm font-medium mb-2">Upgrade to Pro</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Unlock all features including AI narration and copywork.
                </p>
                <Link href="/dashboard/settings">
                  <Button size="sm" className="w-full">
                    Upgrade Now
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
