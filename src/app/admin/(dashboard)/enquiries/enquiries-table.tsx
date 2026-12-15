"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
} from "@tanstack/react-table";
import { Archive, Mail, MessageCircle, Phone, Undo2 } from "lucide-react";
import { toast } from "sonner";
import type { EnquiryStatus } from "@prisma/client";
import { deleteEnquiry, setEnquiryStatus } from "@/app/actions/admin";
import { telLink, whatsappLink } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDelete } from "@/components/admin/confirm-delete";

type Row = {
  id: string;
  name: string;
  email: string;
  phone: string;
  preferredContact: string;
  message: string;
  productName: string;
  productSlug: string;
  status: EnquiryStatus;
  createdAt: string;
};

const date = (iso: string) =>
  new Date(iso).toLocaleString("en-AU", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const STATUS: Record<EnquiryStatus, { label: string; className: string }> = {
  NEW: { label: "New", className: "bg-coral text-ink" },
  READ: { label: "Read", className: "bg-muted text-foreground" },
  ARCHIVED: { label: "Archived", className: "bg-transparent text-muted-foreground border" },
};

export function EnquiriesTable({ data, storeName }: { data: Row[]; storeName: string }) {
  const router = useRouter();
  const [filters, setFilters] = useState<ColumnFiltersState>([{ id: "status", value: "inbox" }]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [, start] = useTransition();
  const open = data.find((d) => d.id === openId) ?? null;

  function setStatus(id: string, status: EnquiryStatus, quiet = false) {
    start(async () => {
      await setEnquiryStatus(id, status);
      if (!quiet) toast.success(status === "ARCHIVED" ? "Archived" : "Moved to inbox");
      router.refresh();
    });
  }

  function view(row: Row) {
    setOpenId(row.id);
    if (row.status === "NEW") setStatus(row.id, "READ", true);
  }

  const columns = useMemo<ColumnDef<Row>[]>(
    () => [
      {
        accessorKey: "status",
        header: "",
        filterFn: (row, _id, value: string) => (value === "inbox" ? row.original.status !== "ARCHIVED" : row.original.status === "ARCHIVED"),
        cell: ({ row }) => <Badge className={STATUS[row.original.status].className}>{STATUS[row.original.status].label}</Badge>,
      },
      {
        accessorKey: "name",
        header: "From",
        cell: ({ row }) => (
          <div className="min-w-40">
            <p className={row.original.status === "NEW" ? "font-semibold" : "font-medium"}>{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.email}</p>
          </div>
        ),
      },
      {
        accessorKey: "message",
        header: "Enquiry",
        cell: ({ row }) => (
          <div className="max-w-md">
            {row.original.productName && <p className="text-xs font-medium">{row.original.productName}</p>}
            <p className="line-clamp-1 text-sm text-muted-foreground">{row.original.message}</p>
          </div>
        ),
      },
      { accessorKey: "createdAt", header: "Received", cell: ({ getValue }) => <span className="text-xs whitespace-nowrap">{date(getValue<string>())}</span> },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    state: { columnFilters: filters },
    onColumnFiltersChange: setFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const tab = (filters.find((f) => f.id === "status")?.value as string) ?? "inbox";

  return (
    <div className="space-y-4">
      <Tabs value={tab} onValueChange={(v) => setFilters([{ id: "status", value: v }])}>
        <TabsList>
          <TabsTrigger value="inbox">Inbox ({data.filter((d) => d.status !== "ARCHIVED").length})</TabsTrigger>
          <TabsTrigger value="archived">Archived ({data.filter((d) => d.status === "ARCHIVED").length})</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id} className="text-xs text-muted-foreground">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((r) => (
                <TableRow key={r.id} className="cursor-pointer" onClick={() => view(r.original)}>
                  {r.getVisibleCells().map((c) => (
                    <TableCell key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-12 text-center text-muted-foreground">
                  Nothing here.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="sm:max-w-lg">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="font-sans text-lg">{open.name}</DialogTitle>
                <DialogDescription>
                  {date(open.createdAt)} · prefers {open.preferredContact}
                </DialogDescription>
              </DialogHeader>
              {open.productName && (
                <p className="rounded-lg bg-muted px-3 py-2 text-sm">
                  About:{" "}
                  {open.productSlug ? (
                    <Link href={`/product/${open.productSlug}`} target="_blank" className="font-medium underline">
                      {open.productName}
                    </Link>
                  ) : (
                    <span className="font-medium">{open.productName}</span>
                  )}
                </p>
              )}
              <p className="text-sm whitespace-pre-wrap">{open.message}</p>
              <div className="flex flex-wrap gap-2 border-t pt-4">
                <Button asChild size="sm" className="font-semibold">
                  <a href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: your enquiry with ${storeName}`)}`}>
                    <Mail /> Email
                  </a>
                </Button>
                {open.phone && (
                  <>
                    <Button asChild size="sm" variant="outline">
                      <a href={telLink(open.phone)}>
                        <Phone /> Call
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <a href={whatsappLink(open.phone, `Hi ${open.name}, thanks for your enquiry with ${storeName}.`)} target="_blank" rel="noopener noreferrer">
                        <MessageCircle /> WhatsApp
                      </a>
                    </Button>
                  </>
                )}
                <div className="ml-auto flex gap-1">
                  {open.status === "ARCHIVED" ? (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(open.id, "READ")}>
                      <Undo2 /> Inbox
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setStatus(open.id, "ARCHIVED");
                        setOpenId(null);
                      }}
                    >
                      <Archive /> Archive
                    </Button>
                  )}
                  <ConfirmDelete
                    title="Delete this enquiry?"
                    description="This can't be undone."
                    onConfirm={async () => {
                      const r = await deleteEnquiry(open.id);
                      if (r.ok) {
                        setOpenId(null);
                        router.refresh();
                      }
                      return r;
                    }}
                  />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
