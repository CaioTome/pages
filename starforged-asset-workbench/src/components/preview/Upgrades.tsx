import { useContext, useLayoutEffect, useRef } from 'react';
import { AssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';

const MAX_FONT_SIZE_PX = 18;
const MIN_FONT_SIZE_PX = 8;
const FONT_STEP_PX = 0.5;

interface UpgradesProps {
    onOverflowChange?: (overflowing: boolean) => void;
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function parseMarkdown(raw: string): string {
    if (!raw) return 'Texto';

    let result = escapeHtml(raw);
    result = result.replace(/(^|\n)[ \t]*\*[ \t]+/g, '$1• ');
    result = result.replace(/\*\*([\s\S]*?)\*\*/g, '<b>$1</b>');
    result = result.replace(/(^|[^\w])_([^_\n]+?)_(?!\w)/g, '$1<i>$2</i>');
    result = result.replace(/--([\s\S]*?)--/g, '<u>$1</u>');

    return result;
}

function getRequiredBlockHeight(el: HTMLElement | null, includeBottomMargin = true): number {
    if (!el) return 0;
    if (!includeBottomMargin) {
        return el.offsetHeight;
    }
    const mb = parseFloat(getComputedStyle(el).marginBottom) || 0;
    return el.offsetHeight + mb;
}

export default function Upgrades({ onOverflowChange }: UpgradesProps) {
    const asset: Asset = useContext(AssetContext);
    const listRef = useRef<HTMLUListElement>(null);

    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list) return;

        const card = list.closest('.asset-preview') as HTMLElement | null;
        if (!card) return;

        const header = card.querySelector('header') as HTMLElement | null;
        const track = card.querySelector('.asset-track') as HTMLElement | null;

        function fitsAt(fontSizePx: number, compact = false) {
            list.style.fontSize = `${fontSizePx}px`;
            if (compact) {
                list.dataset.compact = 'true';
            } else {
                delete list.dataset.compact;
            }

            const styles = getComputedStyle(card);
            const innerHeight =
                card.clientHeight -
                (parseFloat(styles.paddingTop) || 15) -
                (parseFloat(styles.paddingBottom) || 15);

            const totalNeeded =
                getRequiredBlockHeight(header, true) +
                Math.max(list.offsetHeight, list.scrollHeight) +
                getRequiredBlockHeight(track, false);

            return totalNeeded <= innerHeight + 0.5;
        }

        function fitFontSize() {
            if (fitsAt(MAX_FONT_SIZE_PX, false)) {
                onOverflowChange?.(false);
                return;
            }

            const minStep = Math.round(MIN_FONT_SIZE_PX / FONT_STEP_PX);
            const maxStep = Math.round(MAX_FONT_SIZE_PX / FONT_STEP_PX);
            let low = minStep;
            let high = maxStep - 1;
            let best = minStep;
            let anyFit = false;

            while (low <= high) {
                const mid = Math.floor((low + high) / 2);
                if (fitsAt(mid * FONT_STEP_PX, false)) {
                    best = mid;
                    anyFit = true;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }

            if (anyFit) {
                list.style.fontSize = `${best * FONT_STEP_PX}px`;
                delete list.dataset.compact;
                onOverflowChange?.(false);
                return;
            }

            const fitsCompactMin = fitsAt(MIN_FONT_SIZE_PX, true);
            onOverflowChange?.(!fitsCompactMin);
        }

        fitFontSize();

        let cancelled = false;
        const observer =
            typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(() => {
                      if (!cancelled) fitFontSize();
                  })
                : null;

        if (observer) {
            if (header) observer.observe(header);
            if (track) observer.observe(track);
        }

        document.fonts?.ready.then(() => {
            if (!cancelled) fitFontSize();
        });

        return () => {
            cancelled = true;
            observer?.disconnect();
        };
    }, [asset, onOverflowChange]);

    const upgrades = asset.upgrades.map((upgrade) => {
        if (!upgrade.isDisplayed) return null;
        return (
            <li
                className={upgrade.isChecked ? 'checked' : undefined}
                key={upgrade.id}
                dangerouslySetInnerHTML={{ __html: parseMarkdown(upgrade.text) }}
            />
        );
    });

    return <ul ref={listRef}>{upgrades}</ul>;
}
