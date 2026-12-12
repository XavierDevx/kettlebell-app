import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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

  it("shows two illustration frames and a YouTube link for illustrated exercises", () => {
    render(<ExerciseCatalog />);
    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), { target: { value: "goblet" } });
    const card = cards()[0]!;
    const img = within(card).getByRole("img");
    expect(img).toHaveAttribute("alt", expect.stringMatching(/Goblet Squat.*inicial/i));
    expect(img.getAttribute("src")).toContain("/exercises/Goblet_Squat/0.jpg");

    fireEvent.click(within(card).getByRole("button", { name: /posición final/i }));
    expect(within(card).getByRole("img").getAttribute("src")).toContain("/1.jpg");

    const link = within(card).getByRole("link", { name: /Ver técnica en YouTube/i });
    expect(link.getAttribute("href")).toContain("youtube.com/results?search_query=");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("draws a schematic figure, with a toggle, for exercises without a photo", () => {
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

  it("gives every exercise a visual (photo or drawing), never the empty placeholder", () => {
    render(<ExerciseCatalog />);
    expect(screen.queryByText(/Sin ilustración/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(KETTLEBELL_EXERCISES.length);
  });
});
