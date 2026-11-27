import { useContext, useLayoutEffect, useRef } from 'react';
import { AssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';

const MAX_FONT_SIZE_PX = 18;
const MIN_FONT_SIZE_PX = 8.5;
const FONT_STEP_PX = 0.5;

export default function Upgrades() {
    const asset: Asset = useContext(AssetContext);
    const listRef = useRef<HTMLUListElement>(null);

    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list) return;

        const card = list.closest('.asset-preview') as HTMLElement | null;
        if (!card) return;

        const paddingBottom = parseFloat(getComputedStyle(card).paddingBottom) || 15;
        const maxBottom = card.clientHeight - paddingBottom;

        function fitsAt(fontSizePx: number) {
            list.style.fontSize = `${fontSizePx}px`;
            const lastEl = (card.lastElementChild as HTMLElement | null) ?? list;
            const contentBottom = Math.max(
                lastEl.offsetTop + lastEl.offsetHeight,
                list.offsetTop + list.offsetHeight
            );
            return contentBottom <= maxBottom + 0.5;
        }

        function fitFontSize() {
            if (fitsAt(MAX_FONT_SIZE_PX)) return;

            const minStep = Math.round(MIN_FONT_SIZE_PX / FONT_STEP_PX);
            const maxStep = Math.round(MAX_FONT_SIZE_PX / FONT_STEP_PX);
            let low = minStep;
            let high = maxStep - 1;
            let best = minStep;

            while (low <= high) {
                const mid = Math.floor((low + high) / 2);
                if (fitsAt(mid * FONT_STEP_PX)) {
                    best = mid;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }

            list.style.fontSize = `${best * FONT_STEP_PX}px`;
        }

        fitFontSize();

        let cancelled = false;
        document.fonts?.ready.then(() => {
            if (!cancelled) {
                fitFontSize();
            }
        });

        return () => {
            cancelled = true;
        };
    }, [asset]);

    function parseMarkdown(string: string) {
        const mdRegex = {
            bold: /\*\*([\s\S]*?)\*\*/g,
            italic: /_([\s\S]*?)_/g,
            underline: /--([\s\S]*?)--/g,
        };

        const htmlTags = {
            bold: '<b>$1</b>',
            italic: '<i>$1</i>',
            underline: '<u>$1</u>',
        };

        string = string.replace(mdRegex.bold, htmlTags.bold).replace(mdRegex.italic, htmlTags.italic).replace(mdRegex.underline, htmlTags.underline);

        return string;
    }

    const upgrades = asset.upgrades.map((upgrade) => {
        if (!upgrade.isDisplayed) return;
        return (
            <li
                className={upgrade.isChecked ? 'checked' : undefined}
                key={upgrade.id}
                dangerouslySetInnerHTML={{ __html: parseMarkdown(upgrade.text) || 'Texto' }}></li>
        );
    });

    return <ul ref={listRef}>{upgrades}</ul>;
}
