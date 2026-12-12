import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RoutineTypeCarousel } from "./RoutineTypeCarousel";

describe("RoutineTypeCarousel", () => {
  it("renders the 11 routine types as one radio group", () => {
    render(<RoutineTypeCarousel value="ppl" onChange={() => {}} />);
    expect(screen.getByRole("radiogroup", { name: "Tipo de rutina" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(11);
    expect(screen.getByRole("radio", { name: /Push \/ Pull \/ Legs/ })).toBeChecked();
  });

  it("selects a type on click", () => {
    const onChange = vi.fn();
    render(<RoutineTypeCarousel value="ppl" onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: /Arnold/ }));
    expect(onChange).toHaveBeenCalledWith("arnold");
  });

  it("moves the selection with the arrow keys and wraps around", () => {
    const onChange = vi.fn();
    const { rerender } = render(<RoutineTypeCarousel value="weider" onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: /Weider/ }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("ppl");
    fireEvent.keyDown(screen.getByRole("radio", { name: /Weider/ }), { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("circuito");
    rerender(<RoutineTypeCarousel value="circuito" onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: /Circuito/ }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("weider");
  });

  it("only the selected card is in the tab order", () => {
    render(<RoutineTypeCarousel value="emom" onChange={() => {}} />);
    const tabbable = screen.getAllByRole("radio").filter((el) => el.tabIndex === 0);
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]).toHaveAccessibleName(/EMOM/);
  });

  it("exposes previous/next scroll buttons", () => {
    render(<RoutineTypeCarousel value="ppl" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /Ver tipos anteriores/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ver más tipos/ })).toBeInTheDocument();
  });
});
