<template>
  <div>
    <h2 class="mb-3"><i class="bi bi-valentine2 me-2"></i>Macros & Snippets</h2>
    <p class="text-muted">
      List of Intercom macros and snippets. The view merges both JSON sources
      into one filterable list via the reusable
      <code>useFetch</code> composable used in other views.
    </p>

    <div v-if="loading" class="d-flex align-items-center gap-2 text-muted">
      <span class="spinner-border spinner-border-sm"></span> Loading entries...
    </div>
    <div v-else-if="error" class="alert alert-danger">
      Failed to load macro or snippet content: {{ error }}
      <button class="btn btn-sm btn-outline-danger ms-2" @click="load()">
        Retry
      </button>
    </div>

    <template v-else>
      <!-- Filter box: matches against macro/snippet identifiers, title or tags -->
      <div class="mb-3">
        <label for="macroFilter" class="form-label">Filter:</label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-search"></i></span>
          <input
            id="macroFilter"
            v-model="filterText"
            type="text"
            class="form-control"
            placeholder="Search by number, access key, title, or tag..."
          />
          <button
            v-if="filterText"
            class="btn btn-outline-secondary"
            type="button"
            title="Clear filter"
            @click="filterText = ''"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
        <div class="form-text">
          {{ filteredEntries.length }} of {{ entries.length }} entries shown
        </div>
      </div>

      <!-- Message when the filter matches nothing -->
      <div v-if="filteredEntries.length === 0" class="alert alert-warning">
        No macros or snippets match "{{ filterText }}".
      </div>

      <!-- Accordion  -->
      <div v-else class="accordion" :id="'1-accordion'">
        <div
          class="accordion-item"
          v-for="(item, i) in filteredEntries"
          :key="item.id"
        >
          <h2 class="accordion-header">
            <button
              class="accordion-button"
              :class="{ collapsed: i !== 0 }"
              type="button"
              data-bs-toggle="collapse"
              :data-bs-target="'#' + item.collapseId"
              :aria-expanded="i === 0"
            >
              <span class="badge text-bg-secondary me-2">{{ item.sourceLabel }}</span>
              {{ item.identifier }} - {{ item.title }}
            </button>
          </h2>
          <div
            :id="item.collapseId"
            class="accordion-collapse collapse"
            :data-bs-parent="'#1-accordion'"
          >
            <div
              v-if="item.template"
              class="accordion-body reply-body"
              v-template-url="resolveTemplate(item.template)"
            ></div>
            <div v-else class="accordion-body reply-body">
              <b>No Template</b> {{ item.tags }}
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useFetch } from "../composables/useFetch";
import { resolveTemplate } from "../assets/scripts/utils";

const baseUrl = import.meta.env.BASE_URL;

// These defaults read from local files in /public/data.
// To switch to REST-backed content, replace either URL with a remote endpoint.
const macroSourceUrl = `${baseUrl}data/intercom-macros.json`;
const snippetSourceUrl = `${baseUrl}data/intercom-snippets.json`;
// const macroSourceUrl = "https://example.com/api/intercom-macros";
// const snippetSourceUrl = "https://example.com/api/intercom-snippets";

const {
  data: macroData,
  error: macroError,
  loading: macroLoading,
  load: loadMacros,
} = useFetch(macroSourceUrl);
const {
  data: snippetData,
  error: snippetError,
  loading: snippetLoading,
  load: loadSnippets,
} = useFetch(snippetSourceUrl);

async function load() {
  await Promise.all([loadMacros(), loadSnippets()]);
}

onMounted(load);

const loading = computed(() => macroLoading.value || snippetLoading.value);
const error = computed(() => macroError.value || snippetError.value || null);

const entries = computed(() => {
  const macros = (macroData.value || []).map((item) => ({
    ...item,
    id: `macro-${item.number}`,
    identifier: String(item.number ?? ""),
    source: "macro",
    sourceLabel: "Macro",
    collapseId: `macro-${item.number}`,
  }));

  const snippets = (snippetData.value || []).map((item) => ({
    ...item,
    id: `snippet-${item.accesskey}`,
    identifier: item.accesskey ?? "",
    source: "snippet",
    sourceLabel: "Snippet",
    collapseId: `snippet-${item.accesskey}`,
  }));

  return [...macros, ...snippets];
});

/* ============================
   FILTER / SEARCH
   ============================ */

// Bound to the filter input - matches on shared normalized fields.
const filterText = ref("");

// Filters `entries` against `filterText`, checking (in order):
//  - the item's identifier (`number` for macros, `accesskey` for snippets)
//  - the `title` (case-insensitive substring match)
//  - the `tags` array (case-insensitive substring match against any tag)
//  - the source label (`macro` or `snippet`)
const filteredEntries = computed(() => {
  const query = filterText.value.trim().toLowerCase();
  if (!query) return entries.value;

  return entries.value.filter((item) => {
    const identifierMatch = String(item.identifier ?? "")
      .toLowerCase()
      .includes(query);
    const titleMatch = (item.title ?? "").toLowerCase().includes(query);
    const tagsMatch = (item.tags ?? []).some((tag) =>
      String(tag).toLowerCase().includes(query),
    );
    const sourceMatch = item.sourceLabel.toLowerCase().includes(query);

    return identifierMatch || titleMatch || tagsMatch || sourceMatch;
  });
});
</script>
