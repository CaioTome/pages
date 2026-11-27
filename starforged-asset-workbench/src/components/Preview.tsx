import { useRef, useCallback, useContext, useState } from 'react';
import { toPng } from 'html-to-image';
import { AssetContext } from 'src/services/AssetContext.js';
import Asset from 'src/types/Asset';
import AssetCard from 'src/components/preview/AssetCard';
import JsonButtons from './preview/JsonButtons';

interface PreviewProps {
    deckCount: number;
    maxDeck: number;
    editingDeckIdx: number | null;
    onAddToDeck: () => void;
    onUpdateDeckCard: () => void;
    onCancelDeckEdit: () => void;
    onResetAsset: () => void;
}

export default function Preview({
    deckCount,
    maxDeck,
    editingDeckIdx,
    onAddToDeck,
    onUpdateDeckCard,
    onCancelDeckEdit,
    onResetAsset,
}: PreviewProps) {
    const asset: Asset = useContext(AssetContext);
    const ref = useRef<HTMLElement>(null);
    const [isOverflowing, setIsOverflowing] = useState(false);

    const saveImage = useCallback(() => {
        if (ref.current === null) {
            return;
        }

        toPng(ref.current, { cacheBust: true, pixelRatio: 2, backgroundColor: 'white' })
            .then((dataUrl) => {
                const link = document.createElement('a');
                const slug = (asset.title || 'ativo-starforged')
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9\u00C0-\u017F]+/gi, '-')
                    .replace(/^-|-$/g, '');
                link.download = `${slug || 'ativo-starforged'}.png`;
                link.href = dataUrl;
                link.click();
            })
            .catch((err) => {
                console.log(err);
            });
    }, [ref, asset.title]);

    const isDeckFull = deckCount >= maxDeck;

    return (
        <div className="preview-column">
            <AssetCard
                asset={asset}
                ref={ref}
                onOverflowChange={setIsOverflowing}
            />

            {isOverflowing && (
                <p className="overflow-warning" role="status">
                    O conteúdo excede o limite físico da carta mesmo na menor fonte (8px). Considere resumir o texto.
                </p>
            )}

            <div className="buttons-group">
                <button
                    type="button"
                    onClick={saveImage}
                    className="btn btn--primary">
                    Salvar como PNG
                </button>

                {editingDeckIdx !== null ? (
                    <div className="json-buttons">
                        <button
                            type="button"
                            onClick={onUpdateDeckCard}
                            className="btn btn--primary">
                            Atualizar Carta #{editingDeckIdx + 1}
                        </button>
                        <button
                            type="button"
                            onClick={onCancelDeckEdit}
                            className="btn btn--secondary">
                            Cancelar Edição
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={onAddToDeck}
                        disabled={isDeckFull}
                        className="btn btn--accent">
                        {isDeckFull
                            ? `Prancha Cheia (${deckCount}/${maxDeck})`
                            : `+ Adicionar à Prancha (${deckCount}/${maxDeck})`}
                    </button>
                )}

                <JsonButtons />

                <button
                    type="button"
                    onClick={onResetAsset}
                    className="btn btn--secondary">
                    Nova Carta (Limpar Bancada)
                </button>
            </div>
        </div>
    );
}
