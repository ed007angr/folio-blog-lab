import { mount } from "@vue/test-utils";
import LikeButton from "../../src/components/LikeButton.vue";

describe("LikeButton.vue", () => {
  it("renders initial likes count and accessibility attributes", () => {
    const wrapper = mount(LikeButton, {
      props: {
        initialLikes: 10,
        articleTitle: "Утренние страницы",
      },
    });

    const button = wrapper.find("button");
    expect(button.text()).toContain("Like 10");
    expect(button.attributes("aria-pressed")).toBe("false");
    expect(button.attributes("aria-label")).toBe("Like 10 — Утренние страницы");
  });

  it("increments counter by 1, updates aria-pressed, and emits like on click", async () => {
    const wrapper = mount(LikeButton, {
      props: {
        initialLikes: 10,
        articleTitle: "Утренние страницы",
      },
    });

    const button = wrapper.find("button");
    await button.trigger("click");

    expect(button.text()).toContain("Like 11");
    expect(button.attributes("aria-pressed")).toBe("true");
    expect(button.attributes("aria-label")).toBe("Like 11 — Утренние страницы");
    expect(wrapper.emitted("like")).toEqual([[11]]);
  });

  it("uses default props when none are provided", async () => {
    const wrapper = mount(LikeButton);
    const button = wrapper.find("button");

    expect(button.text()).toContain("Like 0");
    expect(button.attributes("aria-pressed")).toBe("false");
    expect(button.attributes("aria-label")).toBe("Like 0");

    await button.trigger("click");

    expect(button.text()).toContain("Like 1");
    expect(button.attributes("aria-pressed")).toBe("true");
    expect(wrapper.emitted("like")).toEqual([[1]]);
  });
});
