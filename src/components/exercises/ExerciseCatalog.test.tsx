import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KETTLEBELL_EXERCISES } from "@/domain/kettlebell-exercises";
import { ExerciseCatalog } from "./ExerciseCatalog";

const cards = () => screen.getAllByRole("article");

describe("ExerciseCatalog", () => {
  it("lists every exercise by default with a count", () => {
    render(<ExerciseCatalog />);
    expect(cards()).toHaveLength(KETTLEBELL_EXERCISES.length);
    expect(screen.getByRole("status")).toHaveTextContent(
      `${KETTLEBELL_EXERCISES.length} ejercicios`
    );
  });

  it("filters by movement pattern", () => {
    render(<ExerciseCatalog />);
    fireEvent.change(screen.getByLabelText("Patrón"), { target: { value: "Core" } });
    const expected = KETTLEBELL_EXERCISES.filter((e) => e.pattern === "Core").length;
    expect(cards()).toHaveLength(expected);
    expect(expected).toBeGreaterThan(0);
    expect(expected).toBeLessThan(KETTLEBELL_EXERCISES.length);
  });

  it("filters by level", () => {
    render(<ExerciseCatalog />);
    fireEvent.change(screen.getByLabelText("Nivel"), { target: { value: "Avanzado" } });
    const expected = KETTLEBELL_EXERCISES.filter((e) => e.level === "Avanzado").length;
    expect(cards()).toHaveLength(expected);
  });

  it("searches ignoring case and accents", () => {
    render(<ExerciseCatalog />);
    const search = screen.getByLabelText("Buscar ejercicio");
    fireEvent.change(search, { target: { value: "TURKISH" } });
    expect(cards()).toHaveLength(1);
    fireEvent.change(search, { target: { value: "bulgara" } });
    expect(cards()).toHaveLength(1);
    expect(within(cards()[0]!).getByRole("heading")).toHaveTextContent(/Búlgara/);
  });

  it("combines filters and shows an empty state when nothing matches", () => {
    render(<ExerciseCatalog />);
    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "zzzz" } });
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByText(/Ningún ejercicio coincide/i)).toBeInTheDocument();
  });

  it("draws a schematic figure with a start/end toggle and a YouTube link", () => {
    render(<ExerciseCatalog />);
    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "bulgara" } });
    const card = cards()[0]!;
    const figure = within(card).getByRole("img");
    expect(figure.tagName.toLowerCase()).toBe("svg");
    expect(figure).toHaveAccessibleName(/posición inicial.*dibujo esquemático/i);

    fireEvent.click(within(card).getByRole("button", { name: /posición final/i }));
    expect(within(card).getByRole("img")).toHaveAccessibleName(/posición final/i);
    expect(within(card).getByRole("link", { name: /Ver técnica en YouTube/i })).toBeInTheDocument();
  });

  it("gives every exercise a schematic drawing, never the empty placeholder", () => {
    render(<ExerciseCatalog />);
    expect(screen.queryByText(/Sin ilustración/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(KETTLEBELL_EXERCISES.length);
  });

  it("animates a single card and lets it pause again", () => {
    render(<ExerciseCatalog />);
    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "goblet" } });
    const card = cards()[0]!;

    const animate = within(card).getByRole("button", { name: "Animar" });
    expect(animate).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(animate);

    expect(within(card).getByRole("img")).toHaveAccessibleName(/animación/i);
    const pause = within(card).getByRole("button", { name: /Pausar animación/i });
    expect(pause).toHaveAttribute("aria-pressed", "true");
    expect(within(card).queryByRole("button", { name: /Siguiente fase/i })).not.toBeInTheDocument();

    fireEvent.click(pause);
    expect(within(card).getByRole("img")).toHaveAccessibleName(/fase 1 de 3/i);
  });

  it("animates every card with the global switch, while each card can opt out", () => {
    render(<ExerciseCatalog />);
    fireEvent.click(screen.getByRole("button", { name: /Animación: OFF/i }));
    expect(screen.getByRole("button", { name: /Animación: ON/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("button", { name: /Pausar animación/i })).toHaveLength(
      KETTLEBELL_EXERCISES.length
    );

    fireEvent.click(screen.getAllByRole("button", { name: /Pausar animación/i })[0]!);
    expect(screen.getAllByRole("button", { name: /Pausar animación/i })).toHaveLength(
      KETTLEBELL_EXERCISES.length - 1
    );
  });

  it("steps through the phases of a multi-phase exercise and wraps around", () => {
    render(<ExerciseCatalog />);
    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "turco" } });
    const card = cards()[0]!;
    expect(within(card).getByRole("img")).toHaveAccessibleName(/fase 1 de 6/i);
    for (let phase = 2; phase <= 6; phase++) {
      fireEvent.click(within(card).getByRole("button", { name: /Siguiente fase/i }));
      expect(within(card).getByRole("img")).toHaveAccessibleName(new RegExp(`fase ${phase} de 6`, "i"));
    }
    fireEvent.click(within(card).getByRole("button", { name: /Siguiente fase/i }));
    expect(within(card).getByRole("img")).toHaveAccessibleName(/fase 1 de 6/i);
  });

  describe("with prefers-reduced-motion", () => {
    beforeEach(() => {
      vi.stubGlobal("matchMedia", (query: string) => ({
        matches: query.includes("reduce"),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
    });
    afterEach(() => vi.unstubAllGlobals());

    it("does not autoplay from the global switch but still lets a card animate on request", () => {
      render(<ExerciseCatalog />);
      fireEvent.click(screen.getByRole("button", { name: /Animación: OFF/i }));
      expect(screen.getByText(/reducir el movimiento/i)).toBeInTheDocument();
      expect(screen.queryAllByRole("button", { name: /Pausar animación/i })).toHaveLength(0);

      fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "goblet" } });
      const card = cards()[0]!;
      fireEvent.click(within(card).getByRole("button", { name: "Animar" }));
      expect(within(card).getByRole("button", { name: /Pausar animación/i })).toBeInTheDocument();
    });
  });
});
