"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";
import { MotionDiv, MotionHeader, MotionLi } from "@/components/ui/motion";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/posts", label: "Posts" },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <MotionHeader
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="w-full border-b bg-background/80 backdrop-blur-md sticky top-0 z-40"
    >
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <MotionDiv
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent"
          >
            BlogPlatform
          </MotionDiv>
        </Link>
        <ul className="flex items-center gap-6">
          {links.map(({ href, label }) => (
            <MotionLi key={href} whileHover={{ y: -2 }}>
              <Link
                href={href}
                className={cn(
                  "relative hover:text-primary transition-colors",
                  pathname === href && "text-primary font-medium"
                )}
              >
                {label}
                {pathname === href && (
                  <MotionDiv
                    layoutId="navbar-underline"
                    className="absolute left-0 right-0 h-0.5 bg-primary -bottom-1"
                  />
                )}
              </Link>
            </MotionLi>
          ))}
          <MotionLi whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <ThemeToggle />
          </MotionLi>
          <MotionLi whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link href="/dashboard">
              <Button variant="default" size="sm">
                Dashboard
              </Button>
            </Link>
          </MotionLi>
        </ul>
      </nav>
    </MotionHeader>
  );
}
