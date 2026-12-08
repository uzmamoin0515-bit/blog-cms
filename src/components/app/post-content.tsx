import { useMemo } from "react"
import { EditorContent, useEditor } from "@tiptap/react"

import { baseExtensions } from "@/components/tiptap-templates/simple/extensions"
import { parseContent } from "@/lib/post-utils"

import "@/components/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tiptap-node/code-block-node/code-block-node.scss"
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss"
import "@/components/tiptap-node/list-node/list-node.scss"
import "@/components/tiptap-node/image-node/image-node.scss"
import "@/components/tiptap-node/heading-node/heading-node.scss"
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss"

/** Read-only rendering of a stored Tiptap document. */
export function PostContent({ content }: { content: string }) {
  const doc = useMemo(() => parseContent(content), [content])
  const editor = useEditor({
    editable: false,
    immediatelyRender: false,
    extensions: baseExtensions,
    content: doc,
    editorProps: { attributes: { class: "post-content" } },
  })
  return <EditorContent editor={editor} />
}
