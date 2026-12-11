import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getSelection, $isRangeSelection, $createParagraphNode } from "lexical";
import { $createHeadingNode } from "@lexical/rich-text";
import { $setBlocksType } from "@lexical/selection";
import { IconCheck, IconChevronDown } from "@tabler/icons-react";
import { classNames } from "@/util/classnames.util.ts";
import { DropdownMenu } from "@/components/dropdown-menu/DropdownMenu.tsx";
import { DropdownButton } from "@/components/dropdown-menu/DropdownButton.tsx";
import {
  type LexicalBlockType,
  useLexicalToolbar,
} from "@/components/inputs/input-lexical/use-lexical-toolbar.ts";
import { useLocale } from "@/locale/use-locale.ts";

const HEADING_LEVELS = [ 1, 2, 3, 4 ] as const;

export const LexicalBlockTypeSelect = () => {
  const [ editor ] = useLexicalComposerContext();
  const { state, tone } = useLexicalToolbar();
  const { messages } = useLocale();

  const options: { value: LexicalBlockType; label: string }[] = [
    { value: "paragraph", label: messages.lexical.paragraph },
    ...HEADING_LEVELS.map((level) => ({ value: `h${ level }` as const, label: messages.lexical.heading(level) })),
  ];

  const applyBlockType = (blockType: LexicalBlockType) => {
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) {
        return;
      }
      if (blockType === "paragraph") {
        $setBlocksType(selection, () => $createParagraphNode());
      } else {
        $setBlocksType(selection, () => $createHeadingNode(blockType));
      }
    });
  };

  const current = options.find((option) => option.value === state.blockType) ?? options[0];

  return (
    <DropdownMenu
      placement={ "bottom-start" }
      minWidth={ 180 }
      trigger={
        <button
          type={ "button" }
          onMouseDown={ (event) => event.preventDefault() }
          className={ classNames(
            "lexical-tb-btn mat:h-8 mat:px-2 mat:gap-1 mat:text-sm mat:font-[number:var(--font-weight-input-option-label)]",
            tone === "dark" ? "lexical-tb-btn-dark" : "lexical-tb-btn-light",
          ) }
        >
          <span className={ "mat:break-all mat:line-clamp-1" }>{ current.label }</span>
          <IconChevronDown className={ "mat:h-4 mat:w-4 mat:shrink-0" }/>
        </button>
      }
    >
      { options.map((option) => (
        <DropdownButton
          key={ option.value }
          Icon={ option.value === state.blockType ? IconCheck : undefined }
          onClick={ () => applyBlockType(option.value) }
          className={ option.value === state.blockType ? undefined : "mat:pl-11" }
        >
          { option.label }
        </DropdownButton>
      )) }
    </DropdownMenu>
  );
};
