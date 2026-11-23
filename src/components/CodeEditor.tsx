// CodeMirror 6 Python editor with a theme built from the design tokens.
import { useEffect, useRef } from 'react'
import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { indentUnit, bracketMatching, syntaxHighlighting, HighlightStyle, indentOnInput } from '@codemirror/language'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { python } from '@codemirror/lang-python'
import { tags as t } from '@lezer/highlight'

const theme = EditorView.theme(
  {
    '&': { backgroundColor: '#070d1a', color: '#e6edf7', fontSize: '14px', borderRadius: '12px' },
    '.cm-content': { fontFamily: 'var(--font-mono)', caretColor: '#22d3ee', padding: '10px 0' },
    '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
    '.cm-gutters': { backgroundColor: '#070d1a', color: '#7d8ba6', border: 'none', borderRadius: '12px 0 0 12px' },
    '.cm-activeLine': { backgroundColor: '#111c3399' },
    '.cm-activeLineGutter': { backgroundColor: '#111c33', color: '#e6edf7' },
    '&.cm-focused': { outline: '2px solid #22d3ee', outlineOffset: '2px' },
    '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: '#22d3ee40 !important' },
    '.cm-cursor': { borderLeftColor: '#22d3ee' },
    '.cm-matchingBracket': { backgroundColor: '#a78bfa33', outline: '1px solid #a78bfa88' },
  },
  { dark: true },
)

const highlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.operatorKeyword, t.moduleKeyword], color: '#c4b5fd' },
  { tag: [t.string], color: '#86efac' },
  { tag: [t.number, t.bool, t.null], color: '#fcd34d' },
  { tag: t.comment, color: '#8796b0', fontStyle: 'italic' },
  { tag: [t.function(t.definition(t.variableName)), t.function(t.variableName)], color: '#67e8f9' },
  { tag: t.definition(t.variableName), color: '#67e8f9' },
  { tag: t.propertyName, color: '#93c5fd' },
  { tag: t.className, color: '#fda4af' },
])

export function CodeEditor({
  initial,
  onChange,
  onRun,
  label,
  minLines = 6,
}: {
  initial: string
  onChange: (code: string) => void
  onRun?: () => void
  label: string
  minLines?: number
}) {
  const host = useRef<HTMLDivElement>(null)
  const onChangeRef = useRef(onChange)
  const onRunRef = useRef(onRun)
  useEffect(() => {
    onChangeRef.current = onChange
    onRunRef.current = onRun
  })

  useEffect(() => {
    if (!host.current) return
    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initial,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          drawSelection(),
          history(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          indentUnit.of('    '),
          EditorState.tabSize.of(4),
          python(),
          syntaxHighlighting(highlight),
          theme,
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
          keymap.of([
            { key: 'Mod-Enter', run: () => (onRunRef.current?.(), true) },
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) onChangeRef.current(u.state.doc.toString())
          }),
        ],
      }),
    })
    return () => view.destroy()
    // The editor is uncontrolled: remount it (key) to load new content.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      <div ref={host} className="overflow-hidden rounded-xl border border-line" style={{ minHeight: `${minLines * 1.6 + 1.5}em` }} />
      <p className="mt-1 text-xs text-muted">
        <kbd className="rounded border border-line px-1">Ctrl</kbd>+<kbd className="rounded border border-line px-1">Entrée</kbd> pour exécuter ·{' '}
        <kbd className="rounded border border-line px-1">Tab</kbd> indente ; <kbd className="rounded border border-line px-1">Échap</kbd> puis{' '}
        <kbd className="rounded border border-line px-1">Tab</kbd> pour sortir de l’éditeur
      </p>
    </div>
  )
}
