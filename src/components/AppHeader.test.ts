import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { nextTick } from "vue";
import AppHeader from "@/components/AppHeader.vue";

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: "/",
        component: {
          template: "<div />"
        }
      }
    ]
  });
}

describe("AppHeader", () => {
  it("syncs input value from route query", async () => {
    const router = makeRouter();
    await router.push("/?q=matrix");
    await router.isReady();

    const wrapper = mount(AppHeader, {
      props: {
        sidebarCollapsed: false
      },
      global: {
        plugins: [router]
      }
    });

    const input = wrapper.get("#global-search");
    expect((input.element as HTMLInputElement).value).toBe("matrix");
  });

  it("submits global search into query param q", async () => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();

    const wrapper = mount(AppHeader, {
      props: {
        sidebarCollapsed: false
      },
      global: {
        plugins: [router]
      }
    });

    await wrapper.get("#global-search").setValue("alien");
    await wrapper.get("form[role='search']").trigger("submit");
    await nextTick();
    await nextTick();

    expect(router.currentRoute.value.fullPath).toBe("/?q=alien");
  });

  it("emits sidebar toggle event", async () => {
    const router = makeRouter();
    await router.push("/");
    await router.isReady();

    const wrapper = mount(AppHeader, {
      props: {
        sidebarCollapsed: false
      },
      global: {
        plugins: [router]
      }
    });

    await wrapper.get(".app-header__icon-btn").trigger("click");
    expect(wrapper.emitted("toggle-sidebar")).toBeTruthy();
  });
});
