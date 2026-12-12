import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StrngkbWorkspace } from "./StrngkbWorkspace";

describe("StrngkbWorkspace", () => {
  it("renders STRNG:KB brand, routine configurator, and interactive body map", () => {
    render(<StrngkbWorkspace />);

    expect(
      screen.getByRole("img", { name: "STRNG:KB Logo" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Configurar Plan Kettlebell/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /Mapa Corporal y Ejercicios Kettlebell/i,
      })
    ).toBeInTheDocument();
  });

  it("updates generated days and duration when user configures routine", () => {
    render(<StrngkbWorkspace />);

    fireEvent.click(screen.getByRole("button", { name: /Fullbody/i }));
    fireEvent.click(screen.getByRole("button", { name: "3 días" }));
    fireEvent.click(screen.getByRole("button", { name: "45m" }));

    expect(
      screen.getByRole("heading", {
        name: /Rutina Generada \(3 Días × 45 Min\)/i,
      })
    ).toBeInTheDocument();
  });

  it("toggles dark and light mode cleanly", () => {
    document.documentElement.classList.remove("dark");
    render(<StrngkbWorkspace />);

    const themeButton = screen.getByRole("button", {
      name: /Cambiar a modo oscuro/i,
    });
    fireEvent.click(themeButton);
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    const lightButton = screen.getByRole("button", {
      name: /Cambiar a modo claro/i,
    });
    fireEvent.click(lightButton);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("updates exercises when clicking a muscle on the body map and supports related muscles", () => {
    render(<StrngkbWorkspace />);

    const mapSection = screen.getByRole("region", {
      name: /Mapa Corporal y Ejercicios Kettlebell/i,
    });

    const chestButtons = within(mapSection).getAllByRole("button", {
      name: /Pectorales/i,
    });
    fireEvent.click(chestButtons[0]!);

    expect(
      within(mapSection).getByRole("heading", { name: "Pectorales" })
    ).toBeInTheDocument();
    expect(
      within(mapSection).getByText(/Floor Press Unilateral con Kettlebell/i)
    ).toBeInTheDocument();
  });
});
