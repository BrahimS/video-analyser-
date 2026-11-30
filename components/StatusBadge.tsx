"use client";

import styled, { css } from "styled-components";
import { messages } from "@/lib/i18n";
import type { JobStatus } from "@/lib/validation/job";

const Badge = styled.span<{ $status: JobStatus }>`
  ${({ theme, $status }) => css`
    display: inline-block;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 12px;
    background: ${$status === "done"
      ? theme.colors.success
      : $status === "failed"
        ? theme.colors.danger
        : theme.colors.accent};
    color: #0b0d12;
    font-weight: 600;
  `}
`;

export default function StatusBadge({ status }: { status: JobStatus }) {
  return <Badge $status={status}>{messages.job.status[status]}</Badge>;
}
