import { fireEvent, render } from "@testing-library/react";
import { vi } from "vitest";

const setThemeMock = vi.fn();
let resolvedTheme = "light";

vi.mock("next-themes", () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  useTheme: () => ({ resolvedTheme, setTheme: setThemeMock }),
}));

import { ThemeProvider } from "@/components/theme-provider";

beforeEach(() => {
  setThemeMock.mockClear();
  resolvedTheme = "light";
});

describe("ThemeProvider - ThemeHotkey", () => {
  it("'d' 키를 누르면 light에서 dark로 토글한다", () => {
    resolvedTheme = "light";
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );

    fireEvent.keyDown(window, { key: "d" });

    expect(setThemeMock).toHaveBeenCalledExactlyOnceWith("dark");
  });

  it("'d' 키를 누르면 dark에서 light로 토글한다", () => {
    resolvedTheme = "dark";
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );

    fireEvent.keyDown(window, { key: "d" });

    expect(setThemeMock).toHaveBeenCalledExactlyOnceWith("light");
  });

  it("대문자 'D'를 눌러도 토글한다", () => {
    resolvedTheme = "light";
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );

    fireEvent.keyDown(window, { key: "D" });

    expect(setThemeMock).toHaveBeenCalledExactlyOnceWith("dark");
  });

  it("'d'가 아닌 다른 키는 무시한다", () => {
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );

    fireEvent.keyDown(window, { key: "a" });

    expect(setThemeMock).not.toHaveBeenCalled();
  });

  it.each([
    ["input", () => document.createElement("input")],
    ["textarea", () => document.createElement("textarea")],
    ["select", () => document.createElement("select")],
  ])("%s에 포커스가 있을 때는 무시한다", (_label, createElement) => {
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );
    const el = createElement();
    document.body.appendChild(el);

    fireEvent.keyDown(el, { key: "d" });

    expect(setThemeMock).not.toHaveBeenCalled();
    document.body.removeChild(el);
  });

  it("contentEditable 요소에서는 무시한다", () => {
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );
    const el = document.createElement("div");
    el.contentEditable = "true";
    // jsdom은 isContentEditable을 실제로 계산하지 않으므로(항상 false) 직접 지정한다.
    Object.defineProperty(el, "isContentEditable", { value: true });
    document.body.appendChild(el);

    fireEvent.keyDown(el, { key: "d" });

    expect(setThemeMock).not.toHaveBeenCalled();
    document.body.removeChild(el);
  });

  it.each([
    ["Ctrl", { ctrlKey: true }],
    ["Alt", { altKey: true }],
    ["Meta", { metaKey: true }],
  ])("%s+d처럼 수정키가 눌려 있으면 무시한다", (_label, modifier) => {
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );

    fireEvent.keyDown(window, { key: "d", ...modifier });

    expect(setThemeMock).not.toHaveBeenCalled();
  });

  it("키를 꾹 눌러 반복 입력(repeat)되면 무시한다", () => {
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );

    fireEvent.keyDown(window, { key: "d", repeat: true });

    expect(setThemeMock).not.toHaveBeenCalled();
  });

  it("다른 핸들러가 이미 preventDefault한 이벤트는 무시한다", () => {
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>
    );

    const event = new KeyboardEvent("keydown", {
      key: "d",
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(event, "defaultPrevented", { value: true });
    window.dispatchEvent(event);

    expect(setThemeMock).not.toHaveBeenCalled();
  });
});
