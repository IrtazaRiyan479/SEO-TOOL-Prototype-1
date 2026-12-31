"use client";

import { Pagination } from "@/components/shared/pagination";

export function TablePagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  return <Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} />;
}
