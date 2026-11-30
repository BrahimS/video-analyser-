"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styled, { css } from "styled-components";
import StatusBadge from "./StatusBadge";
import { formatSize } from "@/lib/format";
import { messages } from "@/lib/i18n";
import type { Job } from "@/lib/validation/job";

const List = styled.ul`
  ${({ theme }) => css`
    list-style: none;
    margin: 16px 0 0;
    padding: 0;
    display: grid;
    gap: 8px;
    li a {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border: 1px solid ${theme.colors.border};
      border-radius: ${theme.radius};
      background: ${theme.colors.surface};
      color: ${theme.colors.text};
      text-decoration: none;
      &:hover {
        border-color: ${theme.colors.accent};
      }
    }
  `}
`;

const Meta = styled.span`
  ${({ theme }) => css`
    color: ${theme.colors.muted};
    font-size: 12px;
  `}
`;

export default function JobList() {
  const [jobs, setJobs] = useState<Job[] | null>(null);

  useEffect(() => {
    fetch("/api/jobs")
      .then((r) => r.json())
      .then(({ jobs }) => setJobs(jobs))
      .catch(() => setJobs([]));
  }, []);

  return (
    <section>
      <h2>{messages.job.recentTitle}</h2>
      {jobs === null ? null : jobs.length === 0 ? (
        <Meta>{messages.job.empty}</Meta>
      ) : (
        <List>
          {jobs.map((j) => (
            <li key={j.id}>
              <Link href={`/jobs/${j.id}`}>
                <span>
                  {j.fileName} <Meta>({formatSize(j.sizeBytes)})</Meta>
                </span>
                <StatusBadge status={j.status} />
              </Link>
            </li>
          ))}
        </List>
      )}
    </section>
  );
}
