<script lang="ts">
/** A file shown in the drawer: its path in the starters repository, and its source as it runs. */
export type CodeFile = { path: string; source: string };
</script>

<script setup lang="ts">
/**
 * "View the code" and the drawer it opens: the files behind the page, read from the starter's own
 * source, so what's shown is what runs, and Craft's response for the form, fetched when it's chosen.
 * A native `<dialog>` gives the focus trap, Escape to close and the backdrop, the same in every
 * starter.
 */
import { computed, onScopeDispose, ref, watch } from 'vue';
import { highlightCode, type HighlightLanguage } from '../lib/highlight';

const props = defineProps<{
  title: string;
  files: CodeFile[];
  loadResponse: () => Promise<unknown>;
}>();

// Where the repository's files are browsed. Each file links to its own page there.
const repository = 'https://github.com/verbb/formie-starters/blob/main';

const languages: Record<string, HighlightLanguage> = { ts: 'typescript', vue: 'vue' };

type Response = { status: 'loading' } | { status: 'loaded'; json: string } | { status: 'failed'; message: string };

const dialog = ref<HTMLDialogElement | null>(null);
const current = ref(0);
const copied = ref(false);
const response = ref<Response>({ status: 'loading' });
// The drawer's last entry, after the files, is what Craft sends back for the form.
const showingResponse = computed(() => current.value === props.files.length);
// The drawer always has at least one file, but the fallback keeps strict index checks happy.
const file = computed(() => props.files[current.value] ?? props.files[0] ?? { path: '', source: '' });
const code = computed(() => {
  if (!showingResponse.value) {
    return file.value.source;
  }

  return response.value.status === 'loaded' ? response.value.json : '';
});
const language = computed((): HighlightLanguage => showingResponse.value ? 'json' : languages[file.value.path.split('.').pop() ?? ''] ?? 'typescript');
const highlighted = computed(() => highlightCode(code.value, language.value));

// The page swaps `loadResponse` when the form or theme changes, so the response is fetched again.
watch([showingResponse, () => props.loadResponse], ([showing, load], _previous, onCleanup) => {
  if (!showing) {
    return;
  }

  let active = true;
  onCleanup(() => {
    active = false;
  });

  response.value = { status: 'loading' };
  load()
    .then((payload) => {
      if (active) {
        response.value = { status: 'loaded', json: JSON.stringify(payload, null, 2) };
      }
    })
    .catch((error: unknown) => {
      if (active) {
        response.value = { status: 'failed', message: error instanceof Error ? error.message : 'Craft didn’t answer.' };
      }
    });
});

let copyResetId: number | undefined;

async function copy() {
  await navigator.clipboard.writeText(code.value);
  copied.value = true;
  window.clearTimeout(copyResetId);
  copyResetId = window.setTimeout(() => {
    copied.value = false;
  }, 1500);
}

// A click on the backdrop lands on the dialog itself, outside its panel.
function closeOnBackdrop(event: MouseEvent) {
  if (dialog.value && event.target === dialog.value) {
    dialog.value.close();
  }
}

onScopeDispose(() => {
  window.clearTimeout(copyResetId);
});

const entryClass = 'shrink-0 rounded-md px-2 py-1.5 text-left font-mono break-all text-xs text-slate-600 hover:text-slate-900 aria-[current=true]:bg-white aria-[current=true]:font-semibold aria-[current=true]:text-slate-900 aria-[current=true]:ring-1 aria-[current=true]:ring-slate-200';
</script>

<template>
  <button
    type="button"
    class="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
    @click="dialog?.showModal()"
  >
    <span aria-hidden="true" class="font-mono text-xs text-slate-500">&lt;/&gt;</span>
    View the code
  </button>

  <dialog
    ref="dialog"
    aria-labelledby="code-drawer-title"
    class="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-full max-w-[min(64rem,92vw)] border-l border-slate-200 bg-white p-0 text-slate-900 shadow-2xl starter-drawer max-md:max-w-none"
    @click="closeOnBackdrop"
  >
    <div class="flex h-full flex-col">
      <div class="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3">
        <h2 id="code-drawer-title" class="font-semibold">Code for {{ title }}</h2>
        <button
          type="button"
          autofocus
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          @click="dialog?.close()"
        >
          Close
        </button>
      </div>

      <div class="grid min-h-0 flex-1 md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Files" class="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3 md:flex-col md:border-r md:border-b-0">
          <!-- The path inside the starter, since the same names repeat across starters. -->
          <button
            v-for="(item, position) in files"
            :key="item.path"
            type="button"
            :aria-current="position === current ? 'true' : undefined"
            :class="entryClass"
            @click="current = position"
          >
            {{ item.path.split('/').slice(1).join('/') }}
          </button>
          <button
            type="button"
            :aria-current="showingResponse ? 'true' : undefined"
            :class="[entryClass, 'md:mt-3 md:border-t md:border-slate-200 md:pt-3']"
            @click="current = files.length"
          >
            Craft’s response
          </button>
        </nav>

        <div class="flex min-h-0 min-w-0 flex-col">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-2 text-xs text-slate-500">
            <span class="font-mono">{{ showingResponse ? 'What Craft sends for this form, fetched live' : file.path }}</span>
            <span class="flex gap-4">
              <a v-if="!showingResponse" :href="`${repository}/${file.path}`" target="_blank" rel="noreferrer" class="text-indigo-700 hover:underline">View on GitHub</a>
              <button v-if="code" type="button" class="hover:text-slate-900" @click="copy">
                {{ copied ? 'Copied' : 'Copy' }}
              </button>
            </span>
          </div>
          <div v-if="showingResponse && response.status === 'failed'" class="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {{ response.message }}
          </div>
          <p v-else-if="showingResponse && response.status === 'loading'" class="m-4 text-sm text-slate-500">Asking Craft…</p>
          <!-- Prism escapes the code it colours, and the code is the starter's own or Craft's JSON. -->
          <pre v-else class="demo-code min-h-0 flex-1 overflow-auto bg-slate-950 p-4 text-[13px] leading-6 text-slate-100"><code :class="`language-${language}`" v-html="highlighted" /></pre>
        </div>
      </div>
    </div>
  </dialog>
</template>
