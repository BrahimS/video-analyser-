"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import styled, { css } from "styled-components";
import { ACCEPTED_VIDEO_EXTENSIONS as ACCEPT } from "@/lib/constants";
import { messages } from "@/lib/i18n";
import { extensionOf } from "@/lib/validation/upload";


const Drop = styled.label<{ $active: boolean }>`
  ${({ theme, $active }) => css`
    display: block;
    padding: 48px 24px;
    border: 2px dashed ${$active ? theme.colors.accent : theme.colors.border};
    border-radius: ${theme.radius};
    background: ${theme.colors.surface};
    color: ${theme.colors.muted};
    text-align: center;
    cursor: pointer;
    &:hover {
      border-color: ${theme.colors.accent};
    }
  `}
`;

const Button = styled.button`
  ${({ theme }) => css`
    margin-top: 16px;
    padding: 10px 20px;
    border: none;
    border-radius: ${theme.radius};
    background: ${theme.colors.accent};
    color: white;
    font-size: 15px;
    cursor: pointer;
    &:disabled {
      opacity: 0.5;
      cursor: default;
    }
  `}
`;

const ErrorText = styled.p`
  ${({ theme }) => css`
    color: ${theme.colors.danger};
    margin-top: 12px;
  `}
`;


function clientError(file: File): string | null {
  const ext = extensionOf(file.name);
  const okExt = ["mp4", "mov", "webm", "mkv", "avi", "m4v"].includes(ext);
  if (!okExt) return messages.upload.invalidType;
  return null;
}

export default function UploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = (f: File | null) => {
    if (!f) return;
    const err = clientError(f);
    setError(err);
    setFile(err ? null : f);
  };

  const submit = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.set("file", file);
      const res = await fetch("/api/videos", { method: "POST", body: form });
      if (!res.ok) {
        const { error: code } = await res.json().catch(() => ({ error: "" }));
        setError(
          code === "invalid_type" ? messages.upload.invalidType : messages.errors.generic,
        );
        return;
      }
      const { job } = await res.json();
      router.push(`/jobs/${job.id}`);
    } catch {
      setError(messages.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Drop
        $active={drag}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pick(e.dataTransfer.files[0] ?? null);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          hidden
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
        {file ? file.name : messages.upload.dropzone}
      </Drop>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Button onClick={submit} disabled={!file || busy}>
        {busy ? messages.upload.uploading : messages.upload.submit}
      </Button>
    </div>
  );
}
