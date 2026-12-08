import Link from "next/link";

export default function AdminProductNotFound() {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
      <h1 className="text-xl font-bold">Product Not Found</h1>
      <p className="mt-1 text-sm text-slate-400">
        No product matches that ID.
      </p>
      <Link
        href="/admin/products"
        className="mt-4 inline-block rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950"
      >
        Back to Products
      </Link>
    </div>
  );
}
