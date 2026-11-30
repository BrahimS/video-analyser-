"use client";

import styled, { css } from "styled-components";
import JobList from "@/components/JobList";
import UploadForm from "@/components/UploadForm";
import { messages } from "@/lib/i18n";

const Main = styled.main`
  ${({ theme }) => css`
    max-width: 720px;
    margin: 0 auto;
    padding: 48px 16px;
    min-height: 100vh;
    background: ${theme.colors.bg};
    color: ${theme.colors.text};
    font-family: system-ui, sans-serif;
    h1 {
      margin-bottom: 4px;
    }
  `}
`;

const Tagline = styled.p`
  ${({ theme }) => css`
    color: ${theme.colors.muted};
    margin-top: 0;
    margin-bottom: 32px;
  `}
`;

export default function Home() {
  return (
    <Main>
      <h1>{messages.app.title}</h1>
      <Tagline>{messages.app.tagline}</Tagline>
      <UploadForm />
      <JobList />
    </Main>
  );
}
