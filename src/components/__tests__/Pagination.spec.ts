import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import Pagination from "@/components/Pagination.vue";

describe("Pagination", () => {
  const wrappers: ReturnType<typeof mount>[] = [];

  afterEach(() => {
    for (const wrapper of wrappers) wrapper.unmount();
    wrappers.length = 0;
  });

  function render(page: number, pages: number) {
    const prev = vi.fn();
    const next = vi.fn();
    const wrapper = mount(Pagination, { props: { page, pages, prev, next } });
    wrappers.push(wrapper);
    return { wrapper, prev, next };
  }

  it("renders the first page and prevents navigating backwards", async () => {
    const { wrapper, prev, next } = render(0, 2);
    const [previousButton, nextButton] = wrapper.findAll("button");

    expect(wrapper.get('[role="status"]').text()).toBe("Page 1 / 3");
    expect(previousButton.attributes("disabled")).toBeDefined();
    expect(nextButton.attributes("disabled")).toBeUndefined();

    await previousButton.trigger("click");
    await nextButton.trigger("click");
    expect(prev).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledOnce();
  });

  it("allows navigating in either direction on an intermediate page", async () => {
    const { wrapper, prev, next } = render(1, 2);
    const [previousButton, nextButton] = wrapper.findAll("button");

    expect(wrapper.get('[role="status"]').text()).toBe("Page 2 / 3");
    await previousButton.trigger("click");
    await nextButton.trigger("click");
    expect(prev).toHaveBeenCalledOnce();
    expect(next).toHaveBeenCalledOnce();
  });

  it("prevents navigating past the last page", async () => {
    const { wrapper, prev, next } = render(2, 2);
    const [previousButton, nextButton] = wrapper.findAll("button");

    expect(wrapper.get('[role="status"]').text()).toBe("Page 3 / 3");
    expect(nextButton.attributes("disabled")).toBeDefined();
    await previousButton.trigger("click");
    await nextButton.trigger("click");
    expect(prev).toHaveBeenCalledOnce();
    expect(next).not.toHaveBeenCalled();
  });
});
