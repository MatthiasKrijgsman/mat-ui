import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { REDO_COMMAND, UNDO_COMMAND } from "lexical";
import { IconArrowBackUp, IconArrowForwardUp } from "@tabler/icons-react";
import { LexicalToolbarButton } from "@/components/inputs/input-lexical/LexicalToolbarButton.tsx";
import { useLexicalToolbar } from "@/components/inputs/input-lexical/use-lexical-toolbar.ts";
import { useLocale } from "@/locale/use-locale.ts";

export const LexicalHistoryButtons = () => {
  const [ editor ] = useLexicalComposerContext();
  const { state, tone } = useLexicalToolbar();
  const { messages } = useLocale();

  return (
    <>
      <LexicalToolbarButton
        Icon={ IconArrowBackUp }
        tone={ tone }
        disabled={ !state.canUndo }
        aria-label={ messages.lexical.undo }
        onClick={ () => editor.dispatchCommand(UNDO_COMMAND, undefined) }
      />
      <LexicalToolbarButton
        Icon={ IconArrowForwardUp }
        tone={ tone }
        disabled={ !state.canRedo }
        aria-label={ messages.lexical.redo }
        onClick={ () => editor.dispatchCommand(REDO_COMMAND, undefined) }
      />
    </>
  );
};
