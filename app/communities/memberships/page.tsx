"use client";

import { useState } from "react";
import Link from "next/link";
import Pagination from "../../_components/Pagination";
import { useFetchJson } from "@lib/useFetchJson";
import type { PagedResult, Membership } from "@lib/types";
import MembershipRow from "./MembershipRow";

const PAGE_SIZE = 20;

export default function MyCommunitiesPage() {
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const { data, loading } = useFetchJson<PagedResult<Membership>>(
    `/api/proxy/communities/memberships/me?page=${page}&pageSize=${PAGE_SIZE}&v=${version}`,
  );

  const emptyLaterPage = !!data && page > 1 && (data.items?.length ?? 0) === 0;
  if (emptyLaterPage) setPage(1);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ui-50">My communities</h1>
        <p className="mt-1 text-ui-200">Communities you belong to. Your active community is used for your requests.</p>
      </div>

      {loading || emptyLaterPage ? (
        <p className="py-12 text-center text-ui-400">Loading...</p>
      ) : data && data.items && data.items.length > 0 ? (
        <>
          <ul className="space-y-3">
            {data.items.map((m) => (
              <MembershipRow key={m.communityId} membership={m} onChanged={() => setVersion((v) => v + 1)} />
            ))}
          </ul>
          <Pagination page={page} pageSize={PAGE_SIZE} totalCount={data.totalCount ?? 0} onPageChange={setPage} />
        </>
      ) : (
        <p className="py-12 text-center text-ui-400">
          You are not a member of any community.{" "}
          <Link href="/communities/browse" className="underline">
            Browse communities
          </Link>
        </p>
      )}
    </div>
  );
}
