<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { withBase } from "vitepress";

const props = defineProps<{
  number: number;
  title: string;
  slug: string;
}>();

const open = ref(false);
const copied = ref(false);
const copying = ref(false);
const containerEl = ref<HTMLElement | null>(null);
let copyResetTimer: ReturnType<typeof setTimeout> | null = null;

const mdPath = computed(() => withBase(`/problems/${props.slug}.md`));

const fullMdUrl = computed(() => {
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${mdPath.value}`;
  }
  return `https://alireza-malek.github.io${mdPath.value}`;
});

const llmPrompt = computed(() =>
  `Read ${fullMdUrl.value} and help me understand LeetCode #${props.number} (${props.title}) — walk me through the intuition, key edge cases, and optimal solution.`,
);

const chatgptUrl = computed(
  () => `https://chatgpt.com/?q=${encodeURIComponent(llmPrompt.value)}`,
);

const claudeUrl = computed(
  () => `https://claude.ai/new?q=${encodeURIComponent(llmPrompt.value)}`,
);

async function copyMarkdown() {
  if (copying.value) return;
  copying.value = true;
  try {
    const response = await fetch(mdPath.value);
    if (!response.ok) throw new Error(`Failed to fetch ${mdPath.value}`);
    const markdown = await response.text();
    await navigator.clipboard.writeText(markdown);
    copied.value = true;
    if (copyResetTimer) clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    // Fallback: open the raw markdown file so the user can copy it manually.
    window.open(mdPath.value, "_blank", "noopener,noreferrer");
  } finally {
    copying.value = false;
  }
}

function toggleMenu() {
  open.value = !open.value;
}

function closeMenu() {
  open.value = false;
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return;
  const target = event.target as Node | null;
  if (containerEl.value && target && !containerEl.value.contains(target)) {
    open.value = false;
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && open.value) {
    open.value = false;
  }
}

onMounted(() => {
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onDocumentClick);
  document.removeEventListener("keydown", onKeydown);
  if (copyResetTimer) clearTimeout(copyResetTimer);
});
</script>

<template>
  <div
    ref="containerEl"
    class="md-menu"
  >
    <div class="md-menu__trigger">
      <button
        type="button"
        class="md-menu__copy-btn"
        :disabled="copying"
        @click="copyMarkdown"
      >
        <svg
          v-if="!copied"
          class="md-menu__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect
            x="9"
            y="9"
            width="13"
            height="13"
            rx="2"
            ry="2"
          />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        <svg
          v-else
          class="md-menu__icon md-menu__icon--copied"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span>{{ copied ? "Copied!" : "Copy Markdown" }}</span>
      </button>
      <span
        class="md-menu__divider"
        aria-hidden="true"
      />
      <button
        type="button"
        class="md-menu__toggle-btn"
        :aria-expanded="open"
        aria-haspopup="menu"
        aria-label="More markdown and AI options"
        @click="toggleMenu"
      >
        <svg
          class="md-menu__chevron"
          :class="{ 'md-menu__chevron--open': open }"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    </div>

    <Transition name="md-menu-pop">
      <div
        v-show="open"
        class="md-menu__dropdown"
        role="menu"
      >
        <a
          class="md-menu__item"
          role="menuitem"
          :href="mdPath"
          target="_blank"
          rel="noopener noreferrer"
          @click="closeMenu"
        >
          <svg
            class="md-menu__item-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="4"
              width="20"
              height="16"
              rx="2.5"
            />
            <path d="M6 15V9l3 3 3-3v6" />
            <path d="M17 9v6" />
            <path d="m14.8 12.8 2.2 2.2 2.2-2.2" />
          </svg>
          <span>View as Markdown</span>
          <svg
            class="md-menu__ext"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </a>

        <a
          class="md-menu__item"
          role="menuitem"
          :href="chatgptUrl"
          target="_blank"
          rel="noopener noreferrer"
          @click="closeMenu"
        >
          <svg
            class="md-menu__item-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07Zm-9.02 12.6a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5Zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.08 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.66ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0L4 14.03a4.5 4.5 0 0 1-1.66-6.13Zm16.6 3.86L13.1 8.36l2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.66Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.3 12.86 6.29 11.7a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08-4.78 2.76a.8.8 0 0 0-.39.68l-.02 6.72Zm1.1-2.36 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z" />
          </svg>
          <span>Open in ChatGPT</span>
          <svg
            class="md-menu__ext"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </a>

        <a
          class="md-menu__item"
          role="menuitem"
          :href="claudeUrl"
          target="_blank"
          rel="noopener noreferrer"
          @click="closeMenu"
        >
          <svg
            class="md-menu__item-icon"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="m4.71 15.95 4.71-2.65.08-.23-.08-.13h-.23l-.79-.05-2.69-.07-2.34-.1-2.26-.12-.57-.12-.53-.7.05-.35.48-.32.68.06 1.52.1 2.27.16 1.65.1 2.45.25h.39l.05-.16-.13-.1-.1-.09-2.36-1.6-2.55-1.69-1.33-.97-.72-.49-.37-.46-.16-1.01.66-.72.88.06.23.06.89.69 1.91 1.48 2.49 1.83.36.3.15-.1.02-.07-.16-.27-1.36-2.46-1.45-2.5-.65-1.04-.17-.62a3.3 3.3 0 0 1-.1-.73l.75-1.01.41-.13 1 .13.42.37.62 1.42 1 2.24 1.56 3.04.46.9.24.83.09.26h.16v-.15l.13-1.7.24-2.1.23-2.69.08-.76.38-.92.75-.5.59.29.48.69-.07.44-.29 1.85-.56 2.89-.36 1.94h.21l.24-.25.99-1.31 1.65-2.06.73-.82.85-.9.54-.43h1.03l.76 1.13-.34 1.16-1.06 1.35-.88 1.14-1.27 1.7-.79 1.36.07.11.19-.02 2.85-.6 1.54-.28 1.84-.32.83.39.09.4-.33.8-1.96.49-2.3.46-3.43.81-.04.03.05.06 1.54.15.66.03h1.62l3.02.23.79.52.47.64-.08.48-1.21.62-1.64-.39-3.83-.91-1.31-.33h-.18v.11l1.1 1.07 2.01 1.82 2.52 2.34.13.58-.32.45-.34-.05-2.21-1.66-.86-.75-1.93-1.62h-.13v.17l.45.65 2.35 3.53.12 1.08-.17.35-.61.22-.67-.13-1.37-1.93-1.42-2.17-1.14-1.94-.14.08-.68 7.26-.32.37-.73.28-.6-.46-.32-.75.32-1.48.39-1.92.31-1.53.29-1.91.17-.63-.01-.04-.14.02-1.44 1.98-2.19 2.96-1.74 1.86-.42.16-.72-.37.07-.67.4-.59 2.4-3.06 1.45-1.9.94-1.1-.01-.15h-.05l-6.37 4.13-1.14.15-.49-.46.06-.75.23-.24 1.91-1.31-.01.01Z" />
          </svg>
          <span>Open in Claude</span>
          <svg
            class="md-menu__ext"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </a>
      </div>
    </Transition>
  </div>
</template>
