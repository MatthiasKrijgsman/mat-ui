import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { FORMAT_ELEMENT_COMMAND } from "lexical";
import { IconAlignCenter, IconAlignLeft, IconAlignRight } from "@tabler/icons-react";
import { LexicalToolbarButton } from "@/components/inputs/input-lexical/LexicalToolbarButton.tsx";
import { useLexicalToolbar } from "@/components/inputs/input-lexical/use-lexical-toolbar.ts";
import { useLocale } from "@/locale/use-locale.ts";

export const LexicalAlignButtons = () => {
  const [ editor ] = useLexicalComposerContext();
  const { state, tone } = useLexicalToolbar();
  const { messages } = useLocale();

  return (
    <>
      <LexicalToolbarButton
        Icon={ IconAlignLeft }
        tone={ tone }
        active={ state.align === "left" }
        aria-label={ messages.lexical.alignLeft }
        onClick={ () => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "left") }
      />
      <LexicalToolbarButton
        Icon={ IconAlignCenter }
        tone={ tone }
        active={ state.align === "center" }
        aria-label={ messages.lexical.alignCenter }
        onClick={ () => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "center") }
      />
      <LexicalToolbarButton
        Icon={ IconAlignRight }
        tone={ tone }
        active={ state.align === "right" }
        aria-label={ messages.lexical.alignRight }
        onClick={ () => editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, "right") }
      />
    </>
  );
};
