import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { StrngkbWorkspace } from "./StrngkbWorkspace";

const openExercises = () =>
  fireEvent.click(screen.getByRole("tab", { name: /Ejercicios/i }));

beforeEach(() => {
  window.location.hash = "";
});

describe("StrngkbWorkspace", () => {
  it("renders STRNG:KB brand and the planner mode first", () => {
    render(<StrngkbWorkspace />);

    expect(
      screen.getByRole("img", { name: "STRNG:KB Logo" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Configurar Plan Kettlebell/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /Mapa Corporal y Ejercicios Kettlebell/i })
    ).not.toBeInTheDocument();
  });

  it("updates generated days and duration when user configures routine", () => {
    render(<StrngkbWorkspace />);

    fireEvent.click(screen.getByRole("radio", { name: /Fullbody/i }));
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
    openExercises();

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

  it("shows a muscle picker for Libre and warns instead of crashing with none selected", () => {
    render(<StrngkbWorkspace />);
    fireEvent.click(screen.getByRole("radio", { name: /Libre/i }));

    const picker = screen.getByRole("group", { name: /Músculos a trabajar/i });
    const pressed = within(picker)
      .getAllByRole("button")
      .filter((b) => b.getAttribute("aria-pressed") === "true");
    expect(within(picker).getAllByRole("button")).toHaveLength(12);
    expect(pressed.length).toBeGreaterThan(0);

    for (const button of pressed) fireEvent.click(button);
    expect(screen.getByRole("alert")).toHaveTextContent(/al menos un músculo/i);
    expect(
      screen.queryByRole("heading", { name: /Rutina Generada/i })
    ).not.toBeInTheDocument();

    fireEvent.click(within(picker).getByRole("button", { name: /Glúteos/i }));
    expect(screen.getByRole("heading", { name: /Rutina Generada/i })).toBeInTheDocument();
  });

  it("hides the weekly frequency picker for formats and shows the protocol", () => {
    render(<StrngkbWorkspace />);
    expect(screen.getByRole("button", { name: /Frecuencia 1/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /EMOM/i }));
    expect(screen.queryByRole("button", { name: /Frecuencia 1/i })).not.toBeInTheDocument();
    expect(screen.getAllByText(/EMOM \d+ min/).length).toBeGreaterThan(0);
  });

  it("switches modes showing only one panel and updates the URL hash", () => {
    render(<StrngkbWorkspace />);
    expect(screen.getByRole("tab", { name: /Planificador/i })).toHaveAttribute("aria-selected", "true");

    openExercises();
    expect(window.location.hash).toBe("#ejercicios");
    expect(screen.getByRole("tab", { name: /Ejercicios/i })).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByRole("heading", { name: /Mapa Corporal y Ejercicios Kettlebell/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /Configurar Plan Kettlebell/i })
    ).not.toBeInTheDocument();
  });

  it("keeps the routine configuration when switching modes back and forth", () => {
    render(<StrngkbWorkspace />);
    fireEvent.click(screen.getByRole("radio", { name: /Fullbody/i }));
    fireEvent.click(screen.getByRole("button", { name: "3 días" }));
    openExercises();
    fireEvent.click(screen.getByRole("tab", { name: /Planificador/i }));
    expect(
      screen.getByRole("heading", { name: /Rutina Generada \(3 Días/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Fullbody/i })).toBeChecked();
  });

  it("opens the exercises mode directly from #ejercicios and ignores unknown hashes", async () => {
    window.location.hash = "#ejercicios";
    const first = render(<StrngkbWorkspace />);
    expect(
      await screen.findByRole("heading", { name: /Mapa Corporal y Ejercicios Kettlebell/i })
    ).toBeInTheDocument();
    first.unmount();

    window.location.hash = "#xyz";
    render(<StrngkbWorkspace />);
    expect(
      await screen.findByRole("heading", { name: /Configurar Plan Kettlebell/i })
    ).toBeInTheDocument();
  });

  it("follows the browser back button (hashchange)", async () => {
    render(<StrngkbWorkspace />);
    window.location.hash = "#ejercicios";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    expect(
      await screen.findByRole("heading", { name: /Mapa Corporal y Ejercicios Kettlebell/i })
    ).toBeInTheDocument();
  });

  it("exposes exactly one h1 in each mode", async () => {
    render(<StrngkbWorkspace />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    fireEvent.click(screen.getByRole("tab", { name: "Ejercicios" }));
    const headings = await screen.findAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/Ejercicios de kettlebell/i);
  });

  it("implements the full tab pattern for the days of the routine", () => {
    render(<StrngkbWorkspace />);
    const tabs = within(screen.getByRole("tablist", { name: "Días de la rutina" })).getAllByRole("tab");
    expect(tabs.length).toBeGreaterThan(2);

    // Solo la pestaña activa entra en el orden de tabulación y controla un panel.
    expect(tabs.filter((tab) => tab.getAttribute("tabindex") === "0")).toHaveLength(1);
    const panel = screen.getByRole("tabpanel", { name: tabs[0]!.textContent! });
    expect(tabs[0]).toHaveAttribute("aria-controls", panel.id);

    // Flecha derecha: activa y enfoca la siguiente; Fin: la última; flecha derecha en la última vuelve a la primera.
    fireEvent.keyDown(tabs[0]!, { key: "ArrowRight" });
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[1]).toHaveFocus();
    fireEvent.keyDown(tabs[1]!, { key: "End" });
    expect(tabs[tabs.length - 1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs[tabs.length - 1]!, { key: "ArrowRight" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs[0]!, { key: "ArrowLeft" });
    expect(tabs[tabs.length - 1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tabs[tabs.length - 1]!, { key: "Home" });
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
  });
});
