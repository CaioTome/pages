import { ChangeEvent, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import Ajv from 'ajv/dist/jtd';
import Asset from 'src/types/Asset';
import { assetSchema } from 'src/types/AssetSchema';
import AssetCard from 'src/components/preview/AssetCard';

type PaperSize = 'letter' | 'a4';

interface DeckSheetProps {
    deck: Asset[];
    maxDeck: number;
    editingDeckIdx: number | null;
    onEditCard: (idx: number) => void;
    onMoveCard: (idx: number, dir: -1 | 1) => void;
    onDuplicateCard: (idx: number) => void;
    onRemoveCard: (idx: number) => void;
    onClearDeck: () => void;
    onImportMany: (assets: Asset[]) => void;
}

const ajv = new Ajv();
const validateAsset = ajv.compile(assetSchema);

export default function DeckSheet({
    deck,
    maxDeck,
    editingDeckIdx,
    onEditCard,
    onMoveCard,
    onDuplicateCard,
    onRemoveCard,
    onClearDeck,
    onImportMany,
}: DeckSheetProps) {
    const [paperSize, setPaperSize] = useState<PaperSize>('letter');
    const [showCutLines, setShowCutLines] = useState(true);
    const [isExportingPng, setIsExportingPng] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const pngExportRef = useRef<HTMLDivElement>(null);

    const pageMargin = paperSize === 'letter' ? '0.25in 0.5in' : '15mm 9.5mm';
    const slots = Array.from({ length: maxDeck }, (_, idx) => deck[idx] ?? null);

    function handlePrintPdf() {
        if (deck.length === 0) return;
        window.print();
    }

    async function handleExportPng() {
        if (deck.length === 0 || !pngExportRef.current || isExportingPng) return;

        setIsExportingPng(true);
        try {
            const dataUrl = await toPng(pngExportRef.current, {
                cacheBust: true,
                pixelRatio: 3,
                backgroundColor: '#ffffff',
            });
            const link = document.createElement('a');
            link.download = `starforged-prancha-${deck.length}-cartas.png`;
            link.href = dataUrl;
            link.click();
        } catch {
            alert('Não foi possível exportar a prancha em PNG. Verifique se há imagens externas bloqueadas por CORS.');
        } finally {
            setIsExportingPng(false);
        }
    }

    function handleExportDeckJson() {
        if (deck.length === 0) return;
        const blob = new Blob([JSON.stringify(deck, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `starforged-prancha-${deck.length}-cartas.json`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
    }

    async function handleImportFiles(e: ChangeEvent<HTMLInputElement>) {
        const files = Array.from(e.target.files ?? []);
        e.target.value = '';
        if (files.length === 0) return;

        const imported: Asset[] = [];
        let invalidCount = 0;

        for (const file of files) {
            try {
                const raw = await file.text();
                const parsed = JSON.parse(raw);
                const candidates = Array.isArray(parsed) ? parsed : [parsed];

                for (const item of candidates) {
                    if (validateAsset(item)) {
                        imported.push(item as unknown as Asset);
                    } else {
                        invalidCount += 1;
                    }
                }
            } catch {
                invalidCount += 1;
            }
        }

        if (imported.length > 0) {
            onImportMany(imported);
        }

        if (invalidCount > 0) {
            alert(`${invalidCount} arquivo(s) ou carta(s) JSON inválidos foram ignorados.`);
        }
    }

    return (
        <>
            <style>{`
                @media print {
                    @page {
                        size: ${paperSize} portrait;
                        margin: ${pageMargin};
                    }
                }
            `}</style>

            <section className="deck-panel no-print" aria-label="Prancha de Impressão 3x3">
                <div className="deck-panel__header">
                    <div>
                        <h2>Prancha para PDF ({deck.length}/{maxDeck} cartas)</h2>
                        <p className="deck-panel__subtitle">
                            Acumule até {maxDeck} cartas no formato 3×3 (2,5&quot; × 3,5&quot; por carta, igual ao <code>assets.pdf</code> oficial) e imprima ou salve em PDF.
                        </p>
                    </div>

                    <div className="deck-panel__options">
                        <label className="deck-option">
                            <span>Papel:</span>
                            <select
                                value={paperSize}
                                onChange={(e) => setPaperSize(e.target.value as PaperSize)}>
                                <option value="letter">Carta EUA (padrão oficial)</option>
                                <option value="a4">A4 (210 × 297 mm)</option>
                            </select>
                        </label>

                        <label className="deck-option deck-option--checkbox">
                            <input
                                type="checkbox"
                                checked={showCutLines}
                                onChange={(e) => setShowCutLines(e.target.checked)}
                            />
                            <span>Linhas de corte</span>
                        </label>
                    </div>
                </div>

                <div className="deck-panel__actions">
                    <button
                        type="button"
                        className="btn btn--primary"
                        disabled={deck.length === 0}
                        onClick={handlePrintPdf}>
                        Gerar PDF / Imprimir Folha ({deck.length}/{maxDeck})
                    </button>

                    <button
                        type="button"
                        className="btn btn--secondary"
                        disabled={deck.length === 0 || isExportingPng}
                        onClick={handleExportPng}>
                        {isExportingPng ? 'Gerando PNG...' : 'Baixar Prancha PNG'}
                    </button>

                    <button
                        type="button"
                        className="btn btn--secondary"
                        disabled={deck.length >= maxDeck}
                        onClick={() => fileInputRef.current?.click()}>
                        Importar JSON(s) na Prancha
                    </button>

                    <button
                        type="button"
                        className="btn btn--secondary"
                        disabled={deck.length === 0}
                        onClick={handleExportDeckJson}>
                        Salvar Prancha (.json)
                    </button>

                    <button
                        type="button"
                        className="btn btn--secondary"
                        disabled={deck.length === 0}
                        onClick={onClearDeck}>
                        Limpar Prancha
                    </button>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json,.json"
                        multiple
                        hidden
                        onChange={handleImportFiles}
                    />
                </div>

                <p className="deck-panel__hint">
                    Dica para PDF perfeito: na janela de impressão, selecione <strong>Salvar como PDF</strong>, escala <strong>100% (Padrão)</strong> e ative <strong>Gráficos de segundo plano</strong>.
                </p>

                <div className="deck-grid">
                    {slots.map((card, idx) => {
                        if (!card) {
                            return (
                                <div key={`empty-${idx}`} className="deck-slot deck-slot--empty">
                                    <span className="deck-slot__index">Espaço {idx + 1}</span>
                                    <span className="deck-slot__empty-text">
                                        Use &ldquo;Adicionar à prancha&rdquo; acima para preencher este espaço.
                                    </span>
                                </div>
                            );
                        }

                        const isEditing = editingDeckIdx === idx;
                        const title = card.title.trim() || `Carta ${idx + 1}`;

                        return (
                            <article
                                key={`slot-${idx}`}
                                className={`deck-slot ${isEditing ? 'deck-slot--editing' : ''}`}>
                                <div className="deck-slot__top">
                                    <span className="deck-slot__badge">#{idx + 1}</span>
                                    <span className="deck-slot__title" title={title}>
                                        {title}
                                    </span>
                                    {isEditing && (
                                        <span className="deck-slot__editing-pill">Editando</span>
                                    )}
                                </div>

                                <div className="deck-slot__thumb-frame">
                                    <div className="deck-slot__thumb-scale">
                                        <AssetCard asset={card} />
                                    </div>
                                </div>

                                <div className="deck-slot__controls">
                                    <button
                                        type="button"
                                        className="deck-mini-btn"
                                        title="Mover para trás"
                                        disabled={idx === 0}
                                        onClick={() => onMoveCard(idx, -1)}>
                                        ◀
                                    </button>
                                    <button
                                        type="button"
                                        className="deck-mini-btn"
                                        title="Mover para frente"
                                        disabled={idx === deck.length - 1}
                                        onClick={() => onMoveCard(idx, 1)}>
                                        ▶
                                    </button>
                                    <button
                                        type="button"
                                        className="deck-mini-btn"
                                        onClick={() => onEditCard(idx)}>
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        className="deck-mini-btn"
                                        disabled={deck.length >= maxDeck}
                                        onClick={() => onDuplicateCard(idx)}>
                                        Duplicar
                                    </button>
                                    <button
                                        type="button"
                                        className="deck-mini-btn deck-mini-btn--danger"
                                        onClick={() => onRemoveCard(idx)}>
                                        Remover
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            <section className="print-sheet-stage" aria-hidden="true">
                <div ref={pngExportRef} className="print-sheet-export">
                    <div
                        className={`print-sheet ${showCutLines ? 'print-sheet--cut-lines' : ''}`}>
                        {slots.map((card, idx) => (
                            <div
                                key={`print-${idx}`}
                                className={`print-card-cell ${card ? 'print-card-cell--filled' : ''}`.trim()}>
                                {card ? (
                                    <div className="print-card-scale">
                                        <AssetCard asset={card} />
                                    </div>
                                ) : (
                                    <div className="print-card-empty" />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}

