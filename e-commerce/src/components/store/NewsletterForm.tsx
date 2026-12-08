"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm() {
  const [email, setEmail] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed to Storefront updates!");
    setEmail("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-2 sm:flex-row">
      <label htmlFor="footer-newsletter" className="sr-only">
        Enter your email address
      </label>
      <Input
        id="footer-newsletter"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className="h-11 flex-1 rounded-sm border-white/15 bg-white/5 text-sm text-white placeholder:text-zinc-400 focus-visible:border-primary"
      />
      <Button
        type="submit"
        size="lg"
        className="h-11 rounded-sm bg-primary px-7 text-sm font-semibold text-primary-foreground hover:brightness-110"
      >
        Subscribe
      </Button>
    </form>
  );
}
