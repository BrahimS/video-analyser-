"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import styled, { css } from "styled-components";
import StatusBadge from "./StatusBadge";
import { formatTimestamp } from "@/lib/format";
import { messages } from "@/lib/i18n";
import type { Job } from "@/lib/validation/job";

const POLL_MS = 2000;

const Card = styled.section`
  ${({ theme }) => css`
    margin-top: 24px;
    padding: 20px;
    border: 1px solid ${theme.colors.border};
    border-radius: ${theme.radius};
    background: ${theme.colors.surface};
    h2 {
      margin-top: 0;
    }
  `}
`;

const Segment = styled.p`
  ${({ theme }) => css`
    margin: 8px 0;
    line-height: 1.6;
    span.ts {
      color: ${theme.colors.accent};
      font-variant-numeric: tabular-nums;
      margin-right: 8px;
      font-size: 13px;
    }
  `}
`;

const Notice = styled.p`
  ${({ theme }) => css`
    color: ${theme.colors.muted};
    font-size: 13px;
    font-style: italic;
  `}
`;

const ErrorText = styled.p`
  ${({ theme }) => css`
    color: ${theme.colors.danger};
  `}
`;

export default function JobView({ id }: { id: string }) {
  const [job, setJob] = useState<Job | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const poll = async () => {
      try {
        const res = await fetch(`/api/jobs/${id}`);
        if (res.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }
        const { job } = await res.json();
        if (cancelled) return;
        setJob(job);
        if (job.status !== "done" && job.status !== "failed") {
          timer = setTimeout(poll, POLL_MS);
        }
      } catch {
        if (!cancelled) timer = setTimeout(poll, POLL_MS);
      }
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [id]);

  if (notFound) {
    return (
      <Card>
        <ErrorText>{messages.errors.jobNotFound}</ErrorText>
        <Link href="/">{messages.job.backHome}</Link>
      </Card>
    );
  }

  if (!job) {
    return <Card>{messages.job.status.uploaded}</Card>;
  }

  const running = job.status !== "done" && job.status !== "failed";

  return (
    <div>
      <Card>
        <h2>{job.fileName}</h2>
        <StatusBadge status={job.status} />
        {job.status === "failed" && (
          <ErrorText role="alert">
            {messages.job.errorCodes[job.error ?? "unknown_failed"] ??
              messages.errors.generic}{" "}
            {messages.job.retryHint}
          </ErrorText>
        )}
        {running && <Notice>{messages.job.status[job.status]}</Notice>}
      </Card>

      {job.result && (
        <>
          {job.result.mock && <Notice>{messages.job.mockNotice}</Notice>}
          <Card>
            <h2>{messages.job.summaryTitle}</h2>
            <p>{job.result.summary}</p>
          </Card>
          <Card>
            <h2>{messages.job.transcriptTitle}</h2>
            {job.result.transcript.segments.map((s, i) => (
              <Segment key={i}>
                <span className="ts">{formatTimestamp(s.start)}</span>
                {s.text}
              </Segment>
            ))}
          </Card>
          <Notice>
            {messages.job.providersLabel(
              job.result.transcriptProvider,
              job.result.summaryProvider,
            )}
          </Notice>
        </>
      )}

      <p>
        <Link href="/">{messages.job.backHome}</Link>
      </p>
    </div>
  );
}
