// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { theme } from "@/lib/theme";
import Home from "./page";

describe("Home", () => {
  it("renders the French tagline", () => {
    render(
      <ThemeProvider theme={theme}>
        <Home />
      </ThemeProvider>,
    );
    expect(screen.getByText("Analyseur Vidéo")).toBeTruthy();
  });
});
