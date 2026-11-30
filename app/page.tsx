"use client";

import styled, { css } from "styled-components";
import { messages } from "@/lib/i18n";

const Main = styled.main`
  ${({ theme }) => css`
    min-height: 100vh;
    display: grid;
    place-items: center;
    background: ${theme.colors.bg};
    color: ${theme.colors.text};
    font-family: system-ui, sans-serif;
  `}
`;

export default function Home() {
  return (
    <Main>
      <div>
        <h1>{messages.app.title}</h1>
        <p>{messages.app.tagline}</p>
      </div>
    </Main>
  );
}
