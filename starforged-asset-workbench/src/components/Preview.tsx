import { useRef, useCallback, useContext } from 'react';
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
}

export default function Preview({
    deckCount,
    maxDeck,
    editingDeckIdx,
    onAddToDeck,
    onUpdateDeckCard,
    onCancelDeckEdit,
}: PreviewProps) {
    const asset: Asset = useContext(AssetContext);
    const ref = useRef<HTMLElement>(null);

    const saveImage = useCallback(() => {
        if (ref.current === null) {
            return;
        }

        toPng(ref.current, { cacheBust: true, backgroundColor: 'white' })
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
        <div>
            <AssetCard
                asset={asset}
                ref={ref}
            />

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
            </div>
        </div>
    );
}
