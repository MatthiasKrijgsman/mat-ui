import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { FORMAT_TEXT_COMMAND } from "lexical";
import { IconBold, IconItalic, IconUnderline } from "@tabler/icons-react";
import { LexicalToolbarButton } from "@/components/inputs/input-lexical/LexicalToolbarButton.tsx";
import { useLexicalToolbar } from "@/components/inputs/input-lexical/use-lexical-toolbar.ts";
import { useLocale } from "@/locale/use-locale.ts";

export const LexicalFormatButtons = () => {
  const [ editor ] = useLexicalComposerContext();
  const { state, tone } = useLexicalToolbar();
  const { messages } = useLocale();

  return (
    <>
      <LexicalToolbarButton
        Icon={ IconBold }
        tone={ tone }
        active={ state.isBold }
        aria-label={ messages.lexical.bold }
        onClick={ () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold") }
      />
      <LexicalToolbarButton
        Icon={ IconItalic }
        tone={ tone }
        active={ state.isItalic }
        aria-label={ messages.lexical.italic }
        onClick={ () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic") }
      />
      <LexicalToolbarButton
        Icon={ IconUnderline }
        tone={ tone }
        active={ state.isUnderline }
        aria-label={ messages.lexical.underline }
        onClick={ () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline") }
      />
    </>
  );
};
