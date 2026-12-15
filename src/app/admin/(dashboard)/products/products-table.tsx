"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowUpDown, ExternalLink, Pencil, Search } from "lucide-react";
import { toast } from "sonner";
import { deleteProduct, setProductFlag } from "@/app/actions/admin";
import { formatPrice } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmDelete } from "@/components/admin/confirm-delete";

type Row = {
  id: string;
  name: string;
  slug: string;
  category: string;
  priceCents: number;
  image: string;
  featured: boolean;
  published: boolean;
  updatedAt: string;
};

function FlagSwitch({ row, flag }: { row: Row; flag: "featured" | "published" }) {
  const [pending, start] = useTransition();
  return (
    <Switch
      checked={row[flag]}
      disabled={pending}
      aria-label={flag === "published" ? `Show ${row.name} on website` : `Feature ${row.name} on homepage`}
      onCheckedChange={(v) =>
        start(async () => {
          await setProductFlag(row.id, flag, v);
          toast.success(flag === "published" ? (v ? "Now visible on website" : "Hidden from website") : v ? "Featured on homepage" : "Removed from homepage");
        })
      }
    />
  );
}

const sortHeader = (label: string) =>
  function Header({ column }: { column: { toggleSorting: (desc?: boolean) => void; getIsSorted: () => false | "asc" | "desc" } }) {
    return (
      <button className="inline-flex items-center gap-1" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        {label} <ArrowUpDown className="size-3" />
      </button>
    );
  };

export function ProductsTable({ data }: { data: Row[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filter, setFilter] = useState("");

  const columns = useMemo<ColumnDef<Row>[]>(
    () => [
      {
        id: "image",
        header: "",
        cell: ({ row }) => (
          <div className="relative size-12 overflow-hidden rounded-md bg-muted">
            {row.original.image && <Image src={row.original.image} alt="" fill sizes="48px" className="object-cover" />}
          </div>
        ),
      },
      {
        accessorKey: "name",
        header: sortHeader("Name"),
        cell: ({ row }) => (
          <Link href={`/admin/products/${row.original.id}`} className="font-medium hover:underline">
            {row.original.name}
          </Link>
        ),
      },
      { accessorKey: "category", header: sortHeader("Category") },
      {
        accessorKey: "priceCents",
        header: sortHeader("Price"),
        cell: ({ getValue }) => <span className="tabular-nums">{formatPrice(getValue<number>())}</span>,
      },
      { id: "published", header: "Visible", cell: ({ row }) => <FlagSwitch row={row.original} flag="published" /> },
      { id: "featured", header: "Featured", cell: ({ row }) => <FlagSwitch row={row.original} flag="featured" /> },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button asChild variant="ghost" size="icon-sm" aria-label="View on website">
              <Link href={`/product/${row.original.slug}`} target="_blank">
                <ExternalLink />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon-sm" aria-label="Edit">
              <Link href={`/admin/products/${row.original.id}`}>
                <Pencil />
              </Link>
            </Button>
            <ConfirmDelete
              title={`Delete ${row.original.name}?`}
              description="This permanently removes the product and its photos. To take it off the website temporarily, switch off Visible instead."
              onConfirm={() => deleteProduct(row.original.id)}
            />
          </div>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter: filter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: (row, _id, value: string) =>
      `${row.original.name} ${row.original.category}`.toLowerCase().includes(value.toLowerCase()),
  });

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search products…" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 bg-card pl-9" />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id} className="text-xs text-muted-foreground">
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((r) => (
                <TableRow key={r.id}>
                  {r.getVisibleCells().map((c) => (
                    <TableCell key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-12 text-center text-muted-foreground">
                  No products found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
