"use client";

import { useMemo, useState } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingCard } from "@/components/shared/loading-card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ColumnHeader } from "./column-header";
import { TablePagination } from "./table-pagination";
import { TableToolbar } from "./table-toolbar";

export interface DataTableColumn<T> {
  id: string;
  header: string;
  accessor: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number | null;
  searchable?: (row: T) => string;
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  loading,
  emptyTitle = "No rows yet",
  emptyDescription = "Connect a source or run a sync. Missing numbers stay Not available.",
  selectable,
  selectedIds,
  onSelectedIdsChange,
  pageSize = 20,
  toolbarActions,
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  pageSize?: number;
  toolbarActions?: React.ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortId, setSortId] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [visible, setVisible] = useState<Record<string, boolean>>({});

  const shownColumns = columns.filter((column) => visible[column.id] !== false);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let next = rows;
    if (query) {
      next = rows.filter((row) =>
        columns.some((column) =>
          (column.searchable?.(row) ?? String(column.accessor(row) ?? ""))
            .toLowerCase()
            .includes(query)
        )
      );
    }
    if (sortId) {
      const column = columns.find((item) => item.id === sortId);
      if (column?.sortValue) {
        next = [...next].sort((a, b) => {
          const left = column.sortValue?.(a);
          const right = column.sortValue?.(b);
          if (left === null || left === undefined) return 1;
          if (right === null || right === undefined) return -1;
          if (left < right) return sortDir === "asc" ? -1 : 1;
          if (left > right) return sortDir === "asc" ? 1 : -1;
          return 0;
        });
      }
    }
    return next;
  }, [rows, search, sortId, sortDir, columns]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const selected = new Set(selectedIds ?? []);

  if (loading) return <LoadingCard rows={6} />;

  return (
    <div className="space-y-4">
      <TableToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        columns={columns.map((column) => ({ id: column.id, label: column.header }))}
        visible={visible}
        onToggleColumn={(id) =>
          setVisible((current) => ({ ...current, [id]: current[id] === false }))
        }
        actions={toolbarActions}
      />

      {filtered.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="overflow-hidden rounded-4xl ring-1 ring-foreground/5">
          <div className="max-h-[640px] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  {selectable ? <TableHead className="w-10" /> : null}
                  {shownColumns.map((column) => (
                    <TableHead key={column.id}>
                      <ColumnHeader
                        title={column.header}
                        sorted={sortId === column.id ? sortDir : false}
                        onSort={
                          column.sortValue
                            ? () => {
                                if (sortId === column.id) {
                                  setSortDir((dir) => (dir === "asc" ? "desc" : "asc"));
                                } else {
                                  setSortId(column.id);
                                  setSortDir("asc");
                                }
                              }
                            : undefined
                        }
                      />
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((row) => (
                  <TableRow key={row.id} data-state={selected.has(row.id) ? "selected" : undefined}>
                    {selectable ? (
                      <TableCell>
                        <Checkbox
                          checked={selected.has(row.id)}
                          onCheckedChange={(checked) => {
                            const next = new Set(selected);
                            if (checked) next.add(row.id);
                            else next.delete(row.id);
                            onSelectedIdsChange?.([...next]);
                          }}
                        />
                      </TableCell>
                    ) : null}
                    {shownColumns.map((column) => (
                      <TableCell key={column.id}>{column.accessor(row)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
    </div>
  );
}
