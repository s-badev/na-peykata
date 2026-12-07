import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QuestionPicker } from "@/components/QuestionPicker";

const familyQuestion = {
  id: "semeystvo-1",
  category: "semeystvo",
  text: "Не се разбираме вкъщи",
  sort: 1,
};
const holidayQuestion = {
  id: "prazdnici-1",
  category: "prazdnici",
  text: "На Коледа пак питат кога ще се оженя",
  sort: 2,
};
const questions = [familyQuestion, holidayQuestion];

describe("QuestionPicker", () => {
  it("shows only the category tiles at first and lists a question with its dot when selected", () => {
    const onSelect = vi.fn();
    render(<QuestionPicker questions={questions} onSelect={onSelect} />);

    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    const categories = screen.getByRole("group", { name: "Категории" });
    expect(within(categories).getAllByRole("button")).toHaveLength(18);

    const family = within(categories).getByRole("button", { name: "Семейство" });
    fireEvent.click(family);
    expect(family).toHaveAttribute("aria-pressed", "true");
    const list = screen.getByRole("list");
    const row = within(list).getByRole("button", { name: familyQuestion.text });
    expect(row).toHaveTextContent(familyQuestion.text);
    expect(within(list).queryByText("Семейство")).not.toBeInTheDocument();
    expect(row.querySelector('[aria-hidden="true"]')).toHaveClass("bg-emerald");
    fireEvent.click(row);
    expect(onSelect).toHaveBeenCalledWith(familyQuestion);
    fireEvent.click(family);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("searches across categories when enabled and returns to the selected category when hidden", () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <QuestionPicker questions={questions} onSelect={onSelect} showSearch />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Семейство" }));
    fireEvent.change(screen.getByRole("searchbox", { name: "Търси въпрос" }), {
      target: { value: "ПРАЗНИК" },
    });

    const list = screen.getByRole("list");
    expect(within(list).queryByText(familyQuestion.text)).not.toBeInTheDocument();
    const result = within(list).getByRole("button", { name: holidayQuestion.text });
    expect(within(list).queryByText("Празници и роднини")).not.toBeInTheDocument();
    fireEvent.click(result);
    expect(onSelect).toHaveBeenCalledWith(holidayQuestion);

    rerender(<QuestionPicker questions={questions} onSelect={onSelect} />);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: familyQuestion.text })).toBeVisible();
    expect(screen.queryByText(holidayQuestion.text)).not.toBeInTheDocument();
  });
});
