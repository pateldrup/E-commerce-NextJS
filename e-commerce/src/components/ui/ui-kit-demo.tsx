"use client";

import { useState } from "react";
import { Package, ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { PriceTag } from "@/components/ui/price-tag";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { RatingStars } from "@/components/ui/rating-stars";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ORDER_STATUSES } from "@/lib/order-status";

export function UiKitDemo() {
  const [qty, setQty] = useState(2);
  const [category, setCategory] = useState("electronics");

  return (
    <Container className="space-y-12 py-12 md:py-16">
      <PageHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "UI Kit" },
        ]}
        title="Storefront Design System"
        description="Reusable shadcn/ui + custom e-commerce primitives (temporary /ui-kit demo page)."
        actions={
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button onClick={() => toast.success("Design system ready!")}>
              <Sparkles className="h-4 w-4" />
              Test Success Toast
            </Button>
            <Button
              variant="destructive"
              onClick={() => toast.error("Sample validation error toast")}
            >
              Test Error Toast
            </Button>
          </div>
        }
      />

      {/* Buttons & Badges */}
      <section className="space-y-4">
        <SectionHeading eyebrow="Primitives" title="Buttons, Badges & Order Statuses" />
        <Card>
          <CardContent className="space-y-6 pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="link">Link</Button>
              <Button size="sm">Small</Button>
              <Button size="lg">Large</Button>
              <Button size="icon" aria-label="Cart icon button">
                <ShoppingBag />
              </Button>
            </div>

            <Separator />

            <div className="flex flex-wrap items-center gap-2">
              <Badge>Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="destructive">Destructive</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ORDER_STATUSES.map((status) => (
                <StatusBadge key={status} status={status} />
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* E-commerce Widgets */}
      <section className="space-y-4">
        <SectionHeading eyebrow="Commerce" title="Price, Rating, Stepper, Avatar & Spinner" />
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Commerce Controls</CardTitle>
              <CardDescription>Pricing, stars, quantity stepper, and loaders.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <PriceTag price={54999} originalPrice={64999} size="lg" />
              <PriceTag price={2499} size="sm" />
              <RatingStars rating={4.5} count={128} size="md" />
              <div className="flex items-center gap-4">
                <QuantityStepper value={qty} max={10} onChange={setQty} />
                <Spinner />
              </div>
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src="/images/logo.svg" alt="Storefront" />
                  <AvatarFallback>SF</AvatarFallback>
                </Avatar>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm">
                      Hover for Tooltip
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Cash on Delivery available</TooltipContent>
                </Tooltip>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Form Inputs</CardTitle>
              <CardDescription>Label, Input, Select, and Textarea.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="ui-kit-email">Email</Label>
                <Input id="ui-kit-email" type="email" placeholder="you@example.com" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ui-kit-cat">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="ui-kit-cat">
                    <SelectValue placeholder="Choose category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="electronics">Electronics</SelectItem>
                    <SelectItem value="fashion">Fashion</SelectItem>
                    <SelectItem value="home">Home &amp; Kitchen</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ui-kit-notes">Delivery Notes</Label>
                <Textarea id="ui-kit-notes" placeholder="Leave at reception..." />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Overlays & Tabs */}
      <section className="space-y-4">
        <SectionHeading eyebrow="Overlays & Navigation" title="Dialog, Sheet, Dropdown, Tabs & Pagination" />
        <Card>
          <CardContent className="space-y-6 pt-6">
            <div className="flex flex-wrap gap-3">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Open Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Confirm Action</DialogTitle>
                    <DialogDescription>
                      Accessible Radix Dialog with backdrop blur and focus trapping.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button>Confirm</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">Open Sheet Drawer</Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <SheetHeader>
                    <SheetTitle>Slide-over Drawer</SheetTitle>
                    <SheetDescription>
                      Used for mobile menus, filter drawers, or quick cart previews.
                    </SheetDescription>
                  </SheetHeader>
                </SheetContent>
              </Sheet>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">Open Dropdown Menu</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>My Orders</DropdownMenuItem>
                  <DropdownMenuItem>Wishlist</DropdownMenuItem>
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <Tabs defaultValue="specs">
              <TabsList>
                <TabsTrigger value="specs">Specifications</TabsTrigger>
                <TabsTrigger value="shipping">Shipping</TabsTrigger>
                <TabsTrigger value="returns">Returns</TabsTrigger>
              </TabsList>
              <TabsContent value="specs" className="text-sm text-muted-foreground">
                Built with CSS variables, Plus Jakarta Sans display headings, and Inter body text.
              </TabsContent>
              <TabsContent value="shipping" className="text-sm text-muted-foreground">
                Free shipping on orders ₹999 and above.
              </TabsContent>
              <TabsContent value="returns" className="text-sm text-muted-foreground">
                7-day return window from delivery date.
              </TabsContent>
            </Tabs>

            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="/ui-kit" />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="/ui-kit" isActive>
                    1
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="/ui-kit">2</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href="/ui-kit" />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardContent>
        </Card>
      </section>

      {/* Table, Skeleton & EmptyState */}
      <section className="space-y-4">
        <SectionHeading eyebrow="Data & Feedback" title="Table, Skeleton & EmptyState" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Sample Table</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-mono font-semibold">ORD-20261206-A1B2C3</TableCell>
                    <TableCell>
                      <StatusBadge status="DELIVERED" />
                    </TableCell>
                    <TableCell className="text-right font-semibold">₹54,999</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-mono font-semibold">ORD-20261206-D4E5F6</TableCell>
                    <TableCell>
                      <StatusBadge status="PENDING" />
                    </TableCell>
                    <TableCell className="text-right font-semibold">₹6,999</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
            <CardFooter className="gap-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-5 w-20" />
            </CardFooter>
          </Card>

          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title="No items match your search"
            description="Try adjusting your filters or explore our featured collections."
            actionHref="/products"
            actionLabel="Browse Products"
          />
        </div>
      </section>
    </Container>
  );
}
