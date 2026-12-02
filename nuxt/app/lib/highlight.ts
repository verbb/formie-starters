import './prism-manual';
import Prism from 'prismjs';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-graphql';

export type HighlightLanguage = 'tsx' | 'typescript' | 'graphql' | 'json' | 'vue';

const LANGUAGE_MAP: Record<HighlightLanguage, string> = {
  graphql: 'graphql',
  json: 'javascript',
  tsx: 'tsx',
  typescript: 'typescript',
  // Prism has no Vue grammar, so single-file components are coloured as HTML.
  vue: 'markup',
};

export function highlightCode(code: string, language: HighlightLanguage): string {
  const prismLanguage = LANGUAGE_MAP[language];
  const grammar = Prism.languages[prismLanguage] || Prism.languages.typescript || Prism.languages.javascript;

  if (!grammar) {
    return code;
  }

  return Prism.highlight(code, grammar, prismLanguage);
}
