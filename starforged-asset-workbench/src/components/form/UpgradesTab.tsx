import { useContext, useRef } from 'react';
import { Updater } from 'use-immer';
import { UpdateAssetContext, AssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';

interface StyleShortcut {
    key: string;
    label: string;
    title: string;
    symbol: string;
    length: number;
}

const STYLE_SHORTCUTS: StyleShortcut[] = [
    { key: 'b', label: 'N', title: 'Negrito (Ctrl+B)', symbol: '**', length: 2 },
    { key: 'i', label: 'I', title: 'Itálico (Ctrl+I)', symbol: '_', length: 1 },
    { key: 'u', label: 'S', title: 'Sublinhado (Ctrl+U)', symbol: '--', length: 2 },
];

export default function UpgradesTab({ tab }: { tab: string }) {
    const updateAsset: Updater<Asset> = useContext(UpdateAssetContext);
    const asset: Asset = useContext(AssetContext);
    const textareaRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

    function toggleStyleOnUpgrade(shortcut: StyleShortcut, upgradeIndex: number) {
        const textarea = textareaRefs.current[upgradeIndex];
        const currentText = asset.upgrades[upgradeIndex].text;
        const start = textarea ? textarea.selectionStart : currentText.length;
        const end = textarea ? textarea.selectionEnd : currentText.length;

        if (start === end) return;

        const selectedText = currentText.substring(start, end);
        const before = currentText.substring(0, start);
        const after = currentText.substring(end);
        const isAlreadyStyled =
            selectedText.startsWith(shortcut.symbol) &&
            selectedText.endsWith(shortcut.symbol) &&
            selectedText.length >= shortcut.length * 2;

        const nextText = isAlreadyStyled
            ? `${before}${selectedText.slice(shortcut.length, -shortcut.length)}${after}`
            : `${before}${shortcut.symbol}${selectedText}${shortcut.symbol}${after}`;

        const nextEnd = isAlreadyStyled
            ? end - shortcut.length * 2
            : end + shortcut.length * 2;

        updateAsset((draft) => {
            draft.upgrades[upgradeIndex].text = nextText;
        });

        requestAnimationFrame(() => {
            const target = textareaRefs.current[upgradeIndex];
            if (target) {
                target.focus();
                target.setSelectionRange(start, nextEnd);
            }
        });
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>, upgradeIndex: number) {
        if (!(e.ctrlKey || e.metaKey)) return;
        const key = e.key.toLowerCase();
        const matchingShortcut = STYLE_SHORTCUTS.find((shortcut) => shortcut.key === key);
        if (!matchingShortcut) return;

        e.preventDefault();
        toggleStyleOnUpgrade(matchingShortcut, upgradeIndex);
    }

    const upgradeFields = [0, 1, 2].map((i) => (
        <div
            className="fieldgroup"
            key={i}>
            <div className="upgrade-text-input">
                <div className="upgrade-label-row">
                    <label htmlFor={`Upgrade${i}`}>Habilidade {i + 1}</label>
                    <div className="upgrade-toolbar" role="group" aria-label={`Formatar habilidade ${i + 1}`}>
                        {STYLE_SHORTCUTS.map((shortcut) => (
                            <button
                                key={shortcut.key}
                                type="button"
                                className={`format-btn format-btn--${shortcut.key}`}
                                title={shortcut.title}
                                onClick={() => toggleStyleOnUpgrade(shortcut, i)}>
                                {shortcut.label}
                            </button>
                        ))}
                    </div>
                </div>
                <textarea
                    name={`Upgrade${i}`}
                    id={`Upgrade${i}`}
                    ref={(el) => {
                        textareaRefs.current[i] = el;
                    }}
                    value={asset.upgrades[i].text}
                    onChange={(e) =>
                        updateAsset((draft) => {
                            draft.upgrades[i].text = e.target.value;
                        })
                    }
                    onKeyDown={(e) => handleKeyDown(e, i)}
                />
            </div>

            <div className="checkboxes">
                <div>
                    <label htmlFor={`Upgrade${i}check`}>Marcada?</label>
                    <input
                        type="checkbox"
                        name={`Upgrade${i}check`}
                        id={`Upgrade${i}check`}
                        checked={asset.upgrades[i].isChecked}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.upgrades[i].isChecked = e.target.checked;
                            })
                        }
                    />
                </div>
                <div>
                    <label htmlFor={`Upgrade${i}display`}>Exibir?</label>
                    <input
                        type="checkbox"
                        name={`Upgrade${i}display`}
                        id={`Upgrade${i}display`}
                        checked={asset.upgrades[i].isDisplayed}
                        onChange={(e) =>
                            updateAsset((draft) => {
                                draft.upgrades[i].isDisplayed = e.target.checked;
                            })
                        }
                    />
                </div>
            </div>
        </div>
    ));

    return (
        <fieldset className={tab === 'upgrades' ? 'upgrades visible' : undefined}>
            <legend hidden>Habilidades</legend>
            <p className="help">
                Os campos aceitam marcação simples: use <mark>**</mark> para <strong>negrito</strong>,{' '}
                <mark>_</mark> para <i>itálico</i>, <mark>--</mark> para <u>sublinhado</u> e <mark>* </mark>{' '}
                no início da linha para lista. Você também pode selecionar o texto e usar{' '}
                <b>CTRL + B</b>, <i>CTRL + I</i>, <u>CTRL + U</u> ou os botões N/I/S.
            </p>
            {upgradeFields}
        </fieldset>
    );
}
